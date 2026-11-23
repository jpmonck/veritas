# Deep structure, all works: what the sources print and what the library now stores

Date: 2026-11-23. Project `quxkresmbyfgfzaemadj` (`veritas`), production
`https://www.veritasapp.au`. HEAD before the work: `d88ee8d`.

The Summa Theologica pass (`docs/audits/2026-11-23-deep-structure.md`) replaced
819 arbitrary 20k-character chunks with 3,738 rows at three printed levels and
recorded the other works as measured, not shipped. This pass applies the same
method to every other work whose stored source prints its units, one work at a
time, and re-measures the ones that do not. No migration was applied, no
`book_number` / `chapter_number` / `section_number` semantics changed, and no
existing schema column was added.

The rule throughout: **a heading, book boundary or chapter number is stored only
if the source prints it.** Where a boundary is derived (On Christian Doctrine's
chapter resets), the extractor proves the derivation against the printed
contents and the printed chapter sequences before it writes anything. Where the
proof cannot be made, the work stays flat and this document records the exact
measurement.

## 1. What shipped

| Work | Source used | Rows | Books | Chapters | Articles | Stored non-ws chars | Commit |
| --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| On Christian Doctrine | CCEL, `augustine/doctrine` | 154 | 4 | 150 | 0 | 300,975 | `dae15b0` |
| City of God | Gutenberg #45304, Dods Vol. I | 383 | 13 | 370 | 0 | 1,062,753 | `e32c1bc` |
| Confessions | CCEL, Outler | 288 | 13 | 275 | 0 | 581,940 | `7b113e8` |
| Enchiridion | CCEL, Outler | 34 | 1 | 33 | 0 | 153,364 | `95c1288` |
| Commentary on Galatians | CCEL, Graebner | 7 | 1 | 6 | 0 | 383,972 | `3e415db` |
| Summa Theologica (precedent) | CCEL, English Dominican | 3,738 | 5 | 613 | 3,120 | 11,937,604 | `4a99bd7` |

Each row is a printed unit, not a chunk. Every sectioned work in
`historical_texts` now holds **5,924 printed units**: 866 in the five new works,
3,738 in the Summa, and the rest in works that were already structured
(Trinity, Tractates, the homilies, Justin, Irenaeus, Anselm, Newman, …) and were
not touched. Every new work's rows have a
non-null `import_key`, a structural `source_locator`, and no `chunk:` locator.

## 2. On Christian Doctrine — 4 books, 150 printed chapters

The CCEL volume prints four books in its contents, one `BOOK I.` heading in the
body, and **150 `Chapter N` headings**. It prints no body heading for Books II,
III or IV. The book boundaries are unambiguous because each is a chapter-number
reset followed by the book's own unheaded argument, and each is separated by
CCEL's only double rule lines:

| Book | Chapter sequence | Chapters | Rows emitted |
| ---: | --- | ---: | ---: |
| 1 | 1–40 | 40 | 41 (opening + 40) |
| 2 | 1–42 | 42 | 43 |
| 3 | 1–37 | 37 | 38 |
| 4 | 1–31 | 31 | 32 |
| | | **150** | **154** |

The extractor gates all of it before writing:

- 150 chapter headings, exactly, each read back as `Chapter N`.
- The contents must print `BOOK I, II, III, IV` in order, and the body must
  print exactly one `BOOK I.` before the first chapter 1. A second body BOOK
  heading refuses the download.
- Chapter numerals must run consecutively from 1 inside each reset, and the
  four counts must be 40 / 42 / 37 / 31. A mid-book reset or a skipped numeral
  refuses the download.
- Exactly three double-rule boundaries, each falling between the previous
  book's last chapter and the next book's chapter 1.
- The tiling gate claims every line through `End of - On Christian Doctrine`;
  the last row ends on the line before the marker, and any unclaimed or
  twice-claimed non-blank line refuses the download.

The three later books' arguments have no printed heading. Their row heading is
the numeral the contents prints for that book (`BOOK II.`, `BOOK III.`,
`BOOK IV.`), which is exactly 22 characters of synthesized heading text; nothing
else is added.

Reconciliation (`scripts/tmp/verify-doctrine-slice.ts`, local):

| Measurement | Characters |
| --- | ---: |
| Source region (non-whitespace) | 311,579 |
| Stored across 154 rows | 300,975 |
| Difference | 10,604 |
| CCEL rule characters in the region | 10,626 |
| Synthesized contents labels added | 22 |
| Prose characters lost | **0** |

`311,579 − 10,626 + 22 = 300,975`. Every character removed is a rule line; the
only characters added are the three printed contents numerals. The import
replaced 21 flat/legacy rows only after the SQL verification below passed.

