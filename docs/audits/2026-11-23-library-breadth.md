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

---

# Phase 2 — Calvin, *Commentary on the Gospel According to John* (William Pringle, 1847)

## 2.1 Why this work

Calvin's Johannine commentary is the companion to the Genesis phase and the
largest Calvin Translation Society commentary left unimported. It is printed in
two volumes and CCEL publishes each as its own plain-text download, so the
`combineSources` path used for the *Institutes* and for Genesis applies again.
The library already held Calvin's *Romans* and *Genesis*; this fills the
Gospel gap.

## 2.2 Source

| Candidate | Result |
| --- | --- |
| `https://www.ccel.org/ccel/c/calvin/calcom34/cache/calcom34.txt` | **HTTP 200**, 1,206,378 bytes. Used (Volume I). |
| `https://www.ccel.org/ccel/c/calvin/calcom35/cache/calcom35.txt` | **HTTP 200**, 805,767 bytes. Used (Volume II). |
| `https://www.ccel.org/ccel/c/calvin/calcom34` / `calcom35` (work-info pages) | List the "Unicode Text (utf-8)" downloads used above. |

Provenance, read from the downloads' own title pages:

```
COMMENTARY / ON THE / GOSPEL ACCORDING TO JOHN / BY JOHN CALVIN
A NEW TRANSLATION, FROM THE ORIGINAL LATIN,
BY THE REV. WILLIAM PRINGLE
VOLUME FIRST        (Volume II prints VOLUME SECOND)
```

The translation is the Calvin Translation Society's (Edinburgh, 1847). CCEL's
header states a photographic reprint basis; the translation itself is public
domain (Pringle died in 1874). The catalog names `Rev. William Pringle` on every
row and the edition per volume (`CCEL: ccel.org/ccel/calvin/calcom34`,
`…/calcom35`), because the download's own `(Translator)` field is empty.

## 2.3 Measured structure (recorded before code was written)

