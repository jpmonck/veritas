# Gregory the Great, *Dialogues* — Internet Archive OCR import (2026-11-25)

**Status:** imported and verified. 151 rows added to `historical_texts` (one work,
42 authors → 42, 78 works → 79). The 10,289 pre-existing rows were not
rewritten. `npx tsc --noEmit` clean; `npx vitest run` 256 files / 4,035 tests
green; a local production build served **29,153** `<loc>`, none duplicated.

**Extractor:** `extractDialogues` in `scripts/lib/ccel/sections.ts`, registered
as `ia-dialogues-of-gregory`. **Dry-run CLI:** `scripts/dialogues-ledger.ts`.
**Work:** `Dialogues`, `work_abbreviation` `Dial.`, author `Gregory the Great`
(c. 540–604), century 6, era `early-church`.

This overturns the deferral recorded in
`docs/audits/2026-11-25-constitutions-severus-dialogues.md` §2. That document's
conclusion — that no public-domain English text was clean enough to gate — was
correct about the *1959* option and wrong about the 1874 one. It is superseded
here; the earlier audit is not edited.

---

## 1. Source identity and copyright

**URL** `https://archive.org/download/dialoguesofstgre0000henr/dialoguesofstgre0000henr_djvu.txt`
**Bytes** 557,253
**sha256** `f24b15c4ab1b19be83729069b8614e57e42ed200da16bb290a32c9066c099932`
(the extractor recomputes this and refuses to proceed if the file changes; the
`--json` report prints `matches the catalogued item` or `DIFFERS`.)

### 1.1 The edition, from the book's own title page

Source lines 7–51, quoted as OCR prints them:

```
7|NINTH VOLUME.
10|Pe OTALOGUES OF SLs GREGORY,
20|POR DIALOGUES OF
21|REeGREGORY THE GREAT.
26|AN OLD ENGLISH VERSION. é oe ES ea
32|HENRY JAMES COLERIDGE
35|OF THE SOCIETY OF JESUS.
45|BURNS AND OATES,’ PORTMAN STREET
48|AND PATERNOSTER ROW.
51|1874.
```

`NINTH VOLUME` is the Quarterly Series volume number; `BURNS AND OATES` with
`1874` fixes printer, publisher and year. The work is therefore H. J. Coleridge,
*The Dialogues of Saint Gregory the Great* (London: Burns & Oates, 1874),
Quarterly Series IX.

### 1.2 The translator, from Coleridge's own preface

Lines 964–1016:

```
964|The remarks printed above have been taken in an
967|words as to the translation of SA Gregory's Dialogues,
968|which is contained in this volume. It has been taken from
969|a small duodecimo volume, printed in the beginning of the
970|seventeenth century, the title page of which in the copy
971|which have been used for transcription, is unfortunately lost.
972|The dedication is to Anne of Denmark, queen of James
982|the First ; it is dated January 1, 1608, and is signed P. W.
983|It is evidently the work of an English Catholic, desirous to
984|interest the queen in favour of the ancient religion.
994|In the present reprint all these additions are
995|omitted, as well as the dedication and preface. The
996|original translation has been scrupulously adhered to,
997|except as to the spelling, which has been corrected, and
998|as to places where the original was wrongly rendered.
1013|: H. J.C.
1016|London, Feast of the Annunciation, 1874.
```

So: the English is **P. W.'s 1608 translation**, reprinted from a copy whose
title page is lost, identified by the dedication to Anne of Denmark dated
1 January 1608 and signed `P. W.`; Coleridge modernised spelling and corrected
wrong renderings, and omitted the 1608 additions (Augustine's *City of God*
xxii, Bernard, Eusebius, Sozomen, Evagrius) and the dedication. Those additions
are therefore **not** in this import, and the extractor never sees them.

**Public domain:** the translation is 1608; Coleridge died 1893 and this volume
was printed 1874. Neither is in copyright in any Berne term. The row's
`public_domain_rationale` says the same and says it is not a legal opinion.

### 1.3 What was excluded, and why

Three other English *Dialogues* circulate. All three are excluded and none was
fetched, sampled or used:

- **IA `DialoguesGregoryTheGreatPopeSt.O5089` — the 1959 Zimmerman translation,
  with a copyright page.** This is the trap: its OCR is the most structurally
  legible *Dialogues* on the Archive (typed, not scanned from letterpress), so a
  structural extractor written against it would look far easier. It is in
  copyright and is not used anywhere in this import.
- **IA `dialoguesofgrego00greg` — Myra L. Uhlfelder (Bobbs-Merrill, 1967)**,
  Book II only, in copyright.
- **Adalbert de Vogüé, *Sources Chrétiennes* 251/260/265 (1978–80)** — French
  with facing Latin, in copyright, and not an English witness at all.

---

## 2. Slice: what is imported and what is claimed

The volume's first 3,075 lines are Coleridge's 28-page editorial introduction
(his essay on Gregory and the *Dialogues*, the note on the translation quoted
above, and the table of contents). **They are excluded.** They are not Gregory's
text, they are not the 1608 translation, and importing them would put a
nineteenth-century Jesuit essay inside Book I.

- **Slice opens** at source line 3076 `BOOK THE FIRST`.
- **Slice closes** before source line 14626, the back cover's catalogue heading
  `__ COLERIDGE, .- Hed.»`. The extractor requires exactly one line matching
  `^BOOK THE FIRST` and exactly one matching `^__ COLERIDGE` in the file, and
  refuses otherwise, so the boundary cannot drift silently.
- **Last stored line** is source 14620, `unto Almighty God.` — the end of Book IV
  chapter 60:

```
14614|whilst He that examineth our sins doth expect our con-
14615|version and amendment, let us mollify with tears the
14616|hardness of our heart, and with sincere charity love our
14617|neighbours: and then dare I speak it boldly, that we
14618|shall not have any need of the holy Sacrifice after our
14619|death, if before death we offer up ourselves for a sacrifice
14620|unto Almighty God.
14621|
14623|208.26
14626|__ COLERIDGE, .- Hed.»
14627|| Dialogues of St. Gregory the Grea
14630|TITLE
```

