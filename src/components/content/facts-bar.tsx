/** Short at-a-glance facts for a test. Items without a value are skipped, so nothing renders as a blank. */
export function FactsBar({ items }: { items: { label: string; value?: string | null }[] }) {
  const shown = items.filter((i) => i.value);
  if (shown.length === 0) return null;
  return (
    <ul className="m-0 mt-5 grid list-none grid-cols-2 gap-x-7 gap-y-2 p-0 sm:flex sm:flex-wrap" aria-label="Test facts">
      {shown.map((i) => (
        <li key={i.label} className="text-[0.9375rem] text-muted-foreground">
          <b className="block text-[1.0625rem] font-semibold text-foreground">{i.value}</b>
          {i.label}
        </li>
      ))}
    </ul>
  );
}
