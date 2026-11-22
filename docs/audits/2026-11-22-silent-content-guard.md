# A guard against content that is silently absent

**Date:** 2026-11-22
**Base:** `d393ede` (the tree this work started from)
**Scope:** tests, one smoke script, one npm script, one scheduled workflow, this
audit. **No production code was changed.** `cached_translations` was not read
into memory by a write path and was not written.

## Why this exists

Two incidents in one night shipped a reading surface with scripture missing and
no statement that anything was missing:

| Commit | What a reader got | What told them |
| --- | --- | --- |
| `aa2a706` | `/word/read` AIV, Matthew 26 stopped at verse 62 on one load and 72 on a reload; verses 73–75 never rendered | nothing |
| `9146e20` | `/word/read` ESV, a long chapter: a completely blank pane | nothing |

Both were found by luck in an ad-hoc verification pass. The suite was 3,323
tests green while the default reading surface silently omitted verses. That is
the defect class this work is meant to make structurally unshippable.

## The three layers

| Layer | What it is | What catches the regression | Runs automatically? |
| --- | --- | --- | --- |
| 1. Invariant tests | Rendered-output and source-branch assertions in `tests/**` | `npm test`, blocking in `.github/workflows/ci.yml` on every push and pull request | **Yes**, every commit |
| 2. Production smoke | `scripts/smoke-chapter-read.ts` against a deployment | expected count, contiguous numbers, non-empty text, no read-failure branch | **Yes**, daily at 05:47 UTC via `.github/workflows/chapter-smoke.yml`; also one command for a human |
| 3. Wiring | `npm run smoke:chapters` + the scheduled workflow's failure issue | a red run opens/comments on a GitHub issue | **Yes**; no human watch required |

There is no new CI system. Layer 1 uses the existing blocking `tests` job; layer
2+3 use the pattern `database-integrity.yml` already established (daily
schedule, read-only, failure issue via `GITHUB_TOKEN`).

## Layer 1 — the invariant tests

### `tests/components/chapter-passage-rendered.test.ts` (14 tests)

Renders the **real** `components/chapter-passage.tsx` with
`react-dom/server.renderToStaticMarkup` and counts `<article id="vN">` in the
returned HTML. The leaf widgets `SourceLanguageLine` and `WordMeaningPopover`
are mocked because they need an i18n/auth context and a DOM; the verse mapping,
the per-verse notices and the article markup are the real component's.

Asserted:

1. **Printed count, rendered.** The nine-chapter sample renders exactly one
   article per printed verse, numbered contiguously (Matthew 26 = 75, Psalm 119
   = 176, Isaiah 40 = 31, Song of Songs 1 = 17, Genesis 1 = 31, Daniel 2 = 49,
   Romans 14 = 23, Revelation 22 = 21, John 1 = 51).
2. **No blank verse.** A verse whose English row is absent says *No cached AIV
   rendering is stored for this verse*; the article is still present.
3. **No unexplained pane.** `aivStatus: 'read-failed'` renders the amber notice
   naming the failure and *Nothing was generated to fill the gap*.
4. **Withheld and duplicate rows** are statements, not deletions.
5. **Canon census.** For all 1,189 chapters, `passageVerses` from a complete
   unit list yields exactly the edition's printed count. A count-table or
   filter regression is caught without rendering 1,189 pages.

**Would it have failed before the fix?** Partly, and the distinction matters.

- The rendered-count tests are a **forward** guard, not a reproduction: the
  server-rendered chapter page (`/read/…`) was never the broken surface; both
  incidents were in the client reader. These tests pin the markup and the
  assembly that feed it.
- They are proven to fail on a real rendering regression. Trimming the verse
  loop (`verses.slice(0, -1)`) made **13 of 14** fail. Removing the
  *No cached AIV rendering…* sentence made the blank-verse test fail with
  `expected … to contain 'No cached AIV rendering…'`. Both edits were reverted;
  `git diff components/chapter-passage.tsx` is empty.

### `tests/components/reader-silent-absence.test.ts` (12 tests)

Pins the three failure paths the audit named, plus the terminal-state rule, in
`components/bible-reader.tsx`:

| Path | Pinned rule |
| --- | --- |
| 5xx | `if (!response.ok)` throws; it may not `return` |
| Empty payload | `data.verses.length === 0` throws with `reader.error.emptyChapter` |
| Timeout | the request's own `AbortError` throws with `reader.error.timeout`; only the outer `controller.signal.aborted` (a newer chapter owns the pane) may return |
| AIV batch | one `/api/translation/aiv-chapter` request; no loop, no `/api/translation/ai` |
| AIV incomplete/empty | `complete === false` and `loadedVerses.length === 0` both set a named notice |
| Loader | every thrown failure reaches `setLoadError`; `finally` clears `loading` |

