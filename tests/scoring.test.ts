import { describe, expect, it } from "vitest";
import questionnaire from "../data/questions/ipip-50.json";
import definition from "../data/tests/big-five-test.json";
import { decodeShare, encodeShare, keyedValue, ScoringError, scoreTest } from "@/lib/assessment/scoring";
import type { Answers } from "@/lib/assessment/types";
import { questionnaireSchema, testSchema } from "@/lib/schemas";

const test = testSchema.parse(definition);
const questions = questionnaireSchema.parse(questionnaire).items;
const input = { test, questions };

const answerAll = (value: number): Answers => Object.fromEntries(questions.map((q) => [q.id, value]));
const score = (answers: Answers, dim: string) => scoreTest(input, answers).dimensions.find((d) => d.dimension === dim)!;

describe("IPIP-50 data", () => {
  it("has 10 items per dimension with the published keying", () => {
    const counts: Record<string, { "+": number; "-": number }> = {};
    for (const q of questions) {
      counts[q.dimension] ??= { "+": 0, "-": 0 };
      counts[q.dimension][q.keyed]++;
    }
    expect(counts).toEqual({
      extraversion: { "+": 5, "-": 5 },
      agreeableness: { "+": 6, "-": 4 },
      conscientiousness: { "+": 6, "-": 4 },
      "emotional-stability": { "+": 2, "-": 8 },
      "intellect-imagination": { "+": 7, "-": 3 },
    });
  });
});

describe("keyedValue", () => {
  it("reverses negatively keyed items within the scale", () => {
    expect([1, 2, 3, 4, 5].map((v) => keyedValue(v, "-", 1, 5))).toEqual([5, 4, 3, 2, 1]);
    expect(keyedValue(4, "+", 1, 5)).toBe(4);
  });
});

describe("scoreTest", () => {
  it("scores all-neutral answers at the midpoint", () => {
    for (const d of scoreTest(input, answerAll(3)).dimensions) {
      expect(d).toMatchObject({ raw: 30, min: 10, max: 50, percent: 50, band: "mid" });
    }
  });

  it("all 5s depend on keying: 5+ items push up, 5- items push down", () => {
    const result = scoreTest(input, answerAll(5));
    const raw = Object.fromEntries(result.dimensions.map((d) => [d.dimension, d.raw]));
    // raw = 5 * (#plus) + 1 * (#minus)
    expect(raw).toEqual({
      extraversion: 30,
      agreeableness: 34,
      conscientiousness: 34,
      "emotional-stability": 18,
      "intellect-imagination": 38,
    });
  });

  it("reaches the maximum when every item is answered in the keyed direction", () => {
    const answers = Object.fromEntries(questions.map((q) => [q.id, q.keyed === "+" ? 5 : 1]));
    for (const d of scoreTest(input, answers).dimensions) {
      expect(d).toMatchObject({ raw: 50, percent: 100, band: "high" });
    }
  });

  it("matches the worked Extraversion example from the scoring guide", () => {
    // Item order follows the questionnaire: q01, q06, q11 … q46.
    const ratings = [3, 2, 4, 3, 4, 2, 3, 4, 2, 4];
    const extraversion = questions.filter((q) => q.dimension === "extraversion");
    const answers = { ...answerAll(3), ...Object.fromEntries(extraversion.map((q, i) => [q.id, ratings[i]])) };
    expect(score(answers, "extraversion")).toMatchObject({ raw: 31, percent: 53, band: "mid" });
  });

  it("applies band boundaries at 40 and 61", () => {
    // Build Extraversion answers with a chosen raw total: negatively keyed items stay at 3
    // (counted as 3 each = 15), positively keyed items make up the rest.
    const plus = questions.filter((q) => q.dimension === "extraversion" && q.keyed === "+");
    const withRaw = (raw: number): Answers => {
      let remaining = raw - 15;
      const values = plus.map((_, i) => {
        const v = Math.min(5, Math.max(1, remaining - (plus.length - 1 - i)));
        remaining -= v;
        return v;
      });
      return { ...answerAll(3), ...Object.fromEntries(plus.map((q, i) => [q.id, values[i]])) };
    };
    const cases: [number, number, string][] = [
      [25, 38, "low"],
      [26, 40, "mid"],
      [34, 60, "mid"],
      [35, 63, "high"],
    ];
    for (const [raw, percent, band] of cases) {
      expect(score(withRaw(raw), "extraversion")).toMatchObject({ raw, percent, band });
    }
  });

  it("rejects missing answers", () => {
    const answers = answerAll(3);
    delete answers.q07;
    expect(() => scoreTest(input, answers)).toThrow(ScoringError);
    expect(() => scoreTest(input, answers)).toThrow(/q07/);
  });

  it("rejects out-of-scale and non-integer answers", () => {
    expect(() => scoreTest(input, { ...answerAll(3), q01: 6 })).toThrow(ScoringError);
    expect(() => scoreTest(input, { ...answerAll(3), q01: 0 })).toThrow(ScoringError);
    expect(() => scoreTest(input, { ...answerAll(3), q01: 2.5 })).toThrow(ScoringError);
  });

  it("rejects questions mapped to an unknown dimension", () => {
    const bad = [...questions, { id: "x1", text: "x", dimension: "nope", keyed: "+" as const }];
    expect(() => scoreTest({ test, questions: bad }, { ...answerAll(3), x1: 3 })).toThrow(/unknown dimension/);
  });
});

describe("share encoding", () => {
  it("round-trips a result", () => {
    const answers = Object.fromEntries(questions.map((q, i) => [q.id, (i % 5) + 1]));
    const result = scoreTest(input, answers);
    const encoded = encodeShare(result);
    expect(encoded).toMatch(/^1(\.\d+){5}$/);
    expect(decodeShare(input, encoded)).toEqual(result);
  });

  it("rejects tampered or malformed values", () => {
    expect(decodeShare(input, "1.30.30.30.30")).toBeNull(); // too few
    expect(decodeShare(input, "1.30.30.30.30.51")).toBeNull(); // out of range
    expect(decodeShare(input, "1.30.30.30.30.9")).toBeNull();
    expect(decodeShare(input, "2.30.30.30.30.30")).toBeNull(); // unknown version
    expect(decodeShare(input, "1.30.30.abc.30.30")).toBeNull();
    expect(decodeShare(input, "1.30.30.30.5e1.30")).not.toBeNull(); // 50 is valid
  });
});
