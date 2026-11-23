# Library breadth, 2026-11-23: adding works with verified provenance

Date: 2026-11-23. Project `quxkresmbyfgfzaemadj` (`veritas`), production
`https://www.veritasapp.au`. HEAD before the pass: `e804d4e` ("Make the
library's search metadata nest and fit"). Baseline: `npx tsc --noEmit` clean,
`npx vitest run` **247 files / 3,727 tests**, sitemap **25,269** `<loc>`.

No LLM, translation, embedding or verifier-model call was made. No migration
was applied. `POSTGRES_URL` was not retried; every database statement below ran
through the Supabase MCP `execute_sql` against `quxkresmbyfgfzaemadj`.

Each phase below is one work: source URL, the edition and translator the source
prints, the measured printed structure, the gate results, the import lifecycle,
the SQL verification, the sitemap delta and the reader probes.

---

# Phase 1 — Calvin, *Commentary on Genesis* (John King, 1847)

## 1.1 Why this work

The library held Calvin's *Institutes* and his *Commentary on Romans*, but not
his most-read Old Testament commentary. The Calvin Translation Society edition
is public domain, printed in two volumes, and CCEL publishes each volume as a
separate plain-text download, so the pipeline already proven for the
*Institutes* (two disjoint sources, one catalog work) applies unchanged.

## 1.2 Source

| Candidate | Result |
| --- | --- |
| `https://www.ccel.org/ccel/c/calvin/calcom01/cache/calcom01.txt` | **HTTP 200**, 1,524,783 bytes. Used. |
| `https://www.ccel.org/ccel/c/calvin/calcom02/cache/calcom02.txt` | **HTTP 200**, 1,353,306 bytes. Used. |
| `https://www.ccel.org/ccel/calvin/calcom01/calcom01` (work-info page) | Lists the "Unicode Text (utf-8)" download used above. |

Provenance, read from the downloads' own title pages:

```
COMMENTARIES / ON / THE FIRST BOOK OF MOSES / CALLED / GENESIS
BY JOHN CALVIN
TRANSLATED FROM THE ORIGINAL LATIN, AND COMPARED WITH THE FRENCH EDITION,
BY THE REV. JOHN KING, M.A.,
OF QUEEN'S COLLEGE, CAMBRIDGE, INCUMBENT OF CHRIST'S CHURCH, HULL
VOLUME FIRST        (Volume II prints VOLUME SECOND)
```

The translation is the Calvin Translation Society's (Edinburgh, 1847). The CCEL
header states `Print Basis: Baker, 1996`, a photographic reprint of that
translation; the translation itself is public domain (King died in 1872). The
catalog names the translator `Rev. John King, M.A.` on every row and the edition
per volume (`CCEL: ccel.org/ccel/calvin/calcom01`, `…/calcom02`), because the
download's own `(Translator)` field is empty.

## 1.3 Measured structure (recorded before code was written)

| Level | Printed form | Volume I | Volume II |
| --- | --- | ---: | ---: |
| Title page | `COMMENTARIES` … `GENESIS`, `BY JOHN CALVIN`, translator block, `VOLUME FIRST/SECOND` | 1 | 1 |
| Translator's preface | `Translator's Preface` | 1 | — |
| Chapter | `Chapter 1`, `CHAPTER 2.` … `CHAPTER 23.` / `CHAPTER 24.` … `CHAPTER 50.` | 23 | 27 |
| Apparatus | `Indexes` | 1 | 1 |

The chapter labels are not uniform in the source: Volume I prints its first as
`Chapter 1` (no period), Volume II prints chapter 33 as `chapter 33.` (lower
case) and chapter 35 as `CHAPTER 35` (no period). The extractor's pattern is
case-insensitive with an optional period (`/^CHAPTER (\d+)\.?$/i`), and it reads
the ordinal back and asserts it is consecutive. Chapter numbers continue across
the volume seam (1–23, 24–50); they do not restart.

Only the two volumes' own printings were used. No heading, number or boundary
was invented: the split into two sources is the split the edition prints.

## 1.4 Gates

`calvinGenesisVolume(spec)` (`scripts/lib/ccel/sections.ts`) refuses a download
unless all of the following hold:

- exactly one `Indexes` line exists; the slice ends on the line before it;
- the title page reads `COMMENTARIES` within the first six lines, `GENESIS`
  within eight lines of it, `BY JOHN CALVIN`, the translator line
  `BY THE REV. JOHN KING, M.A.,`, and the spec's own `VOLUME FIRST`/`SECOND`;
- the volume prints exactly its measured chapter count (23 / 27) and the
  ordinals are consecutive from its spec's start (1 / 24);
- every non-blank line before `Indexes` (CCEL rule lines excepted) belongs to
  exactly one row, and no line is claimed twice — the tiling gate;
- the last row ends on the line before `Indexes`.

Volume I's title page, translator's preface and the download's imprint become
the work's single chapter-0 row. Volume II prints no second preface and no
second book heading, so its front matter is claimed by chapter 24's row rather
than an invented second opening (the coordinate `1/0` already exists).

## 1.5 Character reconciliation

Measured on the normalized download (CCEL wrapper stripped), over the lines
before `Indexes`:

| Quantity | Volume I | Volume II |
| --- | ---: | ---: |
| Non-whitespace characters in the source region | 1,080,354 | 984,308 |
| CCEL rule lines (`___…` / `---…`) in the region | 101 lines / 6,666 chars | 109 lines / 7,194 chars |
| Region minus rule characters | **1,073,688** | **977,114** |
| Stored across the rows (`heading + blank + body`) | **1,073,688** | **977,114** |
| Difference | **0** | **0** |

Every dropped character is a CCEL rule line, which every sectioned extractor
removes as page furniture. No prose character is missing. Total stored:
1,073,688 + 977,114 = **2,050,802**.

Appendix guard trips: **0** in both volumes.

## 1.6 Import lifecycle

1. `--dry-run --no-resume` → `would upsert 51 row(s) from 2 segment(s)`.
2. SQL before import: 0 rows for `John Calvin / Commentary on Genesis`.
3. Import **without** `--prune` → `upserted 51 row(s) from 2 segment(s)`.
4. SQL verification below. Nothing was pruned because nothing pre-existed.

## 1.7 SQL verification (read-only)

| Check | Result |
| --- | --- |
| Rows | **51** |
| Distinct `(book, chapter, section)` | **51** |
| Null `import_key` | **0** |
| `chunk:` locators | **0** |
| Book openings | **1** |
| Printed chapters | **50** (min 0, max 50) |
| Distinct source editions | **2** |
| Rows with `translator = 'Rev. John King, M.A.'` | **51** |
| Non-whitespace characters | **2,050,802** |

## 1.8 Reader and sitemap

Dev server (`next dev -p 3911`), 2026-11-23:

| Path | Status | Bytes |
| --- | ---: | ---: |
| `/scholar/historical-texts/john-calvin/commentary-on-genesis` | 200 | 152,614 |
| `…/1/0` (title page, preface) | 200 | 297,718 |
| `…/1/1` | 200 | 319,075 |
| `…/1/33` (the lower-case label) | 200 | 188,168 |
| `…/1/50` | 200 | 221,538 |
| `/scholar/historical-texts/john-calvin` | 200 | 52,459 |

Titles: `Commentary on Genesis — John Calvin | Veritas`; chapter 1
`Chapter 1 — Commentary on Genesis, Book I — John Calvin | Veritas`. The
chapter 33 page keeps the source's printed label as its `<h1>` (`chapter 33.`)
while the document title reads `Chapter 33`, and the opening page's `<h1>` is
the printed title `COMMENTARIES ON THE FIRST BOOK OF MOSES CALLED GENESIS`.

Sitemap generated locally through `app/sitemap.ts`:

| Measure | Before phase | After |
| --- | ---: | ---: |
| `<loc>` entries | 25,269 | **25,321** |
| Unique | 25,269 | **25,321** |
| Duplicates | 0 | **0** |
| Genesis URLs | 0 | **52** (work page + 51 units) |

The rise is exactly +52: 51 new unit paths and 1 new work page. The author page
already existed for Calvin. Composition measured from the sitemap itself:
14,407 lexicon surfaces (14,362 entries + 5 hubs + 40 browse windows) + 4,335
other static/listing surfaces + 61 author/work pages (20 authors + 41 works) +
6,518 historical unit paths = **25,321**.

## 1.9 Tests

`tests/historical/sections.test.ts` gained 6 tests: the 24/27-row split and the
50-chapter assembly (51 distinct coordinates), the one opening row with title
page/preface/imprint, Volume II's front matter claimed by chapter 24, the
mixed-case and unpunctuated labels read as their ordinals, character-for-
character tiling against the source region, and five fail-closed mutations
(missing `GENESIS` line, missing volume word, missing chapter, broken sequence,
renamed end marker).

`tests/historical/source-scope.test.ts` and `source-identity.test.ts` were
updated for the new work: the enabled-title table gains
`Commentary on Genesis / Commentary on Genesis / John Calvin`, and the verified
CCEL download list gains `calcom01` and `calcom02`.

| Check | Result |
| --- | --- |
| `npx tsc --noEmit` | clean |
| `npx vitest run tests/historical` | **15 files / 349 tests** green |
