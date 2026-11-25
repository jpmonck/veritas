# Early-modern demonology and witchcraft: *Daemonologie*, *The Wonders of the Invisible World*, *Malleus Maleficarum*

**Imported 2026-11-25.** Three works, 96 rows, 42 authors and 78 works now in
`historical_texts`. Three of the brief's six candidates are deferred on measured
OCR failure and one on copyright; the rest of the research document's
demonology list is deferred by copyright and recorded in section 11.

The brief is section 2(c) of `docs/research/2026-11-24-angelology-demonology-exorcism.md`:
early-modern demonology and witchcraft as **primary sources, not doctrine**.

| Work | Author | Edition stored | Rows | Source |
| --- | --- | --- | ---: | --- |
| *Daemonologie* | King James VI and I | 1597 Robert Waldegrave printing | 21 | Gutenberg #25929 |
| *The Wonders of the Invisible World* | Cotton Mather | 1693 London edition, as reprinted 1862 | 17 | Gutenberg #28513 |
| *Malleus Maleficarum* | Heinrich Kramer | Summers's 1928 translation (John Rodker) | 58 | IA `b3136245x` |

**Decision on the *Malleus*.** Imported, with an explicit cautionary blurb and
author note. It is historically central and is the work the brief asked to be
decided openly rather than silently. The blurb in `lib/library/catalog.ts` calls
it "a document of its period, printed to study its misogyny and procedure, not
as doctrine or devotion", and the author note names Kramer as "the manual behind
two centuries of witch prosecutions". The reader sees the caveat on the work
page; the work is filed under `medieval` (century 15), which is what it is,
even though the programme groups it with the early-modern corpus.

---

## 1. Sources and identifiers

| Work | URL fetched | Bytes | Catalogue seed |
| --- | --- | ---: | --- |
| *Daemonologie* | `https://gutenberg.pglaf.org/cache/epub/25929/pg25929.txt` | 173,438 | `pg25929-daemonologie` |
| *Wonders* | `https://gutenberg.pglaf.org/cache/epub/28513/pg28513.txt` | 512,337 | `pg28513-wonders` |
| *Malleus* | `https://archive.org/download/b3136245x/b3136245x_djvu.txt` | 1,685,413 | `ia-b3136245x-malleus` |

`gutendex.com` and `www.gutenberg.org` were not used: the first is unreachable
from this machine, the second 503s intermittently. The PGLAF cache mirror served
both Gutenberg files; archive.org served the OCR. All three URLs are the ones the
catalogue seeds now point at, so the dry run and the import read the same bytes.

Why these editions:

- Gutenberg #25929 is the only clean text of the 1597 printing. The 1924 Bodley
  Head facsimile scan (`kingjamesfirstdm00jame`) measures 66.4 % dictionary
  coverage and fails the heading gate. The transcription preserves 1597
  orthography (`fearefull`, `countrie`, `Diuided`, `ARGVMENT`), which is *not* an
  OCR defect and is kept verbatim.
- Gutenberg #28513 reprints the 1693 London edition inside the 1862 John Russell
  Smith volume, which also carries Increase Mather's *A Farther Account*. The
  extractor stops at Increase's title page, so only Cotton's work is stored. The
  1862 editor's Introduction (a Victorian biographical essay) is excluded.
- The *Malleus* has no clean transcription. The archive.org OCR of the 1928
  Rodker edition is the only usable English text; its question headings are
  intact (section 3), which is what the structural gate requires.

---

## 2. Edition and translator evidence, quoted from the text

### *Malleus Maleficarum* — translator named on the title page

`b3136245x_djvu.txt`, lines 35–46 (raw OCR, unmodified):

```
35: 'MALLEUS '
37: 'MALEFIC '
39: 'ARUM  translated '
41: 'with  an  Introduction,  Biblio¬ '
42: 'graphy  and  Notes  by  the  '
43: 'Rev.  Montague  Summers '
46: 'JOHN  RODKER  <  PUBLISHER  /  1928 '
```

