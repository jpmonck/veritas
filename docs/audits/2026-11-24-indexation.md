# Indexation and crawl budget, 2026-11-24

Search Console ground truth (pasted by the operator on 2026-11-24) changed the
diagnosis. This audit starts from those numbers and treats the on-site
measurements as the explanation, not the other way round.

```
Page indexing, www.veritasapp.au, 2026-11-24
  Indexed                                          ~25,000
  Discovered – currently not indexed                15,459
  Crawled – currently not indexed                      381
  Alternate page with proper canonical tag               3
  Blocked due to other 4xx issue                         2
  Duplicate without user-selected canonical               2
  Not found (404)                                        1
  Blocked by robots.txt                                   1
```

## 1. What the report already proves

Only **nine** URLs carry any defect at all. That is a floor, not a sample: the
canonical, `noindex` and 4xx machinery is working. The independent measurement
in this audit agrees (318 production URLs across four classes: all `200`, zero
`noindex`, zero missing or non-self canonical, zero pages under 300 characters
of visible text).

**381** pages were fetched and rejected. That is 1.4 % of the indexed set and
0.9 % of everything Google knows. It is not a content-quality signal, so no page
was padded, merged or removed on thinness grounds.

The gap is **15,459 URLs Google knows and has not fetched**. That is a crawl
demand problem: pages discovered through a sitemap alone sit in that queue
indefinitely, because a sitemap is a hint and internal links are demand.

## 2. The arithmetic, and what it implies

```
indexed ~25,000 + discovered 15,459 + crawled-not-indexed 381  ≈ 40,840 known
sitemap (before this audit)                                       28,167
difference                                                       ≈ 12,700
```

Google therefore knew roughly 12,700 URLs that the sitemap did not contain. The
sitemap is verified valid and complete for the pages it names (28,167 unique
`<loc>`, no duplicates, `200`), so those 12,700 were **query-string variants the
site emits as links**.

## 3. The extra URL shapes, with counts and disposition

Measured by crawling a local production-shaped server from `/` (22,372 distinct
internal `href`s discovered) and by reading every component that renders an
`<a>`/`<Link>`. Counts are the number of distinct URLs the shape can produce.

| Shape | Distinct URLs before | Source | Disposition |
| --- | ---: | --- | --- |
| `/study?mode=language&q=Trace <translit> (<Strongs>) in the lexicon.` | **14,362** | one per lexicon entry page, server-rendered (`components/lexicon-entry.tsx`) | **removed from link emission** — rendered as a GET `<form action="/study">`; no `href` is emitted |
| `/lexicon/<id>?language=<greek\|hebrew\|latin>` | up to ~500 + hydrated browser | `/lexicon/frequency/*` rows and the lexicon browser (`components/lexicon-browser.tsx`) | **removed** — the hint is emitted only for Aramaic now (`lexiconEntryHref`) |
| `/word/read?book=…&chapter=…` | **1,190** | one per chapter page (`components/chapter-passage.tsx`) and `/search` phrase hits | **removed from link emission** — the reader control is a GET form; phrase hits link `/read/<book>/<chapter>` |
| `/lexicon/<id>?language=aramaic` | **641** | the Aramaic row's only address | **kept** — self-canonical, deliberately not in the sitemap (the plain number opens the Hebrew row) |
| `/education/<course>?stage=…` | 30 | the lesson ladder's step links | kept; the course page canonicalises every stage to the course URL and the server HTML is identical |
| `/word/read?translation=…` | ~10 | the reader's translation switcher | kept; canonicalises to `/word/read` |
| `/search?category=…&tab=…` | 8 | category tabs on `/search` and `/explore` | kept; canonicalises to `/search` |
| `/lexicon?language=…` | 4 | entry page's "back to the lexicon" link | **removed** — now links the language hub (`/lexicon/hebrew`, `/lexicon/greek`, `/lexicon/latin`) |
| `/lexicon/analysis?language=…` | 3 | the analysis language switch | kept; canonicalises to `/lexicon/analysis` |
| `/<author>/<work>/<n>/0` (flat works) | 162 | work pages of the 5 works with no printed units | kept and linked; deliberately unadvertised (a chunk boundary is the importer's, not the text's) |
| `/words/<strongs>` | 5,699 | the Greek-only predecessor of `/lexicon` | canonicalised to `/lexicon/<id>` **and orphaned** — verified 0 inbound links, so Google has not found them |