The row's stored tail reads `…f the holy Sacrifice after our death, if before
death we offer up ourselves for a sacrifice unto Almighty God.` and line 14621
onwards (scan artefact `208.26`, then the publisher's catalogue) is in no row.

### 2.1 Line census — every non-blank line claimed exactly once

Slice 3076–14625 contains **9,218 non-blank lines**. The extractor keeps a
`Map<lineIndex, role>`; a second claim of a line with a different role is a
`ParseError`, and any non-blank line still unclaimed at the end is a
`ParseError`. Measured:

| Role | Lines | Kept? |
| --- | ---: | --- |
| `body` | 8,491 | prose |
| `title` | 270 | argument lines under a chapter head |
| `heading` | 151 | the `CHAPTER N.` lines |
| `pageHeaderFirst` | 105 | discarded |
| `runningHead` | 104 | discarded |
| `pageDebris` | 54 | discarded |
| `footnoteLine` | 25 | discarded |
| `bannerOrnament` | 9 | discarded |
| `bookBanner` | 4 | discarded (the book number comes from position) |
| `folio` | 4 | discarded |
| `bookSubtitle` | 1 | discarded |
| **total claimed** | **9,218** | **0 unclaimed, 0 double-claimed** |
| of which page furniture | 305 | |

The book banners are 3,076 `BOOK THE FIRST`, 5,053 `Beeeook THE SECOND, .`,
7,516 `BOOK THE TH` (Third) and 10,749 `BOOK THE FOURTH.` — the first and last
legible, the middle two recovered from the sequence, which is why the extractor
requires all four to match, in order, inside the slice. (A fifth `BOOK THE
FOURTH.` at line 2,256 is in the table of contents and outside the slice; the
slice gate is what keeps it out.)

---

## 3. Reconciliation standard, stated and defended

**There is no diff 0 here and none is claimed.** Diff 0 needs a countable printed
source. This is a 557 KB OCR of a 455-page letterpress volume: the scan drops
heading lines, misreads Roman numerals and interleaves running heads with prose.
There is no second transcription of the same 1874 setting to diff against — and
the only clean English *Dialogues* on the Archive is the in-copyright 1959
Zimmerman, which is excluded above. Diffing against it would be both a copyright
breach and a category error (two different translations).

The standard used instead, and the reason it is not weaker than a diff:

1. **Every non-blank line in the slice is claimed exactly once** (§2.1). This is
   stronger than a word count: it is a total accounting of the input. A line
   cannot be silently dropped (unclaimed ⇒ throw) or consumed twice
   (double-claim ⇒ throw).
2. **Every transformation is counted** in a ledger (§3.1), and the word
   arithmetic in §6 reconciles the slice's 88,659 whitespace words to the 87,153
   stored.
3. **Every chapter must be present, contiguous and in order** (§4): a lost,
   duplicated or out-of-sequence chapter throws, and the numerals themselves are
   repaired only by edit distance against I–LX, never by guessing.
4. **Nothing is invented.** Every recovered heading is the printed title line
   immediately below the corrupt heading, quoted in §5; the four corrupt numerals
   are recovered from the sequence, not from the numeral.

### 3.1 Transformation ledger

Counted by the extractor and printed by `scripts/dialogues-ledger.ts`:

| Rule | Applications |
| --- | ---: |
| hyphen-broken word rejoined (within a paragraph) | 471 |
| … of which whitespace tokens absorbed | 471 |
| page-break word rejoined (`con-` / blank / `version`) | 18 |
| hyphen at the start of a continuation line repaired (`- Angel`) | 10 |
| page-break sentence rejoined (no hyphen) | 287 |
| speaker tag canonicalised (`Grecory.—` → `GREGORY.—` etc.) | 213 |
| chapter numeral repaired by edit distance to I–LX | 18 |
| chapter numeral **recovered from sequence** (heading line lost) | 7 |
| title terminal punctuation repaired (`,;:` → `.`) | 19 |
| trailing folio stripped from a title line | 5 |
| leading junk stripped from a title line | 2 |

Speaker canonicalisation is the §6 rule applied literally: a leading token of
2–14 letters followed by an optional `. ,` and a dash, matched case-insensitively
against the `Grecory` family (`^gr(e|ec)`) or the `PETER` family
(`^p(re|ete|rte|et)`), becomes `GREGORY.—` or `PETER.—`. The 213 applications
include the 101 literal `Grecory.—`, the 36 `Preter.`/`Prter.`/`PeTER.`/
`PreTER.`/`PrTeR.`/`PreteR.` forms, the 17 case-noise forms (`GrecorRy`,
`GrEGORY`, `GREGoRY`, `GreGory`, `GreGoRyY`, `GrecorY`, `GrrEGcorRY`) and the
well-formed rest, which canonicalise to themselves.

Numerals are read by `romanToInt` only after an edit-distance match against the
canonical strings `CHAPTER I` … `CHAPTER LX` (distance ≤ 2 on the token). That
is what makes `CHAPTER IL.` = II rather than 49, `VIL.` = VII, `XIT.` = XII,
`XY` = XV, `XVIBEI.` = XVIII and `XXXIT-` = XXXII. A numeral further than
distance 2 from every canonical string, or one that disagrees with the sequence,
is **not** repaired: the extractor takes the sequence position as the chapter
number and records the heading in `recovered` (all seven are in §5), so the
stored chapter number can never be the OCR's misreading.

The three unexplained characters this produces are recorded, not normalised:
seven headings whose `CHAPTER N.` line is unreadable, and `CHAPTER XxX.` at
source 6,461 — printed 30, but the chapter is the twentieth, and the sequence
wins.

---

## 4. Chapter sequence

Read live from the database after the import:

```
 b | rows | lo | hi | intro | gaps
---+------+----+----+-------+------
 1 |   13 |  0 | 12 |     1 | null
 2 |   39 |  0 | 38 |     1 | null
 3 |   39 |  0 | 38 |     1 | null
 4 |   60 |  1 | 60 |     0 | null
