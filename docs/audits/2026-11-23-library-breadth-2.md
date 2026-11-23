# Library breadth, second pass (2026-11-23)

This pass retries the works deferred in
`docs/audits/2026-11-23-library-breadth.md` against **different editions**, then
adds new works whose sources print clean structure. Every figure below was
measured; no heading, translation credit, chapter number, book boundary or
publisher was invented.

Hard rules honoured throughout: zero model spend (no LLM/translation/
verification calls), `POSTGRES_URL` never retried (its password is stale), all
database work through the Supabase MCP on project `quxkresmbyfgfzaemadj`, no
change to `full_text` of existing verified rows, no
touch of `lib/verification/` or `lexicon_*`, imports written **without**
`--prune-stale`, and no `supabase db push`.

---

## 1. Origen, *Against Celsus* — shipped

| Item | Measured value |
| --- | --- |
| Work | *Against Celsus* (Κατὰ Κέλσου), eight books |
| Translation | Frederick Crombie (Books I–VI); W. H. Cairns (Books VII–VIII) |
| Edition | T. & T. Clark, Edinburgh, 1869 (Vol. I) and 1872 (Vol. II) |
| Sources | Project Gutenberg eBook #70561 (`pg70561.txt`, Vol. I of *The Writings of Origen*) and #70693 (`pg70693.txt`, Vol. II) |
| Source URLs | `https://gutenberg.pglaf.org/cache/epub/70561/pg70561.txt`, `https://gutenberg.pglaf.org/cache/epub/70693/pg70693.txt` |
| Rows | **623** (Volume I: Preface + 71 chapters; Volume II: 551 chapters) |
| Books | **8**, chapters per book 71 / 79 / 81 / 99 / 65 / 81 / 70 / 76 = **622** printed chapters |
| Opening row | Book I, chapter 0 — Origen's printed `PREFACE.` (233 lines in the source) |
| Characters reconciled | Vol. I 147,313 non-whitespace; Vol. II 1,029,975 non-whitespace; **diff 0** both |

### Translator evidence

The title page of Volume II prints, verbatim:

```
                         THE WRITINGS OF ORIGEN.
                            TRANSLATED BY THE
                      REV. FREDERICK CROMBIE, D.D.,
...
Books VII. and VIII. have been translated by the late W. H. CAIRNS,
M.A., Rector of the Dumfries Academy, and the rest by PROFESSOR CROMBIE.
```

The stored credit is the work-level statement those lines support:
`Frederick Crombie (Books I-VI); W. H. Cairns (Books VII-VIII)`. Volume I's
title page names only Crombie, which is correct for the one book it contains.

### Why the CCEL ANF04 deferral does not apply

