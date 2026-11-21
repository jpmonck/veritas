# Indexation diagnosis — 2026-11-21

Google Search Console reports **17,606 pages** for `https://www.veritasapp.au`
and the number has not moved since the sitemap was submitted. This document
records what was measured from outside on 2026-11-21, what it does and does not
prove, and the fixes that follow.

Measurement budget: ~1,500 HTTP requests against production, concurrency ≤ 5,
~60 ms delay between dispatches. GSC itself was not readable from here and no
figure below is derived from it.

**Relationship to `docs/audits/2026-11-21-indexing.md`.** A concurrent audit,
committed as `e367861`, measured the same sitemap at `f7760de` and agrees with
§1 and §5 below on the sitemap's shape and on crawl demand being the mechanism.
One row of its §3 table disagrees with measurement and is corrected here: it
records a self-canonical for `/education/greek/…` and `/education/greek`, but
both routes' `generateMetadata` returned no `alternates` at all, and the served
HTML contained no `<link rel="canonical">` (verified on 206 education pages and
on the raw HTML of `/education/greek/alphabet`). That gap is the bug fixed in
§3 of this document, so the other audit's table is true from this commit
onwards.

---

## 1. The number is the sitemap, not the index

`GET https://www.veritasapp.au/sitemap.xml` returns a single `<urlset>` whose
`<loc>` count is **17,606**. That is the reported figure to the URL.

| family | URLs |
| --- | ---: |
| `/lexicon/[strongs]` G | 5,699 |
| `/lexicon/[strongs]` H | 8,723 |
| `/lexicon/[strongs]` L | 40 |
| education lessons | 3,096 |
| education course homes | 5 |
| docs guides | 19 |
| research guides | 5 |
| persona pages (`/for-*`) | 3 |
| scholarly papers | 2 |
| blog posts | 2 |
| other static | 9 |
| lexicon static (`/lexicon`, `/lexicon/analysis`) | 2 |
| root | 1 |
| **total** | **17,606** |

Sitemap hygiene is clean: zero duplicate `<loc>`, zero query strings, zero
fragments, every URL on `https://www.veritasapp.au`, no child sitemaps, no
orphan index. The file is 2,191,535 bytes uncompressed / 64,645 gzip and is
served from Vercel's cache (`x-vercel-cache: HIT`, TTFB ~60 ms warm; the first
request after a regeneration is a MISS and takes ~6 s). Google's 50,000-URL
limit is not in play.

**Consequence:** "17,606 pages" in GSC is a *discovered/known URL* figure —
almost certainly the Sitemaps report's "Discovered URLs", which counts what the
sitemap declares. It is not, and cannot be, the indexed count. A flat 17,606
therefore says nothing about whether any of those pages are indexed.

Note: `e367861` removes two `noindex` docs guides from `DOC_PATHS`, so on the
next regeneration (`revalidate = 86400`) the served count becomes **17,604**.
Production still served 17,606 when measured. A drop of exactly two is that
change, not a crawl event.

---

## 2. Every sampled URL returns 200

888 URLs sampled across every family, at concurrency 5, 78.6 s elapsed:

| family | sampled | 200 |
| --- | ---: | ---: |
| lexicon entry | 640 | 640 |
| education lesson | 200 | 200 |
| docs | 19 | 19 |
| other static | 9 | 9 |
| education course | 5 | 5 |
| research guides | 5 | 5 |
| persona | 3 | 3 |
| lexicon static | 2 | 2 |
| scholarly papers | 2 | 2 |
| blog | 2 | 2 |
| root | 1 | 1 |

**0 × 3xx, 0 × 4xx, 0 × 5xx.** The most common self-inflicted cause of
sitemap non-indexation — a listed URL that 404s or redirects — is absent.

`robots.txt` disallows `/admin`, `/api`, `/auth/`, `/settings`, `/capture`.
None of the 17,606 sitemap URLs falls under any of those prefixes, so there is
no robots/sitemap contradiction.

---

## 3. One real canonical bug, now fixed

`generateMetadata` on both education routes returned a title and a description
and **no `alternates.canonical`**. That is 3,101 sitemap URLs (5 course homes +
3,096 lessons, 17.6% of the file) that advertised a URL the page never claimed.

It compounded on the course route: `?stage=` renders a different HTML byte
stream (markup/aria attributes) but **identical visible text**, and with no
canonical each stage value was a crawlable duplicate of the course home.

Fixed in `app/education/[course]/page.tsx` and
`app/education/[course]/[lesson]/page.tsx` by routing both through
`pageMetadata()` and `lessonPath()`, the same helper `lib/seo/sitemap-sources.ts`
now uses to build its education entries, so the sitemap and the page cannot
disagree. Tests: `tests/seo/education-metadata.test.ts` (5 tests), including one
that walks all 3,096 lessons.

