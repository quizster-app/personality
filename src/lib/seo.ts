import type { Metadata } from "next";
import { SITE_URL, absoluteUrl, site } from "@/config/site";
import type { Entry } from "./content";

interface PageMeta {
  title: string;
  description: string;
  /** Site path, e.g. "/tests/big-five-personality-test/". */
  path: string;
  type?: "website" | "article";
  publishedAt?: string;
  updatedAt?: string;
  noindex?: boolean;
}

/** Per-page metadata: unique title/description, canonical URL, Open Graph and Twitter cards. */
export function buildMetadata({ title, description, path, type = "website", publishedAt, updatedAt, noindex }: PageMeta): Metadata {
  const url = absoluteUrl(path);
  return {
    title,
    description,
    alternates: { canonical: url },
    ...(noindex ? { robots: { index: false, follow: true } } : {}),
    openGraph: {
      type,
      url,
      title,
      description,
      siteName: site.name,
      locale: site.locale,
      ...(type === "article" ? { publishedTime: publishedAt, modifiedTime: updatedAt } : {}),
    },
    twitter: { card: "summary_large_image", title, description },
  };
}

export function entryMetadata(entry: Entry): Metadata {
  const fm = entry.frontmatter;
  return buildMetadata({
    title: fm.seoTitle ?? fm.title,
    description: fm.description,
    path: entry.href,
    type: entry.section === "pages" ? "website" : "article",
    publishedAt: fm.publishedAt,
    updatedAt: fm.updatedAt,
    noindex: fm.status !== "published",
  });
}

// ---------------------------------------------------------------- JSON-LD

export interface Crumb {
  name: string;
  href: string;
}

export function breadcrumbJsonLd(crumbs: Crumb[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.name,
      item: absoluteUrl(c.href),
    })),
  };
}

const publisher = {
  "@type": "Organization",
  name: site.parentName,
  url: site.parentUrl,
};

export function articleJsonLd(entry: Entry) {
  const fm = entry.frontmatter;
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: fm.title,
    description: fm.description,
    url: absoluteUrl(entry.href),
    mainEntityOfPage: absoluteUrl(entry.href),
    datePublished: fm.publishedAt,
    dateModified: fm.updatedAt,
    ...(fm.reviewedAt ? { lastReviewed: fm.reviewedAt } : {}),
    inLanguage: "en",
    author: { "@type": "Organization", name: `${site.name} Editorial Team`, url: absoluteUrl("/editorial-policy/") },
    publisher,
  };
}

export function faqJsonLd(faq: { q: string; a: string }[]) {
  if (faq.length === 0) return null;
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faq.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };
}

export function websiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: site.name,
    url: `${SITE_URL}/`,
    description: site.description,
    inLanguage: "en",
    publisher,
  };
}
