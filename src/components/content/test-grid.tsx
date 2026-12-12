import { LinkCard } from "@/components/ui/card";
import type { TestBundle } from "@/lib/content";

/** Grid of test cards. `featuredSlug` gets the highlighted double-width card (home page only). */
export function TestGrid({ tests, featuredSlug }: { tests: TestBundle[]; featuredSlug?: string }) {
  return (
    <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {tests.map(({ definition, entry }) => (
        <LinkCard
          key={definition.slug}
          variant="test"
          featured={definition.slug === featuredSlug}
          href={entry.href}
          eyebrow={entry.frontmatter.eyebrow}
          title={entry.frontmatter.title}
          description={entry.frontmatter.description}
          meta={`${definition.questionCount} questions · ~${definition.estimatedMinutes} min`}
          cta="Start →"
        />
      ))}
    </div>
  );
}
