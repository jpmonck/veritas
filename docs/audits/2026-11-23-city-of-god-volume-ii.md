# City of God, Volume II: finishing the 22 books without touching the 13 already verified

Date: 2026-11-23. Project `quxkresmbyfgfzaemadj` (`veritas`), production
`https://www.veritasapp.au`. HEAD before the work: `1d59a62`.

The library held Dods **Volume I** (Project Gutenberg #45304), which prints
`BOOK I`–`BOOK XIII` of 22 and no more. Books XIV–XXII did not exist in
`historical_texts` at all: the reader could open 13 of the work's 22 books and
had no address for the other nine. This pass adds Dods **Volume II** (#45305,
the same translation and the same publisher's house style) as a second,
disjoint source of the **same catalog work**, and stores the nine missing books
without rewriting a single Volume I row.

Result: **683 rows, 22 books, 661 printed chapters**, in one work with one
slug. The 383 Volume I rows are byte-identical to their pre-pass state.

No migration was applied. No schema column was added: `book_number`,
`chapter_number` and `section_number` already existed. No verification,
`cached_translations` or lexicon object was read or written. No model was
called.

## 1. Source acquisition

| Source | Result |
| --- | --- |
| CCEL, Schaff's *NPNF* I vol. 2 download (`npnf102.txt`) | HTTP 200, but it is a **multi-work volume**: City of God shares the file with On Christian Doctrine and the series' own front matter. It is usable only through a new cross-work extractor, and its provenance would not match the stored Volume I rows. Not used. |
| `https://www.gutenberg.org/files/45304/45304-0.txt` and `.../45305/45305-0.txt` | **HTTP 503** — a fetch block with a long `Retry-After`, not a parse result. |
| `https://gutenberg.pglaf.org/4/5/3/0/45305/45305-0.txt` | **HTTP 200**, 1,388,305 bytes, 26,789 lines. Used. |
| `https://gutenberg.pglaf.org/4/5/3/0/45304/45304-0.txt` | HTTP 200; already the recorded source of the stored Volume I rows (`catalog.ts` names the mirror for this reason). |

Source identity, recorded so a re-download can be proved to be the same file:

```
sha256  5c7cbd51a99eb6f1aa01d0c386c4a9fde416fbf48b289604be6d6f3cb974a804
bytes   1,388,305
lines   26,789
```

Provenance: *The City of God*, translated by the Rev. Marcus Dods, M.A.
(Edinburgh: T. & T. Clark, 1871), Volume II. Project Gutenberg eBook #45305,
public domain in the United States (Dods died in 1919). The catalog records it
as `Project Gutenberg eBook #45305 (Marcus Dods translation, Volume II)`; the
Volume I rows keep their existing `... #45304 (Marcus Dods translation, Volume
I)` edition string.

## 2. What Volume II prints (measured before code was written)

- **9 book headings**, in words as the volume sets them:

  ```
  BOOK FOURTEENTH.  BOOK FIFTEENTH.  BOOK SIXTEENTH.  BOOK SEVENTEENTH.
  BOOK EIGHTEENTH.  BOOK NINETEENTH.  BOOK TWENTIETH.  BOOK TWENTY-FIRST.
  BOOK TWENTY-SECOND.
  ```

  The last two are hyphenated. `BOOK FOURTEENTH.` carries the ebook's `[1]`
  footnote marker in the source; the extractor accepts an optional marker on
  any book heading and stores the heading as printed. Volume I uses the same
  word ordinals (`BOOK FIRST.` … `BOOK THIRTEENTH.`), so the two files share
  one heading grammar.
- **Chapter headings** are `N. _Title_`, exactly as Volume I, with numerals
  restarting at 1 in each book.
- **291 printed chapters**, measured per book:

  | Book | Chapter sequence | Chapters | Rows (opening + chapters) |
  | ---: | --- | ---: | ---: |
  | 14 | 1–28 | 28 | 29 |
  | 15 | 1–27 | 27 | 28 |
  | 16 | 1–43 | 43 | 44 |
  | 17 | 1–24 | 24 | 25 |
  | 18 | 1–54 | 54 | 55 |
  | 19 | 1–28 | 28 | 29 |
  | 20 | 1–30 | 30 | 31 |
  | 21 | 1–27 | 27 | 28 |
  | 22 | 1–30 | 30 | 31 |
  | | | **291** | **300** |

- **9 book arguments**, one between each book heading and its chapter 1.
- **Front matter** (the subscribers' note, title page, contents) precedes
  `BOOK FOURTEENTH.` and belongs to Book XIV's opening row, the same place
  Volume I keeps its front matter.
- **Footnotes** follow each book's last chapter. Book XVII prints 155 of them
  in one block; see §4.
- The volume ends at its own **`INDEXES.`** heading. The extractor slices the
  body before that line and stores nothing from the indexes.

Volume II prints **no** books I–XIII, and Volume I prints no books XIV–XXII:
the two files are disjoint, which is what makes one-work assembly safe.

## 3. One work from two files

`import_key = v1:sha256(author|work|edition|locator)` already included the
edition, so a second edition needed no key change. The catalog expresses the
pair as one `WorkDefinition` with `combineSources: true`:

```ts
sources: [
  gutenbergSectioned(45304, '45304-0.txt', 'augustine-city-of-god', '… Volume I'),
  gutenbergSectioned(45305, '45305-0.txt', 'augustine-city-of-god-vol2', '… Volume II'),
],
combineSources: true,
```

The rows keep their per-source `import_key`, `source_edition`, `source_url`
and `retrieved_at`; the reader groups one work by `author`/`work_title`, so the
22 books are one work in the catalog and on the work page. The importer's
combined path:

- fetches **every** segment and fails the whole work if one cannot be read
  (storing one volume alone would present a partial work as complete);
- refuses duplicate `import_key`s and duplicate
  `(book_number, chapter_number, section_number)` addresses across segments;
- reads the stored `content_sha256` per key and writes only rows whose hash
  differs — this is what keeps the verified Volume I rows untouched.

Pruning is not needed: the import key set is the union of both segments, no
stale key exists, and the row count equals 383 + 300 exactly. The import ran
**without** `--prune`, as the discipline requires.

## 4. Gates before any write

The extractor is the Volume I code, generalised into a parameterised factory
(one spec per volume). For Volume II it refuses the download unless:

- exactly **9** `BOOK` headings are found, and their printed ordinals read back
  as **14 … 22** in order;
- each book prints exactly the measured chapter count
  (28/27/43/24/54/28/30/27/30) and each sequence runs consecutively from 1;
- every non-blank line before `INDEXES.` (rule lines excepted) is claimed by
  exactly one row — no gap, no overlap — and the last row ends on the line
  before the marker;
- the `INDEXES.` marker appears exactly once.

The **appendix guard** still runs before the upsert. It needed two measured
refinements for this volume:

1. Heading matching now ignores terminal punctuation, so `INDEXES.` is
   recognised as the index heading the bare word would be. (The guard's
   detection is not weakened: a heading still has to match the appendix
   vocabulary and shape.)
2. Line-initial `[n]` tokens are counted as **footnote labels**, not page
   pointers. Book XVII's printed endnotes are 155 lines of `[446] Ps. xlv …`;
   treating them as page numbers flagged a legitimate prose row as
   `pointer_dominated`. The distinction is measured, not guessed: across the
   stored set, furniture rows carry **0** line-initial footnote labels while
   prose rows carry 15,105 of them.

## 5. Dry run, then import

The dry run (`--dry-run --no-resume`) reported that it would write **300** of
the **683** rows, with the other **383** already stored unchanged. The 300 is
exactly the measured 9 openings + 291 chapters. The real run then reported:

```
upserted 300 row(s) from 2 segment(s); 383 row(s) were already stored unchanged
```

## 6. Database verification (read-only SQL)

Before the import, the work held **383 rows / 13 books / 370 chapters /
1,062,753 non-whitespace characters**. After:

| Check | Result |
| --- | --- |
| Rows | **683** |
| Distinct `(book_number, chapter_number, section_number)` | **683** |
| Distinct `import_key` | **683** |
| Null `import_key` | **0** |
| `chunk:` locators | **0** |
| Books present | **1 … 22** (22 distinct) |
| Book openings / chapters | **22 / 661** |
| Non-whitespace characters | **2,076,482** = 1,062,753 + 1,013,729 |

Per book after the import:

| Book | Rows | Chapters | Non-ws chars | Edition | Max `updated_at` (UTC) |
| ---: | ---: | ---: | ---: | --- | --- |
| 1 | 37 | 36 | 107,447 | #45304 Vol. I | 02:09:29.920215 |
| 2 | 30 | 29 | 82,476 | #45304 Vol. I | 02:09:29.920215 |
| 3 | 32 | 31 | 82,111 | #45304 Vol. I | 02:09:29.920215 |
| 4 | 35 | 34 | 78,490 | #45304 Vol. I | 02:09:30.592454 |
| 5 | 27 | 26 | 95,953 | #45304 Vol. I | 02:09:30.592454 |
| 6 | 13 | 12 | 56,733 | #45304 Vol. I | 02:09:30.592454 |
| 7 | 36 | 35 | 86,814 | #45304 Vol. I | 02:09:30.932733 |
| 8 | 28 | 27 | 89,118 | #45304 Vol. I | 02:09:30.932733 |
| 9 | 24 | 23 | 52,805 | #45304 Vol. I | 02:09:30.932733 |
| 10 | 33 | 32 | 101,688 | #45304 Vol. I | 02:09:30.932733 |
| 11 | 35 | 34 | 84,649 | #45304 Vol. I | 02:09:31.245592 |
| 12 | 28 | 27 | 75,442 | #45304 Vol. I | 02:09:31.245592 |
| 13 | 25 | 24 | 69,027 | #45304 Vol. I | 02:09:31.245592 |
| 14 | 29 | 28 | 91,424 | #45305 Vol. II | 08:06:56.702144 |
| 15 | 28 | 27 | 102,230 | #45305 Vol. II | 08:06:56.702144 |
| 16 | 44 | 43 | 111,976 | #45305 Vol. II | 08:06:57.562774 |
| 17 | 25 | 24 | 95,792 | #45305 Vol. II | 08:06:57.562774 |
| 18 | 55 | 54 | 142,221 | #45305 Vol. II | 08:06:57.562774 |
| 19 | 29 | 28 | 96,430 | #45305 Vol. II | 08:06:57.949506 |
| 20 | 31 | 30 | 125,799 | #45305 Vol. II | 08:06:57.949506 |
| 21 | 28 | 27 | 110,555 | #45305 Vol. II | 08:06:57.949506 |
| 22 | 31 | 30 | 137,302 | #45305 Vol. II | 08:06:57.949506 |

**Books 1–13 are unchanged.** Every row in those books still carries the
timestamp of the earlier Volume I import (02:09:29–02:09:31); no row in books
14–22 is older than the Volume II import (08:06:56–08:06:57). The 383 stored
`content_sha256` values read back before and after the import are identical,
the row count is 383 and the non-whitespace total is 1,062,753, both unchanged.

## 7. Character reconciliation for the new books

Measured on the normalized download, over the lines before `INDEXES.`:

| Quantity | Characters |
| --- | ---: |
| Non-whitespace characters in the Volume II source region | 1,013,729 |
| Sum over the 300 stored rows (`length(regexp_replace(full_text,'\s','','g'))`) | **1,013,729** |
| Difference | **0** |

Nothing was stripped and nothing was lost: every non-whitespace character of
the source region, including book and chapter headings, is in exactly one
row. Gutenberg's boilerplate (the `*** START ***` / `*** END ***` wrapper and
its licence footer) lies outside the region and is removed by
`stripGutenbergWrapper` before extraction, so it contributes no characters on
either side. The whole work therefore reconciles exactly:
1,062,753 (Volume I) + 1,013,729 (Volume II) = **2,076,482**.

## 8. Reader and sitemap

- **Work page** (`/scholar/historical-texts/augustine-of-hippo/city-of-god`):
  the source line was one string and would have named Volume I only. It now
  lists every distinct source edition that supplied a stored row, in book
  order, each with its own source link. Single-volume works still print one
  line. The page's section count and its book grouping read the same rows, so
  they showed all 22 books as soon as the nine new books were stored.
- **Sitemap**: the mechanism added in `6b0b4dd` emits one URL per stored unit,
  so it picked the new rows up without a hand-edited list. Generated through
  `app/sitemap.ts` locally: **25,124 entries, 25,124 unique** — up from the
  production **24,824** by exactly **300**, the number of new unit rows.
  684 of them are City of God URLs (683 units + the work page); Book 22 alone
  contributes 31 (30 chapters + its opening). No duplicate or malformed URL.

## 9. Tests

Added to the existing suites (no new test file):

- `tests/historical/sections.test.ts`: 6 tests — 9 books / 300 rows with the
  measured per-book counts, the work's last printed chapter (22.30), the
  Volume II front matter and arguments, character-for-character tiling of the
  region before `INDEXES.`, fail-closed on a missing book, a missing chapter,
  a renamed end marker and a skipped numeral, and the two volumes pairing into
  22 books / 683 rows with disjoint addresses.
- `tests/historical/importer.test.ts`: 4 tests — one work from two segments
  with per-row edition, no rewrite when stored hashes match, whole-work failure
  when a segment cannot be read, and refusal of duplicate coordinates.
- `tests/historical/appendix-guard.test.ts`: terminal-punctuation headings and
  line-initial footnote labels are labels, not page pointers.

`npx tsc --noEmit` clean. `npx vitest run`: **245 files / 3,661 tests passed**
(baseline 245 / 3,649).

## 10. Summa Contra Gentiles (secondary check)

Stayed flat. CCEL's Aquinas author page (`https://www.ccel.org/a/aquinas/`,
fetched 2026-11-23) lists exactly one edition of the work: Rickaby's abridged
*Of God and His Creatures* (`/ccel/aquinas/gentiles`). There is no English
Dominican unabridged text there, so the four-book, consecutive-chapter edition
this check was looking for does not exist on CCEL; the stored rows keep their
measured reason for staying flat (`docs/audits/2026-11-23-deep-structure-all-works.md`).

## 11. Known limitation, recorded not fixed

The stored `translator` column still reads the sentinel `not stated in source`
for this work, although both volumes' title pages print *"Translated by the
Rev. Marcus Dods, M.A."* (and that sentence is stored inside Book I's and Book
XIV's opening rows). The edition strings name the translation, so no reader is
told the translator is unknown in the source line, but the work page's
Translator row is a false negative inherited from the Volume I import.
Correcting it means an `UPDATE` of the 383 verified Volume I rows; that was
deliberately deferred rather than folded into this pass, so the "untouched"
proof above stays unambiguous.

## 12. Commits

| Commit | Contents |
| --- | --- |
| `c021a3b` | Extractor factory, `combineSources` importer, catalog second segment, store hash read, appendix-guard refinements, section/importer/guard tests |
| `3351a9b` | Work page lists every source edition; sitemap comment recounts 6,224 library units |
| this document | The measurements below; REMAINING_TASKS records the work as complete and the translator follow-up |

## 13. What a human must do

- Deploy the two commits above. The rows are already in the production
  database; the reader change (both editions on the work page) and the sitemap
  comment ship with the next deployment.
- The sitemap is ISR with `revalidate = 86400`; it will serve the 300 new URLs
  within a day of deployment. Resubmitting
  `https://www.veritasapp.au/sitemap.xml` in Search Console is optional but
  shortens discovery.
- No dashboard migration, no environment variable, no backfill is pending.
