/**
 * Single source of truth for the public site URL and identity.
 * Canonical URLs, sitemap, robots, Open Graph and JSON-LD are all derived from here.
 */
export const SITE_URL = "https://personality.quizster.app";

/**
 * RooQuiz inline embeds are verified to load on a third-party origin (T-023, 2026-12-12).
 * When false, test pages show only the outbound "Take the test on RooQuiz" link.
 */
export const EMBED_VERIFIED = true;

export const site = {
  name: "Quizster Personality",
  shortName: "Personality",
  tagline: "Free personality tests and research-based guides",
  description:
    "Free personality tests and quizzes, with clear, referenced guides to personality models, traits and the research behind them.",
  parentName: "Quizster",
  parentUrl: "https://quizster.app",
  locale: "en_US",
  nav: [
    { href: "/tests/", label: "Tests" },
    { href: "/models/", label: "Models" },
    { href: "/traits/", label: "Traits" },
    { href: "/articles/", label: "Guides" },
    { href: "/sources/", label: "Sources" },
  ],
  footer: [
    { href: "/about/", label: "About" },
    { href: "/editorial-policy/", label: "Editorial policy" },
    { href: "/sources/", label: "Sources & methodology" },
  ],
} as const;

/** Builds an absolute URL for a site path, always with a trailing slash for pages. */
export function absoluteUrl(path: string): string {
  const clean = path.startsWith("/") ? path : `/${path}`;
  const withSlash = clean.endsWith("/") || clean.includes(".") ? clean : `${clean}/`;
  return `${SITE_URL}${withSlash}`;
}
