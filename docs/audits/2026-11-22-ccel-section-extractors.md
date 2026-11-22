# CCEL section extractors: the four volume-only works

**Date:** 2026-11-22
**Scope:** `scripts/lib/ccel/{sections,parse,importer,catalog,keys,types}.ts`,
`tests/historical/sections.test.ts`, the public reader under
`app/scholar/historical-texts/`, and the `historical_texts` rows for the four
works. No change to `cached_translations`, `lib/verification/**`, `app/read/**`,
`app/lexicon/**`, `app/education/**`, `lib/seo/**` sitemap logic or `lib/auth*`.

## Why a URL was never the fix

Each work's recorded blocker was a **scope** finding, not a dead link: the only
edition the host publishes is a volume that contains other works too. The
ordinary importer refuses such a download by its own declared title
(`source_scope_mismatch`), correctly, because storing the volume under one
work's name would attribute the neighbouring work's text to it. Re-pointing the
URL could not remove that condition.

| Work | Blocker as recorded | What the source actually is | Outcome |
|---|---|---|---|
| On the Trinity (Augustine) | No standalone edition on Gutenberg/CCEL; text only inside NPNF1-03 | `https://www.ccel.org/ccel/s/schaff/npnf103/cache/npnf103.txt`, 3,357,503 bytes. The work's title block, all 15 `Book I.`…`Book XV.` headings and 222 `Chapter N.--` headings are present; `The Enchiridion,` follows as a hard end boundary. | **Enabled**, 237 rows (15 arguments + 222 chapters) |
| Homilies on John (Chrysostom) | Only NPNF1-14, which also contains Homilies on Hebrews | `https://www.ccel.org/ccel/s/schaff/npnf114/cache/npnf114.txt`, 3,943,878 bytes. `homilies of St. John Chrysostom,` is followed by `Homily I.`…`Homily LXXXVIII.`; the second work heading begins `the homilies of St. john Chrysostom`. | **Enabled**, 88 rows |
| Proslogion (Anselm) | Only CCEL's four-work `basic_works` collection | `https://www.ccel.org/ccel/a/anselm/basic_works/cache/basic_works.txt`, 590,630 bytes. `ANSELM'S PROSLOGIUM` … `PREFACE.` … 26 `CHAPTER I.`…`CHAPTER XXVI.` … `ANSELM'S MONOLOGIUM`. | **Enabled**, 27 rows (preface + 26 chapters) |
| Sinners in the Hands of an Angry God (Edwards) | Only CCEL's multi-sermon Select Sermons; the Gutenberg hit is a collection | `https://www.ccel.org/ccel/e/edwards/sermons/cache/sermons.txt`, 1,184,668 bytes. The sermon's body heading is followed by `Enfield, Connecticut` / `July 8, 1741`; its own `Application` heading splits the text; `A Divine and Supernatural Light,` is the next sermon. | **Enabled**, 2 rows (sermon + application) |

All four texts are **complete** in the source volumes; none is a partial
digitisation. The CCEL volume pages themselves remain disabled catalog sources,
and the catalog still records their `disabledReason`, so an unextracted replay
of the raw volume is still refused.

## The extractor

`scripts/lib/ccel/sections.ts` holds four named, network-free extractors. They
operate on the text after `stripCcelTextWrapper` and `normalizeWhitespace`, and
the input is never mutated. The rules are deliberately narrow:

- **Anchors are the volume's own headings**, not guesses. A missing anchor
  throws `section_extraction_failed`; it never returns a partial success.
- **The slice ends at the next work's heading**, so NPNF1-14's Hebrews homilies,
  NPNF1-03's Enchiridion and Anselm's Monologium can never be stored under the
  selected work.
- **Counts are checked**: 15 books for the Trinity, 88 homilies for John, 26
  chapters for the Proslogion. A changed source fails the import instead of
  silently shortening the work.
- **Duplicate or empty sections are rejected** by `extractSections`.
- **Identity and scope run on the slice's own heading**, through the existing
  `assertIdentityEvidence`/`assertScopeEvidence` gates; the volume `Title:` is
  never the claim. This is why the four slice headings are also pinned in
  `tests/historical/source-scope.test.ts`.
- **Character provenance is preserved**: `charStart`/`charEnd` are offsets into
  the normalized (header-stripped) volume, stored with the section locator.

Each section row carries `book_number`, `chapter_number`, `section_number`, the
source's heading at the top of `full_text`, a `book:NN chapter:NNN section:NN`
locator, the volume URL, the edition, the translator where the volume names one,
and a content hash. The import key is
`(author, work title, edition, section locator)`, so a re-import updates in
place.

Translators recorded from the volume front matter:

- On the Trinity — Rev. Arthur West Haddan, B.D. (revised by Rev. Prof.
  W. G. T. Shedd).
- Homilies on John — Rev. G. T. Stupart, M.A. (carried through the press by
  Rev. J. G. Hickley, B.D.).
- Proslogion — Sidney Norton Deane, B.A.
- Sinners — `not stated in source` (Edwards wrote in English; the source names
  no translator).

## Import result

`npm run import:ccel -- --only-work … --no-resume` (one polite fetch per work,
default delay, CCEL user agent) wrote:

| Work | Rows | Characters stored | Locator range |
|---|---:|---:|---|
| On the Trinity | 237 | 1,027,665 | `book:01 chapter:000` … `book:15 chapter:028` |
| Homilies on John | 88 | 1,734,168 | `book:01 chapter:001` … `book:01 chapter:088` |
| Proslogion | 27 | 52,874 | `book:01 chapter:000` … `book:01 chapter:026` |
| Sinners in the Hands of an Angry God | 2 | 38,447 | `book:01 chapter:001` … `book:01 chapter:002` |

`historical_texts` went from **1,457** to **1,811** raw rows. The increase is 354
section rows; the table also holds **99 rows written before the provenance
migration** (NULL `import_key`) that duplicate six older imports. The reader
filters on `import_key is not null`, so it counts **1,712** provenance rows, not
the raw 1,811. A second upsert of all four works changed no counts, which is the
idempotency proof for this key. Live checks after the import: 354 rows, 354
distinct `import_key` values, 0 NULL keys, 0 NULL book/chapter/section numbers,
and the expected max book/chapter per work.

Test coverage: `tests/historical/sections.test.ts` (10 tests) locks the anchors,
counts, end boundaries, fail-closed errors and the section row shape.
`tests/historical/source-scope.test.ts` and
`tests/historical/source-identity.test.ts` now include the four slice headings
and the four enabled volume URLs. Full suite after the change: **238 files /
3,463 tests passing**.

## Public surface

New reader, built only under `app/scholar/**`:

- `/scholar` — scholar hub.
- `/scholar/historical-texts` — all works grouped by era.
- `/scholar/historical-texts/<author>/<work>` — the work's index, listing every
  section with its excerpt, and the edition/translator/source URL.
- `/scholar/historical-texts/<author>/<work>/<book>/<chapter>` — the section
  page, rendering the source text with previous/next navigation and the CCEL
  link.

The reader pages through PostgREST explicitly: the project's max-rows setting is
1,000, so a single `.limit(2000)` silently truncated the largest work (Summa
Theologica, 819 parts) to 107 in the library header and would have hidden every
row after the first 1,000. It also filters `import_key is not null`, so the 99
legacy duplicate rows cannot double a work's section count or point two index
links at one URL. The library header now reads **17 works, 1,712 sections** and
Summa Theologica lists **819** parts.

Verified on the running dev server (HTTP 200 for every URL below):

| Work index | Section examples |
|---|---|
| `/scholar/historical-texts/augustine-of-hippo/on-the-trinity` (237 sections) | `/1/0` (Book 1 — Argument), `/1/1` (Chapter 1), `/1/2` (Chapter 2, reached by Next) |
| `/scholar/historical-texts/john-chrysostom/homilies-on-john` (88 sections) | `/1/1` (Homily I), `/1/88` (Homily LXXXVIII) |
| `/scholar/historical-texts/anselm-of-canterbury/proslogion` (27 sections) | `/1/0` (Preface), `/1/26` (Chapter XXVI) |
| `/scholar/historical-texts/jonathan-edwards/sinners-in-the-hands-of-an-angry-god` (2 sections) | `/1/1` (Sermon), `/1/2` (Application) |

Each section page was checked for the source's actual words (for example, the
Trinity's "In which the unity and equality of the supreme Trinity is
established", Chrysostom's "They that are spectators of the heathen games", the
Proslogion's "In this brief work the author aims at proving", and Edwards'
"Their foot shall slide in due time"). The legacy chunked works render through
the same reader: e.g. `/scholar/historical-texts/augustine-of-hippo/confessions`
lists 32 parts and `/…/confessions/1/0` renders Part 1. The Summa's book-level
rows are reached at `/…/summa-theologica/1/0` (819 parts); `/1/1` is correctly
404 because the extracted key is `(book 1, chapter 0)`.

## Deliberately not changed

- No sitemap entry was added; the reader is reachable by navigation but the
  sitemap logic in `lib/seo/**` was out of scope for this pass.
- No `cached_translations` write; the prose digest is unchanged.
- No migration was added. `historical_texts` already has the
  `(author, work_title, book_number, chapter_number, section_number)` unique key
  and a nullable `excerpt`; section headings live at the top of `full_text`
  rather than in a new column.
- The CCEL volume work-info pages and the raw whole-volume downloads remain
  disabled in the catalog with their original reasons.

## Residual caveats

- The source heading is stored at the top of `full_text`. In the reader, an
  NPNF-style `Chapter N.--<summary>` heading is split so the `<h1>` is
  `Chapter N` and the summary opens the body; no source words are dropped.
- Section bodies are the source's hard-wrapped plain text. The reader joins
  single newlines into flowing paragraphs and splits on blank lines; it does not
  re-flow the underlying stored text, which stays byte-faithful to the source.
- `charStart`/`charEnd` are offsets into the normalized, header-stripped volume,
  not into the stored `full_text` (which is the section body plus its heading).
  They are provenance for the extraction, not a public byte range.
- The Edwards `translator` sentinel is literal: the source names no translator
  because the sermon is an original English work.
- `selector`-style browser automation was not used; verification was HTTP against
  the running page plus direct SQL checks, so it proves rendering and data, not
  visual layout in a real browser viewport.
