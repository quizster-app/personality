import { ArrowRight, BookOpen, FlaskConical, ShieldCheck } from "lucide-react";
import { JsonLd } from "@/components/layout/json-ld";
import { ButtonLink } from "@/components/ui/button";
import { TestGrid } from "@/components/content/test-grid";
import { LinkCard } from "@/components/ui/card";
import { site } from "@/config/site";
import { getEntries, getTests } from "@/lib/content";
import { buildMetadata, websiteJsonLd } from "@/lib/seo";

export const metadata = buildMetadata({
  title: `${site.name}: Free Personality Tests & Guides`,
  description: site.description,
  path: "/",
});

const principles = [
  {
    icon: FlaskConical,
    title: "Clear about the method",
    text: "Every test page explains where the questions come from, how results are worked out and how much weight they deserve.",
  },
  {
    icon: BookOpen,
    title: "Explained, not just labeled",
    text: "Each result links to plain-English guides on what a trait means, how it is measured and what it does not tell you.",
  },
  {
    icon: ShieldCheck,
    title: "Honest about limits",
    text: "Every test says what it can and can't tell you. None is a diagnosis, and none should be used to judge other people.",
  },
];

export default function Home() {
  const tests = getTests();
  const models = getEntries("models");
  const guides = [...getEntries("traits"), ...getEntries("articles")].slice(0, 6);
  const featured = tests.find((t) => t.definition.slug === "big-five-personality-test") ?? tests[0];

  return (
    <>
      <JsonLd data={websiteJsonLd()} />
      <section className="border-b border-border bg-gradient-to-b from-primary/5 to-transparent">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
          <p className="text-sm font-semibold uppercase tracking-wide text-primary">{site.tagline}</p>
          <h1 className="mt-3 max-w-3xl text-4xl font-bold tracking-tight sm:text-5xl">
            Understand your personality, with the research behind it.
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground">
            Take free personality tests, then explore what your traits mean through clear, referenced guides to the major
            personality models.
          </p>
          {featured && (
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink href={featured.entry.href} size="lg">
                Take the {featured.definition.title}
                <ArrowRight className="size-4" />
              </ButtonLink>
              <ButtonLink href="/models/" size="lg" variant="outline">
                Explore personality models
              </ButtonLink>
            </div>
          )}
        </div>
      </section>

      <div className="mx-auto max-w-6xl space-y-20 px-4 py-16 sm:px-6">
        <section aria-labelledby="tests-heading">
          <h2 id="tests-heading" className="text-2xl font-bold tracking-tight">
            Personality tests
          </h2>
          <TestGrid tests={tests.filter((t) => t.definition.category === "personality")} />
        </section>

        {tests.some((t) => t.definition.category === "fun") && (
          <section aria-labelledby="fun-heading">
            <h2 id="fun-heading" className="text-2xl font-bold tracking-tight">
              Fun & AI quizzes
            </h2>
            <p className="mt-2 text-muted-foreground">For fun and reflection. These are not research-based measures.</p>
            <TestGrid tests={tests.filter((t) => t.definition.category === "fun")} />
          </section>
        )}

        <section aria-labelledby="models-heading">
          <h2 id="models-heading" className="text-2xl font-bold tracking-tight">
            Personality models
          </h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {models.map((e) => (
              <LinkCard key={e.href} href={e.href} eyebrow={e.frontmatter.eyebrow} title={e.frontmatter.title} description={e.frontmatter.description} />
            ))}
          </div>
        </section>

        <section aria-labelledby="guides-heading">
          <h2 id="guides-heading" className="text-2xl font-bold tracking-tight">
            Traits & guides
          </h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {guides.map((e) => (
              <LinkCard key={e.href} href={e.href} eyebrow={e.frontmatter.eyebrow} title={e.frontmatter.title} description={e.frontmatter.description} />
            ))}
          </div>
        </section>

        <section aria-labelledby="principles-heading" className="rounded-2xl border border-border bg-muted/30 p-8">
          <h2 id="principles-heading" className="text-2xl font-bold tracking-tight">
            How we build our tests
          </h2>
          <div className="mt-6 grid gap-8 md:grid-cols-3">
            {principles.map(({ icon: Icon, title, text }) => (
              <div key={title}>
                <Icon className="size-6 text-primary" aria-hidden />
                <h3 className="mt-3 font-semibold">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{text}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
