# Library integrity sweep — 2026-11-23 (continued 2026-11-24)

Read-only sweep across every `public.historical_texts` row after the per-work
deep-structure passes, then the unambiguous repairs it found and the deepening
of Athanasius' *On the Incarnation*. Everything below was measured against the
live project (`quxkresmbyfgfzaemadj`, PostgreSQL 17.6) with the Supabase MCP
`execute_sql` tool; no `POSTGRES_URL` connection was attempted.

Census at the start of the sweep: **9,375 rows, 63 works, 32 authors**
(the 9,078 chapter-level units plus the Summa's 3,120 articles; the work, not
the article, is the unit of the table's 63 title groups).

Row count across this pass:

| Change | Rows |
| --- | ---: |
| Start of sweep | 9,375 |
| *On the Incarnation*: 10 in-copyright C.S.M.V. rows replaced by 57 NPNF2-04 sections | 9,422 |
| Quarantined *Summa Contra Gentiles* appendix rows (`prose_length = 0`, books 89–104) deleted | 9,406 |

## A.1 Structural integrity per work

For every work: row count, distinct
`(book_number, chapter_number, section_number)` coordinates, book range, chapter
range, rows under 60 non-space characters, and rows still carrying furniture
tokens (`file:///`, `Index of Scripture`, `[Illustration]`).

- **Collisions: 0.** `count(*) = count(distinct coordinates)` for all 63 works.
- **Missing intermediate chapters: 0.** A `generate_series` probe over every
  work that has chapter 1..N found no absent chapter between the work's first
  and last printed chapter. The single apparent hole, *Confessions* XIII
  between 35 and 37, is the printed Outler division: the edition prints 35,
  then 37, then 38 and its sections 50–53 are continuous, so no text is absent.
- **Book-level works** (chapters `0-0`) are intentional: Bunyan's two works,
  Luther's *Table Talk* (40 chunks) and the *Summa Contra Gentiles* (88 chunks)
  were imported as whole-volume chunks because their sources print no chapter
  headings. They are candidates for Phase C/D deepening, not defects.

| Author | Work | Rows | Coords | Books | Chapters | <60 nws | Furniture |
| --- | --- | ---: | ---: | --- | --- | ---: | ---: |
| Anonymous | The Cloud of Unknowing | 75 | 75 | 1-1 | 1-75 | 0 | 0 |
| Anselm of Canterbury | Cur Deus Homo | 48 | 48 | 1-2 | 0-25 | 0 | 0 |
| Anselm of Canterbury | Monologium | 80 | 80 | 1-1 | 0-79 | 0 | 0 |
| Anselm of Canterbury | Proslogion | 27 | 27 | 1-1 | 0-26 | 0 | 0 |
| Athanasius | Four Discourses Against the Arians | 31 | 31 | 1-4 | 0-30 | 0 | 0 |
| Athanasius | Life of Antony | 94 | 94 | 1-1 | 1-94 | 0 | 0 |
| Athanasius | On the Incarnation | 57 | 57 | 1-1 | 1-57 | 0 | 0 |
| Augustine of Hippo | City of God | 683 | 683 | 1-22 | 0-54 | 0 | 0 |
| Augustine of Hippo | Confessions | 288 | 288 | 1-13 | 0-43 | 0 | 0 |
| Augustine of Hippo | Enchiridion | 34 | 34 | 1-1 | 0-33 | 0 | 0 |
| Augustine of Hippo | Homilies on the First Epistle of John | 11 | 11 | 1-1 | 0-10 | 0 | 0 |
| Augustine of Hippo | On Christian Doctrine | 154 | 154 | 1-4 | 0-42 | 0 | 0 |
| Augustine of Hippo | On the Trinity | 237 | 237 | 1-15 | 0-28 | 0 | 0 |
| Augustine of Hippo | Soliloquies | 2 | 2 | 1-2 | 0-0 | 0 | 0 |
| Augustine of Hippo | Tractates on the Gospel of John | 124 | 124 | 1-1 | 1-124 | 0 | 0 |
| Barnabas | The Epistle of Barnabas | 21 | 21 | 1-1 | 1-21 | 0 | 0 |
| Basil the Great | On the Holy Spirit | 31 | 31 | 1-1 | 0-30 | 0 | 0 |
| Bede | Bede's Ecclesiastical History of England | 140 | 140 | 1-5 | 1-34 | 0 | 0 |
| Bernard of Clairvaux | On Loving God | 16 | 16 | 1-1 | 0-15 | 0 | 0 |
| Blaise Pascal | Pensées | 937 | 937 | 1-14 | 0-923 | 57 | 0 |
| Boethius | The Consolation of Philosophy | 5 | 5 | 1-1 | 1-5 | 0 | 0 |
| Boethius | The Trinity is One God Not Three Gods | 7 | 7 | 1-1 | 0-6 | 0 | 0 |
| Clement of Rome | The First Epistle of Clement to the Corinthians | 59 | 59 | 1-1 | 1-59 | 0 | 0 |
| Cyprian of Carthage | The Epistles of Cyprian | 82 | 82 | 1-1 | 1-82 | 0 | 0 |
| Cyprian of Carthage | The Treatises of Cyprian | 12 | 12 | 1-1 | 1-12 | 0 | 0 |
| Gregory the Great | Pastoral Rule | 66 | 66 | 1-4 | 0-40 | 1 | 0 |
| Irenaeus of Lyons | Against Heresies | 173 | 173 | 1-5 | 0-41 | 0 | 0 |
| Jeremy Taylor | Holy Living | 27 | 27 | 1-4 | 0-10 | 1 | 0 |
| John Bunyan | Grace Abounding | 16 | 16 | 1-16 | 0-0 | 0 | 0 |
| John Bunyan | The Pilgrim's Progress | 16 | 16 | 1-16 | 0-0 | 0 | 0 |
| John Calvin | Commentary on Genesis | 51 | 51 | 1-1 | 0-50 | 0 | 0 |
| John Calvin | Commentary on Romans | 34 | 34 | 1-2 | 0-16 | 1 | 0 |
| John Calvin | Commentary on the Book of Psalms | 155 | 155 | 1-5 | 0-150 | 0 | 0 |
| John Calvin | Commentary on the Gospel According to John | 22 | 22 | 1-1 | 0-21 | 0 | 0 |
| John Calvin | Institutes of the Christian Religion | 84 | 84 | 1-4 | 0-25 | 0 | 0 |
| John Chrysostom | Homilies on Hebrews | 35 | 35 | 1-1 | 0-34 | 0 | 0 |
| John Chrysostom | Homilies on John | 88 | 88 | 1-1 | 1-88 | 0 | 0 |
| John Henry Newman | An Essay in Aid of a Grammar of Assent | 10 | 10 | 1-2 | 1-10 | 0 | 0 |
| John Henry Newman | An Essay on the Development of Christian Doctrine | 13 | 13 | 1-2 | 0-12 | 0 | 0 |
| John Henry Newman | Apologia pro Vita Sua | 9 | 9 | 1-1 | 1-9 | 0 | 0 |
| John Henry Newman | Parochial and Plain Sermons, Vol. VII | 18 | 18 | 1-1 | 1-18 | 0 | 0 |
| John Henry Newman | Parochial and Plain Sermons, Vol. VIII | 18 | 18 | 1-1 | 1-18 | 0 | 0 |
| John Henry Newman | The Idea of a University | 20 | 20 | 1-2 | 0-10 | 0 | 0 |
| John Owen | The Death of Death in the Death of Christ | 32 | 32 | 1-4 | 0-11 | 0 | 0 |
| John Wesley | Sermons on Several Occasions | 141 | 141 | 1-5 | 1-141 | 0 | 0 |
| Jonathan Edwards | Freedom of the Will | 32 | 32 | 1-4 | 1-13 | 0 | 0 |
| Jonathan Edwards | Religious Affections | 27 | 27 | 1-3 | 0-12 | 0 | 0 |
| Jonathan Edwards | Sinners in the Hands of an Angry God | 2 | 2 | 1-1 | 1-2 | 0 | 0 |
| Julian of Norwich | Revelations of Divine Love | 86 | 86 | 1-1 | 1-86 | 0 | 0 |
| Justin Martyr | Dialogue with Trypho | 142 | 142 | 1-1 | 1-142 | 0 | 0 |
| Justin Martyr | The First Apology | 68 | 68 | 1-1 | 1-68 | 0 | 0 |
| Justin Martyr | The Second Apology | 15 | 15 | 1-1 | 1-15 | 0 | 0 |
| Martin Luther | Commentary on Galatians | 7 | 7 | 1-1 | 0-6 | 0 | 0 |
| Martin Luther | Table Talk | 40 | 40 | 1-40 | 0-0 | 0 | 1 → 0 |
| Mathetes | The Epistle of Mathetes to Diognetus | 12 | 12 | 1-1 | 1-12 | 0 | 0 |
| Origen | Against Celsus | 623 | 623 | 1-8 | 0-99 | 0 | 0 |
| Richard Rolle | The Fire of Love | 42 | 42 | 1-2 | 1-30 | 0 | 0 |
| Richard Rolle | The Mending of Life | 12 | 12 | 1-1 | 1-12 | 0 | 0 |
| Tertullian | Apology | 50 | 50 | 1-1 | 1-50 | 0 | 0 |
| Thomas à Kempis | The Imitation of Christ | 115 | 115 | 1-4 | 0-59 | 0 | 0 |
| Thomas Aquinas | Summa Contra Gentiles | 88 | 88 | 1-88 | 0-0 | 0 | 1 → 0 |
| Thomas Aquinas | Summa Theologica | 3738 | 3738 | 1-5 | 0-189 | 0 | 0 |
| William Law | A Serious Call to a Devout and Holy Life | 24 | 24 | 1-1 | 1-24 | 0 | 0 |

The table is post-repair: the two furniture columns show `before → after` for
the two works that had apparatus rows. *Summa Contra Gentiles* book 88 still
matches the furniture regex on the words "Index of Scripture" inside a
translator's note; the row is prose, not an index (the 16 apparatus rows that
did carry `file:///` lists were deleted).

