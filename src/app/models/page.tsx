import { SectionIndex } from "@/components/content/section-index";
import { getEntries } from "@/lib/content";
import { buildMetadata } from "@/lib/seo";

const title = "Personality Models";
const intro = "Plain-English guides to the major personality frameworks: what each one measures, where it comes from and how strong the evidence behind it is.";

export const metadata = buildMetadata({ title, description: intro, path: "/models/" });

export default function Page() {
  return <SectionIndex title={title} intro={intro} href="/models/" entries={getEntries("models")} />;
}
