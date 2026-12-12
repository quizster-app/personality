import { Info, TriangleAlert } from "lucide-react";
import type { ReactNode } from "react";
import { Disclaimer } from "@/components/ui/disclaimer";

export function Callout({ type = "note", children }: { type?: "note" | "caution" | "disclaimer"; children?: ReactNode }) {
  if (type === "disclaimer") return <Disclaimer className="my-6" />;
  const Icon = type === "caution" ? TriangleAlert : Info;
  return (
    <div
      className={`not-prose my-6 flex gap-3 rounded-md border p-4 text-[0.9375rem] leading-relaxed ${
        type === "caution" ? "border-[#EBD49A] bg-note text-note-foreground" : "border-primary/30 bg-primary-tint"
      }`}
    >
      <Icon className="mt-0.5 size-4 shrink-0" aria-hidden />
      <div className="[&>p]:m-0 [&>p+p]:mt-2">{children}</div>
    </div>
  );
}
