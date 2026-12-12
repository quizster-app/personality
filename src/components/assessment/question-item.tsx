"use client";

import type { Question, TestDefinition } from "@/lib/schemas";
import { cn } from "@/lib/utils";

export function QuestionItem({
  question,
  number,
  options,
  value,
  onChange,
}: {
  question: Pick<Question, "id" | "text">;
  number: number;
  options: TestDefinition["scale"]["options"];
  value: number | undefined;
  onChange: (value: number) => void;
}) {
  const name = `answer-${question.id}`;
  return (
    <fieldset className="rounded-xl border border-border bg-card p-5 sm:p-6">
      <legend className="sr-only">
        Statement {number}: {question.text}
      </legend>
      <p aria-hidden className="text-base font-medium sm:text-lg">
        <span className="mr-2 text-muted-foreground">{number}.</span>
        {question.text}
      </p>
      <div className="mt-4 grid gap-2 sm:grid-cols-5">
        {options.map((option) => {
          const checked = value === option.value;
          return (
            <label
              key={option.value}
              className={cn(
                "flex cursor-pointer items-center gap-3 rounded-lg border px-3 py-2.5 text-sm transition-colors sm:flex-col sm:justify-center sm:gap-2 sm:px-2 sm:py-3 sm:text-center",
                "has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-primary",
                checked ? "border-primary bg-primary/10 font-medium text-foreground" : "border-border hover:bg-muted",
              )}
            >
              <input
                type="radio"
                name={name}
                value={option.value}
                checked={checked}
                onChange={() => onChange(option.value)}
                className="size-4 accent-[var(--primary)]"
              />
              <span className="leading-snug">{option.label}</span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
