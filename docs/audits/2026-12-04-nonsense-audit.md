# 2026-12-04 — the Latin lexicon served placeholders, and the app's fabricated surfaces

Two questions were asked: whether the Latin lexicon serves actual definitions (the
reader was "seeing Strong's number and a whole bunch of nonsense"), and whether any
surface renders a placeholder, a bare identifier, fabricated content or a label that
lies. This audit answers both. The Latin surface is a real defect and is fixed; the
route sweep found no rendered placeholder on any sampled page; a separate hand pass
found a cluster of fabricated marketing and scholarship content, which is recorded
rather than removed (`docs/OPEN_TASKS.md`, Engineering).

## 1. Verdict on the Latin lexicon

**There is no `latin_words` table, and no word table holds an `L%` row.**
`information_schema.tables` has no Latin table, and
`select count(*) from greek_words/hebrew_words/aramaic_words where strongs_number like 'L%'`
returns **0 / 0 / 0**. The 40 advertised Latin entries are not database rows. They come
from `lib/data/latin-clementine.json`, which holds **46,255** records: **40 curated**
(`L0001`–`L0040`, with lemma, gloss, pronunciation, cognates and Clementine
occurrences) and **46,215 uncurated surface forms** imported from the Vulgate
(`L10001`–`L56215`). **117** of the uncurated records do carry a one-word gloss,
but their "lemma" is often the surface form (`tu` glossed "to you", `is` glossed
"him"), so they are not reliable dictionary entries either; the other 46,098 have
no gloss at all. So the surface was synthesised, but not from nothing: the 40
curated entries are real and defined, and the rest were being served as if they
were entries.

`lib/services/latin-lexicon.ts` substituted a constant for every missing definition:

```ts
const UNLINKED =
  'A form as it stands in the Clementine Vulgate. Latin has no Strong’s number, and this form is not yet tied to a Greek or Hebrew lemma.'
```

and `getLatinLexiconEntry` searched **all** records, not the curated set. The
pre-fix build therefore answered **200** at `/lexicon/L10001` and printed that
sentence as the entry's definition; `searchLatinLexicon` returned the same stub for a
Latin search. The labels lied in four more places:

- `/lexicon/L0001` printed `Lemma L0001` — a Strong's-style identifier labelled
  "Lemma" on a language that has no Strong's numbers.
- `/lexicon/L0001` printed `731 occurrences in the source lexicon` and
  `No reference-work entry has been imported for L0001 yet` and
  `No stored token in the corpus is attached to L0001`, implying the Hebrew/Greek
  corpus and the five reference works should hold a Latin headword.
- `/lexicon/latin` said `40 entries in 1 range, in Strong’s-number order`.
- `/lexicon/latin/1` said `40 entries in Strong’s-number order, each linking to its
  full entry with definition, reference works and occurrence verses`, and its row
  glosses were malformed: the pre-fix `headGloss` split on commas before taking the
  first sentence, so `verbum` rendered as
  `verbum — Word, the Clementine keeps Verbum, verbi` and `caro` as
  `caro — Flesh, Verbum caro factum est, renders σάρξ`.
- `lexiconDescription` claimed `imported BDB, TBESH, Gesenius, TBESG and Strong's
  entries` for a Latin entry.

**Fix.** `latin-lexicon.ts` now admits a record as an entry only when it is curated
and has a non-empty lemma and definition (`isEntry`), and `entries()` is what both
`getLatinLexiconEntry` and `searchLatinLexicon` read. `latinAttestedForms()` still
reads all 46,255 records for the heard-word surface, where "this form is attested in
the Vulgate" is the whole claim. Uncurated ids are now **404**:

```
before: GET /lexicon/L10001 -> 200, definition printed the UNLINKED sentence
after:  GET /lexicon/L10001 -> 404
        GET /lexicon/L0001  -> 200
```

The entry page now reads:

```
verbum · /WER-bum/ noun · 731 occurrences in the Clementine Vulgate
Gloss  Word. In John 1:1 the Clementine text reads Verbum for λόγος...
Latin entry L0001
```

and the reference/corpus sections say what they are:

```
No published reference work is imported for the Latin lexicon. The definition above
is the curated Veritas entry for this Clementine headword, and this section stays
empty rather than filling the gap with an imported claim.

These counts are computed over the stored Hebrew, Greek and Aramaic token tables, so
there is no corpus count for a Latin headword. The occurrence verses above come from
the curated Clementine record instead.
```

`/lexicon/latin` now says `40 entries in 1 range, in curated order — each is a
Clementine headword Veritas has defined`, and the range page and its metadata
description drop "Strong's-number order" and "reference works". The row list is
correct again (`verbum — Word`, `caro — Flesh`, `gratia — Grace, favor`,
`misericordia — Mercy, steadfast love`). The heard-word note changed from "The meaning
search has no Latin lexicon" to "no Latin index", because the lexicon now has 40
entries even though the meaning index has no Latin rows.

The 40 definitions are Veritas-authored rather than reproduced from a published
lexicon; the page says that explicitly and does not claim otherwise. That is the
honest limit of this data, not a fix.

## 2. Method

A temporary script (`scripts/tmp/nonsense-audit.mjs`, not committed) fetched **92
routes** from a local production build (`npx next build` then `npx next start`, not
`next dev`), stripped scripts/styles/tags, and grepped 19 patterns: `TODO`/`FIXME`,
`lorem`, `undefined`, `null`, `NaN`, `[object Object]`, `N/A`, `Untitled`, "coming
soon", `Example`, "test"/"placeholder", a raw UUID, a raw verification verdict
(`partially_verified`, `not_retrieved`, `unmatched`, `quote-occurrence`, …), the old
Latin stub sentence, `Result N`, an empty quotation, a fabricated popular-search
count, "Strong's-number order", and a `${…}` template leak.

The 92 routes covered `/`, `/lexicon`, all four language hubs, Latin range 1, four
browse windows, **20 entry-route samples** (Hebrew, Greek, Aramaic and six curated
Latin entries, plus the retired `L10001`), `/lexicon/analysis` and its Greek and
Aramaic documents, `/read` plus **10 sampled chapters**, `/study`, `/create`,
`/community`, `/explore`, `/search`, `/search/semantic`, `/word`, `/word-study`,
`/for-pastors`, `/scholar`, `/scholar/historical-texts`, **10 sampled library unit
pages**, **6 `/docs` pages**, `/credits`, `/settings`, `/translate`, `/blog`, **6
`/education` pages**, and an intentionally absent path.

Every hit was then read in place. No hit is counted as a defect until the quoted text
was checked against its source.

## 3. The route sweep

| Class | Surface | Quoted text | Verdict |
| --- | --- | --- | --- |
| `strongs-order-on-latin` ×4 | `/lexicon/hebrew`, `/lexicon/greek`, `/lexicon/hebrew/1`, `/lexicon/greek/1` | `8,723 entries in 19 ranges, in Strong’s-number order` | **False positive.** Correct for Hebrew and Greek; the pattern name is a misnomer. The two Latin browse pages returned **no** hit, which is the fix. |
| `test` ×4 | `/lexicon/hebrew/1`, `/lexicon/H853`, `/education/greek` ×2 | `to ponder (Piel) weigh, test, prove`; `In the whole Old Test.`; `Test the spirits`; `Test your own work` | **False positive.** A Gesenius gloss, the abbreviation for Testament, and two Scripture-derived lesson titles. |
| `empty-quote` ×6 | Augustine, *Tractates on John* 1/6; Calvin, *Psalms* 4/119 ×3; `/docs/calvin-luther` ×2 | `"But I have baptism already." "Though I should know all mysteries…"` | **False positive.** The pattern matched the closing and opening quote of two adjacent quotations. Every quotation has text. |
| `example` ×3 | `/docs/first-research`, `/docs/sermon-generator-guide`, `/education/systematic-theology` | `Example Project Name: Grace in Ephesians`; `Example Sermon Structure`; `Example: The Doctrine of Salvation` | **False positive.** The guides are teaching examples; the word is doing its job. |
| `undefined` ×1 | `/lexicon/H853` | `a substantive which is undefined (Ew§ 277…)` | **False positive.** Gesenius's grammatical term. |

Counts: **18 hits, 18 false positives, 0 defects — a 100 % false-positive rate** for
this run. The patterns that returned **zero** hits are the important negative result:
`TODO`, `FIXME`, `lorem`, `null`, `NaN`, `[object Object]`, `N/A`, `Untitled`,
"coming soon", raw UUID, raw verification verdict, the Latin stub sentence,
`Result N`, fabricated popular-search counts and `${…}` leaks.

Four routes answered non-200 and none is a defect:

```
404  /lexicon/aramaic          no hub exists; nothing links the bare path (Aramaic rows
                               are reached through the Hebrew windows and /lexicon/aramaic/H####)
404  /docs                   no listing page exists; nothing links the bare path
404  /not-a-real-page-xyz    the intentional not-found probe
404  /lexicon/L10001         the Latin fix (200 before)
```

## 4. Recorded, not fixed: fabricated content

The route grep cannot catch prose that reads plausibly. Following the fabricated
names and figures by hand found a cluster that is reader-visible and indexable. It is
content authoring, not a code defect, so it is recorded in `docs/OPEN_TASKS.md` and
not rewritten here.

- **`/scholarly-papers` and `/scholarly-papers/ai-theological-exegesis`** present four
  papers by invented scholars at invented institutions, with unmeasured results:
  `Dr. Michael Chen, Divinity University`, `94.3% accuracy in original language
  parsing and 88.7% precision in cross-reference identification`, `87 intertextual
  connections`, `96.2% accuracy in verb parsing, 94.1% in noun declension
  identification, and 89.7% in particle classification`. The detail page repeats the
  same authors and numbers. The listing's **Submit Paper** button has no handler.
- **`/for-pastors`** carries two invented testimonials (`- Pastor Mark Johnson`,
  `- Rev. Sarah Williams`) and unsourced claims: `10-15 Hours Saved Weekly`,
  `40-60 Hours Monthly for Pastoral Care`, `100% Theological Accuracy Maintained`,
  plus nine per-tool `timeSaved` figures (`5-10 hours/week`, …). Its nine **Try Now**
  buttons have no `href` and no `onClick`.
- **`/blog/why-original-languages`** and **`/blog/ai-theological-integrity`** are
  bylined `By Dr. Michael Chen` and `By Dr. Sarah Rodriguez`, the same invented names,
  with January 2024 dates.
- **Unmounted demo data, now correctly unreachable.** `components/word-study-panel.tsx`
  became unreferenced on 2026-12-04 when its inert trigger was removed from
  `components/interactive-results-panel.tsx`. Its backing service
  `lib/services/word-cross-references.ts` still hard-codes a twelve-word "database"
  with a wrong identifier (`strongsNumber: 'H0726'` beside `originalWord: 'אֲדֹנָי'`;
  the corpus row is **H136**, and H726 is אֲרוֹמִי), other bad relations (`H0576` is
  אֲנָא, not a chesed relation; `G5360` is φιλαδελφία, not φιλέω) and
  `semanticSimilarity: 0.85 + Math.random() * 0.14, // Simulated similarity score`,
  rendered as an `85–99% match` badge. `components/nuclear-semantic-search.tsx` is an
  unmounted duplicate that still carries the removed `divine love 42` fallback;
  `components/testimonials.tsx` and `components/testimonials-section.tsx` are unmounted
  fake testimonials. None is reader-visible, and none may be mounted before its data is
  replaced.

