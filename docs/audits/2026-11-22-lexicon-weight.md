# The lexicon index, 1.2 MB → 123 KB, with every link still two clicks away

**Date:** 2026-11-22
**Commit:** `c282c84` on `f0675f5`
**Production deployment:** `dpl_FFRWLqU1EE5wNNUwhWQWCyBx9CbG` (`READY`, target
`production`, commit `c282c842eae03c6fc232c42dacbc0465d19d0160`)
**Surfaces:** `/lexicon`, `/lexicon/hebrew/501`, `/lexicon/greek/1`,
`/lexicon/hebrew`, and the new `/lexicon/frequency/*`
**Cost:** **$0.00.** No request reached `/api/translation/ai`.
**Writes:** **none.** `cached_translations` still reads **31,354 rows**, and the
prose digest recomputes to
`13206ce8bec177757b050948ea418443a5a0637fa9d6c29f64f3d6285fc7c3ae` — the value in
`AGENTS.md` — so no prose or prose-bearing metadata moved. This pass reads the
lexicon tables (`hebrew_words`, `greek_words`, `aramaic_words`) through the same
cached loaders the pages already used.

## Bottom line

Measured against production (`https://www.veritasapp.au`), warm, 5 samples
before and 6–8 after, medians. Raw bytes are the decompressed document; gzip is
`gzip -6` over that document. Element and anchor counts come from parsing the
served HTML; the "before" window count is production's own saved document, and
the two surfaces not sampled before the deploy (`greek/1`, the hub) use the
local production build, whose markup for them is byte-identical because those
pages were never split into stream segments.

| surface | raw bytes | gzip bytes | elements | anchors |
| --- | ---: | ---: | ---: | ---: |
| `/lexicon` | **1,200,107 → 123,373** (−89.7 %) | **161,934 → 15,815** (−90.2 %) | **11,167 → 661** | 1,593 → 106 |
| `/lexicon/hebrew/501` | **358,312 → 291,965** (−18.5 %) | 44,760 → 43,597 (−2.6 %) | 2,675 → 2,675 | 516 → 516 |
| `/lexicon/greek/1` | **356,899 → 290,616** (−18.6 %) | 45,880 → 44,665 (−2.6 %) | 2,681 → 2,681 | 515 → 515 |
| `/lexicon/hebrew` (hub) | 46,355 → 46,355 | 7,247 → 7,243 | 222 → 222 | 32 → 32 |

| surface | TTFB (median) | total (median) | direct entry links |
| --- | ---: | ---: | ---: |
| `/lexicon` | 0.189 → **0.171 s** | 0.349 → **0.207 s** | 1,540 → 48 |
| `/lexicon/hebrew/501` | 0.264 → 0.228 s | 0.303 → 0.290 s | 500 → 500 |
| `/lexicon/greek/1` | 0.195 → 0.211 s | 0.243 → 0.246 s | 500 → 500 |
| `/lexicon/hebrew` | 0.179 → 0.183 s | 0.187 → 0.196 s | 0 → 0 |

`/lexicon` is **10.3 % of its former raw weight** and **9.8 % of its former
transfer weight**, on a page whose entry links all still work with JavaScript
disabled. The hub is byte-identical and moves only within run-to-run variance
(`/lexicon/hebrew` TTFB samples after: 0.154–0.305 s).

**The 11,167-element "before" is a production artefact, not markup.** On Vercel
the old `/lexicon` did not fit the initial flush, so React streamed its lists as
1,022 replace scripts (`$RS`) with 1,025 hidden `<div id="S:…">` and 2,044
`<template id="P:…">` placeholders — 3,072 extra elements and **+100,060 bytes**
over the same tree served in one pass by a local `next start` (1,100,047 B). The
new page fits the shell, and production now matches the local build to within
1.7 % (123,373 vs 121,360 B).

## Reachability: 0 orphans, 2 clicks, 18,837 sitemap URLs