So the stored `translator` is `Rev. Montague Summers`, and the stored
`source_edition` is `Internet Archive: b3136245x (John Rodker, 1928; translated
by Montague Summers)`. The translation's public-domain basis is separate from
Kramer's: Summers died in 1948, so the 1928 translation expired in Australia in
2019 (life + 70) and in the United States in 2024 (95 years from publication).

### *Daemonologie* — original English, no translator

`pg25929.txt`, lines 31–43:

```
31: '                               Daemonologie'
33: '                          In Forme of a Dialogie'
35: '                        Diuided into three Bookes.'
37: '                               By James RX'
39: '                      Printed by Robert Walde-graue,'
41: '                 Printer to the Kings Majestie. An. 1597.'
43: '                          Cum Privilegio Regio.'
```

The author is named on the title page as `James RX` (the extractor's
`authorEvidence`). There is no translator: this is the 1597 English original.
The catalogue entry carries `originalEnglish: true` — the corpus's explicit
marker for a work translated by nobody — following the precedent of Bunyan's
*Grace Abounding* and *The Pilgrim's Progress*, Taylor's *Holy Living*, Wesley's
*Sermons* and Edwards's *Religious Affections*. The database `translator` column
keeps the corpus-wide sentinel `not stated in source` on those rows, as it does
on the 18 pre-existing original-English works; inventing a one-off value for two
rows would break the established shape while saying no more than
`originalEnglish: true` already says.

### *The Wonders of the Invisible World* — original English, 1862 reprint

`pg28513.txt`, lines 69–91:

```
69: '                   THE WONDERS OF THE'
70: '                    INVISIBLE WORLD.'
72: '        BEING AN ACCOUNT OF THE TRYALS OF SEVERAL'
76: '                  BY COTTON MATHER, D.D.'
79: '                   TO WHICH IS ADDED'
81: '         A FARTHER ACCOUNT OF THE TRYALS OF THE'
84: '                BY INCREASE MATHER, D.D.'
88: '                        LONDON:'
89: '                   JOHN RUSSELL SMITH,'
90: '                      SOHO SQUARE.'
91: '                         1862.'
```

Original English (`originalEnglish: true`), 1693 text reprinted 1862. The stored
edition names both facts. Increase Mather's *A Farther Account* is present in the
file but is **not** imported: the slice ends at Increase's title line.

---

## 3. The OCR gate: measurements

Dictionary coverage is defined as the share of tokens of ≥3 ASCII letters
(`[A-Za-z]{3,}`, case-folded) present in `/usr/share/dict/words`. It is a
*diagnostic*, not the gate; the gate is structural (every printed heading found,
in order, and no source line unclaimed). The same rule was applied to all six
files measured below.

| Text | Coverage | Structural result |
| --- | ---: | --- |
| *Wonders* (Gutenberg) | 86.38 % | transcription; 17 divisions |
| *Malleus* (IA OCR) | 84.87 % | **passes**: 3 Part titles, 55 `QUESTION` headings in runs 1–18, 1–2, 1–35 |
| *Daemonologie* (Gutenberg) | 68.58 % | transcription; **passes** — low score is 1597 spelling, not corruption |
| Scot, *Discoverie* (IA `discoverieofwitc00scot`) | 71.00 % | fails — 0 of 16 book headings clean |
| Glanvill, *Saducismus* (IA `b30322406_0002`) | 69.38 % | fails — 45 of 96 `SECT` lines well formed, numerals repeat |
| Perkins, *Damned Art* (IA `b30338918`) | 61.37 % | fails — 8 of 13 `CHAP` lines well formed, sequence restarts |

The *Daemonologie* number is the clearest demonstration that coverage alone must
not decide: the text is a human transcription whose spelling is 1597
(`fearefull`, `countrie`, `Diuided`), so its words are absent from a modern
dictionary while its structure is exact. The *Malleus* number shows the converse:
an OCR can be usable when its headings are intact, and its heading census is the
proof.

