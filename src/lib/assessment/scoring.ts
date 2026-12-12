import type { Answers, BandId, DimensionScore, ScoreResult, ScoringInput } from "./types";

export class ScoringError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ScoringError";
  }
}

/** Applies item keying: a "-" keyed item is reversed within the response scale. */
export function keyedValue(value: number, keyed: "+" | "-", min: number, max: number): number {
  return keyed === "-" ? min + max - value : value;
}

export function bandFor(percent: number, bands: ScoringInput["test"]["bands"]): BandId {
  const sorted = [...bands].sort((a, b) => b.minPercent - a.minPercent);
  for (const band of sorted) {
    if (percent >= band.minPercent) return band.id;
  }
  return sorted[sorted.length - 1].id;
}

export function percentOfRange(raw: number, min: number, max: number): number {
  if (max === min) return 0;
  return Math.round(((raw - min) / (max - min)) * 100);
}

/**
 * Scores a completed questionnaire. Every question must be answered with a value
 * on the test's scale; anything else is rejected rather than silently skipped.
 */
export function scoreTest(input: ScoringInput, answers: Answers): ScoreResult {
  const { test, questions } = input;
  const { min, max } = test.scale;
  const dimensionIds = new Set(test.dimensions.map((d) => d.id));

  const missing: string[] = [];
  const totals = new Map<string, { raw: number; count: number }>();

  for (const question of questions) {
    if (!dimensionIds.has(question.dimension)) {
      throw new ScoringError(
        `Question ${question.id} maps to unknown dimension "${question.dimension}"`,
      );
    }
    const value = answers[question.id];
    if (value === undefined) {
      missing.push(question.id);
      continue;
    }
    if (!Number.isInteger(value) || value < min || value > max) {
      throw new ScoringError(`Answer for ${question.id} must be an integer from ${min} to ${max}`);
    }
    const entry = totals.get(question.dimension) ?? { raw: 0, count: 0 };
    entry.raw += keyedValue(value, question.keyed, min, max);
    entry.count += 1;
    totals.set(question.dimension, entry);
  }

  if (missing.length > 0) {
    throw new ScoringError(`Unanswered questions: ${missing.join(", ")}`);
  }

  const dimensions: DimensionScore[] = test.dimensions.map((dimension) => {
    const entry = totals.get(dimension.id);
    if (!entry) {
      throw new ScoringError(`Dimension "${dimension.id}" has no questions`);
    }
    const dimMin = entry.count * min;
    const dimMax = entry.count * max;
    const percent = percentOfRange(entry.raw, dimMin, dimMax);
    return {
      dimension: dimension.id,
      raw: entry.raw,
      min: dimMin,
      max: dimMax,
      percent,
      band: bandFor(percent, test.bands),
    };
  });

  return { test: test.slug, dimensions };
}

/**
 * Rebuilds a result from raw dimension sums, e.g. from a shared link.
 * Returns null if the sums don't fit the test.
 */
export function resultFromRaw(
  input: ScoringInput,
  raws: number[],
): ScoreResult | null {
  const { test, questions } = input;
  if (raws.length !== test.dimensions.length) return null;
  const dimensions: DimensionScore[] = [];
  for (const [i, dimension] of test.dimensions.entries()) {
    const count = questions.filter((q) => q.dimension === dimension.id).length;
    const dimMin = count * test.scale.min;
    const dimMax = count * test.scale.max;
    const raw = raws[i];
    if (!Number.isInteger(raw) || raw < dimMin || raw > dimMax) return null;
    const percent = percentOfRange(raw, dimMin, dimMax);
    dimensions.push({
      dimension: dimension.id,
      raw,
      min: dimMin,
      max: dimMax,
      percent,
      band: bandFor(percent, test.bands),
    });
  }
  return { test: test.slug, dimensions };
}

const SHARE_VERSION = "1";

/** Encodes a result as a compact, URL-fragment-safe string: "1.34.41.29.22.45". */
export function encodeShare(result: ScoreResult): string {
  return [SHARE_VERSION, ...result.dimensions.map((d) => d.raw)].join(".");
}

export function decodeShare(input: ScoringInput, encoded: string): ScoreResult | null {
  const [version, ...parts] = encoded.split(".");
  if (version !== SHARE_VERSION) return null;
  const raws = parts.map((p) => Number(p));
  if (raws.some((n) => !Number.isFinite(n))) return null;
  return resultFromRaw(input, raws);
}