The invariant the previous pass bought is unchanged. This is a full crawl of the
served sitemap against **production after deploy**: 18,837 `<loc>`, split into
14,462 entry URLs and 4,375 non-entry surfaces; every surface `GET`-fetched (0
failures), its HTML parsed for `<a href>`, query/fragment stripped, same-host
only. "Inbound" is one distinct sitemap surface linking the entry.

| | before (`f0675f5`) | after (`c282c84`) |
| --- | ---: | ---: |
| sitemap `<loc>` entries | 18,837 | **18,837** |
| entry URLs | 14,462 | **14,462** |
| entries with **zero** inbound links | 0 | **0** |
| entries at 1 click from `/lexicon` | 1,540 | **48** |
| entries at 2 clicks from `/lexicon` | 12,922 | **14,414** |
| maximum clicks from `/lexicon` | 2 | **2** |
| entries unreached | 0 | **0** |
| inbound links per entry (mean) | 3.52 | **3.42** |
| entries with 1 inbound / 2+ | 10,520 / 3,942 | **10,851 / 3,611** |

Two things moved and both are stated rather than smoothed:

1. **48 entries are now linked directly** from `/lexicon` instead of 1,540. The
   other 14,414 are reached through the 40 window links, exactly as before; the
   maximum is still 2. The local crawl of the same build agrees
   (`maxClicks: 2`, `unreached: 0`, `zeroInbound: 0`).
2. **Mean inbound falls 3.52 → 3.42** because the frequency list stopped being a
   *sitemap* surface. The 1,540 rows still exist and still link their entries —
   on `/lexicon/frequency/<language>`, one click from `/lexicon` — but those
   pages are not advertised in the sitemap (below), and this instrument counts
   only advertised surfaces. The guaranteed inbound source for every entry is
   still its window.

## What changed, and why this shape

**1. The frequency list left `/lexicon`.** 1,540 rows — 500 Hebrew, 500 Greek,
500 Aramaic, 40 Latin — were 843,649 characters of the 1,100,047-byte document.
They now live on `/lexicon/frequency` (a hub of four language cards) →
`/lexicon/frequency/<language>` (page 1, 250 links) → `.../2`. Page 1 is the bare
language path and `/…/1` is a 404, so one page cannot be reached under two
spellings. `/lexicon` keeps the three language hubs, all 40 window links, the 12
most frequent rows of each language, and a link to each full list.

The windows already enumerate every entry, so the index does not need a second
full listing to be crawlable; it now has a head, and the ranking is one click
away. This is the brief's first option taken literally rather than approximated.

**2. One row component, and less of it per row.** `components/lexicon/lexicon-word-list.tsx`
is now the only row markup for the windows, the frequency pages and the index
head, so they cannot drift in language tagging, mobile wrapping or weight. Three
things were cut from each of the 500 rows:

- the repeated `class="font-serif"` and `class="text-muted-foreground"` strings
  became descendant variants on the `<ul>` (`[&_a>span:first-of-type]`,
  `[&_a>span+span]`). The gloss stays an element because it is muted while the
  transliteration between it and the lemma is not; the transliteration has no
  element of its own on purpose;
- the number became one text node (`{`${id} · ${n}×`}`) instead of two expression
  children, which removes a React `<!-- -->` separator per row from the HTML and
  a second array slot from the RSC payload;
- the gloss is one string when it holds no original script, so the common row
  has no fragment to serialise.

Measured on `/lexicon/hebrew/501`: the HTML of the 500 rows went **223 → 166
bytes per row** (−25.6 %), the flight payload of the list **430 → 354 bytes per
row** (−17.6 %), the whole document **358,312 → 291,965** raw. The gzip figure
barely moves (44,760 → 43,597, −2.6 %) because repeated class strings and
repeated element shapes are exactly what a compressor removes. That is the
honest shape of this half of the change: −66 KB raw, −1.2 KB over the wire.

## The RSC payload is why a window cannot get much smaller