**Would it have failed before the fix? Proven yes, by reverting each condition:**

| Reverted to pre-fix shape | Result |
| --- | --- |
| `if (controller.signal.aborted \|\| error?.name === 'AbortError') return` | **1 failed** — *reports the timeout instead of returning on AbortError* |
| `if (data.verses.length === 0) { return }` (silently ignore empty) | **1 failed** — *turns a 200 with no verses into a named error* |
| `if (!response.ok) { …; return }` (log and return) | **1 failed** — *turns a 5xx into a thrown error instead of an empty pane* |

Each mutation was restored before the next; `git diff components/bible-reader.tsx`
is empty.

The reason this is a source-level test rather than a rendered one is recorded
here plainly: `BibleReader` is a 1,952-line client component that needs an
auth/i18n/router context and a DOM. This repo's vitest environment is `node`
with no `jsdom` and no testing library, and adding a DOM stack was judged out
of scope for this task. The rendered half of the same invariant is covered by
the chapter-view test above and by layer 2 against the deployed page.

### `tests/api/aiv-chapter-route.test.ts` (+1 test)

Added a **canon census** over the AIV batch route: for all 1,189 chapters the
route states the measured WEB count, names every requested slot as `missing`
when the cache is empty, and never calls an empty cache `complete`. The AIV
reader's completeness bound is `expected`, so a wrong count is exactly how a
short chapter would be presented as whole.

## Layer 2 — the production smoke check

`scripts/smoke-chapter-read.ts` (`npm run smoke:chapters`). Expected numbers are
derived from `lib/bible/chapter-verse-counts.ts` (the same table the pages use)
through `scripts/lib/chapter-smoke-sample.ts`; the four known-hard chapters
carry a fallback number that a unit test pins to the table, so the fallback
cannot drift into a false pass. The sample list is tested for resolvable slugs.

| Chapter | page (ESV) | AIV read (WEB) | WEB read (WEB) | Why |
| --- | ---: | ---: | ---: | --- |
| matthew/26 | 75 | 75 | 75 | the truncation incident |
| psalms/119 | 176 | 176 | 176 | longest chapter; old 60/min loop |
| isaiah/40 | 31 | 31 | 31 | Hebrew prophecy |
| song-of-songs/1 | 17 | 17 | 17 | shifted boundary / quarantine |
| genesis/1 | 31 | 31 | 31 | Hebrew narrative |
| daniel/2 | 49 | 49 | 49 | Aramaic switch, split versification |
| romans/14 | **23** | **26** | **26** | ESV/WEB divergence, both directions |
| 3-john/1 | **15** | **14** | **14** | same divergence, opposite sign |
| john/1 | 51 | 51 | 51 | Greek gospel, default path |
| revelation/22 | 21 | 21 | 21 | last chapter |
| psalms/117 | 2 | 2 | 2 | shortest chapter, off-by-one |

Per chapter it asserts:

- `GET /read/<slug>/<chapter>` → 200; not the corpus-read-failure branch; the
  exact printed verse numbers as `<article>`s; every article has a non-empty
  `p[lang="en"]` or a named absence; at least one article is present in the
  server HTML.
- `GET /api/translation/aiv-chapter` → `status: "ok"`, `expected` equals the
  table, the returned verse numbers are exactly the requested set (no silent
  gap or shift), every text is non-empty, `complete === true`.
- `POST /api/bible/verse` with `WEB` → 200, `complete: true`, exact count,
  contiguous, non-empty text.

### What it actually costs

- **$0.00 model spend.** No request reaches `/api/translation/ai`; neither route
  read has a generation path.
- **0 durable quota.** WEB chapter reads carry no `bibleChapterFanout` charge,
  and the AIV batch route is a cache select with no per-verse policy. Requesting
  ESV on `/api/bible/verse` would spend the anonymous **4/minute, 30/day**
  fan-out quota real readers need, which is why the smoke uses WEB.
- **33 requests** for the default sample, sequential, against the per-instance
  **300/minute** burst brake.

### Actual output against production (`https://www.veritasapp.au`, this tree)

Verbatim head and tail; the middle chapters follow the same shape:

```
Chapter content smoke — https://www.veritasapp.au
11 chapters, 33 requests, $0 model spend, 0 durable quota (burst brake only)

PASS  matthew/26  (the AIV truncation incident (stopped at verse 62, then 72, of 75))
        ok   page status: 200
        ok   page verses: 75/75 articles
        ok   no blank verse: every article has text or a named absence
        ok   no read-failure page: content branch rendered
        ok   server-rendered: verse articles present in HTML
        ok   aiv read: 75/75 verses
        ok   WEB read: 75/75 verses
...
PASS  psalms/119   page 176/176  aiv 176/176  WEB 176/176
PASS  isaiah/40    page 31/31    aiv 31/31    WEB 31/31
PASS  song-of-songs/1  page 17/17  aiv 17/17  WEB 17/17
PASS  genesis/1    page 31/31    aiv 31/31    WEB 31/31
PASS  daniel/2     page 49/49    aiv 49/49    WEB 49/49
PASS  romans/14    page 23/23    aiv 26/26    WEB 26/26
PASS  3-john/1     page 15/15    aiv 14/14    WEB 14/14
PASS  john/1       page 51/51    aiv 51/51    WEB 51/51
PASS  revelation/22  page 21/21  aiv 21/21    WEB 21/21
PASS  psalms/117   page 2/2      aiv 2/2      WEB 2/2

All checks passed (11 chapters).
```

The real run prints the seven check lines for every chapter; the rows between
the verbatim head and the summary are condensed to their count checks.

**Sensitivity is proven, not asserted.** `--self-test` corrupts the first
expectation with a verse 999 that does not exist and requires the checker to
report it:

```
self-test: matthew/26 now expects a verse 999 that does not exist
FAIL  matthew/26
        FAIL page verses: missing 999
        ok   aiv read: 75/75 verses
self-test: the checker failed the corrupted expectation as intended.
```

Without `--self-test` an ordinary failing check exits **1**; a usage or
connection error exits **2**.

### Run it

```bash
npm run smoke:chapters                                   # production
npm run smoke:chapters -- --base-url http://localhost:3000
npm run smoke:chapters -- --only matthew/26 --only psalms/119
npm run smoke:chapters -- --json
npm run smoke:chapters -- --self-test
```

## Layer 3 — what actually runs, and what needs a human

| Trigger | Runs | Automatic? |
| --- | --- | --- |
| Push / pull request | `npm test` in `ci.yml`'s blocking `tests` job, which now includes all three invariant files | **Yes** |
| Daily 05:47 UTC | `.github/workflows/chapter-smoke.yml` → `npm run smoke:chapters` against production | **Yes**, once Actions is enabled on the repo |
| Failure of that run | opens or comments on a GitHub issue titled *Chapter content smoke failure (scheduled)* | **Yes** |
| On demand | `workflow_dispatch` (with an optional `base_url`) or the npm command locally | **Human** |
| After a suspected incident | the on-demand command with `--only` | **Human** |

The smoke is deliberately **not** a per-pull-request gate. A pull request has no
business reading production, and a push-triggered run would race the Vercel
deployment: GitHub can report the push before the commit's build is live, so
the check would describe the previous deployment and be red for the wrong
commit. The blocking protection for a change is layer 1; layer 2 is the
unattended drift detector.

## Honest limits

1. **`/word/read` is client-rendered.** The smoke reads the server-rendered
   `/read/<book>/<chapter>` page and the two APIs the reader consumes. It does
   not execute the reader's JavaScript, so it cannot itself observe a blank
   client pane. The client reader's regression protection is the source-branch
   test (proven above) plus the API completeness contract (the reader renders
   every verse it is given). A true browser end-to-end check would need a
   headless browser; none is used here.
2. **The sample is a canary, not a census.** A chapter outside the eleven could
   regress without a scheduled red. The canon-wide coverage is offline (the
   1,189-chapter rendered-assembly census and the AIV route census).
3. **No DOM harness.** Adding `jsdom`/testing-library would allow a direct
   rendered test of the client reader's failure states; it was not added because
   it changes the dependency set for one test file and the task's allowed file
   set did not include dependencies.
4. **Scheduled workflows run only if Actions is enabled** and only from the
   default branch. If the operator disables Actions, layer 2 becomes manual.

## Verification on this tree

- `npx tsc --noEmit` — clean.
- `npx vitest run` — **231 files / 3,356 tests passed** (baseline 228 / 3,323;
  +3 files, +33 tests: 14 rendered, 12 reader-branch, 6 sample-contract, 1 AIV
  canon census).
- `npm run smoke:chapters` — 11/11 chapters, all checks passed against
  production; `--self-test` failed the corrupted expectation as intended.
- `cached_translations` via Supabase MCP — **31,354 rows**, unchanged. No write
  statement was issued by this work; the smoke and tests are read-only. The
  newest `updated_at` observed is `2026-11-21 22:59:07.647206+00`, later than
  the timestamp in `AGENTS.md`; that reflects the concurrent regrade work on
  `d393ede`, not a write from this task. The row count is the invariant checked
  here; this task re-measured no prose digest.
