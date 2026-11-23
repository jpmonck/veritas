# Deep structure: the Summa Theologica re-sliced to Part / Question / Article

Date: 2026-11-23. Project `quxkresmbyfgfzaemadj` (`veritas`), production
`https://www.veritasapp.au`. HEAD before the work: `0e69833`.

The library's most famous work was its least navigable. The Summa Theologica
had been imported by naive chunking: 819 rows, `book_number` 1…819,
`chapter_number` 0, `section_number` 0 — twenty-thousand-character blocks with no
internal headings. A reader could reach a block; they could not reach Question 2,
Article 3.

The schema already carries three levels (`book_number`, `chapter_number`,
`section_number`), which is exactly Part → Question → Article. No migration was
needed, and none was applied.

## 1. What the source prints

`https://www.ccel.org/ccel/a/aquinas/summa/cache/summa.txt` (Fathers of the
English Dominican Province translation, Benziger Bros. 1947) prints:

| Level | Printed form | Count |
| --- | --- | ---: |
| Part | `FIRST PART (FP: QQ 1-119)` etc., five headings | 5 |
| Treatise | `TREATISE ON … (QQ[n]-m)` introducing the question that follows | 26 |
| Question | `QUESTION` + title, numbered from 1 in each part | 613 |
| Article | `Whether …?` line, numbered from 1 in each question | 3,120 |

A treatise is not a fourth level: it introduces the question that follows it and
is stored inside that question's row (or, for a part's first question, inside the
part opening), so no text moves out of the work and no level is invented.

Per part (measured by the extractor's own gates, which refuse a download whose
counts differ):

| `book_number` | Part | Questions | Articles | Rows emitted |
| ---: | --- | ---: | ---: | ---: |
| 1 | First Part (FP) | 119 | 580 | 700 |
| 2 | First Part of the Second Part (FS) | 114 | 619 | 734 |
| 3 | Second Part of the Second Part (SS) | 189 | 916 | 1,106 |
| 4 | Third Part (TP) | 90 | 549 | 640 |
| 5 | Supplement (XP) | 101 | 456 | 558 |
| | **total** | **613** | **3,120** | **3,738** |

The appendix the volume appends (`Indexes`, `Index of Scripture References`,
`References`, `file:///` link lists) is not part of the work and is not sliced.
The guard is the volume's own `Indexes` heading, which must appear exactly once;
the last row ends on the line before it. The appendix guard in
`scripts/lib/ccel/appendix-guard.ts` is untouched and still runs on every row
the importer writes.

## 2. Mapping to the three levels

| Schema column | Summa level | 0 means |
| --- | --- | --- |
| `book_number` | Part (1–5) | — |
| `chapter_number` | Question (1–119 / 114 / 189 / 90 / 101) | the part's opening page (title block, treatise headings) |
| `section_number` | Article (1–n) | the question's opening (points list / `TREATISE ON …`) |

Rows: `(part, 0, 0)` = part opening; `(part, question, 0)` = question opening;
`(part, question, article)` = one article. Five part openings, 613 question
openings and 3,120 articles = 3,738 rows.

`source_locator` now names the structure it came from:

```
part:1 question:2 article:3 book:01 chapter:002 section:03 chars:46005-53455
```

`import_key` keeps its numeric locator (`v1:sha256(author|work|edition|locator)`),
so the reader and the importer never depend on the prose label.

## 3. Proof that no text was lost

The extractor tiles the volume: every non-blank source line before `Indexes`
belongs to exactly one row, and the extractor refuses the download if a line is
unclaimed (`line N is not in any row`) or claimed twice (`overlaps another row`).

Local census of the download as the importer prepares it (CCEL wrapper stripped,
whitespace normalised) — `scripts/tmp/verify-summa-slice.ts`, a throwaway probe:

| Measurement | Characters (non-whitespace) |
| --- | ---: |
| Source before the `Indexes` appendix | 12,186,622 |
| Stored across the 3,738 rows | 11,937,604 |
| Difference | 249,018 |
| Dropped outside any row's span | 245,982 on 3,727 lines |
| …of which **not** a CCEL rule line | **0** |
| Rule characters kept inside a row | 3,036 |

Every dropped line is a CCEL rule line (`_____` / `-----`), which
`cleanBody` removes from every extractor's output: it is page furniture, not
prose. The database confirms the stored figure exactly:
`sum(length(regexp_replace(full_text, '\s', '', 'g')))` over the work =
**11,937,604**, and `sum(length(full_text))` = 14,533,935, matching the local
count character for character.

