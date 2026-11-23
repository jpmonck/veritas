# Library breadth, pass 3 — 2026-11-23

Continues `2026-11-23-library-breadth.md` and `-2.md`. Every work below was
measured before import, gated on its printed headings, imported without
`--prune-stale`, verified in SQL, and only then accepted. A measured deferral is
recorded where the transcription cannot supply a faithful structure.

## A. Works shipped in this pass

### A.1 Blaise Pascal, *Pensées*

- **Source:** Project Gutenberg eBook #18269, `18269-0.txt`.
- **Edition:** the ebook's own front matter says "Published 1958 by E. P.
  Dutton & Co., Inc." The source prints **no translator's name**, so the rows
  record no translator. (The commonly cited Trotter name is not printed in this
  transcription and is therefore not asserted.)
- **Structure gate:** 14 `SECTION` headings, then thoughts numbered 1–923,
  consecutive; the extractor stops at `NOTES`.
- **Rows:** 937 (14 section openings + 923 thoughts), coordinates
  `book_number` 1–14, `chapter_number` 0–923, `section_number` 0.
- **Characters:** 532,979 total, 435,969 non-whitespace.
- **Verification:** 937 distinct coordinates, 0 null `import_key`, 0 `chunk:`
  locators, 0 empty bodies, character reconciliation exact.

### A.2 Jeremy Taylor, *Holy Living*

- **Source:** CCEL `taylor/holy_living`, plain-text cache.
- **Edition/translator:** written in English; the edition names no translator.
- **Structure gate:** four `CHAPTER` headings and 23 Roman `SECTION` headings
  (3, 6, 4, 10 per chapter), ending at the auto-generated `Indexes`.
- **Rows:** 27 (4 chapter openings + 23 sections), `book_number` 1–4,
  `chapter_number` 0–10.
- **Characters:** 670,940 total, 547,710 non-whitespace.
- **Verification:** 27 distinct coordinates, 0 null keys, 0 `chunk:` locators,
  0 empty bodies, character reconciliation exact.

### A.3 William Law, *A Serious Call to a Devout and Holy Life*

- **Source:** CCEL `law/serious_call`, plain-text cache.
- **Edition/translator:** written in English; the edition names no translator.
- **Structure gate:** 24 consecutive `CHAPTER I`–`CHAPTER XXIV` headings,
  ending at `Indexes`.
- **Rows:** 24, `book_number` 1, `chapter_number` 1–24.
- **Characters:** 723,308 total, 587,872 non-whitespace.
- **Verification:** 24 distinct coordinates, 0 null keys, 0 `chunk:` locators,
  0 empty bodies, character reconciliation exact.
- **Identity note:** the fail-closed author gate needed a three-character floor
  for distinctive author tokens (`Law`), because `William` alone is a common
  given name. Title matching keeps the four-character floor.

### A.4 John Wesley, *Sermons on Several Occasions*

- **Source:** CCEL `wesley/sermons`, plain-text cache.
- **Edition/translator:** written in English; the edition names no translator.
- **Structure gate:** five printed series and 141 numbered sermons
  (53 + 55 + 18 + 7 + 8), consecutive 1–141, ending at `Indexes`. The front
  title index is skipped, not imported.
- **Rows:** 141, `book_number` 1–5, `chapter_number` 1–141.
- **Characters:** 3,601,266 total, 2,937,443 non-whitespace.
- **Verification:** 141 distinct coordinates, 0 null keys, 0 `chunk:` locators,
  0 empty bodies, character reconciliation exact.

## B. Phase B retries

### B.1 Shipped: Athanasius, *Life of Antony*

