import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { FilterChips } from "@/components/content/filter-chips";
import { Disclaimer } from "@/components/ui/disclaimer";
import { TestGrid } from "@/components/content/test-grid";
import { getTests } from "@/lib/content";
import { buildMetadata } from "@/lib/seo";

const title = "Free Personality Tests";
const intro =
  "Free personality tests and quizzes. Each one explains what it measures, where its questions come from and how far to trust the result.";

export const metadata = buildMetadata({ title, description: intro, path: "/tests/" });

export default function Page() {
  const tests = getTests();
  const personality = tests.filter((t) => t.definition.category === "personality");
  const fun = tests.filter((t) => t.definition.category === "fun");
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <Breadcrumbs crumbs={[{ name: "Home", href: "/" }, { name: "Tests", href: "/tests/" }]} />
      <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{title}</h1>
      <p className="mt-4 max-w-3xl text-lg leading-relaxed text-muted-foreground">{intro}</p>

      <FilterChips
        items={[
          { href: "/tests/", label: "All", current: true },
          { href: "#personality-tests", label: "Personality" },
          ...(fun.length > 0 ? [{ href: "#fun-quizzes", label: "Fun & AI" }] : []),
        ]}
      />

      <section aria-labelledby="personality-tests" className="mt-8 scroll-mt-24">
        <h2 id="personality-tests" className="text-2xl font-semibold">
          Personality tests
        </h2>
        <p className="mt-2 max-w-3xl text-muted-foreground">
          Short self-reflection tests based on established personality and behavior models.
        </p>
        <TestGrid tests={personality} />
      </section>

      {fun.length > 0 && (
        <section aria-labelledby="fun-quizzes" className="mt-16 scroll-mt-24">
          <h2 id="fun-quizzes" className="text-2xl font-semibold">
            Fun & AI quizzes
          </h2>
          <p className="mt-2 max-w-3xl text-muted-foreground">
            Lighter quizzes for fun and reflection, some with a report written by AI. They are not research-based measures.
          </p>
          <TestGrid tests={fun} />
        </section>
      )}

      <Disclaimer className="mt-16" />
    </div>
  );
}
