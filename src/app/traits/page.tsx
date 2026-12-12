import { SectionIndex } from "@/components/content/section-index";
import { getEntries } from "@/lib/content";
import { buildMetadata } from "@/lib/seo";

const title = "Personality Traits";
const intro = "What individual personality traits mean, how they show up in everyday life, how they are measured and what they are often confused with.";

export const metadata = buildMetadata({ title, description: intro, path: "/traits/" });

export default function Page() {
  return <SectionIndex title={title} intro={intro} href="/traits/" entries={getEntries("traits")} />;
}
