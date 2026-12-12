import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { z } from "zod";
import {
  type ContentSection,
  type Frontmatter,
  type Source,
  type TestDefinition,
  contentSections,
  frontmatterSchema,
  sourcesFileSchema,
  testSchema,
} from "./schemas";

/**
 * Build-time content registry. Everything is read from disk once, validated with Zod,
 * and cross-checked (source ids, related links, test data ↔ test page ↔ model).
 * Any problem throws, which fails `next build` instead of shipping a broken page.
 */

const ROOT = process.cwd();
const CONTENT_DIR = path.join(ROOT, "content");
const DATA_DIR = path.join(ROOT, "data");

export interface Entry {
  section: ContentSection;
  slug: string;
  /** Site path with trailing slash, e.g. "/models/big-five/". */
  href: string;
  frontmatter: Frontmatter;
  body: string;
  headings: { id: string; text: string }[];
}

export interface TestBundle {
  definition: TestDefinition & { rooquiz: NonNullable<TestDefinition["rooquiz"]> };
  entry: Entry;
}

interface Registry {
  sources: Map<string, Source>;
  entries: Map<ContentSection, Map<string, Entry>>;
  tests: Map<string, TestBundle>;
}

export class ContentError extends Error {
  constructor(problems: string[]) {
    super(`Content validation failed:\n  - ${problems.join("\n  - ")}`);
    this.name = "ContentError";
  }
}

export function sectionHref(section: ContentSection, slug: string): string {
  return section === "pages" ? `/${slug}/` : `/${section}/${slug}/`;
}

function readJson<T>(file: string, schema: z.ZodType<T>, problems: string[]): T | undefined {
  const rel = path.relative(ROOT, file);
  let raw: unknown;
  try {
    raw = JSON.parse(fs.readFileSync(file, "utf8"));
  } catch (error) {
    problems.push(`${rel}: ${(error as Error).message}`);
    return undefined;
  }
  const parsed = schema.safeParse(raw);
  if (!parsed.success) {
    problems.push(`${rel}: ${z.prettifyError(parsed.error)}`);
    return undefined;
  }
  return parsed.data;
}

function listFiles(dir: string, ext: string): string[] {
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(ext))
    .sort()
    .map((f) => path.join(dir, f));
}

/** Matches the ids rehype-slug generates for simple headings. */
export function headingId(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, "")
    .trim()
    .replace(/\s/g, "-");
}