---

## 4. Structural design

All three extractors live in `scripts/lib/ccel/sections.ts` and are registered in
`EXTRACTORS`; `parseSectionVolume` now accepts `source.kind === 'internet-archive'`
only when a named extractor is supplied (`scripts/lib/ccel/parse.ts`), and
`selectImportableWorks` refuses an unsliced archive claim.

### *Daemonologie* (`pg25929-daemonologie`)

- Slice: `THE PREFACE. TO THE READER.` (source line 68) to the line before
  `FINIS.` (line 2168).
- Census: exactly 3 `(FIRST|SECONDE|THIRDE) BOOKE.` titles, consecutive; 7, 7
  and 6 `Chap. <roman>.` headings per book; the 1597 compositor's additive
  `IIII` is read as 4.
- Rows: the preface as `(1,0)`, then one row per chapter. Each book's title page
  and `ARGVMENT.` sit inside its Chapter I span because the printing gives them
  no separate ordinal; that is what the edition prints, not a collapse.
- Fails closed on a missing preface, a missing `FINIS.`, a wrong book count, a
  wrong chapter count, or a non-consecutive numeral.

### *Wonders* (`pg28513-wonders`)

- Slice: `_The Wonders of the Invisible World:_` (line 473) to the line before
  `A FURTHER ACCOUNT OF THE TRYALS OF` (line 5940).
- Census: 16 fixed headings, each anchored by the exact line the edition prints;
  the five Salem trials are anchored on their title line and their numeral is
  found by walking back over the blank line, then checked against the expected
  trial number. A renumbered trial fails (`Salem trial numbered VI sits before
  trial 4`).
- Rows: the 1693 title page as `(1,0)`, then chapters 1–16.

### *Malleus* (`ia-b3136245x-malleus`)

- Slice: `THE FIRST PART TREAT¬` (line 4932) to the line before the Cologne
  approbation (line 42068).
- Census: 3 Part titles; Part 1's 18 `QUESTION` headings, Part 2's 2, Part 3's
  35; Part 3's `GENERAL & INTRODUCTORY` block is an unnumbered opening and
  becomes `(3,0)`.
- Rows: `(1,0)` Part I title, 18 questions; `(2,0)` Part II title, 2 questions;
  `(3,0)` Part III title + General Introduction, 35 questions. 58 rows.
- Fails closed on a missing Part title, a missing General Introduction, a
  question count mismatch, a non-consecutive question, or a missing approbation.

The unnumbered row in Part III is why the reader label is `General Introduction`
and not `Part 3`: the Part title and the General Introduction share one source
span, and hiding the general introduction would misdescribe the edition.

---

## 5. Reconciliation and boundary proofs

Every row is `heading + "\n\n" + body`; the body is the source range with
whitespace normalised, nothing added and nothing removed. The stored
non-whitespace total was compared with the source slice.

| Work | Slice chars (normalised) | Slice NWS | Stored NWS | Diff |
| --- | ---: | ---: | ---: | ---: |
| *Daemonologie* | 120,915 | 99,188 | 99,188 | **0** |
| *Wonders* | 338,436 | 277,851 | 277,851 | **0** |
| *Malleus* | 1,240,029 | 1,008,203 | 1,008,203 | **0** |

The character-level strings differ only where a multi-line heading is joined
with single spaces (the *Wonders* has 32 such source lines, the *Malleus* 16,
the *Daemonologie* none); NWS equality proves no character was added or lost.
Every non-blank source line is either a body line copied verbatim or a component
of exactly one joined heading; no line is claimed twice.

**Standard used.** For the Gutenberg texts the source is a transcription of a
printed edition with no page images in hand, so the measurable source is the
transcription itself: diff 0 against the normalised transcription, with every
non-blank line claimed exactly once. For the OCR the measurable source is the
OCR bytes, not the 1928 page images: diff 0 against the OCR, headings gated, OCR
damage retained verbatim (`TREAT¬`, `Biblio¬`, `☆`). The OCR's fidelity to the
printed page is not machine-verified here; the heading census and coverage are
the evidence that it is usable, and section 10 records what a page-by-page
transcription would require.