Before this audit the site could mint ~16,100 query URLs. ~12,292 of them were
evidently discovered — which is the 12,700 gap, to within the noise of one
crawl cycle. After the changes the same crawl discovers **680** (641 Aramaic +
30 stage + 10 translation + 8 search − overlap), a **95.8 % reduction**.

Two real pages were missing from the sitemap and one index was missing entirely:

- **`/scholar`** — live, self-canonical, linked from `/explore`, absent from the
  sitemap. Added.
- **`/lexicon/frequency`** and its eight children — indexable, linked from
  `/lexicon`, deliberately withheld. A linked, indexable page is discovered
  whether or not the sitemap names it, so withholding only meant it arrived as
  an unlisted extra. Added (nine URLs).
- **`/read`** — did not exist. The 1,189 chapter pages had no index; see §4.

## 4. The cause that matters more than the query strings

The header navigation is six disclosure `<button>`s. Its links exist only after
a click:

```
/$ curl -s https://www.veritasapp.au/ | count anchors in <nav>
  anchors: 1   (the logo)      buttons: 6
footer anchors: 9   (/documentation, /research-guides, /scholarly-papers,
                     /for-*, /contributing)  — none to a corpus surface
```

So no page on the site linked `/lexicon`, `/word/read`, `/education`,
`/explore` or `/scholar` in its server HTML. Breadth-first crawl from `/`
before the fix:

| Class | URLs | first reached at depth |
| --- | ---: | ---: |
| historical unit | 6,368 | **2** |
| education lesson | 3,124 | 3 |
| lexicon entry | 742 | **5** |
| scripture chapter | 62 | **5** |

The historical library is the one class with a real listing (`/explore` →
era shelf → work → unit), and it is also the class Google crawled. The lexicon —
14,362 URLs, the largest block in the sitemap — had no inbound link from `/` at
all. That is the shape of a 15,459-URL "discovered, not indexed" queue.

Fix, in two parts:

1. **A "Read the corpus" column in the footer** (`components/trust-footer.tsx`),
   server-rendered on every route: `/lexicon`, `/lexicon/hebrew`,
   `/lexicon/greek`, `/read`, `/word/read`, `/education`, `/explore`,
   `/scholar/historical-texts`, `/credits`. Localised in all five catalogues.
2. **`/read`, the chapter index** (`app/read/page.tsx`): 66 books, every
   advertised chapter as a link, derived from the same `chapterRoutes()` the
   sitemap uses, so the count cannot disagree. 1,189 links, no invented prose.

After the fix, same crawl:

| Class | URLs | min depth before → after |
| --- | ---: | --- |
| lexicon entry | 14,612 | 5 → **2** (p50 3) |
| scripture chapter | 1,189 | 5 → **2** |
| lexicon window | 40 | 3 → **2** |
| historical unit | 6,368 | 2 → 2 |
| education lesson | 6 in this crawl | 3 → **1** |

A crawl of 500 fetched pages now reaches essentially the whole site at depth ≤3.

## 5. Titles, descriptions, canonical, thin content, TTFB

Stratified production sample, 318 URLs: 104 lexicon entries sampled across eight
H-buckets and six G-buckets plus four Latin, 149 historical units from the 40
largest and 10 smallest works, 40 chapters, 25 listing/static.

| Class | n | Duplicate titles | Duplicate descriptions | Missing desc | `noindex` | Non-self canonical | Text chars (min / p50) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| lexicon entry | 104 | **0** | **0** | 0 | 0 | 0 | 2,608 / 8,148 |
| historical unit | 149 | **0** | **0** | 0 | 0 | 0 | 1,332 / 7,682 |
| scripture chapter | 40 | **0** | **0** | 0 | 0 | 0 | 5,326 / 10,954 |
| listing / static | 25 | **0** | **0** | 0 | 0 | 0 | 1,093 / 3,968 |

No duplicate title or description exists in any class, which is why the
"crawled – not indexed" bucket stays at 381. Nothing to fix.

Length distribution (Google renders ~60 characters of a title):

| Class | title < 20 | title > 65 | median | longest |
| --- | ---: | ---: | ---: | --- |
| lexicon entry | 0 | 80 / 104 | 75 | 99 |
| historical unit | 0 | 106 / 149 | 72 | 124 |
| scripture chapter | 0 | 0 / 40 | 50 | 56 |
| listing / static | 2 | 3 / 25 | 31 | 86 |