## 3. City of God — Dods Volume I, 13 books, 370 printed chapters

Gutenberg #45304 is Marcus Dods' **Volume I only**: the title page says so, the
body prints `BOOK FIRST` through `BOOK THIRTEENTH`, and it prints consecutive
chapter headings with the chapter count in each book's argument. Books XIV–XXII
are not in the source and are not fabricated.

| Book | Chapters | Book | Chapters |
| ---: | ---: | ---: | ---: |
| 1 | 36 | 8 | 27 |
| 2 | 29 | 9 | 23 |
| 3 | 31 | 10 | 32 |
| 4 | 34 | 11 | 34 |
| 5 | 26 | 12 | 27 |
| 6 | 12 | 13 | 24 |
| 7 | 35 | | **370** |

The extractor refuses a download unless all 13 word-ordinal book headings and
every chapter sequence match those measured counts, and tiles the source up to
the publisher's `LIST OF WORKS` catalogue (which is not part of the work).

Reconciliation:

| Measurement | Characters |
| --- | ---: |
| Source region (non-whitespace) | 1,062,753 |
| Stored across 383 rows | 1,062,753 |
| Difference | **0** |

The Gutenberg text carries no rule lines, so the slice is character-identical.
The 98 flat/legacy rows were pruned after verification.

The work is honestly incomplete at 13 books. The page's source line names
"Dods translation, Volume I"; no surface claims the missing nine, and no
"13 of 22" note is rendered yet. Finishing needs Dods Volume II as a new
source.

## 4. Confessions — Outler, 13 books, 275 printed chapters

The CCEL download at `ccel/augustine/confessions` is titled *Confessions and
Enchiridion*, but its body is **Confessions alone**: 13 `BOOK` headings and 275
`CHAPTER` headings, with no Enchiridion heading inside the region. The extractor
refuses the download if such a heading appears, so the two-work title cannot
silently pull Enchiridion lines into Confessions.

| Book | Chapters | Book | Chapters |
| ---: | ---: | ---: | ---: |
| 1 | 19 | 8 | 12 |
| 2 | 10 | 9 | 13 |
| 3 | 12 | 10 | 43 |
| 4 | 15 | 11 | 31 |
| 5 | 14 | 12 | 32 |
| 6 | 16 | 13 | 37 |
| 7 | 21 | | **275** |

Book XIII prints chapters I–XXXVII with **no CHAPTER XXXVI**. The extractor
accepts that exact printed gap (the sequence is I–XXXV, XXXVII) and would refuse
any other missing numeral; it never invents XXXVI. The slice ends before the
CCEL `Indexes` apparatus.

Reconciliation:

| Measurement | Characters |
| --- | ---: |
| Source region (non-whitespace) | 583,524 |
| Stored across 288 rows | 581,940 |
| Difference | 1,584 |
| CCEL rule characters in the region | 1,584 |
| Prose characters lost | **0** |

The 45 flat/legacy rows were pruned after verification. This supersedes the
Pusey Gutenberg text, which printed 13 books but no chapter headings.

## 5. Enchiridion — one book, 33 printed chapters

Outler's CCEL text prints one book and `CHAPTER I`–`CHAPTER XXXIII`. The 122
numbered paragraphs inside the chapters are paragraph numbers, not headings, and
are not promoted. Chapter XVIII's printed bracketed note
(`CHAPTER XVIII [141] : Faith and Works`) is stored exactly as printed. The
slice stops before the auto-generated `Indexes` apparatus.

| Measurement | Characters |
| --- | ---: |
| Source region (non-whitespace) | 157,720 |
| Stored across 34 rows (1 opening + 33 chapters) | 153,364 |
| Difference | 4,356 |
| CCEL rule characters in the region | 4,356 |
| Prose characters lost | **0** |

13 flat chunks were pruned after verification.

## 6. Commentary on Galatians — one book, 6 printed chapters

CCEL's Graebner abridged text prints `CHAPTER I`–`CHAPTER VI`, preceded by the
editor's `PREFACE` and title page (kept in the opening row). The slice stops at
`Indexes`.

| Measurement | Characters |
| --- | ---: |
| Source region (non-whitespace) | 384,632 |
| Stored across 7 rows (1 opening + 6 chapters) | 383,972 |
| Difference | 660 |
| CCEL rule characters in the region | 660 |
| Prose characters lost | **0** |

24 flat chunks were pruned after verification. Gutenberg #1549 was HTTP 503 on
2026-11-23; it remains a disabled fallback. The chaptered CCEL text is primary.

## 7. SQL verification

Read-only `execute_sql`, after import and after pruning, over the six works:

| Work | Rows | Distinct `(book, chapter, section)` | Null `import_key` | `chunk:` locators | Books | Chapters | Articles | Non-ws chars |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| On Christian Doctrine | 154 | 154 | 0 | 0 | 4 | 150 | 0 | 300,975 |
| City of God | 383 | 383 | 0 | 0 | 13 | 370 | 0 | 1,062,753 |
| Confessions | 288 | 288 | 0 | 0 | 13 | 275 | 0 | 581,940 |
| Enchiridion | 34 | 34 | 0 | 0 | 1 | 33 | 0 | 153,364 |
| Commentary on Galatians | 7 | 7 | 0 | 0 | 1 | 6 | 0 | 383,972 |
| Summa Theologica | 3,738 | 3,738 | 0 | 0 | 5 | 613 | 3,120 | 11,937,604 |

`sum(length(regexp_replace(full_text, '\s', '', 'g')))` produces the non-ws
figure; the local reconciliation above uses the same measure. Every row's
`(book_number, chapter_number, section_number)` is unique, so no URL collides.

Import sequence for every work: `--dry-run --no-resume` → import without pruning
→ the SQL checks above → `--prune-stale` in a separate run. The 21 / 98 / 45 /
13 / 24 old rows were deleted only after their replacement was complete, unique
and character-reconciled.

## 8. Reader and SEO

The shared reader already renders 1/2/3 levels generically; this pass verified
it rather than adding a Thomas-Aquinas branch:

| URL | Status | Canonical |
| --- | ---: | --- |
| `/scholar/historical-texts/augustine-of-hippo/on-christian-doctrine` | 200 | self |
| `/…/on-christian-doctrine/4/31` | 200 | self |
| `/…/city-of-god/13/24` | 200 | self |
| `/…/confessions/13/37` | 200 | self |
| `/…/enchiridion/1/18` | 200 | self |
| `/…/martin-luther/commentary-on-galatians/1/6` | 200 | self |

Breadcrumbs, Previous/Next and the section navigator are driven by the stored
levels, so a two-level work gets Book → Chapter and a three-level work gets
Part → Question → Article without special-casing.

**JSON-LD.** The sitemap pass (`3c7703d`) had already made `sectionJsonLd`'s
`url` section-aware (handover item 1 of the Summa doc); this pass generalised
its labels. `sectionJsonLd` now takes the caller's `bookLabel` and
`chapterLabel`, and `sectionStructuredData` derives them from `sectionLabel`, so
a three-level work that is not the Summa is not called a "Question". Verified
live on `/summa-theologica/1/2/3`: the `Chapter` names its own URL, its
`isPartOf` chain is `Question 2` → `Part 1` → the work, and the `BreadcrumbList`
names the same six items as the visible trail.

**Sitemap.** `librarySectionRoutesForRows` now qualifies a work when any row
stores a printed chapter *or* article (`hasUnits`), not only an article. The
Summa's 3,738 units were already present from `3c7703d`; the change adds every
other work's printed units.

| Measurement | Before | After |
| --- | ---: | ---: |
| `<loc>` entries | 22,638 | **24,824** |
| Summa units | 3,738 | 3,738 |
| Non-Summa printed units | 0 | 2,186 |

24,824 = 18,900 base + 5,924 printed units, matching the database's unit count
exactly. The XML is well-formed (`xmllint --noout`), has no duplicate `<loc>`,
and is ~3.4 MB against the 50 MB limit, well under the 50,000-URL ceiling. No
sitemap index was added.

## 9. Works still flat: the measurements

These are not unresolved guesses; each was re-measured on 2026-11-23. Row counts
show readable rows / total rows (legacy quarantine rows included in the total).

