"use client";

import { Search, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Static site search backed by Pagefind. The index is generated into `out/pagefind/`
 * after `next build`, so search only works on the built site (`pnpm preview`), not in `next dev`.
 */

interface PagefindResult {
  id: string;
  data: () => Promise<{ url: string; excerpt: string; meta: { title?: string } }>;
}
interface Pagefind {
  search: (query: string) => Promise<{ results: PagefindResult[] }>;
  init?: () => Promise<void>;
}
interface Hit {
  id: string;
  url: string;
  title: string;
  excerpt: string;
}

let pagefindPromise: Promise<Pagefind | null> | undefined;

function loadPagefind(): Promise<Pagefind | null> {
  pagefindPromise ??= import(/* webpackIgnore: true */ /* turbopackIgnore: true */ "/pagefind/pagefind.js" as string)
    .then(async (mod: Pagefind) => {
      await mod.init?.();
      return mod;
    })
    .catch(() => null);
  return pagefindPromise;
}

export function SiteSearch() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [hits, setHits] = useState<Hit[]>([]);
  const [status, setStatus] = useState<"idle" | "loading" | "unavailable">("idle");
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const show = useCallback(() => {
    setOpen(true);
    dialogRef.current?.showModal();
    requestAnimationFrame(() => inputRef.current?.focus());
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        show();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [show]);

  useEffect(() => {
    if (!open) return;
    const term = query.trim();
    let cancelled = false;
    const timer = setTimeout(async () => {
      if (!term) {
        setHits([]);
        return;
      }
      setStatus("loading");
      const pagefind = await loadPagefind();
      if (cancelled) return;
      if (!pagefind) {
        setStatus("unavailable");
        return;
      }
      const { results } = await pagefind.search(term);
      const data = await Promise.all(results.slice(0, 8).map((r) => r.data().then((d) => ({ id: r.id, ...d }))));
      if (cancelled) return;
      setHits(data.map((d) => ({ id: d.id, url: d.url, title: d.meta.title ?? d.url, excerpt: d.excerpt })));
      setStatus("idle");
    }, 150);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query, open]);

  return (
    <>
      <button
        type="button"
        onClick={show}
        className="flex h-9 items-center gap-2 rounded-lg border border-border px-3 text-sm text-muted-foreground hover:bg-muted"
        aria-label="Search the site"
      >
        <Search className="size-4" aria-hidden />
        <span className="hidden lg:inline">Search</span>
        <kbd className="hidden rounded border border-border px-1.5 text-[10px] lg:inline">⌘K</kbd>
      </button>
      <dialog
        ref={dialogRef}
        onClose={() => setOpen(false)}
        onClick={(e) => e.target === dialogRef.current && dialogRef.current?.close()}
        className="mx-auto mt-[10vh] w-[min(40rem,calc(100vw-2rem))] rounded-xl border border-border bg-background p-0 text-foreground shadow-2xl backdrop:bg-black/40"
      >
        <div className="flex items-center gap-2 border-b border-border px-4">
          <Search className="size-4 text-muted-foreground" aria-hidden />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search tests, models, traits…"
            aria-label="Search"
            className="h-14 flex-1 bg-transparent outline-none"
          />
          <button type="button" onClick={() => dialogRef.current?.close()} aria-label="Close search" className="rounded p-1 hover:bg-muted">
            <X className="size-4" />
          </button>
        </div>
        <div className="max-h-[60vh] overflow-y-auto p-2">
          {status === "unavailable" && (
            <p className="p-4 text-sm text-muted-foreground">Search is available on the built site only.</p>
          )}
          {status !== "unavailable" && query.trim() && hits.length === 0 && status === "idle" && (
            <p className="p-4 text-sm text-muted-foreground">No results for “{query}”.</p>
          )}
          <ul>
            {hits.map((hit) => (
              <li key={hit.id}>
                <a href={hit.url} className="block rounded-lg p-3 hover:bg-muted">
                  <span className="font-medium">{hit.title}</span>
                  <span
                    className="mt-1 block text-sm text-muted-foreground [&_mark]:bg-primary/15 [&_mark]:text-foreground"
                    dangerouslySetInnerHTML={{ __html: hit.excerpt }}
                  />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </dialog>
    </>
  );
}
