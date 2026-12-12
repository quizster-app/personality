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

  return (
    <section aria-label={title} id="take-the-test" className="scroll-mt-24">
      <div className="relative min-h-[480px]">
        {!loaded && (
          <div
            role="status"
            className="absolute inset-0 flex flex-col items-center justify-center gap-3 rounded-2xl border border-border bg-card text-sm text-muted-foreground"
          >
            <span aria-hidden className="size-6 animate-spin rounded-full border-2 border-muted border-t-primary" />
            Loading the test…
          </div>
        )}
        <div ref={containerRef} className={loaded ? "" : "opacity-0"} />
      </div>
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
