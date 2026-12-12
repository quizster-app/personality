import { ArrowRight, BookOpen, FlaskConical, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { JsonLd } from "@/components/layout/json-ld";
import { ButtonLink } from "@/components/ui/button";
import { TestGrid } from "@/components/content/test-grid";
import { LinkCard } from "@/components/ui/card";
import { TraitDot, type TraitKey } from "@/components/ui/trait-dot";
import { site } from "@/config/site";
import { getEntries, getEntry, getTests } from "@/lib/content";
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

const trustPoints = ["Free, no sign-up to start", "Based on public-domain IPIP items", "Every guide cites its sources", "Not a diagnosis"];

/** Static sample values, purely to show what a trait-score result looks like. Not real data. */
const sample: { trait: TraitKey; name: string; value: number }[] = [
  { trait: "o", name: "Openness", value: 78 },
  { trait: "c", name: "Conscientiousness", value: 62 },
  { trait: "e", name: "Extraversion", value: 41 },
  { trait: "a", name: "Agreeableness", value: 70 },
  { trait: "n", name: "Neuroticism", value: 35 },
];
const barColor: Record<TraitKey, string> = { o: "bg-trait-o", c: "bg-trait-c", e: "bg-trait-e", a: "bg-trait-a", n: "bg-trait-n" };

const traitShortcuts: { slug: string; trait: TraitKey; name: string; hint: string }[] = [
  { slug: "openness", trait: "o", name: "Openness", hint: "Curiosity" },
  { slug: "conscientiousness", trait: "c", name: "Conscientiousness", hint: "Discipline" },
  { slug: "extraversion", trait: "e", name: "Extraversion", hint: "Energy" },
  { slug: "agreeableness", trait: "a", name: "Agreeableness", hint: "Cooperation" },
  { slug: "neuroticism", trait: "n", name: "Neuroticism", hint: "Stress response" },
];

function SectionHead({ id, title, eyebrow, href, linkLabel }: { id: string; title: string; eyebrow?: string; href?: string; linkLabel?: string }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
      <div>
        {eyebrow && <p className="text-[0.8125rem] font-bold uppercase tracking-[0.08em] text-accent-text">{eyebrow}</p>}
        <h2 id={id} className="text-[length:var(--fs-h2)] font-semibold">
          {title}
        </h2>
      </div>
      {href && (
        <Link href={href} className="inline-flex min-h-11 items-center font-semibold text-primary underline-offset-4 hover:underline">
          {linkLabel} →
        </Link>
      )}
    </div>
  );
}

