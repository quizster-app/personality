import Link from "next/link";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { SourceList } from "@/components/content/source-list";
import { getSources } from "@/lib/content";
import { buildMetadata } from "@/lib/seo";

const title = "Sources & Methodology";
const description =
  "The questionnaires, research papers and official references behind our personality tests and guides, and how we choose and check them.";

export const metadata = buildMetadata({ title, description, path: "/sources/" });

const typeLabel = {
  official: "Official questionnaires and item pools",
  academic: "Research papers and books",
  secondary: "Secondary references",
} as const;

export default function Page() {
  const sources = getSources();
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <Breadcrumbs crumbs={[{ name: "Home", href: "/" }, { name: title, href: "/sources/" }]} />
      <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{title}</h1>
      <p className="mt-4 text-lg leading-relaxed text-muted-foreground">{description}</p>
      <div className="prose prose-neutral mt-8 max-w-none">
        <p>
          Every test and guide on this site lists the sources it relies on. We prefer, in this order: the original questionnaire
          or item pool published by its authors; peer-reviewed research; and only then reputable secondary references. We use
          questionnaire items only when their license allows it, and we write all result descriptions ourselves.
        
          For background on the item pool most of our Big Five material draws on, see <Link href="/articles/ipip-explained/">IPIP explained</Link>.
        </p>
        <p>
          Scores are calculated using the scoring key published with each questionnaire. Where a test has no
          published norms for the general population, we report where your answers fall within the possible range rather than a
          percentile, and we say so on the results page.
        </p>
      </div>
      {(["official", "academic", "secondary"] as const).map((type) => (
        <SourceList key={type} id={`sources-${type}`} heading={typeLabel[type]} sources={sources.filter((s) => s.type === type)} />
      ))}
    </div>
  );
}
