# The lexicon's 10,520 orphaned entries now have a crawlable parent

Measured 2026-11-21/22 against a local production build of the working tree on
top of `8d52113` (`next start`, port 3102). The crawler read the served sitemap,
fetched every non-entry URL in it, and recorded which entry each page links.
The metric is the same one `docs/audits/2026-11-21-crawl-demand.md` used for
education: **an entry has zero inbound links when no server-rendered listing
page in the sitemap links it.**

## Verdict

| | before | after |
| --- | ---: | ---: |
| `/lexicon/[strongs]` entries with **zero** inbound links | **10,520** | **0** |
| entries reachable from `/lexicon` in ≤ 2 clicks | 1,040 (7.19 %) | **14,462 (100 %)** |
| sitemap `<loc>` entries | 18,794 | **18,837** (+43) |
| inbound links per entry (mean) | 2.51 | 3.52 |

The 10,520 orphans were 72.7 % of the site's largest URL class. They were
valid, self-canonical, indexable pages that existed only in the sitemap — the
input shape that produces "Discovered – currently not indexed" and a
last-crawled column of N/A. Nothing about the entry pages changed to fix it;
what changed is that the lexicon now has a navigable hierarchy a crawler can
walk: **`/lexicon` → language → 500-number window → entry**.

## 1. Method and what "inbound" counts

- Sitemap under test: **18,837** `<loc>` entries — 14,462 entry URLs and
  **4,375** non-entry surfaces (chapters, education, static, lexicon listings).
- All 4,375 surfaces were fetched with `GET`, concurrency 10, **0 failures**.
  Their HTML was parsed for `<a href>`; query strings and fragments were
  normalised away, and only same-host paths were kept.
- An entry's inbound count is the number of **distinct non-entry sitemap URLs**
  whose HTML contains a link to `/lexicon/<id>`. Entry→entry links (occurrence
  verses into `/read/**`, the new related-entry blocks) are therefore *not* in
  this count. That is deliberate and matches the education audit: the question
  is whether a page Google is already crawling has a reason to spend a fetch on
  the entry, not whether entries link each other.
- The before run is the same crawl against the same tree at `8d52113`; the
  after run is the same crawl against the working tree. Both used the same
  sitemap-parsing and link-extraction code.

## 2. Inbound distribution, before and after

"Zero" is the headline; "1" and "2+" are shown because a page linked from a
single 500-link listing is crawled, but not strongly.

| language | entries | zero before | zero after | 1 before | 1 after | 2+ before | 2+ after |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Hebrew (H, incl. Aramaic rows) | 8,723 | 6,021 | **0** | 1,188 | 6,021 | 1,514 | 2,702 |
| Greek (G) | 5,699 | 4,499 | **0** | 573 | 4,499 | 627 | 1,200 |
| Latin (L) | 40 | 0 | **0** | 12 | 0 | 28 | 40 |
| **total** | **14,462** | **10,520** | **0** | 1,773 | 10,520 | 2,169 | 3,942 |

