"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { buttonClass } from "@/components/ui/button";
import { site } from "@/config/site";

function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(href);
}

/** Desktop links, CTA and the mobile menu. Search is passed in so it stays a separate client island. */
export function HeaderNav({ search }: { search: React.ReactNode }) {
  const pathname = usePathname();
  // The menu is "open" only for the page it was opened on, so navigating closes it without an effect.
  const [openAt, setOpenAt] = useState<string | null>(null);
  const open = openAt === pathname;
  const setOpen = (v: boolean | ((o: boolean) => boolean)) =>
    setOpenAt((cur) => ((typeof v === "function" ? v(cur === pathname) : v) ? pathname : null));
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpenAt(null);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const linkClass = (active: boolean) =>
    `flex min-h-11 items-center rounded-full px-4 text-[0.9375rem] font-medium ${
      active ? "bg-primary-tint text-primary" : "text-muted-foreground hover:bg-muted hover:text-foreground"
    }`;

  return (
    <>
      <nav aria-label="Main" className="ml-auto hidden items-center gap-1 min-[860px]:flex">
        {site.nav.map((item) => {
          const active = isActive(pathname, item.href);
          return (
            <Link key={item.href} href={item.href} aria-current={active ? "page" : undefined} className={linkClass(active)}>
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="ml-auto flex items-center gap-1 min-[860px]:ml-0">
        {search}
        <Link href={site.cta.href} className={buttonClass({ size: "md" }, "ml-2 hidden min-[860px]:inline-flex")}>
          {site.cta.label}
        </Link>
        <button
          ref={buttonRef}
          type="button"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((v) => !v)}
          className="grid size-11 place-items-center rounded-full text-foreground hover:bg-muted min-[860px]:hidden"
        >
          {open ? <X className="size-5" aria-hidden /> : <Menu className="size-5" aria-hidden />}
        </button>
      </div>
      <nav
        id="mobile-menu"
        aria-label="Main mobile"
        hidden={!open}
        className="absolute inset-x-0 top-full border-b border-border bg-background px-4 pb-4 pt-2 shadow-(--shadow-lift) min-[860px]:hidden"
      >
        <ul className="mx-auto max-w-[1120px]">
          {site.nav.map((item) => {
            const active = isActive(pathname, item.href);
            return (
              <li key={item.href}>
                <Link href={item.href} aria-current={active ? "page" : undefined} className={`${linkClass(active)} w-full`}>
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
        <Link href={site.cta.href} className={buttonClass({ size: "lg" }, "mt-3 w-full")}>
          {site.cta.label}
        </Link>
      </nav>
    </>
  );
}