| Level | Printed form | Volume I | Volume II |
| --- | --- | ---: | ---: |
| Title page | `COMMENTARY` … `GOSPEL ACCORDING TO JOHN`, `BY JOHN CALVIN`, translator block, `VOLUME FIRST/SECOND` | 1 | 1 |
| Translator's preface | `Translator's Preface` | 1 | — |
| Chapter | `CHAPTER 1` … `CHAPTER 11` / `CHAPTER 12` … `CHAPTER 21.` | 11 | 10 |
| End matter | `Indexes` (scripture index and general index) | 1 | 1 |

The labels are not uniform: Volume II prints `CHAPTER 12`–`CHAPTER 14` without
a full stop, `Chapter 15` in mixed case, `CHAPTER 16`–`CHAPTER 17` without a
full stop, and `CHAPTER 18.`–`CHAPTER 21.` with one. The extractor accepts the
printed label in either case and with or without the stop, and records it
verbatim as the heading; it does not normalise the source's typography.

## 2.4 Gates

| Gate | Volume I | Volume II |
| --- | --- | --- |
| Title anchor (`GOSPEL ACCORDING TO JOHN`) | found | found |
| Translator line (`BY THE REV. WILLIAM PRINGLE`) | found | found |
| Chapter headings | **11**, numbered 1–11 without gaps | **10**, numbered 12–21 without gaps |
| End marker (`Indexes`) | found | found |
| Appendix guard trips | **0** | **0** |
| Tiling (region before `Indexes`) | exact | exact |

The heading-count gate refuses a volume whose labels do not run 1..11 / 12..21,
and both volumes must parse before `combineSources` stores anything.

## 2.5 Character reconciliation

| Measure | Volume I | Volume II | Total |
| --- | ---: | ---: | ---: |
| Source region, non-whitespace | 815,953 | 540,055 | 1,356,008 |
| Decorative rule lines | 202 | 151 | 353 |
| Rule characters, non-whitespace | 13,332 | 9,966 | 23,298 |
| Region minus rules | 802,621 | 530,089 | **1,332,710** |
| Stored, non-whitespace | 802,621 | 530,089 | **1,332,710** |
| Difference | **0** | **0** | **0** |

The CCEL rule lines (`_____` / `-----`) are stripped by `cleanBody`; every other
non-whitespace character before `Indexes` is stored exactly once. The SQL total
below re-measures the stored figure from the database, so the reconciliation is
not only a dry-run claim.

## 2.6 Import lifecycle

1. `--dry-run` → `would upsert 22 row(s) from 2 segment(s)`.
2. Import **without** `--prune-stale` → `upserted 22 row(s) from 2 segment(s)`.
3. No stale rows existed for the work before this phase, so nothing was pruned.

## 2.7 SQL verification (read-only)

`execute_sql` against `quxkresmbyfgfzaemadj`, filtering
`author = 'John Calvin' and work_title = 'Commentary on the Gospel According to John'`:

| Check | Result |
| --- | --- |
| Rows | **22** |
| Distinct `(book_number, chapter_number, section_number)` | **22** |
| Null `import_key` | **0** |
| `chunk:` locators | **0** |
| Book openings (`chapter = 0, section = 0`) | **1** |
| Printed chapters | **21** (min 0, max 21) |
| Distinct source URLs | **2** |
| Distinct translators | **1** — `Rev. William Pringle` |
| Non-whitespace characters in `full_text` | **1,332,710** |

The stored character total equals the sum of both volumes' reconciled figures
exactly, so no prose was lost or duplicated at the seam.

## 2.8 Reader and sitemap

Dev server (`next dev -p 3103`), 2026-11-23:

| Path | Status | Bytes |
| --- | ---: | ---: |
| `/scholar/historical-texts/john-calvin/commentary-on-the-gospel-according-to-john` | 200 | 93,294 |
| `…/1/0` (title page, translator's preface) | 200 | 145,469 |
| `…/1/1` | 200 | 371,551 |
| `…/1/15` (the mixed-case label) | 200 | 220,909 |
| `…/1/21` | 200 | 171,527 |
| `/scholar/historical-texts/john-calvin` (author page) | 200 | 54,809 |

Titles: `Commentary on the Gospel According to John — John Calvin | Veritas`;
chapter 15 `Chapter 15 — Commentary on the Gospel According to John, Book I —
John Calvin | Veritas`. The chapter page text contains `In the beginning was
the Speech` (Pringle's rendering of λόγος) and `John 1:1`, and no `Index of
Scripture` furniture, so the appendix guard held in the rendered output too.

Sitemap generated locally through `app/sitemap.ts`:

| Measure | Before phase | After |
| --- | ---: | ---: |
| `<loc>` entries | 25,321 | **25,344** |
| Unique | 25,321 | **25,344** |
| Duplicates | 0 | **0** |
| John URLs | 0 | **23** (work page + 22 units) |

The rise is exactly +23: 22 new unit paths (1 opening + 21 chapters) and 1 new
work page. The author page already existed for Calvin.

## 2.9 Tests

`tests/historical/sections.test.ts` gained 5 tests: the 12/10-row split and the
22-coordinate assembly, the opening row holding the title page and preface and
Volume II's front matter claimed by chapter 12, the mixed-case `Chapter 15`
label read as its ordinal, character-for-character tiling against the source
region for both volumes, and fail-closed mutations (missing title anchor,
missing translator line, missing chapter, renamed end marker).

`tests/historical/source-scope.test.ts` and `source-identity.test.ts` were
updated: the enabled-title table gains `Commentary on the Gospel According to
John`, and the verified CCEL download list gains `calcom34` and `calcom35`.

| Check | Result |
| --- | --- |
| `npx tsc --noEmit` | clean |
| `npx vitest run tests/historical` | **15 files / 355 tests** green |

---

# Phase 3 — Chrysostom, *Homilies on Hebrews* (NPNF1-14, Gardiner revision)

## 3.1 Why this work

The library held Chrysostom's *Homilies on John*, extracted from the same
NPNF1-14 volume. That volume's second work, the 34 homilies on Hebrews, was
left unimported when John's slice was bounded at the Hebrews title heading. The
slice already existed physically; this phase gives it its own catalog work and
extractor, so the volume yields both printed works rather than one.

## 3.2 Source

| Candidate | Result |
| --- | --- |
| `https://www.ccel.org/ccel/s/schaff/npnf114/cache/npnf114.txt` | **HTTP 200**, 3,557,698 bytes (shared with *Homilies on John*). Used as a slice. |

