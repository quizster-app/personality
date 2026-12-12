import { LinkCard } from "@/components/ui/card";
import type { TestBundle } from "@/lib/content";

export function TestGrid({ tests }: { tests: TestBundle[] }) {
  return (
    <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {tests.map(({ definition, entry }) => (
        <LinkCard
          key={definition.slug}
          href={entry.href}
          eyebrow={entry.frontmatter.eyebrow}
          title={entry.frontmatter.title}
          description={entry.frontmatter.description}
          meta={`${definition.questionCount} questions · ~${definition.estimatedMinutes} min · Free`}
        />
      ))}
    </div>
  );
}
