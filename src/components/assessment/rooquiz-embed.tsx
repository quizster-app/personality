"use client";

import Script from "next/script";
import { useCallback, useRef, useState } from "react";

declare global {
  interface Window {
    RooQuiz?: {
      embed: (options: { el: HTMLElement | string; token: string; utmSource?: string }) => void;
    };
  }
}

/**
 * Inline, auto-height RooQuiz embed. Answering, scoring and the result page all run in RooQuiz.
 *
 * Mounts through the JS API (`RooQuiz.embed`) rather than the `data-rooquiz-embed` markup, because
 * `onReady` runs on every mount. That way the embed also initializes after client-side navigation,
 * when the script is already loaded and won't scan the page again.
 */
export function RooQuizEmbed({
  token,
  scriptSrc,
  utmSource,
  title,
}: {
  token: string;
  scriptSrc: string;
  utmSource: string;
  title: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [loaded, setLoaded] = useState(false);

  const mount = useCallback(() => {
    const el = containerRef.current;
    if (!el || !window.RooQuiz) return;
    el.replaceChildren(); // guard against double mounts (React dev Strict Mode)
    setLoaded(false);
    window.RooQuiz.embed({ el, token, utmSource });
    // The quiz can take a few seconds to load; keep the placeholder until the iframe has loaded.
    el.querySelector("iframe")?.addEventListener("load", () => setLoaded(true), { once: true });
  }, [token, utmSource]);

  const openHref = `${new URL(scriptSrc).origin}/a/${token}?utm_source=${utmSource}&utm_medium=site&utm_content=embed-header`;

  return (
    <section
      aria-label={title}
      id="take-the-test"
      className="scroll-mt-24 overflow-hidden rounded-lg border border-border bg-card shadow-(--shadow-lift)"
    >
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 bg-primary-tint px-5 py-3 text-[0.9375rem] font-semibold text-primary">
        <span>Take the test here · answers are scored on RooQuiz</span>
        <a href={openHref} target="_blank" rel="noopener" className="underline underline-offset-4">
          Open in a new page ↗
        </a>
      </div>
      <div className="relative min-h-[640px] sm:min-h-[560px]">
        {!loaded && (
          <div
            role="status"
            className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-card text-[0.9375rem] text-muted-foreground"
          >
            <span aria-hidden className="size-6 animate-spin rounded-full border-2 border-muted border-t-primary" />
            Loading the test…
          </div>
        )}
        <div ref={containerRef} className={loaded ? "" : "opacity-0"} />
      </div>
      <p className="border-t border-border px-5 py-3 text-[0.8125rem] text-muted-foreground">
        Your answers go to RooQuiz, which hosts this test. Results are for self-reflection and are not a diagnosis.
      </p>
      <noscript>
        <p className="rounded-lg border border-border p-4 text-sm">
          This test needs JavaScript.{" "}
          <a href={`${new URL(scriptSrc).origin}/a/${token}`} className="text-primary underline">
            Open the test in a new page
          </a>
          .
        </p>
      </noscript>
      <Script src={scriptSrc} strategy="afterInteractive" onReady={mount} />
    </section>
  );
}