Why recorded and not fixed: removing the two paper pages and rewriting the pastor
page is a content/product decision, and it would move the sitemap; the task forbids a
redesign. The demo components are dead code, not a rendered surface. The audit is the
evidence; the open row says they must not be re-wired.

## 5. Fixes made outside the Latin surface

All of these were rendered or reachable on a sampled route, and each removed a
fabrication rather than replacing it with another:

- **`/search/semantic`** (`components/advanced-semantic-search.tsx`,
  `lib/services/community-insights.ts`). When `semantic_searches` was empty or the
  read failed, the page filled "popular searches" with `divine love (42)`,
  `covenant faithfulness (38)`, `grace and mercy (35)` — counts no table held. The
  fallback is gone; the section now renders nothing when there is nothing stored.
  The same component printed `"{result.translation || result.definition || 'N/A'}"`,
  a fallback heading `Result ${index + 1}`, an "AI Insights" paragraph
  (`Semantic connection found based on contextual and thematic analysis.`) even when
  the search recorded no explanation, and a match badge that could exceed 100 %.
  It now shows the stored verse text with its edition, the stored definition, or
  `This result carries no stored text or definition.`; a `Why this matched` section
  only when an explanation/tag/domain exists; and a clamped percentage.
- **`lib/services/semantic-bible-search.ts`** now carries the real `text` and
  `reference` the rows hold (and `matchExplanation` instead of `aiInsights`);
  `enhanceWithAIInsights`/`generateBasicInsight`, which generated an explanation when
  none existed, are deleted.
- **`components/biblical-geography-map.tsx`** no longer seeds Jerusalem and Bethlehem
  as sample places when the geography read fails: it sets `places`, `boundaries` and
  `events` to `[]`. An empty map is truthful about a failed read.
- **`components/interactive-results-panel.tsx`** no longer renders the inert "Word
  Studies" button in the Source Explorer. It set `wordStudyOpen`, which nothing
  consumed, so the control did nothing; it was also the only path to the hard-coded
  demo in §4. The real word study on that page is the word-click lexical panel from
  `/api/research/lexical`, and `/word-study` uses its own component.
- **`components/heard-word.tsx`** says the meaning search has no Latin *index*, not no
  Latin *lexicon*.

## 6. Counts and sitemap

The URL set did not change. The 40 curated Latin entries were already the only Latin
pages advertised, so removing the 46,215 uncurated forms removes pages that were never
in the sitemap and never linked from the browse windows.

```
/lexicon entry pages      14,362   (8,723 Hebrew incl. Aramaic, 5,599 Greek, 40 Latin)
Latin sitemap URLs            40   all 40 answer 200
sitemap <loc>             29,156   unique 29,156
sitemap md5               9c5309d9fc8c3fdd6df471fa0a11b72a
```

The audit script prints `sitemap 29155 locs`; that is the script's own artefact, not a
moved count. It strips the origin and calls `.filter(Boolean)`, and the root `<loc>` is
`https://www.veritasapp.au` with no trailing slash, so the homepage normalises to the
empty string and is dropped. The document has 29,156; measured separately with
`rg -o '<loc>' | wc -l`.

`AGENTS.md`'s census line ("14,362 entry pages — 8,723 Hebrew (including Aramaic
rows), 5,599 Greek, 40 Latin") and its 29,156 total are unchanged and remain correct.
No migration was needed: the fix is a reader and copy change over a static file.

## 7. Gates

Measured on the final tree, after the code changes and the clean rebuild:

- `npx tsc --noEmit` — clean.
- `npx vitest run` — **4,565 tests in 301 files**, all passing. The brief's 4,532/299
  is the pre-pass tree; this count includes the other worker's two new untracked test
  files and the **4** tests added here (one in `lexicon-index`, two in
  `lexicon-metadata`, one in `lexicon-ranges`).
- `npx vitest run tests/seo/` — **142 tests in 16 files** (138 before the 4 additions).
- `npm run lint` — **61 errors / 256 warnings**. The 257 in the brief is stale at HEAD:
  the same tree without this diff measures **258**. This diff removes two warnings
  (the unused `WordStudyPanel` import and the `wordStudyOpen` state) and adds none.
- `docs/OPEN_TASKS.md` — **90 lines**, one new open row.
- Sitemap — **29,156**, md5 `9c5309d9…`, re-measured from the local production build.
- `/lexicon/L10001` — 404; `/lexicon/L0001` — 200; all 40 curated — 200.

## 8. Honest limits

- **The grep is lexical.** It catches visible placeholder strings, not claims that
  read plausibly. The scholarly-papers cluster was found by following names and
  figures, not by the 92-route sweep; a different fabricated paragraph with no
  trigger word would still pass.
- **The sweep is a sample, not a census.** It audited 92 routes: 20 entry-route
  samples, 10 chapter reads, 10 library units, 6 docs, 6 education pages and the
  fixed list. Authenticated `/settings` states, stored Study threads, form
  submissions and client-only result states were not rendered; the word-study panel
  and the semantic result card were checked by reading their code and their pre-fix
  fetched text.
- **The Latin range gloss cache can mislead a local verifier.** `cachedRangeRows` is an
  `unstable_cache` entry keyed by `(language, key, idsKey)` with a 24-hour revalidate.
  After the `headGloss` fix, `/lexicon/latin/1` still served the pre-fix
  `Word, the Clementine keeps Verbum` until `.next/cache` was cleared and the build
  re-run; the fixed page then served `Word`. A production deployment gets a fresh data
  cache, so this is a local-only trap, but a "the fix did not work" reading on a warm
  local build is wrong.
- **The 40 Latin glosses are Veritas-authored**, not reproduced from a published
  lexicon, and are not independently verified beyond the Clementine occurrences the
  file records. The page now states that; it does not make the definitions a published
  source.
- **The fabricated-content cluster remains served.** The open row records it; this
  pass did not remove the pages or re-attribute the bylines, because that is a content
  decision with a sitemap consequence. **Superseded by §9, 2026-12-04.**

## 9. Removal pass, 2026-12-04

This section supersedes §4. Every fabrication below was removed rather than
reworded, and nothing invented was put in its place. The measurements are from
the same day, against the live project through the service-role PostgREST
endpoint (`POSTGRES_URL` is stale for `psql`, per `AGENTS.md`).

### 9.1 The removals

- **`/scholarly-papers` and `/scholarly-papers/ai-theological-exegesis` —
  deleted.** The listing opened `Artificial Intelligence in Theological
  Exegesis: A New Paradigm for Biblical Scholarship — 2024 — Dr. Michael Chen,
  Divinity University`, and the detail page repeated
  `94.3% accuracy in original language parsing and 88.7% precision in
  cross-reference identification`, `87 intertextual connections`,
  `96.2% accuracy in verb parsing, 94.1% in noun declension identification, and
  89.7% in particle classification`, a DOI `10.1234/veritas.2024.001`, and a
  **Submit Paper** button with no handler. Every author, institution, result and
  DOI was invented; no table, git object or audit holds them. The route and both
  sitemap entries are gone, so the URLs now 404.
- **`/for-scholars` — deleted.** Its four cards promised
  `Automated literature review assistance`, `Citation and bibliography
  generation`, `Advanced statistical analysis of biblical texts`, `Textual
  variant comparison algorithms`, `Source criticism automation`, `Research team
  coordination tools`, `Peer networking with specialists`, `Grant collaboration
  matching`, `Publication impact tracking` and an inert **Inquire About
  Partnerships** button. None exists; the page had no other content. It 404s and
  its footer link, sitemap entry and locale keys are removed.
- **`/for-pastors` — rewritten around six tools that exist.** The deleted text
  is the three-stat card `10-15 Hours Saved Weekly`, `40-60 Hours Monthly for
  Pastoral Care`, `100% Theological Accuracy Maintained`; nine `Saves
  {timeSaved}` badges (`5-10 hours/week`, `2-3 hours/week`, `3-4 hours/week`,
  `2 hours/week`, `1-2 hours/week`, `Emergency tool`, `1 hour/day`,
  `30 minutes/day`, `Preparation time`); the two testimonials `- Pastor Mark
  Johnson` and `- Rev. Sarah Williams`; and nine `<Button>Try Now</Button>`
  controls with no `href` and no `onClick`. What remains is Sermon Generator
  (`/create?tab=sermon`), Exegetical Research (`/word-study`), Content Calendar
  (`/create?tab=calendar`), Newsletter Builder (`/create?tab=newsletter`),
  Devotional Generator (`/create?tab=devotional`) and Crisis Response
  (`/create?tab=crisis`), each a real `Link`. The four cards whose tool does not
  exist (Illustration Database, Small Group Resources, Prayer Guide Creator,
  Pastoral Counseling) are gone rather than relinked to something else.
- **`/for-students` — rewritten around six tools that exist.** Deleted: the
  `Free for Verified Students` / `Priority Support` / `Mentorship` package (the
  app runs no student programme and `Apply for Student Access` had no handler),
  the `Student Spotlight` testimonials from `Joshua Miller, MDiv Student,
  Divinity University` and `Rebecca Chen, Theology Major, Global Seminary`, and
  the three tools with no implementation (Theology Exam Prep, Concept Mapper,
  Group Study Planner, Flashcard Generator, Ministry Skill Builder, Vocational
  Discernment — six). The page now links Academic Tools, Original Language
  Courses, Word Studies, Passage Research, Devotional Generator and the
  Historical Theology library.
- **Both `/blog` posts keep their substance and lose the persona.** The
  exegesis is corpus-grounded — John 21:15–17 prints `G25` in verses 15–16 and
  `G5368` in 15–17 in `greek_occurrences`, and Genesis 2:7 prints the
  אָדָם/אֲדָמָה wordplay — so the essays stay. Removed: `By Dr. Michael Chen`,
  `By Dr. Sarah Rodriguez`, the fabricated `January 15, 2024` and
  `January 18, 2024` dates (the files were added in `0f6570c` on 2025-11-01), and
  the inert `Read Our AI Ethics Statement` button. The index and the sitemap
  now carry the git add date (2025-11-01) and last-modified 2026-11-26.
- **`/docs/features-overview` — deleted.** A feature catalogue that named
  `API Access`, `Wedding Ceremony Builder`, `Funeral Message Assistant`,
  `Baptism/Confirmation Prep`, `Infographic Creator`, `Timeline Generator`,
  `Social Media Graphics`, `Flashcard generators, quiz creators`, and counted
  `50+ Tools & Features`, `5 Main Categories`, `20+ Content Types`. Six of the
  entries correspond to no route or component; the counts are not derivable.
  The one true figure, `6 AI Theologians`, is already stated on `/search`, where
  all six are mounted. The route, its `DOCS_PAGES` entry and nine cross-links
  are removed.
- **`/docs/user-interface` — deleted.** A 360-line tour of a navigation
  (`Research / Content / Study / Theologians / Tools`) and a `Text Panel (25%) /
  Analysis Panel (50%) / Connections Panel (25%)` layout the app does not have,
  ending in inert **Take Interactive Tour** and **Download Cheat Sheet**
  buttons. It was a description of a different interface, not a guide to this
  one.
