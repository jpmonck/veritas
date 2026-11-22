# Library expansion — inventory, imports and blocked works (2026-11-22)

Second expansion pass on the historical-theology shelf, following
`docs/audits/2026-11-22-ccel-section-extractors.md`. The owner's ask was
"a lot of useful old works like Augustine, Thomas Aquinas, and others".

Everything below is measured, not assumed. Every source URL was fetched and its
text read before an extractor was written; no URL was guessed. Five works /
410 sections were added, and every candidate that was left out is recorded here
with the reason.

## State of the shelf

| | Before this pass | After this pass |
|---|---:|---:|
| Works (`import_key is not null`) | 28 | **33** |
| Sections | 2,180 | **2,590** |
| Authors | 16 | **18** |

Counts are `select count(*) … from historical_texts where import_key is not
null` (Supabase `quxkresmbyfgfzaemadj`, 2026-11-22). The reader dedupes on the
same predicate, so these are the numbers the shelf page shows:
"33 works, 2,590 sections" on `/scholar/historical-texts`.

The pass added **Justin Martyr** and **Irenaeus of Lyons** as authors. Nothing
was written to `cached_translations`; no model was called; no presentation file
was touched.

## Inventory

Statuses: **imported** (this pass), **present** (already in the library; the
row count and granularity are the true state), **tractable next** (structure
read this pass, extractor not written), **blocked** (structural, with evidence),
**not surveyed** (the volume exists but this pass did not read its structure,
so no claim is made).

### Thomas Aquinas (owner-named)

| Work | Source | Rows | Status |
|---|---|---:|---|
| Summa Theologica | `ccel.org/ccel/a/aquinas/summa` | 819 | **present, coarse** — stored as `book:0001…0819, chapter:0` chunks (16.09 M chars), not Questions/Articles. Complete, but the reader addresses chunk ordinals. |
| Of God and His Creatures (Summa contra Gentiles, Rickaby) | `ccel.org/ccel/a/aquinas/gentiles` | 104 | **present, coarse** — chunk rows, 1.98 M chars. |
| Catena Aurea | `ccel.org/ccel/c/catena1/cache/catena1.txt` | 0 | **blocked** — the download is malformed: chapter 1 has no heading (opens at `Ver. 1.`), chapter 11's heading is missing, and chapter 15 contains an unescaped ThML tag printed as `Chapter 15&lt;.h2&gt;`. There is no dependable chapter sequence to enforce. |

Both Summa works are *content-complete*. Re-slicing them at Question/Article
granularity is a separate job: it changes every reader URL for 923 rows and was
not attempted here.

### Augustine

| Work | Rows | Granularity | Status |
|---|---:|---|---|
| On the Trinity | 237 | 15 books, argument + chapters | **present, good** |
| Tractates on the Gospel of John | 124 | tractates | **present, good** |
| Homilies on the First Epistle of John | 11 | homilies | **present, good** |
| Confessions | 32 | chunk rows (13 books) | **present, coarse** |
| City of God | 70 | chunk rows (22 books) | **present, coarse** |
| On Christian Doctrine | 21 | chunk rows (4 books) | **present, coarse** |
| Enchiridion | 13 | chunk rows | **present, coarse** |
| Expositions on the Psalms | — | — | **not surveyed** (NPNF1-08; volume-level, needs its own extractor) |
| Anti-Pelagian writings | — | — | **not surveyed** (NPNF1-05) |

No Augustine work could be added safely without a new volume extractor, and the
volume structures were not read this pass. The gap is granularity, not content.

### Patristic and scholastic candidates

