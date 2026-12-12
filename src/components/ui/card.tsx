import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function Card({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn("rounded-xl border border-border bg-card p-6", className)}>{children}</div>;
}

/** A whole-card link used in listings. */
export function LinkCard({
  href,
  eyebrow,
  title,
  description,
  meta,
}: {
  href: string;
  eyebrow?: string;
  title: string;
  description: string;
  meta?: ReactNode;
}) {
  return (
    <Link
      href={href}
      className="group flex h-full flex-col rounded-xl border border-border bg-card p-6 transition-colors hover:border-primary/50 hover:bg-muted/40"
    >
      {eyebrow && <span className="mb-2 text-xs font-semibold uppercase tracking-wide text-primary">{eyebrow}</span>}
      <span className="text-lg font-semibold group-hover:text-primary">{title}</span>
      <span className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">{description}</span>
      {meta && <span className="mt-4 text-xs text-muted-foreground">{meta}</span>}
    </Link>
  );
}
