# Chapter passage pages: 1,189 indexable addresses, and the lexicon join

Date: 2026-11-21. Base: `1a3179d`. Scope: `/read/[book]/[chapter]`, the chapter
inventory in the sitemap, and verse links on `/lexicon/[strongs]`.

The indexing audit (`2026-11-21-indexing.md`) found the ceiling was structural:
`/word/read` is one URL, and every `?book=…&chapter=…` variant canonicalises to
it. The richest content on the site had no address a crawler could index, and
`/lexicon/H7225` linked to none of the verses where the word occurs. This change
adds the address and the join; it does not touch `/word/read`.

## What is live

| Measure | Before | After |
| --- | --- | --- |
| Chapter passage routes | 0 | **1,189** (66-book canon) |
| Sitemap `<loc>` entries | 17,604 | **18,793** |
| Chapter URLs in sitemap | 0 | **1,189** |
| Duplicate sitemap URLs | 0 | **0** |
| `lastmod` on chapter URLs | — | **none** (no real date exists) |

The sitemap total is the live XML from the production build, not an estimate:
18,793 unique `<loc>` entries, 1,189 of them under `/read/`. The two `lastmod`
values that remain are the blog posts with real publication dates.

Every chapter URL returned **200** in a full sweep of the 1,189 sitemap
entries, with no page showing the corpus-read failure state and no page
containing a duplicate verse anchor. The path is `/read/genesis/1`,
`/read/1-samuel/2`, `/read/song-of-songs/1`; lowercase, hyphenated, derived from
`BIBLE_BOOKS`.

## Build-time impact

The route is `ƒ` (dynamic): the root layout reads the UI-language cookie, so
there is no static chapter HTML to prerender. The chapter data is cached for 24
hours with `unstable_cache`, so the first request to a chapter pays for two or
three reads and the rest reuse them. There is no `generateStaticParams` and no
per-chapter build step.

Measured on this machine with a clean `.next`, using a `git worktree` of
`1a3179d` for the before-tree and the same `node_modules`:

| Build | Wall time |
| --- | --- |
| Baseline `1a3179d`, cold | 25.04 s |
| This change, cold | 31.62 s |
| Baseline `1a3179d`, warm | 26.51 s |
| This change, warm | 27.14 s |

Cold delta **+6.58 s**; warm delta **+0.63 s**. The difference is one extra
dynamic route's module graph, not 1,189 prerenders. The sitemap generation adds
1,189 in-memory entries to an already-built XML pass.

## Versification

The page does not renumber anything itself. `getChapterUnits` already maps the
stored Hebrew/MT and Greek coordinates to English display numbers; the page
reads the English number from each unit's own `reference`
(`lib/bible/passage-verses.ts`). It throws rather than shift a verse when the
units are not the contiguous English sequence the edition expects. The ESV's
critical-text omissions are removed by number, not by array index.

Runtime evidence from the built server:

| Chapter | Rendered anchors | Evidence the displayed verse owns its label |
| --- | --- | --- |
| Psalms 30 | 1–12 | v10 shows “Hear, O LORD, and be gracious to me…” and its first stored token is שְׁמַע — the MT 30:11 content, under English 30:10. |
| Job 41 | 1–34 | v1 shows “Can you draw out Leviathan…” with tokens תִּמְשֹׁךְ לִוְיָתָן — MT 40:25 under English 41:1. |
| Malachi 3 | 1–18 | English chapter 3 ends at 18; no MT 3:19–24 content is printed here. |
| Malachi 4 | 1–6 | v1 shows “For behold, the day is coming…” with tokens כִּי הִנֵּה הַיּוֹם — MT 3:19 under English 4:1. |
| 2 Corinthians 13 | 1–14 | v14 is the grace benediction; the Greek split at 13:12–13 is annotated (see below). |
| 3 John 1 | 1–15 | v14 carries the combined-source note for stored 14+15; v15 has no stored source text and says so. |
| Matthew 17 | 1–27, **no v21** | The ESV omission is skipped by number; v22 follows v20 without renumbering. |

The sweep over all 1,189 routes is the stronger check: `passageVerses` would
have thrown on a gap, a duplicate, a unit from another chapter, or a count that
differs from the edition's measured table, and the page would have shown the
corpus-read failure instead of a chapter. None did.

### The one cache shape that needed disclosure

`2 Corinthians 13:12` and `13:13` both read stored Greek 13:12, and
`cached_translations` holds the **same** unsplit English row under both
references. Printing both would repeat “Greet one another… All the saints greet
you” under two verse numbers. The page shows the row once at v12 and, at v13,
states that the cached row is identical to v12's because the source prints the
pair as one verse; nothing was generated to split it
(`lib/bible/passage-aiv.ts`). This is the only adjacent-identity pair in the
31,354-row cache that also shares a stored source verse.

## Zero model spend