### Boundary proofs

**Daemonologie.** Source lines 66–68 and the first stored text:

```
66: 'Discourse.'
67: ''
68: 'THE PREFACE. TO THE READER.'
    stored heading: "THE PREFACE. TO THE READER."
    stored first line: "The fearefull aboundinge at this time in this countrie, of these"
```

Last stored line, and the source after it:

```
2166: "And so fare-well for this time."      <- last stored line
2167: ''
2168: 'FINIS.'                               <- excluded
2170: 'NEWES FROM SCOTLAND.'                 <- a different work, excluded
```

**Wonders.** Source line 471 (`Postscript 285`, the tail of the 1862 editor's
Introduction) is excluded; the slice begins at the reprinted 1693 title page:

```
471: 'Postscript 285'
473: '_The Wonders of the Invisible World:_'  <- first stored heading
    stored first line: "Being an Account of the"
```

Last stored line and the excluded next work:

```
5938: "endeavoured."                          <- last stored line
5940: 'A FURTHER ACCOUNT OF THE TRYALS OF'   <- Increase Mather, excluded
```

**Malleus.** The half-title is broken by OCR (`MALLEUS / MALEFIC / ARUM`); the
slice starts at the Part I title that follows it:

```
4930: 'ARUM'                                  <- tail of the half-title, excluded
4932: 'THE FIRST PART TREAT¬'                 <- first stored heading
    stored heading: "THE FIRST PART TREAT¬ ING OF THE THREE NECES¬ SARY CONCOMITANTS OF WITCHCRAFT, WHICH ARE THE DEVIL, A WITCH, AND THE PERMISSION OF ALMIGHTY GOD"
```

Last stored line and the excluded appendix:

```
42066: "injuries."                            <- last stored line
42068: 'Official Letter of Approbation of the Malleus Maleficarum from the'
42069: 'Faculty of Theology of the Honourable University of Cologne'
```

The first *Malleus* row's body is only the part-title page (`☆`, `PART I`);
both lines are in the source and are kept rather than tidied.

---

## 6. Rows stored and database verification

Live `historical_texts` after the import:

| Measure | Value |
| --- | ---: |
| Total rows | 10,289 |
| Pre-existing rows (`updated_at <= 2026-11-24 21:17:25.510138+00`) | **10,193** |
| New rows (`updated_at >` that timestamp) | 96 |
| Newest `updated_at` | 2026-11-25 01:53:36.888853+00 |
| Authors | 42 (39 + 3) |
| Works | 78 (75 + 3) |

The pre-existing rows' own maximum `updated_at` is still
`2026-11-24 21:17:25.510138+00`: no old row was rewritten, and the 10,193 count
is unchanged. Per work:

| Work | Rows | Book/chapter spans | NWS |
| --- | ---: | --- | ---: |
| *Daemonologie* | 21 | book 1: 0–7 (8), book 2: 1–7 (7), book 3: 1–6 (6) | 99,188 |
| *Wonders* | 17 | book 1: 0–16 | 277,851 |
| *Malleus* | 58 | part 1: 0–18 (19), part 2: 0–2 (3), part 3: 0–35 (36) | 1,008,203 |

First and last stored rows, read back from Postgres:

- *Daemonologie* `(1,0)` begins `THE PREFACE. TO THE READER.` and the preface
  ends `... I bid thee hartely fare-well. / IAMES Rx.`; `(3,6)` ends
  `And so fare-well for this time.`
- *Wonders* `(1,0)` begins the title page (`_The Wonders of the Invisible
  World:_`) and ends `... for _John Dunton_, at the _Raven_ in the _Poultry_.
  1693.`; `(1,16)` begins `THE DEVIL DISCOVERED.` and ends `endeavoured.`
