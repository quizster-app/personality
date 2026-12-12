import { LinkCard } from "@/components/ui/card";
import type { Entry } from "@/lib/content";

const sectionLabel: Record<string, string> = {
  models: "Personality model",
  traits: "Trait",
  articles: "Guide",
  tests: "Test",
  pages: "Page",
};

export function Related({ entries, heading = "Related" }: { entries: Entry[]; heading?: string }) {
  if (entries.length === 0) return null;
  return (
    <section aria-labelledby="related" className="mt-12">
      <h2 id="related" className="text-lg font-semibold">
        {heading}
      </h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        {entries.map((e) => (
          <LinkCard
            key={e.href}
            href={e.href}
            eyebrow={e.frontmatter.eyebrow ?? sectionLabel[e.section]}
            title={e.frontmatter.title}
            description={e.frontmatter.description}
          />
        ))}
      </div>
    </section>
  );
}