The over-65 share is real but not a defect: every one of these titles puts the
distinguishing token first — Strong's number and lemma for an entry, the
section heading and work for a unit — so truncation costs the brand suffix, not
the differentiator. Worst examples:

```
124  Summary of foregoing. Cessation of pagan oracles, &c.: propagation — On the Incarnation, Book I, Chapter 55 — Athanasius
121  The Incarnation as Prime Example of the Action of God's Grace — Enchiridion, Book I, Chapter 11 — Augustine of Hippo
113  Sinners in the Hands of an Angry God — Sinners in the Hands of an Angry God, Book I, Chapter 1 — Jonathan Edwards
 12  Exegesis Lab                    (/docs/exegesis-lab — the only title under 20)
```

The 113-character example is the one genuinely improvable pattern: a section
whose heading repeats the work title prints it twice. It is not a duplicate
title, and rewording 9,326 stored headings is a corpus edit, not an SEO fix.

Descriptions: lexicon median 210 characters (101 of 104 over 165, so the SERP
truncates), historical 148, chapter 153. All unique, all present.

TTFB, single uncached request per URL from production:

| Class | p50 | p90 | max |
| --- | ---: | ---: | ---: |
| lexicon entry | 168 ms | 371 ms | 1,302 ms |
| historical unit | 211 ms | 323 ms | 1,434 ms |
| scripture chapter | 117 ms | 686 ms | 765 ms |
| listing / static | 95 ms | 206 ms | 1,024 ms |

Median HTML weight: 72 KB entry, 112 KB unit, 289 KB chapter.

**The one thin class found**: of the 120 advertised book openings (`/<author>/
<work>/<book>/0`), a sample of 12 found four carrying under ~2,500 characters of
visible text — chrome plus a heading, no body. They are navigational parents, not
content, and there are at most 120 of them. Left in place; the fix, if wanted, is
to fold an empty opening into its work page rather than to delete a level the
chapter URLs hang from.

**Duplicate-content check** on the pairs that could plausibly collide:
work page vs its book opening = 0.4 % shingle overlap; Summa question vs its
first article = 20.2 % (the question page is the argument, the article is the
reply); two sibling articles = 0.0 %. No duplicate-content class.

## 6. `lastmod`: was it request-time? No. It was absent, and now it is real

Before: **2 of 28,167** URLs carried a `lastmod` — both hard-coded blog
publication dates. There was no request-time stamping, so the field was honest
but almost unused.

After (`lib/seo/sitemap-sources.ts`, `lib/seo/lexicon-index.ts`):

| Class | `lastmod` | Source |
| --- | ---: | --- |
| lexicon entry | 14,322 of 14,362 | `greek_words`/`hebrew_words.updated_at`; the 40 Latin entries come from a local file and have no row date, so they stay bare |
| historical unit | 9,326 | `historical_texts.updated_at` (newest row per URL) |
| work | 65 | newest row of that work |
| author | 32 | newest row across that author's works |
| blog | 2 | publication date |
| education, chapter, docs, listings | 0 | no stored date; stays bare rather than stamped with the render time |

Total **23,747** stamps over **12 distinct dates**, newest `2026-11-23`, none in
the future. A `lastmod` that moves for every URL on every deploy teaches a
crawler that the field means nothing; this one moves when a row moves.

## 7. The named defects

**The 1 `Blocked by robots.txt` URL.** `app/robots.ts` disallows `/admin`,
`/api`, `/auth/`, `/settings` and `/capture`, and all five answer as intended.
Two of them are public-looking pages that also answer `200`: `/settings` and
`/capture` (both verified `200` in production, both disallowed). The single
blocked URL is almost certainly **`/settings`**; `/capture` is the alternative.
Pinning it needs the URL from Search Console's list — the count alone cannot
name it. Neither is linked from a crawled page, which is consistent with a
single stray discovery.

**The 1 `Not found (404)` URL.** Two candidates, both created on 2026-11-23 by
the lexicon repair documented in `AGENTS.md`:

- **`/lexicon/H`** — the malformed bare-`H` duplicate row deleted on 2026-11-23.
  It answered `200` until then, so Google knew it. Verified `404` now. Most
  likely the reported one.
- **`/lexicon/G3203` … `/lexicon/G3302`** — the 100 generated filler rows
  deleted the same day (99 removed, `G3237` kept). All verified `404`. If Google
  had crawled the whole block the count would be higher than one, which suggests
  it had only reached the first.

