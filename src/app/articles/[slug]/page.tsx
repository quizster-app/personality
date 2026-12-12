import { notFound } from "next/navigation";
import { ArticleView } from "@/components/content/article-view";
import { getEntry, getSlugs } from "@/lib/content";
import { entryMetadata } from "@/lib/seo";

export const dynamicParams = false;

export function generateStaticParams() {
  return getSlugs("articles");
}

export async function generateMetadata({ params }: PageProps<"/articles/[slug]">) {
  const entry = getEntry("articles", (await params).slug);
  return entry ? entryMetadata(entry) : {};
}

export default async function Page({ params }: PageProps<"/articles/[slug]">) {
  const entry = getEntry("articles", (await params).slug);
  if (!entry) notFound();
  return (
    <ArticleView
      entry={entry}
      crumbs={[
        { name: "Home", href: "/" },
        { name: "Guides", href: "/articles/" },
        { name: entry.frontmatter.title, href: entry.href },
      ]}
    />
  );
}
