# An ESV chapter reads one upstream document, and a failed read can no longer look like an empty chapter

**Date:** 2026-11-22
**Commit:** `9146e20` on `0946dde`
**Production deployment:** `dpl_AmVwEf3ouR3yWtFp58VDmhEgcQBc` (`READY`, target
`production`, commit `9146e20d5a9fa05cf02a6626210dc598e05b7f0b`)
**Surface:** `/word/read` and `POST /api/bible/verse`
**Cost:** **$0.00.** No request reached `/api/translation/ai`; the AIV check
below reads the stored `/api/translation/aiv-chapter` batch and nothing else.
**Writes:** **none.** `cached_translations` still reads **31,354 rows**, last
`updated_at` **2026-11-21 17:46:16.570258+00**.

## Bottom line

| Question | Before | After |
| --- | --- | --- |
| `psalms/119` ESV, anonymous browser, pane filled | **never** — client aborted at 30 s and the catch returned silently, leaving the pane blank | **1,180 ms** (176 verses, API 200 in 981 ms) |
| `matthew/26` ESV, anonymous browser, pane filled | **~17.4 s** (inside the 30 s ceiling, but only just) | **1,124 ms** (75 verses, API 200 in 959 ms) |
| Upstream chapter documents per ESV chapter | **one per verse** — 75 for Matthew 26, 176 for Psalm 119 | **one**, memoised for five minutes |
| What a failed read shows | an empty pane with no explanation | a named error plus *Try again*, a `/read/<book>/<chapter>` link, and a switch-edition prompt |

The measured *after* figures are browser time from document start to the verse
pane containing the whole chapter, in the same Chromium session, signed out (the
header offered **Sign In**). The API durations are `PerformanceResourceTiming`
for the `POST /api/bible/verse` in that load. These are warm function-instance
numbers; a cold instance was measured locally at **2.5 s** for Psalm 119 before
deployment, and the structural change is what matters: **one** provider document
instead of 176, so the cold case is bounded by one upstream round trip.

## What the reader saw

On production `0946dde`:

- `POST /api/bible/verse` for `Psalms 119` with `version: "ESV"` took
  **39.4 s**; the browser's 30 s `AbortController` fired first.
- `components/bible-reader.tsx:1326` caught `AbortError` and returned without
  setting `error`, leaving `verses = []`. The pane rendered nothing and named
  nothing.
- `Matthew 26` returned 75 verses but took **17.4 s**, so it only just survived
  the 30 s ceiling. The next long chapter would not.

WEB was healthy throughout: `Psalms 119` WEB rendered all 176 verses in 393 ms
in the same session.

## Root cause of the 18 s

`app/api/bible/verse/route.ts` has no ESV API key in this deployment, so an ESV
chapter is assembled verse by verse. For each verse,
`BibleDataService.getVerseResult(reference, 'ESV')` tried ESV (which failed),
then fell back to `fetchWebVerse`, which calls
`fetchPublicDomainChapter(reference, 'WEB')` — a **whole-chapter** download from
`bible.helloao.org`.

That function had no memo. A 176-verse chapter therefore downloaded the same
176-verse JSON document **176 times**, serially, and a 75-verse chapter did it
75 times. The per-verse loop also re-attempted the ESV provider even though the
direct chapter read had already failed.

## Fix

1. **Memoise the chapter document, not the verse** —
   `lib/services/public-domain-english.ts:108-210`.
   - `chapterCache`: five-minute TTL, 200 chapters, insertion-order eviction.
   - `chapterInFlight`: one promise per `translation:book.chapter`, so racing
     callers share the request.
   - `chapterFailure`: a five-second failure memo. A failing provider is not
     cached as a chapter, but a per-verse fallback no longer repeats the same
     failing request once per verse. A provider that recovers mid-read is
     retried after five seconds.
   - `clearPublicDomainChapterCache()` is exported for tests and operational
     resets.
2. **Do not repeat a chapter-level failure per verse** —
   `lib/services/bible-data-service.ts:416-450`. `getVerseResult` accepts
   `{ skipPrimary: true }`; `app/api/bible/verse/route.ts` passes it during ESV
   fallback assembly. The served edition is still labelled `WEB`, so the reader
   is told which text they are receiving.