| Work | Rows | What the stored source prints | Verdict |
| --- | ---: | --- | --- |
| Summa Contra Gentiles | 88 / 104 | **Three** `BOOK` headings: `BOOK I`, `BOOK III`, `BOOK IV` (twice). **No `BOOK II` heading exists.** 371 `CHAPTER` headings in nine runs, none consecutive from 1 (Book I: 1–16, 18, 20…; Book II: 1, 4…; Book IV: 1, 2, 3, 5…), because Rickaby's edition is abridged | Unshippable. A third of the work cannot be bounded by a printed heading, and no chapter sequence passes a consecutive gate. Bounding Book II would invent a heading; leaving a gap would invent a book boundary |
| On the Incarnation | 8 / 8 | Nine `Chapter N` headings (lines 20–2,149 of 2,377). The last heading is followed by 10,178 non-ws characters of unbroken prose. The received work runs to 57 chapters | Not tractable. 48 headings would have to be invented; the edition marks only nine |
| Calvin, Commentary on Romans | 74 / 93 | 34 `CHAPTER N` headings: the commentary's 1–16 (lines 1,075–23,268) and then **a second 1–16 sequence** (23,995–25,371) for "A Translation of Calvin's Version of the Epistle to the Romans", separated by its own title at line 23,992 | Flat. Chapter numbers are not unique in the volume. A correct slice would have to split and retitle the second work — an editorial decision, not an extractor guess |
| Calvin, Institutes | 100 / 142 | Stored copy is Gutenberg #45001, **Volume 1 of 2**: `BOOK I`, `BOOK II`, `BOOK III` and 48 body `CHAPTER` headings (18 / 17 / 13). It stops mid-Book III at chapter XIII, out of the work's four books and 80 chapters | Flat. A hierarchy would either claim three books (false) or claim the work ends mid-Book III.xiii (also false). Needs Volume 2 or the complete CCEL text before slicing; the stored text is a truncated volume, not an honest partial like City of God's 13 complete books |
| Luther, Table Talk | 40 / 41 | 47 all-caps topic headings (`OF GOD'S WORD`, `OF JUSTIFICATION`, …) and 836 roman-numeral sayings in **one continuous 1–849 sequence** across the topics, with OCR corruption (140 twice, 190 where 141 is expected, 362 twice, 625/726/790/764 misnumbered) | Flat. Topics are not books and sayings are not chapters; the only printed numbering is a saying index that fails any consecutive gate. Promoting sayings to chapters would change the work model |
| Bunyan, The Pilgrim's Progress | 16 / 23 | No `CHAPTER` or `BOOK` heading in the stored text. The edition prints a single "Part One" line; the narrative is continuous allegory | Flat. One part label is not a two-level hierarchy |
| Bunyan, Grace Abounding | 16 / 16 | No `CHAPTER` or `BOOK` heading. 347 numbered paragraphs are paragraph numbers, not chapters | Flat. No printed unit above the paragraph |

Gutenberg's direct host returned HTTP 503 (913-byte error page) for #45001,
#131 and #654 during this pass; the SCG/Incarnation/Romans/Institutes
measurements above are from the stored text plus the CCEL/source copies already
in `scripts/tmp/sources`, not from a failed fetch. The Gutenberg PGLAF mirror
was reachable (#45001, 1,885,128 characters) and confirms the Institutes volume
ends mid-Book III.

Newman is **not** in this table: all six Newman works were imported with
structural locators on 2026-11-22 (88 rows, 0 chunks), so they already have the
two-level architecture and needed no mending.

## 10. Tests and tree

`npx tsc --noEmit` clean. `npx vitest run` → **245 files / 3,649 tests**
passing, against the 3,620 baseline. The five new extractor suites add 27 tests
(7 Doctrine, 5 each City, Confessions, Enchiridion, Galatians); the suite total
rose by 29. Each suite mirrors the Summa ones: level counts, one leaf unit,
opening retention, lossless tiling, and a fail-closed mutation of an anchor.

No migration was applied. `cached_translations`, `lexicon_*`,
`lib/verification/` and the 372 contradicted verifier rows were not read or
written. No LLM, translation or embedding endpoint was called.

## 11. Commits and open items

| Commit | Change |
| --- | --- |
| `dae15b0` | On Christian Doctrine: 4 books / 150 chapters |
| `e32c1bc` | City of God: Dods Vol. I, 13 books / 370 chapters |
| `7b113e8` | Confessions: Outler, 13 books / 275 chapters |
| `95c1288` | Enchiridion: 33 chapters |
| `3e415db` | Galatians: 6 chapters |
| `6b0b4dd` | Sitemap: every sectioned work's printed units |
| (this doc) | Measurement record and remaining-flat findings |

Open items for the next pass:

1. **City of God Volume II.** Books XIV–XXII are absent from the library; the
   13-book hierarchy is complete for what is stored and should be labelled as
   Volume I.
2. **Calvin's Institutes Volume 2.** The stored Gutenberg #45001 stops mid-Book
   III. Re-source the complete Beveridge text (CCEL whole-work download is
   already listed as a fallback) before attempting a hierarchy.
3. **Calvin's Romans commentary.** Decide editorially whether the appended
   "Translation of Calvin's Version" is a second work; only then can the
   duplicated 1–16 sequences become unique rows.
4. **Table Talk** needs an editorial decision on topic/saying granularity; its
   printed saying numbers cannot pass a consecutive gate as they stand.
5. **Resubmit `https://www.veritasapp.au/sitemap.xml`** in Google Search Console
   and Bing Webmaster Tools after the production deploy. The file now has
   24,824 `<loc>` (was 22,638); no dashboard change is required for the pages
   themselves, but the sitemap should be re-fetched so the 2,186 new unit URLs
   are discovered from it rather than only from internal links.