function extractHeadings(body: string): Entry["headings"] {
  return [...body.matchAll(/^##\s+(.+)$/gm)].map((m) => {
    const text = m[1].replace(/[*_`]/g, "").trim();
    return { id: headingId(text), text };
  });
}

function loadEntries(section: ContentSection, problems: string[]): Map<string, Entry> {
  const map = new Map<string, Entry>();
  for (const file of listFiles(path.join(CONTENT_DIR, section), ".mdx")) {
    const rel = path.relative(ROOT, file);
    const { data, content } = matter(fs.readFileSync(file, "utf8"));
    const parsed = frontmatterSchema.safeParse(data);
    if (!parsed.success) {
      problems.push(`${rel}: ${z.prettifyError(parsed.error)}`);
      continue;
    }
    const fm = parsed.data;
    if (path.basename(file, ".mdx") !== fm.slug) {
      problems.push(`${rel}: frontmatter slug "${fm.slug}" must match the file name`);
    }
    map.set(fm.slug, {
      section,
      slug: fm.slug,
      href: sectionHref(section, fm.slug),
      frontmatter: fm,
      body: content,
      headings: extractHeadings(content),
    });
  }
  return map;
}

function buildRegistry(): Registry {
  const problems: string[] = [];

  const sourceList = readJson(path.join(DATA_DIR, "sources.json"), sourcesFileSchema, problems) ?? [];
  const sources = new Map<string, Source>();
  for (const s of sourceList) {
    if (sources.has(s.id)) problems.push(`data/sources.json: duplicate source id "${s.id}"`);
    sources.set(s.id, s);
  }

  const entries = new Map<ContentSection, Map<string, Entry>>();
  for (const section of contentSections) entries.set(section, loadEntries(section, problems));

  const tests = new Map<string, TestBundle>();
  const drafts = new Set<string>();
  for (const file of listFiles(path.join(DATA_DIR, "tests"), ".json")) {
    const definition = readJson(file, testSchema, problems);
    if (!definition) continue;
    const where = `data/tests/${definition.slug}.json`;
    if (path.basename(file, ".json") !== definition.slug) problems.push(`${where}: slug must match the file name`);
    const entry = entries.get("tests")?.get(definition.slug);
    if (!entry) problems.push(`${where}: missing page content/tests/${definition.slug}.mdx`);
    if (definition.model && !entries.get("models")?.has(definition.model)) {
      problems.push(`${where}: unknown model "${definition.model}"`);
    }
    if (!definition.rooquiz) {
      // Not published in RooQuiz yet: keep it out of the build entirely.
      drafts.add(definition.slug);
      continue;
    }
    if (entry) tests.set(definition.slug, { definition: { ...definition, rooquiz: definition.rooquiz }, entry });
  }
  for (const [slug] of entries.get("tests") ?? []) {
    if (!fs.existsSync(path.join(DATA_DIR, "tests", `${slug}.json`))) {
      problems.push(`content/tests/${slug}.mdx: no matching data/tests/${slug}.json`);
    }
  }
  for (const slug of drafts) {
    entries.get("tests")?.delete(slug);
    if (process.env.NODE_ENV !== "test") console.warn(`[content] test "${slug}" has no RooQuiz token yet: skipped`);
  }

  // Cross-references: every cited source and related link must resolve.
  const refExists = (ref: string) => {
    const [section, slug] = ref.split("/") as [ContentSection, string];
    return entries.get(section)?.has(slug) ?? false;
  };
  for (const [section, map] of entries) {
    for (const entry of map.values()) {
      const rel = `content/${section}/${entry.slug}.mdx`;
      for (const id of entry.frontmatter.sources) {
        if (!sources.has(id)) problems.push(`${rel}: unknown source "${id}"`);
      }
      for (const ref of entry.frontmatter.related) {
        if (!refExists(ref)) problems.push(`${rel}: related link "${ref}" does not exist`);
      }
    }
  }

  // Published pages must not contain dead internal links (a link to a page that is not built).
  const knownPaths = new Set<string>(["/", "/tests/", "/models/", "/traits/", "/articles/", "/sources/"]);
  for (const map of entries.values()) for (const e of map.values()) knownPaths.add(e.href);
  for (const [section, map] of entries) {
    for (const entry of map.values()) {
      if (entry.frontmatter.status !== "published") continue;
      for (const m of entry.body.matchAll(/\]\((\/[^)#\s]*)/g)) {
        if (!knownPaths.has(m[1])) problems.push(`content/${section}/${entry.slug}.mdx: dead internal link ${m[1]}`);
      }
    }
  }
  if (problems.length > 0) throw new ContentError(problems);
  return { sources, entries, tests };
}

let registry: Registry | undefined;

export function getRegistry(): Registry {
  registry ??= buildRegistry();
  return registry;
}

// ---------------------------------------------------------------- Public getters

const byNewest = (a: Entry, b: Entry) =>
  b.frontmatter.updatedAt.localeCompare(a.frontmatter.updatedAt) || a.slug.localeCompare(b.slug);

export function getEntries(section: ContentSection): Entry[] {
  return [...(getRegistry().entries.get(section)?.values() ?? [])].sort(byNewest);
}

export function getEntry(section: ContentSection, slug: string): Entry | undefined {
  return getRegistry().entries.get(section)?.get(slug);
}

export function getEntryByRef(ref: string): Entry | undefined {
  const [section, slug] = ref.split("/") as [ContentSection, string];
  return getEntry(section, slug);
}

export function getSlugs(section: ContentSection): { slug: string }[] {
  return getEntries(section).map((e) => ({ slug: e.slug }));
}

export function getSources(): Source[] {
  return [...getRegistry().sources.values()];
}

export function getSourcesByIds(ids: string[]): Source[] {
  const { sources } = getRegistry();
  return ids.map((id) => sources.get(id)).filter((s): s is Source => Boolean(s));
}

export function getTests(): TestBundle[] {
  return [...getRegistry().tests.values()];
}

export function getTest(slug: string): TestBundle | undefined {
  return getRegistry().tests.get(slug);
}

/** Entries in a section that link to the given ref, for "related" back-links. */
export function getBacklinks(ref: string): Entry[] {
  const all = contentSections.flatMap((s) => getEntries(s));
  return all.filter((e) => e.frontmatter.related.includes(ref));
}
