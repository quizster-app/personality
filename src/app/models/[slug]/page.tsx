import { notFound } from "next/navigation";
import { ArticleView } from "@/components/content/article-view";
import { getEntry, getSlugs } from "@/lib/content";
import { entryMetadata } from "@/lib/seo";

export const dynamicParams = false;

export function generateStaticParams() {
  return getSlugs("models");
}

export async function generateMetadata({ params }: PageProps<"/models/[slug]">) {
  const entry = getEntry("models", (await params).slug);
  return entry ? entryMetadata(entry) : {};
}

export default async function Page({ params }: PageProps<"/models/[slug]">) {
  const entry = getEntry("models", (await params).slug);
  if (!entry) notFound();
  return (
    <ArticleView
      entry={entry}
      crumbs={[
        { name: "Home", href: "/" },
        { name: "Models", href: "/models/" },
        { name: entry.frontmatter.title, href: entry.href },
      ]}
    />
  );
}