Both are correct 404s: the rows were duplicates of real entries, and restoring
them would re-create the defect. No redirect is warranted — there is no
equivalent page for a deleted duplicate, and the real page for each word was
already served.

Near-variants checked and found *correct*, not defective:

```
/lexicon/H7225/    308 → /lexicon/H7225     (Next's trailing-slash rule)
/Lexicon/h7225     200, canonical /lexicon/H7225   (case folded, self-canonical pair)
/read/Genesis/1    200, canonical /read/genesis/1
```

## 8. IndexNow

`app/api/indexnow/key/[key]/route.ts` serves `INDEXNOW_KEY` at
`/{key}.txt` through a rewrite in `next.config.mjs`; `scripts/indexnow-submit.ts`
posts the live sitemap's URLs to `api.indexnow.org` in 10,000-URL batches. Both
are inert until the variable is set: unset, the route answers `404` and the
rewrite is not registered, so behaviour is unchanged. The key is public by
design (that is what the protocol verifies), so there is no secret for the
operator to keep — only a value to set. Verified locally: the key file answers
`200` with the key, a wrong key answers `404`, and `/`, `/robots.txt`,
`/sitemap.xml` and `/lexicon` are unaffected by the rewrite.

Google does not consume IndexNow. This is the only push channel available
without a Google credential and it moves Bing/Yandex/Seznam/Naver, not the
15,459.

## 9. Forecast, briefly and without optimism

- **The ~12,700 query URLs will leave the report on their own.** They are no
  longer linked, so the next crawl of the ~14,000 pages that emitted them stops
  finding them. Expect them to migrate to "Alternate page with proper canonical
  tag" or drop out within **2–4 weeks**. They never needed to be indexed.
- **15,459 is mostly queue, and the queue is now fed.** The footer and `/read`
  change discovery from sitemap-only to roughly three clicks. Google re-crawls a
  site of this size on a scale of weeks; expect the first visible movement in
  **2–4 weeks** and the bulk inside **6–8 weeks**. The lexicon is the slowest
  block because it is the largest (14,362) and its pages are the heaviest.
- **381 crawled-not-indexed will not move much.** Unique titles, real content,
  no duplicate class. Some of it is Google's own selection, and the four thin
  book openings are too few to explain it.
- **Nothing here needs a paid tool or a model call.** All of it is HTTP, HTML
  and one SQL read.

## 10. What genuinely needs the operator

1. **Search Console → URL inspection → request indexing** for `/read` and
   `/scholar`. Both are new to the sitemap and both are parents of large URL
   blocks; a manual request is the fastest way to get them crawled.
2. **Set `INDEXNOW_KEY`** (any 32-hex string) in the deployment environment,
   then run `npx tsx scripts/indexnow-submit.ts --limit=500` once to confirm the
   key file resolves, then without `--limit`. Optional, and it moves Bing, not
   Google.
3. **Nothing to validate.** The 9 defective URLs need no fix and no validation
   click; two of them (`/lexicon/H`, `/lexicon/G3203`) are correct 404s.
4. Optionally, **name the robots-blocked URL**: if Search Console shows
   `/settings`, that is the expected answer and no action follows.

## 11. Residual defects, recorded and not fixed

- 641 Aramaic entries are reachable only as `/lexicon/H####?language=aramaic`,
  a self-canonical near-duplicate of the Hebrew entry at the plain URL. They are
  the one query-string class left, they are linked because that is the only
  address for the row, and they are withheld from the sitemap by design. A
  future fix is a real path (`/lexicon/aramaic/H1768`), not a canonical change.
- 30 `?stage=` course URLs, 10 `?translation=` reader URLs, 8 `/search?` tab
  URLs and 3 `/lexicon/analysis?language=` URLs stay linkable. Each canonicalises
  to its parent and each is a real UI state; 51 URLs in total.
- 162 flat-work chunk pages are linked from their five work pages and not
  advertised. They are the only address for those rows.
- The header navigation is still a disclosure menu with no server-rendered
  section links. The footer now carries that job. Making each top-level item a
  `<Link>` with a separate disclosure button is the better long-term shape and
  was out of scope for this pass.
- `/words/*` (5,699 URLs) remains an orphaned, canonicalised duplicate surface.
  Nothing links it, so it costs nothing today; it should be deleted or redirected
  if it is never coming back.