For comparison, the old flat store held 12,186,556 non-whitespace characters of
"readable prose" (753 of 819 rows; the rest were quarantine-marked appendix
rows), i.e. within 66 characters of the same census — those 66 were chunk tails
cut by `prose_length`. The re-slice therefore stores every prose character the
old rows stored, and 249,018 fewer rule characters.

## 4. Import

Two defects surfaced while importing and are fixed in `scripts/lib/ccel/store.ts`:

1. **One statement for a whole volume times out.** 3,738 rows / ~12 MB produced
   `canceling statement due to statement timeout`. Upserts are now batched at 100
   rows. Each batch is still an upsert on `import_key`, so a retry rewrites
   rather than duplicates; pruning runs only after every batch succeeds.
2. **A `NOT IN` list of every kept key exceeds the proxy URL limit.** The first
   `--prune-stale` run failed with Cloudflare `HTTP 414 Request-URI Too Large`.
   Pruning now reads the work's rows (`id, import_key`, paged) and deletes stale
   rows by `id` in batches of 200.

Sequence actually run:

1. `npx tsx scripts/import-ccel-texts.ts --batch --only-work "Summa Theologica" --dry-run --no-resume`
   → `would upsert 3738 rows`.
2. Import without pruning; verified the new rows in SQL (below).
3. `--prune-stale` in a separate run, once the replacement was verified →
   `pruned 819 stale/legacy row(s)`.

Verification after pruning (read-only, `execute_sql`):

| Check | Result |
| --- | --- |
| rows for the work | 3,738 |
| distinct `(book_number, chapter_number, section_number)` | 3,738 |
| rows with a null `import_key` | 0 |
| rows carrying a `chunk:` locator | 0 |
| parts | 5 (1–5) |
| questions / articles | 613 / 3,120 |
| non-whitespace characters | 11,937,604 |

The 819 old rows were deleted only after steps 2–3 showed a complete, unique and
character-identical replacement.

## 5. The reader

`app/scholar/historical-texts/[author]/[work]/**` gained the three levels:

- **Work index** (`/scholar/historical-texts/thomas-aquinas/summa-theologica`)
  groups by Part. Each group has one link to the part opening (its treatise
  headings) and then its Questions, each with the source's own question title.
  It does not list 3,120 articles.
- **Question page** (`/…/summa-theologica/1/2`) is the question's own row: the
  printed title (`THE EXISTENCE OF GOD (THREE ARTICLES)`), the points list, and
  a list of its Articles with each article's `Whether …?` heading.
- **Article page** (`/…/summa-theologica/1/2/3`) is the new `[section]` route: one
  article as its own page, `<h1>Whether God exists?</h1>`, `Part 1 · Question 2 ·
  Article 3` in the header, the question in the breadcrumb, `Article 2` /
  `Question 3` as Previous/Next, and `Section 16 of 3,738`.

Both routes render one shared component (`components/library/historical-section-view.tsx`),
so the two URLs cannot drift apart. The in-page navigator now says
"Questions in Part 1" for a part/question work and keeps "Sections in Book N"
for the works that have no article level. `sectionPath()` takes an optional third
ordinal; section 0 stays canonical (no `/1/2/0` URL).

Verified against the running dev server (`next dev -p 3911`), 2026-11-23:

| URL | Status | Rendered |
| --- | ---: | --- |
| `/scholar/historical-texts/thomas-aquinas/summa-theologica` | 200 | 5 part headings, 119 question links in Part 1, part-opening link |
| `/…/summa-theologica/1/2` | 200 | `<h1>THE EXISTENCE OF GOD (THREE ARTICLES)</h1>`, 3 article links |
| `/…/summa-theologica/1/2/3` | 200 | `<h1>Whether God exists?</h1>`, "five ways", objections and replies |
| `/…/summa-theologica/3/45` | 200 | Second Part of the Second Part, Question 45 |

Mobile: no layout change to the reading column (64ch measure, `reading-prose`,
drop caps, `lang="en"` on the article with `OriginalLanguageText` for
original-language runs); the only addition is a bordered list, which collapses to
the same single column at 375px.

## 6. The other works: measured, not shipped

Each of these is still flat. The table records what was measured on 2026-11-23
and why the work was not re-sliced. Nothing here is guessed.