## A.2 Empty and near-empty bodies

`prose_length` is only populated on 18 legacy rows; the sweep therefore
measured the stored text itself. 1,060 rows hold fewer than 400 non-space
characters. That is not 1,060 defects: the two large sources of short rows are
the printed section openings of Pascal's *Pensées* (937 rows; the 14 `SECTION`
openings and the 923 thoughts, of which 57 are genuinely under 60 characters)
and the question/argument openings of the Summa and *City of God* (chapter 0
rows that hold the printed argument).

Rows under 60 non-space characters were inspected one by one. Every one is a
printed unit, not furniture: a `SECTION` opening, a one-line Pensée
(e.g. 318 "He has four lackeys", 51 "Sceptic, for obstinate"), a printed part
title (Gregory, *Pastoral Rule* II; Jeremy Taylor, *Holy Living* II), or
Calvin's printed half-title "A TRANSLATION OF CALVIN'S VERSION OF THE EPISTLE
TO THE ROMANS". **No empty, NULL or heading-only row was found.**

## A.3 Duplicate content

`content_sha256` groups with more than one row: **0 groups, 0 extra rows**, both
before and after this pass. No cross-work duplicate exists, so no shared front
matter is stored twice either.

## A.4 Furniture and machine text

Three rows matched the furniture patterns at the start of the sweep:

1. **Martin Luther, *Table Talk*, book 40** (10,261 chars). The chunk holds
   real table-talk prose, then `Indexes` / `Index of Scripture References` and
   54 numbered `file:///ccel/l/luther/tabletalk/...` pointer lines. The generic
   chunker cannot split a printed chunk, so the appendix is retained in
   `full_text` and `prose_length` was measured at **4,116** (the character
   before `Indexes`). The reader now renders only the prose; `full_text` is
   untouched, so setting `prose_length` back to NULL restores the raw row.
2. **Thomas Aquinas, *Summa Contra Gentiles*, books 89–104** (16 rows). These
   were legacy appendix chunks: Greek/Latin note apparatus (89–90), an index of
   names (91), and 13 pure `file:///` link lists (92–104). All carried
   `prose_length = 0`, so the reader and sitemap already excluded them; they
   were **deleted** (16 rows), and the work now ends at book 88. No advertised
   URL and no readable row changed.
3. **Calvin's commentaries** carry a `[1]http://www.ccel.org` provenance link in
   the front-matter chunk (book 1 / chapter 0). That is the edition's own title
   page, not leaking body furniture; left as is.

No heading in any work contains `file:///`, `Indexes`, `Index of Scripture`,
`[Illustration]`, an `http://` dump, repeated rule lines or OCR debris beyond
the two works above.