Everything else checked out on directives:

- All 43 non-education, non-lexicon sitemap URLs carry a self-referential
  canonical. All 42 pages tested carry `<title>`, `<meta name="description">`
  and a canonical.
- **No `noindex`** in `<meta name="robots">` on any tested page, and **no
  `X-Robots-Tag`** header on any of the 888 swept URLs.
- `/lexicon/h430` (lowercase) answers 200 and canonicalises to `/lexicon/H430`.
- `/lexicon/H430?language=aramaic`, `?language=greek`, `?language=hebrew` and
  `?foo=bar` all canonicalise to the entry the plain URL resolves to.
- `/lexicon/H430/` answers 308 to `/lexicon/H430`.
- The legacy aliases canonicalise correctly: `/word` → `/word/read`,
  `/words` → `/lexicon`, `/words/G2316` → `/lexicon/G2316`, `/study` → `/`.
- **No locale duplication.** `/es`, `/fr`, `/zh`, `/en`, `/es/lexicon/H430`,
  `/zh-Hant/lexicon/H430` all 404. The UI language is a cookie, not a URL
  prefix, so the five locales do not multiply the URL set.
- Googlebot (`Googlebot/2.1`) and a Chrome UA received **byte-identical HTML
  and the same status** on all 42 pages compared — no cloaking, accidental or
  otherwise.

---

## 4. The lexicon pages are not thin; the lessons are

This was the expected cause and the measurement contradicts it.

Rendered `<main>` text, sampled pages:

| family | n | min words | median | max |
| --- | ---: | ---: | ---: | ---: |
| lexicon G | 12 | 432 | 615 | 787 |
| lexicon H | 12 | 954 | 1,190 | 3,473 |
| lexicon L | 4 | 310 | 312 | 326 |
| education lesson | 8 | 356 | 605 | 619 |
| docs | 3 | 403 | 447 | 820 |

Definition text in the database:

| language | rows | median chars | mean chars | empty | under 40 chars |
| --- | ---: | ---: | ---: | ---: | ---: |
| Greek | 5,699 | 112 | 122 | 0 | 174 |
| Hebrew | 8,723 | 306 | 507 | 0 | 16 |

Reference-work depth (`lexicon_reference_entries`):

| language | entries with any reference row | entries with none | mean reference chars |
| --- | ---: | ---: | ---: |
| Hebrew | 8,723 | 0 | 1,681 |
| Greek | 5,598 | 101 | 306 |

