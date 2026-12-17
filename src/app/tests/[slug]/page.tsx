import { notFound } from "next/navigation";
import { RooQuizEmbed } from "@/components/assessment/rooquiz-embed";
import { ArticleView } from "@/components/content/article-view";
import { Callout } from "@/components/content/callout";
import { FactsBar } from "@/components/content/facts-bar";
import { Disclaimer } from "@/components/ui/disclaimer";
import { Card } from "@/components/ui/card";
import { getEntry, getTest, getTests } from "@/lib/content";
import type { TestDefinition } from "@/lib/schemas";
import { EMBED_VERIFIED } from "@/config/site";
import { entryMetadata } from "@/lib/seo";

export const dynamicParams = false;

export function generateStaticParams() {
  return getTests().map((t) => ({ slug: t.definition.slug }));
}

export async function generateMetadata({ params }: PageProps<"/tests/[slug]">) {
  const test = getTest((await params).slug);
  return test ? entryMetadata(test.entry) : {};
}

const formatShort: Record<TestDefinition["format"], string> = {
  "trait-scores": "Trait scores",
  type: "One result type",
  knowledge: "Scored quiz",
  "ai-report": "AI-written report",
};

export default async function Page({ params }: PageProps<"/tests/[slug]">) {
  const test = getTest((await params).slug);
  if (!test) notFound();
  const { definition, entry } = test;
  const model = definition.model ? getEntry("models", definition.model) : undefined;

  const methodology = (
    <Card className="p-5 text-sm">
      <p className="font-semibold">About this test</p>
      <dl className="mt-3 space-y-3">
        <div>
          <dt className="text-muted-foreground">You get</dt>
          <dd>{definition.result}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Questions</dt>
          <dd>{definition.basis}</dd>
        </div>
        {model && (
          <div>
            <dt className="text-muted-foreground">Model</dt>
            <dd>
              <a href={model.href} className="text-primary underline-offset-4 hover:underline">
                {model.frontmatter.title}
              </a>
            </dd>
          </div>
        )}
      </dl>
    </Card>
  );

  return (
    <ArticleView
      entry={entry}
      crumbs={[
        { name: "Home", href: "/" },
        { name: "Tests", href: "/tests/" },
        { name: entry.frontmatter.title, href: entry.href },
      ]}
      aside={methodology}
      showDates={false}
      headerExtra={
        <FactsBar
          items={[
            { label: "Questions", value: String(definition.questionCount) },
            { label: "Time", value: `~${definition.estimatedMinutes} min` },
            { label: "Price", value: "Free" },
            { label: "Result", value: formatShort[definition.format] },
            { label: "Format", value: entry.frontmatter.facts?.format },
            { label: "Pace", value: entry.frontmatter.facts?.pace },
            { label: "Basis", value: entry.frontmatter.facts?.basis },
          ]}
        />
      }
      lead={
        <>
          {definition.category === "fun" && (
            <Callout type="caution">
              This is a quiz for fun and self-reflection. Its questions and results were written for entertainment and are not a
              research-based personality measure.
            </Callout>
          )}
          {EMBED_VERIFIED ? (
            <RooQuizEmbed
              token={definition.rooquiz.token}
              scriptSrc={definition.rooquiz.scriptSrc}
              utmSource={definition.rooquiz.utmSource}
              title={definition.title}
            />
          ) : null}
          <Disclaimer className="mt-4" />
          <p className="mt-4 text-sm text-muted-foreground">
            {EMBED_VERIFIED ? "Having trouble loading the test? " : ""}
            <a
              href={`${new URL(definition.rooquiz.scriptSrc).origin}/a/${definition.rooquiz.token}?utm_source=${definition.rooquiz.utmSource}&utm_medium=site&utm_campaign=${definition.rooquiz.utmCampaign ?? definition.model ?? "tests"}&utm_content=fallback`}
              rel="noopener"
              className="text-primary underline underline-offset-4"
            >
              Open the test on RooQuiz
            </a>
            .
          </p>
        </>
      }
    />
  );
}
