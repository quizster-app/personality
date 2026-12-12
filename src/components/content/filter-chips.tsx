/** Jump links to the sections of a page (static export: no client state). The first chip is the current "All" view. */
export function FilterChips({ items, label = "Jump to a group of tests" }: { items: { href: string; label: string; current?: boolean }[]; label?: string }) {
  return (
    <div role="group" aria-label={label} className="my-6 flex flex-wrap gap-2">
      {items.map((i) => (
        <a
          key={i.href + i.label}
          href={i.href}
          aria-current={i.current ? "true" : undefined}
          className={`inline-flex min-h-11 items-center rounded-full border px-4 text-[0.9375rem] font-medium no-underline ${
            i.current ? "border-foreground bg-foreground text-white" : "border-line-strong bg-card text-foreground hover:bg-muted"
          }`}
        >
          {i.label}
        </a>
      ))}
    </div>
  );
}