Provenance, read from the slice's own title block:

```
the homilies of St. john Chrysostom,
archbishop of constantinople,
on the
epistle to the hebrews

The Oxford Translation Revised, with Introduction and Notes, by
rev. frederic gardiner, d.d.
```

The Oxford translation is public domain; the CCEL volume prints the NPNF
`Print Basis: New York: Christian Literature Publishing Co., 1886` (the volume
also carries the 1890/1892 series imprints). The catalog names
`Rev. Frederic Gardiner, D.D.` on every row from that title block; the download's
`(Translator)` field is empty.

## 3.3 Measured structure (recorded before code was written)

| Level | Printed form | Count |
| --- | --- | ---: |
| Title block | `the homilies of St. john Chrysostom` … `epistle to the hebrews`, then the translator block | 1 |
| Translator's preface | `Preface.` | 1 |
| Argument | `Argument.` + `and Summary of the Epistle.` | 1 |
| Homily | `Homily I.` … `Homily XXXIV.` | **34** |
| End matter | `INDEXES OF SUBJECTS.` (homily end), `Indexes` (CCEL wrapper) | 1 |

The 34 headings run I..XXXIV with no gap and no duplicate. The earlier John
slice's end anchor is the Hebrews title, which is exactly this slice's start, so
the two works meet without overlap.

## 3.4 Gates

| Gate | Result |
| --- | --- |
| Title anchor (last exact `the homilies of St. john Chrysostom`) | found |
| First homily (`Homily I.`) | found |
| Homily headings | **34**, numbered 1..34 contiguously (explicit gate) |
| End marker (`INDEXES OF SUBJECTS.`) | found |
| Appendix guard | **passes** (first attempt at the CCEL `Indexes` wrapper tripped it with 4,023 bracketed pointers; the slice now ends at the printed subject index, keeping the reference block out of Homily XXXIV) |
| Tiling (title through subject index) | exact |

## 3.5 Character reconciliation

| Measure | Value |
| --- | ---: |
| Source region, non-whitespace | 768,065 |
| Decorative rule lines | 79 |
| Rule characters, non-whitespace | 5,088 |
| Region minus rules | **762,977** |
| Stored, non-whitespace | **762,977** |
| Difference | **0** |

## 3.6 Import lifecycle

1. `--dry-run` → `would upsert 35 row(s)`.
2. Import **without** `--prune-stale` → `upserted 35 row(s)`.
3. No stale rows existed for the work, so nothing was pruned.

## 3.7 SQL verification (read-only)

`execute_sql` against `quxkresmbyfgfzaemadj`, filtering
`author = 'John Chrysostom' and work_title = 'Homilies on Hebrews'`:

| Check | Result |
| --- | --- |
| Rows | **35** |
| Distinct `(book_number, chapter_number, section_number)` | **35** |
| Null `import_key` | **0** |
| `chunk:` locators | **0** |
| Book openings (`chapter = 0, section = 0`) | **1** (title block, preface, Argument) |
| Printed homilies | **34** (min 0, max 34) |
| Distinct translators | **1** — `Rev. Frederic Gardiner, D.D.` |
| Non-whitespace characters in `full_text` | **762,977** |

## 3.8 Reader and sitemap

Dev server (`next dev -p 3104`/`3105`), 2026-11-23:

| Path | Status | Bytes |
| --- | ---: | ---: |
| `/scholar/historical-texts/john-chrysostom/homilies-on-hebrews` | 200 | 118,629 |
| `…/1/0` (title block, preface, Argument) | 200 | 347,689 |
| `…/1/1` | 200 | 150,352 |
| `…/1/34` | 200 | 151,283 |
| `/scholar/historical-texts/john-chrysostom` (author page) | 200 | — |

Titles: `Homilies on Hebrews — John Chrysostom | Veritas`; homily 1 `Homily 1 —
Homilies on Hebrews, Book I — John Chrysostom | Veritas`. The homily 34 page
does **not** contain `INDEXES OF SUBJECTS` or `Index of Scripture`, and its text
ends with the volume's own `Thanks be to God`, so the appendix guard held in the
rendered output.

Sitemap generated locally through `app/sitemap.ts`:

| Measure | Before phase | After |
| --- | ---: | ---: |
| `<loc>` entries | 25,344 | **25,380** |
| Unique | 25,344 | **25,380** |
| Duplicates | 0 | **0** |
| Hebrews URLs | 0 | **36** (work page + 35 units) |

The rise is exactly +36: 35 new unit paths (1 opening + 34 homilies) and 1 new
work page. The author page already existed for Chrysostom.

## 3.9 Tests

`tests/historical/sections.test.ts` gained 3 tests: the 35-row shape with the
printed title block as chapter 0 and homilies 1–34, character-for-character
tiling against the source region, and fail-closed mutations (missing title,
missing homily, a homily reprinted under the wrong ordinal, renamed end marker).

`tests/historical/source-scope.test.ts` gains `Homilies on Hebrews` in the
enabled-title table; the CCEL download (`npnf114`) was already in the verified
list from the John phase.

| Check | Result |
| --- | --- |
| `npx tsc --noEmit` | clean |
| `npx vitest run tests/historical` | **15 files / 359 tests** green |

---

# Phase 4 — reader quality of the new works, and the candidates measured but deferred

## 4.1 Production crawl

Both deployments are `READY` (John `dpl_6EPz7KCX3eJCEYuH2BrPKnULUsTq`,
Hebrews `dpl_EWf44py4Pe6F8ENvNw99kwCNzUXr`). Every advertised URL for the two
new works was fetched from `https://www.veritasapp.au`, **59 of 59 returned
200** — 23 John paths (work page + opening + 21 chapters) and 36 Hebrews paths
(work page + opening + 34 homilies). The production sitemap serves **25,380**
`<loc>` entries, equal to the locally generated count.

Metadata read from the rendered HTML:

| Check | John | Hebrews |
| --- | --- | --- |
| `<html lang>` | `en` | `en` |
| `<title>` (chapter) | `Chapter 1 — Commentary on the Gospel According to John, Book I — John Calvin \| Veritas` | `Homily 1 — Homilies on Hebrews, Book I — John Chrysostom \| Veritas` |
| JSON-LD `Chapter.url` | equals the canonical URL | equals the canonical URL |
| `BreadcrumbList` | present | present |
| Breadcrumb levels | Home / Library / John Calvin / work / Book I / chapter | Home / Library / John Chrysostom / work / Book I / homily |
| Translator credit in the page footer | `Translator: Rev. William Pringle` | `Translator: Rev. Frederic Gardiner, D.D.` |
| `<h1>` | the printed heading (`CHAPTER 1`, and the volume title on `/1/0`) | the printed heading (`Homily I.`) |

The opening page for John (`/1/0`) stores and renders the volume title page,
Pringle's 1847 translator's preface, the 1553 Fetherstone dedication, the
author's epistle dedicatory and the Argument — all printed prose in the source,
none of it synthesised.

Horizontal overflow measured with `Emulation.setDeviceMetricsOverride` on the
production pages: John chapter 1 and Hebrews homily 1 both report
`scrollWidth === innerWidth` at **320, 375, 768 and 1280** px. The smallest
interactive target on the Hebrews page at 768 px is 18 px (an inline footer
link); the breadcrumb and listing links keep their existing `py-3` height and
were not changed by these phases. Both author pages list the new works (Calvin:
Genesis, Romans, John; Chrysostom: John, Hebrews) and `/explore` surfaces both.

