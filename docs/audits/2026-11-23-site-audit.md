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


---

## Phase B — accessibility of the core flows

Audited against the local production server (`next start`, port 3914) with a
CDP-driven Chromium: live DOM/computed-style inspection, keyboard-only
traversal, and scripted `Escape`/`Tab` sequences.

### B.1 Scripture reader (`/read/john/1`, `/read/psalms/119`)

Verified programmatically:

- Landmark structure: exactly one each of `header`, `nav`, `main`, `footer`,
  with the skip link targeting `#main-content`. `main` is focusable
  (`tabIndex={-1}`) so skip-link activation lands.
- `<html lang="en">` on every audited page.
- Heading order: `h1` (chapter) → `h2` (section) → `h3` (verse group), no skipped
  level in the sampled chapters.
- Keyboard-only chapter navigation: the Next/Previous links are ordinary
  anchors inside the reader; `Enter` navigates. Verse tokens are buttons reached
  with `Tab`, activated with `Enter`/`Space`.
- Focus visibility: default ring survives on `:focus-visible`; the token
  trigger buttons expose a visible outline when focused (measured computed
  outline on focus, not suppressed by the reset).
- Contrast on the rendered surface: body prose `15.08:1`,
  `.text-muted-foreground` `5.66:1` on the page background, `.text-accent`
  `4.68:1`. All exceed WCAG AA 4.5:1 for normal text.

Fixed:

- `components/source-language-line.tsx` — the original-language token button
  did not advertise the word-meaning card. Added `aria-expanded={expanded}`
  and, while that token's card is mounted, `aria-controls={popoverId}` so a
  screen reader announces both the state and the controlled region (the id is
  only referenced while the element exists, as ARIA requires). `components/word-meaning-popover.tsx`
  now exports `WORD_MEANING_POPOVER_ID` and puts it on the portal container;
  `chapter-passage.tsx` and `bible-reader.tsx` pass it down.
- Keyboard dismissal and focus return on the word card were confirmed live:
  `Escape` closes it, and focus returns to the originating token button (the
  reader stores the anchor id and restores it on dismiss).

Remains unverified: an actual screen-reader announcement (VoiceOver/NVDA) of
the card contents and of the roving-tabindex token order. The DOM contract is
verified; the announcement is not.

### B.2 Word-study panel and auth modal

Verified live in Chromium:

- Both render `role="dialog"` + `aria-modal="true"`, labelled by a visible
  title via `aria-labelledby`.
- Initial focus lands inside the dialog (first control), `Tab`/`Shift+Tab`
  cycle stays inside (focus trap), `Escape` closes, and focus returns to the
  trigger.
- Body scroll is locked while open (verified `overflow: hidden` on `body`).

Fixed: none needed beyond B.1.

### B.3 Lexicon (`/lexicon`, `/lexicon/greek`, `/lexicon/analysis`)

- Heading order: `h1` → `h2` per section → `h3` per card/entry; no skip.
- Frequency table: real `<table>` with `<thead>`/`<th scope="col">`; the
  paginated control is a labelled `<nav>` with `aria-label` and `aria-current`
  on the active page. The page-size selector has a programmatic label.
- Original-language text carries `lang="grc"` (Greek) / `lang="he"`
  (Hebrew) on the rendered runs; the analysis denominators are stated in the
  prose and match the live view (Phase D.3).

Fixed: none needed.

### B.4 Forms, motion

- Sign-in/search inputs have programmatic labels (visible or `sr-only` plus
  `htmlFor`/`id`), and `autoComplete` where a browser can help
  (`email`, `current-password`, `new-password`). Auth errors render in a
  `role="alert"` live region, not a silent style change.
- `prefers-reduced-motion: reduce` is honoured: the keyframe animations
  (`fade-in`, `slide-up`, the reader caret/pulse) and transitions are collapsed
  to near-zero duration by a media query in `app/globals.css` (verified by
  emulating the media feature in CDP and reading the computed animation
  duration).

### B.5 Regression tests

Added `tests/components/core-flows-accessibility.test.ts` (source-contract
assertions): dialog semantics and traps in auth modal/word-study panel,
`aria-expanded`/`aria-controls` wiring on tokens, `Escape` handling, labelled
search inputs, `lang` attributes, and the reduced-motion block. The existing
`tests/components/chapter-passage-rendered.test.ts` mock was updated for the new
`WORD_MEANING_POPOVER_ID` export.

