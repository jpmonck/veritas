# Reader polish: the newest works as a product, and the 65-work library

Date: 2026-11-23/24. Scope: the reading experience of the works added on
2026-11-23 (the library grew from ~20 works to 65) and the reader's ability to
orient themselves in it. Display only: no `full_text`, `excerpt` or
`metadata.verification` was written, and no SQL write of any kind was issued.

## What changed, in one paragraph

Every imported row stores its unit's first printed line inside `full_text`, and
the reader used that line verbatim as the `<h1>`. On the CCEL and Gutenberg
editions this produced: translator prefaces titled "Book 1 — Introduction",
Julian of Norwich chapters titled with a 136-character quoted sentence, the
Life of Antony's paragraph fragments promoted to headings, Owen's Latin title
page as the page title, and the Summa's first part named "Part 1 — opening".
`lib/library/headings.ts` now derives the display heading, the rubric line and
the remaining paragraphs from the stored text without changing a character of
it, and `chapter_number = 0` rows are named from their own printed lines
("Front Matter" + a caption saying what the row holds, or "Preface",
"Dedication", "Address"). The work index keeps a part whose only row is its
opening, names Pascal's fourteen sections by their printed titles, and calls the
Summa's divisions Parts. Ten works that had no catalogue entry now have a
one-line description derived from stored provenance, and the reader's own
listing page (`/scholar/historical-texts`) shows the description for all 65.

## Phase A — per-work findings

Sampled 22 works, including the largest (Summa Theologica, 3,738 rows) and every
work that stores front matter. `h1` is what the page printed before this pass
unless "now" says otherwise.

| Work | Rows | Opening row (chapter 0) | Chapter `<h1>` | Finding / fix |
| --- | ---: | --- | --- | --- |
| Summa Theologica | 3,738 | was `Part 1 — opening`, now **Front Matter · Title page**; groups were "Book 1–5", now **Part 1–5** | `Question 3` with the printed title "Of the Simplicity of God (Eight Articles)" | Part openings are Parts, not Books, and the first row is the edition's title page |
| Pensées | 937 | "Thoughts on Mind and on Style" (printed) | `Pensée 462` | index groups were fourteen anonymous "Section N" headings; now **Section 1 — Thoughts on Mind and on Style** … all fourteen |
| Against Celsus | 623 | **Preface** (caption "Preface") | `Chapter 80` | preface correctly named; Greek runs tagged `lang="grc"` (6 spans on the preface, 1 on ch. 80) |
| City of God | 683 | was `The Works · Section 1 of 683`, now **Front Matter · Title page** | `Chapter 11` with the printed argument as rubric | the italic `_A NEW TRANSLATION._` credit was not read as a credit; marks are now stripped before the test |
| Confessions | 288 | `Book One` (printed), edition's own summary as rubric | `Chapter 3` | correct; left alone |
| Sermons on Several Occasions | 141 | — | `Salvation by Faith`, scripture as rubric | correct: printed sermon titles, five series as groups |
| Bede's Ecclesiastical History | 140 | — | `Of the Situation of Britain…` with `BOOK I` rubric | correct |
| Commentary on the Book of Psalms | 155 | **Front Matter · Title page** | `Psalm 75` | correct; groups `Psalms 1–35` … `Psalms 120–150` |
| The Imitation of Christ | 115 | **Front Matter · Title page** | printed chapter titles | correct |
| Life of Antony | 94 | — | was `When therefore he had retired and determined to fix a time, after`; now **Section 48** | the work prints a bare number before continuous prose; a short first sentence was being promoted to `<h1>` |
| Revelations of Divine Love | 86 | — | was a 136-character quoted sentence; now **Chapter 44** with the quoted title as rubric | a promoted subtitle must respect the heading limit; past it, it is the lead |
| The Cloud of Unknowing | 75 | — | `Of four degrees of Christian men's living…` | rubric `HERE BEGINNETH THE FIRST CHAPTER` removed from the heading, kept in the body |
| Religious Affections | 27 | was `Part 1 · Title page, introduction`, now **Front Matter · Title page, introduction**; **Part 1 was missing from the index** | `Chapter 12` | a part whose only row is its opening was dropped from the work index; restored |
| Freedom of the Will | 32 | — | `Part 1, Section 1` / printed titles | correct |
| The Death of Death… | 32 | was the Latin title as `<h1>` and `Section 1 of 32`; now **Front Matter · Title page** | `Chapter 3` | a title page whose title line is sentence case but prints the *whole* work title is now recognised |
| Apology (Tertullian) | 50 | — | `Chapter 26` | the edition prints no chapter titles; left alone |
| On First Principles | 28 | **Preface** | was `Chapter I.--On God.`, now **Chapter I** + rubric "On God." | NPNF prints the book ordinal on the same line; the argument split now handles it |
| Commentary on the Gospel According to John | 22 | **Front Matter · Title page, preface** | `Chapter 11` + rubric `John 11:1-10` | Pringle's 1847 preface and the half-title now read as front matter, reachable from the index |
| Homilies on Hebrews | 35 | **Preface** | printed text reference, e.g. `Hebrews ix. 24-26` | correct; heading promoted from the printed homily text |
| Soliloquies | 2 | `Book 1` | `Book 2` | two stored books only; the index and Prev/Next are correct, but the work is thin — recorded, not "fixed" |
| Holy Living | 27 | printed introduction argument | `Chapter 3, Section 2` | correct |
| Theologia Germanica | 54 | — | `Chapter 1` with printed `CHAPTER I …` as rubric | correct; the printed ordinal is kept in the rubric rather than duplicated in `<h1>` |

