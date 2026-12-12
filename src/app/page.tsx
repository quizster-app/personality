import { ArrowRight, BookOpen, FlaskConical, ShieldCheck } from "lucide-react";
import { JsonLd } from "@/components/layout/json-ld";
import { ButtonLink } from "@/components/ui/button";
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
    title: "Documented questionnaires",
    text: "Our tests use published, public-domain item pools such as the IPIP, with the source and scoring rules shown on every test page.",
  },
  {
    icon: BookOpen,
    title: "Explained, not just labeled",
    text: "Each result links to plain-English guides on what a trait means, how it is measured and what it does not tell you.",
  },
  {
    icon: ShieldCheck,
    title: "Private by design",
    text: "Tests are scored in your browser. Your answers are never sent to a server.",
  },
];

export default function Home() {
  const tests = getTests();
  const models = getEntries("models");
  const guides = [...getEntries("traits"), ...getEntries("articles")].slice(0, 6);
  const featured = tests[0];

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
            Take free personality tests built on documented questionnaires, then explore what your traits mean through clear,
            referenced guides to the major personality models.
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
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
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
        </section>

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
