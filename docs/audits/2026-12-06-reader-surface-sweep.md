# Reader surface sweep — 2026-12-06

A deliberate pass over the surfaces a reader actually uses, looking for one
class of defect: **a request that is ordinary and gets nothing, or gets
something that reads like an answer and is not one.** This is the same process
the owner's "I look up Laudem and nothing happens" report forced on 2026-12-05,
run without a report to point at it.

The tree measured was `main` at `d048663` with the fixes below uncommitted
(18 paths: 11 modified, 7 added; `git status --porcelain` at the first build
printed all 18). The fixes are `b4724f0` and `76bea2e`; the numbers in this
file were re-measured on the tree that carries both, whose only difference from
the fixes is documentation.

## 1. How it was probed

A local production build (`npm run build && npx next start -p 4326`) was the
observation surface, so what was judged is what a reader receives: server HTML,
status codes, JSON, and the rendered page in the browser. Production
`www.veritasapp.au` was read for one measurement only — the pre-fix education
crawl in §2.1 — because the fixes were never deployed.

| Surface | Inputs | Observation |
| --- | --- | --- |
| `POST /api/chat` | six turns: `general` × 3 (a passage, no scriptural subject, a book that does not exist), `study` (John 1:14), `prepare` ("a short sermon on the prodigal son"), `language` (hesed) | JSON reply, `metadata.verification`, packet and note |
| `/search` | a single word, a phrase, a passage, a nonsense string; each research tab | panel HTML, pointer card, notices |
| `/search` → Historical Timeline | `John 3:16` | 4-era JSON, per-era quotes and summaries |
| `/education/*` | all 3,101 course and lesson URLs the sitemap advertises | HTTP status, every emitted `href` |
| `/read`, `/word/read` | Genesis 51, Hezekiah 1, John 1, Psalms 23 | HTTP status, rendered header and panel |
| `/lexicon/*` | a browse window, an Aramaic entry, an uncurated Latin form, the cross-language `q` | entry HTML, metadata |
| `/translate`, `/create`, `/community` | each tab / control that claims an action | rendered control, handler |
| `/sitemap.xml` | — | `<loc>` count, queries, bytes, md5 |

Not every tab was driven by hand in this pass; §6 says which were left to the
2026-12-05 evidence instead.

## 2. Findings

Severity is about what the reader loses: **high** means a confident wrong
answer or an unbounded set of duplicate addresses, **medium** means a dead end
or a misleading non-answer, **low** means a rough edge.

### 2.1 — Every education page emitted query-string links (high) — fixed `b4724f0`

**URLs.** `/education/greek`, `/education/greek/alphabet`, and every other
course and lesson the sitemap advertises.

**Input.** Fetch all 3,101 education URLs from `www.veritasapp.au` and extract
every `href`.

**Observed.** 24,819 query-bearing hrefs across those pages: **21,720**
`href="/education/<course>?stage=<id>"` and **3,099**
`href="/word/read?book=<book>&chapter=<n>"`. The pages are server-identical for
every stage — the stage only decides which `<details>` is open — and each
course page already declares the plain course URL canonical, so every one of
the 21,720 was submitted to Google as a duplicate that claims nothing. The
reader family is the one `AGENTS.md` said was converted on 2026-11-24; that
pass converted `chapter-passage.tsx` and did not reach
`components/language-course/*`.

**Why it is wrong.** A crawlable address should name a document. These name a
control state on a document that already has an address. The repo's own
invariant is 0 query-bearing URLs in the sitemap; the sitemap was accurate
because it does not list them, while the pages kept minting them.

**Fix.** `stagePath` returns `/education/<course>#stage-<id>`; the course page
still reads a legacy `?stage=` so a stored link lands on the right stage; the
reader link is a GET form (`components/language-course/reader-open.tsx`), the
pattern `chapter-passage.tsx` already uses.

**The follow-on the fragment needed.** The stage's lessons live inside a
`<details>`, so the fragment scrolled to a closed section. A server render
cannot know which one, and Next's client router handles an in-page fragment
through `history.pushState` and scrolls without firing `hashchange`, so the
usual listener never ran. `components/language-course/stage-hash.tsx` reads the
fragment on mount and on a **captured** click (capture is required: the router
calls `preventDefault` before a bubbling listener sees the event), and
`lib/language-courses/stage-hash.ts` turns `#stage-syntax` into the element id
`stage-syntax` rather than the tail of its prefix. Verified in the browser:
clicking a stage link expands its `<details>`; a stage with no JavaScript still
opens from its summary.