The App Router ships the rendered tree twice: once as HTML, once as the flight
payload inside `self.__next_f.push(...)` for client-side navigation and
hydration. On these listing routes the payload is the larger half:

| surface | raw | in `<script>` (flight) | share |
| --- | ---: | ---: | ---: |
| `/lexicon/hebrew/501` before | 358,312 | 230,798 | 64.4 % |
| `/lexicon/hebrew/501` after | 291,965 | 192,569 | **66.1 %** |
| `/lexicon` before (production) | 1,200,107 | 725,516 | 60.5 % |
| `/lexicon` after | 123,373 | 58,230 | **47.5 %** |

So `/lexicon` came down by removing rows; a window did not, because its remaining
bytes are 500 entries of lemma + transliteration + gloss, and the flight copy is
that same text plus element arrays. 66 % of a window is duplication of its own
HTML.

**The least invasive mitigation, measured but not shipped.** Making the list a
client component that receives the five fields as tuples — `[id, lemma,
transliteration, gloss, frequency]`; `href`, `lang` and `dir` are derivable —
replaces 176,985 bytes of flight with a ~35,350-byte prop array (~39,400 bytes
once escaped inside the flight string). That is **−137,600 bytes on a window,
291 KB → ~154 KB (−47 %)**, and the SSR HTML would be byte-identical, so the
crawl invariant is unaffected. I did not ship it because the price is exactly
what the previous pass was buying: 500 rows hydrated on every device, a client
chunk on a page that today has nothing to hydrate, and a render path that no
longer works if the bundle fails. If window bytes ever outweigh first-input
latency, that is the change to make, and the number above is what it buys. The
same trade is why the gzip saving is small — a compressed duplicate of 100 KB of
text is cheap; it is the uncompressed parse/memory cost that the payload
imposes.

There is no supported way to suppress the flight payload for a server-rendered
subtree. `dangerouslySetInnerHTML` would not help: the string is still escaped
into the flight payload (≈1.35× the HTML), so it trades a maintenance hazard for
a rounding error.

## Deliberately left heavy

