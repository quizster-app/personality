import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { LinkCard } from "@/components/ui/card";
import { getTests } from "@/lib/content";
import { buildMetadata } from "@/lib/seo";

const title = "Free Personality Tests";
const intro =
  "Personality tests built on documented questionnaires, scored transparently in your browser. Each test explains what it measures, where its questions come from and what its limits are.";

export const metadata = buildMetadata({ title, description: intro, path: "/tests/" });

export default function Page() {
  const tests = getTests();
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <Breadcrumbs crumbs={[{ name: "Home", href: "/" }, { name: "Tests", href: "/tests/" }]} />
      <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{title}</h1>
      <p className="mt-4 max-w-3xl text-lg leading-relaxed text-muted-foreground">{intro}</p>
      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {tests.map(({ definition, questionnaire, entry }) => (
          <LinkCard
            key={definition.slug}
            href={entry.href}
            eyebrow={entry.frontmatter.eyebrow}
            title={entry.frontmatter.title}
            description={entry.frontmatter.description}
            meta={`${questionnaire.items.length} statements · ~${definition.estimatedMinutes} min · Free`}
          />
        ))}
      </div>
    </div>
  );
}
