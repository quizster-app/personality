"use client";

import { Check, Link2, RotateCcw, Share2 } from "lucide-react";
import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { Button } from "@/components/ui/button";
import type { Report } from "@/lib/assessment/report";
import { cn } from "@/lib/utils";

const noSubscribe = () => () => {};

const bandTone = {
  low: "bg-sky-500",
  mid: "bg-violet-500",
  high: "bg-primary",
} as const;

function ScoreBars({ report }: { report: Report }) {
  return (
    <div className="space-y-5" role="list" aria-label="Your scores">
      {report.sections.map(({ dimension, score, bandLabel }) => (
        <div key={dimension.id} role="listitem">
          <div className="flex items-baseline justify-between gap-4 text-sm">
            <span className="font-medium">
              {dimension.name}
              {dimension.alsoKnownAs && <span className="ml-1 font-normal text-muted-foreground">({dimension.alsoKnownAs})</span>}
            </span>
            <span className="shrink-0 tabular-nums text-muted-foreground">
              {bandLabel} · {score.percent}
            </span>
          </div>
          <div
            className="mt-2 h-3 overflow-hidden rounded-full bg-muted"
            role="meter"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={score.percent}
            aria-label={`${dimension.name}: ${score.percent} out of 100 (${bandLabel})`}
          >
            <div className={cn("h-full rounded-full", bandTone[score.band])} style={{ width: `${Math.max(score.percent, 2)}%` }} />
          </div>
        </div>
      ))}
    </div>
  );
}

export function ResultReport({
  report,
  shareUrl,
  isShared,
  onRetake,
  traitHrefs,
}: {
  report: Report;
  shareUrl: string;
  isShared: boolean;
  onRetake: () => void;
  traitHrefs: Record<string, string>;
}) {
  const [copied, setCopied] = useState(false);
  const canShare = useSyncExternalStore(
    noSubscribe,
    () => typeof navigator.share === "function",
    () => false,
  );

  async function share() {
    if (canShare) {
      try {
        await navigator.share({ title: "My Big Five personality profile", url: shareUrl });
        return;
      } catch {
        // Dismissed or unsupported: fall back to copying.
      }
    }
    await navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="space-y-8">
      {isShared && (
        <div className="rounded-lg border border-primary/30 bg-primary/5 p-4 text-sm">
          You are viewing a result someone shared with you.{" "}
          <button type="button" onClick={onRetake} className="font-medium text-primary underline underline-offset-4">
            Take the test yourself
          </button>
          .
        </div>
      )}

      <div className="rounded-xl border border-border bg-card p-6 sm:p-8">
        <h2 className="text-2xl font-bold tracking-tight">{isShared ? "Big Five profile" : "Your Big Five profile"}</h2>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{report.intro}</p>
        <div className="mt-8">
          <ScoreBars report={report} />
        </div>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button type="button" onClick={share}>
            {copied ? <Check className="size-4" /> : canShare ? <Share2 className="size-4" /> : <Link2 className="size-4" />}
            {copied ? "Link copied" : "Share result"}
          </Button>
          {!isShared && (
            <Button type="button" variant="outline" onClick={onRetake}>
              <RotateCcw className="size-4" />
              Retake test
            </Button>
          )}
        </div>
        <p className="mt-3 text-xs text-muted-foreground">
          The share link contains only your five scores, never your individual answers.
        </p>
      </div>

      <div className="space-y-6">
        {report.sections.map(({ dimension, score, bandLabel, copy }) => (
          <section key={dimension.id} className="rounded-xl border border-border bg-card p-6 sm:p-8">
            <p className="text-sm font-medium text-muted-foreground">
              {dimension.name} · {bandLabel} ({score.percent}/100)
            </p>
            <h3 className="mt-1 text-xl font-semibold">{copy.headline}</h3>
            <p className="mt-3 leading-relaxed">{copy.summary}</p>
            <div className="mt-6 grid gap-6 sm:grid-cols-2">
              <div>
                <h4 className="text-sm font-semibold">Possible strengths</h4>
                <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-muted-foreground">
                  {copy.strengths.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h4 className="text-sm font-semibold">Things to keep in mind</h4>
                <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-muted-foreground">
                  {copy.watchouts.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
              </div>
            </div>
            {traitHrefs[dimension.id] && (
              <Link href={traitHrefs[dimension.id]} className="mt-6 inline-block text-sm font-medium text-primary underline-offset-4 hover:underline">
                Learn more about {dimension.name.toLowerCase()} →
              </Link>
            )}
          </section>
        ))}
      </div>

      <p className="rounded-lg bg-muted p-4 text-sm leading-relaxed text-muted-foreground">{report.disclaimer}</p>
    </div>
  );
}
