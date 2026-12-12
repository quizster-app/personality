import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function Card({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn("rounded-md border border-border bg-card p-6 shadow-(--shadow-card)", className)}>{children}</div>;
}

/**
 * A whole-card link used in listings (one link target per card).
 * `variant="test"` adds the teal top rule; `featured` is the teal, double-width highlight card.
 */
export function LinkCard({
  href,
  eyebrow,
  title,
  description,
  meta,
  cta,
  variant = "default",
  featured = false,
  headingLevel: H = "h3",
}: {
  href: string;
  /** Badge text above the title. */
  eyebrow?: string;
  title: string;
  description: string;
  /** Left side of the bottom row, e.g. "20 questions · ~3 min". */
  meta?: ReactNode;
  /** Right side of the bottom row, e.g. "Start →". */
  cta?: string;
  variant?: "default" | "test";
  featured?: boolean;
  headingLevel?: "h2" | "h3";
}) {
  return (
    <Link
      href={href}
      className={cn(
        "group flex h-full flex-col rounded-md border p-6 no-underline shadow-(--shadow-card) transition-[box-shadow,transform,border-color] duration-(--dur) hover:shadow-(--shadow-lift) motion-safe:hover:-translate-y-0.5",
        featured
          ? "border-primary bg-primary text-white hover:border-primary-hover sm:col-span-2 lg:col-span-2"
          : "border-border bg-card text-foreground hover:border-primary",
        variant === "test" && !featured && "border-t-4 border-t-primary",
      )}
    >
      {eyebrow && (
        <span
          className={cn(
            "mb-2 inline-block self-start rounded-full px-2.5 py-0.5 text-[0.8125rem] font-bold uppercase",
            featured ? "bg-accent text-dark" : variant === "test" ? "bg-accent-soft text-accent-text" : "bg-primary-tint text-primary",
          )}
        >
          {eyebrow}
        </span>
      )}
      <H className={cn("font-serif text-xl font-semibold leading-snug", featured && "sm:text-2xl")}>{title}</H>
      <span className={cn("mt-2 flex-1 text-[0.9375rem] leading-relaxed", featured ? "text-[#DCEBE9]" : "text-muted-foreground")}>
        {description}
      </span>
      {(meta || cta) && (
        <span
          className={cn(
            "mt-4 flex items-center justify-between gap-3 border-t pt-3 text-[0.9375rem]",
            featured ? "border-white/25 text-[#DCEBE9]" : "border-border text-muted-foreground",
          )}
        >
          <span>{meta}</span>
          {cta && (
            <span aria-hidden className={cn("font-bold", featured ? "text-accent" : "text-primary")}>
              {cta}
            </span>
          )}
        </span>
      )}
    </Link>
  );
}