**Measured after.** 3,101 pages, all HTTP 200, **0** query-bearing hrefs, 12
stage fragments and 1 reader GET form on each course home. Sitemap unchanged at
**29,151** `<loc>`, 0 with a query, 4,844,499 bytes, md5
`48751bd144377d95f76a940a220f4451`.

**Test.** `tests/language-courses/education-links.test.ts` renders `CourseHome`
and sample `LessonView`s and fails on any `href` containing `?`; it reports
24,819 failures' worth of hrefs before the change (the rendered per-course
counts) and none after. `stagePath` and `stageElementId` are pinned
separately.

### 2.2 — A clicked English word opened a different word's study (high) — fixed `76bea2e`

**URL.** `/search?q=John%201:14` → *Interactive* tab → click a word.

**Input.** John 1:14 in the panel: "And the Word became flesh and dwelt among
us, and we have seen his glory…". Click `dwelt`, `became`, `the`, `us`.

**Observed at `d048663`.** `dwelt` → λόγος **G3056** ("word"); `became` →
καὶ **G2532** ("and"); `the` → ἐθεασάμεθα **G2300** ("behold"); `us` → ἐν
**G1722** ("in"). Each opened a complete entry — Strong's number, gloss,
semantic range — for a word the reader had not clicked.

**Why it is wrong.** The panel's contract is "show me this word's entry". A
plausible-looking entry for the wrong word is worse than no entry: the reader
has no signal it is wrong, and the wrong Strong's number is exactly the kind of
output that reads as scholarship.

**Cause.** `matchWordToOriginalLanguage` cut a definition into three-letter
fragments and accepted a clicked word if it appeared in one, or shared a
transliteration prefix, or (for a short word) shared a vowel. `the` matched
`ἐθεασάμεθα` because its definition contains "the"; `dwelt` matched λόγος
because a fragment of "Divine Expression" contained `dwe`-adjacent letters.

**Fix.** `lib/services/lexical-word-match.ts`: a candidate must either have the
clicked word as its transliteration, or name it — as the leading gloss of its
definition, or as a whole content word of it (function words only via the
leading gloss, so `the` cannot match whatever entry happens to contain it). A
position, when the caller has one, is a hint that changes the order searched,
never the test. A word the entry does not name returns `null`, and the panel
shows its existing "No lexical data available".

**Measured after.** `Word` → G3056 λόγος; `flesh` → G4561 σάρξ; `glory` →
G1391 δόξα; `grace` → G5485 χάρις; `truth` → G225 ἀλήθεια; `the` → G3588 ὁ;
`and` → G2532 καί. `dwelt`, `became`, `us`, `among` → no entry (honest). The
cost is explicit and recorded: a translation the Strong's gloss does not print
is left unanswered, so `dwelt` is a miss even though the right token sits at
the clicked index. The alternative was a wrong word study.

**Test.** `tests/services/lexical-word-match.test.ts` (5 tests) uses John 1:14's
real rows from `POST /api/research/original-language` and asserts both the
resolutions and the four wrong mappings; the four fail against the old
matcher. `tests/services/bible-data-service.test.ts` now exercises the same
behaviour through `getLexicalData` instead of the deleted private methods.

### 2.3 — `/word/read` said "Genesis 51" and never resolved (medium) — fixed `76bea2e`

**URL.** `/word/read?book=Genesis&chapter=51`, `/word/read?book=Hezekiah&chapter=1`.

**Observed.** HTTP 200 with a page headed "Genesis 51" / "Hezekiah 1", a
"1 verse" count, and an interlinear panel that never filled. The chapter read
behind it answers 400, and the client swallowed that into an empty source line.
`/read/genesis/51` already answered 404 for the same coordinate.

**Why it is wrong.** The URL names a passage the canon does not have. A 200
shell that spins forever is a broken link wearing a page.

**Fix.** `readerRequest` (`lib/bible/url-passage.ts`) resolves the book and its
chapter count from the same `resolvePassageBook` the path reader uses, and
`app/word/read/page.tsx` calls `notFound()` for an unknown book or an
out-of-range chapter. An absent `?book=` makes no claim and still starts the
reader on the passage it is showing.

**Measured after.** Genesis 51 → 404; Hezekiah 1 → 404; John 1 → 200; Psalms 23
→ 200.

**Test.** `tests/bible/url-passage.test.ts` gained the four cases (unknown
book, out-of-range chapter, alias resolution, no request).

