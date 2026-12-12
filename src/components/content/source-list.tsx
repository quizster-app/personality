import Link from "next/link";
import type { Source } from "@/lib/schemas";
import { formatDate } from "@/lib/utils";

function citation(s: Source) {
  const authors = s.authors.join(", ");
  return [authors, s.year ? `(${s.year}).` : "", `${s.title}.`, s.publisher ? `${s.publisher}.` : ""]
    .filter(Boolean)
    .join(" ");
}

function Item({ s }: { s: Source }) {
  const linkClass = "ml-1 inline-block break-all text-[0.8125rem] font-semibold text-primary underline underline-offset-3";
  return (
    <li id={`source-${s.id}`}>
      {citation(s)}
      {s.doi ? (
        <a href={`https://doi.org/${s.doi}`} className={linkClass} rel="noopener noreferrer" target="_blank">
          doi:{s.doi} ↗
        </a>
      ) : s.url ? (
        <a href={s.url} className={linkClass} rel="noopener noreferrer" target="_blank">
          {new URL(s.url).hostname.replace(/^www\./, "")} ↗
        </a>
      ) : null}
      {s.license && <span className="ml-1">· {s.license}</span>}
    </li>
  );
}

const VISIBLE = 3;
const COLLAPSE_OVER = 6;

/** Numbered reference list. Long lists keep the first three visible and fold the rest. */
export function SourceList({
  sources,
  heading = "Sources",
  id = "sources",
  review,
}: {
  sources: Source[];
  heading?: string;
  id?: string;
  /** Review dates shown under the heading (articles only). */
  review?: { updatedAt: string; reviewedAt?: string };
}) {
  if (sources.length === 0) return null;
  const olClass = "m-0 grid list-decimal gap-3 pl-6 text-[0.9375rem] leading-relaxed text-muted-foreground";
  const fold = sources.length > COLLAPSE_OVER;
  return (
    <section aria-labelledby={id} className="mt-12 border-t border-border pt-8">
      <h2 id={id} className="scroll-mt-24 text-xl font-semibold">
        {heading}
      </h2>
      {review && (
        <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[0.9375rem] text-muted-foreground">
          <span>
            <b className="font-semibold text-muted-foreground">Updated</b> {formatDate(review.updatedAt)}
          </span>
          {review.reviewedAt && (
            <span>
              <b className="font-semibold text-muted-foreground">Reviewed</b> {formatDate(review.reviewedAt)}
            </span>
          )}
          <Link href="/editorial-policy/" className="font-semibold text-primary underline underline-offset-3">
            How we review →
          </Link>
        </p>
      )}
      <ol className={`mt-4 ${olClass}`}>
        {(fold ? sources.slice(0, VISIBLE) : sources).map((s) => (
          <Item key={s.id} s={s} />
        ))}
      </ol>
      {fold && (
        <details className="group mt-3">
          <summary className="flex min-h-11 cursor-pointer items-center font-semibold text-primary">
            Show {sources.length - VISIBLE} more sources
          </summary>
          <ol start={VISIBLE + 1} className={olClass}>
            {sources.slice(VISIBLE).map((s) => (
              <Item key={s.id} s={s} />
            ))}
          </ol>
        </details>
      )}
    </section>
  );
}