The deferral recorded that ANF04's plain text drops `Chapter L.` from Book II,
leaving 78 headings for 79 chapters. The Gutenberg transcription of the same
translation prints **every** heading, including Book II's `Chapter L.` and the
`Chapter XC.`–`Chapter XCIX.` run of Book IV (99 chapters). The earlier note
that Book IV had 99 chapters is confirmed; an intermediate count of 89 was a
bad scan of the file, not a defect in the source (the chapter numerals XC–XCIX
contain `C`, which the scan's character class omitted).

### Structure gate

The extractor (`origen-against-celsus`, `origen-against-celsus-vol2`):

1. requires the work's own `ORIGEN AGAINST CELSUS.` line;
2. requires the exact book run (Book I in Vol. I; Books II–VIII in Vol. II);
3. requires the exact printed chapter count in each book and a consecutive
   1..n run, read back from the roman numeral;
4. ends on the volume's own boundary — Vol. I's printer imprint
   (`MURRAY AND GIBB, EDINBURGH, PRINTERS TO HER MAJESTY’S STATIONERY` /
   `OFFICE.`), Vol. II's `INDEXES.` followed by
   `I.—INDEX OF PASSAGES OF SCRIPTURE.`;
5. tiles every line between the work title and that boundary; only the work
   title, the book headings and blank lines are allowed outside a row.

### Identity exception (deliberate, narrow)

The ebook header names the **collection** (`The writings of Origen, Vol. 1
(of 2)`), which cannot name one work, so both sources are marked
`sections.identityFromSlice` in the catalog. The parser then takes the
**title** claim from the extracted slice (`Against Celsus`) while still
requiring the ebook's stated author to match; the extractor's anchors fail
closed if the file is not this work. A volume by another author is refused (test
`takes the title from the slice but still refuses a volume written by another
author`). This is the same evidence rule the CCEL section path already uses,
now applied explicitly to a Gutenberg volume instead of silently widening the
alias list.

### SQL verification

```sql
select source_edition, count(*) rows,
       count(*) filter (where chapter_number = 0) openings,
       min(book_number) bmin, max(book_number) bmax,
       sum(length(full_text)) chars
from historical_texts
where author = 'Origen' and work_title = 'Against Celsus'
group by 1 order by 1;
```

| Edition | rows | openings | books | chars (DB) |
| --- | ---: | ---: | --- | ---: |
| #70561 (Vol. I) | 72 | 1 | 1 | 179,242 |
| #70693 (Vol. II) | 551 | 0 | 2–8 | 1,254,702 |

Per book: 71, 79, 81, 99, 65, 81, 70, 76 chapters; `min(chapter_number)=1` and
`max=cmax` in every book; no stored row has `prose_length <= 0`.

Stored `length()` is Postgres characters; the reconciliation figures above are
JavaScript string lengths (UTF-16 code units), so the DB totals are smaller by
the number of astral characters. The non-whitespace reconciliation against the
source region is exact (`diff 0`), and the section-level digest over
`content_sha256` is `a31cedf2b9bbcb0b35bd4b1fce867fbf` (Vol. I) and
`9dc693b12fe18b9a66062da423492856` (Vol. II).

### Commit

`Add Origen's Against Celsus from both Gutenberg volumes (Crombie/Cairns)`

---

## 2. Calvin, *Commentary on the Book of Psalms* — shipped

| Item | Measured value |
| --- | --- |
| Work | *Commentary on the Book of Psalms* |
| Translation | James Anderson (title page: `BY THE REV. JAMES ANDERSON`) |
| Edition | As published by CCEL, `calcom08`–`calcom12`; the title page prints the translator but no date or publisher line, so none is recorded |
| Sources | CCEL `calcom08`–`calcom12` (five printed volumes), combined as one work |
| Rows | **155** (5 volume openings + **150** Psalms) |
| Books | **5** (the five printed volumes), Psalms per book 35 / 31 / 26 / 27 / 31 |
| Characters reconciled | Vol. I 1,176,777; II 918,982; III 985,844; IV 944,754; V 606,410 non-whitespace; **diff 0** all five |

### Why this is not an invented book boundary

The earlier deferral said the five front matters "cannot be represented without
inventing a printed book boundary". That is true of a **1-book/150-chapter**
hierarchy, and this entry does not use one. The edition is printed in five
volumes; each volume prints its own title page
(`COMMENTARY` / `ON` / `THE BOOK OF PSALMS` / `BY JOHN CALVIN` / `TRANSLATED
FROM THE ORIGINAL LATIN, AND COLLATED` / `WITH THE AUTHOR'S FRENCH VERSION,` /
`BY THE REV. JAMES ANDERSON` / `VOLUME FIRST|SECOND|THIRD|FOURTH|FIFTH`). The
volume is therefore the printed book, and the Psalm number the source prints
(`PSALM 120.`) is the chapter. The number run continues across the volume seams
— Psalms 1–35, 36–66, 67–92, 93–119, 120–150 — which the consecutive-number
gate proves, so no volume is missing or duplicated.

Each volume's chapter-0 row holds exactly what the volume prints before its
first Psalm heading: Volume I the `INTRODUCTORY NOTICE`, Volumes II–IV the
title page tail and the Psalter group heading (`PSALMS 36-41.` etc.), Volume V
the `TRANSLATOR'S PREFACE`. No text is moved across a volume seam.

### Structure gate

The extractor (`calvin-psalms`, `…-vol2` … `…-vol5`):

1. requires the title page to read `COMMENTARY` / `ON` / `THE BOOK OF PSALMS` /
   `BY JOHN CALVIN` / the Anderson translation lines / `VOLUME <word>`;
2. requires the exact printed Psalm count per volume (35 / 31 / 26 / 27 / 31)
   and a consecutive run from that volume's first Psalm;
3. reads only a singular `PSALM <n>` line as a heading (`PSALM 120.`,
   `Psalm 36`, `PSALM 66`, `PSALM 71 [100]` all occur); plural range headings
   (`PSALMS 120-124.`) and verse sub-headings (`Psalm 35:19-23`) are text, not
   chapters;
4. ends Volumes I–IV at `Indexes` (followed by
   `Index of Scripture References`), and Volume V at `A NEW TRANSLATION OF` /
   `THE BOOK OF PSALMS.` — the metrical paraphrase that follows the commentary
   in the same download is a **different work** and is not stored;
5. tiles every line to that boundary; only blank lines and rule lines may sit
   outside a row.

The measured heading counts are exactly the regex counts in the live files, and
each volume's stored rows sum to the source region's non-whitespace characters
with `diff 0`.

### SQL verification

```sql
select book_number, count(*) rows,
       count(*) filter (where chapter_number = 0) openings,
       min(chapter_number) cmin, max(chapter_number) cmax,
       sum(length(full_text)) chars
from historical_texts
where author = 'John Calvin' and work_title = 'Commentary on the Book of Psalms'
group by book_number order by book_number;
```

| Book (volume) | rows | openings | Psalms | chars (DB) |
| --- | ---: | ---: | --- | ---: |
| 1 | 36 | 1 | 1–35 | 1,433,607 |
| 2 | 32 | 1 | 36–66 | 1,119,452 |
| 3 | 27 | 1 | 67–92 | 1,199,839 |
| 4 | 28 | 1 | 93–119 | 1,149,662 |
| 5 | 32 | 1 | 120–150 | 738,855 |

`count(*) = 155`, `count(distinct (book_number, chapter_number)) = 155`,
`count(distinct chapter_number) = 150`, no row is empty, every row is
`public_domain = true`, and every row's `translator` is `Rev. James Anderson`.

Dry run: `would upsert 155 row(s) from 5 segment(s)`; the import wrote 155
rows from 5 segments and pruned nothing.

### Commit

`Add Calvin's Commentary on the Book of Psalms (five CTS volumes, Anderson)`

---

## 3. Athanasius, *Four Discourses Against the Arians* — shipped (book-level for Discourse IV)

| Item | Measured value |
| --- | --- |
| Work | *Four Discourses Against the Arians* |
| Translation | No individual translator is named by the volume for these Discourses; the rows record that sentinel |
| Edition | NPNF2-04, *Athanasius: Select Works and Letters*, ed. Philip Schaff (New York: Christian Literature Publishing Co., 1892), as published by CCEL |
| Source | CCEL `schaff/npnf204` (`npnf204.txt`); the volume's `Print Basis` line states the 1892 New York edition |
| Rows | **31** — Books 1–3 hold the 30 printed chapters; Book 4 holds Discourse IV as its one chapter-0 row |
| Books | **4** (the four printed Discourses), chapters per book 13 / 9 / 8 / 0 |
| Characters reconciled | 689,724 non-whitespace over the region from the work title to `Introduction to de Synodis.`; **diff 0** |

### The measured structure, and why Discourse IV is chapter 0

The volume prints `Four Discourses Against the Arians.`, then `Discourse I.`,
`Discourse II.`, `Discourse III.`, `Discourse IV.`. The chapter ordinals run
**continuously across the first three Discourses**: Chapters I–XIII sit under
Discourse I, XIV–XXII under II, XXIII–XXX under III. Discourse IV prints **no
chapter heading at all**; its text is divided only into numbered paragraphs
(`1.`, `2.`, …) and the editor's bracketed `§§1-5.` group summaries. That is
exactly the deferral the previous pass measured, and it is still true here.

The hierarchy stored is the hierarchy printed: four books, the 30 real chapters
under Books 1–3, and Discourse IV as the single chapter-0 row of Book 4
(`structure = discourse:4`). No chapter is invented for Discourse IV, no
paragraph number is promoted to a chapter, and the row's heading is the
source's own `Discourse IV.`. The reader's generic level word is "Book"; these
rows are keyed on the printed Discourses, and the audit records the difference.

### Structure gate

The extractor (`athanasius-four-discourses`):

1. requires the work's own `Four Discourses Against the Arians.` line;
2. requires exactly four `Discourse I.`–`Discourse IV.` headings, in order;
3. requires exactly 30 `Chapter <roman>.--` headings, consecutive I–XXX, and
   refuses any chapter heading after `Discourse IV.`;
4. assigns chapters to books by the printed Discourse boundaries;
5. ends at `Introduction to de Synodis.`, the next work in the volume;
6. tiles every line from the work title to that boundary (blank and rule lines
   may sit outside a row).

The title line and each `Discourse N.` heading are stored with the first row of
their book, so no printed line is dropped and no heading is moved across a book
boundary.

### SQL verification

```sql
select book_number, count(*) rows,
       count(*) filter (where chapter_number = 0) openings,
       min(chapter_number) cmin, max(chapter_number) cmax,
       sum(length(full_text)) chars
from historical_texts
where author = 'Athanasius' and work_title = 'Four Discourses Against the Arians'
group by book_number order by book_number;
```

| Book | rows | openings | chapters | chars (DB) |
| --- | ---: | ---: | --- | ---: |
| 1 | 13 | 0 | 1–13 | 257,170 |
| 2 | 9 | 0 | 14–22 | 271,064 |
| 3 | 8 | 0 | 23–30 | 244,964 |
| 4 | 1 | 1 | — (chapter 0) | 78,356 |

31 rows total, none empty, one chapter-0 row (Book 4), and the chapter ordinals
are unique. Dry run: `would upsert 31 rows from CCEL:
ccel.org/ccel/schaff/npnf204`; the import wrote 31 rows and pruned nothing.

### Reader

`sectionLabel` labels Book 4's single row `Discourse 4` rather than "Book 4 —
Introduction", and the stored-heading splitter now recognises the Roman chapter
ordinals this volume prints (`Chapter I.--…`) as well as the Trinity's Arabic
ones (`Chapter 1.--…`), so the chapter page's `<h1>` is the printed ordinal and
the paragraph-long summary is the lead.

### Commit

`Add Athanasius' Four Discourses Against the Arians (NPNF2-04, book-level IV)`

---

## 4. Jonathan Edwards, *Religious Affections* — shipped

| Item | Measured value |
| --- | --- |
| Work | *A Treatise Concerning Religious Affections* |
| Edition | CCEL `edwards/affections`; the text prints the 1746 title page but no publisher line, so none is recorded |
| Rows | **27** — Book 1 chapter 0 (title page, `INTRODUCTION.` and all of Part I); Books 2 and 3 each hold a chapter 0 and twelve numbered signs |
| Books | **3** (the printed `PART 1.`, `PART II.`, `PART III.`) |
| Chapters | 0 in Book 1; **12** in Book 2; **12** in Book 3 |
| Characters reconciled | 763,203 non-whitespace from `A TREATISE` to `Indexes`; **diff 0** |

### Structure evidence

The title page prints `A TREATISE` / `CONCERNING` / `RELIGIOUS AFFECTIONS.` /
`IN THREE PARTS.` / `BY` / `JONATHAN EDWARDS`, followed by `INTRODUCTION.`.
Every part heading prints as `PART 1.`, `PART II.`, `PART III.`. Parts II and
III each print twelve signs, set off by the edition's horizontal rule:
`I. It is no sign one way or the other…` through `XII. Nothing can be certainly
concluded…` in Part II, and `I. Affections that are truly spiritual…` through
`XII. Gracious and holy affections have their exercise and fruit…` in Part III.

The rule line is the gate that matters: Part II's introduction contains run-in
`I.`/`II.` enumerations ("I would mention some things…", "I would observe some
things…") that are **not** signs. Only a Roman numeral immediately preceded by
the edition's rule is read as a chapter, which yields exactly 12 + 12 and a
consecutive 1–12 run in each part. Part I prints no chapter ordinal at all, so
its whole text is stored with the front matter in Book 1's chapter-0 row; no
chapter number is invented for it.

### SQL verification

```sql
select book_number, count(*) rows,
       count(*) filter (where chapter_number = 0) openings,
       min(chapter_number) cmin, max(chapter_number) cmax,
       sum(length(full_text)) chars
from historical_texts
where author = 'Jonathan Edwards' and work_title = 'Religious Affections'
group by book_number order by book_number;
```

| Book | rows | openings | chapters | chars (DB) |
| --- | ---: | ---: | --- | ---: |
| 1 | 1 | 1 | — (chapter 0) | 95,098 |
| 2 | 13 | 1 | 1–12 | 164,132 |
| 3 | 13 | 1 | 1–12 | 672,516 |

27 rows, none empty, coordinates unique. Dry run: `would upsert 27 row(s)`;
the import wrote 27 rows and pruned nothing.

### Commit

`Add Edwards' Religious Affections (three Parts, 12+12 printed signs)`

---

## 5. John Owen, *The Death of Death in the Death of Christ* — shipped

| Item | Measured value |
| --- | --- |
| Work | *Salus electorum, sanguis Jesu; or, the death of death in the death of Christ* |
| Edition | CCEL `owen/deathofdeath` (`https://www.ccel.org/ccel/owen/deathofdeath/cache/deathofdeath.txt`), 2,859,192 chars; its header prints `Print Basis: The Banner of Truth Trust, Edinburgh, 1967.` |
| Translator | none printed — the edition's title page names only the author, so the stored credit is `not stated in source` |
| Rows | **32** — 31 chapters plus Book 1's chapter-0 row (title page, epistle and preface) |
| Books | **4** (the printed `Book I.` … `Book IV.`) |
| Chapters | 8 / 5 / 11 / 7, each book restarting at `Chapter I.` |
| Characters reconciled | 712,165 non-whitespace from `Salus electorum, sanguis Jesu;` to `Indexes`; **diff 0** |

### Structure evidence

The title page prints `Salus electorum, sanguis Jesu;` / `or,` / `the death
of death in the death of Christ:` and then `In four parts.` Each book prints a
centred `Book I.` / `Book II.` / `Book III.` / `Book IV.` line, and the chapter
headings are flush-left `Chapter I.` … `Chapter VIII.` in Book I, `Chapter I.`
… `Chapter V.` in Book II, `Chapter I.` … `Chapter XI.` in Book III, and
`Chapter I.` … `Chapter VII.` in Book IV. The extractor gates on exactly
4 + 31 headings and on the consecutive run restarting in each book.

The printed `Analysis.` at the front summarises every chapter with run-in text
(`Chapter I. treats…`). Those lines are not headings: the heading rule requires
the whole line to be `Chapter <roman>.`, so the analysis cannot inflate the
count. The gate catches that class of error by expecting exactly 8/5/11/7.

### Tiling and character reconciliation

The slice is the title line through the line before `Indexes`, with the
`Indexes` boundary excluded. Of its 712,165 non-whitespace characters:

| Component | Characters |
| --- | ---: |
| Stored row bodies | 707,103 |
| Heading lines (the 31 chapter ordinals and the title heading, stored as `heading`) | 376 |
| The edition's `___` rule lines between rows | 4,686 |
| **Total** | **712,165** |

No other character is unclaimed; the extractor fails if any non-empty,
non-rule line from the title to `Indexes` is outside a row.

### SQL verification

```sql
select book_number, count(*) rows,
       count(*) filter (where chapter_number = 0) openings,
       min(chapter_number) cmin, max(chapter_number) cmax,
       sum(length(full_text)) chars,
       count(*) filter (where length(btrim(coalesce(full_text,''))) = 0) empty_rows
from historical_texts
where author = 'John Owen' and work_title = 'The Death of Death in the Death of Christ'
group by book_number order by book_number;
```

| Book | rows | openings | chapters | chars (DB) | empty |
| --- | ---: | ---: | --- | ---: | ---: |
| 1 | 9 | 1 | 0–8 | 192,315 | 0 |
| 2 | 5 | 0 | 1–5 | 103,830 | 0 |
| 3 | 11 | 0 | 1–11 | 170,467 | 0 |
| 4 | 7 | 0 | 1–7 | 398,889 | 0 |

32 rows, none empty, coordinates unique. Dry run: `would upsert 32 row(s)`;
the import wrote 32 rows and pruned nothing. `source_edition` is the CCEL
download; `retrieved_at` is the fetch date; `public_domain` is true with the
Banner 1967 print basis recorded, because Owen died in 1683 and the work is a
public-domain English text.

### Commit

`Add John Owen's The Death of Death in the Death of Christ (four books, 31 chapters)`

---

## 6. Cyprian of Carthage, *The Epistles* and *The Treatises* — shipped

Both works come from the same volume, ANF05, and are sliced by two named
extractors. The volume header prints `Title: ANF05. Fathers of the Third
Century: Hippolytus, Cyprian, Caius, Novatian, Appendix`, `Creator(s): Schaff,
Philip (1819-1893) (Editor)`, the 1885 T&T Clark / Eerdmans imprint, and the
Cyprian section's own credit line `[Translated by the Rev. Ernest Wallis,
Ph.D.]` (line 26,835 of the download). The stored translator is therefore the
name the source prints, not an inference.

| Item | *The Epistles of Cyprian* | *The Treatises of Cyprian* |
| --- | --- | --- |
| Source | `https://www.ccel.org/ccel/s/schaff/anf05/cache/anf05.txt` | same volume |
| Extractor | `anf05-cyprian-epistles` | `anf05-cyprian-treatises` |
| Printed headings | **82** — `Epistle I.` … `Epistle LXXXII.` | **12** — `Treatise I.` … `Treatise XII.` |
| Rows | **82** | **12** |
| Books | 1 (the source prints no book division inside the collection) | 1 |
| Chapters | 1–82, no gap | 1–12, no gap |
| Non-whitespace characters | 648,912 | 596,772 |
| Stored row bodies | 642,913 | 596,196 |
| Heading text | 5,483 | 522 |
| Footnote refs on the ordinal line (`[2828]`-style, excluded from the heading) | 516 | 54 |
| Reconciliation | **diff 0** | **diff 0** |

### Structure evidence

The volume prints `The Epistles of Cyprian.` as the work title, then each
letter as its own paragraph `Epistle <roman>.` followed by the addressee title
(`To Quintus, Concerning the Baptism of Heretics.`) and an `Argument.--`
paragraph. The extractor gates on exactly 82 headings and on the consecutive
run 1–82; it also requires each letter's title line between the ordinal and
`Argument.--`. The Treatises use the same shape with `Treatise <roman>.` and
`On the Dress of Virgins.`-style titles, gated on 12 and 1–12. Neither gate can
be satisfied by the volume's `Analysis.` or table of contents, which do not
print the full `Epistle <roman>.` / `Treatise <roman>.` line at the start of a
paragraph in the same form.

The two ordinal runs are the source's own; the extractor's
`assertConsecutive` fails closed if either skips a numeral. Treatises I–XII are
the printed sequence, including the composite `Three Books of Testimonies
Against the Jews` as Treatise XII (its internal books are not promoted to
`book_number`, because the source prints them under one treatise ordinal).

### The breadcrumb defect this pass fixed

The last `Epistle LXXXII` initially ended with the next work's ThML breadcrumb:
a rule, the lowercase `cyprian treatises anf05 cyprian-treatises The Treatises
of Cyprian`, the bare relative URL `/ccel/schaff/anf05.iv.v.html`, a rule, a
duplicate `The Treatises of Cyprian` line, and a second rule. Epistle LXXXII
therefore stored 516 extra characters (108 non-whitespace) that are navigation,
not Cyprian. The existing `trimNavigationBlock` only recognised absolute
`ccel.org/ccel/` URLs and stopped at the rule under the token line.

The helper now recognises a bare relative `/ccel/<path>.html` line and, when
one appears within 30 lines of a boundary, walks back to the rule that opens
the block. Re-importing both works (upsert, no prune) rewrote the affected row
and nothing else; the tail of Epistle LXXXII now ends at its own footnote 3096.
This also tightens other sectioned volumes that print the same relative
breadcrumb, without changing any row whose boundary had no such URL.

### SQL verification

```sql
select work_title, count(*) rows, sum(length(full_text)) chars,
       min(chapter_number) lo, max(chapter_number) hi
from historical_texts
where author = 'Cyprian of Carthage'
group by work_title order by work_title;
```

| Work | rows | chars in DB (with whitespace) | chapter range |
| --- | ---: | ---: | --- |
| The Epistles of Cyprian | 82 | 788,942 | 1–82 |
| The Treatises of Cyprian | 12 | 732,699 | 1–12 |

`minExpectedChars` floors are 500,000 and 450,000; the measured non-whitespace
bodies clear both (642,913 and 596,196). No row is empty, no coordinate is
duplicated, and the import pruned nothing. `source_edition` is the CCEL ANF05
download; `public_domain` is true, with the third-century death date basis.

### Reader

`sectionLabel` now names the printed unit instead of a generic chapter:
`Epistle 12` and `Treatise 3`, matching the source's own vocabulary. Both
works have one `book_number`, so the index does not invent a Book heading; the
section list is the 82 letters or 12 treatises in printed order.

---

## 7. Jonathan Edwards, *Freedom of the Will* — shipped

| Item | Measured value |
| --- | --- |
| Work | *A Careful and Strict Enquiry into the Modern Prevailing Notions of that Freedom of Will* (1754) |
| Edition | CCEL `edwards/will` (`https://www.ccel.org/ccel/edwards/will/cache/will.txt`), 608,746 chars |
| Translator | none — the work was written in English, so the reader prints `Original English` |
| Rows | **32** |
| Parts | **4** — printed `PART I.` … `PART IV.` |
| Sections | 5 / 13 / 7 / 7, each Part restarting at `Section I.` |
| Characters reconciled | 446,890 non-whitespace, non-underscore from `PART I.` to `Indexes`; **diff 0** |

### Structure evidence

The plain text begins `Jonathan Edwards - On the Freedom of the Will`, then the
first printed division is a flush-left `PART I.` followed by its descriptive
paragraph and a rule. Section headings are indented two spaces
(`  Section I.`) with a blank line and their own descriptive title beneath.
The extractor requires the whole line (after trimming) to be
`Section <roman>.`; a line that merely begins with one cannot inflate the
count. Every Part restarts at `Section I.`, and the gate fixes the runs at
5/13/7/7 and checks each run consecutively. The last row ends before the
auto-generated `Indexes` apparatus.

The title line above `PART I.` is metadata, not a printed section, so the
slice starts at `PART I.` and no chapter-0 row is invented. Each Part's
descriptive paragraph is kept as the prefix of that Part's first Section, not
dropped.

### Tiling and character reconciliation

| Component | Characters |
| --- | ---: |
| Stored row bodies | 446,567 |
| Section heading lines (`Section <roman>.`) | 323 |
| Rule lines (`___`) | 2,310 |
| **Non-whitespace, non-underscore total** | **446,890** |

The extractor claims every line from `PART I.` to `Indexes` in exactly one
row; an unclaimed non-empty, non-rule line fails the import. No gap exists
between consecutive rows' character spans.

### SQL verification

```sql
select book_number, count(*) rows, min(chapter_number) lo,
       max(chapter_number) hi, sum(length(full_text)) chars,
       count(*) filter (where length(btrim(coalesce(full_text,''))) = 0) empty
from historical_texts
where author = 'Jonathan Edwards' and work_title = 'Freedom of the Will'
group by book_number order by book_number;
```

| Part | rows | sections | chars in DB (with whitespace) | empty |
| --- | ---: | --- | ---: | ---: |
| 1 | 5 | 1–5 | 70,060 | 0 |
| 2 | 13 | 1–13 | 235,943 | 0 |
| 3 | 7 | 1–7 | 132,858 | 0 |
| 4 | 7 | 1–7 | 105,361 | 0 |

Dry run: `would upsert 32 row(s)`; the import wrote 32 and pruned nothing.
`source_edition` is the CCEL download; `public_domain` is true on the
eighteenth-century death date basis.

### Reader

`isOriginalEnglish` now has the catalogue entry for this work, so the reader
prints `Original English` rather than the missing-translator sentinel. The
four Parts produce book headings; the section list is 5/13/7/7 and labels are
the printed `Section N`, not an invented chapter number.

---

## 8. Tertullian, *The Apology* — shipped

| Item | Measured value |
| --- | --- |
| Work | *Apologeticus* (c. 197), ANF03 |
| Edition | `https://www.ccel.org/ccel/s/schaff/anf03/cache/anf03.txt`, 4,427,171 chars |
| Translator | the work's own credit line `[Translated by the Rev. S. Thelwall, Late Scholar of Christ's College, Cantab.]` |
| Rows | **50** |
| Books | 1 (the source prints no book division) |
| Chapters | I–L, all consecutive, no gap |
| Characters reconciled | 163,144 non-whitespace, non-underscore from `Chapter I.` to `Elucidations.`; **diff 0** |

### Structure evidence

ANF03 prints `The Apology. [77]`, the Thelwall credit, then `Chapter I.` …
`Chapter L.` The chapter heading is its own line and the body begins on the
next line with no intervening blank, so the extractor stores the ordinal line
as the heading and the following line through the next heading as the body.
It gates on exactly 50 headings, on the consecutive run 1–50, and on a
non-empty body for every chapter. The slice ends at the volume's editorial
`Elucidations.`, which is apparatus, not part of the apology.

### Tiling and character reconciliation

| Component | Characters |
| --- | ---: |
| Stored row bodies | 162,563 |
| Heading lines (`Chapter <roman>.`) | 581 |
| Rule lines (`___`) | 5,412 |
| **Non-whitespace, non-underscore total** | **163,144** |

The extractor consumes every line from `Chapter I.` to `Elucidations.`; the
body of chapter L ends at its own footnote 153, and the editorial Elucidations
are excluded.

### SQL verification

```sql
select count(*) rows, min(chapter_number) lo, max(chapter_number) hi,
       sum(length(full_text)) chars,
       count(*) filter (where length(btrim(coalesce(full_text,''))) = 0) empty
