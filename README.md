# Quizster Personality

English personality-test knowledge site and test portal, served at **https://personality.quizster.app**.
Fully static: `next build` exports HTML to `out/`, hosted on Cloudflare Pages. No server, database or CMS.

## Commands

| Command | What it does |
| --- | --- |
| `pnpm dev` | Local dev server (site search is unavailable in dev) |
| `pnpm build` | Static export to `out/` + Pagefind search index in `out/pagefind/` |
| `pnpm preview` | Serve `out/` locally to check the real build |
| `pnpm test` | Vitest: scoring engine + content validation |
| `pnpm typecheck` / `pnpm lint` | TypeScript and ESLint |

## How it fits together

```
content/<section>/<slug>.mdx   Long-form pages (models, traits, articles, tests, pages)
data/sources.json              Source library; pages cite sources by id
data/tests/<slug>.json         Test definition: questionnaire, scale, dimensions, bands
data/questions/<id>.json       Questionnaire items with dimension + keying (+/-)
data/reports/<slug>.json       Report copy per dimension × band (low/mid/high)
src/config/site.ts             SITE_URL and site identity: the only place the domain lives
src/lib/content.ts             Loads + validates everything; build fails on any broken reference
src/lib/assessment/            Pure scoring and report building (unit-tested)
```

- **Content validation:** frontmatter and JSON are checked with Zod (`src/lib/schemas.ts`), and every
  cited source id, `related` link, `traitRef` and test↔questionnaire↔report link must resolve.
  Any problem fails `pnpm build` and `pnpm test`.
- **Tests run in the browser.** Answers never leave the device. Progress is saved in localStorage;
  results are encoded in the URL fragment (`#r=1.30.28.30.24.38`), which is never sent to a server
  or indexed, so there are no indexable result pages.
- **SEO:** each page gets a canonical URL, OG/Twitter metadata and JSON-LD (BreadcrumbList, Article, FAQPage, WebSite).
  `sitemap.xml` is generated from the content registry.

## Adding content

- **A guide, model or trait:** add `content/<section>/<slug>.mdx` with frontmatter (see existing files).
  `description` must be 50–170 characters. Cite sources by id from `data/sources.json`; link pages via `related`.
  `<Callout>` and `<Callout type="caution">` are available in MDX.
- **A source:** add an entry to `data/sources.json` with a `url` or `doi`. Set `lastVerified` only after a person has checked it.
- **A test:** add `data/questions/<id>.json`, `data/tests/<slug>.json`, `data/reports/<slug>.json` and
  `content/tests/<slug>.mdx` (its `sources` must include the questionnaire's sources). Only use items whose license allows it.

## Deploying to Cloudflare Pages

Deploys run from GitHub Actions (`.github/workflows/deploy.yml`) using Wrangler direct upload to the Pages project
`quizster-personality`. Each run tests, lints, typechecks and builds first. Pushes to `main` deploy to production,
and pull requests get a preview deployment for their branch.

One-time setup:

1. Create the Pages project. Do this in the dashboard (Workers & Pages → Create → Pages → Upload assets, name
   `quizster-personality`) or **in your own terminal** with
   `pnpm wrangler pages project create quizster-personality --production-branch=main`.
   When Wrangler detects an AI coding agent, it redirects this command to Workers.
2. Create a Cloudflare API token with the **Account → Cloudflare Pages → Edit** permission.
3. Add repository secrets `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`
   (`gh secret set CLOUDFLARE_API_TOKEN`, `gh secret set CLOUDFLARE_ACCOUNT_ID`).
4. In the Pages project, add the custom domain `personality.quizster.app`.
5. In Google Search Console, use a domain property for `quizster.app` and submit `https://personality.quizster.app/sitemap.xml`.
