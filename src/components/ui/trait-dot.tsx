const traits = {
  o: { letter: "O", bg: "bg-trait-o" },
  c: { letter: "C", bg: "bg-trait-c" },
  e: { letter: "E", bg: "bg-trait-e" },
  a: { letter: "A", bg: "bg-trait-a" },
  n: { letter: "N", bg: "bg-trait-n" },
} as const;

export type TraitKey = keyof typeof traits;

const sizes = { sm: "size-6 text-xs", md: "size-8 text-sm", lg: "size-11 text-lg sm:size-16 sm:text-2xl" } as const;

/** Big Five letter dot. The colour is never the only cue: the letter is always shown. */
export function TraitDot({ trait, size = "md" }: { trait: TraitKey; size?: keyof typeof sizes }) {
  const t = traits[trait];
  return (
    <span aria-hidden className={`inline-grid shrink-0 place-items-center rounded-full font-bold text-white ${t.bg} ${sizes[size]}`}>
      {t.letter}
    </span>
  );
}
