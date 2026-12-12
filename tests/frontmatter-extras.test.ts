import { describe, expect, it } from "vitest";
import { frontmatterSchema } from "@/lib/schemas";

const base = {
  title: "A title",
  description: "A description that is long enough to satisfy the fifty character minimum rule.",
  slug: "a-title",
  publishedAt: "2026-12-12",
  updatedAt: "2026-12-12",
};

describe("optional takeaways and facts frontmatter", () => {
  it("accepts pages without them", () => {
    const r = frontmatterSchema.parse(base);
    expect(r.takeaways).toBeUndefined();
    expect(r.facts).toBeUndefined();
  });
  it("accepts 3-5 takeaways and a partial facts object", () => {
    const t = ["First takeaway here", "Second takeaway here", "Third takeaway here"];
    const r = frontmatterSchema.parse({ ...base, takeaways: t, facts: { format: "Multiple choice" } });
    expect(r.takeaways).toEqual(t);
    expect(r.facts).toEqual({ format: "Multiple choice" });
  });
  it("rejects too few takeaways and unknown facts keys", () => {
    expect(frontmatterSchema.safeParse({ ...base, takeaways: ["Only one point here"] }).success).toBe(false);
    expect(frontmatterSchema.safeParse({ ...base, facts: { speed: "fast" } }).success).toBe(false);
  });
});
