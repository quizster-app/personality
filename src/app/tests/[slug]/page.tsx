import { notFound } from "next/navigation";
import { Assessment } from "@/components/assessment/assessment";
import { ArticleView } from "@/components/content/article-view";
import { Card } from "@/components/ui/card";
import { getEntry, getEntryByRef, getSourcesByIds, getTest, getTests } from "@/lib/content";
import { entryMetadata } from "@/lib/seo";

export const dynamicParams = false;

export function generateStaticParams() {
  return getTests().map((t) => ({ slug: t.definition.slug }));
}

export async function generateMetadata({ params }: PageProps<"/tests/[slug]">) {
  const test = getTest((await params).slug);
  return test ? entryMetadata(test.entry) : {};
}

export default async function Page({ params }: PageProps<"/tests/[slug]">) {
  const test = getTest((await params).slug);
  if (!test) notFound();
  const { definition, questionnaire, report, entry } = test;
  const model = getEntry("models", definition.model);

  const traitHrefs = Object.fromEntries(
    definition.dimensions.flatMap((d) => {
      const trait = d.traitRef ? getEntryByRef(d.traitRef) : undefined;
      return trait ? [[d.id, trait.href]] : [];
    }),
  );
  const questionnaireSources = getSourcesByIds(questionnaire.sources);

  const methodology = (
    <Card className="p-5 text-sm">
      <p className="font-semibold">Methodology</p>
      <dl className="mt-3 space-y-3">
        <div>
          <dt className="text-muted-foreground">Questionnaire</dt>
          <dd>{questionnaire.name}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Items</dt>
          <dd>
            {questionnaire.items.length} statements, {definition.scale.options.length}-point scale
          </dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Scoring</dt>
          <dd>Keyed sum per dimension, shown as position in range (0–100). Not a percentile.</dd>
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
        <div>
          <dt className="text-muted-foreground">License</dt>
          <dd>{questionnaire.license}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Based on</dt>
          <dd>
            {questionnaireSources.map((s, i) => (
              <span key={s.id}>
                {i > 0 && ", "}
                <a href={`#source-${s.id}`} className="text-primary underline-offset-4 hover:underline">
                  {s.label ?? `${s.authors[0]?.split(",")[0] ?? s.title}${s.year ? ` (${s.year})` : ""}`}
                </a>
              </span>
            ))}
          </dd>
        </div>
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
      lead={
        <Assessment
          definition={definition}
          questions={questionnaire.items}
          reportCopy={report}
          traitHrefs={traitHrefs}
        />
      }
    />
  );
}
