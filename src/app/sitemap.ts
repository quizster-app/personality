import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/config/site";
import { contentSections } from "@/lib/schemas";
import { getEntries } from "@/lib/content";

export const dynamic = "force-static";

/** Lists every indexable page. Results live in the URL fragment, so they never appear here. */
export default function sitemap(): MetadataRoute.Sitemap {
  const entries = contentSections.flatMap((section) => getEntries(section)).filter((e) => e.frontmatter.status === "published");
  const latest = entries.map((e) => e.frontmatter.updatedAt).sort().at(-1);

  const indexes = ["/", "/tests/", "/models/", "/traits/", "/articles/", "/sources/"].map((path) => ({
    url: absoluteUrl(path),
    lastModified: latest,
  }));

  return [
    ...indexes,
    ...entries.map((e) => ({ url: absoluteUrl(e.href), lastModified: e.frontmatter.updatedAt })),
  ];
}
