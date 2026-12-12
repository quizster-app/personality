import Link from "next/link";
import { site } from "@/config/site";

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-border bg-muted/30">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 text-sm sm:px-6 md:grid-cols-3">
        <div>
          <p className="font-semibold">{site.name}</p>
          <p className="mt-2 text-muted-foreground">{site.tagline}.</p>
          <p className="mt-4 text-muted-foreground">
            Part of{" "}
            <a href={site.parentUrl} className="font-medium text-foreground underline-offset-4 hover:underline">
              {site.parentName}
            </a>{" "}
            — build your own quizzes and assessments.
          </p>
        </div>
        <nav aria-label="Explore">
          <p className="font-semibold">Explore</p>
          <ul className="mt-2 space-y-2">
            {site.nav.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="text-muted-foreground hover:text-foreground">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-label="About">
          <p className="font-semibold">About</p>
          <ul className="mt-2 space-y-2">
            {site.footer.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="text-muted-foreground hover:text-foreground">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <div className="border-t border-border">
        <p className="mx-auto max-w-6xl px-4 py-6 text-xs text-muted-foreground sm:px-6">
          Tests on this site are for self-reflection and education. They are not clinical or diagnostic tools.
        </p>
      </div>
    </footer>
  );
}