from historical_texts
where author = 'Tertullian' and work_title = 'Apology';
```

| rows | chapters | chars in DB (with whitespace) | empty |
| ---: | --- | ---: | ---: |
| 50 | 1–50 | 199,042 | 0 |

Dry run: `would upsert 50 row(s)`; the import wrote 50 and pruned nothing.
`source_edition` is the CCEL ANF03 download; `public_domain` is true on the
third-century death date basis. The same batch upserted the already-imported
Justin apologies because `--only-work Apology` is a substring match; their row
counts (68 and 15) and prose were unchanged.

---

## 9. Augustine, *Soliloquies* — shipped (book-level)

| Item | Measured value |
| --- | --- |
| Work | *Soliloquia* (386–387), NPNF1-07 |
| Edition | `https://www.ccel.org/ccel/s/schaff/npnf107/cache/npnf107.txt`, 3,204,445 bytes |
| Translator | the volume's own byline `translated by rev. charles c. starbuck, a.m., andover, mass.` |
| Rows | **2** |
| Books | **2** — printed `Book I.` and `Book II.` |
| Chapters | none printed; `chapter_number = 0` on both rows |
| Characters reconciled | 96,030 non-whitespace, non-underscore from `Book I.` to `Indexes`; **diff 0** |

### Structure evidence

