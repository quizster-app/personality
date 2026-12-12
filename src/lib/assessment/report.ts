import type { BandCopy, ReportCopy, TestDefinition } from "@/lib/schemas";
import type { DimensionScore, ScoreResult } from "./types";

export interface ReportSection {
  dimension: TestDefinition["dimensions"][number];
  score: DimensionScore;
  bandLabel: string;
  copy: BandCopy;
}

export interface Report {
  intro: string;
  disclaimer: string;
  sections: ReportSection[];
}

/** Combines scores with the pre-written band copy for each dimension. */
export function buildReport(test: TestDefinition, copy: ReportCopy, result: ScoreResult): Report {
  const sections = result.dimensions.map((score) => {
    const dimension = test.dimensions.find((d) => d.id === score.dimension);
    const band = test.bands.find((b) => b.id === score.band);
    const dimensionCopy = copy.dimensions[score.dimension];
    if (!dimension || !band || !dimensionCopy) {
      throw new Error(`Report copy missing for dimension "${score.dimension}"`);
    }
    return { dimension, score, bandLabel: band.label, copy: dimensionCopy[score.band] };
  });
  return { intro: copy.intro, disclaimer: copy.disclaimer, sections };
}