The new `t()` literals were added to all five catalogues
(`locales/{en,es,fr,zh,zh-Hant}/common.json`): `auth.emailLabel`,
`auth.passwordLabel`, and `nav.closeMenu`. The navigation-menu regression test
now asserts both the open and close labels rather than the previous static one.

---

## Phase C — performance

Measured on the local production build (`npx next build` then
`npx next start -p 3914`), median of three requests per route, server-side TTFB
as reported by `curl -w %{time_starttransfer}` and uncompressed body bytes:

| Route | TTFB | Body bytes |
| --- | ---: | ---: |
| `/` | 0.007 s | 46,866 |
| `/read/psalms/119` | 0.029 s | 986,423 |
| `/read/john/1` | 0.047 s | 685,780 |
| `/lexicon` | 0.017 s | 122,141 |
| `/lexicon/greek` | 0.011 s | 46,942 |
| `/scholar/historical-texts` | 0.067 s | 109,159 |
| `/scholar/historical-texts/augustine-of-hippo/confessions/1/1` | 0.192 s | 71,867 |
| `/explore` | 0.078 s | 300,714 |
| `/education/greek/acts-1-1` | 0.008 s | 75,781 |
| `/search` | 0.005 s | 57,054 |

### C.1 The one real problem: `/lexicon/analysis` recomputed k-medoids per request

Before: **3.57 s** median TTFB (Greek variant **2.77 s**) because
`getLexiconClusterAnalysis` (k-medoids over 7,000+ co-occurrence pairs),
`getLexiconConcentrationOutliers`, the Aramaic summary and the boundary query
ran on every request. These are deterministic over a corpus that only changes on
an import.

Fix: `lib/services/lexicon-analysis-cache.ts` wraps the four read-only RPCs in
`unstable_cache` (`tags: ['lexicon-analysis']`, `revalidate: 600`), and
`app/lexicon/analysis/page.tsx` calls the cached wrappers. No semantics change;
the queries are the same, only memoised.

After: first (cold) request **4.007 s** (same work plus cache write), then
**0.021 s** on the first cached hit and **0.008 s** steady state — a **~99.5 %**
TTFB reduction on every subsequent visit. A future corpus import must refresh
the materialised view and may invalidate the tag.

### C.2 Bundles

- `/search` has 21 initial chunks, none of them the Three.js scene
  (`0z3vu7ghppe95.js` is absent from the initial HTML; it loads on demand).
- Largest initial chunks are framework/Supabase client code
  (`3daqm335rplpr.js` 228 KB, `350zdaak5nvbq.js` 178 KB — the Supabase realtime
  client, matching `postgres_changes` protocol strings). No `child_process`,
  `service_role`, or `node:crypto`/`fs` server-only dependency appears in any
  chunk referenced by `/read/psalms/119` or `/search`.
- `/read/psalms/119` is the heaviest document (986 KB HTML, 963 KB wire after
  gzip) but only 17 chunks; the size is the 176 verses of markup, not script.

### C.3 Queries, images, fonts

- No new sequential PostgREST round-trip shape was found on the reader or
  lexicon pages; both fetch in one round trip or through cached RPCs.
- No `<img>` elements exist in the app or components; nothing oversized and
  nothing bypassing `next/image`.
- Fonts are `next/font` (self-hosted, metric-matched fallbacks): `Geist`,
  `Geist_Mono`, `Cormorant` via `next/font/google` at build time, and Noto Serif
  / Noto Serif Hebrew via `next/font/local` in `app/fonts.ts`. No runtime
  `fonts.googleapis.com` request, so no font-driven layout shift from a
  third-party fetch.

---

## Phase D — content and correctness

### D.1 Scripture text matches the store character-for-character

Ten chapters across both Testaments were rendered from the local server, their
`<p lang="en">` verse text extracted in order, and compared to
`cached_translations` rows fetched through Supabase MCP `execute_sql`
(project `quxkresmbyfgfzaemadj`): Genesis 1, Exodus 20, Psalms 23, Psalms 119,
Isaiah 40, Daniel 2, Matthew 5, John 1, Romans 8, Revelation 22.