- **Source:** CCEL `schaff/npnf204` (NPNF2-04, Schaff & Wace, 1892), sliced from
  the body title `Life of Antony.` to the next work's `Introduction to Ad
  Episcopos Ægypti Et Libyæ Epistola Encyclica.`
- **Translator evidence:** the volume's preliminary note to the work reads "For
  the translation of the text I am indebted to my friend and colleague the Rev.
  H. Ellershaw, jun." The rows record `Rev. H. Ellershaw`.
- **Structure gate:** the body prints a numbered paragraph for every section,
  1–94 consecutive after the work's address. The numbering is read outside
  footnote blocks: a footnote continuation can itself begin with a bare number
  (`Vit. Pachom. 63.`), and an inline bracket can begin a prose line
  (`convent` / `[994] to be brought up`). The extractor opens a footnote block
  only when a `[nnn]` entry is the first line after a rule. This is the defect
  that produced a 65-of-94 first attempt; the gate refused the import.
- **Rows:** 94, `book_number` 1, `chapter_number` 1–94, `section_number` 0. The
  address before section 1 is stored as the opening of section 1; no invented
  "Prologue" row and no unlinkable chapter-0 page.
- **Characters:** 144,141 total, 117,092 non-whitespace.
- **Verification:** 94 distinct coordinates, 0 null `import_key`, 0 `chunk:`
  locators, 0 empty bodies, `min(chapter)=1`, `max(chapter)=94`.
- **Character reconciliation:** source slice (title line through the last
  section, rules excluded) is 116,541 non-whitespace. Rows replace the title
  (13 chars) and each printed number plus its period (94 tokens, 273 chars)
  with `Section N` headings (931 chars), dropping one heading period per row
  (94). `116541 − 13 − 273 + 931 − 94 = 117092`: exact, zero prose lost.

### B.2 Measured deferral: Origen, *On First Principles*

- **ANF04 (Schaff, 1886), `schaff/anf04`, translator Frederick Crombie:** the
  main text is Rufinus's Latin recension (Preface + Book I 8 chapters, Book II
  11, Book III 1, Book IV 1 = 22 rows). But the volume prints the Greek
  recension of Book III (**Chapter I–VI**, repeating `Chapter I`) between
  Rufinus's Book III and Book IV, and the Greek Book IV after Rufinus's Book IV.
  There is no contiguous slice that yields all four Rufinus books without
  skipping a printed block, and the repeated ordinals cannot be stored as
  consecutive chapters without inventing coordinates.
- **Other transcriptions:** no standalone CCEL plain text exists
  (`origen/de_principiis`, `origen/principles`, `origen/first_principles` all
  404 on 2026-11-23); Gutenberg #70561 interleaves the Latin and Greek versions
  with repeated `CHAPTER I` headings and `FROM THE LATIN` / `FROM THE GREEK`
  rubrics.
- **Disposition:** deferred. Storing only the Rufinus recension would silently
  omit the Greek Books III–IV; storing both requires invented coordinates.

### B.3 Still deferred, re-measured

| Work | Measurement |
| --- | --- |
| Origen, *Against Celsus* | Already shipped in the earlier pass; no re-attempt needed. |
| Richard Hooker, *Of the Laws of Ecclesiastical Polity* | CCEL `hooker/laws` 404; CCEL `reform1..3` are image placeholders; Gutenberg #18816 is Oliver Optic; the OLL/Liberty Fund text covers Books I–III only and omits IV–VIII; IA DJVU OCR is garbled. |
| Luther, *The Bondage of the Will* | CCEL `bondage.txt` (Cole) has descriptive subheadings, no consecutive numbered chapters. |
| Luther, *The Large Catechism* | CCEL `largecat.txt` prints five unnumbered part headings; commandments are inline and unnumbered. |
| Bernard of Clairvaux, *Sermons on the Song of Songs* | CCEL has no English text ("Wanted"); sacred-texts.com returns 403; IA carries only Latin. |
| Chrysostom, *Homilies on Matthew* | CCEL NPNF1-10 lacks headings 20, 53, 54, 58, 79 (86 unique homilies of 90); the IA ABBYY text lacks HOMILY LVIII. No transcription prints all 90. |

## C. Tests and labels

- `tests/historical/sections.test.ts`: fixture for *Life of Antony* (94 sections,
  duplicate title in a TOC, a footnote-number continuation, an inline bracket),
  plus fail-closed tests for a missing section and a missing end boundary.
- `tests/library/section-labels.test.ts`: `Life of Antony` labels its divisions
  `Section N`.
- `tests/historical/source-scope.test.ts`: the new sectioned title is registered.
- `tests/library/library-catalog.test.ts`: curated count 55.
