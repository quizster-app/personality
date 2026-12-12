"use client";

import { useEffect, useState } from "react";

/** "On this page" list. The section nearest the top of the viewport is marked aria-current. */
export function Toc({ headings }: { headings: { id: string; text: string }[] }) {
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    const els = headings.map((h) => document.getElementById(h.id)).filter((e): e is HTMLElement => Boolean(e));
    if (els.length === 0) return;
    const obs = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "-80px 0px -65% 0px" },
    );
    els.forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, [headings]);

  return (
    <ul className="m-0 list-none space-y-0.5 border-l-2 border-border p-0">
      {headings.map((h) => (
        <li key={h.id}>
          <a
            href={`#${h.id}`}
            aria-current={active === h.id ? "true" : undefined}
            className="-ml-0.5 block border-l-2 border-transparent py-1.5 pl-3.5 text-[0.9375rem] text-muted-foreground no-underline hover:border-primary hover:text-primary aria-[current=true]:border-primary aria-[current=true]:font-semibold aria-[current=true]:text-primary"
          >
            {h.text}
          </a>
        </li>
      ))}
    </ul>
  );
}
