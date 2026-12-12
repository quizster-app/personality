import { SectionIndex } from "@/components/content/section-index";
import { getEntries } from "@/lib/content";
import { buildMetadata } from "@/lib/seo";

const title = "Personality Guides";
const intro = "Guides to how personality tests work, how to read your results and how to judge the quality of a personality assessment.";

export const metadata = buildMetadata({ title, description: intro, path: "/articles/" });

export default function Page() {
  return <SectionIndex title={title} intro={intro} href="/articles/" entries={getEntries("articles")} />;
}