- **The 40 window pages, ~292 KB raw / 44 KB gzip for 500 links.** They carry
  every entry, in Strong's order, with its lemma, transliteration, gloss and
  count — 500 real anchors a crawler can spend one fetch on. Cutting further
  means either client rendering (above), fewer rows per page (which changes the
  window count and the 18,837-URL surface this pass was told to hold), or
  dropping the gloss (which is the page's reason to exist).
- **The frequency pages themselves, 56–171 KB raw / 10–31 KB gzip each.** They
  are the moved list, at 250 links a page: `/lexicon/frequency/hebrew` 164,140 B
  / 30,817 B, `.../hebrew/2` 165,536 / 30,385, `.../aramaic` 171,456 / 28,282,
  `.../latin` 56,111 / 10,396, the hub 37,119 / 6,892.
- **The new pages are not in the sitemap.** Every URL they list is already
  advertised as an entry, the windows already guarantee coverage, and the
  advertised surface is held at 18,837. They are linked from `/lexicon` and
  indexed on their own merits (`index, follow`, self-canonical).

## Not regressed

- **Language tagging (f0675f5).** Instrument B — maximal original-script runs in
  visible text nodes, each asked whether the nearest `[lang]` names that script —
  on production after deploy: `/lexicon` 93/93 marked, `/lexicon/hebrew/501`
  506/506, `/lexicon/greek/1` 511/511, `/lexicon/frequency/hebrew` 253/253,
  `/lexicon/frequency` 0 runs. **0 unmarked.** The lemma keeps `lang` and
  `dir` (`rtl` for Hebrew/Aramaic, `ltr` for Greek/Latin); glosses containing
  original script keep their nested `<span lang>` (H595, H785, H895, H896 on the
  Hebrew window still carry `he` inside the gloss).
- **Mobile wrapping (f0675f5).** `sm:[&>li]:truncate` is unchanged in the shared
  list. At 375×667 on production: `/lexicon` 95 rows, `/lexicon/hebrew/501` 507,
  `/lexicon/frequency/hebrew` 257 — **0 rows with `scrollWidth > clientWidth`**
  and `documentElement.scrollWidth === clientWidth === 375` on all three.
- **The range pages themselves.** Desks are byte-identical in rendered text and
  layout: `document.body.innerText` SHA-256 matches the pre-change production
  page (`a43bda73…`), page height 8,435 px before and after, and the computed
  `font-family`/`color` of the lemma and gloss spans are equal for the sampled
  rows (lemma `Cormorant` on the primary colour, gloss `Geist` on
  `--muted-foreground`).
- **Canonical, breadcrumbs, sitemap.** `/lexicon`, `/lexicon/hebrew/501` and
  every frequency page declare a self-canonical; the visible trail is
  `Home / Lexicon / …`; the sitemap still serves 18,837 `<loc>` (14,462 entries,
  0 frequency pages). No JSON-LD existed on these listing surfaces and none was
  added; entry-page `DefinedTerm`/`BreadcrumbList` JSON-LD was not touched.

## Tests and checks

- `npx tsc --noEmit` — clean.
- `npx vitest run` — **236 files / 3,442 tests passed** (baseline 235 / 3,433;
  the addition is `tests/seo/lexicon-frequency.test.ts`, 9 tests). It pins: the
  page arithmetic; that **every entry appears on exactly one page** for 1, 40,
  249, 250, 251, 499 and 500 rows; that page 1 has one URL and no numeric
  duplicate; that the index head is shorter than a page and a window; that
  `isFrequencyLanguage` refuses `toString` and `../hebrew`; and hub ordering.
- Build: `rm -rf .next && npm run build` succeeded; all lexicon routes remain
  `ƒ` (dynamic, read through the 24-hour / 10-minute data cache). No change to
  `generateStaticParams`.
- `cached_translations`: 31,354 rows, prose digest `13206ce8…` (recomputed
  read-only over all rows).

## Reproduce

```sh
# build and serve the tree
rm -rf .next && npm run build && npm run start -- -p 3103

# weight: raw, gzip, elements, anchors per surface
curl -sS --compressed https://www.veritasapp.au/lexicon -o /tmp/lexicon.html
python3 -c "import gzip,sys;b=open('/tmp/lexicon.html','rb').read();print(len(b),len(gzip.compress(b,6)))"

# reachability: fetch the sitemap, split /lexicon/[HGL]\d+ (entries) from the
# rest (surfaces), GET every surface, count distinct surfaces linking each
# entry, and BFS from /lexicon over the pages it links
```

The crawl used for the table above is the same instrument as
`docs/audits/2026-11-21-lexicon-crawl-depth.md`, against production; its output
is also reproduced against `next start -p 3103` with identical counts (0
zero-inbound, 2 clicks, 0 unreached, 49,463 inbound links).

## Files changed

`lib/seo/lexicon-index.ts` (pagination, paths, resolution, titles);
`app/lexicon/page.tsx` and `app/lexicon/lexicon-index.tsx` (the index page now
renders a head); `app/lexicon/frequency/page.tsx`,
`app/lexicon/frequency/[language]/page.tsx`,
`app/lexicon/frequency/[language]/[page]/page.tsx` (new);
`components/lexicon/lexicon-word-list.tsx` and
`components/lexicon/lexicon-frequency.tsx` (new);
`components/lexicon/lexicon-range-page.tsx` (uses the shared list);
`tests/seo/lexicon-frequency.test.ts` (new).

Untouched, as required: `lib/verification/**`, `app/api/**`, `lib/auth*`,
`lib/script-language.ts`, `components/original-language.tsx`,
`components/word-meaning-*`, `lib/seo/sitemap-sources.ts`, `next.config.*`,
`locales/**`, the database.
