import { Info, TriangleAlert } from "lucide-react";
import type { ReactNode } from "react";

export function Callout({ type = "note", children }: { type?: "note" | "caution"; children: ReactNode }) {
  const Icon = type === "caution" ? TriangleAlert : Info;
  return (
    <div
      className={`not-prose my-6 flex gap-3 rounded-lg border p-4 text-sm leading-relaxed ${
        type === "caution" ? "border-amber-300 bg-amber-50 text-amber-950 dark:border-amber-700 dark:bg-amber-950/40 dark:text-amber-100" : "border-primary/30 bg-primary/5"
      }`}
    >
      <Icon className="mt-0.5 size-4 shrink-0" aria-hidden />
      <div className="[&>p]:m-0 [&>p+p]:mt-2">{children}</div>
    </div>
  );
}