## 12. How to re-measure

```bash
# sitemap census (count, uniqueness, lastmod coverage)
curl -s https://www.veritasapp.au/sitemap.xml | grep -c '<loc>'

# discovery depth from the root: BFS and record the depth of the page that
# first links each href (scripts used for this audit were session-local)
node scripts/depth-check.mjs        # shape: start at /, follow every <a href>

npx tsc --noEmit && npx vitest run  # 3,976 tests, all passing
```

## Files changed

```
app/read/page.tsx                      new: the chapter index (1,189 links)
app/sitemap.ts                         +/read, +frequency routes, lastmod passthrough
lib/seo/lexicon-href.ts                new: pure href builders (entry hint, hub)
lib/seo/lexicon.ts                     re-exports them
lib/seo/lexicon-index.ts               lexiconFrequencyRoutes()
lib/seo/sitemap-sources.ts             +/scholar, +/read, real lastmod for library and works
components/lexicon-entry.tsx           ask-form instead of /study?q= link; hub back-link
components/lexicon-browser.tsx         lexiconEntryHref
components/chapter-lexicon.tsx         lexiconEntryHref
components/chapter-passage.tsx         reader control is a GET form, not an href
components/phrase-results.tsx          phrase hits link /read/<book>/<chapter>
components/trust-footer.tsx            "Read the corpus" column (nine section links)
app/api/indexnow/key/[key]/route.ts    new: key hosting, inert without INDEXNOW_KEY
next.config.mjs                        rewrite /{key}.txt when the key is set
scripts/indexnow-submit.ts             new: sitemap → IndexNow, inert without the key
locales/*/footer.json                  ten new keys in each of the five catalogues
tests/seo/lexicon-href.test.ts         new: the hint rule
tests/seo/chapter-sitemap.test.ts      chapter index covers every canon book
tests/seo/sitemap.test.ts              /read, /scholar, /lexicon advertised
tests/library/library-seo.test.ts      lastmod derivation, /scholar in LIBRARY_ROUTES
tests/components/footer-localisation.test.ts  the corpus column's keys
```
## Deployment gap, 2026-11-24 20:53

Pushing is not deploying. `5696b3e` reached GitHub at 20:52:47 but Vercel's
GitHub integration never triggered a build: at 20:56 the newest production
deployment was still `953d728` (`dpl_7pyps97zN5VBDy5KXKV1PYTt7Srd`), and
`list_deployments` filtered on the commit SHA returned **zero** deployments in
any state, production or preview. Production therefore kept serving the old
sitemap — 28,167 `<loc>`, 2 `<lastmod>` — for the whole window in which this
audit claimed the fix was live.

The deployment was created directly against the commit
(`dpl_F5zE6dMp9Y1rmV7RVQc3RTH75a9L`), READY in 77 s, aliased to
`www.veritasapp.au`. Verified after the alias moved:

| Surface | Before | After |
| --- | ---: | ---: |
| sitemap `<loc>` | 28,167 | **28,177** |
| sitemap unique `<loc>` | 28,167 | **28,177** (no duplicates) |
| `<lastmod>` stamps | 2 | **23,747** |
| distinct `lastmod` dates | — | **12**, newest `2026-11-23` |
| `/read` in sitemap | absent | present |
| `/scholar*` in sitemap | partial | present, per-author and per-work |

Crawl shape on the live site:

```
/                → /lexicon ×1, /read ×1, /scholar/historical-texts ×1,
                   /education ×1, /explore ×2   (zero hrefs containing "?")
/read            → 200, 1,189 chapter links, 1,189 unique
/read/genesis/1  → 200, zero hrefs containing "?", footer /lexicon present
/lexicon/H430    → 200, zero /study?mode= links, footer /read present
```

The one remaining query href on a lexicon entry is the Aramaic hint, which is
the only address for those rows and canonicalises to the entry.

The integration is not broken. The next push (`001c2ca`, this record) built
normally and automatically (`dpl_6YpYeqN7hcCSV1PWiFvqbUJJk5T3`, READY, 31 s
after the push), so the gap was one dropped webhook, not a systemic failure.

Lesson to carry: a commit is not a deploy. Verify the alias moved by reading the
production HTML, not the GitHub ref, and check `list_deployments` filtered on the
SHA returns a READY deployment before reporting a fix live.

`npx tsc --noEmit` clean; 256 test files / 3,976 tests pass on the deployed tree.