export default function Home() {
  const tests = getTests();
  const model = getEntries("models")[0];
  const guides = getEntries("articles").slice(0, 3);
  const featuredSlug = "big-five-personality-test";
  const featured = tests.find((t) => t.definition.slug === featuredSlug) ?? tests[0];
  const personality = tests.filter((t) => t.definition.category === "personality");
  // Put the highlighted test in the middle of the first row, as in the design.
  const ordered = featured ? [...personality.filter((t) => t !== featured)] : personality;
  if (featured && personality.includes(featured)) ordered.splice(Math.min(1, ordered.length), 0, featured);
  const fun = tests.filter((t) => t.definition.category === "fun");

  return (
    <>
      <JsonLd data={websiteJsonLd()} />
      <section className="bg-gradient-to-b from-muted to-background py-12 sm:py-16">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 sm:px-6 min-[860px]:grid-cols-[1.15fr_.85fr]">
          <div>
            <p className="text-[0.8125rem] font-bold uppercase tracking-[0.08em] text-accent-text">{site.tagline}</p>
            <h1 className="mb-4 mt-3 text-[length:var(--fs-h1)] font-semibold">Understand your personality, with the research behind it.</h1>
            <p className="max-w-xl text-lg text-muted-foreground">
              Take free personality tests, then explore what your traits mean through clear, referenced guides to the major
              personality models.
            </p>
            {featured && (
              <div className="mt-6 flex flex-wrap gap-3">
                <ButtonLink href={featured.entry.href} size="lg">
                  Take the {featured.definition.title}
                  <ArrowRight className="size-4" aria-hidden />
                </ButtonLink>
                <ButtonLink href="/tests/" size="lg" variant="secondary">
                  See all free tests
                </ButtonLink>
              </div>
            )}
            <ul className="mt-6 flex list-none flex-wrap gap-x-5 gap-y-2 p-0 text-[0.9375rem] text-muted-foreground">
              {trustPoints.map((t) => (
                <li key={t} className="before:mr-1.5 before:font-bold before:text-primary before:content-['✓']">
                  {t}
                </li>
              ))}
            </ul>
          </div>
          <div
            aria-label="Example result preview (illustrative)"
            className="hidden rounded-lg border border-border bg-card p-6 shadow-(--shadow-card) min-[860px]:block"
          >
            <p className="text-[0.8125rem] font-bold uppercase tracking-[0.08em] text-accent-text">Example result · illustrative</p>
            <p className="mb-3 mt-1 font-serif text-xl font-semibold">Your Big Five profile</p>
            <ul className="m-0 grid list-none gap-2.5 p-0">
              {sample.map((s) => (
                <li key={s.trait} className="grid grid-cols-[2rem_1fr_2.4rem] items-center gap-2.5 text-[0.9375rem]">
                  <TraitDot trait={s.trait} />
                  <span className="h-2.5 rounded-full bg-muted" role="img" aria-label={`${s.name}: ${s.value} out of 100 (sample)`}>
                    <span className={`block h-full rounded-full ${barColor[s.trait]}`} style={{ width: `${s.value}%` }} />
                  </span>
                  <span>{s.value}</span>
                </li>
              ))}
            </ul>
            <p className="mb-0 mt-4 text-[0.9375rem] text-muted-foreground">Scores are tendencies, not labels. Sample data, not a real result.</p>
          </div>
        </div>
      </section>

      <section aria-labelledby="tests-heading" className="py-12 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <SectionHead id="tests-heading" title="Free personality tests" href="/tests/" linkLabel="All tests" />
          <TestGrid tests={ordered} featuredSlug={featuredSlug} />
          {fun.length > 0 && (
            <div className="mt-12" role="group" aria-labelledby="fun-heading">
              <h3 id="fun-heading" className="text-xl font-semibold">
                Fun & AI quizzes
              </h3>
              <p className="mt-1 text-muted-foreground">For fun and reflection. These are not research-based measures.</p>
              <TestGrid tests={fun} />
            </div>
          )}
        </div>
      </section>

      <section aria-labelledby="models-heading" className="bg-muted py-12 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <SectionHead id="models-heading" eyebrow="Start here" title="Learn the models" href="/models/" linkLabel="All models" />
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {model && (
              <LinkCard
                href={model.href}
                eyebrow="Model"
                title={model.frontmatter.title}
                description={model.frontmatter.description}
                cta="Read →"
              />
            )}
            <div className="rounded-md border border-border bg-card p-6 shadow-(--shadow-card)">
              <h3 className="text-[0.8125rem] font-bold uppercase tracking-[0.08em] text-accent-text">The five traits</h3>
              <ul className="m-0 mt-2 list-none p-0">
                {traitShortcuts.map((t) => {
                  const entry = getEntry("traits", t.slug);
                  if (!entry) return null;
                  return (
                    <li key={t.slug}>
                      <Link href={entry.href} className="flex min-h-11 items-center gap-3 py-0.5 text-foreground no-underline hover:text-primary">
                        <TraitDot trait={t.trait} />
                        <strong>{t.name}</strong>
                        <span className="ml-auto text-[0.9375rem] text-muted-foreground">{t.hint}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {guides.length > 0 && (
        <section aria-labelledby="guides-heading" className="py-12 sm:py-16">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <SectionHead id="guides-heading" title="Guides" href="/articles/" linkLabel="All guides" />
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {guides.map((e) => (
                <LinkCard key={e.href} href={e.href} eyebrow="Guide" title={e.frontmatter.title} description={e.frontmatter.description} />
              ))}
            </div>
          </div>
        </section>
      )}

      <section aria-labelledby="principles-heading" className="bg-muted py-12 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <h2 id="principles-heading" className="text-[length:var(--fs-h2)] font-semibold">
            How we build our tests
          </h2>
          <div className="mt-6 grid gap-6 md:grid-cols-3">
            {principles.map(({ icon: Icon, title, text }) => (
              <div key={title} className="border-l-[3px] border-accent pl-4">
                <Icon className="size-6 text-primary" aria-hidden />
                <h3 className="mt-2 font-sans text-lg font-bold">{title}</h3>
                <p className="mt-1.5 text-[0.9375rem] text-muted-foreground">{text}</p>
              </div>
            ))}
          </div>
          <p className="mt-7">
            <ButtonLink href="/editorial-policy/" variant="secondary">
              Read our editorial policy
            </ButtonLink>
          </p>
        </div>
      </section>
    </>
  );
}
