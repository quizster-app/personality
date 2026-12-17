import { z } from "zod";

// YAML frontmatter parses unquoted dates into Date objects; normalize them back to YYYY-MM-DD.
const isoDate = z.preprocess(
  (v) => (v instanceof Date ? v.toISOString().slice(0, 10) : v),
  z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD"),
);
const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use kebab-case");

/** A reference to another page, written as "<section>/<slug>", e.g. "traits/extraversion". */
export const contentRef = z
  .string()
  .regex(/^(models|traits|articles|tests)\/[a-z0-9-]+$/, 'Use "<section>/<slug>"');

export const faqItem = z.object({
  q: z.string().min(1),
  a: z.string().min(1),
});

// ---------------------------------------------------------------- Sources

export const sourceSchema = z
  .object({
    id: slug,
    title: z.string().min(1),
    /** Short in-text label, e.g. "Goldberg (1992)". Derived from author and year when omitted. */
    label: z.string().optional(),
    authors: z.array(z.string()).default([]),
    year: z.number().int().optional(),
    /** Journal, book or publisher, as it would appear in a citation. */
    publisher: z.string().optional(),
    url: z.url().optional(),
    doi: z.string().regex(/^10\.\d{4,}\//, "DOI without the https://doi.org/ prefix").optional(),
    type: z.enum(["academic", "official", "secondary"]),
    license: z.string().optional(),
    note: z.string().optional(),
    /** Date a person last checked the link and the citation details. */
    lastVerified: isoDate.optional(),
  })
  .refine((s) => s.url || s.doi, { message: "A source needs a url or a doi" });
export type Source = z.infer<typeof sourceSchema>;

export const sourcesFileSchema = z.array(sourceSchema);

// ---------------------------------------------------------------- MDX frontmatter

export const contentSections = ["models", "traits", "articles", "tests", "pages"] as const;
export type ContentSection = (typeof contentSections)[number];

export const frontmatterSchema = z.object({
  title: z.string().min(1),
  /** Optional shorter title for <title>; falls back to `title`. */
  seoTitle: z.string().optional(),
  description: z.string().min(50).max(170),
  slug,
  publishedAt: isoDate,
  updatedAt: isoDate,
  reviewedAt: isoDate.optional(),
  sources: z.array(slug).default([]),
  related: z.array(contentRef).default([]),
  faq: z.array(faqItem).default([]),
  /**
   * Optional 3-5 short bullets: "In brief" on trait pages, "Key takeaways" elsewhere.
   * Written by the content team; the block is not rendered when this is absent.
   */
  takeaways: z.array(z.string().min(10).max(220)).min(3).max(5).optional(),
  /**
   * Optional at-a-glance facts for test pages (facts bar). Each is a short phrase;
   * a missing field is simply not shown.
   */
  facts: z
    .object({
      /** Question format, e.g. "Multiple choice". */
      format: z.string().min(2).max(40).optional(),
      /** Pacing, e.g. "At your own pace". */
      pace: z.string().min(2).max(40).optional(),
      /** Where the items come from, e.g. "IPIP-based". */
      basis: z.string().min(2).max(40).optional(),
    })
    .strict()
    .optional(),
  /** Short label shown above the title, e.g. "Trait model". */
  eyebrow: z.string().optional(),
  /** Only "published" pages are indexable and listed in the sitemap; others are built with noindex. Defaults to published. */
  status: z.enum(["draft", "review", "published"]).default("published"),
});
export type Frontmatter = z.infer<typeof frontmatterSchema>;

// ---------------------------------------------------------------- Tests (hosted on RooQuiz)

export const testCategories = ["personality", "fun"] as const;
export type TestCategory = (typeof testCategories)[number];

/**
 * A test page's data. The test itself (questions, scoring, result page) is built and hosted in
 * RooQuiz and embedded on the page; this file describes it so the page can explain it honestly.
 */
export const testSchema = z.object({
  slug,
  title: z.string().min(1),
  /** "personality": based on an established model. "fun": entertainment / AI-generated, not a research scale. */
  category: z.enum(testCategories),
  /** Model page this test is based on, if any. */
  model: slug.optional(),
  questionCount: z.number().int().positive(),
  estimatedMinutes: z.number().int().positive(),
  /** How the result is produced, shown in the methodology card. */
  format: z.enum(["trait-scores", "type", "knowledge", "ai-report"]),
  /** One line describing what the taker gets, e.g. "Scores on five traits with a radar chart". */
  result: z.string().min(1),
  /** One or two sentences on where the questions come from and how far to trust them. */
  basis: z.string().min(1),
  /** Omit until the quiz is published in RooQuiz; tests without it are not built. */
  rooquiz: z
    .object({
      /** Quiz public token, from RooQuiz → Share → Embed. */
      token: z.string().regex(/^[A-Za-z0-9_-]+$/),
      /** The quiz domain's embed script. */
      scriptSrc: z
        .url()
        .refine((u) => u.startsWith("https://") && u.endsWith("/embed.js"), "Use https://<quiz-domain>/embed.js")
        .default("https://quizster.app/embed.js"),
      /** Recorded with every response so RooQuiz Insights can attribute it to this site. */
      utmSource: z.string().default("personality.quizster.app"),
      /** Overrides the fallback link's utm_campaign (default: the test's model slug, or "tests"). */
      utmCampaign: z.string().regex(/^[A-Za-z0-9_-]+$/).optional(),
    })
    .optional(),
});
export type TestDefinition = z.infer<typeof testSchema>;