## 4.2 Candidates measured and deferred

Every figure below was measured on 2026-11-23 from the CCEL downloads; none is
a guess.

| Candidate | Measurement | Verdict |
| --- | --- | --- |
| Chrysostom, *Homilies on Matthew* (`npnf110`) | 90 homilies printed, but heading 20 is `Homily XX. [883]` and headings 53, 54, 58 and 79 are **absent** from the plain text (the surrounding text survives under the previous homily). A contiguous 1..90 gate cannot be satisfied without inventing headings. | **Rejected** (source structure damaged). |
| Chrysostom, *Homilies on Acts* (`npnf111`) | 55 homilies printed; heading 49 is absent from the plain text. | **Rejected** (same defect). |
| Chrysostom, *Homilies on Romans* (`npnf111`) | 32 homilies printed; the `Homily I.` heading is absent (the volume's note says Field counts the first as a homily). | **Rejected** (same defect). |
| Origen, *On First Principles* (`anf04`) | Book I 8 chapters, Book II 11, Book III printed **twice** (Jerome's fragments and Rufinus's version, each restarting at `Chapter I`), Book IV one printed chapter. Ordinals repeat within Book III. | **Deferred**: unique `(book, chapter)` cannot represent the printed structure without inventing a section layer. |
| Origen, *Against Celsus* (`anf04`) | Eight books with 71, 78, 81, 99, 65, 81, 70 and 76 chapters; Book II's chapter 50 heading is absent from the plain text. | **Deferred** (same OCR defect as the Chrysostom homilies). |
| Athanasius, *Four Discourses Against the Arians* (`npnf204`) | Four `Discourse I.`–`Discourse IV.` headings; chapters `Chapter I.--`… appear only inside Discourses I–III (13, 9 and 8), and Discourse IV prints no chapter headings. | **Deferred**; a mixed book/chapter model would misstate Discourse IV. |
| Athanasius, *Life of Antony* (`npnf204`) | The text is continuous prose; the only `§` numbers are in the printed table of contents, not in headings. | **Rejected** (no printed section structure). |
| Augustine, *Soliloquies* (`npnf107`) | Two `Book I.`/`Book II.` headings and no chapter headings. | **Rejected** (two rows would not be a usable hierarchy). |
| Calvin, *Commentary on Psalms* (`calcom08`–`calcom12`) | Five volumes, **150** psalms: headings measured 1–35, 36–66, 67–92 (Psalm 71 carries a page suffix `[100]`), 93–119 (Psalm 111 carries `[334]`), 120–150. `calcom13` is not Psalms (0 headings). Volume I opens with the translator's notice and Calvin's preface; Volume V opens with a translator's preface; every volume reprints its own title page. | **Deferred**: a single `book_number` cannot both keep Psalm numbers as chapters and store five separate volume front matters without inventing a printed book boundary (or orphaning the Volume V preface). The measurement is recorded here for the next pass. |

No work was added from a source whose structure could not be measured and
gated; no heading, translator or chapter was synthesised.

---

# Final state of this pass

| Measure | Value |
| --- | --- |
| Works added | **2** — Calvin, *Commentary on the Gospel According to John* (Pringle, 1847); Chrysostom, *Homilies on Hebrews* (NPNF1-14, Gardiner revision) |
| Rows added | **57** (22 John + 35 Hebrews) |
| Prose characters reconciled | **2,095,687** non-whitespace (1,332,710 + 762,977), zero lost |
| Sitemap | 25,269 → **25,380** (+111; 52 Genesis prior, +23 John, +36 Hebrews) |
| Commits | `5cc2de4` (John), `23ccd0d` (Hebrews) |
| Checks | `npx tsc --noEmit` clean; `npx vitest run` **247 files / 3,744 tests** green |
| Production | sitemap serves **25,380**; all 59 new URLs 200 |
