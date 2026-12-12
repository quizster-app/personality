import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { LinkCard } from "@/components/ui/card";
import type { Entry } from "@/lib/content";

/** Listing page for a content section (models, traits, guides…). */
export function SectionIndex({
  title,
  intro,
  href,
  entries,
}: {
  title: string;
  intro: string;
  href: string;
  entries: Entry[];
}) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <Breadcrumbs crumbs={[{ name: "Home", href: "/" }, { name: title, href }]} />
      <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{title}</h1>
      <p className="mt-4 max-w-3xl text-lg leading-relaxed text-muted-foreground">{intro}</p>
      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {entries.map((e) => (
          <LinkCard key={e.href} href={e.href} eyebrow={e.frontmatter.eyebrow} title={e.frontmatter.title} description={e.frontmatter.description} headingLevel="h2" />
        ))}
      </div>
    </div>
  );
}