| Work | Author | Date | Source | Sections | Status |
|---|---|---|---:|---:|---|
| The First Apology | Justin Martyr | c. 155 | ANF01 `ccel.org/ccel/s/schaff/anf01` | 68 | **imported** |
| The Second Apology | Justin Martyr | c. 155 | ANF01 | 15 | **imported** |
| Dialogue with Trypho | Justin Martyr | c. 160 | ANF01 | 142 | **imported** |
| Against Heresies (5 books) | Irenaeus | c. 180 | ANF01 | 173 (168 ch. + 5 prefaces) | **imported** |
| The Epistle of Mathetes to Diognetus | Mathetes | c. 130 | ANF01 | 12 | **imported** |
| Four Discourses Against the Arians | Athanasius | c. 340 | NPNF2-04 `npnf204.txt` | — | **blocked** — Discourses I–III are chaptered (13 + 9 + 8, numbered I–XXX continuously) but Discourse IV prints **no chapter headings at all**: it opens `§§1-5.` then bare paragraph numbers (`1.`, `2.`, …). Shipping I–III would be half a work. |
| Life of St. Antony | Athanasius | c. 360 | NPNF2-04 | 94 | **tractable next** — headings are `Chapter I.` (no `.--` summary), so the shared `chapteredSlice` pattern does not apply, but the sequence looks uniform. Not attempted: needs its own pattern and a count check. |
| On the Incarnation | Athanasius | c. 318 | `ccel.org/ccel/a/athanasius/incarnation` | 8 | **present, coarse** — 8 chunk rows for a 57-chapter work; the reader shows `book:1…8, chapter:0`. |
| On the Holy Spirit | Basil | 375 | NPNF2-08 | 31 | **present, good** |
| Hexaemeron / Letters | Basil | 370s | NPNF2-08 | — | **not surveyed** |
| Pastoral Rule | Gregory the Great | 590 | NPNF2-12 | 66 | **present, good** |
| Homilies on the Gospels / Ezekiel, Moralia | Gregory the Great | 590s | NPNF2-13 | — | **not surveyed** |
| The Consolation of Philosophy | Boethius | 524 | `boethius/consolation` | 5 | **present, coarse** — one row per book, no chapter/prose-metric split |
| The Trinity is One God Not Three Gods | Boethius | c. 520 | `boethius/trinity` | 7 | **present, good** |
| On Loving God | Bernard of Clairvaux | c. 1128 | `bernard/loving_god` | 16 | **present, good** |
| Sermons on the Song of Songs | Bernard of Clairvaux | 1135–53 | — | — | **not surveyed** |
| Proslogion / Monologium / Cur Deus Homo | Anselm | 1078–98 | `anselm/basic_works` | 27 / 80 / 48 | **present, good** |
| The Mind's Road to God | Bonaventure | 1259 | `ccel.org/ccel/bonaventure/mindsroad` | 0 | **blocked** — CCEL labels it public domain, but the text is George Boas's 1953 Macmillan translation; the translator died in 1980 and the term cannot be shown to have expired. Not importable on provenance grounds. |
| Against Eunomius, On the Making of Man, The Great Catechism, On the Soul and the Resurrection | Gregory of Nyssa | 370s | NPNF2-05 `npnf205.txt` | — | **blocked** — the works use non-standard internal headings (`§3.`, unnumbered discourse titles) with Latin/Greek apparatus interleaved; no consistent chapter sequence to enforce. |
| 1 Clement (59), Barnabas (21) | Clement of Rome, Barnabas | 1st–2nd c. | ANF01 | 59 / 21 | **present, good** |
| Ignatius, seven epistles | Ignatius | c. 107 | ANF01 | — | **tractable next, editorial decision** — the volume prints the **long recension** and also Syriac extracts, plus four spurious epistles (Tarsians, Antiochians, Philippians, to the Virgin Mary). Choosing one recension and excluding the spurious letters is an editorial call, not an extractor problem; not done silently. |
| Polycarp to the Philippians; Martyrdom of Polycarp | Polycarp / anonymous | c. 110–155 | ANF01 | 13 / 19 | **tractable next** — both use `Chapter N.--` headings; not attempted this pass. |
| Fragments of Papias | Papias | c. 130 | ANF01 | — | **blocked for now** — fragments are numbered `I.`, `II.`, … with no chapter heading and no summary; needs a distinct extractor. |
| Didache | — | 1st–2nd c. | not in ANF01 | — | **not in this volume** — ANF01's contents are the Apostolic Fathers listed above; the Didache is not printed there. |

The Ante-Nicene (ANF02–ANF09) and Nicene/Post-Nicene (NPNF1-01…14,
NPNF2-01…14) series each mix several works per volume. ANF01 alone needed four
separate extractors for four works of one author-pair, and NPNF2-04 is chaptered
in only part of itself. Every further volume is a structure-reading job, not a
bulk import.

## What was added, with evidence

All four works below come from one verified download,
`https://www.ccel.org/ccel/s/schaff/anf01/cache/anf01.txt` (3,149,312 bytes,
ANF01, Roberts–Donaldson, 1885). Each extractor slices at the volume's own
headings, ends at the next work's half-title, requires an exact chapter count and
rejects a non-consecutive sequence (`section_extraction_failed`).