```

13 + 39 + 39 + 60 = **151 rows** = 148 numbered chapters (12 + 38 + 38 + 60) plus
the three unnumbered Introductions of Books I–III. `gaps` is `null` for every
book: no missing, no duplicated and no out-of-range chapter. Book IV prints no
introduction — its banner at source 10,749 is followed directly by `CHAPTER I:`
at 10,762 — so `chapter_number: 0` does not exist for book 4 and the reader does
not show a phantom "Book 4 — Introduction".

`section_number` is **0 on every row**. The edition prints `CHAPTER N.` then a
title line then continuous prose; it divides no chapter internally, so there is
no printed division to honour. Splitting one would be inventing a structure.

The title line is stored as the head of `full_text` (the same convention the
other historical works use: the chapter label and title open the row, then the
prose), and the reader derives the visible `section_title` from it. Example
stored rows:

```
1/0  INTRODUCTION. BEING upon a certain day too much overcharged with the
     troubles of worldly business …
1/1  CHAPTER I. Of Honoratus, Abbot of the Monastery of Fondt. In times past,
     one Venantius, a nobleman, had a living in the country of Samnium …
4/60 CHAPTER LX. That we ought to pardon other men their sins, that we may
     obtain remission of our own. …
```

---

## 5. The seven recovered headings

Each is a `CHAPTER N.` line the OCR destroyed. The recovery is **positional**
(the chapter follows the previous one, so its number is the next in sequence)
plus the **printed title line**, which survives in every case; the title is kept
verbatim. Source line numbers are the raw file's.

| Row | Source | Printed heading, as OCR reads it | Printed title line (verbatim, line no.) | Stored heading |
| --- | --- | --- | --- | --- |
| II.2 | 5,228 | `CHAP IMR: SUL:` | `How he overcame a great Temptation of the Flesh.` (5,229) | `CHAPTER II. How he overcame a great Temptation of the Flesh.` |
| II.3 | 5,303 | `CEA Re Tl:` | `Hlow Bennet, by the sign of the holy Cross, brake a drinking-glass in pieces.` (5,306–5,307) | `CHAPTER III. Hlow Bennet, by the sign of the holy Cross, brake a drinking-glass in pieces.` |
| II.20 | 6,461 | `CHAPTER XxX.` (reads 30) | `How holy Bennet knew the proud thought of one of his Monks.` (6,464–6,465) | `CHAPTER XX. How holy Bennet knew the proud thought of one of his Monks.` |
| III.7 | 7,904 | `CHARTER Wit;` | `Of Andrew, Bishop of Fondi.` (7,905) | `CHAPTER VII. Of Andrew, Bishop of Fondi.` |
| III.10 | 8,108 | `CHARTER 2xe` | `Of Sabinus, Bishop of Piacenza.` (8,109) | `CHAPTER X. Of Sabinus, Bishop of Piacenza.` |
| IV.13 | 11,545 | `CHAPTER OXI,` | `Of the death of a Nun called Galla.` (11,546) | `CHAPTER XIII. Of the death of a Nun called Galla.` |
| IV.27 | 12,360 | `CHAP TERA XexwVvalle` | `Of the death of the Count Theophanius.` (12,361) | `CHAPTER XXVII. Of the death of the Count Theophanius.` |

The brief named three of these (II.3, III.7, III.10); the other four were
recovered by the same rule and are listed so that nothing hides. `II.3`'s title
line keeps the scan's `Hlow` — see §9.

Two title lines were repaired only for their terminal punctuation
(`titleTerminalPunctuationRepaired`, 19 cases: the edition prints
`Of Andrew, Bishop of Fondi,` and the extractor closes it with a full stop), five
lost a trailing folio numeral (`trailingFolioStripped`), and two lost leading
junk (`titleLeadingJunkStripped`).

---

## 6. Word count against the 87,838 reference

The report's 87,838 is a word count of the body region on a particular
tokenisation, and is not reproducible from this file byte for byte; the numbers
below are measured, and the residual is named rather than smoothed.

| Step | Words |
| --- | ---: |
| Whitespace words in the slice (lines 3076–14625) | 88,659 |
| − words on the 305 discarded furniture lines | −935 |
| = words in body, title and heading lines | 87,724 |
| − hyphen joins (471 intra-paragraph + 18 page-break + 10 continuation = 499 merges) | −499 |
| − stripped folios (5) and title junk (2) | −7 |
| − residual not attributable to a single labelled rule | −65 |
| **stored `full_text` words (measured in Postgres)** | **87,153** |

Of the stored total, 84,303 words are body prose and 2,252 are headings and
titles (84,303 + 2,252 = 86,555 tokens; the 598-word difference is punctuation
that the token counter keeps as a token and Postgres's `\s+` split does not).

The reference's 87,838 sits 114 words (0.13 %) above the 87,724 pre-merge line:
the reference counts each half of a hyphen-broken word as a word, which is what
this extractor deliberately does not. Against the stored 87,153 the reference is
685 words (0.78 %) higher, and that is the 499 hyphen merges plus the furniture
and separator clean-up. Nothing is missing that the reference counts; the
reference counts fragments the page does not print as words.

The 65-word residual is stated rather than attributed. Two causes could account
for it and neither is proven: page headers that ran *into* a body line (only the
105 headers that occupy their own line are in the 935) and separators around
speaker tags that collapse two whitespace tokens into one. It is 0.07 % of the
slice and it is visible in the arithmetic, which is the point of publishing the
ledger.

---

## 7. Database verification

Connection: Supabase MCP `execute_sql`, project `quxkresmbyfgfzaemadj`, role
`postgres`. `.env.local`'s `POSTGRES_URL` is stale (28P01) and was not used.

**Before the import:** 78 works, 42 authors, 10,289 rows, newest `updated_at`
`2026-11-25 01:53:36.888853+00`.

**After (`--only-work "Dialogues" --only-author "Gregory" --prune-stale`):**

```
rows | untouched | dialogues | works | newest (Dialogues)
-----+-----------+-----------+-------+---------------------------
10440|     10289 |       151 |    79 | 2026-11-25 04:02:55.652418+00
```

- **10,440** rows = 10,289 + 151.
- **10,289** rows still have `updated_at <= '2026-11-25 01:53:36.888853+00'`:
  every pre-existing row is byte-identical and untouched.
- **151** rows belong to `Dialogues` by `Gregory the Great`; all carry
  `updated_at` 04:02:55 and none of the 10,289.
- **79** distinct work titles (78 → 79).
- Author count stays **42**: Gregory the Great was already in the library for the
  *Pastoral Rule*, so this is a new work under an existing author, and
  `lib/library/authors.ts` only widened his note — it did not add a row.
- `pruned 0 stale/legacy row(s)` — the Dialogues work is a first import, so
  nothing was replaced.

The import was run twice: once before and once after the hyphen-continuation fix
in §3.1. The second run used `--force` (the state file had marked the work done)
and upserted the same 151 rows; the split above is from after the second run, so
the 10,289 figure holds for the final content, not an intermediate one.

Row-level spot checks:

| Row | Value |
| --- | --- |
| translator | `P. W. (1608), edited by Henry James Coleridge` |
| source_edition | `Internet Archive: dialoguesofstgre0000henr (Burns & Oates, 1874; ed. H. J. Coleridge; P. W. translation of 1608)` |
| source_url | the `_djvu.txt` URL of §1 |
| 1/1 first words | `CHAPTER I. Of Honoratus, Abbot of the Monastery of Fondt. In times past, one Venantius, a nobleman, had a living in the country of Samnium…` |
| 4/60 last words | `…if before death we offer up ourselves for a sacrifice unto Almighty God.` |

---

## 8. Tests, old → new

| Test | Before | After | Why |
| --- | --- | --- | --- |
| `tests/library/library-catalog.test.ts` | `toHaveLength(78)` | `toHaveLength(79)` | one new curated work |
| `tests/library/author-pages.test.ts` | 42 authors | unchanged | Gregory already existed |
| `tests/library/section-labels.test.ts` | — | new `describe`, 8 assertions | `Book N — Introduction` for books 1–3, `Chapter 1/38/60`, `partLabel` `Book 4`, and an explicit assertion that a chapter-0 row is labelled per book (the "falls through to Book 1 — Introduction" bug class) |
| `tests/historical/sections.test.ts` | — | new `describe`, 6 tests + fixture | 151 rows, 12/38/38/60 + 3 intros, the seven recovered headings, speaker canonicalisation, running-head and folio removal, closed ledger, and the fail-closed cases (double claim, non-consecutive chapter) |
| `tests/seo/sitemap.test.ts` | comment 78 works / 10,127 units | 79 works / 10,278 units / 29,153 URLs | derived counts |
| `lib/library/catalog.ts` | — | 164-char blurb | every work must carry a description before it opens |
| `lib/library/authors.ts` | *Pastoral Rule* only | adds *Dialogues* | existing author, widened note |
| `scripts/lib/ccel/types.ts` | — | `'ia-dialogues-of-gregory'` | extractor id |
| `AGENTS.md` | — | dated sitemap paragraph | 42/79/10,278/10,440/29,153 |

`tests/historical/source-scope.test.ts` and `source-identity.test.ts` are
**unchanged**: they enumerate CCEL sources only, and this is an Internet Archive
item, exactly as the early-modern import left them.

`npx tsc --noEmit` — clean.
`npx vitest run` — **256 files, 4,035 tests passed**. The pass adds six extractor
tests (`section extractors: Gregory the Dialogues`) and one label test with eight
assertions; both blocks are named above.

---

## 9. Sitemap

Derived live, never hand-edited:

```
14,407  lexicon surfaces (14,362 entries + 5 hubs + 40 windows)
 4,347  listing, era, static, docs, education and blog surfaces
   121  authors + works (42 + 79)