Every previously orphaned entry now has **at least one** inbound link, and
exactly one more than it had before: its window page. The 1,773 entries that
had a single inbound link (from `/lexicon`'s frequency list) now have two — the
list and their window. Total entry inbound links rose from **36,362 to 50,955**.

## 3. Reachability from `/lexicon`

| | before | after |
| --- | ---: | ---: |
| entries linked **directly** from `/lexicon` | 1,040 | 1,040 |
| non-entry pages one click from `/lexicon` | 8 | 51 |
| entries reachable in **≤ 2 clicks** | 1,040 | **14,462** |
| share of entries | 7.19 % | **100 %** |

The 51 one-click pages are the 3 language hubs, the 40 window pages, and the 8
pages `/lexicon` already linked. The window pages are what puts the other
13,422 entries at distance two; the language hubs are the labelled step between
`/lexicon` and the numbers, and are the target of each entry's breadcrumb.

## 4. What was built

**Complete index: 43 new routes.** `/lexicon/hebrew`, `/lexicon/greek`,
`/lexicon/latin`, and one page per 500-number window:
`/lexicon/hebrew/1` … `/lexicon/hebrew/9001`, `/lexicon/greek/1` …
`/lexicon/greek/20501`, `/lexicon/latin/1`. Nineteen Hebrew windows, twenty
Greek, one Latin (the Latin set is 40 curated headwords, so it has a single
window). The URL is the window's lower bound, so it is predictable and stable.

The windows are derived from the ids the entry pages can actually serve, not
from the numeric range of Strong's: a window with no row is not emitted, and a
window page cannot link a number that 404s. Zero-frequency rows are kept —
**399 entries** (308 Greek, 91 Hebrew) are sitemap URLs with zero occurrences
and were excluded from `/lexicon`'s frequency list; they are exactly the kind of
entry this index exists to reach.

**Real server-rendered links, paginated.** Each window page is at most 500
`<a href>` links rendered on the server from cached data. Plain anchors, not
`<Link>`: a 500-link page would otherwise schedule 500 prefetches. `/lexicon`
itself gained a "Browse every entry" block that links the 3 hubs and all 40
windows, so the whole graph is two hops without JavaScript.

**Breadcrumb + parents on every entry.** `Home / Lexicon / <language> /
<H…–H…> / <word>` is now visible above the entry, and the `BreadcrumbList`
JSON-LD carries the **same five levels** (it carried three before: Home,
Lexicon, word). Both are built from one function, so the structured path cannot
disagree with the visible one. This is additive: the `DefinedTerm` JSON-LD and
the entry rendering are unchanged.

**Related entries, only where the stored data states them.**
`LexiconRelated` adds two blocks to an entry page:

- **Cognates.** The entry's own stored `cognates` array holds *headword
  spellings*, not numbers. A spelling becomes a link only when another row in
  the same table stores that lemma exactly. No root is inferred. Rows whose
  cognate is already a Strong's number are skipped because the entry header has
  always linked those; the block does not duplicate the anchor.
- **Words stored in the same verses.** The first three verses the page already
  lists are re-read from `lexicon_word_verses` and the other numbers in those
  verses are ranked by how many of the three they share (limit 6). The page
  states the sample and its limits. This read is **0.33–0.47 ms** per verse on
  the live database because it uses the `(language, book, chapter, verse)`
  index. `lexicon_collocations()` was measured at **~2.25 s per word** and is
  not used: caching 14,000 slow calls would hide the cost, not remove it.

**Caching.** Both reads use `unstable_cache` with a 24-hour TTL and the tags
`lexicon-browse` / `lexicon-relations`. The cache unit is small on purpose: the
per-language **id list** (one column, ~60 KB), not the rows, and **one window's**
500 link rows. A whole-language row cache would be several megabytes in one
entry and would fall outside what the data cache reliably stores. The sitemap
reads the uncached id function directly.

**Sitemap.** 43 new URLs, no `lastmod`: a window's content changes only when an
import runs and there is no date for that. Hubs are `monthly`, windows
`yearly`, both below the entry priority.

## 5. Build-time impact

Same machine, same tree, cold = `.next` removed, warm = build over the previous
build.

| tree | cold | warm |
| --- | ---: | ---: |
| baseline `8d52113` | 30.95 s | 11.91 s |
| this change | 26.12 s | 10.93 s |

No route was prerendered: all 43 appear in the build output as `ƒ` (dynamic)
and read through the 24-hour data cache. There is **no measurable build cost**;
the differences are run-to-run variance and both runs are inside the range seen
across earlier passes on this repo. Nothing was added to `generateStaticParams`,
so the next build will not carry 14,462 new static pages.

## 6. Page weight

| page | links | HTML | gzip |
| --- | ---: | ---: | ---: |
| `/lexicon/hebrew/1` | 500 | 359,004 B | — |
| `/lexicon/greek/1` | 500 | 355,232 B | **46,298 B** |
| `/lexicon/hebrew/501` | 500 | 357,405 B | — |
| `/lexicon/greek/4001` | 500 | 362,158 B | — |
| `/lexicon/hebrew/9001` (tail) | 49 | 63,933 B | — |
| `/lexicon/greek/20501` (tail) | 1 | 33,867 B | — |
| `/lexicon/latin/1` | 40 | 58,786 B | — |
| `/lexicon/hebrew` (hub) | 19 | 45,860 B | — |
| `/lexicon/greek` (hub) | 20 | 46,161 B | — |
| `/lexicon/latin` (hub) | 1 | 32,965 B | — |
| `/lexicon` | 1,551 + 43 | 1,146,107 B | — |

A full window is ~360 KB of HTML and **46 KB over the wire**; a 14,462-link page
would have been ~10 MB, which is why the index is windowed. `/lexicon` grew
from 1,064,094 B to 1,146,107 B (+82 KB, +7.7 %) for the 43 new links and their
counts — it was already the largest listing page and is not the walkable layer
for the tail.

## 7. A real orphan, and the path that now reaches it

`/lexicon/G100` — **G100 ἁδρότης (hadrotēs), "plumpness"** — had **0 inbound
links** in the before crawl. It is a valid, self-canonical entry page, it was in
the sitemap, and no listing surface linked it.

After:

1. `/lexicon` → "Browse every entry" → **Greek** (`/lexicon/greek`), or directly
   **G1–G500** (`/lexicon/greek/1`);
2. the window page renders `<a href="/lexicon/G100">ἁδρότης</a>` with its
   transliteration, gloss and occurrence count;
3. the entry page's breadcrumb now points back up the same path —
   `Home / Lexicon / Greek / G1–G500 / G100 ἁδρότης`.

`/lexicon/G100` now has one inbound link (its window) and is two clicks from
`/lexicon`. The same is true of all 10,520 previously orphaned entries.

For a contrast with a page that was *not* orphaned: `/lexicon/H7225`
(רֵאשִׁית) had 4 inbound links (chapter pages that name the word) and now has 5
(its window) plus the trail.

## 8. Deliberately left unlinked

- **The 641 Aramaic `?language=aramaic` spellings.** Every Aramaic row is filed
  under the Hebrew `H####` numbering and its canonical URL is the plain
  `/lexicon/H####`; the query spelling is 99.93 % identical text and the
  sitemap withholds it. Linking it from the browse index would create 641
  near-duplicate URLs, the duplicate problem the indexing audit is avoiding.
  Aramaic entries are reached through the Hebrew windows; their trail says
  "Aramaic" and links to `/lexicon/hebrew`, which states that the numbering is
  shared.
- **The malformed `H` row** (`hebrew_words.strongs_number = 'H'`, lemma
  תַּתְּנַי, 0 occurrences). It cannot resolve under a valid number, is not in
  the sitemap, and is excluded from the browse ids. Nothing can crawl to it
  because there is no address to crawl to.
- **Invented relations.** Words with no recorded cognate get no cognate block;
  a cognate spelling that is not another row's stored lemma is not linked; the
  shared-verse block samples three verses and says so. A full-corpus collocation
  figure is not shown because the only implementation of it costs seconds per
  word.
- **`?language=` spelling of Hebrew and Greek entries.** The related-entry
  links and the browse links always use the plain canonical `/lexicon/<id>`.
  The near-duplicate query spelling is left to the entry page's own language
  control, not multiplied across the index.

## 9. Caveat on the after numbers

131 high-frequency Hebrew entries recorded **two** new inbound sources rather
than one (for example `/lexicon/H1`: 131 → 133). All 131 already had at least 5
inbound links, so the zero count is unaffected, and no entry moved from zero to
two. The pattern is consistent with one baseline listing surface having
rendered without its word list during the before crawl; the baseline crawl did
not retain per-surface byte counts for non-lexicon URLs, so the surface cannot
be named. The zero-inbound figure is safe: any entry that had lost its only
inbound surface would have appeared at 2 after, and the smallest after count
among the 131 is 5.

## 10. Reproduce

```sh
# build and serve the tree
rm -rf .next && npm run build && npm run start -- -p 3102

# fetch the sitemap, split locs into entry (/lexicon/[HGL]\d+) and non-entry
# URLs, GET every non-entry URL, and for each extract <a href> (normalise away
# query/fragment, same host only). Count distinct non-entry pages linking
# /lexicon/<id>; entries are the destinations, never fetched.

# reachability: /lexicon's entry links are distance 1; links to entries found
# on the non-entry pages /lexicon links are distance 2.
```

Test coverage added: `tests/seo/lexicon-ranges.test.ts` (range arithmetic,
windowing, URL resolution, Latin, breadcrumb trail — 20 tests) and
`tests/seo/lexicon-related.test.ts` (versification, ranking, self-exclusion — 7
tests); `tests/seo/lexicon-metadata.test.ts` gained the five-level BreadcrumbList
case (22 tests in the file). Full suite: **221 files / 3,196 tests**, all
passing; `npx tsc --noEmit` clean.