**Near-duplicate definitions are not a problem.** Exact-duplicate `definition`
text: Hebrew **0** duplicate groups; Greek **1** group of **52** rows all
reading "I measure" (a Strong's tail artifact in G3249–G3300 territory). That
is 0.9% of Greek rows and no page is a copy of a Hebrew sibling.

**Entries with no corpus occurrences** (the thinnest possible page): Greek 283
(5.0%), Hebrew 91 (1.0%). G1083 is an example — the page says plainly that no
stored token resolves to the number rather than padding.

Lesson body content, measured from `LANGUAGE_COURSES` (prose + steps + checks,
excluding site chrome):

| metric | value |
| --- | ---: |
| lessons | 3,096 |
| words p10 / p50 / p90 | 96 / 150 / 327 |
| lessons under 200 words | 2,143 (69%) |
| lessons under 120 words | 889 (29%) |
| distinct bodies | 3,096 |
| duplicate bodies | 0 |

So the 3,096 lesson pages are genuinely thin — median 150 words of lesson
content before the ~95-word site chrome — while being unique. The 14,462
lexicon pages are substantive and unique. The quality risk is concentrated in
the smaller family, the opposite of what the URL counts suggest.

---

## 5. The mechanism: 89% of the sitemap has no internal link

This is the finding that explains a flat discovered count.

| surface | unique `/lexicon/[strongs]` links |
| --- | ---: |
| `/lexicon` | 1,534 (500 G, 494 H+aramaic, 40 L) |
| `/lexicon/analysis` | 148 |
| union | **1,553 of 14,462 (10.7%)** |

Lexicon detail pages link to **zero** sibling entries in server HTML (22 links
total, all chrome). With the ~1,550-entry index removed, the remaining **12,909
entries have no crawlable inbound link at all** — the sitemap is their only
discovery path.

The education family repeats the pattern. `/education/greek` links **74 of its
914 lessons**; every education page's nav exposes the same ~84 education URLs.
Across four courses that leave roughly 2,700 of 3,096 lessons unlinked except
by sitemap.

A URL that is only in a sitemap is precisely what Google files as
**Discovered – currently not indexed**: it knows the URL, sees no link equity
pointing at it, and defers the crawl.

Supporting figures:

- **17,604 of 17,606 URLs have no `<lastmod>`** (only the two blog posts do).
  There is no freshness signal to bring a deferred URL forward.
- Response times are fine: lexicon p50 233 ms / p90 691 ms; lessons p50 193 ms /
  p90 656 ms. The one slow page is `/lexicon` itself — 1.13 MB of HTML, 1,550
  anchors, p50 3.9 s. The hub is the slowest page on the site.

---

## 6. Verdict

**17,606 is not an indexation result. It is the sitemap's own URL count and
will not move when pages are indexed.** The number is flat because it is
measuring the wrong thing, not because nothing is happening.

The single most likely reason that most of those URLs remain uncrawled is
**crawl demand**: ~89% of the sitemap has no internal inbound link, on a domain
roughly three weeks old. This is a discovery/priority problem, not a technical
one — every sampled URL returns 200, every page is canonical and indexable,
Googlebot sees exactly what a browser sees, and the lexicon pages carry real
unique reference text.

It is **not** possible to say from outside whether a few hundred or most of the
17,606 are indexed. That split lives only in GSC.

### What to check in GSC

Open **Indexing → Pages** (the report formerly called Coverage).

1. Read the **graph**, not the headline. It splits into "Indexed" and "Not
   indexed". The 17,606 is the size of the known set, not the "Indexed" slice.
2. Read the "Why pages aren't indexed" table, in this order:
   - **Discovered – currently not indexed** — known, never fetched. Expected to
     dominate on a three-week-old domain. This is the bucket §5 predicts.
   - **Crawled – currently not indexed** — fetched and rejected. If this is the
     large one instead, the cause is quality/duplication and §4 is where to look
     (the lessons, first).
   - **Duplicate without user-selected canonical**, **Alternate page with proper
     canonical tag**, **Excluded by `noindex`**, **Soft 404**, **Not found
     (404)**, **Redirect error** — any of these in volume contradicts the
     measurements above and should be reported back with the URL examples GSC
     lists.
3. Open **Indexing → Sitemaps**. The "Discovered URLs" column should read
   17,606 and status "Success" with the 2026-11-21 last-read date. That is the
   number the user has been reading; confirm it is that column.
4. Note the **date range**: the report defaults to the last 3 months and updates
   on a delay. A change made today is not visible in it today.

**Good:** "Indexed" rising week over week, "Discovered – currently not indexed"
falling, nothing large in the error buckets, sitemap Success with 17,606
discovered.

**Bad:** "Crawled – currently not indexed" large or growing while "Indexed"
stalls; any volume of 404s or redirect errors attributed to the sitemap; or the
sitemap reading "Couldn't fetch".

**Normal for a three-week-old domain:** most of 17,606 staying in "Discovered"
for 4–12 weeks. Google crawls a new site on a slow, link-driven schedule; a
step change in one week is not the expectation. What matters is the direction of
the "Indexed" line across a month, not the total.

---

## 7. Fixes in our control, ranked

Not implemented in this pass except the canonical fix in §3.

1. **Link the lexicon tail (highest expected effect).** Raise the internally
   linked share from 10.7% toward most of 14,462. Concrete options, cheapest
   first:
   - index pages by Strong's range (`/lexicon/H1`–`/lexicon/H999` letter/range
     landing pages, linked from `/lexicon`), which alone can cover every entry
     in a shallow, human-useful tree;
   - "related entries" links on each detail page (shared lemma root, cognates,
     same reference-work headword) — they also fix the zero-sibling-links
     finding;
   - word links from rendered reader verses, if the reader ever gets
     server-rendered chapter URLs.
2. **Link the lesson tail.** `/education/greek` lists 74 of 914. Add per-stage
   or per-chapter index pages (the data already exists: `lessonChapters`,
   `lessonsForStage`) so all 3,096 lessons have an inbound link.
3. **Add real `<lastmod>` values.** 17,604 of 17,606 URLs have none.
   `lexicon_reference_entries.updated_at` and the lesson data can supply honest
   dates. Do not stamp build time.
4. **Enrich or de-emphasise the 889 lessons under 120 words.** They are unique
   but thin. Either add content, or drop the thinnest from the sitemap until
   they are enriched — a smaller honest sitemap outperforms a large thin one.
5. **Make `/lexicon` cheaper.** 1.13 MB and p50 3.9 s for the one page that
   carries the crawl graph. Trimming the index to fewer links per document with
   range pages (item 1) fixes both problems at once.
6. **Re-check GSC after a fix.** Indexation response to internal linking is
   measured in weeks, not days.

Items 1 and 2 are the same architectural change — stop relying on the sitemap
as the only discovery path — and should be planned together.
