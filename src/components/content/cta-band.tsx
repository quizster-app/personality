import { ButtonLink } from "@/components/ui/button";

/** Teal call-to-action band; copy comes from the page type's template, not from the MDX. */
export function CtaBand({ title, text, href, label }: { title: string; text: string; href: string; label: string }) {
  return (
    <aside aria-label={title} className="not-prose my-12 flex flex-wrap items-center justify-between gap-6 rounded-lg bg-primary p-6 text-white sm:p-8" data-pagefind-ignore>
      <div>
        <p className="m-0 font-serif text-[length:var(--fs-h3)] font-semibold leading-snug">{title}</p>
        <p className="m-0 mt-1.5 max-w-[50ch] text-[#DCEBE9]">{text}</p>
      </div>
      <ButtonLink href={href} variant="on-dark" size="lg">
        {label}
      </ButtonLink>
    </aside>
  );
}