- **Unmounted demo chain — deleted.** `components/testimonials.tsx`,
  `components/testimonials-section.tsx`, `components/nuclear-semantic-search.tsx`,
  `components/word-study-panel.tsx` (the unreferenced modal),
  `lib/services/enhanced-bible-service.ts` and its exclusive dependency
  `lib/services/word-cross-references.ts`, which carried
  `semanticSimilarity: 0.85 + Math.random() * 0.14, // Simulated similarity
  score` and   `strongsNumber: 'H0726'` beside `originalWord: 'אֲדֹנָי'` (the
  corpus row is **H136**; H726 is אֲרוֹמִי). Nothing imported the chain after
  the modal was removed, so no reader saw it.
- **Inert documentation buttons.** `Watch Lab Tutorial`, `Browse Templates`,
  `Watch Mapping Tutorial`, `Watch Sermon Generator Tutorial`,
  `Watch Video Tutorials` and the two on the deleted UI tour were removed;
  `View Sample Conversations` and `Compare with Other Theologians` link to
  `/search`, `Try Practice Exercise` to `/word-study`, `Plan a Sermon Series`
  to `/create`, and `Suggest a Guide` to `/community`.

### 9.2 Substantiation table

Every named human, institution, percentage and count met on the swept surfaces.
"Fabricated" means nothing in the repo or corpus supports it and it was deleted;
"stale" means a real measurement had moved and was corrected.

