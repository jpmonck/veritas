# Whole-site audit, 2026-11-23 (phases A–E)

Scope: everything **except** the historical-texts library, which has had its own
passes today. Run locally, never against production except a post-deploy spot
check.

## Method and environment

- Dev server (`npx next dev -p 3913`) was used for the first look. It renders
  lazily, and a 450-URL crawl left the process at 3.7 GB RSS after compiling
  dozens of dynamic routes, so the breadth crawl was moved to a **local
  production build** (`npx next build` then `npx next start -p 3914`). This is
  still local; production was not crawled.
- Crawler: `scripts/audit-site-crawl.mjs` (new, committed). Breadth-first from
  the seeds in its header, cap 450 HTML pages, concurrency 5, one GET per URL,
  no model-backed routes (`/api/research`, `/api/translation/ai`,
  `/api/embeddings` are skipped). It records status, redirect target, title,
  `lang`, landmarks, heading sequence, unlabelled inputs, images without `alt`,
  buttons without an accessible name, every internal anchor, and hash-only
  placeholders.
- The 27,118 anchors found include one link per occurrence on lexicon pages, so
  most name `/read/<book>/<chapter>#vN`. Those were deduplicated to their base
  path before status checking.

### Route inventory (measured, not the sitemap)

| Source | Count |
| --- | ---: |
| `app/**/page.tsx` files | 83 |
| `app/**/route.ts` handlers | 78 |
| `cached_translations` chapters (distinct reference minus verse) | 1,216 |
| Canonical chapter URLs advertised (`chapterRoutes()`) | 1,189 |
| Lexicon entry pages (`hebrew_words` 8,723 + `greek_words` 5,599 + 40 Latin) | 14,362 |
| Lexicon browse hubs + 500-number windows | 45 |
| Historical-texts rows (`historical_texts`) | 9,488 |
| Historical authors / works | 32 / 65 |
| Education course homes + lessons (`educationRoutes()`) | > 3,000 |
| Sitemap `<loc>` (last measured against production, 2026-11-24) | 28,034 |

## Phase A — link and route integrity

Crawl result: 450 pages fetched, 27,118 internal anchors discovered, status
codes across the sampled destinations 200 / 307 / 404. Five link defects were
real; the rest of the reported non-200s were the crawler's own timeouts after
the local server was killed by memory pressure, and each was re-checked
individually.

### A.1 `/research-guides` linked five guides that do not exist — fixed

Eight guide cards rendered `href={/research-guides/${slug}}`. Only four have a
page (`grammatical-historical`, `word-studies`, `intertextual-analysis`,
`historical-timeline`). The other five — `systematic`, `comparative`,
`exegesis-to-sermon`, `small-group`, `academic-paper` — answered 404:

```
404 /research-guides/systematic        <- /research-guides
404 /research-guides/comparative       <- /research-guides
404 /research-guides/exegesis-to-sermon<- /research-guides
404 /research-guides/small-group       <- /research-guides
404 /research-guides/academic-paper    <- /research-guides
```

The page already carries `hasFullContent`; the card ignored it. Fix: a card
with `hasFullContent` keeps the link and the “Start Guide” button; a card
without it renders a disabled “In preparation” pill and no anchor. The
`guide.slug ? … : "#"` fallback (which produced `href="#"`) is gone.

### A.2 `/blog` did not exist — fixed

Both published posts carry “Back to Blog” → `/blog`, which answered 404.
Fix: `app/blog/page.tsx` lists the two posts (title, date, description, link),
and `/blog` is added to `STATIC_ROUTES` so the index is discoverable.

### A.3 `/scholarly-papers` rendered `href="#"` and a dead download — fixed

Three of the four listed papers have no `slug`, so “Read Full Paper” was an
anchor to `#`. Every paper also had a “Download PDF” `<button>` with no
handler and no file. Fix: “Read Full Paper” is rendered only when a slug
exists, and the dead “Download PDF” control is removed. The remaining `#`
placeholder count is now 0.

### A.4 `/read` and `/docs` 404 — not linked, no action

Both answer 404 and both are absent from the sitemap. No page in the 450-page
sample links to either. `/read/[book]/[chapter]` is the reader route and the
reader’s own entry point is `/word/read`; `/docs/*` pages are reached from
`/documentation`. Recorded, not changed.

### A.5 `/education/greek-basics`, `/education/hebrew-basics` → 307 — no action

Both are `redirect()` stubs to `/education/greek` and `/education/hebrew`. They
are not linked from any crawled page and are not in the sitemap. Recorded.

### A.6 Hash fragments

Every discovered `href="/x#y"` whose base page was parsed had a matching `id`;
no dead fragment was found. The nav’s `#study-groups`, `#trending`, `#events`
and the reader’s `#v1…` anchors all resolve.

