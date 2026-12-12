import { describe, expect, it } from "vitest";
import { getEntries, getRegistry, getTests } from "@/lib/content";

describe("content registry", () => {
  it("loads and cross-validates all content without errors", () => {
    expect(() => getRegistry()).not.toThrow();
  });

  it("has the Big Five test wired to its model, questionnaire and report", () => {
    const [bigFive] = getTests();
    expect(bigFive.definition.slug).toBe("big-five-test");
    expect(bigFive.questionnaire.items).toHaveLength(50);
    expect(Object.keys(bigFive.report.dimensions).sort()).toEqual(bigFive.definition.dimensions.map((d) => d.id).sort());
  });

  it("gives every page a unique title and description", () => {
    const all = (["models", "traits", "articles", "tests", "pages"] as const).flatMap((s) => getEntries(s));
    const titles = all.map((e) => e.frontmatter.seoTitle ?? e.frontmatter.title);
    const descriptions = all.map((e) => e.frontmatter.description);
    expect(new Set(titles).size).toBe(titles.length);
    expect(new Set(descriptions).size).toBe(descriptions.length);
  });
});
