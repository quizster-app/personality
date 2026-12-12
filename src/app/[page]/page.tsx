import { notFound } from "next/navigation";
import { ArticleView } from "@/components/content/article-view";
import { getEntry, getSlugs } from "@/lib/content";
import { entryMetadata } from "@/lib/seo";

/** Standalone pages from content/pages (About, Editorial policy…). */
export const dynamicParams = false;

export function generateStaticParams() {
  return getSlugs("pages").map(({ slug }) => ({ page: slug }));
}

export async function generateMetadata({ params }: PageProps<"/[page]">) {
  const entry = getEntry("pages", (await params).page);
  return entry ? entryMetadata(entry) : {};
}

export default async function Page({ params }: PageProps<"/[page]">) {
  const entry = getEntry("pages", (await params).page);
  if (!entry) notFound();
  return (
    <ArticleView
      entry={entry}
      crumbs={[
        { name: "Home", href: "/" },
        { name: entry.frontmatter.title, href: entry.href },
      ]}
    />
  );
}