### 2.4 — An empty language slice rendered as nothing at all (medium) — fixed `76bea2e`

**URL.** `/search?q=Psalms%2023:1` → *Original language* panel → Greek.

**Observed.** `POST /api/research/original-language` answered
`success: true, words: [], textBase.notice: null`. The panel renders no rows
for an empty list and no notice, so the reader who clicked Greek saw the
spinner stop and nothing else — indistinguishable from a failed read.

**Why it is wrong.** The emptiness is correct (Psalm 23 has no Greek); the
silence is not. "Nothing matched" and "could not read" must not look the same.

**Fix.** `lib/services/original-language-notice.ts` supplies
`No Greek words are stored for Psalms 23:1.` when a language filter returns
nothing and the read has no notice of its own; the API puts it in
`textBase.notice`, which the panel already renders, and a text-base notice
(e.g. the verse exists only in another tradition) still wins.

**Measured after.** `{"reference":"Psalms 23:1","language":"greek"}` → 0 words,
`No Greek words are stored for Psalms 23:1.`; the same reference with
`hebrew` → 6 words, no notice.

**Test.** `tests/services/original-language-notice.test.ts` (2 tests) pins the
sentence per language and the `null` when no language was asked for.

### 2.5 — A `prepare` packet answers "short sermon on the prodigal son" with verses about shortness (medium) — recorded, not fixed

**URL.** `POST /api/chat`, `mode: "prepare"`.

**Input.** `Help me prepare a short sermon on the prodigal son.`

**Observed.** The packet note read `These are the verses in Scripture that
match for short.` and it packed eight verses that print the adjective: Job
14:1, Acts 26:29, Numbers 11:23, 2 Kings 19:26, Isaiah 50:2, Hebrews 12:10,
2 Kings 5:19, Philemon 1:15. The reply was honest about it — it opens "the
verses here are not Luke 15; they are a set of passages that share the word
short" and refuses to invent the parable's details — and its verification is
`partial` for the one unretrieved reference it names, `Luke 15`. The turn took
12.7 s.

**Why it is wrong.** The reader asked for the parable and got a packet about an
adjective. The model saved the answer, but the retrieval did not; the reader
paid 12.7 s for a sermon scaffold on shortness. `short` is not in
`TOPIC_LIGHT_WORDS` and not ambiguous, so it is selected, while `prodigal` is a
word Luke 15 never prints and `son` is three characters and dropped by the
length rule.

**Disposition.** Recorded in `docs/OPEN_TASKS.md`. Fixing it means a stop list
or a sense-aware filter for common adjectives, and any change to the selector
must re-run the ten byte-identical ranking guards in `AGENTS.md` one question
per process; that is a retrieval change, not an unambiguous bug fix, so this
pass did not make it.

### 2.6 — The verification badge counts a reference a reply denies (observation, not a defect)

