import { ChevronDown } from "lucide-react";

export function Faq({ items }: { items: { q: string; a: string }[] }) {
  if (items.length === 0) return null;
  return (
    <section aria-labelledby="faq" className="mt-12">
      <h2 id="faq" className="text-[length:var(--fs-h2)] font-semibold">
        Frequently asked questions
      </h2>
      <div className="mt-4 grid gap-2.5">
        {items.map((item) => (
          <details key={item.q} className="group rounded-md border border-border bg-card">
            <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 px-5 py-3 font-semibold marker:hidden [&::-webkit-details-marker]:hidden">
              {item.q}
              <ChevronDown aria-hidden className="size-5 shrink-0 text-muted-foreground transition-transform duration-(--dur) group-open:rotate-180" />
            </summary>
            <p className="m-0 px-5 pb-4 text-muted-foreground">{item.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