Cross-cutting checks:

- **Previous/Next** end at the right places in every sampled work: no Previous
  on the first stored unit (including front matter), no Next on the last, and no
  link crossing into another work. The labels use the same vocabulary as the
  page (`Front Matter`, `Preface`, `Homily 1`, `Pensée 1`, `Part 1, Section 2`).
- **`lang` attributes**: Greek runs are tagged `lang="grc"` (checked on Against
  Celsus, the most Greek-bearing sampled work). Hebrew-bearing works were not
  in the sample; the same component tags `he`/`arc`. Latin inside English
  philology is left untagged by design (`lib/script-language.ts`).
- **Typography**: drop caps render on long opening paragraphs (Bede, City of
  God); the reading measure is `max-w-3xl`; verse-numbered editions (Wesley,
  Bede, Theologia) read as prose because the printed reference is a rubric, not
  a line-broken verse list.
- **Work index**: grouped by the work's own vocabulary (Book/Part/Chapter/
  Section/Psalm/Series), one row per chapter, the opening linked inside its
  group. Fixed: a group with no chapters was dropped (Edwards' Part 1).

### What was left alone, and why

- **Index excerpts that begin with the printed ordinal** (`Chapter 1` · "CHAPTER
  I 1. Great art thou…"). The label already names the ordinal, but the excerpt
  is the printed line, and trimming it is editorial. Left as printed.
- **Summa question titles that carry a translator's gloss** (`OF TALE-BEARING
  [ 'Susurratio,' i.e. whispering] (TWO ARTICLES)`). The gloss is the edition's
  own text; stripping it would change words, not marks.
- **Julian of Norwich's quoted chapter titles.** They are the printed titles and
  are now the rubric line, not the `<h1>`, but they are not shortened.
- **Soliloquies' two-row structure.** The work is stored as two books; nothing
  is missing from the index, and inventing chapter rows is out of scope.
- **Theologia Germanica / Tertullian `<h1>`s** (`Chapter 1`) — the edition
  prints a chapter ordinal and no title; the ordinal is the honest heading.

## Phase B — orientation at 65 works

Measured on the local production-shaped server.

| Path | Clicks to *The Cloud of Unknowing* | Clicks to its text |
| --- | ---: | ---: |
| `/` → "Browse the library" → card → "Read from the beginning" | 2 | 3 |
| `/explore` → card → "Read from the beginning" | 1 | 2 |
| `/scholar` → Historical Theology Texts → card → section | 2 | 3 |
| Author index on `/explore` → Anonymous → card | 2 | 3 |

The click distance did not change: the routes existed. What was missing was the
answer to "what is this work?" before opening it.

- **`lib/library/catalog.ts` covered 55 of 65 works.** Ten works fell back to
  the generic "A public-domain edition…" line on every card: *Against Celsus*,
  *On First Principles*, *Four Discourses Against the Arians*, Calvin's
  *Genesis*, *Psalms* and *John*, Chrysostom's *Hebrews*, Edwards' *Religious
  Affections*, à Kempis' *Imitation* and the *Theologia Germanica*. Each now has
  a line derived from stored provenance only (translator, edition, printed
  structure, chapter counts) — no dates, translators or claims were invented.
- **A key bug hid the Bunyan blurb.** Blurbs were keyed by the display string,
  and the corpus stores `The Pilgrim's Progress` with a straight apostrophe
  while the catalogue prints a typographic one. The map is now keyed by reader
  slug, so punctuation differences no longer fall through to the generic line.
- **The reader's own listing had no descriptions.** `/scholar/historical-texts`
  listed 65 works with title, author, dates and section count but no blurb; it
  now shows the same one-line description as `/explore`, so a reader arriving
  through Scholar gets the same orientation as one arriving through Explore.
- **Copy corrected.** That page claimed the editions were "the editions that
  Christian Classics Ethereal Library publishes"; Pensées, the Imitation and
  Against Celsus are Project Gutenberg. It now names both sources, which is what
  `source_edition` stores.
- **Ordering is stable**: era shelf order → author → title, computed on the
  server from a fixed sort; `/explore`'s shelves and the author index derive
  from the same list. `/scholar` is a two-card doorway and has no A-Z list to
  collide with.
- **Shelves at 65**: 30 Early Church, 12 Medieval, 7 Reformation, 16 Modern.
  All 65 works appear on both listings (65 work links on each), so no work is
  orphaned from the primary paths.

## Phase C — breadth, re-measured and still deferred

The 2026-11-23 measurement was re-checked on 2026-11-24:

- `ccel.org/ccel/watson/divinity` (200) and `ccel.org/ccel/watson/beatitudes`
  (200) still print **0** `CHAPTER`/`CHAP` headings and **0** numbered sermon
  divisions — continuous exposition, no sliceable boundary.
- `ccel.org/ccel/{charnock,baxter,flavel,hilton}` all return 200 but are
  landing pages with no work text and no headings; every direct work path tried
  earlier answered 404.

No source verified cleanly under the heading-count gate, so nothing was
imported. Shipping a work here would mean inventing section boundaries, which
the library's import discipline forbids.

## Verification

- `npx tsc --noEmit`: clean.
- `npx vitest run`: 255 files / 3,964 tests green (was 254 / 3,911; +53 tests,
  including a new `tests/lib/library-headings.test.ts` suite and a blurb-key
  regression).
- Prose digest `6211a10f…`: unchanged. This pass issued no SQL write; every
  stored row, excerpt and verification report is what it was.
- Sitemap: no route added or removed. Production serves **28,167** unique
  `<loc>` (re-measured 2026-11-24 against `https://www.veritasapp.au`), and
  the pinned counts in `tests/seo/sitemap.test.ts` pass unchanged.
- Production spot-checks after deploy: `religious-affections` index shows
  Part 1/2/3 and the Part 1 opening is reachable; `pensees` groups carry their
  printed titles; Summa I and Owen 1/0 print **Front Matter**; both listings
  show 65 work links with 0 generic fallbacks.

Commits and deploys:

| Phase | Commit | Deployment | State |
| --- | --- | --- | --- |
| A — reader labels, headings, part titles | `412f7a5` | `dpl_Co4mYfVSZE2D1Kie99gBwJrNw3BU` | READY (production) |
| B — descriptions for all 65 works | `ea8f7e3` | `dpl_4mh1Pc4TcguAYXuNrwDpD54nnGV4` | READY (production) |