10,278  section paths: librarySectionRoutesForRows over the 10,440 rows,
        which collapses 162 duplicate coordinates in a Map
------
29,153  <loc>
```

A local production build (`npm run build`, `npm start`, `curl /sitemap.xml`)
served **29,153** `<loc>` tags, **0** duplicates, with 152 Dialogues URLs (the
work page plus all 151 sections) present.

The terms are consistent with the previous entry
(`docs/audits/2026-11-25-early-modern-demonology.md`, 29,001): authors stay at
42, works go 78 → 79 (+1), rows go 10,289 → 10,440 (+151), and the section term
goes 10,127 → 10,278 (+151, because none of the 151 new coordinates duplicates
an existing one). 29,001 + 151 + 1 = **29,153**, and the 10,440 rows minus the
162 long-standing duplicate coordinates gives exactly 10,278 — so the section
term and the row count reconcile, not just the total.

`AGENTS.md` carries the dated paragraph with 42 / 79 / 10,278 / 10,440 / 29,153.

---

## 10. Residues, recorded not fixed

1. **21 mid-line hyphen artefacts.** The brief's rejoin rule covers hyphens at a
   line end. These are hyphen-plus-space *inside* a printed line — `to that-
   soul`, `lest the - monks`, `excel- _ lent`, `I2- willing` — and removing them
   would be an editorial rule the brief does not authorise. They are visible in
   the text but change no word's identity.
2. **`Hlow Bennet` (Book II ch. 3).** The surviving title line reads `Hlow`, and
   it is kept: a one-letter OCR repair to `How` is not in the ledger.
3. **`Fondt` (Book I ch. 1).** OCR for `Fondi` in a title; kept.
4. **Seven corrupt headings** keep their recovered numbers but their printed
   garbage is not stored anywhere; the originals are in §5 for the record.
5. **Book IV's banner** is `BOOK THE FOURTH.` (legible) while Books II and III are
   corrupt (`Beeeook THE SECOND, .`, `BOOK THE TH`); all four are accepted by
   position and order, so a lost banner in a future re-OCR fails loudly.
6. **The publisher's catalogue** (source 14626+) and the scan artefact `208.26`
   at 14623 are excluded by the slice-end gate, not by a keyword filter.

No text was invented, no chapter was inferred from a page image (the sequence
plus the printed title sufficed in every case), and no gate was weakened.