The read path is `lib/services/aiv-cache.ts`: a `select` from
`cached_translations`, folded to one rendering per verse (source-language rank,
quarantine and placeholder rejection, deterministic length tie-break). It
imports no translation route, no provider SDK and no regeneration header, and
`tests/services/chapter-passage-zero-spend.test.ts` scans the route's files for
all of those plus any PostgREST write verb. A missing or withheld row renders a
stated empty state; it never falls back to generation.

The table was not written. Measured with the same definition as
`scripts/lib/cached-prose-digest.ts`:

| | Rows | Prose digest |
| --- | --- | --- |
| Current | **31,354** | `300b663eca315de2a1f4b5fb432264486b9592a268cd86f1b78b4b7cda428dad` |

`300b663e…` is the **After** value recorded in
`docs/audits/2026-11-19-wrong-form-citations.md` for the twelve corrected rows.
`0d2b9a50…`, often quoted as the baseline, is that audit's **Before** value; it
is not the current table. No row moved during this task.

One cache gap is visible and stated rather than filled: `Romans 16:26` and
`16:27` have no cached English row. `/read/romans/16` renders their stored
source and the sentence “No cached AIV rendering is stored for this verse”; it
does not generate. This is the only chapter with a missing AIV verse in the
sweep.

## Lexicon ↔ chapter linking

The server-rendered block on `/lexicon/[strongs]` reads the same
`lexicon_corpus_tokens` census as `/lexicon/analysis`, converts stored
coordinates to English with `hebrewToEnglishVerse` / `greekToEnglishVerse`, and
links each verse to `/read/<book>/<chapter>#v<english>`. It pages the whole word
in 1,000-row batches (safety cap 24,000), dedupes to distinct verses, sorts
canonically, and shows at most 60 links. The count of what is not shown is
stated.

Real output from `/lexicon/H7225` (the word the indexing audit used):

- 49 linked verses, all 49 listed.
- First links: `/read/genesis/1#v1`, `/read/genesis/10#v10`,
  `/read/genesis/49#v3`, `/read/exodus/23#v19`.

High-frequency controls:

| Entry | Rendered links | Stated remainder |
| --- | --- | --- |
| H853 | 60 of 6,782 verses | 10,891 more token occurrences |
| G3588 | 60 of 7,075 verses | 20,560 more token occurrences |

Chapter pages link the other way: up to 24 key numbers from the same
`VerseUnit` tokens, with the token count and verse count, to
`/lexicon/<number>` (adding `?language=aramaic` when the token is Aramaic).
Genesis 1 produces 24 links beginning `H430`, `H1961`, `H853`.

## What the HTML contains without JavaScript

The chapter shell and every verse are server components; the interactive layer
only adds the meaning card. A `curl` of `/read/genesis/1` contains, before any
script runs:

```html
<article id="v1" class="scroll-mt-24 …">
  <a href="#v1" aria-label="Verse 1" …>1</a>
  <p lang="en" …>In the beginning God created the heavens and the earth.</p>
  <div dir="rtl" role="group" data-interlinear-tokens="true"
       aria-label="Source text for Genesis 1:1. …">
    <button type="button" data-reader-token="true"
            data-word-meaning-anchor="Genesis 1:1:1" tabindex="0"
            dir="rtl" lang="he">בְּ/רֵאשִׁ֖ית</button>
    …
  </div>
</article>
```

The same HTML carries `<title>`, a self-referencing canonical, the meta
description, OpenGraph tags, and JSON-LD for a schema.org `Chapter` (with
`isPartOf: Book`) plus `BreadcrumbList`. `Chapter` was chosen over `Article`
because the page is a division of a book, not a news item, and the breadcrumb
is the minimum the brief requires.

## Deliberately not done

- **`/word/read` canonical is unchanged.** It still serves and still
  canonicalises to itself. Pointing it at `/read/...` would move traffic and
  should be a separate decision; this change is additive.
- **No synonym redirects.** `/read/song-of-solomon/1` resolves and serves, with
  a canonical of `/read/song-of-songs/1`; a 301 table was not added to keep this
  change from becoming a routing project. The sitemap only advertises canonical
  slugs.
- **No chapter `lastmod`.** There is no per-chapter date in the corpus that
  means “this chapter changed”; the sitemap omits it rather than stamping the
  build time.
- **No full-page ISR.** The root layout reads cookies, so every route is
  dynamic. Caching is at the data layer (`unstable_cache`, 24 h, tag
  `chapter-passage`), which is the part that would otherwise be a DB storm.
- **No Latin hover change.** `lib/services/latin-lexicon.ts` and the reader's
  `LatinVerseLive` are untouched; the chapter page reuses the reader's own
  `SourceLanguageLine` and `WordMeaningPopover`, so Hebrew/Greek hover is the
  same engine, and the Latin card still ports through the unchanged path.
- **No Latin-entry verse block.** The 40 curated Latin entries are not in
  `lexicon_corpus_tokens`; their occurrence list remains the existing client
  read. Adding a server block there would need a different census and is a
  separate piece of work, not a silent omission from this one.
- **No writes to `cached_translations`.** The Romans 16 gap and the 2
  Corinthians duplicate are reported, not repaired here.
