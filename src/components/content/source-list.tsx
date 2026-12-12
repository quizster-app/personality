import type { Source } from "@/lib/schemas";

function citation(s: Source) {
  const authors = s.authors.join(", ");
  return [authors, s.year ? `(${s.year}).` : "", `${s.title}.`, s.publisher ? `${s.publisher}.` : ""]
    .filter(Boolean)
    .join(" ");
}

/** Numbered reference list with DOI/URL links. */
export function SourceList({ sources, heading = "Sources" }: { sources: Source[]; heading?: string }) {
  if (sources.length === 0) return null;
  return (
    <section aria-labelledby="sources" className="mt-12 border-t border-border pt-8">
      <h2 id="sources" className="text-lg font-semibold">
        {heading}
      </h2>
      <ol className="mt-4 list-decimal space-y-3 pl-5 text-sm leading-relaxed text-muted-foreground">
        {sources.map((s) => (
          <li key={s.id} id={`source-${s.id}`}>
            {citation(s)}{" "}
            {s.doi ? (
              <a href={`https://doi.org/${s.doi}`} className="break-all text-primary underline-offset-4 hover:underline" rel="noopener noreferrer" target="_blank">
                https://doi.org/{s.doi}
              </a>
            ) : s.url ? (
              <a href={s.url} className="break-all text-primary underline-offset-4 hover:underline" rel="noopener noreferrer" target="_blank">
                {s.url}
              </a>
            ) : null}
            {s.license && <span className="ml-1">· {s.license}</span>}
          </li>
        ))}
      </ol>
    </section>
  );
}
