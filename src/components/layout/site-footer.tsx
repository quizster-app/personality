import Link from "next/link";
import { site } from "@/config/site";
import { Logo } from "./logo";

function Column({ title, items }: { title: string; items: readonly { href: string; label: string }[] }) {
  return (
    <nav aria-label={title}>
      <h2 className="font-sans text-[0.8125rem] font-bold uppercase tracking-[0.08em] text-on-dark-mute">{title}</h2>
      <ul className="mt-3 space-y-1">
        {items.map((item) => (
          <li key={item.href}>
            <Link href={item.href} className="inline-flex min-h-11 items-center text-on-dark hover:underline underline-offset-4">
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-24 bg-dark text-on-dark">
      <div className="mx-auto max-w-[1120px] px-[var(--gutter)] py-12">
        <div className="grid gap-10 text-[0.9375rem] sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <Logo onDark />
            <p className="mt-4 max-w-xs text-on-dark-mute">{site.tagline}. Built to help you reflect, not to label you.</p>
            <p className="mt-3 max-w-xs text-on-dark-mute">
              Part of{" "}
              <a href={site.parentUrl} className="text-on-dark underline underline-offset-4">
                {site.parentName}
              </a>{" "}
              — build your own quizzes and assessments.
            </p>
          </div>
          <Column title="Explore" items={site.nav.filter((i) => i.href !== "/sources/")} />
          <Column title="Trust" items={site.footer} />
          <Column title="Popular" items={site.popularTests} />
        </div>
        <p className="mt-10 border-t border-white/15 pt-6 text-[0.8125rem] text-on-dark-mute">
          Tests on this site are for self-reflection and education. They are not clinical or diagnostic tools and do not replace advice from a qualified professional. If you are struggling, please talk to a health professional.
        </p>
      </div>
    </footer>
  );
}