| Claim | Surface | Verdict | Evidence |
| --- | --- | --- | --- |
| Dr. Michael Chen, Divinity University | `/scholarly-papers`, `/blog` | fabricated | no such person or institution in the repo; deleted |
| Prof. Sarah Rodriguez, Global Seminary Network | `/scholarly-papers` | fabricated | same; deleted |
| Dr. James Wilson, Theological Research Institute | `/scholarly-papers` | fabricated | same; deleted |
| Dr. Emily Zhang, Divinity University | `/scholarly-papers` | fabricated | same; deleted |
| Pastor Mark Johnson | `/for-pastors` | fabricated | invented testimonial; deleted |
| Rev. Sarah Williams | `/for-pastors` | fabricated | invented testimonial; deleted |
| Joshua Miller, Divinity University | `/for-students` | fabricated | invented student; deleted |
| Rebecca Chen, Global Seminary | `/for-students` | fabricated | invented student; deleted |
| 94.3 %, 88.7 %, 87 intertextual, 96.2 %, 94.1 %, 89.7 % | `/scholarly-papers` | fabricated | no benchmark in the repo; deleted with the route |
| 10-15 hours/week, 40-60 hours/month, 100 % accuracy | `/for-pastors` | fabricated | unsourced; deleted |
| Nine per-tool `timeSaved` figures | `/for-pastors` | fabricated | unsourced; deleted |
| 50+ tools, 5 categories, 20+ content types | `/docs/features-overview` | unattributable | not derivable from the routes; page deleted |
| 6 AI Theologians | `/docs/features-overview` | substantiated | six components mounted at `/search` (Augustine, Calvin, Luther, Aquinas, Athanasius, Origen) |
| 45 % John / 22 % Pauline / 15 % Synoptic for λόγος | `/docs/original-language-analysis` | fabricated | measured `G3056` = 332: Acts 65, John 40, Matthew 33, Luke 32, Mark 24 |
| 330x λόγος | `/docs/original-language-analysis` | stale | measured 332 in `greek_occurrences`; corrected |
| 155x χάρις | `/research-guides/word-studies` | stale | measured `G5485` = 157; corrected |
| 116x ἀγάπη | `/research-guides/word-studies` | substantiated | measured `G26` = 116; kept |
| 243x πίστις | `/research-guides/word-studies` | substantiated | measured `G4102` = 243; kept |
| 41,678 lexicon entries | `/` metadata | stale | `lexicon_reference_entries` = 40,678; corrected |
| January 15/18, 2024 | `/blog` | fabricated | file add commit `0f6570c` is 2025-11-01; replaced |
| 8+ podcast types | `/docs/podcast-scripts` | unattributable | the generator has 3 formats, 4 lengths, 6 audiences; badge removed |
| 15+ content formats | `/docs/blog-content` | unattributable | the generator has 4 article formats; badge removed |
| 12+ connection types | `/docs/cross-reference` | unattributable | `cross_references` has one stored type per row; badge removed |
| "about 75 % of the time" (Whitaker's Words) | `components/latin-hover.tsx` | attributable | Whitaker's own `ADDONS.LAT` header, recorded in `docs/audits/2026-11-18-latin-lemma-hover.md` (lines 59–60); kept |
| 29,156 sitemap URLs | `AGENTS.md`, `OPEN_TASKS.md` | stale | five static surfaces removed; measured **29,151** |

The remaining named people on the swept surfaces are historical (the church
fathers on `/scholar`, `/explore` and the library) and are substantiated by
`historical_texts` (79 works); the remaining percentages are the three the
2026-11-18 Latin audit records from Whitaker's own header.

### 9.3 URLs, sitemap and files

Removed URLs (5): `/scholarly-papers`,
`/scholarly-papers/ai-theological-exegesis`, `/for-scholars`,
`/docs/features-overview`, `/docs/user-interface`.

Measured on a local production build (`npm run build`, then `next start` on
port 3111):

```
loc 29,151   unique 29,151   query 0   bytes 4,844,499   md5 48751bd1…
```

That is the 29,156 of 2026-12-03 minus the five static surfaces; the corpus
terms are unchanged (14,362 entry pages + 43 browse + 4,347 other + 121 works
and authors + 10,278 sections). Files updated with the new total or the removed
links: `AGENTS.md` (dated correction), `docs/OPEN_TASKS.md`,
`lib/seo/sitemap-sources.ts`, `lib/seo.ts`, `components/trust-footer.tsx`,
`app/documentation/page.tsx`, eight `/docs/*` "continue reading" cards,
`app/sitemap.ts` consumers through `STATIC_ROUTES`, all five
`locales/*/footer.json`, `scripts/audit-site-crawl.mjs`,
`tests/components/footer-localisation.test.ts`, and the new
`tests/content/marketing-honesty.test.ts`.

### 9.4 Gates

- `npx tsc --noEmit` — clean.
- `npx vitest run` — **4,568 passed in 302 files** (the 4,565/301 baseline
  plus the net +3 from dropping three assertions that pinned the deleted modal
  and adding six honesty assertions).
- `npm run lint` — **60 errors / 248 warnings**, against the 61/258 baseline
  (the deleted files carried one error and ten warnings; no new error).
- `npx vitest run tests/seo/` — **142 passed in 16 files**.
- `docs/OPEN_TASKS.md` — 90 lines.

### 9.5 Honest limits

- **The substantiation is repo-and-corpus evidence, not external fact
  checking.** "Fabricated" means no page, table, git object or audit supports
  the claim. The blog dates are the git add date, which is the repository's
  record, not a publication record.
- **Reading times stay estimates.** `8 min read` and `10 min read` are not
  measured; they are presentation, not corpus statistics, and were left.
- **The docs still carry stale navigation prose.** `Content → Podcast Studio`,
  `Content → Writing Studio` and similar step lists predate the current
  `/create` tabs. They describe the wrong menu, not a nonexistent person or a
  false number, and were not rewritten in this pass.
- **`/docs/theological-debate` and `/docs/comparative-theology` describe an
  absent feature but say so** (`Veritas has no debate simulator`) and are
  `noindex`; they were kept as design notes, not deleted.
- **The Whitaker 75 % is third-party.** It is substantiated by the vendor's own
  header as recorded in the 2026-11-18 audit, not re-measured here.
- **The authenticated surfaces are not covered.** `/settings`, stored study
  threads and form submissions were not rendered; the sweep is the public
  marketing and guide routes named in the brief.

## 10. The `/create?tab=` regression, 2026-12-04

Section 9 above removed the fabricated controls from `/for-pastors` and
`/for-students`, but `e763422` and `be49ef2` repointed the surviving cards at
`<Link href="/create?tab=…">`. Seven anchors reopened the debt `AGENTS.md`
closed on 2026-11-25: five on `/for-pastors` (`sermon`, `calendar`,
`newsletter`, `devotional`, `crisis`) and two on `/for-students` (`academic`,
`devotional`). `/create` is one indexable page in the sitemap at 0.7 and is
self-canonical, so each anchor was a crawlable query-string duplicate of it —
the same shape that gave `/create` fourteen duplicates before `575c45d`.

### 10.1 The fix

`components/tool-link.tsx` is a small `'use client'` island. The two pages stay
server components, so their `pageMetadata` and server-rendered card bodies are
unchanged. Each card now carries the surface in `href` (`/create`) and the view
in `tab`; only the tab CTAs render through `ToolLink`, which is a
`<button type="button">` whose `onClick` calls
`router.push(\`${href}?tab=${tab}\`)`, exactly the `navigation.tsx` /
`create-studio.tsx` shape. Document links (`/word-study`, `/education`,
`/search`, `/scholar`) stay `<Link>`s and remain crawlable. The label ("Try
Now" / "Open"), the description, the icon and the button classes are the ones
section 9 left.

Measured on a local production build (`npm run build`, `next start -p 3117`),
with the response body counted by `grep -o 'href="[^"]*"'`:

```
=== /for-pastors  bytes 46415  query hrefs: 0
=== /for-students bytes 49177  query hrefs: 0
```

The server HTML carries five `<button … type="button">Try Now</button>` on
`/for-pastors` (plus the `/word-study` anchor) and two `<button …>Open</button>`
on `/for-students` (plus four document anchors). In the browser, the Content
Calendar CTA navigated to `http://127.0.0.1:3117/create?tab=calendar` and the
page heading read `Content Calendar`; the Academic Tools CTA navigated to
`/create?tab=academic` and the studio announced `Academic Tools / Abstracts,
proposals, and footnotes`. The URL is still the studio's address on activation;
it is simply no longer in a crawlable anchor.

### 10.2 The guard

`tests/seo/lexicon-query-strings.test.ts` now forbids the third spelling:

```ts
const FORBIDDEN_HREF_QUERY_STATE = ['?language=', '/search?', '/create?'] as const
```

The class-wide scan under `components/` and `app/` reads source with comments
stripped (`codeOnly`), so a doc comment may still name the old spelling while
an emitted `href` cannot carry it. New assertions:

- `it.each` over `app/for-pastors/page.tsx` and `app/for-students/page.tsx`
  fails on any emitted `href` containing `/create?`, and requires the page to
  mount `<ToolLink>`.
- A shape test pins `'use client'`, `router.push` and `?tab=${tab}` in the
  island.
- `tests/content/marketing-honesty.test.ts` now checks every `tab:` id in the
  two pages against `CREATE_TOOLS`, because `href` no longer carries the tab
  and the older route check could no longer see it.

No `ALLOWED_QUERY_HREFS` entry was added; the list stays empty. A
`/create?tab=` anchor is not correct on any of these surfaces: the tab selects
a view of the one `/create` document, so the control belongs in a button.

### 10.3 Gates and limit

- `npx tsc --noEmit` — clean.
- `npx vitest run` — **4,572 passed in 302 files** (4,568 + 4 new assertions;
  no test removed).
- `npm run lint` — **60 errors / 248 warnings**, unchanged from `be49ef2`.
- `npx vitest run tests/seo/` — **145 passed in 16 files** (142 + 3).
- Sitemap, local production server: **29,151** `<loc>`, **29,151** unique,
  **0** with a query, 4,844,499 bytes, md5
  `48751bd144377d95f76a940a220f4451` — no URL added or removed.
- `docs/OPEN_TASKS.md` — 90 lines.

**Limit.** The tab CTA needs JavaScript, like the nav disclosure and the studio
tabs it mirrors; without it the button does not navigate. The pages are still
linked from the footer and the nav's own `/create` anchor opens the default
studio, so the surface is reachable without the island. The raw response still
contains `/create?` inside the client chunk that defines `ToolLink`; the rule
is about `href`s a crawler can follow, and none of those remain on the two
pages.

## 11. The Latin range label, 2026-12-04

The Latin lexicon serves **40 curated entries, `L0001`–`L0040`**, but its one
browse window was labelled **`L0001–L0500`** — the fixed 500-number window
`LEXICON_RANGE_SIZE` prints, not a bound the set fills. Measured on production
before the fix:

```
/lexicon/latin    "40 entries in 1 range, in curated order — each is a
                   Clementine headword Veritas has defined. ... L0001–L0500  40"
/lexicon/L0001    Home / Lexicon / Latin / L0001–L0500 / L0001
```

That is the same class as the stub definitions §1 fixed: a range *name* is
defensible for Hebrew and Greek because Strong's numbering is fixed, sparse and
external (`H501–H1000` names the numbers the window covers), but Latin ids are
assigned densely by this repo, so the same label claimed 460 entries that do not
exist.

### 11.1 The fix

`rangeLabel` and `buildLexiconRanges` clamp the window end **for
`letter === 'L'` only**:

- `buildLexiconRanges('latin', ids)` sets `to` to the highest ordinal in that
  window among the ids it was given, and passes that ordinal to `rangeLabel`.
- `rangeLabel('L', key)` with no ids reads the same bound from
  `curatedLatinIds()` (the local file every Latin page already loads), which is
  what `entryBreadcrumbTrail` uses.
- Hebrew and Greek keep `key + LEXICON_RANGE_SIZE - 1` byte-for-byte.

No URL changed: the range path is still keyed on `key`, so `/lexicon/latin/1`
is the same document. Measured on a local production build (`npm run build`,
`next start`):

```
/lexicon/latin       "40 entries in 1 range, in curated order ... L0001–L0040  40"
/lexicon/latin/1     <title>Latin lexicon L0001–L0040: 40 entries | Veritas</title>
/lexicon/L0001       Home / Lexicon / Latin / L0001–L0040 / L0001
/lexicon/hebrew/1    Hebrew and Aramaic lexicon H1–H500: 500 entries   (unchanged)
/lexicon/greek/1     Greek lexicon G1–G500: 500 entries                (unchanged)
```

### 11.2 The rest of the Latin surface

| # | Surface | Verdict | Evidence |
| ---: | --- | --- | --- |
| 1 | `/lexicon/latin`: `40 entries in 1 range` | verified | `latinBrowseEntries()` is 40 and `buildLexiconRanges('latin', ids)` is one window. |
| 1 | `/lexicon/latin`: `Latin has no Strong's numbers and no morphology` | verified | The ids are `L####` assigned by `lib/data/latin-clementine.json`; `toEntry` emits `grammar: []`; no `L%` row exists in `greek_words`/`hebrew_words`/`aramaic_words` (§1). |
| 1 | `/lexicon/latin`: `each is a Clementine headword Veritas has defined` | verified | `isEntry` admits only curated rows with a non-empty lemma and definition, and all 40 pass; the definitions are Veritas-authored, as the page and §8 say. |
| 2 | `/lexicon/L0001` gloss | verified | Rendered text is the record's `definition` verbatim: `Word. In John 1:1 the Clementine text reads Verbum for λόγος. Erasmus later preferred sermo in that verse; the Clementine keeps Verbum. In the Old Testament the same Latin word often renders דָּבָר. Forms in this edition: verbum, verbi, verbo, verbis.` |
| 2 | `/lexicon/L0001`: `731 occurrences in the Clementine Vulgate` | verified | The record's `frequency` is 731; it also holds the 8 rendered occurrence passages. The header quotes the curated record's own headword count; it does not present it as a computed corpus statistic (731 is not derivable from the 46,215 uncurated surface rows, whose `verb*` forms total less). |
| 2 | `/lexicon/L0001` Reference works | verified | The section renders `No published reference work is imported for the Latin lexicon...` only when the read returns no groups; L0001 has none. |
| 2 | `/lexicon/L0001` Corpus statistics | verified | `stats.totalTokens === 0`; the copy says the counts are over the stored Hebrew, Greek and Aramaic token tables, so no Latin corpus count is printed or implied. |
| 2 | `/lexicon/L0001` Corpus synthesis | verified | `No stored token resolves to this number, so no co-occurrence or concentration figure can be computed. Nothing is estimated in its place.` |
| 3 | `/lexicon` Latin column | verified | Renders `Latin 40 entries · 1 range`, `L0001–L0040  40`, `All 40 curated Latin headwords ... ordered by their recorded Vulgate occurrences`, rows descending 8,381 `dominus`, 4,908 `deus`, …, 564, and `All 40 Latin words, by frequency →`. No count or ordering claim is wrong. |
| 4 | `/education/latin/reading` | verified | It renders `Latin has no Strong's numbers. Verbum is L0001 in this lexicon, and Deus is L0020.` The JSON has `L0001 = verbum`, `L0020 = deus`. |
| 5 | `components/latin-hover.tsx` Whitaker note | attributable | The sentence names the source: `Reached by removing a prefix, which is the reading Whitaker's Words calls right about 75% of the time.` It is the same string in `locales/{en,es,fr,zh,zh-Hant}/translate.json`; the figure is Whitaker's own header as recorded in `docs/audits/2026-11-18-latin-lemma-hover.md`. |
| 6 | `/lexicon/latin/2` | verified | Answers **404** with the site not-found page. The corpus emits only non-empty windows, so key 2 is not a window and `resolveBrowseRange` returns `invalid`; it is not a 200 rendering an empty range. |

### 11.3 Tests, gates, sitemap

- `tests/seo/lexicon-ranges.test.ts`: `rangeLabel('L', 1)` now expects
  `L0001–L0040`, the Latin breadcrumb expects `L0001–L0040`, and a new
  assertion pins `buildLexiconRanges('latin', ['L0001', 'L0002'])` to
  `{ from: 1, to: 2, label: 'L0001–L0002' }` beside Hebrew's unchanged
  `{ from: 1, to: 500, label: 'H1–H500' }`. The Hebrew and Greek expectations
  are unchanged.
- `npx tsc --noEmit` — clean.
- `npx vitest run` — **4,573 passed in 302 files** (4,572 + one new test).
- `npx vitest run tests/seo/` — **146 passed in 16 files** (145 + 1).
- `npm run lint` — **60 errors / 248 warnings**, unchanged.
- `docs/OPEN_TASKS.md` — 90 lines.
- Sitemap, local production build (`next start`): **29,151** `<loc>`, all
  unique, **0** with a query, 4,844,499 bytes, md5
  `48751bd144377d95f76a940a220f4451` — the label added and removed no URL.

### 11.4 Limits

- The bound is a statement about the curated set, not a claim that the ids are
  gapless. If the set ever develops a gap, the label states the highest ordinal
  present (`L0001–L0042`), the same rule.
- `rangeLabel('L', key)` reads the bound from the local curated file; a caller
  with a different id set (a test, a future import) gets the bound of the ids it
  passed through `buildLexiconRanges`, so the two cannot disagree in production.
- The 731 was checked against the record, not re-counted against the Vulgate in
  this pass.



## 12. The unrendered surfaces, 2026-12-04 (client branches, catalogues, badges)

### 12.1 The gap this pass was asked to close

§9 removed the fabrications a **manual sweep of 92 rendered routes** could see and
said so: *"it cannot prove no invented name survives inside unread client
branches"*. This pass searched the surfaces that sweep could not run: every
client component, every branch that only executes after a click, the mock/sample
data under `lib/`, all five locale catalogues, the metadata/JSON-LD exports, and
the Supabase tables a page renders.

**What was searched, and the counts.**

- **Source scan.** 332 files under `app/` (184) and `components/` (148) — every
  `.ts`, `.tsx`, `.md` and `.mdx` — grepped for `Dr\.`, `Prof\.`, `Rev\.`,
  `Pastor`, `Dr `, `University`, `Seminary`, `Institute`, `PhD`, `MDiv`,
  `D.Min`, and for `%` beside accuracy/faster/saved/reduction/improvement,
  `x faster`, `hours saved`, `thousands of`, `millions of`, `trusted by`,
  `used by`. Result: **two** classes of hit, one legitimate (Martin Luther
  addressed as "Dr. Luther" in a labelled sample conversation on
  `app/docs/calvin-luther/page.tsx`, which is now the guard's only allowlisted
  entry) and one fabricated (§12.2, item 1). Every other hit was a role word
  (`Pastor`/`pastors` as a category, `pastoral` as an adjective) or Calvin's
  *Institutes*.
- **Client branches.** Each tab and modal a visitor reaches by clicking was
  read, and the ones with a data path were exercised: the `/search` tabs
  (scripture, geography, theologians, historical timeline, semantic map,
  commentary, exegesis), the `/create` studio panels (sermon, blog, social,
  podcast, newsletter, email series, content calendar, crisis response), the
  word-study panel's export, the theologian chat stream, and the `?tab=`
  state. No invented person, institution or testimony was found in any of them.
  The one fabricated branch found is the historical-timeline **parser fallback**
  (§12.2, item 1), which runs only after a form submit and therefore rendered
  nothing during a route sweep.
- **Mock/sample data.** `lib/data/`, `lib/mock*`, `*sample*`, `*demo*`,
  `*fixture*` — the only curated data an in-product route renders is
  `components/semantic-bible-map-integrated.tsx`'s `generateThemeVerses`
  fallback. Those are authentic Scripture references, and the component already
  calls them `curated`, prints the count as "curated or verified nodes", and
  prints "Grey nodes are unverified leads, not evidence" — provenance is stated,
  so nothing was changed. Everything else under those names is test-only.
- **Dead components.** `components/live-demo-section.tsx` and
  `components/research-journey-section.tsx` are unmounted (no importer) but
  contain no invented person or number: a John 1:14 illustration and a
  Nicene-creed flow. Dead code is not fabrication, so both are left.
- **Locale catalogues.** 45 JSON files across `locales/{en,es,fr,zh,zh-Hant}`.
  The fabricated strings survived in `components.json` in all five languages
  (§12.2, item 5).
- **Metadata and structured data.** Every `metadata` export, `openGraph`,
  `alternates`, `robots` and JSON-LD block was read: no `author`, `review`,
  `rating`, `aggregateRating` or invented `Organization` member. The `<script
  type="application/ld+json">` blocks carry `BreadcrumbList`, `Book`,
  `Article` and `WebSite` only.
- **Database content.** Read-only through the Management API
  (`/tmp/vsql/q.sh`): `community_profiles`, `community_groups`,
  `community_posts`, `community_threads` and `personal_lexicon_entries` all
  hold **0 rows**, so no seeded neighbours, reviews or personal glosses are
  rendered. `translation_quality_reports` holds **4** rows, every one
  `reviewer: "automated-evaluator"`, and the weakest row says so plainly
  ("DeepSeek evaluation failed. Report derived from heuristic signals."). No
  row presents a human reviewer.

### 12.2 The findings and the fixes

**1. `components/historical-timeline.tsx` — a synthesised timeline whenever the
model's reply was not the requested JSON.** Reachable at `/search` → *Historical
Timeline* (`app/search/page.tsx:383` mounts it), after submitting a passage;
`parseHistoricalResponse(data.analysis)` fell through to a regex branch that:

- emitted **all four** eras unconditionally (`if (hasEraContent || true)`), with
  hard-coded `defaultYear` **325 / 1100 / 1540 / 1900** and hard-coded
  `period` strings, whatever the passage;
- invented the events `Theological reflection on ${passage}` and
  `Historical developments in ${pattern.era.toLowerCase()}`;
- filled a missing theologian list from `defaultTheologians`
  (`Augustine of Hippo, John Chrysostom, Gregory of Nazianzus` / `Thomas
  Aquinas, Anselm of Canterbury` / `Martin Luther, John Calvin` / `Karl Barth,
  Dietrich Bonhoeffer`);
- took up to two quoted strings from the model's prose and printed them as
  quotations **attributed to `defaultTheologians[0]`** with `<em>Various
  works</em>`, so any sentence the model wrote in quotation marks became a
  quotation from Augustine;
- and ended with a hard-coded `Early Church / 325` timeline when nothing
  matched.

Fixed: the whole fallback block and the hard-coded return are deleted. The
parser now returns `[]` when the reply carries no timeline, and `fetchTimeline`
throws `The historical analysis could not be read as a timeline. Please try
again.`, which the component already renders as an error with a retry form. The
JSON path — the model's own eras, events, quotations and attributions — is
unchanged, as is the note that those are the model's claims.

**2. `app/docs/sermon-generator-guide/page.tsx:28` — "Time Savings: 5-10 hours
per sermon".** A rendered docs card (blue callout) claiming a saving no test or
measurement in this repo supports; §9 removed the same class of claim from
`/for-pastors` but this card was missed. Fixed by deleting the clause, leaving
`Pastoral Tool: Create theologically sound sermons`.

**3. `app/docs/calvin-luther/page.tsx:29` — "Theologians: 8+ key figures".** The
page profiles **four** (Luther, Calvin, Zwingli, Knox) at lines 68, 102, 136 and
171; nothing on it names an eighth. Fixed to `Theologians: 4 figures profiled`,
a figure the page itself substantiates.

**4. `app/docs/first-research/page.tsx:37` — "Tools used: 8+ platform
features".** The guide walks **five** numbered steps (Step 1–Step 5, lines 102,
174, 233, 290, 351) and names no eighth tool. Fixed to `Workflow: 5 guided
steps`, the count its own markup proves. The same header's "Time to complete:
30-45 minutes" is left: it is the reader's estimated reading time for a
tutorial, not a measured product claim.

**5. All five locale catalogues — 51 dead keys of removed fabrication (255
strings).** Every key was confirmed unreferenced by `app/`, `components/`,
`lib/`, `scripts/` and `tests/`, and every one was already orphaned before this
pass because the pages that used it were deleted in §9. The names included three
the previous pass never recorded: **Dr. Sarah Chen**, **Dr. Rebecca Lin** and
**Rev. Emily Rodriguez**, plus **Dr. Michael Thompson** ("Led by: Dr. Michael
Thompson"). Quote, from `locales/en/components.json` before the fix:

```
  "text.pastor.mark.johnson": "Pastor Mark Johnson",
  "text.rev.emily.rodriguez": "Rev. Emily Rodriguez",
  "text.mdiv.student.divinity.university": "MDiv Student, Divinity University",
  "text.hours.saved.weekly": "Hours Saved Weekly",
  "text.theological.accuracy.maintained": "Theological Accuracy Maintained",
  "text.trusted.by.scholars.pastors": "Trusted by Scholars & Pastors",
  "text.scholarly.papers": "Scholarly Papers",
  "text.for.scholars": "For Scholars",
  "text.automated.literature.review.assistance": "Automated literature review assistance",
  "text.apply.for.student.access": "Apply for Student Access",
```

The 51 deletions are the four fabricated bylines and four persona/badge strings,
`Pastor Testimonials`, `Student Spotlight`, the three "hours saved / accuracy"
badges, the "serves pastors, scholars and students worldwide" line, the two
removed page titles, the deleted `/for-scholars` body (research acceleration,
automated literature review, citation generation, peer-review preparation,
conference formatting, the statistical/variant/method/source-criticism rows,
collaboration and publication support, `Academic Partnerships`), and the
`Student Success Package` block (`For Verified Students`, `All Features`, `Full
Platform Access`, `Priority Support`, `Academic Assistance`, `Mentorship`,
`Faculty Connections`, `Apply for Student Access`).

All five files were edited identically: **1,222 → 1,171 keys each**, JSON
re-parsed after the edit, so `tests/i18n/catalogue-guard.test.ts` stays green.

### 12.3 The guard

`tests/content/marketing-honesty.test.ts` grew from 7 tests to 11.

- `invented people and institutions` now pins **Dr. Sarah Chen, Dr. Rebecca Lin,
  Dr. Michael Thompson, Dr. Emily Zhang, Dr. James Wilson, Rev. Emily
  Rodriguez** beside the names §9 removed.
- `unmeasured figures` now pins `5-10 hours per sermon`, `Hours Saved Weekly`,
  `Theological Accuracy Maintained`, `Theologians: 8+` and `Tools used: 8+`.
- **New: `no new titled human or unmeasured claim`** scans all 332 files under
  `app/` and `components/` for seven shapes: a titled human
  (`Dr.|Prof.|Rev.` + name), `Pastor` + name, an unmeasured percentage
  (a number adjacent to accuracy/faster/reduction/improvement/saved/success/
  satisfaction/precision/retention/uptime), `Nx faster`, `hundreds|thousands|
  millions of users|scholars|pastors|students|churches|readers`, `trusted by`,
  and `hours saved`. The allowlist is a required-reason list:

  ```ts
  const ALLOWLIST: Array<{ path: string; text: string; reason: string }> = [
    {
      path: 'app/docs/calvin-luther/page.tsx',
      text: 'Dr. Luther',
      reason:
        'Martin Luther (1483-1546), the historical Reformer, addressed in a labelled sample conversation that cites his Galatians commentary and the 95 Theses; he is not a living endorser, client, reviewer or testimonial.',
    },
  ]
  ```

  A hit passes only when its file **and** text match an entry, and a separate
  test fails when an entry's `reason` is shorter than 40 characters or its path
  is outside `app/`/`components/` — so an exemption cannot rot into a bare
  permission. The current allowlist has exactly one entry, which is why the
  structural scan is a real check rather than a formality.
- **New: `locale catalogues carry no removed fabrication`** walks all 45 locale
  JSON files for the removed people, the two badges and the deleted page body
  (`Automated literature review assistance`), and asserts that ten removed keys
  — `text.pastor.testimonials`, `text.student.spotlight`,
  `text.hours.saved.weekly`, `text.hours.monthly.for.pastoral.care`,
  `text.theological.accuracy.maintained`, `text.trusted.by.scholars.pastors`,
  `text.scholarly.papers`, `text.for.scholars`,
  `text.student.success.package`, `text.apply.for.student.access` — are absent
  from every `components.json`. Run against `HEAD` before the fix, this test
  fails on all five locales.

### 12.4 Gates

- `npx tsc --noEmit` — clean.
- `npx vitest run` — **4,577 passed in 302 files** (4,573 + four guard tests).
- `npx vitest run tests/seo/` — **146 passed in 16 files**, unchanged.
- `npm run lint` — **60 errors / 248 warnings**, unchanged.
- `tests/i18n` — 17 passed in 2 files.
- `docs/OPEN_TASKS.md` — 90 lines.
- **The URL set did not change**, so the sitemap was not re-measured: no route,
  no `STATIC_ROUTES` entry and no `DOC_PATHS` entry moved. The standing
  measurement is still **29,151** `<loc>`, md5 `48751bd1…`, from §9.3.

### 12.5 Honest limits

- The structural guard catches the shapes it names. A fabrication that is
  neither a titled human nor a numeric claim — an invented anecdote, an
  unattributed historical assertion — still needs a reader. The scan is a floor,
  not a proof.
- The historical timeline's JSON path still prints the model's own eras,
  events, quotations and attributions. This pass removed the repo's invented
  fallback, not the model's possible invention; unlike the Ask surface, this
  route has no verification pass, and the panel has no provenance badge. That is
  recorded here rather than fixed, because verifying a patristic quotation needs
  the same evidence store Ask uses and is a separate piece of work.
- The two unmounted demo components were read, not rendered; they contain no
  person or number, so no render was required to clear them.
- The locale sweep covers `components.json` keys by name and all five catalogues
  by text. `docs.json` is not loaded by `loadAllMessages`; it still carries
  docs-page strings including "Peer Review Simulator", which describes a tool
  that does not exist. It is dead weight, not a rendered claim, and deleting a
  700-key namespace is a separate change.

## 13. Historical-timeline quotations are verified against the corpus, then reframed (2026-12-04)

§12.5 recorded this surface as an honest limit: `app/api/research/historical/route.ts`
returned the model's JSON verbatim and `components/historical-timeline.tsx`
printed every `quotes[]` entry as an italic sentence with `— Author, Work`.
The hard-coded fallback was already gone, but a live model could still put
invented words in Augustine's mouth and give them a plausible work title. This
pass closes that limit.

### 13.1 The rule and the mechanism

There is no stored answer and no verification badge on this panel, so the Ask
rule ("annotate, never silently delete, because the unverified claim is evidence
for the next reader") does not fit. The rule that fits is the one the
quotation block itself can carry:

> A quotation is shown only when the stored corpus holds it, and the named
> writer must own it.

`lib/services/historical-quote-verification.ts` implements it against
`historical_texts`; `verifyTimelineAnalysis` rewrites the model's JSON. The route
calls it before responding and declares `maxDuration = 60`; the verification
budget is **6 s**, well inside the route's ceiling, and every failure path drops
rather than throws.

The matching rule reuses Ask rather than inventing a second one:

- `normaliseProse` is now exported from `lib/services/general-verification.ts`.
  The historical verifier folds text with it and additionally strips digits, so
  a verse or section number between two words cannot split a sentence the
  corpus prints.
- The author is resolved against `historical_texts.author` only — **never**
  `translator`, the 19th-century trap the repo records. A name no author carries
  is `author-not-in-corpus` and the quotation is dropped.
- A quotation is kept only when the whole normalized sentence (an ellipsis is
  checked as its segments, exactly as Ask checks one) is a substring of a row
  by that author.
- Two reads go out together per quotation:
  - the **author-scoped** read — `.in('author', authors)`,
    `.ilike('full_text', pattern)` — is the evidence, and decides whether the
    quotation is kept;
  - the **whole-corpus** read — the same pattern without an author filter — is
    only the diagnostic that distinguishes a misattribution from an absent
    sentence.
  The pattern is the first five distinct content words of three or more
  characters, joined by `%`.

The author query is one ordered pattern — `%john%chrysostom%` — not an OR of
one pattern per word. Measured against the live corpus, the OR version's
200-row limit filled with other Johns and resolved three real John Chrysostom
quotations to nothing, so they were reported as `author-not-in-corpus`. The
ordered pattern cannot do that: it only returns rows whose author prints the
model's words in order. The name fold also requires every word of a two-word
name, so "John Calvin" no longer resolves to John Chrysostom or John Wesley;
for a one-word name ("Augustine") a longer corpus name ("Augustine of Hippo")
still matches, and when an exact name and a longer one both match ("Clement of
Rome" against "Pseudo-Clement of Rome") the exact name wins.

The first implementation used only the whole-corpus read. A live positive
control then failed: the Julian of Norwich triple was outside the first 60 rows
that pattern matched, so a real quotation was falsely dropped. The author-scoped
read fixed it, and `tests/services/historical-quote-verification.test.ts` pins
the case (`keeps a sentence ... even when the broad read truncates before it`).
The diagnostic read's 60-row cap is still a cap: when it truncates before the
owning row, a misattribution is reported as `text-not-found` rather than
`author-mismatch`. Both reasons drop, so the reader-facing outcome is the same.

### 13.2 Display: Option B, with the measurement

Option A (verify and drop, leaving only the event summary and theologians) was
tested first. It is too destructive for this input, for a measured reason.

A real DeepSeek run over six passages (`John 3:16`, `grace`, `justification`,
`the Trinity`, `Romans 8:28`, `the Lord's Supper`; `deepseek-chat`,
`temperature: 0.3`, `max_tokens: 3000`) produced **63 quotations**. Verified
with the shipped code and the full 6 s budget:

| Passage | Quotations | Kept | Dropped: `text-not-found` | Dropped: `author-not-in-corpus` |
| --- | ---: | ---: | ---: | ---: |
| John 3:16 | 12 | 0 | 8 | 4 |
| grace | 12 | 0 | 9 | 3 |
| justification | 8 | 0 | 6 | 2 |
| the Trinity | 12 | 0 | 7 | 5 |
| Romans 8:28 | 8 | 0 | 6 | 2 |
| the Lord's Supper | 11 | 0 | 7 | 4 |
| **Total** | **63** | **0** | **43** | **20** |

The match rate is **0 / 63 (0.0 %)**. No read errors and no truncation: the
largest timeline had 12 quotations, under the 16 cap. The 20
`author-not-in-corpus` rows name Karl Barth (6), Dietrich Bonhoeffer (5),
Jacob Arminius (2), Rudolf Bultmann, Gregory of Nazianzus, Richard of St.
Victor, Karl Rahner, Jürgen Moltmann, Ratramnus of Corbie and Huldrych
Zwingli — writers the 42-author library does not hold. The 43
`text-not-found` rows are quotations by writers it does hold, in wording it
does not print.

A second live run (66 quotations from the same six passages) is the corroborating
case, because it is a live reply and not a direct control: **2 of 66** were kept
— Julian of Norwich's triple under *Revelations of Divine Love*, and Aquinas's
"sacrament" sentence under *Summa Theologica*. It also measured the budget's
fail-open direction. That probe still held the earlier **3,000 ms** ceiling, and
three whole passages (`grace`, `justification`, `the Trinity`, 37 of the 66
quotations) came back `read-error`; re-run with a 20,000 ms ceiling, those 37
resolved to **27 `text-not-found`** and **10 `author-not-in-corpus`**, and none
became verified. So a tight budget drops, never shows, and the shipped ceiling is
6,000 ms: three runs over the same 63 cached quotations on the shipped code took
**2,141–3,474 ms** per passage with **zero** `read-error`.

One earlier 63-quotation artifact (written 22:02, before `94febed`) reads **45
`text-not-found` / 18 `author-not-in-corpus`**. It is pre-fix: it resolves
`Gregory of Nazianzus` to Gregory the Great and `Richard of St. Victor` to
Richard Rolle, because it matched any one word of a multi-word name. The
name-order fix makes both `author-not-in-corpus`, and a re-run on the shipped
code over the same cached model outputs reproduces **43 / 20** exactly. The two
rows were dropped either way; the reason label is the fix's only visible effect
on this set.

The machinery does keep a real one. Two direct controls, both sentences the
corpus holds, return `verified: true`:

```json
{
  "quote": {
    "author": "Julian of Norwich",
    "work": "Revelations of Divine Love",
    "text": "All shall be well, and all shall be well, and all manner of thing shall be well."
  },
  "verified": true,
  "matchedAuthor": "Julian of Norwich",
  "matchedWork": "Revelations of Divine Love"
}
{
  "quote": {
    "author": "Thomas Aquinas",
    "work": "Summa Theologica",
    "text": "The presence of Christ's true body and blood in this sacrament cannot be detected by sense, nor understanding, but by faith alone, which rests upon Divine authority."
  },
  "verified": true,
  "matchedAuthor": "Thomas Aquinas",
  "matchedWork": "Summa Theologica"
}
```

The reason to prefer Option B is not that all 63 are inventions. It is that the
verifier cannot tell a faithful modernization from an invention at the string
level, and the corpus's public-domain translations differ from what a model
writes. The measured example is Calvin's definition of justification. The model
wrote:

> We explain justification simply as the acceptance with which God receives us
> into his favor as righteous men. And we say that it consists in the remission
> of sins and the imputation of Christ's righteousness.

The corpus holds the same locus, *Institutes* III.11.2, in the 19th-century
translation:

> Thus we simply explain justification to be an acceptance, by which God
> receives us into his favour, and esteems us as righteous persons; and we say
> that it consists in the remission of sins and the imputation of the
> righteousness of Christ.

The query that found the row was the author-scoped read:

```sql
select author, work_title,
       substring(full_text from position('acceptance' in lower(full_text)) - 300 for 900) as t
from public.historical_texts
where author = 'John Calvin'
  and full_text ilike '%we%explain%justification%simply%as%'
limit 5;
```

The row is real; the model's sentence is a faithful modernization. It fails the
exact check on `favour`/`favor`, `esteems us as righteous persons`/`as righteous
men`, `the righteousness of Christ`/`Christ's righteousness` and clause order.
A fuzzy matcher that accepted this would also accept invented paraphrases, which
is the failure this module exists to stop. Dropping the sentence outright
(Option A) would erase a substantively correct account of Calvin. So the miss is
**reframed**: the sentence moves to `event.summaries`, rendered under "Model
summary" with no quotation marks and no `— Author, Work`. The reader sees the
substance, and the panel does not claim Calvin said those words.

That is Option B, chosen on the measurement above. The verified controls show
the exact check is not vacuous; the Calvin case shows why it cannot be loosened
into a paraphrase detector.

### 13.3 Attribution

The author half is tested directly. A real corpus sentence —
Augustine's "Give what thou commandest and command what thou wilt" — attributed
to Martin Luther's *Table Talk* returns:

```json
{
  "verified": false,
  "reason": "author-mismatch",
  "matchedAuthor": "John Calvin",
  "matchedWork": "Commentary on Genesis"
}
```

Calvin quotes Augustine's sentence in his Genesis commentary, so the broad read
reports the row it found; the named writer is neither Calvin nor Augustine, so
the quotation is dropped. The same sentence attributed to Augustine verifies.
A second misattribution, Julian's triple attributed to Augustine, is dropped as
`text-not-found` because the 60-row diagnostic read truncates before Julian's
row; it is still dropped, and the reader-facing outcome is identical.

### 13.4 The UI

`components/historical-timeline.tsx` gained `TimelineEvent.summaries`, a "Model
summary" block, and one reader-facing line in the header:

> Quotations are checked against Veritas's library of Christian writings. Text
> the library does not contain appears as the model's summary, not as a
> quotation.

There is no badge and no "unverified" label. The verified quote block is
unchanged. `parseHistoricalResponse` reads `summaries`; an event whose `quotes`
array is empty renders no quotation block and no attribution. `asSummary`
strips wrapping quotation marks from a reframed sentence, so a summary cannot
arrive looking like a citation. `HistoricalTimelineView` is exported so the
empty-quote state is rendered by a test rather than asserted from the source.

### 13.5 Tests and gates

`tests/services/historical-quote-verification.test.ts` — **19 tests**: a match
is kept; an absent sentence is dropped; a match the broad read truncates is
still kept; a two-word name resolves only the writer who carries both words;
an exact corpus name beats a longer one that contains it; a misattribution is
dropped with `author-mismatch`; an author read error is `read-error`; a
diagnostic read error is a miss, not an error; an unknown writer is
`author-not-in-corpus`; an ellipsis is checked as segments; the translator
column is never read; an empty list makes no read; the pattern is bounded; a
wrapped summary loses its quotation marks; the timeline keeps the verified
quote and reframes the miss; the reframed sentence carries no work title; an
empty quote list renders nothing; non-JSON passes through unchanged; a verifier
fault strips every quote rather than returning the unchecked JSON.

`tests/components/historical-timeline.test.ts` — **4 tests** with
`renderToStaticMarkup`: no quotes prints no quotation block and no dash; a
verified quote renders with author and work; an unverified sentence renders as
"Model summary" without attribution or italics; the library disclosure is
present.

Measured gates:

- `npx tsc --noEmit` — clean.
- `npx vitest run` — **4,600 passed in 304 files** (4,577 + 23).
- `npx vitest run tests/seo/` — **146 passed in 16 files**, unchanged.
- `npm run lint` — **60 errors / 248 warnings**, unchanged.
- `docs/OPEN_TASKS.md` — ≤ 90 lines.
- **The URL set did not change** — no route, no `STATIC_ROUTES` entry and no
  `DOC_PATHS` entry moved — and a local production build (`next start`) still
  serves **29,151** unique `<loc>`, **0** with a query, 4,844,499 bytes, md5
  `48751bd144377d95f76a940a220f4451` (the §9.3 value).

### 13.6 Honest limits

- The check is a citation check, not a paraphrase detector. A faithful
  modernization and an invention both fail it, which is why the miss is
  reframed rather than discarded. A reader who wants the corpus's exact words
  can follow the author/work link the panel already shows in Key Voices; the
  panel does not fake the words.
- The whole-corpus diagnostic read is capped at 60 rows. When a common pattern
  truncates before the owning row, a misattribution is labelled
  `text-not-found` instead of `author-mismatch`. Both drop; only the audit's
  reason is less precise.
- At most 16 quotations are checked. A reply with more has its surplus dropped
  without reframing; the report's `truncated` field counts it. The measured
  replies were 8-12, under the cap.
- The author resolution is a folded word match against `historical_texts.author`.
  "Augustine" resolves to "Augustine of Hippo", but a writer outside the
  42-author library is dropped even when the sentence is real elsewhere. That is
  the library's boundary, and the dropped sentence still appears as a summary.
- Only quotations are verified. The model's eras, years, events and theologian
  chips are not; the disclosure is about quotations, not a claim that every
  other field is sourced.
- The corpus is public-domain translations. A model quoting a modern
  translation of a held author is dropped even if the underlying sentence is
  genuine. Reframing is the honest display for that case.

### 13.7 The invariant pinned

`AGENTS.md` gains a dated paragraph: a quotation is shown only when the corpus
holds it, and the author must own it; an unverified sentence is the model's
summary, never a quotation with an attribution. The `historical_texts` reader is
read-only; no quotation was seeded and no migration was applied.

## 14. The timeline prompt offers the shelf and the sentences (2026-12-05)

§13 left the failure named and unfixed: `app/api/research/historical/route.ts`
asked the model for "key theologians who commented on this passage" without
telling it what the library holds. The model reached for what it remembered —
Barth, Bonhoeffer, Bultmann, a modern commentary — and `verifyTimelineAnalysis`
dropped the result as `author-not-in-corpus`, or as `text-not-found` when it
named a held writer and paraphrased the wording. Re-measured live on 2026-12-05,
the corpus is **10,440 rows / 42 authors / 79 works / 72,533,916 characters**,
unchanged from §13, and the 12/12 direct-sentence control still verifies. The
0/63 was a corpus-and-prompt problem, and the prompt was the fixable half.

### 14.1 Step 1 — the shelf, alone

`lib/services/historical-catalogue.ts` reads `(era, author, work_title)` by
paging `id` (11 requests of 1,000 rows; a sparse `author` order cannot page
without repeating or skipping), groups it to **42 authors / 79 works**, and
formats **2,759 characters (~690 tokens)** in the panel's four-era order.
`unstable_cache` holds it for an hour; a read failure returns `[]` and the
prompt is sent without the shelf, never as a 500. The route passes
`historicalSystemPrompt(passage, shelf, candidates)`.

Measured with the shelf and no text, the same six passages and settings
(`deepseek-chat`, temperature 0.3, 3,000 output tokens):

| Passage | Quotations | Kept | `text-not-found` | `author-not-in-corpus` | `author-mismatch` |
| --- | ---: | ---: | ---: | ---: | ---: |
| John 3:16 | 4 | 1 | 2 | 0 | 1 |
| grace | 12 | 0 | 12 | 0 | 0 |
| justification | 6 | 0 | 6 | 0 | 0 |
| the Trinity | 13 | 0 | 13 | 0 | 0 |
| Romans 8:28 | 4 | 1 | 2 | 0 | 1 |
| the Lord's Supper | 4 | 1 | 3 | 0 | 0 |
| **Total** | **43** | **3** | **38** | **0** | **2** |

The catalogue does exactly what it was for: `author-not-in-corpus` goes
**20 → 0**. It does not make the model's memory exact, and the misses are not
missing books: all **40** dropped quotations name an author and work the corpus
already holds — 38 are the wrong words, 2 the wrong writer (the model
attributed a sentence another author's row prints to Aquinas and to Wesley).
That classification is the load-bearing
measurement for Step 2, and it is why no work was imported.

### 14.2 Step 2 — the sentences the library actually prints

`lib/services/historical-candidates.ts` retrieves up to **12** stored sentences
for the passage, spread across the four eras, and the prompt makes them the only
quotations the model may use. The verifier is unchanged: a sentence the model
alters is still dropped exactly as before, so the list changes what is offered,
not what is accepted.

- A named verse is resolved to its stored AIV text and searched by two
  non-overlapping 3–5-word runs of the verse's own wording (`God so loved the
  world`, `perish but have eternal life`). A chapter reads its first verse. A
  theme of one content word searches that word; a multi-word theme searches the
  phrase (`%lord%supper%`), never its separate words.
- Each term gets one read per era (25 rows), in parallel; the list takes up to
  three per era, one sentence per author, then fills to 12. Candidates are
  40–280 characters, headings and table-of-contents lines are skipped, and the
  sentence around the matched term is kept even when the row's head is cut.
- A sentence is admitted only when it prints every whole word of the term;
  `%lord%` alone had offered "Lord Bacon" for the Lord's Supper, and a substring
  test had read Rolle's "softened" as `so` and "worldly" as `world` for John
  3:16. The heading filter drops "CHAPTER XV …", Roman-numeral labels, ` -- `
  separators and all-caps titles.
- A reader who narrows the panel to one era gets only that era's sentences, so
  the list cannot offer a quotation the panel will not show.

Measured on the shipped code, retrieval is **265–1,497 ms** for the six passages,
and the whole prompt (catalogue + list) is **6,207–8,214 characters**. Both
reads fail open: a failed catalogue or an empty candidate list sends the
narrower prompt and leaves the verifier to reframe a miss.

The four retrieval defects that were measured and fixed while building it:

| Symptom | Cause | Fix |
| --- | --- | --- |
| "Lord Bacon" offered for the Lord's Supper | the single word `lord` read the corpus | a multi-word theme searches the phrase only |
| Rolle on money offered for John 3:16 | `softened` contains `so`, `worldly` contains `world` | whole-word membership, not substring |
| John 3:16 found one early-church candidate | the sentence scan anchored on `God` and stopped after 6 occurrences | anchor on the term's longest word, scan 24 occurrences |
| the second verse phrase found nothing | one OR read spent the page on the commoner phrase | one read per term, not one OR |

### 14.3 The final measurement

Same six passages, same settings, shipped prompt (catalogue + retrieved list):

| Passage | Candidates offered | Quotations | Kept | Dropped |
| --- | ---: | ---: | ---: | ---: |
| John 3:16 | 6 | 3 | 3 | 0 |
| grace | 12 | 4 | 4 | 0 |
| justification | 12 | 4 | 4 | 0 |
| the Trinity | 12 | 4 | 4 | 0 |
| Romans 8:28 | 5 | 4 | 4 | 0 |
| the Lord's Supper | 12 | 4 | 4 | 0 |
| **Total** | **59** | **23** | **23** | **0** |

Every quotation the model emitted was one of the offered sentences and
verified; there were **0 `text-not-found`**, **0 `author-not-in-corpus`**, **0
`author-mismatch`** and **0 read errors**. A fresh run on this retrieval returned
23/23; an earlier run with the same prompt and an unordered page returned 24/24,
and the chosen writers varied (`Irenaeus` vs `Augustine` for justification,
`Wesley` vs `Jeremy Taylor` for the Supper). The selection varies because the
model chooses among real sentences; the verification does not.

The stage comparison:

| Prompt | Quotations | Verified | `text-not-found` | `author-not-in-corpus` | `author-mismatch` |
| --- | ---: | ---: | ---: | ---: | ---: |
| §13, no shelf (§13's run) | 63 | 0 | 43 | 20 | 0 |
| shelf only | 43 | 3 | 38 | 0 | 2 |
| shelf + retrieved list | 23 | 23 | 0 | 0 | 0 |

### 14.4 Why no work was imported

The brief's Step 2 assumed corpus growth might be needed. The measurement says
it is not, and adding books to justify the step would be the bulk import the
repo refuses. After the shelf, **every** quotation named a held work; the 40
misses are wrong wording or wrong attribution inside those works. The
`text-not-found` class is a modern translation the model remembers (Calvin's
*Institutes* III.11.2, Anselm's "I believe in order that I may understand")
against the public-domain wording the corpus prints (§13.2). The brief also
suggested Augustine's *On Grace and Free Will*, Bernard's
*Sermons on the Song of Songs*, Luther's *95 Theses* and Chrysostom's *Homilies
on Matthew*. None was imported, because the measured miss class is not a gap on
the shelf: the shelf changes what the model may name, not whether it can copy an
exact sentence, and that is what the candidate list fixes. Bernard's *Sermons*,
Chrysostom's *Homilies on Matthew*, Luther's *Bondage of the Will* and *Large
Catechism* are already recorded as blocked on unit boundaries in
`docs/OPEN_TASKS.md`, so they were not re-litigated here.

The five in-copyright writers in §13's 20 — Barth, Bonhoeffer, Bultmann, Rahner
and Moltmann — can never verify in this design and were not attempted. The
shelf lets the model name a writer outside the library in `theologians` and
discuss the view in `events`, but not put a quotation in `quotes`; the panel
therefore states no words those writers did not, and prints no fabricated
attribution.

No importer ran. Corpus totals remain **10,440 rows / 42 authors / 79 works /
72,533,916 characters**; `historical_texts.updated_at` did not move; no
migration was applied and no materialized view was refreshed. No route or
sitemap source changed, so the URL set stays at **29,151** `<loc>` (the §9.3 /
§13 value), **0** with a query.

### 14.5 What this does not claim

- **23 is not a recall win over 63; it is a precision win.** The list permits at
  most one quotation per era, and the model emits three or four where it has
  real sentences. The panel now shows fewer quotations, but every one is a
  sentence the corpus prints. A real sentence outside the 12-item list is not used; that
  is the same evidence boundary Ask applies to a tool result, and the alternative
  is the 43 paraphrases §13 measured.
- **The list is lexical, not semantic.** The model must reject a sentence that
  matched the words but does not illuminate the passage: Boethius's
  "justification" is a legal defence, not the doctrine. The prompt states the
  rule, and the measured replies kept Irenaeus, Bernard, Calvin and Wesley; the
  judgement is the model's and is not machine-checked.
- **Only quotations are verified.** The eras, years, events and theologian chips
  are still the model's, as §13.6 records.
- **Fail-open is the safe direction here.** A failed catalogue or retrieval
  returns the shelf-only prompt (3/43, not 0/63) or no candidates, and the
  verifier reframes whatever misses. It never fails the turn and never shows an
  unverified sentence as a quotation.

### 14.6 Tests and gates

- `tests/services/historical-catalogue.test.ts` — **7 tests**: de-duplication,
  era order, alphabetical authors/works, the prompt's shelf, the clean omission
  on failure, `[]` on a read error and on a cache error, the uncached fallback,
  and paging past 1,000 rows.
- `tests/services/historical-candidates.test.ts` — **16 tests**: `bestPhrase`
  selection and its null case, one sentence per author, verse-first search, a
  chapter at verse 1, heading skip, era narrowing, OCR quote stripping, phrase
  search, long-sentence window, floor and de-duplication, the 12 cap, fail-open,
  no-term, and both prompt forms.
- The exact prompt line is pinned with its era tag
  (`[Early Church (100–500)] Augustine of Hippo (On Christian Doctrine)`), so a
  future edit cannot silently drop the list.

Measured gates at this pass:

- `npx tsc --noEmit` — clean.
- `npx vitest run` — **4,625 passed in 306 files** (23 service tests for this
  surface, all passing).
- `npx vitest run tests/seo/` — **148 passed in 16 files**, unchanged.
- `npm run lint` — **60 errors / 248 warnings**, unchanged.
- Sitemap — unchanged at **29,151**; no `<loc>` was added or removed.
- `docs/OPEN_TASKS.md` — one Recently closed entry, still ≤ 90 lines.

### 14.7 The invariant pinned

`AGENTS.md` gains a dated correction: the timeline prompt must name the shelf
and offer retrieved stored sentences; removing either returns the surface to the
3/43 paraphrase rate this pass measured. The verifier stays the sole arbiter,
and a miss is still reframed rather than shown as a quotation. Evidence scripts
are temporary (not committed): `scripts/tmp/timeline-probe-production.ts` for
the six-passage run, `scripts/tmp/reverify.ts` for a cached run, and
`scripts/tmp/catalogue-preview.ts` for the 42/79/2,759 measurement.

### 14.8 The shelf's era labels were false, and the model repeated them

The catalogue module first carried its own `ERA_ORDER` and `ERA_LABELS` rather
than importing `lib/library/eras.ts`, and attached date ranges to the labels:
`Modern (1700–present)` among them. The library's `modern` shelf holds John
Bunyan (1628–1688), John Owen (1616–1683), Jeremy Taylor (1613–1667), Blaise
Pascal (1623–1662) and Cotton Mather (1663–1728) — five writers before the
range's own start date — so the heading contradicted the rows printed under it.
`lib/library/eras.ts` documents exactly why it carries no years, and its
`modern` blurb ("Puritan, evangelical and revival voices reading the same
Scriptures in a new age") describes the shelf correctly.

The error was not cosmetic. Because the range went into the prompt, the model
wrote it back to the reader. Measured on a live `justification` run before the
fix: `period="1700-present"` over a quotation of Owen dated 1678, rendered by
`components/historical-timeline.tsx` as a badge and a year. A false claim about
the corpus dates, produced by the corpus's own prompt, is the same defect class
this audit exists for.

Fix: `lib/services/historical-catalogue.ts` imports `ERA_ORDER`, `ERA_BLURBS`
and `eraLabel` from `lib/library/eras.ts`; the invented years are removed from
the shelf headings, the candidate era tags and the prompt's periodization
guidance, which now names the four shelves with their own blurbs and tells the
model a writer belongs to the shelf it is listed on. `ERA_BLURBS` had been
exported and unused until now, which is how the duplicate survived review.

Measured after the fix, same passage, one live turn:

| Field | Before | After |
| --- | --- | --- |
| Prompt's Modern heading | `Modern (1700–present)` | `Modern: Puritan, evangelical and revival voices…` |
| Model's Modern period | `1700-present` | `1600-1900 AD` |
| Model's Bunyan/Owen year | 1678 (contradicting its own period) | 1678 (consistent) |
| Quotations verified | — | **4 / 4**, one per era |

A second independent control on `John 3:16` verified **3 / 3** with the shipped
prompt. `tests/services/historical-catalogue.test.ts` now fails if a date range
reappears in a shelf heading, and its original assertion of
`Early Church (100–500)` was corrected rather than deleted.

The transience is worth recording: `loadHistoricalCatalogue` returns `[]` on any
read error by design, so a slow read silently degrades one turn to the narrower
prompt. That is the chosen fail-open direction — a narrower prompt still works
and still verifies, and the verifier remains the arbiter — but it means a
degraded turn is invisible from the outside, which is why the shelf is measured
in tests rather than inferred from a successful answer.

### 14.9 The 23 is a ceiling, not a shortfall (measured 2026-12-05)

The §14.3 result — 23 quotations, 23 verified — reads like a recall loss
against the baseline's 63 attempts. It is not. The 63 were 0 verified; the 23
are all true. But the number is also not free to grow, and that was measured
after the pass, before any further import was attempted.

Two limits are structural:

- **One quotation per era.** The prompt's quotation rules say "use at most one
  quotation per era". A timeline therefore carries at most four verified
  quotations, and fewer when an era's candidate list is empty.
- **Twelve retrieved candidates** (`MAX_HISTORICAL_CANDIDATES`), split across
  whatever eras the retrieval reaches.

Per-era candidate coverage over the six §13 passages, measured from the shipped
`loadHistoricalCandidates`:

| Passage | Total | Early Church | Medieval | Reformation | Modern |
| --- | ---: | ---: | ---: | ---: | ---: |
| John 3:16 | 6 | **0** | 3 | 2 | 1 |
| grace | 12 | 4 | 3 | 2 | 3 |
| justification | 12 | 5 | 2 | 2 | 3 |
| the Trinity | 12 | 4 | 3 | 2 | 3 |
| Romans 8:28 | 5 | 2 | 1 | 1 | 1 |
| the Lord's Supper | 12 | 5 | 1 | 2 | 4 |

`John 3:16` reaches no early-church sentence at all, so that timeline's maximum
is three eras. The achievable maximum over the six passages is therefore
**3 + 4 + 4 + 4 + 4 + 4 = 23**, and the measured result is **23**. The panel
shows every quotation its own rules and its own candidate list permit. There is
no silent dropping left to recover, and no `text-not-found` row in the shipped
run to argue with.

**What this rules out.** Growing the corpus cannot move this number: adding
Bernard's *Sermons on the Song of Songs*, Chrysostom's *Homilies on Matthew* and
Luther's *Bondage of the Will* — the three works deferred on unit boundaries in
`docs/audits/2026-11-23-library-breadth-3.md` §B.3 — would fill at most the one
missing John 3:16 era, for **+1**. It would still be worth doing for the
library's readers, who cannot open those works today, but not as a timeline
recall fix. The deferrals themselves remain sound: the CCEL Chrysostom volume
omits homily LVIII, Bernard has no fetchable English text, and Luther's
*Bondage* prints descriptive subheadings with no consecutive numbering.

**What would move it.** Raising the per-era cap to two, with the candidate
ceiling raised to about 24. That roughly doubles the quotations using the
existing 79 works and needs no import. It was considered and refused: the
panel's purpose is to trace a passage through the periods, and one voice per
period is what makes it a timeline rather than a list of quotations. A reader
who wants the wider set has `/scholar/historical-texts`, which holds the works.

**The disposition.** 23/23 at the design ceiling is the finished state for this
surface. If a future pass wants more quotations per timeline, the work is the
per-era cap and the candidate ceiling — **not** the corpus, and not the
verifier, which stays the arbiter.

## 15. A correction to this audit's own premise (2026-12-05)

§6 of this document reviewed the Latin hover's Whitaker note and kept it as
**attributable**: `docs/audits/2026-11-18-latin-lemma-hover.md:59-60` records
that the tool's own `ADDONS.LAT` header states the phrase, so the figure has a
named source rather than being invented. That decision was correct.

It was briefly overturned. A later nonsense sweep was told, on a mistaken
premise, that the figure was unmeasured, and removed it from
`components/latin-hover.tsx` and all five `locales/*/translate.json` catalogues
(commit `938f178`). The sweep's own report disputed the premise — it named the
same §6 and 2026-11-18 entries — but removed the string because it had been
asked to, and said so plainly.

The removal is **reverted** (`938f178` reversed). The string is restored
verbatim in all six places, and `tests/content/marketing-honesty.test.ts` no
longer lists it among the removed figures: instead it asserts that the
attribution survives. The lesson is the one this document keeps re-learning —
an "unmeasured statistic" claim is itself a claim, and it has to be checked
against the record before it is acted on. §6 already held the answer.

Everything else from that sweep stands and is recorded in §16.

## 16. Sweep of the surfaces §9–§14 did not cover (2026-12-05)

One worker swept the reader, the courses, the scholar library, the map, the
translate surface and the create generators against the same standard: a claim
shown to a reader must be true and checkable, or it goes.

### 16.1 Confirmed defects, fixed

| # | Where | Defect | Evidence |
| ---: | --- | --- | --- |
| A | `content/docs/exporting-research.md:9` | Advertised `**PDF** - Print-ready format with full formatting` | No PDF path exists: `components/export-research.tsx` builds a `text/markdown` Blob and clipboard text; `app/api/word-study/export/route.ts` accepts only `markdown`/`json` through `isWordStudyExportFormat`. Searched `lib/`, `app/`, `components/` for `jspdf`, `pdf-lib`, `pdfkit`, `application/pdf`, `.pdf'` — nothing. |
| A2 | same file, `:66` | Claimed clipboard output equals the Markdown export | They differ: the download is a full Markdown document (its word-study variant carries the lexical table); the copy is the rendered summary with a `Source:` line. |
| C | `components/interactive-results-panel.tsx:706-733` | Three hard-coded cross-references (`Genesis 1:1`, `Psalm 33:6`, `Hebrews 1:1-3`) shown under any clicked word | The API that panel calls returns `words`, `occurrences`, `textBase` and `insights` — no cross-references. The read never happened. |
| C2 | same file, `:745` | A quotation attributed to Augustine, *Tractates on John* | Not in the corpus. The only corpus row matching `not merely God` is Athanasius, *Against the Heathen* ch. 42, and it does not carry the rest of the sentence; the Augustine *Tractates* rows do not print it. |
| D | same file, `:553`/`:597` | Landing state rendered a fake `John 1:1-14` containing the literal `[Verses 6-13 continue...]` | Replaced with an honest empty-prompt card. |
| E | `content/docs/word-studies-semantic-analysis.md` | Told readers to click a `Word Studies` button that no longer exists; promised semantic-similarity scores and a computed semantic network; said λόγος is "Found in 330 verses" | `rg "Word Studies"` over `components/`/`app/` returns nothing; neither the scores nor the network are computed; the verse count was remeasured below. |
| F | `lib/services/content-engine.ts:343`, `:329` | Bracket placeholders (`[Scripture references will be added]`) and five synthetic social posts (`'Key takeaway'`, …) when the model returned nothing | Replaced with an honest notice and an empty list the UI states. |
| G | `docs/architecture/AGENT_ARCHITECTURE.md:245`/`:252` | Worked example quoted the same fabricated Augustine sentence and an invented Calvin sentence | Not reader-facing, but it teaches a wrong output shape. Replaced with quotations present in `historical_texts`. |

The λόγος figure was remeasured against `greek_occurrences` with the read-only
client, independently of the worker:

```
G3056 occurrences 332  rows 332  distinct verses 318
```

So `332 occurrences across 318 verses` is the true figure and `330` was wrong.

### 16.2 Checked and cleared

Recorded because a clean result is a finding, and because these are the claims a
future pass would otherwise re-open:

- **Reader** — `app/read/[book]/[chapter]`, `components/chapter-passage.tsx`,
  the interlinear components: verse text and editions come from
  `BibleDataService`; AIV fallbacks and provenance are computed per verse.
- **Courses** — `app/education/**`, `lib/language-courses/**`: no
  "you will learn N" figures; the only counts are Strong's numbers read from
  `greek_occurrences`/`hebrew_occurrences`, and Aramaic hrefs are paths.
- **Scholar library** — counts are derived from loaded rows; era labels come
  from `lib/library/eras.ts` after the 2026-12-05 fix, so no date range
  contradicts its rows.
- **Map** — coordinates are curated static data; no coverage claim is made
  beyond them.
- **Translate** — the Latin glosses are Veritas-authored and the copy does not
  attribute them to a named published dictionary. The one dictionary reference,
  the Whitaker note, is restored per §15.
- **Create generators** — `social-generator.tsx`,
  `crisis-response-generator.tsx`, `content-*.tsx`: `.txt` downloads built from
  the component's own text; no PDF or docx claim.
- **`/docs` fallbacks** — `app/docs/[slug]/page.tsx` carries a "coming soon"
  branch, but all 18 `DOC_PATHS` have committed markdown, so it is unreachable
  rather than live.

### 16.3 Found, not fixed

On `/search` with no query, the three Source Explorer language links (Hebrew,
Greek, Aramaic) POST an empty `reference` that the API rejects with
`z.string().min(1)`. They are state-dependent controls rather than a false
claim, and the honest repair is a landing navigation path — UI behaviour, not
copy. Recorded here rather than filled with a sample passage.

### 16.4 Tests

`tests/content/marketing-honesty.test.ts` gains guards for: no `**PDF**` claim
in the exporting guide; no `330 verses`, no `Word Studies` button and no
semantic-similarity/network promise in the word-studies guide, and the stated
`332`/`318` figures; none of the Augustine sentence, the three cross-reference
literals or `[Verses 6-13 continue...]` in `interactive-results-panel.tsx`; none
of the bracket placeholders or generic social posts in `content-engine.ts`. It
also now asserts the Whitaker attribution **survives** (§15).
`tests/word-study/export.test.ts` pins `isWordStudyExportFormat` to
`markdown`/`json` and rejects `pdf`/`docx`.

Gates after the restoration: `npx tsc --noEmit` clean; `npx vitest run` 4,637
in 306 files; `npx vitest run tests/seo/` 148 in 16 files; `npm run lint` 60
errors / 248 warnings, unchanged; sitemap unchanged at 29,151 `<loc>`.
