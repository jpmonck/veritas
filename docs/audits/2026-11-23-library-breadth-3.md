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
| Richard Hooker, *Of the Laws of Ecclesiastical Polity* | CCEL `hooker/laws` 404; CCEL `reform1..3` are image placeholders; Gutenberg #18816 is Oliver Optic; the OLL/Liberty Fund text covers Books I–III only and omits IV–VIII. The Internet Archive text **is** fetchable: `oflawsofecclesia01hookuoft` (Everyman's Library, Books I–IV, Ronald Bayne introduction) returns 1,181,072 bytes, not garbled beyond use — but the body prints each chapter's number only in the summary table ("The Matter Contained in This First Book", I–XVI) and titles chapters solely as running heads (`148 Cause of writing this Discourse`), so no chapter heading ordinal is printed where a chapter begins. The two Google scans (`lawsecclesiasti01/02hookgoog`) add no chapter headings and carry heavy OCR noise (`standcth`, `VY` for V). Books V–VIII are absent from every fetched scan. Deferring rather than inferring chapter boundaries from running heads. |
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

## D. Phase C: site-wide quality (measured 2026-11-24)

### D.1 Scripture reader

- **Keyboard navigation.** On `/word/read` (John 1), `ArrowRight` moved the
  reader to John 2 without a reload: the live region read `John 2`, 437 linked
  Greek words rendered, and the first ESV verse was present ("On the third day
  there was a wedding at Cana…"). No blank pane. `ArrowLeft`/`ArrowRight` are
  ignored inside inputs, selects, contenteditable areas and the interlinear
  token grid, as `components/bible-reader.tsx` documents.
- **Focus management.** Keyboard chapter changes deliberately leave focus on
  `BODY`; the polite live region announces the new book and chapter. This is
  the contract pinned by `tests/components/reader-navigation-contract.test.ts`,
  and it held in the browser (`document.activeElement` was `BODY`).
- **Language runs.** `/word/read` John 1 carried **1,704** elements with
  `lang="he"`, `lang="grc"` or `lang="el"`.
- **Touch targets.** The Previous/Next chapter buttons measured **44 × 44 px**
  at a 320 px viewport.
- **Overflow.** `document.documentElement.scrollWidth` equalled `innerWidth`
  at **320, 375, 768 and 1,280 px** on `/read/psalms/119`, and at 320 px on
  `/word/read`: no horizontal overflow.
- **No silent blank panes.** Server HTML for `/read/obadiah/1` and
  `/read/2-john/1` contains the verses ("The vision of Obadiah", "Edom",
  "Verse 1"), not a loading placeholder. `/read/psalms/119` serves 326 KB of
  rendered HTML with no unavailability notice.

### D.2 Search coverage

The public search page composes its answer through `/api/research`, which calls
an external model; evaluating that page would spend model budget, so it was not
invoked. Coverage was measured at the deterministic layer the historical agent
actually queries (`lib/agents/historical-agent.ts`, `historical_texts` with
`full_text`/`work_title`/`author` matching), using read-only SQL:

| Query | Rows | Authors | Works |
| --- | ---: | ---: | ---: |
| `Cloud of Unknowing` | 75 | 1 | 1 |
| `Life of Antony` | 94 | 1 | 1 |
| `Pascal` | 944 | 3 | 6 |
| `Wesley` | 148 | 3 | 6 |
| `Bede` | 250 | 17 | 26 |
| `Hooker` | 14 | 5 | 9 |

Every newly added work is reachable by its own title; every newly added author
is reachable by surname. The `Hooker` rows are mentions inside other works;
Hooker himself remains unshipped (see D.5).

### D.3 Performance

Five sequential production requests per route, warm CDN; TTFB medians:

| Route | Median TTFB |
| --- | ---: |
| `/` | 118 ms |
| `/read/psalms/119` | 219 ms |
| `/lexicon` | 129 ms |
| `/scholar/historical-texts` | 153 ms |
| `/scholar/historical-texts/augustine-of-hippo/city-of-god/3/14` | 220 ms |

The library index no longer makes ten sequential PostgREST round trips: the
`historical_work_index()` RPC returns all 63 grouped works in one call.
`EXPLAIN (ANALYZE)` measured **44.4 ms** execution / 1.4 ms planning for the
grouped scan. No route regressed; the two slowest (a Psalm of 176 verses and a
deep article page) are content-size bound, not query bound.

### D.4 Internal linking and ordering

A two-hop crawl from `/explore` and `/scholar` (following only listing pages)
reached **95 / 95** historical author and work pages advertised in the
sitemap: **32** author pages and **63** work pages, **0 orphans**. `/explore`
renders the four eras in order (Early Church, Medieval, Reformation, Modern)
with works grouped under each author and authors alphabetical within the era;
its "Browse by author" block links all 32 author pages directly.

### D.5 Metadata spot-audit

Twenty random sitemap URLs (plus the new Pascal and Antony work pages and a
deep Calvin article) were fetched from production. **20 / 20** returned 200,
had an absolute self-referential canonical, a unique non-empty `<title>`, and
one or more JSON-LD blocks that parsed as JSON. Types observed: `Book`/
`Chapter` + `BreadcrumbList`, `DefinedTerm` + `BreadcrumbList`, and
`LearningResource` + `BreadcrumbList` for the lesson pages. No failures.

### D.6 Deferrals after re-measurement

- **Origen, *On First Principles***: still blocked by the printed structure
  (Rufinus's Books I–IV with the Greek recension of III–IV interleaved and
  repeated chapter ordinals). No single-recension English transcription found.
- **Athanasius, *Life of Antony***: **shipped** (94 sections); the earlier
  deferral was a parser defect, not a source gap.
- **Origen, *Against Celsus***: already shipped.
- **Hooker, *Laws***: CCEL 404/image placeholders; Gutenberg #18816 is a
  different book; the Liberty Fund text is Books I–III only; IA OCR garbled.
- **Bernard, *Sermons on the Song of Songs***: no public-domain English
  transcription with printed sermon numbers located.
- **Chrysostom, *Homilies on Matthew***: no transcription prints all 90
  homilies (CCEL misses 20, 53, 54, 58, 79; IA ABBYY misses LVIII).
- **Gregory the Great, *Moralia in Job* / *Forty Gospel Homilies***: CCEL's
  author page (`https://ccel.org/ccel/gregory`) lists only *Pastoral Rule*
  (already shipped); `ccel.org/ccel/gregory/moralia` and `/homilies` return
  404. Internet Archive has no English *Moralia in Job* (the 21 hits are Latin
  manuscripts) and its only *Forty Gospel Homilies* record is the 2009
  Cistercian Publications edition, not a public-domain transcription.
  sacred-texts.com returned 403 (fetch block, not a parse result). Deferred:
  no public-domain English text with printed book/homily numbers located.
