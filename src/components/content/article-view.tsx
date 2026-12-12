import type { ReactNode } from "react";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { JsonLd } from "@/components/layout/json-ld";
import { Disclaimer } from "@/components/ui/disclaimer";
import { TraitDot, type TraitKey } from "@/components/ui/trait-dot";
import { type Entry, getBacklinks, getEntryByRef, getSourcesByIds } from "@/lib/content";
import { type Crumb, articleJsonLd, faqJsonLd } from "@/lib/seo";
import { formatDate } from "@/lib/utils";
import { CtaBand } from "./cta-band";
import { Faq } from "./faq";
import { Mdx } from "./mdx";
import { Related } from "./related";
import { SourceList } from "./source-list";
import { Toc } from "./toc";

/** Big Five traits in OCEAN order, for the letter dot and "n of 5" label on trait pages. */
const TRAITS: Record<string, TraitKey> = { openness: "o", conscientiousness: "c", extraversion: "e", agreeableness: "a", neuroticism: "n" };
const TRAIT_ORDER = Object.keys(TRAITS);
/** Trait pages that get the "not a diagnosis" notice after the body. */
const SENSITIVE = new Set(["neuroticism"]);

function readingMinutes(body: string): number {
  const words = body.trim().split(/\s+/).length;
  return Math.max(1, Math.round(words / 220));
}

/** Standard long-form page: header, table of contents, MDX body, test CTA, FAQ, sources, related. */
export async function ArticleView({
  entry,
  crumbs,
  aside,
  lead,
  afterBody,
  headerExtra,
  showDates = true,
}: {
  entry: Entry;
  crumbs: Crumb[];
  aside?: ReactNode;
  /** Rendered between the header and the body, e.g. an interactive test. */
  lead?: ReactNode;
  afterBody?: ReactNode;
  /** Rendered inside the header after the description, e.g. a facts bar. */
  headerExtra?: ReactNode;
  /** Set false to hide the "Updated / Reviewed" line (test pages). */
  showDates?: boolean;
}) {
  const fm = entry.frontmatter;
  const isPage = entry.section === "pages";
  const isLongForm = entry.section === "models" || entry.section === "traits" || entry.section === "articles";
  const ref = `${entry.section}/${entry.slug}`;
  const related = [
    ...fm.related.map(getEntryByRef).filter((e): e is Entry => Boolean(e)),
    ...getBacklinks(ref),
  ].filter((e, i, all) => e.href !== entry.href && all.findIndex((x) => x.href === e.href) === i);
  const sources = getSourcesByIds(fm.sources);
  const traitKey = entry.section === "traits" ? TRAITS[entry.slug] : undefined;
  const test = fm.related.map(getEntryByRef).find((e) => e?.section === "tests");
  const showToc = entry.headings.length > 1;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      {!isPage && <JsonLd data={[articleJsonLd(entry), faqJsonLd(fm.faq)]} />}
      <Breadcrumbs crumbs={crumbs} />
      <div className="grid gap-16 min-[1000px]:grid-cols-[minmax(0,1fr)_15rem]">
        <article data-pagefind-body className="min-w-0">
          <header className="mb-8">
            {traitKey ? (
              <div className="flex items-center gap-3">
                <TraitDot trait={traitKey} size="lg" />
                <p className="m-0 text-[0.8125rem] font-bold uppercase tracking-[0.08em] text-accent-text">
                  {fm.eyebrow ?? "Big Five trait"} · {TRAIT_ORDER.indexOf(entry.slug) + 1} of {TRAIT_ORDER.length}
                </p>
              </div>
            ) : (
              fm.eyebrow && <p className="text-[0.8125rem] font-bold uppercase tracking-[0.08em] text-accent-text">{fm.eyebrow}</p>
            )}
            <h1 className="mt-3 text-[clamp(1.875rem,1.5rem+1.8vw,3rem)] font-semibold" data-pagefind-meta="title">
              {fm.title}
            </h1>
            <p className="mt-4 max-w-[68ch] text-lg leading-relaxed text-muted-foreground">{fm.description}</p>
            {headerExtra}
            {showDates && (
            <p className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-[0.9375rem] text-muted-foreground" data-pagefind-ignore>
              {isLongForm && <span>{readingMinutes(entry.body)} min read</span>}
              <span>Updated {formatDate(fm.updatedAt)}</span>
              {fm.reviewedAt && <span>Reviewed {formatDate(fm.reviewedAt)}</span>}
              {sources.length > 0 && (
                <a href="#sources" className="font-semibold text-primary underline underline-offset-3">
                  {sources.length} sources
                </a>
              )}
            </p>
            )}
          </header>
          {fm.takeaways && (
            <section aria-labelledby="takeaways" className="mb-8 max-w-[68ch] rounded-md bg-primary-tint p-5">
              <h2 id="takeaways" className="m-0 mb-2 font-sans text-lg font-bold">
                {entry.section === "traits" ? "In brief" : "Key takeaways"}
              </h2>
              <ul className="m-0 list-disc space-y-1 pl-5">
                {fm.takeaways.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </section>
          )}
          {showToc && (
            <details className="mb-8 rounded-md border border-border bg-card px-4 min-[1000px]:hidden" data-pagefind-ignore>
              <summary className="flex min-h-11 cursor-pointer items-center font-semibold">On this page</summary>
              <div className="pb-3">
                <Toc headings={entry.headings} />
              </div>
            </details>
          )}
          {lead && (
            <div className="mb-12" data-pagefind-ignore>
              {lead}
            </div>
          )}
          <Mdx source={entry.body} />
          {afterBody}
          {SENSITIVE.has(entry.slug) && entry.section === "traits" && <Disclaimer className="mt-10" />}
          {isLongForm && (
            <CtaBand
              title="See where you land"
              text="Answer a short test and get a plain-English explanation of your results. Free, no sign-up to start."
              href={test?.href ?? "/tests/"}
              label="Take a free test"
            />
          )}
          <Faq items={fm.faq} />
          <div data-pagefind-ignore>
            <SourceList sources={sources} review={isLongForm ? { updatedAt: fm.updatedAt, reviewedAt: fm.reviewedAt } : undefined} />
            <Related entries={related} />
          </div>
        </article>
        <aside className="hidden min-[1000px]:block" data-pagefind-ignore>
          <div className="sticky top-24 space-y-6">
            {showToc && (
              <nav aria-label="On this page">
                <p className="mb-2 font-bold">On this page</p>
                <Toc headings={entry.headings} />
              </nav>
            )}
            {aside}
          </div>
        </aside>
      </div>
    </div>
  );
}