The `prepare` reply above is `partial` because it names `Luke 15` ("the verses
here are not Luke 15"). The extractor does not read negation, so a denial is
annotated like an assertion. The badge is conservative in the safe direction —
it says a claim was not traced, which is true — and changing it would mean
negation detection in `looksLikeCitation`, a judgement call about the
verifier's voice. Not fixed; not recorded as work.

## 3. Checked, and holds

- **Ask, four modes.** `general` on Genesis 1:1 → `verified`, quotes WEB;
  `general` on "What is the capital of France?" → `verified`, declines the
  subject without inventing Scripture; `general` on Hezekiah 4:2 → `verified`,
  says no such book exists; `study` on John 1:14 → `verified`; `language` on
  hesed → `verified`, H2617 חֶסֶד with its gloss. Only `prepare` above departed
  from the question, and it said so.
- **Timeline quotations.** `POST /api/research/historical` for `John 3:16`
  answered 200 in 11.5 s with four eras (Early Church, Medieval, Reformation,
  Modern) and three quotations, one each from Bernard, Calvin and Wesley. Eras
  with no corpus candidate carry zero quotations, and a miss is reframed into
  `summaries` rather than shown with quotation marks — the rule §13 of the
  2026-12-04 audit established.
- **Every listed historical work opens, and opens to something.** The 79 works
  the library advertises plus `/scholar/historical-texts` itself: **80 × HTTP
  200** at `f741f1a`, bodies 46 KB–1.46 MB, and every work page links its own
  sections (min 4, max 1,874 distinct section hrefs; none has zero). Re-checked
  here because an earlier queued run reported `exit_code=1`: that run's non-200
  list was empty and the status came from the shell's last `[ "$code" != "200" ]`
  test returning false on the final URL, not from a failed fetch. The empty
  list was still not accepted as proof on its own, which is why the check was
  re-run against the current tree with the size and section count recorded per
  page.
- **Latin lookup.** `/search?q=Laudem` renders the "In the lexicon" card
  (laudem / laudes / laude) and `/lexicon/L11326` serves the uncurated form
  with its count and verses, `noindex, follow`; the 2026-12-05 fixes still
  hold.
- **Canon and coverage invariants.** `/lexicon/H` is still a 404;
  `/education/greek-basics` still 307s to `/education/greek` (the legacy alias
  works); `/study/<uuid>` is absent from the sitemap and `noindex`.
- **Sitemap.** 29,151 unique `<loc>`, 0 with a query, 4,844,499 bytes, md5
  `48751bd144377d95f76a940a220f4451` — byte-identical to the 2026-12-04
  measurement on this build.
- **Translator controls.** `/translate`, `/create` and `/community` render
  working controls or an honest sign-in/empty state; no control claimed an
  action it did not take. Their write paths are untested here (§6).

## 4. What was fixed, and the failing-then-passing test

| Finding | Commit | Test |
| --- | --- | --- |
| 2.1 education query hrefs | `b4724f0` | `tests/language-courses/education-links.test.ts` — renders every course home and sampled lessons; it reports query hrefs before the change and none after |
| 2.2 wrong lexical entry | `76bea2e` | `tests/services/lexical-word-match.test.ts` — 5 tests; the miss test fails against the old matcher for each of `dwelt`, `became`, `us` and `among`, and the resolution tests pin entries that were already partly right |
| 2.3 out-of-canon reader | `76bea2e` | `tests/bible/url-passage.test.ts` — new cases that pin the contract; the function they test did not exist before, and the URLs answered 200 before the change (measured, not asserted) |
| 2.4 silent empty slice | `76bea2e` | `tests/services/original-language-notice.test.ts` — new; the sentence it pins did not exist before, and the API was measured answering `notice: null` |

## 5. Gates, at `76bea2e`

| Gate | Baseline | This tree |
| --- | --- | --- |
| `npx tsc --noEmit` | clean | clean |
| `npx vitest run` | 4,742 in 316 files | **4,759 in 318 files** |
| `npm run lint` | 60 errors / 248 warnings | **60 errors / 247 warnings** |
| `npx vitest run tests/seo/` | 154 in 16 files | **154 in 16 files** |

The one-warning drop is `lib/services/bible-data-service.ts`, from which the
dead matcher (and its unused `verse` parameter) was deleted; the pristine file
was linted from `git show HEAD:` and produced 6 warnings against 5 now. None of
the 60 errors is in a changed file.

## 6. What was not tested

- **Signed-in surfaces.** No session was created, so community posting,
  personal glosses, saved conversations (`/study/<uuid>` with a real thread) and
  everything behind `/api/chat`'s user rows were exercised only as anonymous
  states.
- **Search tabs after the lexical change.** Exegesis, Systematic, Historical,
  Cross-Refs, Concept, Semantic Map and Geography were probed with a word, a
  phrase, a passage and nonsense earlier in the sweep and answered honestly;
  they were not re-run after 2.2 because only the Interactive panel calls
  `getLexicalData`.
- **Production after the fix.** Not deployed; every post-fix number is a local
  production build on port 4326.
- **The whole sitemap.** The education family was crawled exhaustively (3,101
  URLs) and the rest sampled (3,008 of 29,151, §8); 26,143 URLs were not
  fetched, mostly lexicon entries and historical sections. All 79 work pages
  were fetched (§3), so the historical gap is sections, not works.
- **Mobile, screen reader, locales.** No responsive or assistive-technology
  pass; no non-English catalogue.
- **The `prepare` packet's variance.** 2.5 was measured once; it was not re-run
  to see whether a second turn plans differently.
- **No load or latency claims.** The 12.7 s and 11.5 s above are single
  observations, not matched comparisons.

## 7. Correction, 2026-12-06: the first draft's crawl figures were partial

The first draft of §2.1 (and the commit and backlog text written from it) quoted
**24,811** query hrefs — 21,713 `?stage=` and 3,098 `/word/read?` — across
**3,102** education URLs. Re-reading the crawl's own output file
(`/tmp/edu-q-urls.txt`, 1,154,259 bytes) gives **24,819** lines: **21,720**
`?stage=` and **3,099** `/word/read?` over **3,101** URLs, which is also the
sitemap's education count (`grep -c '/education/' sitemap.xml` → 3,101). The
first figures came from an earlier, partial pass and were carried forward
without re-reading the file. They are corrected in this document, in
`docs/OPEN_TASKS.md`, in `AGENTS.md`, and in the two code comments
(`lib/language-courses/index.ts`, `tests/language-courses/education-links.test.ts`).
The commit messages of `b4724f0` and `76bea2e` carry the partial numbers; the
SHAs are left alone and this paragraph is the correction.

The post-fix claim was re-measured rather than trusted. The earlier after-crawl
wrote an empty file, and an empty file looks identical whether every page
emitted nothing or every fetch failed, so it proved nothing. At `fe447a0` with
`git status --porcelain` empty, the tree was rebuilt (`npm run build`, exit 0),
served under a detached `screen` on port 4327, and all 3,101 URLs were fetched
at 12-way concurrency in 36.6 s: **3,101 × HTTP 200**, **0** query-bearing
hrefs, and the `/education` index (not in the sitemap) 200 with 0 as well. A
`curl` returning `000` — the first attempt, where the server died with its
launching shell — is reported here because it is what a failed fetch looks like
and why the empty-file result was not accepted.

## 8. A second crawl: 3,008 non-education URLs, 0 query hrefs

§2.1 was found on the education family, so the rest of the sitemap was crawled
the same way, and the first attempt produced an empty file — which, as §7
records, cannot distinguish "nothing emitted" from "nothing fetched". It was
re-run against a local production build on port 4328 and this time the status
code was recorded per URL.

**Sample.** 3,008 of the 29,151 sitemap URLs: 1,189 chapters
(`/read/<book>/<chapter>`, plus verse anchors in the fetch list), 288 lexicon
entries (a sample of the 14,362), 297 scholar URLs (294 section pages of the
form `<author>/<work>/<chapter>/<article>` and 3 work pages), and 1,234 of the
static, listing, docs, blog, explore, research-guide and search pages.

**Result.** 3,007 × HTTP 200 and one `curl` timeout (`000`,
`/lexicon/G1804`) under 12-way concurrency that answers 200 with 0 query hrefs
on immediate retry. **0** query-bearing hrefs across the 3,007 pages that
answered, `/api/` downloads excluded as before.

This is a sample, not an exhaustive sweep: 26,143 URLs were not fetched,
including most lexicon entries and most historical sections. What it
establishes is that the education family was the outlier — the
language-course components were the one place a query was built into an
`href` — and that the `/read`, `/scholar`, `/lexicon` and static families are
clean on the pages sampled.

## 9. Dated addendum, 2026-12-06: the fixes are live in production

§7's "not deployed" caveat was true when it was written and is now stale. The
fixes reached production, measured from `www.veritasapp.au` on 2026-12-06 (main
`32eaf76`), so the 24,819 hrefs are no longer being emitted for a crawler to
follow:

| check | result |
| --- | --- |
| `/education/hebrew` | HTTP 200, **0** query-bearing hrefs, **12** `href="…/#stage-…"` fragments |
| `/education/greek` | **0** query-bearing hrefs, **12** fragments |
| `/education/aramaic` | **0** query-bearing hrefs, **12** fragments |
| `stage=` anywhere in those bodies | **0** occurrences |
| `/word/read?book=Genesis&chapter=51` | **404** |
| `/word/read?book=Hezekiah&chapter=1` | **404** |
| `/word/read?book=Genesis&chapter=1` | **200** (valid coordinate unchanged) |

Each of the three course homes is the load-bearing shape: twelve stage links in
the fragment form (`#stage-reader`, `#stage-syntax`, `#stage-exegesis`, …) and
no `?stage=` surviving in the served HTML, so production emits what the local
build emitted in §7. All three languages are checked because the three course
families are separate data modules; one clean page would not have ruled out a
second component still building a query. The two invalid coordinates 404 rather than answering 200 with a
permanently spinning shell, and the valid coordinate beside them still answers
200 — the gate rejects the coordinate, not the route.

Consequence for the indexation debt, which is now ordinary Google re-crawl work
rather than a code fix: the 21,720 `?stage=` duplicates (and the 3,099
`/word/read?` links) are no longer served, so nothing needs deleting and no
URL needs to change. Re-crawling will drop them. Only the operator step remains
— request indexing for the affected families and resubmit `sitemap.xml`, as
`docs/OPEN_TASKS.md` already records.

