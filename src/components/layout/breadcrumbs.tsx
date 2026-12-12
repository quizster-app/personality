import Link from "next/link";
import { type Crumb, breadcrumbJsonLd } from "@/lib/seo";
import { JsonLd } from "./json-ld";

/** Visible breadcrumb trail plus matching BreadcrumbList JSON-LD. The first crumb should be Home. */
export function Breadcrumbs({ crumbs }: { crumbs: Crumb[] }) {
  return (
    <>
      <JsonLd data={breadcrumbJsonLd(crumbs)} />
      <nav aria-label="Breadcrumb" className="mb-6 text-[0.9375rem] text-muted-foreground">
        <ol className="flex flex-nowrap items-center gap-x-2 gap-y-1 sm:flex-wrap">
          {crumbs.map((crumb, i) => {
            const last = i === crumbs.length - 1;
            const beforeLast = i === crumbs.length - 2;
            const hideOnMobile = i < crumbs.length - 2;
            return (
              <li key={crumb.href} className={`items-center gap-2 ${last ? "min-w-0" : "shrink-0"} ${hideOnMobile ? "hidden sm:flex" : "flex"}`}>
                {i > 0 && (
                  <span aria-hidden className={`text-line-strong ${beforeLast ? "hidden sm:inline" : ""}`}>
                    {"/"}
                  </span>
                )}
                {last ? (
                  <span aria-current="page" className="truncate font-semibold text-foreground sm:overflow-visible sm:whitespace-normal">
                    {crumb.name}
                  </span>
                ) : (
                  <Link href={crumb.href} className="hover:text-foreground hover:underline underline-offset-4">
                    {beforeLast && <span aria-hidden className="mr-1.5 sm:hidden">‹</span>}
                    {crumb.name}
                  </Link>
                )}
              </li>
            );
          })}
        </ol>
      </nav>
    </>
  );
}
