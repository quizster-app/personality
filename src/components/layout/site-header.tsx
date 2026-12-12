import { HeaderNav } from "./header-nav";
import { Logo } from "./logo";
import { SiteSearch } from "./site-search";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background">
      <div className="relative mx-auto flex h-17 max-w-[1120px] items-center gap-4 px-[var(--gutter)]">
        <Logo />
        <HeaderNav search={<SiteSearch />} />
      </div>
    </header>
  );
}
