import { Info } from "lucide-react";

/** Non-diagnosis notice. Short copy by design; used under embeds, on listings and on sensitive trait pages. */
export function Disclaimer({ className = "" }: { className?: string }) {
  return (
    <div
      role="note"
      className={`not-prose flex gap-3 rounded-md border border-[#EBD49A] bg-note px-5 py-4 text-[0.9375rem] leading-[1.55] text-note-foreground ${className}`}
    >
      <Info aria-hidden className="mt-0.5 size-5 shrink-0" />
      <p className="m-0">
        <strong className="block">For self-reflection, not diagnosis</strong>
        This is an educational tool. It cannot diagnose or treat any condition. If you are worried about your mental health, please
        speak to a qualified professional.
      </p>
    </div>
  );
}
