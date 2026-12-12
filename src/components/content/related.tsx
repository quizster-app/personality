import { LinkCard } from "@/components/ui/card";
import type { Entry } from "@/lib/content";

const sectionLabel: Record<string, string> = {
  models: "Model",
  traits: "Trait",
  articles: "Guide",
  tests: "Test",
  pages: "Page",
};

/** At most three: one per page type first (in the page's own `related` order), then the rest in order. */
export function pickRelated(entries: Entry[], limit = 3): Entry[] {
  const seen = new Set<string>();
  const firstOfType = entries.filter((e) => (seen.has(e.section) ? false : (seen.add(e.section), true)));
  const rest = entries.filter((e) => !firstOfType.includes(e));
  return [...firstOfType, ...rest].slice(0, limit);
}

export function Related({ entries, heading = "Keep exploring" }: { entries: Entry[]; heading?: string }) {
  const shown = pickRelated(entries);
  if (shown.length === 0) return null;
  return (
    <section aria-labelledby="related" className="mt-12">
      <h2 id="related" className="text-xl font-semibold">
        {heading}
      </h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((e) => (
          <LinkCard key={e.href} href={e.href} eyebrow={sectionLabel[e.section]} title={e.frontmatter.title} description={e.frontmatter.description} />
        ))}
      </div>
    </section>
  );
}
