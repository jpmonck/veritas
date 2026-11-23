# Author landing pages — measurement, the reader route, and reachability

**Date:** 2026-11-23
**Scope:** `app/scholar/historical-texts/[author]/page.tsx` (new canonical
author page), `app/explore/authors/[author]/page.tsx` (now a permanent
redirect), `lib/library/{authors,paths,catalog}.ts`, `lib/seo/{library.ts,
sitemap-sources.ts}`, two new library components, and their tests.

**Not touched:** `historical_texts` (read only; 2,678 rows unchanged),
`cached_translations` (31,354 rows; prose digest unchanged),
`app/scholar/historical-texts/[author]/[work]/**` (the sibling worker's work
index and section pages), `lib/verification/**`, `app/read/**`,
`app/lexicon/**`, `app/education/**`, `app/api/**`, `lib/auth*`.

## The premise, re-measured

The brief said author landing pages exist only for the original nine and that
`/scholar/historical-texts/john-henry-newman` returns 404. Both halves were
checked on production (`https://www.veritasapp.au`, 2026-11-23) before any
change:

| Route family | 200 | 404 |
|---|---:|---:|
| `/explore/authors/<slug>` (the library author pages) | **19 / 19** | 0 |
| `/scholar/historical-texts/<slug>` (the reader namespace) | 0 | **19 / 19** |
| `/explore/era/<era>` (four shelves) | 4 / 4 | 0 |

The library author pages were never limited to nine: they read the corpus and
render every author the corpus holds, so Newman's page already existed at
`/explore/authors/john-henry-newman` when the Newman pass recorded the 404. The
dead end is real but it is in the **reader namespace**: the URL a work page's
breadcrumb naturally suggests, `/scholar/historical-texts/<author>`, has no
route at all, so all 19 authors 404 there. That is the class this pass fixes.

## The fix: one canonical author route

`app/scholar/historical-texts/[author]/page.tsx` is now the canonical author
page, beside the works it introduces. `authorPath()` points there, so every
existing link — the shelf's author rail, the era shelf's author list, the work
page and section page breadcrumbs, JSON-LD `author.url` — resolves to the same
implemented route. A concurrent import cannot create an author page that is
missing from one namespace and present in another, because there is only one.

`/explore/authors/<slug>` answers **308** to the canonical page. Those URLs were
published and crawled before the move, so they redirect rather than 404. A slug
no work names is a direct 404 rather than a redirect to one.

The page is server-rendered and gives a reader something to decide with:

- heading, dates, era (linked to its shelf), work and section totals;
- a one-line orientation note per author, written from the stored dates, era and
  work titles plus uncontroversial reference facts (bishop of X, reformer of Y);
  disputed authorship is labelled as disputed (Barnabas, Mathetes), and no
  birth date, birthplace, teacher or personal relationship is claimed;
- every work as a real link, with its readable section count and a one-line
  orientation to the work;
- breadcrumbs, a link up to the era shelf and back to `/explore`;
- "Other authors on the <era> shelf" — the only cross-link the data supports.
  The corpus stores an era, not a personal relationship, so the heading says
  "on this shelf" and never asserts a connection;
- `Person` + `BreadcrumbList` JSON-LD. No `birthDate`/`deathDate`: the corpus
  stores a human-readable range, not ISO dates.

No new UI string was added, so the five locales needed no new keys.

## Authors 404ing, before → after

| Measure | Before | After |
|---|---:|---:|
| `/scholar/historical-texts/<author>` returning 404 | **19** | **0** |
| `/explore/authors/<author>` returning 200 | 19 | 19 (308 → 200) |
| Canonical author URLs in the sitemap | 19 | 19 |

The 19 before, by slug: `anselm-of-canterbury`, `athanasius`,
`augustine-of-hippo`, `barnabas`, `basil-the-great`, `bernard-of-clairvaux`,
`boethius`, `clement-of-rome`, `gregory-the-great`, `irenaeus-of-lyons`,
`john-bunyan`, `john-calvin`, `john-chrysostom`, `john-henry-newman`,
`jonathan-edwards`, `justin-martyr`, `martin-luther`, `mathetes`,
`thomas-aquinas`.

## Reachability, measured on a local dev server

A crawl of `http://localhost:3100` after the change:

| Measure | Result |
|---|---:|
| Author links on `/explore` | 19 / 19 |
| Author pages returning 200 | 19 / 19 |
| Work links on `/explore` | 39 / 39 |
| Work links unioned from the 19 author pages | 39 |
| Works on an author page but missing from `/explore` | **0** |
| Work indexes returning 200 | 39 / 39 |
| Distinct section URLs linked from the work indexes | **2,571 / 2,571** |
| Author orphans | **0** |
| Work orphans | **0** |

Before this pass, every library author page had an inbound link from
`/explore` and every work had one from the shelf, so the library graph already
had 0 orphans; the 19 URLs with no inbound link were the unimplemented
`/scholar/historical-texts/<author>` addresses. After the change those URLs are
the ones the site links to, and the orphan count is still 0.

## `prose_length` filtering

The author page reads the same `listWorks()` used by the shelf, with the
predicate `prose_length is null or prose_length > 0`. Measured read-only in
`historical_texts` (`import_key is not null`):

| Measure | Rows |
|---|---:|
| Quarantined index rows (`prose_length = 0`) | **107** |
| Readable rows (`null` or `> 0`) | **2,571** |
| Total rows | 2,678 |
| Distinct authors / works among readable rows | 19 / 39 |

The rendered author cards match the readable counts: Summa Theologica **753**,
Commentary on Romans **74**, Summa Contra Gentiles **88**. The quarantined
section URLs 404 as intended:
`…/thomas-aquinas/the-summa-theologica/754/0`,
`…/john-calvin/commentary-on-romans/75/0`,
`…/thomas-aquinas/summa-contra-gentiles/89/0`.

## Sitemap

The corpus source (`libraryRoutesForPairs`) already derived author and work URLs
from the database, so the audit's **18,868** was stale before this pass: the 22
works and 10 authors imported after it had already taken production to
**18,900** `<loc>` entries. Measured locally after the change:

| Measure | Before | After |
|---|---:|---:|
| Total `<loc>` | 18,900 (production) | **18,900** |
| Author `<loc>` under `/scholar/historical-texts/<author>` | 0 | **19** |
| Author `<loc>` under `/explore/authors/<author>` | 19 | 0 |
| Work `<loc>` | 39 | 39 |

The total is unchanged because the 19 author URLs moved to their canonical
address rather than being added twice. Advertising both the canonical page and
a 308 would be the same contradiction as advertising a `noindex` guide, which
the sitemap already refuses to do.

## Verification

- `npx tsc --noEmit`: clean.
- `npx vitest run`: **244 files / 3,579 tests passed** (baseline 243 / 3,572;
  +1 file, +7 tests).
- Screenshots, outside the repo: `/tmp/veritas-author/newman-1280.png` and
  `/tmp/veritas-author/newman-375.png` (full page, DPR 1 and 2). At 375px
  `scrollWidth === clientWidth === 375`; no horizontal overflow.
- Read-only Supabase queries only; no migration, no write, no `/api/*` call.
  Model spend: **$0**.
