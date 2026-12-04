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
  decision with a sitemap consequence.