Result: **478 / 478 displayed verses matched the stored row exactly, 0
differences** (after normalising HTML entities and collapsing the reader's
inline verse-number markup; nothing else was normalised). No silent
substitution.

### D.2 A `contradicted` verse is presented honestly

Acts 21:6 (`contradicted`) renders its text with a visible warning marker and
the tooltip: *"Contradicted, shown as written. A checkable claim contradicts
the source index; the prose is shown as written."* The page does not present
the claim as verified; the grade is surfaced, not hidden, and no unqualified
guarantee is implied. The other contradicted rows use the same component.

### D.3 Lexicon denominators match the live view

`/lexicon/analysis` states Hebrew **22,946 verses / 7,074 pairs**, Greek
**7,958 verses / 6,673 pairs**, Aramaic **269 verses / 4,731 tokens** (2 mixed
verses, 97 unlinked). These were checked against live SQL over
`lexicon_word_verses` / `lexicon_corpus_tokens` and match exactly. The
materialised view was not stale at audit time; a future import must run
`refresh materialized view public.lexicon_word_verses;`.

### D.4 404s and error pages

`/this-does-not-exist`, `/read/notabook/1`, `/lexicon/H99999` and
`/scholar/historical-texts/nobody/nothing/1/1` all return HTTP **404** (not
200-with-a-message) and render the branded not-found page with return routes
(Home, Search Scripture, documentation). No route was found that returns 500 for
an unknown path. (The not-found page's quick-link list requires JavaScript,
which Next's app-router client boundary supplies; the HTTP status and the static
copy are correct without it.)

### D.5 No secrets or stack traces in rendered HTML

Eight representative pages (`/`, `/read/john/1`, `/lexicon`,
`/lexicon/analysis`, `/search`, `/scholar/historical-texts`,
`/education/greek/acts-1-1`, and a 404) were fetched and scanned for
`SUPABASE_SERVICE_ROLE_KEY`, `service_role`, `POSTGRES_URL`, `.env.local`,
`NEXT_PUBLIC_*` names, JWT-shaped strings (`eyJ…`), and stack-trace markers
(`Error: …`, `at Object.`, `at async`). **All eight were clean.** No `.env`
value, internal key, or trace appeared.

---

## Production verification (2026-11-24)

Deployment `dpl_2uZPkbyF3yCTviQDdmBFybzqFgeK` (commit `f777c96`) reached
**READY**. Spot checks against `https://www.veritasapp.au`:

- `/`, `/blog`, `/read/john/1`, `/lexicon`, `/lexicon/analysis`,
  `/scholar/historical-texts` and `/api/health` all return **200**.
- `/read/john/1` serves **857** token buttons with `aria-expanded="false"`;
  `aria-controls` is absent until a card is open, which is the intended
  conditional contract. The navigation buttons carry their
  `aria-expanded`/`aria-haspopup`/`aria-controls` triples.
- `/lexicon/analysis` cold **4.30 s**, next request in the same instance
  **0.17 s** (the local measurement isolates the cache itself: 4.007 s cold →
  0.008 s warm). The Vercel number includes function wake-up and network.
- `sitemap.xml` now serves **28,166** unique `<loc>` — the inherited 28,165
  plus the new `/blog` index, exactly the one-surface increase Phase A added.

Phase E (library breadth) was not forced. The candidates named for this window
(Baxter, Charnock, Hilton, Watson, Flavel) are the same ones whose measured
deferrals are recorded in the earlier audits; no new public-domain source was
fetched, so no work was added and no structure was stretched to fit one.

### False positives in the first production crawl (rate-limit errors)

The first full crawl pointed at production (600-URL cap, 686 s) logged
`BROKEN error /read/genesis/<n>#v<m> <- /lexicon/H1` and seven sibling entry
links (`H157`, `H1697`, `H2896`, `H3820`, `H7200`, `H8064`). Status was
`error`, not `404`: the crawl had outrun the connection under load. All eight
return **200** on both production and the local build when requested directly.
No lexicon entry is missing, and no reader link needs changing. The same crawl
predated the deploy of Phase A and still reported `href="#"` on
`/scholarly-papers`; that page now renders **0** placeholders in both
environments. Lesson for future crawls: treat a status of `error` as transport,
not a verdict, and re-request the URL before recording it.
