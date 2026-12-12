import fs from "node:fs";
import { describe, expect, it } from "vitest";
import { getEntries, getRegistry, getTests } from "@/lib/content";

describe("content registry", () => {
  it("loads and cross-validates all content without errors", () => {
    expect(() => getRegistry()).not.toThrow();
  });

  it("builds only tests that have a RooQuiz token, each with its page", () => {
    const built = getTests().map((t) => t.definition.slug).sort();
    const withToken = fs
      .readdirSync("data/tests")
      .map((f) => JSON.parse(fs.readFileSync(`data/tests/${f}`, "utf8")))
      .filter((t) => t.rooquiz?.token)
      .map((t) => t.slug)
      .sort();
    expect(built).toEqual(withToken);
    for (const t of getTests()) expect(t.entry.href).toBe(`/tests/${t.definition.slug}/`);
  });

  it("keeps draft tests (no token) out of the site entirely", () => {
    const drafts = fs
      .readdirSync("data/tests")
      .map((f) => JSON.parse(fs.readFileSync(`data/tests/${f}`, "utf8")))
      .filter((t) => !t.rooquiz?.token)
      .map((t) => t.slug);
    const testPages = getEntries("tests").map((e) => e.slug);
    for (const slug of drafts) expect(testPages).not.toContain(slug);
  });

  it("gives every page a unique title and description", () => {
    const all = (["models", "traits", "articles", "tests", "pages"] as const).flatMap((s) => getEntries(s));
    const titles = all.map((e) => e.frontmatter.seoTitle ?? e.frontmatter.title);
    const descriptions = all.map((e) => e.frontmatter.description);
    expect(new Set(titles).size).toBe(titles.length);
    expect(new Set(descriptions).size).toBe(descriptions.length);
  });
});