NPNF1-07 prints `St. AUGUSTIN: two books of soliloquies.`, the Starbuck
byline, `Preface to Soliloquies.`, and then exactly two headings: `Book I.`
and `Book II.`. Inside the books the paragraphs are numbered (`1.`, `2.`, …),
but those are paragraph numbers, not chapter headings; the source prints no
`Chapter` ordinal at all. This pass therefore ships **book-level structure
only**: two rows, no invented chapter number, no preface row. The slice starts
at `Book I.` and ends at the generated `Indexes`, so the preface is excluded
from both rows rather than being misattributed to Book I.

### Tiling and character reconciliation

| Component | Characters |
| --- | ---: |
| Stored row bodies | 96,017 |
| Heading lines (`Book I.`, `Book II.`) | 13 |
| Rule lines (`___`) | 66 |
| **Non-whitespace, non-underscore total** | **96,030** |

### SQL verification

| book | chapter | chars in DB (with whitespace) | stored heading |
| ---: | ---: | ---: | --- |
| 1 | 0 | 52,974 | `Book I.` |
| 2 | 0 | 65,582 | `Book II.` |

Dry run: `would upsert 2 row(s)`; the import wrote 2 and pruned nothing.
`source_edition` is the CCEL NPNF1-07 download; `public_domain` is true on the
fourth/fifth-century death date basis.