| Work | Rows | Chars stored | Translator (as stated) | Public URL |
|---|---:|---:|---|---|
| The First Apology | 68 | 139,452 | Rev. Marcus Dods, M.A. | `/scholar/historical-texts/justin-martyr/the-first-apology` |
| The Second Apology | 15 | 28,785 | Rev. Marcus Dods, M.A. | `/scholar/historical-texts/justin-martyr/the-second-apology` |
| Dialogue with Trypho | 142 | 415,264 | Rev. Marcus Dods, M.A. | `/scholar/historical-texts/justin-martyr/dialogue-with-trypho` |
| Against Heresies | 173 | 1,408,192 | Rev. Alexander Roberts, D.D. and Rev. W. H. Rambaut, A.B. | `/scholar/historical-texts/irenaeus-of-lyons/against-heresies` |
| The Epistle of Mathetes to Diognetus | 12 | 29,113 | Rev. Alexander Roberts / Rev. James Donaldson | `/scholar/historical-texts/mathetes/the-epistle-of-mathetes-to-diognetus` |

`import_key` is non-null and unique on all 410 rows (`count(distinct
import_key) = count(*)` for each work). Edition, translator, volume URL,
retrieval time and locator (`book:01 chapter:006 section:00`) are stored on
every row.

### Two defects in the source that the extractors had to handle

1. **Single-hyphen chapter headings.** The 1885 text prints four chapter
   headings without the usual full stop: `Chapter VI--` (Book III ch. 6),
   `Chapter XI--` (III.11), `Chapter XIII--` (III.13), `Chapter XXVII--`
   (IV.27). A strict `Chapter N.--` pattern silently yields **22 of Book III's
   25 chapters**. The pattern accepts the optional period and the exact count is
   still enforced, so a heading that is really missing still fails closed.
2. **Navigation breadcrumbs.** CCEL prints a ThML breadcrumb for the *next*
   work — two lines of lower-case ids plus a
   `http://www.ccel.org/ccel/…html` URL — between two rule lines immediately
   before that work's title. Two consequences:
   - it polluted the last chapter of the preceding slice (the stored text ended
     in `justin_martyr second_apology anf01 …`), now trimmed by
     `trimNavigationBlock`;
   - the breadcrumb's middle line can be **exactly** the next work's title
     (`Against Heresies: Book III`), so a plain first-match anchor landed on the
     breadcrumb instead of the heading. `navigationSpans` + `firstHeading` make
     the anchor ignore any line inside a breadcrumb block.

Both are covered by tests (`tests/historical/sections.test.ts`): the
breadcrumb-title trap, the single-hyphen headings, and fail-closed cases for a
missing Dialogue chapter and a missing Book III chapter.

## Verification on the live reader

Local production build served at `localhost:3212`; every page HTTP 200 and the
stored first/last section of each work renders real text:

| Page | Check |
|---|---|
| `/scholar/historical-texts` | "33 works, 2,590 sections"; Justin Martyr and Irenaeus listed under Early Church |
| `…/justin-martyr/the-first-apology/1/1` | opens "To the Emperor Titus Ælius Adrianus Antoninus Pius Augustus Cæsar…" |
| `…/justin-martyr/the-first-apology/1/68` | closes "…if these things seem to you to be reasonable and true…" |
| `…/justin-martyr/the-second-apology/1/15` | "And I despised the wicked and deceitful doctrine of Simon…" |
| `…/justin-martyr/dialogue-with-trypho/1/142` | "Then Trypho, after a little delay, said…" |
| `…/irenaeus-of-lyons/against-heresies/1/0` | Book I Preface, "1. Inasmuch as certain men have set the truth aside…" |
| `…/irenaeus-of-lyons/against-heresies/3/6` | the single-hyphen heading chapter, "The Holy Ghost, throughout the Old Testament Scriptures…" |
| `…/irenaeus-of-lyons/against-heresies/5/36` | closes "…lost, so that the above was not its original conclusion." |

The work index pages list exactly 68, 15, 142 and 173 section links; the
Irenaeus index covers `book:1…5` including its five prefaces.

## Rejected on quality grounds

- **Catena Aurea** — malformed chapter structure (see table); importing it
  would have produced one giant blob with invented boundaries.
- **The Mind's Road to God** — modern translation, licence not provable.
- **Four Discourses Against the Arians** — Discourse IV has no headings;
  a partial work is not a work.

## Tests

`npx tsc --noEmit` clean; `npx vitest run` **241 files / 3,540 tests** pass
(baseline 241 / 3,493; +47 tests for the new extractors).