3. **Stop the fan-out before the client gives up** —
   `app/api/bible/verse/route.ts:49,769-786`. Non-AIV chapter assembly has a
   **20 s** wall-clock budget. If it is exhausted the route returns the verses it
   has with `complete: false` and a `missing` list, instead of letting the client
   abort into an unexplained empty pane.

## The failure state is now loud and recoverable

`components/bible-reader.tsx:1668-1700` renders, for any load failure:

- the error that actually happened, with an alert icon;
- **Try again**, which re-runs `loadChapter()`;
- **Read `<book> <chapter>` in the server-rendered reader**, linking to
  `passagePath(currentBook, selectedChapter)` (`/read/psalms/119` in the test);
- *or choose another edition from the list.*

Three paths were exercised in the browser against production with a
document-local fetch override (the override was removed afterwards; it never
touched the server):

| Failure injected | Exact string shown |
| --- | --- |
| HTTP 503 from `/api/bible/verse` | the provider message, then **Try again** / **Read Psalms 119 in the server-rendered reader** → `/read/psalms/119` / *or choose another edition from the list.* |
| HTTP 200 with `verses: []` | **The ESV provider returned no verses for Psalms 119. Nothing is being shown in its place; no verse has been invented.** |
| Request never resolves | **The ESV chapter did not arrive within 30 seconds, so the request was stopped. Nothing is being shown in its place; no verse has been invented.** (notice appeared at 31.4 s, i.e. 30 s timer plus render) |

All five locales carry the new keys (`reader.error.timeout`,
`reader.error.emptyChapter`, `reader.error.retry`,
`reader.error.openServerRendered`, `reader.error.switchEdition`);
`tests/components/reader-localisation.test.ts` covers them.

## Not regressed

- **WEB** — `psalms/119` WEB: 176 verses, pane filled in **393 ms**.
- **AIV** — `psalms/119` AIV: 92,897 characters of stored text, with the
  machine-generated notice and the `Partially verified 8` badge. Network shows
  only `/api/translation/aiv-chapter`; no `/api/translation/ai`. The
  `aa2a706` batch path is intact.
- **Interlinear tokens and the word card** — WEB Psalm 119 carries 1,064
  `[data-reader-token]` buttons with `data-word-meaning-anchor` values such as
  `Psalms 119:1:1`. Clicking the first opened the card reading
  `אַשְׁרֵ֥י / LEMMA אֶ֫שֶׁר /e.sher/ H835 HNcmpa HEBREW PSALMS 119:1`.
- **Latin hover anchors** — VUL Psalm 117 renders 22 `[data-latin-anchor]`
  nodes, the anchors `latin-hover-live.tsx` measures its card against.
- **Chapter switching and URL sync** — clicking chapter 120 moved the URL from
  `chapter=119` to `chapter=120` and the pane to Psalm 120
  ("In my distress, I cried to the LORD").
- **Verse anchors/tooltips** — the verse number still renders through
  `TooltipTrigger` (`components/bible-reader.tsx:1810-1820`); no markup in the
  verse line changed in this commit.

## Verification

- `npx tsc --noEmit` — clean.
- `npx vitest run` — **227 files / 3,319 tests passed** (baseline 226 / 3,309;
  the additions are the four new test groups below).
- `cached_translations` via Supabase MCP `execute_sql` — **31,354 rows**,
  `max(updated_at) = 2026-11-21 17:46:16.570258+00`, unchanged.
- New coverage:
  - `tests/services/public-domain-english.test.ts` — one fetch per chapter,
    concurrent deduplication, failure memo, edition separation.
  - `tests/api/bible-verse-route.test.ts` — ESV fallback assembly passes
    `{ skipPrimary: true }` so the failed provider is not re-asked per verse.
  - `tests/components/reader-load-failure.test.ts` — `AbortError` is no longer
    swallowed, an empty payload raises an error, and the two recovery actions
    exist.
  - `tests/components/reader-localisation.test.ts` — the five new keys in all
    five locales.

## Residual risk

The memo lives in each server instance, so a **cold** instance still pays one
upstream round trip (~1 s observed for a full psalm, ~2.5 s cold locally). The
provider timeout stays 15 s per request and the assembly budget 20 s, both below
the reader's 30 s cutoff, so the worst case is now a named, recoverable failure
rather than a blank pane. If helloao itself is slow, ESV remains a fallback
edition and the reader says so; the silence is gone.