## A.5 Translator and edition consistency

Every work has **one** translator and **one** edition except six intentional
multi-volume works, each with a single translator across its volumes:

| Work | Editions | Translator |
| --- | ---: | --- |
| City of God | 2 (Dods Vol. I #45304, Vol. II #45305) | Marcus Dods |
| Origen, Against Celsus | 2 (Vol. I #70561, Vol. II #70693) | Frederick Crombie / John Patrick (Cairns revision) |
| Calvin, Commentary on Genesis | 2 (Vol. I, Vol. II) | John King |
| Calvin, Commentary on John | 2 (Vol. I, Vol. II) | William Pringle |
| Calvin, Institutes | 2 (Vol. I #45001, Vol. II #64392) | John Allen |
| Calvin, Psalms | 5 (Vol. I–V) | James Anderson |

One sentinel contradiction was found and fixed. **Athanasius, *Four Discourses
Against the Arians*** recorded `translator = "not stated in source"`, but the
NPNF2-04 introduction to the work says: "The translation which follows is that
of Cardinal Newman, published in 1844 (the year before his secession), in the
Oxford Library of the Fathers", and that "translation and notes alike have been
touched by the present editor with a reverent and a sparing hand" — the editor
being Archibald Robertson, whose preface is printed in the same volume. The 31
rows now read **"John Henry Newman (revised by Archibald Robertson)"**, and the
catalog source records the same string so a re-import cannot regress it.

The remaining `"not stated in source"` values are correct: they are English
originals (Bunyan, Owen, Wesley, Edwards, Law, Taylor) or CCEL/Gutenberg
editions whose front matter genuinely names no translator (*On Christian
Doctrine*, *On Loving God*). No work was found where the edition names a
translator and the row still says otherwise.

## A.6 Reader reachability

Before this pass: **195 / 195** sampled URLs returned HTTP 200 with no canonical
mismatch — all 32 author pages, all 63 work pages, and 100 section/chapter pages
weighted to the largest works (Summa, City of God, Against Celsus, Pensées,
Calvin's Psalms). The sample was drawn from the live
`https://www.veritasapp.au/sitemap.xml`.

The post-pass re-measurement is recorded in the deploy section below, because
the sitemap is generated from the database and only changes after the new image
is live.

## A.7 Non-whitespace character spot-reconciliation

Ten works across the library were re-derived from their public-domain source
through the repo's own parser (`scripts/tmp/probe-char-reconcile.ts`) and
compared with the stored total. `rowTextNws` is the sum of every stored row's
non-space characters; `parsedTextNws` is the parser's text before row headings
are added.

| Work | Stored nws | Source nws | Difference | Accounted for by |
| --- | ---: | ---: | ---: | --- |
| Confessions (Outler) | 581,940 | 581,940 | 0 | rows equal the source region exactly |
| On Christian Doctrine | 300,975 | 300,953 | +22 | three synthetic contents labels inserted by the extractor |
| Life of Antony | 117,092 | 116,255 | +837 | 94 synthetic `Section N` headings (72 + 765 characters) |
| Four Discourses | 689,724 | 689,724 | 0 | rows equal the source region exactly |
| Summa Theologica | 11,937,604 | — | 0 prose | the source region carries 249,018 characters of CCEL rule lines, which `cleanBody` strips |
| **On the Incarnation (NPNF2-04)** | **133,115** | **132,830** | **+285** | 57 × `§N.` → `Section N` (+5 each); title line kept, no text lost |
| Table Talk | 640,158 | 640,158 | 0 | 40 chunks exactly |
| Pensées | 435,969 | 427,639 | +8,330 | 923 synthetic `Pensée N` headings |
| The Imitation of Christ | 282,624 | 276,490 | +6,134 | printed book/chapter headings |
| The Consolation of Philosophy | 197,909 | 197,880 | +29 | five synthetic `Book N` headings |

The source column is the non-space count of the printed region the extractor
slices (from the work's own title or first printed heading to the next work's
boundary), with rule lines excluded. Every difference is a heading the reader
needs and the source prints elsewhere: no prose character is unaccounted for.

## C. Deepening: Athanasius, *On the Incarnation*

The work had 10 rows from the CCEL standalone `athanasius/incarnation` text: one
37-character title row and nine `Chapter 1`–`Chapter 9` rows (147k chars). That
edition prints no translator; its chapter titles ("Creation and the Fall",
"The Divine Dilemma") and its wording ("In our former book we dealt fully
enough…") are the **1944 C.S.M.V. translation by a Religious of C.S.M.V.**, not
a public-domain text. CCEL's "Public Domain" label is wrong for the
translation, so the rows were withdrawn under the public-domain rule.

Replacement: **NPNF2-04 (Schaff & Wace, 1892)**, the Robertson revision. The
volume prints the work's own title block at "On the Incarnation of the Word.",
then exactly **57 headings `§1.`–`§57.`** in order, then the next work
("Depositio Arii.") as the hard end boundary. The introduction to the work
states the translator: "printed in 1885 (D. Nutt, second edition, 1891) by the
editor of this volume" — Archibald Robertson — and that the analytical headings
prefixed to each section are his.

| Measure | Value |
| --- | ---: |
| Old rows pruned | 10 |
| New rows | 57 |
| Chapters | 1–57, no gap |
| Translator | Archibald Robertson |
| Source edition | CCEL: ccel.org/ccel/schaff/npnf204 |
| Stored non-space characters | 133,115 |
| Source non-space characters (before `Depositio Arii.`) | 132,830 |
| Difference | +285 = 57 × 5 (synthetic `Section N` headings) |

Import path: `npx tsx scripts/import-ccel-texts.ts --batch --only-work "On the
Incarnation" --force --prune-stale`; it reported "pruned 10 stale/legacy row(s);
upserted 57 row(s)". A fresh check for the withdrawn translation's distinctive
strings (`In our former book we dealt`, `Creation and the Fall`) returns 0 rows.
The extractor is `npnf204-incarnation` (`scripts/lib/ccel/sections.ts`), with
unit tests for the 57-section slice, the preserved title/summary text, the
+5-per-row census and four fail-closed cases.

Reader effect: the work's nine chapter URLs become 57 section URLs. Old
`chapter-1`…`chapter-9` links are retired; the work page and the new
`chapter-1`…`chapter-57` links are advertised from the sitemap after deploy.

## D. Origen, *On First Principles* — the Rufinus recension in ANF04

The work had been deferred because CCEL's standalone `origen/de_principiis`
text and Project Gutenberg #70561 print Books III and IV as **parallel columns**
(the Rufinus Latin recension beside the Greek fragments), so there is no single
recension to tile. ANF04 (*Ante-Nicene Fathers*, vol. 4, Schaff 1885) prints the
whole work in one column from Rufinus' Latin, translated by **Rev. Frederick
Crombie**: the printed title block "Origen De Principiis.", a Preface, and four
books with the printed chapter rubric `Chapter I.--` through the printed numbers.

| Measure | Value |
| --- | ---: |
| Printed books | I–IV |
| Printed chapters | I: 8, II: 11, III: 6, IV: 1 |
| Extra printed units | Preface (book 1, chapter 0), Rufinus' Preface to Book III (book 3, chapter 0) |
| Rows imported | 28 |
| Distinct coordinates | 28 |
| Duplicate Greek chapters skipped | 2 (Book III ch. I; Book IV ch. I, each headed `Translation from the Greek.`) |
| Stored non-space characters | 492,677 |
| Source region non-space characters (`Origen De Principiis.` → `Origen Against Celsus.`) | 676,188 |
| Difference | −183,511 = 179,231 chars in the two skipped Greek doublets + 5,610 chars of CCEL rule lines − 1,330 chars of synthetic row headings |

The two Greek blocks are labelled in the volume itself, so nothing is inferred:
Book III prints `Translation from the Greek.` above the repeated `Chapter I.--`,
and Book IV prints the same rubric before its repeated chapter. The extractor
(`anf04-first-principles`, `scripts/lib/ccel/sections.ts`) keeps the first
occurrence of a repeated chapter number only when a `Translation from the Greek.`
rubric sits immediately above it, and fails closed otherwise; it also asserts 4
book headings, 8/11/6/1 chapters, and the Rufinus preface inside Book III.

Import path: `npx tsx scripts/import-ccel-texts.ts --batch --only-work "On First
Principles" --force --prune-stale`; it upserted 28 rows and pruned nothing (the
work had no prior rows). Work: Origen, *On First Principles*, translator Rev.
Frederick Crombie, source edition `CCEL: ccel.org/ccel/schaff/anf04`, source URL
`https://www.ccel.org/ccel/s/schaff/anf04/cache/anf04.txt`, 1885, public domain.
Unit tests cover the book/chapter census, the two skipped Greek doublets, the
Rufinus preface placement, character reconciliation against the source slice,
and fail-closed cases for missing headings or an unexpected duplicate without
the rubric (`tests/historical/sections.test.ts`); `anf04.txt` is added to the
verified-source list in `tests/historical/source-identity.test.ts`.

## E. Phase B measurements recorded as deferrals

- **Richard Hooker, *Of the Laws of Ecclesiastical Polity*.** Project
  Canterbury (`anglicanhistory.org/hooker/`) hosts the 1876 Keble text, Books
  I–VIII, but as **image-only page PDFs**: `1/197-207.pdf` is a 6-page scan with
  0 extractable text characters. archive.org's Keble/Walton scans
  (`worksthatlearne01hookgoog`, `worksthatlearne00hookgoog`, 1874;
  `worksofthatlear01hookuoft`, 1820; `worksmrrichardh02waltgoog`, 1821) OCR the
  body as double-spaced running text with the printed page header folded into
  each line (`BOOK I. I. xxE that goeth about…`) and **do not capture a single
  `CHAP.` rubric** — `grep -c '^ *CHAP'` is 0 in both 1874 volumes. Book
  boundaries are recoverable (8 in the volume contents), chapter numbers are
  not. Deferred: no public-domain source yet found that pairs all eight books
  with machine-readable printed chapter numbers.
- **Bernard of Clairvaux, *Sermons on the Song of Songs*.** The Eales
  translation (1889) exists as archive.org `LifeAndWorksOfSaintBernardV4_djvu.txt`
  (2,097,939 bytes) and `LifeWorksOfSBernardClairvauxV4` (2,087,239 bytes). Both
  are Google scans: 84/86 headings match `SERMON <roman>.` exactly, and the two
  misses are OCR corruptions of the heading itself (`SERMON  XXI V.i` for XXIV,
  `SERMON  XXVI.1` for XXVI); the body is double-spaced with page headers and
  running numbers inside the prose. The archive.org search for another Bernard
  Song-of-Songs edition returns only a French manuscript fragment. Deferred
  pending a cleaner transcription; the printed sermon numbers themselves are
  1–86 with no gap (measured by normalising the two damaged headings).

## F. Phase B re-measurements (2026-11-24)

Each deferral was retried at the source, not inferred from the earlier note.

- **Richard Hooker, *Of the Laws of Ecclesiastical Polity*.** Project
  Canterbury does host the complete 1876 Keble text under
  `anglicanhistory.org/hooker/1/`–`/8/`, but each unit is an image-only PDF
  (Book I is nine files of ~6 pages; `1/197-207.pdf` yields **0 text characters**
  through `pypdf`). Internet Archive's Keble/Walton scans
  (`worksthatlearne01hookgoog` and `worksthatlearne00hookgoog`, 1874;
  `worksofthatlear01hookuoft`, 1820; `worksmrrichardh02waltgoog`, 1821) OCR the
  body as double-spaced running text and **capture no `CHAP.` rubric at all** —
  `grep -cE '^ *CHAP'` returns 0 in both 1874 volumes. Book headings survive
  (`BOOK I.`–`BOOK VIII.`), chapter ordinals do not. No public-domain source
  found pairs all eight books with machine-readable printed chapter numbers.
- **Bernard of Clairvaux, *Sermons on the Song of Songs*.** Eales 1889 exists as
  archive.org `LifeAndWorksOfSaintBernardV4_djvu.txt` (2,097,939 bytes) and
  `LifeWorksOfSBernardClairvauxV4_djvu.txt` (2,087,239 bytes). Both are Google
  scans. Normalising the roman numerals finds **84 of 86** headings; the two
  misses are the heading itself mis-OCR'd (`SERMON  XXI V.i` for XXIV,
  `SERMON  XXVI.1` for XXVI), and the body is double-spaced with running page
  headers inside the prose. An archive.org search for another English edition
  returns only a French manuscript fragment
  (`fragment_201605`). Deferred on transcription quality, not on the printed
  sermon numbers, which run 1–86 continuously.
- **John Chrysostom, *Homilies on Matthew*.** CCEL's plain text prints
  `Homily I.`–`Homily XC.` but only **86 structural divisions**; CCEL's own XML
  (`npnf110.xml`) confirms `<div2 type="Homily" n="I">`–`n="LXXXVI"` with the
  in-body printed labels drifting upward to `Homily XC.` (for example the div
  numbered LIII opens `Homily LV.`). Four printed homily boundaries (XX, LIII,
  LIV, LVIII/LXXIX among the damaged runs) are therefore absent from the
  transcription, and no contiguous 90-homily run exists. The 1888 archive.org
  scan `saintchrysostomh0000john_djvu.txt` has a full 90-homily table of
  contents but OCRs the body headings (`Homity LIII.`, `HomMILy LXXIX.`).
  Deferred: an import would have to invent four boundaries or misnumber the
  rest.
- **Gregory the Great, *Moralia in Job*.** The complete 1844–1850 Oxford
  translation (Library of the Fathers) **was located** in four archive.org
  volumes: `18ALibraryOfFathersOfTheHolyCatholicV18` (Books I–X),
  `21ALibraryOfFathersOfTheHolyCatholicV21` (XI–XXII),
  `moralsonbookofjo00greg` (XXIII–XXIX) and
  `31ALibraryOfFathersOfTheHolyCatholicV31` (XXX–XXXV). All four print the book
  headings (`BOOK I.`–`BOOK XXXV.`), but all four are Google double-spaced OCR
  with page numbers, `Digitized by Google`, running heads and marginal scripture
  citations inside the prose (`Job 30,`, `2 Pet. 2,`); the volume for Books
  XXIII–XXIX additionally OCRs `Joh` for Job and `slated` for stated. Books are
  recoverable; a clean body is not. No non-OCR transcription located (CCEL's
  `/ccel/gregory/moralia` is 404, Gutenberg is unreachable/503). Deferred on
  text quality.
- **Luther, *The Bondage of the Will*; *The Large Catechism*.** Re-checked:
  CCEL's Cole *bondage* prints descriptive subheadings with no consecutive
  numbered chapters, and *largecat* prints five unnumbered part headings with
  the commandments inline and unnumbered. Nothing changed; still deferred.

## G. Phase C re-measurement: Augustine, *Soliloquies*

The work remains two book-level rows because **no public-domain edition checked
prints chapter divisions**. NPNF1-07's XML (`npnf107.xml`) has
`<div1 title="Two Books of Soliloquies.">` with only `Title Page`, `Preface`,
`Book I` and `Book II` beneath it, and the slice contains **0** occurrences of
the word `Chapter`. Rose Elizabeth Cleveland's 1910 translation
(`soliloquiesstau00clevgoog`) also prints only `BOOK I`/`BOOK II` (OCR
`BOOK  n`), numbering paragraphs `1.`, `2.` inside each book, not chapters. No
chapter headings exist to import, so the two rows stay. Athanasius' *Four
Discourses* was already deepened to 31 rows (30 chapters across Discourses
I–III plus Discourse IV's chapter-0 row) in the preceding pass.

## H. Phase D: Theologia Germanica (Winkworth, 1893)

A new work, `Theologia Germanica`, from CCEL's `anonymous/theologia` plain-text
download. The title page prints **"Translated from the German by Susanna
Winkworth"**, the edition is the 1893 Golden Treasury printing (first published
1874; reprinted 1901 and 1907), and the text is marked public domain by CCEL.

| Measure | Value |
| --- | ---: |
| Printed chapters | 54 (`CHAPTER I`–`CHAPTER LIV`) |
| Gaps / duplicates | 0 / 0 |
| Rows imported | 54 |
| Distinct coordinates | 54 (book 1, chapters 1–54) |
| Stored non-space characters | 137,165 |
| Source region non-space characters (half-title → `Indexes`) | 142,727 |
| Rule-line characters stripped | 5,544 |
| Half-title line not stored | 18 |
| Reconciliation | 142,727 − 5,544 − 18 = **137,165** exactly |

The slice begins at the half-title `Theologia Germanica` immediately before
Chapter I (the same words occur on the title page, so the extractor takes the
last occurrence before the chapter run) and ends at the volume's `Indexes`
apparatus. Kingsley's preface and Bunsen's letter are editorial front matter and
are not part of the work. Each row's heading is the printed `CHAPTER N` plus the
chapter's own title paragraph; no heading is invented.

Import path: `npx tsx scripts/import-ccel-texts.ts --batch --only-work
"Theologia Germanica" --force --prune-stale`; it reported "pruned 0 stale/legacy
row(s); upserted 54 row(s)". Extractor `theologia-germanica`
(`scripts/lib/ccel/sections.ts`) fails closed on a missing/duplicate chapter, a
missing printed title paragraph, an empty body, a missing `Indexes` boundary or
an unclaimed printed line. Tests are in `tests/historical/sections.test.ts`; the
download is in the verified list in `tests/historical/source-identity.test.ts`
and the scope fixture in `tests/historical/source-scope.test.ts`.

## I. Final census after Phases B–D (2026-11-24)

| Measure | Start of sweep | After this pass |
| --- | ---: | ---: |
| Rows | 9,375 | **9,488** |
| Works | 63 | **65** |
| Authors | 32 | **32** |
| Rows with `prose_length = 0` | 16 (quarantined appendix) | **0** |

Additions: Origen, *On First Principles* (28 rows; ANF04, Crombie) and the
anonymous *Theologia Germanica* (54 rows; CCEL, Winkworth 1893). Replacement:
Athanasius, *On the Incarnation* (10 in-copyright rows → 57 NPNF2-04 sections).
Removal: the 16 quarantined *Summa Contra Gentiles* appendix rows. No other
work's row set changed.

Sitemap measured against production after deployment:
**28,165 unique `<loc>`**, up from 28,034 by exactly **131** = Origen's 28 unit
paths + 1 work page + Theologia's 54 unit paths + 1 work page + the 47 net new
*On the Incarnation* section paths. Spot-checked live: the two new work pages,
Theologia 1/1 and 1/54, Origen 3/0 (the Rufinus preface), and *On the
Incarnation* 1/57 all return 200. `npx tsc --noEmit` clean; `npx vitest run`
251 files / 3,848 tests green. Deployment `dpl_Dm7mhqwt3yYBzZBwWfpttzDUWR94`
(commit `3a7cdcc`) is READY on production.

## J. Phase D candidates measured and deferred (2026-11-24)

- **Thomas Watson, *A Body of Divinity*.** CCEL's `watson/divinity` download
  (1,127,241 bytes) prints a Spurgeon memoir and then continuous exposition: it
  carries **0** `CHAPTER`/`CHAP` headings and **0** `Quest. N` headings for the
  Westminster Catechism questions it expounds. The only ordinal markers are
  inline proposition numerals inside paragraphs (`I. It is the duty of
  Christians to be settled…`), which are not section boundaries. Deferred: no
  printed division to import.
- **Thomas Watson, *The Beatitudes*.** CCEL's `watson/beatitudes` download
  (928,985 bytes) likewise prints **0** `CHAPTER`/`SERMON` headings and **0**
  numbered sermon divisions; the beatitudes are expounded in continuous prose.
  Deferred.
- **Stephen Charnock, John Flavel, Walter Hilton, Richard Baxter** author pages
  were probed (`ccel.org/ccel/{charnock,baxter,flavel,hilton}` all 200) but they
  carry only encyclopedia entries or no work text; every direct work path tried
  (`charnock/attributes`, `charnock/existence`, `baxter/saintsrest`,
  `baxter/rest`, `flavel/providence`, `hilton/scale`, `hilton/scala`) answered
  404. No public-domain sliceable text at CCEL for these.
