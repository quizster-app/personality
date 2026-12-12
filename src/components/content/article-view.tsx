import type { ReactNode } from "react";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { JsonLd } from "@/components/layout/json-ld";
import { type Entry, getBacklinks, getEntryByRef, getSourcesByIds } from "@/lib/content";
import { type Crumb, articleJsonLd, faqJsonLd } from "@/lib/seo";
import { formatDate } from "@/lib/utils";
import { Faq } from "./faq";
import { Mdx } from "./mdx";
import { Related } from "./related";
import { SourceList } from "./source-list";

/** Standard long-form page: header, table of contents, MDX body, FAQ, sources, related. */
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
  const ref = `${entry.section}/${entry.slug}`;
  const related = [
    ...fm.related.map(getEntryByRef).filter((e): e is Entry => Boolean(e)),
    ...getBacklinks(ref),
  ].filter((e, i, all) => e.href !== entry.href && all.findIndex((x) => x.href === e.href) === i);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      {!isPage && <JsonLd data={[articleJsonLd(entry), faqJsonLd(fm.faq)]} />}
      <Breadcrumbs crumbs={crumbs} />
      <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_16rem]">
        <article data-pagefind-body className="min-w-0">
          <header className="mb-8">
            {fm.eyebrow && <p className="text-sm font-semibold uppercase tracking-wide text-primary">{fm.eyebrow}</p>}
            <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl" data-pagefind-meta="title">
              {fm.title}
            </h1>
            <p className="mt-4 text-lg leading-relaxed text-muted-foreground">{fm.description}</p>
            {headerExtra}
            {showDates && (
              <p className="mt-4 text-sm text-muted-foreground" data-pagefind-ignore>
                Updated {formatDate(fm.updatedAt)}
                {fm.reviewedAt && <> · Reviewed {formatDate(fm.reviewedAt)}</>}
              </p>
            )}
          </header>
          {lead && (
            <div className="mb-12" data-pagefind-ignore>
              {lead}
            </div>
          )}
          <Mdx source={entry.body} />
          {afterBody}
          <Faq items={fm.faq} />
          <div data-pagefind-ignore>
            <SourceList sources={getSourcesByIds(fm.sources)} />
            <Related entries={related} />
          </div>
        </article>
        <aside className="hidden lg:block" data-pagefind-ignore>
          <div className="sticky top-24 space-y-6">
            {entry.headings.length > 1 && (
              <nav aria-label="On this page" className="text-sm">
                <p className="font-semibold">On this page</p>
                <ul className="mt-3 space-y-2 border-l border-border">
                  {entry.headings.map((h) => (
                    <li key={h.id}>
                      <a href={`#${h.id}`} className="-ml-px block border-l border-transparent pl-3 text-muted-foreground hover:border-foreground hover:text-foreground">
                        {h.text}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            )}
            {aside}
          </div>
        </aside>
      </div>
    </div>
  );
}