- *Malleus* `(1,0)` begins the Part I title block; `(3,35)` begins `QUESTION
  XXXV` and ends `... mercy preserve her from all such / injuries.`

`source_locator` on each row records the raw-file character range and the
ordinal keys; `source_url` is the fetched URL; `public_domain` is true on all 96
rows.

---

## 7. Reader labels and the fallback bug class

`app/scholar/historical-texts/data.ts` gains three `sectionLabel` branches, one
`partLabel` branch and one navigator noun, **all placed above the generic
`chapterNumber === 0` fallback** that would otherwise render
`Book 1 — Introduction` for a preface or a Part title:

| Work | `(book, chapter)` | Label |
| --- | --- | --- |
| *Daemonologie* | (1, 0) | `Preface` |
| | (2, 4) | `Chapter 4` |
| *Wonders* | (1, 0) | `Front Matter` |
| | (1, 7) | `Chapter 7` |
| *Malleus* | (1, 0) | `Part 1` |
| | (2, 0) | `Part 2` |
| | (3, 0) | `General Introduction` |
| | (3, 35) | `Question 35` |

`partLabel` returns `Part 3` for the *Malleus*, and the navigator groups its
questions under `Questions`. `tests/library/section-labels.test.ts` asserts each
of these, including the two chapter-0 cases (`Preface`, `General Introduction`)
that a below-the-fallback branch would silently mislabel. Rendered pages confirm
it: `/scholar/historical-texts/king-james-vi-and-i/daemonologie/1/0` serves `200`
with `<h1>Preface</h1>`, and
`/scholar/historical-texts/heinrich-kramer/malleus-maleficarum/3/0` serves `200`
with `<h1>General &amp; Introductory</h1>` under the `General Introduction`
label.

---

## 8. Tests changed, old → new

| Test | Old | New | Why |
| --- | --- | ---: | --- |
| `tests/library/library-catalog.test.ts` | 75 | **78** | three catalogue entries added |
| `tests/library/author-pages.test.ts` | 39 authors | **42** | three authors added, each with an `AUTHOR_NOTES` line |
| `tests/library/section-labels.test.ts` | 12 tests | **15** | the nine label assertions above |
| `tests/historical/sections.test.ts` | 225 tests | **231** | six new tests over synthetic editions of the three works |
| `tests/seo/sitemap.test.ts` | comment: 75 works / 10,031 units | comment: **78 / 10,127** | derived live count |

`tests/historical/source-scope.test.ts` and `source-identity.test.ts` are
**unchanged**: both enumerate `source.kind === 'ccel'` only, and these three
works are Gutenberg or Internet Archive. The CCEL sets were already correct, so
there was nothing to add and no gate was weakened. The new extractor tests use
synthetic texts with the same shapes as the real files — the additive `IIII`, a
trial numeral on its own line above a three-line title, and the unnumbered
`GENERAL & INTRODUCTORY` — and assert the fail-closed messages for a lost
chapter, a renumbered trial and a lost Question.

---

## 9. Sitemap arithmetic

Derived from the live database and confirmed by a local production build:

```
14,407  base surfaces (lexicon, chapters, static, docs, education, blog)
 4,347  other listing / era / author-index surfaces
    42  authors
    78  works
10,127  de-duplicated unit URLs from librarySectionRoutesForRows
------
29,001  <loc> entries
```

The unit term: 10,193 rows before this import collapsed to 10,031 paths (162
duplicate coordinates); the 96 new rows carry 96 distinct coordinates, so
10,031 + 96 = **10,127**. The built `sitemap.xml` served exactly **29,001**
`<loc>`, all unique. The depth split of the served file reconciles: 1
historical-texts listing + 42 authors + 78 works + 7,007 chapter URLs + 3,120
section URLs = 10,247 historical URLs, and 18,753 other URLs + the listing = the
14,407 + 4,347 terms. The 96 rows add their URLs plus 3 work pages and 3 author
pages, so the total rose by 102: 28,899 → **29,001**. `lastmod` 2026-11-25
appears on exactly 102 URLs (96 rows, 3 works, 3 authors).

