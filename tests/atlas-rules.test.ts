import fs from "node:fs";
import { describe, expect, it } from "vitest";
import sitemap from "@/app/sitemap";
import { contentSections } from "@/lib/schemas";
import { getEntries, getTest } from "@/lib/content";

describe("Atlas merge rules", () => {
  it("lists only published pages in the sitemap", () => {
    const urls = sitemap().map((s) => s.url);
    for (const s of contentSections) for (const e of getEntries(s)) {
      expect(urls.includes(`https://personality.quizster.app${e.href}`)).toBe(e.frontmatter.status === "published");
    }
  });
  it("serves the Big Five test at the new slug and redirects the retired one", () => {
    expect(getTest("big-five-personality-test")?.definition.rooquiz.token).toBe("4k9p4rcz");
    expect(getTest("big-five-test")).toBeUndefined();
    const redirects = fs.readFileSync("public/_redirects", "utf8");
    expect(redirects).toMatch(/\/tests\/big-five-test\/\s+\/tests\/big-five-personality-test\/\s+301/);
  });
  it("tags every RooQuiz link in page bodies with UTM", () => {
    for (const s of contentSections) for (const e of getEntries(s)) {
      for (const m of e.body.matchAll(/\]\((https:\/\/quizster\.app\/[^)\s]+)\)/g)) {
        if (e.slug === "big-five-personality-test") expect(m[1]).toContain("utm_source=atlas");
      }
    }
  });
});
