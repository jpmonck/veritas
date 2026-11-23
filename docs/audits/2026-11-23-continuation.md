# Continuation pass, 2026-11-23: phases A–F

Date: 2026-11-23. Project `quxkresmbyfgfzaemadj` (`veritas`), production
`https://www.veritasapp.au`. HEAD before the pass: `1ee2563` ("Clarify the
reverted-row digest note"). Baseline: `npx tsc --noEmit` clean,
`npx vitest run` **246 files / 3,681 tests** green, sitemap **25,158**
`<loc>` locally (the 25,124 figure in `autonomous-14h.md` predates the
Calvin's-Romans slicing at `4b37e47`).

No LLM, translation, embedding or verifier-model call was made in this pass.
No migration was applied. `POSTGRES_URL` was not retried (it answers `28P01`);
every query below went through the Supabase MCP `execute_sql` against
`quxkresmbyfgfzaemadj`.

---

# Phase A — Calvin's *Institutes* completed from two volumes

## A.1 The gap

`historical_texts` held John Allen's translation only as **Project Gutenberg
#45001, Volume 1 of 2**: it prints `BOOK I`, `BOOK II`, `BOOK III` and 48 body
`CHAPTER` headings (18 / 17 / 13), then stops mid-Book III at chapter XIII and
moves to `FOOTNOTES`. The work has four books and 80 chapters, so a three-book
hierarchy or a "complete work to III.xiii" hierarchy would both have been
false. The deep-structure pass refused to slice it and recorded the reason
(`docs/audits/2026-11-23-deep-structure-all-works.md`, line 273).

This pass adds **Volume II** as a second, disjoint source of the same catalog
work (the `combineSources` pattern used for City of God) and stores Books
III.xiv–III.xxv and Book IV without rewriting a Volume I row.

Result: **84 rows, 4 books, 80 printed chapters, 3,019,502 non-whitespace
characters**, one slug, two source editions.

## A.2 Source acquisition

| Candidate | Result |
| --- | --- |
| Gutenberg **#45002** (guessed companion) | Fetch succeeded but the text is Frédéric Bastiat, *Harmonies of Political Economy*. Wrong work; discarded. |
| Gutenberg search for the Allen Volume II | Found **eBook #64392, "Institutes of the Christian Religion (Vol. 2 of 2)"**. |
| `https://www.gutenberg.org/...` | **HTTP 503** today (the block already recorded in the City of God audit). Not a parse result. |
| `https://gutenberg.pglaf.org/6/4/3/9/64392/64392-0.txt` | **HTTP 200**, 2,114,843 bytes, 38,343 lines. Used. sha256 `c0bc17d36b19ae24f7d8f1c1a08651df0198b942f4f88f367f8669b7ed915497`. |
| `scripts/tmp/sources/institutes_vol1.txt` (the stored source) | 1,925,120 bytes, 31,165 lines. sha256 `aedfd786fc341044222c2cf50b0506faa4496a0cebcdf01a760e8af0e90f68de`. |

Volume II's own title page is the provenance check, and it prints exactly what
`AGENTS.md`-style provenance needs:

```
INSTITUTES OF THE CHRISTIAN RELIGION.
BY JOHN CALVIN.
TRANSLATED FROM THE ORIGINAL LATIN, ... BY JOHN ALLEN.
SIXTH AMERICAN EDITION, REVISED AND CORRECTED.
IN TWO VOLUMES.
VOL. II.
PHILADELPHIA:
PRESBYTERIAN BOARD OF PUBLICATION.
```

That is the same translation, the same edition, and the second of the two
printed volumes, so the two ebooks are one work rather than two.

## A.3 Measured structure

`scripts/tmp/probe-institutes.ts` (re-runnable) measures both volumes against
the raw source text after Gutenberg-wrapper stripping and whitespace
normalisation:

| | Volume I (#45001) | Volume II (#64392) |
| --- | --- | --- |
| Book headings | `BOOK I`, `BOOK II`, `BOOK III` | `BOOK III` (continuation), `BOOK IV` |
| Chapters | 18 / 17 / 13 = 48 | 12 (XIV–XXV) + 20 (I–XX) = 32 |
| Rows built | 51 (3 openings + 48 chapters) | 33 (1 opening + 32 chapters) |
| Region non-whitespace chars | 1,497,407 | 1,522,095 |
| Stored non-whitespace chars | 1,497,407 | 1,522,095 |
| Lost characters | **0** | **0** |
| Appendix guard trips | 0 | 0 |
| Apparatus beyond end marker (not stored) | 33,992 | 37,134 |

Volume I's end marker is `FOOTNOTES`; Volume II's is `INDEX OF THE PRINCIPAL
MATTERS.`. Both are printed headings in the source, not conventions invented by
the extractor.

Combined: **84 rows, 84 distinct coordinates, books 1–4**, chapter numbering
continuous across the volume seam (Book III runs 1–25; Book IV 1–20). Volume II
prints no second Book III argument, so no empty opening row is invented:
chapter XIV claims the volume's front matter and the `BOOK III.` heading, while
Book IV has its own printed argument and opening row.

## A.4 Code

- `scripts/lib/ccel/types.ts`: `'calvin-institutes' | 'calvin-institutes-vol2'`
  added to `SectionExtractorId`.
- `scripts/lib/ccel/sections.ts`: `institutesVolume(spec)` factory with fail-
  closed gates — exact book-heading regex, per-book chapter counts, consecutive
  chapter numbering inside each book, required opening argument, required end
  marker, and the shared tiling gate. Two instances:
  `calvinInstitutes` (Books I–III) and `calvinInstitutesVolumeTwo`
  (Book III xiv–xxv, Book IV).
- `scripts/lib/ccel/catalog.ts`: `combineSources: true` with two
  `gutenbergSectioned` sources (#45001 Volume I, #64392 Volume II), both
  attributed to `John Allen`. The flat #45001 source and the CCEL Beveridge
  text are retained as **disabled** candidates with their reasons: the flat
  path has no book/chapter rows, and Beveridge is a different translation that
  cannot share a work with Allen's rows without re-keying every one.

## A.5 Import and verification

Lifecycle: fingerprint the existing work → dry-run (rows built, gates passed) →
import **without** prune → SQL verification → prune of the superseded flat
edition → SQL re-verification.

Only one kind of row was deleted: **102 `chunk:` rows** of the old flat #45001
edition. Volume I's 51 section rows were kept.

Final SQL state for `author = 'John Calvin' AND work_title = 'Institutes of the
Christian Religion'`:

| Measure | Value |
| --- | --- |
| Rows | **84** |
| Distinct `(book, chapter, section)` | **84** |
| Null `import_key` | **0** |
| `chunk:` locators | **0** |
| Book openings (`chapter = 0`) | **4** |
| Printed chapters | **80** |
| Distinct source editions | **2** |
| Rows with `translator = 'John Allen'` | **84** |
| Non-whitespace characters | **3,019,502** |

Per book: Book I **19** rows (1 opening + 18), Book II **18** (1 + 17),
Book III **26** (1 + 25), Book IV **21** (1 + 20).

**Volume I unchanged, proved by content rather than timestamp.** The importer
upserts by `import_key` and writes `updated_at` on every row, so timestamp
comparison cannot prove anything. Instead the stored `content_sha256` multiset
was compared against the hashes of the rows the extractor builds today:

| Edition | Rows | Stored hash-multiset md5 | Rebuilt hash-multiset md5 |
| --- | ---: | --- | --- |
| #45001 Volume I | 51 | `8e02e550be9d0de986846cb6fc2fc2e5` | `8e02e550be9d0de986846cb6fc2fc2e5` |
| #64392 Volume II | 33 | `9fa4da7a24e1e2c317c01b0d972877c6` | `9fa4da7a24e1e2c317c01b0d972877c6` |

Both match exactly, and the per-volume character totals above match the source
region totals with a difference of 0, so every stored row is byte-identical to
the text the source prints at its coordinates.

## A.6 Reader and discovery

Dev server probes (all HTTP 200, non-empty):

| Path | Bytes |
| --- | ---: |
| `/john-calvin/institutes-of-the-christian-religion` | 87–110 KB |
| `/…/3/0` (Book III opening, Volume II's first row) | 87,351 |
| `/…/3/13` (Volume I's last row) | 109,796 |
| `/…/3/14` (Volume II's first chapter) | 209,472 |
| `/…/3/25` (Book III's last chapter) | 232,636 |
| `/…/4/0` (Book IV opening) | 83,965 |
| `/…/4/1` | 260,144 |
| `/…/4/20` (the work's last chapter) | 282,938 |

The work page lists all four books, 84 unit links, and **both** source editions
by their honest names (`Project Gutenberg eBook #45001 (John Allen translation,
Volume I)` and `#64392 … Volume II`), with `John Allen` as translator on every
row. Chapter page `<title>` sample for `/3/14`:

```
Chapter 14 — Institutes of the Christian Religion, Book III — John Calvin | Veritas
```

with a `BreadcrumbList` JSON-LD whose page `url` is that page's own URL.

Sitemap, generated locally from `app/sitemap.ts` with the project's anonymous
client:

| Measure | Before pass (`1ee2563`) | After |
| --- | ---: | ---: |
| `<loc>` entries | 25,158 | **25,242** |
| Unique | 25,158 | **25,242** |
| Duplicates | 0 | **0** |
| Institutes URLs | 1 (work page) | **85** (work page + 84 units) |

The rise is **exactly +84**, the new unit count. Recomputed independently:
base surfaces **18,900** (14,462 lexicon entries + 4,438 listing/chapter/static)
plus **6,342** distinct historical-work unit paths = 25,242, and the database's
unit-row count is 6,342 (`(author, work_title, book, chapter, section)` distinct
= rows, no duplicates). Book III advertises 26 URLs and Book IV 21, matching
their row counts.

`AGENTS.md`'s sitemap line was updated from 18,837 to the measured 25,242 with
the composition and the reason.

## A.7 Tests

`tests/historical/sections.test.ts` gained synthetic-fixture suites for both
volumes: 84-row assembly, continuous Book III numbering across the seam,
opening assignment (Volume II invents no Book III opening), character tiling
equality, and fail-closed cases (missing book heading, missing chapter, broken
chapter sequence, missing end marker, missing Gutenberg wrapper). Catalog
suites (`catalog-url-validation`, `source-scope`, `source-identity`) were
updated for the two sectioned Gutenberg sources and the disabled Beveridge
text.

| Check | Result |
| --- | --- |
| `npx tsc --noEmit` | clean |
| `npx vitest run` | **246 files / 3,691 tests passed** (baseline 3,681; +10) |

## A.8 Commits

| SHA | What |
| --- | --- |
| (this commit) | Assemble Calvin's *Institutes* from Gutenberg #45001 + #64392; 84 rows, sitemap 25,242 |

---

# Phase B — the remaining flat works, re-measured

Each work was re-examined against a better edition, not against the previous
pass's note. One ships; three are blocked with the new measurement.

## B.1 Athanasius, *On the Incarnation* — shipped (9 printed chapters)

The stored CCEL text was chunked flat (8 rows, 115,389 non-whitespace
characters). It prints **`Chapter 1`–`Chapter 9`**, each label followed by its
own title paragraph (`Creation and the Fall`, `The Divine Dilemma…`,
`The Death of Christ`, …, `Conclusion`), and the received 57 numbered
paragraphs `(1)`–`(57)` inside the chapters. So the edition does print a
complete chaptering of the whole treatise; the nine chapters cover the whole
work, they do not truncate it. The nine-chapter division is this edition's, and
the 57-section numbering stays in the prose where it is printed.

Shipped: `athanasius-incarnation` extractor, `ccelSectionedText` source on the
same edition (`CCEL: ccel.org/ccel/athanasius/incarnation`, translator remains
`not stated in source` — the download's translator field is empty).

| Measure | Before | After |
| --- | ---: | ---: |
| Rows | 8 (all `chunk:`) | **10** (1 opening + 9 chapters) |
| Distinct coordinates | 8 | **10** |
| `chunk:` locators | 8 | **0** |
| Non-whitespace characters | 115,389 | 106,547 |
| Rows containing `file:///` | 1 | **0** |

The 8,842-character difference is fully accounted, not lost prose:

- **7,588** characters are the auto-generated `Indexes` → `Index of Scripture
  References` → `file:///` link list, which the chunked import stored as the
  last row's prose. The slice stops at the printed `Indexes` heading.
- **1,254** characters are 19 CCEL rule lines (`___…`, 66 characters each),
  which every sectioned CCEL extractor drops as furniture.

Region before `Indexes` = 107,801 non-whitespace characters; 107,801 − 1,254 =
**106,547**, exactly the stored total. Appendix guard trips: **0**.

## B.2 Aquinas, *Summa Contra Gentiles* — blocked (no usable public-domain text)

This is the most-wanted work and the honest answer is still no.

- The **unabridged English translation exists and is now public domain**: the
  English Dominican Fathers' literal translation (Burns, Oates & Washbourne),
  Book I 1924, Book IV 1929, "literally translated from the latest Leonine
  edition". Internet Archive holds the five physical volumes
  (`summacontragenti01thomuoft` … `04thomuoft`).
- The only machine-readable form is **OCR of those 1920s scans**, and the OCR is
  too corrupted to store as verified prose. Sample from Book I (archive.org
  `_djvu.txt`, line ~455): `the  universal  end  of  all  things,jfo£y.„ajft  called  wise`,
  `being  wise  simpjy  is  reserved`, `direct  things  themselves^and`. The
  running heads (`2  THE  SUMMA  CONTRA  GENTILES`) sit inside sentences and
  the footnote rule prints as `1  2  Top.  1.  5.  2  1  Metaph.  ii.  3.`
  mid-page. Importing it would degrade the reader, not improve it.
- CCEL carries only Rickaby's **abridgement** ("Of God and His Creatures"),
  which is what the library already stores: no `BOOK II` heading at all, and
  nine chapter runs that never reach a consecutive 1–n (Book I: 1–16, 18, 20…).
  A hierarchy built from it would invent the Book II boundary and the missing
  chapters — the failure mode the deep-structure pass refused.
- Gutenberg has no edition, and the modern translations (Gilby; Pegis) are in
  copyright.

Recorded, not shipped. The reachable improvement would be an OCR-corrected
transcription, which is a different project from this pass.

## B.3 Luther, *Table Talk* — left flat (the edition's chapters are unnumbered)

Fetched the CCEL download again (819,411 bytes, "Proofed"). It prints **47**
all-caps topic headings and a single continuous saying sequence numbered
`I`–`DCCCXLIX` (849) across them, with the OCR duplicates already recorded
(140 twice, 190 where 141 belongs, 362 twice, 625/726/790/764 misnumbered). The
translator's own preface calls the topics "the chapters … of Antichrist, of the
Devil and his works, and of the Turks", so they are chapters — but they are
**not numbered**: the only printed numbers belong to the sayings, and those
fail any consecutive gate. Numbering 47 chapters would invent 47 numbers the
edition does not print and regroup the sayings, so the work stays flat. The
readable text is unchanged.

## B.4 Bunyan — left flat (no printed division above the paragraph)

- *The Pilgrim's Progress*: 16 rows / 245,476 characters, no `CHAPTER` or
  `BOOK` heading; the edition prints a single "Part One" line and continuous
  allegory. A two-part hierarchy would need a printed `PART II` boundary and
  chapter divisions the text does not have.
- *Grace Abounding*: 16 rows / 248,501 characters, no `CHAPTER`/`BOOK` heading;
  its 347 numbered paragraphs are paragraphs, not chapters.
- Fresh fetches could not be used as new evidence: `www.gutenberg.org` answered
  **HTTP 503** and `gutenberg.pglaf.org/1/3/1/131/` answered **HTTP 404**. The
  stored Gutenberg #131 / #654 texts are the measurement.

## B.5 Verification

| Check | Result |
| --- | --- |
| `npx tsc --noEmit` | clean |
| `npx vitest run` | **246 files / 3,696 tests** (Phase A end: 3,691; +5) |
| Sitemap | 25,242 → **25,252** (+10: the opening plus nine chapters; a work gains all of its row paths once it has a unit) |
| `/…/athanasius/on-the-incarnation` | 200; `/1/0`, `/1/1`, `/1/9` all 200 |
| Chapter title sample | `Conclusion — On the Incarnation, Book I, Chapter 9 — Athanasius \| Veritas` |

---

# Phase C — library breadth: Thomas à Kempis, *The Imitation of Christ*

One work added. It is the obvious gap: the library had Augustine, Bernard,
Anselm and Boethius but not the most widely read devotional book of the later
Middle Ages. Chosen because its source prints an unambiguous hierarchy and its
provenance is a named translator with a public-domain edition.

## C.1 Source

| Candidate | Result |
| --- | --- |
| CCEL `kempis/imitation` | HTTP 200, but its print basis is **"Milwaukee: Bruce Publishing Company, 1949, c1940"** — a 1940-copyright translation that CCEL labels public domain. Licence unclear, so not used. |
| Project Gutenberg **#1653**, *The Imitation of Christ*, translated by Rev. **William Benham** (1831–1910) | Used. Header prints `Translator: William Benham`; the ebook is public domain in the USA. |
| `https://gutenberg.pglaf.org/1/6/5/3/1653/1653-0.txt` (and the shard forms) | **HTTP 404** — old ebooks are not in the mirror's shard tree. |
| `https://gutenberg.pglaf.org/cache/epub/1653/pg1653.txt` | **HTTP 200**, 374,959 bytes, sha256 `7e9f72139575c267b0e65dd1c9665cc8541a289538fda4cff370dedd0cc83a74`. Used. |
| `https://www.gutenberg.org/cache/epub/1653/pg1653.txt` | **HTTP 503** ("temporarily unavailable"), same maintenance block as the rest of the host. |

New catalog helper `gutenbergCacheSectioned` records the working cache URL and
documents why the shard path cannot be used for this ebook.

## C.2 Measured structure

The edition prints:

- 4 book headings: `THE FIRST BOOK` (25 chapters), `THE SECOND BOOK` (12),
  `THE THIRD BOOK` (59), `THE FOURTH BOOK` (18); each followed by its subtitle.
- **114 chapter headings**, each followed by a title paragraph of one or two
  wrapped lines. The longest printed title is 129 characters.
- Title page, contents list and introductory note before the first book.
- Notes inline in the paragraph they annotate (`(1) Proverbs xxv. 27 (Vulg.)`),
  so there is no endnote block to trim and no `Indexes` apparatus.

Stored coordinates: books 1–4, chapter numbers restarting in each book,
`section_number = 0`, and one chapter-0 row carrying the volume front matter.
Each book's two printed heading lines stay at the head of that book's first
chapter's text — they are printed, and dropping them would be an unclaimed gap
the tiling gate refuses.

## C.3 Import and verification

Dry-run → import with no prior rows for the work → SQL verification.

| Measure | Value |
| --- | ---: |
| Rows | **115** (1 opening + 114 chapters) |
| Distinct coordinates | **115** |
| Books | **4** (26 / 12 / 59 / 18 rows) |
| Null `import_key` | **0** |
| `chunk:` locators | **0** |
| Non-whitespace characters | **282,624** |
| Source body non-whitespace characters | **282,624** |
| Appendix guard trips | **0** |
| Translator | `William Benham` on every row |

The stored total equals the source body exactly — no apparatus (the Gutenberg
wrapper is stripped by the parser) and no lost prose.

## C.4 Reader and sitemap

| Path probe | Result |
| --- | --- |
| `/…/thomas-a-kempis/the-imitation-of-christ` | 200 |
| `/1/0` (title page + introductory note) | 200 |
| `/1/1` | 200 |
| `/3/59` | 200 |
| `/4/18` | 200 |

Chapter `<title>`s lead with the printed chapter title:
`That all hope and trust is to be fixed in God alone — The Imitation of Christ,
Book III, Chapter 59 — Thomas à Kempis | Veritas`.

Sitemap: **25,252 → 25,369** (+117 = 115 unit paths + 1 work page + 1 new
author page), all unique. Book I advertises 26 URLs (opening + 25 chapters) and
Book IV 18, matching the rows.

## C.5 Tests and result

Five new extractor tests (115-row shape, heading/body split, opening row,
lossless census, four fail-closed mutations), plus a title guard discovered
while writing them: Benham's chapter titles never begin with a numeral or an
underscore, while its numbered paragraphs and scripture epigraphs do, so the
extractor refuses a slice whose first body paragraph would be promoted to the
heading.

| Check | Result |
| --- | --- |
| `npx tsc --noEmit` | clean |
| `npx vitest run` | **246 files / 3,701 tests** (Phase B end: 3,696; +5) |

---

# Phase D — the recorded known defects

All four items in `AGENTS.md` are now closed. Two were **not** what the record
said, and the correction is the substance of this phase.

## D.1 `hebrew_words.strongs_number = 'H'` — deleted as a broken duplicate

| Field | The malformed row | The real row, `H8674` |
| --- | --- | --- |
| lemma | תַּתְּנַי | תַּתְּנַי |
| transliteration | `ʼâb` | `ta.te.nay` |
| phonetic | `awb` | `tat-ten-ah'-ee` |
| definition | "Tattenai, a Persian \| KJV: Tatnai." | "Tattenai … Usage: Tatnai" plus the BDB and Strong's readings |
| occurrences | **0** | **4** — Ezra 5:3, 5:6, 6:6, 6:13 |
| reference works | none | `bdb`, `gesenius`, `strongs-h`, `tbesh` |
| id | `fb4d8370-86bd-4f0d-bd22-ac7cb1130451` | `5cafed2e-0bd1-4e74-8f82-8808ae17d146` |

`ʼâb`/`awb` is the entry for **H1** אָב ("father"): the row had the Tattenai
lemma with the wrong word's sound. It was a partial duplicate, not a word the
numbering lost.

Reference census before deletion — zero rows in every table that could point at
it: `hebrew_occurrences` 0, `hebrew_occurrence_morphemes` 0,
`lexicon_corpus_tokens` 0, `lexicon_form_filings` 0, `personal_lexicon_entries`
0, `word_study_entries` 0, `political_semantics` 0, `semantic_evolution` 0,
`translation_memory` 0, `word_sense_disambiguation` 0, `lexicon_reference_entries`
0. The other numbered Hebrew rows are all attested or referenced (rows with 0
occurrences **and** 0 reference entries: **0**).

Deleted. Probes: `/lexicon/H` **404**, `/lexicon/H8674` **200** (it renders all
four Ezra verses, `tat-ten-ah'-ee`, "Tattenai"). `hebrew_words` 8,724 → **8,723**
and the count of Hebrew rows with no linked occurrence 92 → **91**.

## D.2 `G3203`/`G3207` — the record undercounted by 98 rows

The recorded defect was two rows. Measured, it is **100 rows in G3203–G3302**,
which is a block Strong's Greek numbering does not assign:

- `TBESG`, the only Greek reference work, has **0** entries for any number in
  3203–3302. It runs G3201, G3202, then **G3303**. (The 416 reference rows whose
  number falls in that numeric range are all **Hebrew**, H3203–H3302.)
- The corpus's own tagging never uses the block either: `greek_occurrences` has
  exactly **one** token in it (see below), and it tags μενοῦν/μενοῦνγε as
  **G3304** and μέντοι as **G3305** — the canonical numbering.
- 54 of the 100 rows (G3247–G3300) carry the single lemma **μετρέω**, which no
  numbered lexicon does. They were generated filler.

`G3203` μέν and `G3207` μένω were the two that duplicated real words: the real
rows are `G3303` μέν (196 occurrences) and `G3306` μένω (119), so remapping had
nothing to gain and would have produced a second row for the same lemma.

**99 of the 100 were deleted**, each proven to have zero references in ten
tables (`greek_occurrences`, `lexicon_corpus_tokens`, `lexicon_form_filings`,
`personal_lexicon_entries`, `word_study_entries`, `translation_memory`,
`semantic_evolution`, `word_sense_disambiguation`, `political_semantics`,
`lexicon_reference_entries`). Also deleted: **`G5625`** ὠφελέω, a second row for
`G5623` (15 occurrences) numbered beyond the end of Strong's Greek (G5624), with
zero references. `scripts/verify-greek-extended.ts` had already excluded it by
name; the exclusion is kept as a guard and its comment now records the deletion.

**`G3237` was kept.** It is the one row in the gap with a live token: James 4:9
`μετατραπήτω` (position 11) is filed at G3237, and G3237's lemma is
**μετατρέπω**. It is not a duplicate — no other row carries that lemma. TBESG
files the word as a sub-entry *inside* **G3344**, whose body reads
"[in LXX chiefly for הָפַךְ ;] to turn about … Jas.4:9 (WH, txt., μετατρέπω,
which see); … μετα-τρέπω … to turn about". Renumbering the token to G3344 was
considered and refused: the token's lemma becomes μεταστρέφω, and the James 4:9
row's prose (which cites μετατρέπω and is `partially_verified` with an empty
annotation list) would then fail the verifier's own lemma check — a regression
bought with a cosmetic fix. A number Strong's does not assign is the smaller
defect, so the row and the token stay and this note is the record.

### Effect

| Measure | Before | After |
| --- | ---: | ---: |
| `greek_words` rows | 5,699 | **5,599** |
| `hebrew_words` rows | 8,724 | **8,723** |
| lexicon entry pages (G + H + 40 L) | 14,462 | **14,362** |
| sitemap `<loc>` (all unique) | 25,369 | **25,269** |
| base surfaces | 18,900 | **18,800** |

The 100 URLs removed are exactly the deleted rows: 25,369 − 100 = 25,269,
measured on a dev server from this tree (`grep -c '<loc>'` = `sort -u | wc -l` =
25,269), so no other surface moved.

Route probes on the same server:

| URL | Status |
| --- | --- |
| `/lexicon/G3203`, `/lexicon/G3207`, `/lexicon/G5625`, `/lexicon/H` | **404** |
| `/lexicon/G3237` | 200 (μετατρέπω, James 4:9) |
| `/lexicon/G3303` | 200 (μέν) |
| `/lexicon/H8674` | 200 (Tattenai) |
| `/lexicon/greek/3001`, `/lexicon/hebrew/8501` | 200 |

`/lexicon` now describes **14,362** entries (it hardcoded 14,462), and the
`/lexicon/greek` and `/lexicon/hebrew` hubs report 5,599 and 8,723 live. The
`STRONGS_ID` guard in `lib/seo/sitemap-sources.ts` stays — its comment now
records that the bare-`H` row it was written for is gone, so the guard is
defence against a future import, not a live exception. The 2026-11-21 indexing
audit's example URL `/lexicon/G3203` (200 at the time) is now a 404; that audit
is a dated measurement and was not rewritten.

## D.3 The 25 out-of-canon coordinates — re-verified, already closed today

Re-measured read-only: of the 52 no-report rows, **25** are the scripture
coordinates and **25/25** carry `metadata.unservable = true`; the other 27 are
the `box:`/`text:` rows of D.4. The disposition recorded in
`docs/audits/2026-11-23-autonomous-14h.md` §E still holds, and the pre-quarantine
text and metadata are preserved in
`docs/audits/2026-11-23-no-report-census.json`:

- 24 rows sit beyond the chapter's last oracle verse (Ephesians 3:22–23, Jude
  1:26–31, Mark 11:34, Mark 15:48–58, Mark 16:21–24) and hold **scrambled,
  incomplete 1 Corinthians** at the same chapter:verse. Every counterpart
  (1 Cor 3:22–23, 1:26–31, 11:34, 15:48–58, 16:21–24) exists and is graded; the
  stored token order is not the verse's and tokens are missing, so repointing
  would create a second bad row rather than fix one.
- Nehemiah 7:68 holds the Hebrew verse that English prints at 7:69; 7:69
  already carries it, `partially_verified`. English 7:68 ("horses and mules")
  has no Hebrew verse.

New evidence this phase, which bounds the corruption: every *in-range* neighbour
is genuine. `Mark 11:1–33`, `Mark 15:1–47`, `Mark 16:1–20`, `Ephesians 3:1–21`
and `Jude 1:1–25` all open with their own book's text (checked by reference), so
the fault is confined to the 24 coordinates past each chapter's end, not a
whole-chapter mis-filing. Nothing was changed.

## D.4 The 27 non-scripture rows — confirmed intentional surfaces

Counted: **24 `box:`** rows (`translate-box-v1`, `generation_mode =
machine-text`, reference = `box:<sha1>` of the source box) and **3 `text:`** rows
(`translate-v1`, `text:<lang>:<hash>`). They are cached outputs of the box and
text translation routes for non-scripture input, so a scripture verification
report does not apply and no reader surface asks for one. No row or field
changed.

## D.5 Verification

| Check | Result |
| --- | --- |
| `npx tsc --noEmit` | clean |
| `npx vitest run` | **246 files / 3,701 tests** green |
| migration | none — data-only repair, no schema change |
| verifier semantics | untouched |

## E. Phase E — accessibility and reader quality

### E.1 What was changed

The reader is server-rendered prose, so the whole contract is in the HTML and
the CSS: a run of Greek or Hebrew must carry its own `lang`, a control must be
reachable and visibly focused, and a long heading must wrap instead of pushing
the column sideways.

| Surface | Change |
| --- | --- |
| `components/navigation.tsx` | Skip link `#main-content`, the first focusable element on every route |
| `app/layout.tsx` | `<main id="main-content" tabIndex={-1}>` — the skip target is focusable, so the skip moves focus and not just the scroll |
| `locales/{en,es,fr,zh,zh-Hant}/common.json` | `nav.skipToContent` in all five locales |
| `components/library/section-navigator.tsx` | 44 px rows and summary; visible focus ring; the summary names the book, how many rows it holds, and the work total |
| `components/library/historical-section-view.tsx` | `break-words` on the heading and body; `OriginalLanguageText` on the heading; 44 px breadcrumb and Previous/Next |
| `app/scholar/historical-texts/[author]/[work]/page.tsx` | `break-words`; `OriginalLanguageText` on the work title, every chapter/article title and every excerpt; 44 px rows and actions |
| `app/scholar/historical-texts/[author]/page.tsx` | `break-words`; 44 px rows and actions |
| `components/library/author-work-list.tsx` | `break-words` on titles; visible focus ring on the row |
| `components/library/era-filter.tsx` | 44 px chips (`min-h-11 items-center`); visible focus ring |
| `components/word-study/word-study-star-button.tsx` | 44 px in both the ready and the loading state; visible focus ring |
| `components/word-study/word-study-note-editor.tsx` | 44 px Save; visible focus ring on the field and the button |
| `components/word-study/word-study-panel.tsx` | 44 px on every action (exports, retry, remove, save) with focus rings |
| `components/word-study/lexicon-study-panel.tsx` | Visible focus ring on the "Open my word study" link |
| `components/word-meaning-popover.tsx` | The study row's `min-h-[34px]` becomes `min-h-11`, matching the star it now holds |

No copy was translated into a new language and no string was invented: the skip
label is the only new string, and it exists in the five shipped locales.

### E.2 Language tagging, measured

`OriginalLanguageText` was already the tagger for body prose; the headings and
excerpts it did not reach now go through it. Rendered output of the real
component (`tests/components/library-reader-accessibility.test.ts`):

- `… the word <span lang="grc">λόγος</span>, which John renders …` — the run is
  `grc` (Koine), not `el`; the surrounding English stays untagged.
- A Hebrew heading renders `<h1 …><span lang="he">עַל־כֵּן</span></h1>`.
- The article is `<article lang="en">`: the translation is English in every UI
  locale, so the reading language is declared once rather than per paragraph.
- On `/lexicon/h8674` the live DOM carries `<h1 lang="he">תַּתְּנַי</h1>` and the
  page's distinct `lang` set is `zh, he, grc` — the lemma, its Greek cognates
  and the Chinese chrome each say what they are.

### E.3 Keyboard, measured in the browser (Chrome, dev server :3911)

- **Skip link is first.** `/lexicon/h8674` has 32 focusable elements in tab
  order; `all[0]` is `a[href="#main-content"]`, ahead of the brand link and the
  menu button.
- **Skip link becomes visible on focus.** With focus emulation on, focusing it
  computes `position: fixed`, `clip-path: none`, 88 × 44 px at (16, 16), a
  `2px solid` outline and the primary background. Unfocused it is 1 × 1 and
  clipped (`sr-only`), so it does not occupy the header.
- **The skip moves focus.** Activating the link sets `location.hash` to
  `#main-content` and `document.activeElement` to `MAIN` — the `tabIndex={-1}`
  on `<main>` is what makes that true.
- **Navigator rows are real 44 px targets with a real ring.** On the Calvin
  reader, a row reports `:focus-visible === true`, height 44, and
  `outline: 2px solid <accent>` at `-2px` offset (inset, so the ring is never
  clipped by the scrolling list).
- **The disclosure is native.** `<details>`/`<summary>` with an `aria-label`
  ("Chapters in Book 3: 26 of 84 in this work"), so keyboard operation, Escape
  and screen-reader state are the browser's own, not a script's.

### E.4 Touch targets, measured

| Page | Element | Measured |
| --- | --- | --- |
| Calvin reader, 375 px | navigator summary | 44 px |
| Calvin reader, 375 px | navigator rows (3 sampled) | 44, 44, 44 px |
| Summa Part I index, 375 px | navigator rows (**all 120**) | min 44, max 44 px |
| `/explore`, 320 px | era chips (5) | 44 px each; widths 205/132/100/121/92 |
| Word-study star | ready and loading states | `min-h-11` in the rendered markup |
| Word-study note editor | Save button | `min-h-11` (source-bound test) |

Two measured exceptions, both the WCAG 2.5.8 inline exemption rather than a
miss: the "Book 1 — Introduction" links are 18 px inline links inside a
sentence, and the footer links are 21 px with `space-y-2`, i.e. 29 px
centre-to-centre. Neither was changed.

### E.5 Layout, measured at four widths

Reading column on
`/scholar/historical-texts/john-calvin/institutes-of-the-christian-religion/1/1`:

| Viewport | `scrollWidth` | Overflow | `<article>` width | `<h1>` width | Navigator summary |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 320 | 320 | **0** | 288 | 288 | 64 |
| 375 | 375 | **0** | 343 | 343 | 44 |
| 768 | 768 | **0** | 678 | 736 | 44 |
| 1280 | 1280 | **0** | 701 | 736 | 44 |

No element's right edge exceeded the viewport at any width (`offenders: []`).
The desktop measure stays at ~66 characters (line-height 32.68 px on a 701 px
column), and the 768 px column is 678 px because the page padding, not the
prose, is what shrinks.

**The 200-character case is measured, not asserted.** On the Summa reader at
375 px the `<h1>` was replaced in the live DOM with a single 196-character
unbroken token. It wrapped from 150 px to 338 px tall, `scrollWidth` stayed 375
and overflow stayed 0 — `break-words` is doing the work. The Hebrew case is
narrower than the alphabet allows: `/lexicon/h8674`'s `<h1 lang="he">` is
102 × 48 px with zero overflow at 375 px.

Two further pages were measured at 320 px, because the chip and list changes
touch them: `/explore` and the Calvin work index both report
`scrollWidth === 320`, overflow 0, and no offender. The work index's 85 section
links range 18–92 px tall; the only sub-44 rows are the four inline
"Book N — Introduction" links already named above.

### E.6 The regression test

`tests/components/library-reader-accessibility.test.ts` — **18 tests**. It
renders the real `HistoricalSectionView`, `SectionNavigator` and
`WordStudyStarButton` (auth and i18n mocked at the provider boundary), and
asserts:

- the Greek run is `<span lang="grc">`, the Hebrew heading is `lang="he"`, and
  the article is `lang="en"`;
- the navigator is a `<details>` with the book/count `aria-label`, every `<ol>`
  row carries `min-h-11` and `focus-visible:outline`, and the current chapter is
  `aria-current="page"`;
- a single-row book renders no navigator at all;
- the `<h1>` carries `break-words`, the Previous/Next pair carries the focus
  ring, and the star button renders signed-out with `aria-pressed` and a 44 px
  target in both states;
- the note editor's Save button and the era chips keep `min-h-11` (source
  bounds: they only render dirty/interactive, and the chips are a server
  component whose only regression is a class edit);
- the skip link precedes the fixed nav in `navigation.tsx` and points at a
  `tabIndex={-1}` `<main>` in `layout.tsx`.

Each of these fails on the edit that would undo it — the reason the test exists
is that none of these defects is visible on screen.

### E.7 Verification

| Check | Result |
| --- | --- |
| `npx tsc --noEmit` | clean |
| `npx vitest run` | **247 files / 3,719 tests** green (+1 file, +18 tests) |
| Sitemap | 25,269 `<loc>`, unchanged — no route or row added |
| Database | untouched — no SQL, no migration |
| Live measurement | Chrome 375/320/768/1280 against the dev server; screenshots not required, geometry recorded above |

## F. Phase F — search discoverability

### F.1 What the sitemap advertises, decomposed

`/sitemap.xml` from the dev server, split by the route that produced each
`<loc>` (every path counted once; the sets are disjoint by construction):

| Group | Count | Derivation |
| --- | ---: | --- |
| Lexicon entry pages | 14,362 | 5,599 Greek + 8,723 Hebrew/Aramaic + 40 Latin (`lexiconPaths`) |
| Lexicon hubs and analysis | 5 | `/lexicon`, `/lexicon/greek`, `/lexicon/hebrew`, `/lexicon/latin`, `/lexicon/analysis` |
| Lexicon browse windows | 40 | `lexiconBrowsePaths` — three hubs × 500-number windows |
| Library authors and works | 60 | 20 authors + 40 works (`libraryRoutesForPairs`) |
| Library units | 6,467 | book/chapter/article pages (`librarySectionRoutesForRows`) |
| Everything else | 4,335 | education 3,102, `/read` 1,189, docs 17, research guides 5, explore 5, blog 2, misc 15 |
| **Total** | **25,269** | all unique — 25,269 `<loc>`, 25,269 distinct paths, 0 duplicates |

### F.2 Reconciliation against the database

The two numbers that could drift are the unit count and the entry count. Both
were read from the corpus and compared, not assumed:

- **Units.** SQL over `historical_texts` (`import_key` set, `prose_length`
  null or positive, grouped by work, `distinct (author, work, book, chapter,
  section)` for works with a chapter or article) returns **6,467**. The sitemap
  emits **6,467**. Works = 40, authors = 20, so scholar URLs = 6,527 and the
  sitemap emits 60 author/work + 6,467 units.
- **Entries.** `greek_words` 5,599 + `hebrew_words` 8,723 + curated Latin 40 =
  **14,362**, the same figure as the AGENTS.md census and the sitemap.
- **Every expanded work advertises every unit it holds:** Institutes **84**,
  Imitation of Christ **115**, On the Incarnation **10**, City of God **683**,
  Confessions **288**, Summa Theologica **3,738** — each equal to its stored
  readable row count.
- Rows excluded from URLs are the documented ones: **16** stored appendix rows
  (`prose_length = 0`) out of 6,643. Every stored row carries an `import_key`
  (0 nulls — the pre-provenance duplicates were removed in an earlier pass), so
  nothing else is filtered.

So `<loc>` = (14,362 entry pages) + (4,380 hub/window/base surfaces) +
(60 author/work) + (6,467 units) = 25,269, with no row advertised twice.

### F.3 Titles, descriptions, breadcrumbs and JSON-LD

**Titles.** Sampled 20 units across the four newest and largest works. Every
one leads with the source's printed heading when the heading fits, and with the
locator when it does not:

```
Chapter 1 — Institutes of the Christian Religion, Book III — John Calvin | Veritas
Of the good, peaceable man — The Imitation of Christ, Book II, Chapter 3 — Thomas à Kempis
The Death of Christ — On the Incarnation, Book I, Chapter 4 — Athanasius | Veritas
Whether the existence of God is self-evident? — Summa Theologica, Part I, Q. 2, Art. 3 — Thomas Aquinas
```

`| Veritas` is appended only inside the 90-character budget the module
documents (and `tests/historical/metadata.test.ts` pins); the four titles above
without it are 90–113 characters, where adding the suffix would push the title
into the truncation Google applies anyway. That is deliberate, recorded, and
not a missing suffix.

**Breadcrumbs now nest through the book.** `sectionCrumbs` omitted the Book
level for every book/chapter work. It is restored where — and only where — the
book has a page: a Book crumb is published when the caller supplies the book's
rows and one of them is the opening row (`chapter_number = 0`), because
`/book/0` is the only address that level has. Measured:

- Calvin, *Institutes* Book III, ch. 1 → `Home / Library / John Calvin /
  Institutes of the Christian Religion / Book III (/3/0) / <printed heading>`.
  Both the visible trail and the `BreadcrumbList` carry the six items, and
  `/3/0` answers 200.
- Thomas à Kempis, *Imitation* Book II, ch. 3 → no Book crumb: `/2/0` returns
  **404** (Benham prints no opening for Books II–IV), so a crumb there would
  advertise a page that does not exist. **18 of the 36 structured works** have
  at least one book without an opening row; the crumb is decided per book, from
  the rows the page already holds.
- Summa article → `Home / Library / Thomas Aquinas / Summa Theologica / Part I
  (/1/0) / Question 1 (/1/1) / <heading> (/1/1/1)`, seven items.

**`sectionJsonLd`'s `url` is the page's own URL at every level.** On
`/summa-theologica/1/1/1` the `Chapter` node's `url` is `/1/1/1`, its Question
parent's `/1/1`, its Part parent's `/1/0`, its Book parent's the work page, and
the `Person`'s the author page. `name` and `headline` are the page's own
`<title>`; `alternativeHeadline` keeps the printed heading verbatim.

**Two description defects found and fixed.**

1. *Author pages repeated their own counts.* `authorSummary`'s fallback already
   states "1 work and 115 readable sections"; the page appended the counts
   again, so Thomas à Kempis read "…115 readable sections here. 1 work, 115
   readable sections, with edition and source named…". The description is now
   built by `authorDescription` (`lib/library/authors.ts`): counts stated once,
   closing clauses dropped whole inside 165 characters. Measured after the fix:
   à Kempis 150 chars, Augustine 123, Newman 131 — all previously 199–201.
2. *Work descriptions overran the budget.* `[author]/[work]` built a 174–182
   character sentence. It now goes through `workDescription`
   (`lib/historical/metadata.ts`) with the same clause ladder: translator
   clause out, then provenance clause, never a cut. Measured: Institutes 133,
   Imitation 125, Summa 143, On the Incarnation 165.

**One author note added.** Thomas à Kempis had no entry in `AUTHOR_NOTES`, so
his page fell back to the shelf sentence. He now has a note stating only what
the record supports — a fifteenth-century Augustinian canon, traditionally
credited with *The Imitation of Christ*, authorship disputed — and
`tests/library/author-pages.test.ts` moves from 19 to 20 measured authors, the
corpus's actual count.

### F.4 The live crawl

**70 advertised URLs crawled against the running app, every one 200**, weighted
to the newest works (20 Institutes, 14 Imitation, 10 On the Incarnation, 8 City
of God, 6 Summa, plus the work and author pages, `/explore`, the lexicon hubs,
`/lexicon/analysis`, two entries and a browse window). Total 64 s, zero
non-200. Per-URL status lines are in `/tmp/crawl-results.txt` at run time.

**Six of them were also fetched from production** (`https://www.veritasapp.au`,
the host the sitemap names) before this phase's changes deployed: Institutes
work page and `/3/1`, Imitation `/2/3`, On the Incarnation `/1/4`, City of God
`/22/30`, `/lexicon/h8674` — **6/6 returned 200**.

### F.5 Verification

| Check | Result |
| --- | --- |
| `npx tsc --noEmit` | clean |
| `npx vitest run` | **247 files / 3,727 tests** green |
| Sitemap | 25,269 `<loc>`, all unique; equal to 14,362 entries + 4,380 base + 60 author/work + 6,467 units |
| Crawl | 70/70 dev URLs 200; 6/6 production URLs 200 |
| Database | read-only — no SQL write, no migration |
| AGENTS.md census | still true (entry pages, sitemap total, unit count unchanged); the author total in the test docstring corrected 19 → 20 |
