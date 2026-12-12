import type { Question, TestDefinition } from "@/lib/schemas";

/** Answers keyed by question id; values are raw Likert responses. */
export type Answers = Record<string, number>;

export type BandId = "low" | "mid" | "high";

export interface DimensionScore {
  dimension: string;
  /** Sum of keyed item scores, e.g. 10–50 for ten 1–5 items. */
  raw: number;
  min: number;
  max: number;
  /** Position of `raw` within [min, max], 0–100. Not a percentile. */
  percent: number;
  band: BandId;
}

export interface ScoreResult {
  test: string;
  dimensions: DimensionScore[];
}

export interface ScoringInput {
  test: Pick<TestDefinition, "slug" | "scale" | "dimensions" | "bands">;
  questions: Question[];
}