### Reader

`sectionLabel` gains a Soliloquies branch that names the printed unit: `Book 1`
and `Book 2`, instead of the generic non-sectioned `Part N` or a fabricated
chapter. The work's catalogue entry marks it as a translation, so the reader
prints the Starbuck credit the volume supplies.

---

## 10. Richard Rolle, *The Fire of Love* — shipped

| Item | Measured value |
| --- | --- |
| Work | *Incendium Amoris*, in Richard Misyn's 1435 English translation |
| Edition | CCEL `rolle/fire` (`https://www.ccel.org/ccel/rolle/fire/cache/fire.txt`), 494,959 bytes; the title page prints `METHUEN & CO. LTD.`, `Second Edition … 1920`, and `Translated by Richard Misyn` |
| Translator | **Richard Misyn** (the edition's own title-page statement) |
| Rows | **42** |
| Books | **2** — printed `BOOK I` and `BOOK II` |
| Chapters | 30 / 12, each book restarting at `CHAPTER I` |
| Characters reconciled | 217,054 non-whitespace, non-underscore from `BOOK I` to the Explicit; **diff 0** |

### Structure evidence

The volume prints its own half-title `THE FIRE OF LOVE`, an Introduction by
Evelyn Underhill, then `BOOK I` / `BOOK II`, each followed by a rule and
chapters as `CHAPTER <roman>` with an all-caps title paragraph beneath. The
extractor gates on exactly two Book headings, on the chapter runs 30/12, and
on each run being consecutive from I. It keeps the all-caps title in the
stored heading (for example `CHAPTER I OF MAN'S TURNING TO GOD; AND WHAT HELPS
AND WHAT LETS HIS TURNING.`) and starts the body after it.

The work closes with its own Latin Explicit colophon
(`Explicit liber de Incendio Amoris …`). The extractor ends the slice at that
line, because the lines after it in the plain text are malformed HTML close
tags (`&lt;/div3&gt;` …) from the volume's conversion, not work text. Excluding
the colophon and those artefacts keeps the stored prose clean; the 42
chapters themselves are complete and character-accounted.

### Tiling and character reconciliation

| Component | Characters |
| --- | ---: |
| Stored row bodies | 216,587 |
| Heading lines (chapter ordinals plus their all-caps titles) | 467 |
| Rule lines (`___`) | 3,234 |
| **Non-whitespace, non-underscore total** | **217,054** |

### SQL verification

```sql
select book_number, count(*) rows, min(chapter_number) lo,
       max(chapter_number) hi, sum(length(full_text)) chars,
       count(*) filter (where length(btrim(coalesce(full_text,''))) = 0) empty
from historical_texts
where author = 'Richard Rolle' and work_title = 'The Fire of Love'
group by book_number order by book_number;
```

| Book | rows | chapters | chars in DB (with whitespace) | empty |
| ---: | ---: | --- | ---: | ---: |
| 1 | 30 | 1–30 | 171,240 | 0 |
| 2 | 12 | 1–12 | 95,303 | 0 |

Dry run: `would upsert 42 row(s)`; the import wrote 42 and pruned nothing.
`source_edition` is the CCEL Methuen download; the work is public domain and
the reader prints the Misyn translator credit the title page states.
## 11. Richard Rolle, *The Mending of Life* (2026-11-23)

The companion treatise in the same CCEL Methuen volume as *The Fire of Love*
(`https://www.ccel.org/ccel/rolle/fire/cache/fire.txt`, 494,959 bytes), in
Richard Misyn's 1434 English translation. The half-title `THE MENDING OF LIFE`
is followed by twelve printed chapters, each with an all-caps title paragraph,
and the work closes with its own colophon, `Thus endys the xij chapetyrs of
Richarde Hampole into englys translate be ffrere Richard Misyn … Anno domine
Millimo cccc xxxiiij.` The volume's `NOTES` apparatus begins after that colophon
and is not part of the work.

Measured source scope: 12 headings, `CHAPTER I`–`CHAPTER XII`, consecutive with
0 gaps and 0 duplicates. Slice runs from the first chapter to the closing
colophon. Character reconciliation: slice 55,372 chars, rows 55,091 + headings
281, **diff 0**. Every row is `book_number = 1`; the source prints no higher
book division for this treatise.

Dry run: `would upsert 12 row(s)`; the import wrote 12 and pruned nothing.
SQL verification:

| book | chapters | range | Σ chars | translators |
| ---: | ---: | :---: | ---: | :---: |
| 1 | 12 | 1–12 | 68,036 | 1 (`Richard Misyn`) |

No null `content_sha256` and no null `import_key`. `npx tsc --noEmit` clean;
174 section tests and 100 catalog/scope/identity tests green.

## 12. Julian of Norwich, *Revelations of Divine Love* (2026-11-23)

The CCEL plain text of this work (`julian/revelations/cache/revelations.txt`)
was deferred on 2026-11-23 because its chapter headings run to 86 but include
**two `CHAPTER LXXII` headings and no `CHAPTER LXXXII`** — an OCR defect, not
a printed structure. A different edition repairs it:

- Source: Project Gutenberg eBook **#52958**, `52958-0.txt`, fetched
  2026-11-23 from the PGLAF shard mirror
  (`https://gutenberg.pglaf.org/5/2/9/5/52958/52958-0.txt`; the main host
  answers 503).
- Edition: *Revelations of Divine Love*, "A version from the MS. in the
  British Museum edited by Grace Warrack", Methuen & Company, London, 1901.
  Warrack is the **editor**, not a translator; the catalog records no
  translator and the rows carry the source's "not stated in source" sentinel.
- Printed structure: 86 chapters, `CHAPTER I`–`CHAPTER LXXXVI`, **consecutive
  with 0 duplicates and 0 gaps**; each chapter carries the scribe's quoted
  title line, which is folded into the row heading. The work ends at the
  editor's `POSTSCRIPT BY A SCRIBE`; the front matter (contents, introduction)
  and the glossary after the postscript are excluded.

Character reconciliation: slice 259,776 chars, rows 258,835 + headings 941,
**diff 0**. Every row is `book_number = 1`; the printed work has no book
division beyond the chapter sequence.

Dry run: `would upsert 86 row(s)`; the import wrote 86 and pruned nothing.
SQL verification:

| book | rows | range | Σ chars | translator |
| ---: | ---: | :---: | ---: | :---: |
| 1 | 86 | 1–86 | 322,444 | `not stated in source` |

No null `content_sha256` and no null `import_key`. `npx tsc --noEmit` clean;
192 section/catalog tests green.

## 13. Anonymous, *The Cloud of Unknowing* (2026-11-23)

The earlier pass tried `anonymous/cloud/cache/cloud.txt` and got a 404, then
rejected the Internet Archive scans for broken Roman numerals. CCEL publishes
the same Underhill edition under a **different directory**,
`anonymous2/cloud`, and that plain text is clean:

- Source: `https://ccel.org/ccel/anonymous2/cloud/cache/cloud.txt`, fetched
  2026-11-23 (262,242 bytes on disk; 277,242 bytes over the wire).
- Edition: *A Book of Contemplation the which is called the Cloud of
  Unknowing*, "Edited from the British Museum MS. Harl. 674, With an
  Introduction by Evelyn Underhill", Second Edition, John M. Watkins, London,
  1922. Underhill is the **editor** of the Middle English text, not its
  translator; the catalog records `Evelyn Underhill (editor)` and the rows
  carry that credit.
- Printed structure: 75 chapters headed `HERE BEGINNETH THE FIRST CHAPTER`
  through `HERE BEGINNETH THE FIVE AND SEVENTIETH CHAPTER` (spelled ordinals,
  including `THE SIX AND FIFTIETH CHAPTER`). Sequence is consecutive, 0 gaps,
  0 duplicates. Each chapter's printed argument paragraph is folded into the
  row heading with a newline. The work ends at the CCEL `Indexes` apparatus,
  which is excluded.

The first 75-heading scan of the file missed one heading because that line is
indented three spaces while the others use two; the extractor matches any
leading whitespace, and the count gate now refuses a 74-heading file.

Character reconciliation: slice 152,734 chars, rows 141,165 + headings 11,569,
**diff 0**. Every row is `book_number = 1`.

Dry run: `would upsert 75 row(s)`; the import wrote 75 and pruned nothing.
SQL verification:

| book | rows | range | Σ chars | credit |
| ---: | ---: | :---: | ---: | :---: |
| 1 | 75 | 1–75 | 188,556 | `Evelyn Underhill (editor)` |

No null `content_sha256` and no null `import_key`.

## 14. Bede, *Ecclesiastical History of England* (2026-11-23)

The earlier deferral measured the CCEL `bede/history` plain text: Book I is
missing `CHAP. VII`, and Book V is missing chapters 6 and 23. A different
transcription repairs it:

- Source: Project Gutenberg eBook **#38326**, `38326-0.txt`, fetched
  2026-11-23 from `https://gutenberg.pglaf.org/3/8/3/2/38326/38326-0.txt`.
- Edition: *Bede's Ecclesiastical History of England: A Revised Translation
  with Introduction, Life, and Notes*, translated by **A. M. Sellar**, George
  Bell and Sons, London, 1907.
- Printed structure: five books (`BOOK I`–`BOOK V`) with 34, 20, 30, 32 and
  24 chapters respectively — **140 chapters**, each with a printed
  `Chap. I.`–`Chap. XXIV.` heading carrying its own title. Every book's run is
  consecutive with 0 gaps and 0 duplicates. Book I's first row carries the
  `BOOK I` heading; no chapter is invented for a missing unit. The work ends
  at the later hand's `CONTINUATION`, which is not Bede's Book V; the
  chronological recapitulation and Bede's autobiographical colophon remain in
  Book V chapter XXIV, where the edition prints them.

Character reconciliation: slice 530,035 chars, rows 513,878 + headings 16,157,
**diff 0**.

Dry run: `would upsert 140 row(s)`; the import wrote 140 and pruned nothing.
SQL verification:

| book | rows | range | Σ chars |
| ---: | ---: | :---: | ---: |
| 1 | 34 | 1–34 | 122,333 |
| 2 | 20 | 1–20 | 100,423 |
| 3 | 30 | 1–30 | 133,339 |
| 4 | 32 | 1–32 | 144,701 |
| 5 | 24 | 1–24 | 145,423 |

No null `content_sha256` and no null `import_key`; every row names A. M.
Sellar as translator.

## 15. Phase C reader audit and remaining deferrals (2026-11-23)

### Reader verification

- `npx tsc --noEmit` clean; `npx vitest run` **247 files / 3,806 tests**
  green.
- Sitemap measured from a local production-shaped server and then from
  production: **26,802** `<loc>`, all unique — 14,407 lexicon surfaces + 4,335
  other listing/chapter/static surfaces + 86 author/work pages (28 authors +
  58 works) + 7,974 historical-work book/chapter/article units.
- Crawled **57** newly advertised work and chapter URLs (Julian 15, Cloud 15,
  Bede 15, Mending 12): every one returned **200**, with a self-referential
  canonical, the page's own URL in JSON-LD, and a non-empty title. The four new
  work-root pages were checked separately for the same three properties.
- `/explore`, `/scholar`, `/scholar/historical-texts` and the new author hubs
  (`julian-of-norwich`, `anonymous`, `bede`, `richard-rolle`) return 200; the
  explore surface lists the new works under their authors and eras.
- Responsive check on Bede Book I chapter 7 (the restored chapter the CCEL
  transcription drops): at a 320 px emulated viewport the document and body
  scroll widths both equal `innerWidth` (320), so there is no horizontal
  overflow; the 320 px screenshot shows the chapter heading, book/chapter
  selectors and navigation intact.
- Production deployment for the final docs commit (`b15c8ab`) is **READY**.

### Remaining deferrals, re-measured

- **Chrysostom, *Homilies on Matthew***. Two further transcriptions were
  measured. The CCEL plain text (`npnf110`) lacks headings 20 (it prints
  `Homily XX. [883]` in a variant form), 53, 54, 58 and 79. The Internet
  Archive ABBYY scan of the same NPNF volume (`HomiliesOnTheGospelOfSt.Matthew`,
  2,500,823 bytes) prints 89 of 90 headings but **has no `HOMILY LVIII`**:
  homily LVII runs into `HOMILY LIX` with no LVIII heading. A second IA scan
  (`saintchrysostomh0000john`, 1888) has heavier OCR damage and only 9 exact
  `HOMILY` headings. No measured transcription prints all 90 headings, so the
  work stays deferred rather than inventing LVIII.
- **Bernard of Clairvaux, *Sermons on the Song of Songs***. CCEL's bibliography
  lists the title as **Wanted** (no text), and the only plain-text Bernard
  download is the selected *Letters* (John Hodges, 1904). The Internet Archive
  search for *Cantica Canticorum* / *Sermons on the Song of Songs* returns the
  Latin editions (Mabillon/Migne) but no English Eales translation text.
  Deferred: no public-domain English transcription with printed sermon numbers.
- **Origen, *On First Principles***. Re-confirmed from the inherited
  measurement: CCEL `anf04` prints Book III twice (Jerome's fragments and
  Rufinus's version, each restarting at `Chapter I`), and the Gutenberg volume
  interleaves `FROM THE LATIN` / `FROM THE GREEK` text. A single
  `(book, chapter)` key would have to merge or duplicate Book III, so the work
  stays deferred.
- **Athanasius, *Life of Antony***. The NPNF2-04 text is continuous prose; its
  only `§` numbers are in the printed table of contents, not in headings.
  Book-level structure is not printed for this Life, so there is nothing
  truthful to key on.