---

## 10. Deferred on OCR failure

All three are public domain and wanted; the scans cannot carry the structure.

### Reginald Scot, *The Discoverie of Witchcraft* (1886 Brinsley Nicholson edition, IA `discoverieofwitc00scot`)

- Dictionary coverage **71.00 %** (166,548 / 234,582).
- **0 of 16 book headings** can be read at the start of a line. The OCR keeps a
  junk glyph where the numeral or the capital `T` should be, and corrupts the
  ordinal word itself:

```
4004: '\  The  first  Booke.'
4060: '51   The  second  Booke.'
4109: '^   The  third  Booke.'
4386: 'If  The  seventh  Booke.'
4566: 'U  The  tetith  Booke.'
4951: 'If  The  xiii.  Booke.'
5464: 'II  The  xvi.  Booke.'
```

- Chapter headings are not recoverable as a sequence. Only 62 lines carry a
  chapter-like `chap. <roman>` string where roughly 228 chapters are printed;
  40 of those begin at a line start, and the rest are merged into running heads:

```
8781: 'of  Witchcraft.  chap.  lo.  41'
```

  The body is likewise punctuated by running heads such as `13. Booke.` and page
  numbers where the chapter should begin.

What a human would need: a page-by-page transcription of the 1886 text (or a
double-keyed EEBO-TCP transcription of the 1584 edition, which would also need
the long-s expanded). Do not attempt to repair this OCR by regex.

### Joseph Glanvill, *Saducismus Triumphatus* (1681, IA `b30322406_0002`)

- Dictionary coverage **69.38 %** (106,179 / 153,049).
- 96 lines begin with `SECT`; only **45** are a well-formed `SECT. <roman>.`
  Some are bare `SECTI`, `SECT.`, `SECT,`; others carry a corrupted numeral:

```
4183: 'SECTI'
5502: 'SECT. EX.'
6341: 'SECT. XTi.'
9166: 'SECT. Vil:'
10057: 'SECT. XY.'
11498: 'SECT. XXVIUH.'
```

- The numeral sequence is untrustworthy: 60 of the candidates yield a decodable
  roman numeral but only **31 distinct** values, with repeats (44 twice, 24 and
  25 twice). A structural parser cannot tell a heading from a cross-reference or
  a running head.

What a human would need: a modern transcription or a better scan, with the
section sequence reconciled against the printed table.

### William Perkins, *A Discourse of the Damned Art of Witchcraft* (1631, IA `b30338918`)

- Dictionary coverage **61.37 %** (23,317 / 37,994), the worst of the six.
- 13 `CHAP` candidates, **8** well formed; the sequence restarts at `CHAP. I.`
  inside the book, skips IIII, and misreads numerals as letters:

```
664:  'CHAP.  IT.'
2468: 'CHAP.  11.  -'
2882: 'Chap.S.potius;'
```

- The blackletter body is heavily damaged (`Examination ttfon Prefamftions`,
  `nfonproofes“^more fnficient`), so even a heading repair would not produce
  readable prose.

What a human would need: a fresh transcription from the 1631 or 1608 printing
(no modern reset exists). Deferred rather than hand-repaired.

---

## 11. Deferred by copyright (no public-domain English)

These are recorded so the gap is deliberate, not an omission. The Latin of each
is public domain; the usable English is not.