| Work | Rows now | What the stored source prints | Verdict |
| --- | ---: | --- | --- |
| Confessions | 32 flat (13 books, chapter 0) | Pusey (Gutenberg #3296): 13 `BOOK` headings (I–XIII), **0 chapter headings** — this edition prints no chapters | Blocked by edition, not code: chapter-level rows need the CCEL Outler volume (`ccel/augustine/confessions`, currently refused because it is the two-work "Confessions and Enchiridion" download) |
| City of God | 70 flat (chapter 0) | Dods **Volume I only**: `BOOK I`–`BOOK XIII` of 22 (title page reads "THE CITY OF GOD, VOLUME I") | Blocked by source completeness: 9 books are not in the library at all. Finishing needs Vol. II as a new source |
| Summa Contra Gentiles | 104 rows (88 readable) | 4 `BOOK` lines but **`BOOK II` has no printed heading**; 371 `CHAPTER I--…` headings; chapter numerals skip (1, 2, … 16, 18, 20 …) because Rickaby's edition is "With some Abridgement" | Not shippable as verified: a third of the books cannot be bounded by printed headings, and the numeral gaps make the chapter sequence unverifiable |
| On Christian Doctrine | 21 (20 readable) | 4 books (I–IV) in the contents; 150 `Chapter N` headings; the body prints only one `BOOK` heading, chapter numbers restart at three unmarked boundaries | Tractable next (chapters are printed and numbered), but the body's book boundaries are resets, not headings — needs its own extractor with the same tiling/refusal discipline |
| On the Incarnation | 8 flat | 9 `Chapter N` headings for 57 chapters — the source marks only nine | Not tractable without inventing headings; the other 48 chapters are unmarked prose |

Gutenberg returned HTTP 503 for both #3296 and #45304 throughout this session
(also for the `/cache/epub/…` paths), so even the Confessions/City of God
re-downloads could not be attempted. That is a fetch block, not a parse result.

## 7. Files changed

| File | Change |
| --- | --- |
| `scripts/lib/ccel/sections.ts` | new `aquinas-summa` extractor (part/treatise/question/article anchors, count and tiling gates); `structure` label per section |
| `scripts/lib/ccel/types.ts` | `'aquinas-summa'` extractor id; optional `structure` on `ParsedSection` |
| `scripts/lib/ccel/catalog.ts` | Summa now uses `ccelSectionedText('aquinas/summa', …, 'aquinas-summa', 'Fathers of the English Dominican Province')` |
| `scripts/lib/ccel/importer.ts` | `source_locator` = structure label + numeric locator + char range |
| `scripts/lib/ccel/store.ts` | batched upsert (100 rows); prune by id (paged read, 200 ids per delete) |
| `app/scholar/historical-texts/data.ts` | `getSection(..., sectionNumber = 0)`; `chapterSections`, `hasArticles`, `previousChapter`/`nextChapter`; `Article N` labels; 3-level `sectionLabel` |
| `app/scholar/historical-texts/[author]/[work]/page.tsx` | part grouping, question list with printed titles, part-opening link, 3-level counts |
| `app/scholar/historical-texts/[author]/[work]/[book]/[chapter]/page.tsx` | thin route over the shared view (question / chapter) |
| `app/scholar/historical-texts/[author]/[work]/[book]/[chapter]/[section]/page.tsx` | new: one article as its own page |
| `components/library/historical-section-view.tsx` | new: shared reader for a row, three-level header, article list, article-aware navigation |
| `components/library/section-navigator.tsx` | "Questions in Part N" for article-level works |
| `lib/library/paths.ts` | `sectionPath` third ordinal |
| `tests/historical/sections.test.ts` | 7 Summa tests: part/question/article counts, a single article, part opening retention, treatise placement, lossless tiling, fail-closed anchors |

`npx tsc --noEmit` clean; `npx vitest run` → **244 files / 3,586 tests** passing
(baseline 3,579; the 7 new ones are the Summa tests).

## 8. Open items handed over

1. **Sitemap and JSON-LD for article URLs.** `lib/seo/**` is owned by the sibling
   pass; `sectionJsonLd` still builds its `url` from `(book, chapter)` only, so an
   article page's structured data names the question URL. The 3,120 article URLs
   are reachable and crawlable but not yet in `sitemap.xml`.
2. **City of God needs Volume II** before any hierarchy work pays off (13 of 22
   books are present).
3. **Confessions needs the chaptered edition** (CCEL Outler two-work volume) if
   chapter-level rows are wanted; Pusey's Gutenberg text has no chapter headings.
4. **On Christian Doctrine** is the next tractable work: 4 books and 150 printed
   chapters, with book boundaries marked by chapter-number resets.
