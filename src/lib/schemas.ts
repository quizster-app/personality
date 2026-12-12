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
  /** Short label shown above the title, e.g. "Trait model". */
  eyebrow: z.string().optional(),
});
export type Frontmatter = z.infer<typeof frontmatterSchema>;

// ---------------------------------------------------------------- Assessments

export const likertOption = z.object({
  value: z.number().int(),
  label: z.string().min(1),
});

export const dimensionSchema = z.object({
  id: slug,
  name: z.string().min(1),
  /** The common OCEAN label this dimension corresponds to. */
  alsoKnownAs: z.string().optional(),
  short: z.string().min(1),
  /** Trait page describing this dimension, if one exists. */
  traitRef: contentRef.optional(),
});

export const bandSchema = z.object({
  id: z.enum(["low", "mid", "high"]),
  label: z.string().min(1),
  /** Inclusive lower bound on the 0–100 position-in-range score. */
  minPercent: z.number().min(0).max(100),
});

export const testSchema = z.object({
  slug,
  title: z.string().min(1),
  model: slug,
  questionnaire: slug,
  estimatedMinutes: z.number().int().positive(),
  instructions: z.string().min(1),
  scale: z.object({
    min: z.number().int(),
    max: z.number().int(),
    options: z.array(likertOption).min(2),
  }),
  dimensions: z.array(dimensionSchema).min(1),
  bands: z.array(bandSchema).length(3),
  itemsPerPage: z.number().int().positive(),
});
export type TestDefinition = z.infer<typeof testSchema>;

export const questionSchema = z.object({
  id: z.string().min(1),
  text: z.string().min(1),
  dimension: slug,
  keyed: z.enum(["+", "-"]),
});
export type Question = z.infer<typeof questionSchema>;

export const questionnaireSchema = z.object({
  id: slug,
  name: z.string().min(1),
  sources: z.array(slug).min(1),
  license: z.string().min(1),
  items: z.array(questionSchema).min(1),
});
export type Questionnaire = z.infer<typeof questionnaireSchema>;

const bandCopy = z.object({
  headline: z.string().min(1),
  summary: z.string().min(1),
  strengths: z.array(z.string()).min(1),
  watchouts: z.array(z.string()).min(1),
});

export const reportSchema = z.object({
  test: slug,
  intro: z.string().min(1),
  disclaimer: z.string().min(1),
  dimensions: z.record(
    z.string(),
    z.object({ low: bandCopy, mid: bandCopy, high: bandCopy }),
  ),
});
export type ReportCopy = z.infer<typeof reportSchema>;
export type BandCopy = z.infer<typeof bandCopy>;