| Work | Author | Why deferred |
| --- | --- | --- |
| *De praestigiis daemonum* | Johann Weyer | Only complete English is John Shea's translation (Medieval & Renaissance Texts & Studies, 1991; the brief dates it 1998) — in copyright. Latin (1563) is PD but outside the English corpus. The *Pseudomonarchia Daemonum* excerpt in Scot is not the treatise. |
| *Disquisitiones Magicae* | Martín Delrio | No PD English; Maxwell-Stuart's translation (2006) is in copyright. |
| *De la démonomanie des sorciers* | Jean Bodin | No PD English; Scott's translation (1995) is in copyright. |
| *Daemonolatreiae* | Nicolas Remy | No English translation; Latin only. |
| *De angelis* / *De daemonibus* | Francisco Suárez | No PD English. |
| *De controversiis* (angelology/demonology) | Robert Bellarmine | No PD English. |
| *Sentences* II, dist. 6–11 | Peter Lombard | No PD English. |
| *Sentences* II | Bonaventure | No PD English. |
| *Ordinatio* II.6–11 | Duns Scotus | No English. |
| *De natura et origine animae*, *De somno et vigilia* etc. | Albert the Great | No PD English. |
| *De Malo*, Q. 16 (demons) | Thomas Aquinas | The *Summa Theologica* is already in the library in the Dominican Fathers translation; *De Malo* has no PD English (Oesterle 1995, Regan 2003 are in copyright). |

Also out of scope, not attempted: Increase Mather's *Cases of Conscience*
(1693). It is public domain and a natural companion to the *Wonders*; it is not
on the brief's candidate list and is left for a future import. The grimoires and
modern deliverance manuals remain excluded as objects of study, per the research
document's section 2(d).

---

## 12. Commands and results

- `npx tsc --noEmit` — clean.
- `npx vitest run` — **4,028 tests, 256 files, all passing** (final run after the
  label, extractor and comment edits).
- `npm run build` — succeeded; `/sitemap.xml` is a static route.
- Built sitemap: 29,001 `<loc>`, 29,001 unique (checked with a duplicate scan).
- Served with `next start` on a local port: `/sitemap.xml` → `200`, 29,001
  `<loc>`; the new work and chapter pages → `200`, with the labels in section 7.
- Live SQL (Supabase MCP `execute_sql`, project `quxkresmbyfgfzaemadj`): row
  counts, timestamp split, per-work NWS and book/chapter spans as reported above.

---

## 13. Files changed

- `scripts/lib/ccel/types.ts` — three extractor ids.
- `scripts/lib/ccel/sections.ts` — the three extractors and the
  `headingAcrossBlanks` helper.
- `scripts/lib/ccel/parse.ts` — `archive-text` identity format; sectioned
  archive sources accepted and identified from the extractor's own evidence.
- `scripts/lib/ccel/catalog.ts` — `archiveSectioned` helper, three seeds, and the
  unsliced-archive refusal message.
- `lib/library/catalog.ts` — three catalogue entries and blurbs
  (`originalEnglish: true` on the two English originals; the *Malleus* blurb is
  the cautionary one).
- `lib/library/authors.ts` — three author notes.
- `app/scholar/historical-texts/data.ts` — label, part-label and navigator
  branches above the generic fallbacks.
- `tests/historical/sections.test.ts`, `tests/library/section-labels.test.ts`,
  `tests/library/library-catalog.test.ts`, `tests/library/author-pages.test.ts`,
  `tests/seo/sitemap.test.ts` — as in section 8.
- `AGENTS.md` — dated sitemap correction (42 authors, 78 works, 10,127 units,
  29,001; 96 rows; deferrals named).

## 14. Residual risks

1. The *Malleus* is OCR, not a transcription. Its headings and NWS reconcile,
   but OCR misreadings inside the prose are retained verbatim, by design. A
   future page-by-page transcription should replace it rather than "fix" it.
2. `public_domain_rationale` on the 58 *Malleus* rows is the corpus template,
   which names the author's dates and the source's PD distribution, not Summers.
   The translator-specific basis is in section 2. The same template is used on
   every translated work in the corpus; changing it is a corpus-wide decision.
3. The *Malleus* is filed as `medieval` (century 15, era `medieval`): correct for
   a 1486 text, though it belongs to this early-modern reading programme.
4. The *Wonders* slice excludes the 1862 editor's Introduction and Increase
   Mather's *A Farther Account*; both remain unimported.
5. *Daemonologie* preserves 1597 spelling and the compositor's `IIII`. The reader
   sees the original, not a modernised text.
