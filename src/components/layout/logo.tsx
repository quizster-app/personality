import Link from "next/link";
import { site } from "@/config/site";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden className={className}>
      <circle cx="16" cy="16" r="15" fill="#0E5A57" />
      <circle cx="16" cy="7.5" r="3" fill="#F2A65A" />
      <circle cx="24" cy="13.5" r="3" fill="#FBF8F3" />
      <circle cx="21" cy="23" r="3" fill="#FBF8F3" />
      <circle cx="11" cy="23" r="3" fill="#FBF8F3" />
      <circle cx="8" cy="13.5" r="3" fill="#FBF8F3" />
    </svg>
  );
}

export function Logo({ onDark = false }: { onDark?: boolean }) {
  return (
    <Link href="/" className={`flex items-center gap-2.5 ${onDark ? "text-on-dark" : "text-foreground"}`}>
      <LogoMark className="size-8 shrink-0" />
      <span className="font-serif text-xl font-semibold leading-none">
        {site.shortName}
        {!onDark && <span className="ml-2 hidden font-sans text-[0.8125rem] font-normal text-muted-foreground sm:inline">by {site.parentName}</span>}
      </span>
    </Link>
  );
}
