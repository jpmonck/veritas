# The reader no longer silently truncates AIV chapters

Date: 2026-11-21
Scope: `components/bible-reader.tsx`, `lib/services/aiv-cache.ts`,
`app/api/translation/aiv-chapter/route.ts`, tests and this audit.
HEAD at the start of the work: `fd3e3a4`.

## The defect

`/word/read` assembled an AIV chapter with one `POST /api/translation/ai`
per verse. The anonymous `translationAi` policy is **60 requests per minute,
200 per day** (`lib/rate-limit/policies.ts`), and the loop in
`loadAITranslation` stopped after **three consecutive errors** with no
user-facing state. A chapter longer than the minute ceiling therefore stopped
mid-chapter with no notice: the last rendered verse looked like the end of the
chapter, and Matthew 26:74 (the contradicted badge) was unreachable.

The server-rendered chapter pages (`app/read/[book]/[chapter]`) never had this
defect because they read the cache server-side once. That is the fix's model.

## Reproduction, and what could be measured

Attempted with an anonymous production session
(`https://www.veritasapp.au/word/read?translation=AIV&book=Matthew&chapter=26`,
cleared cookies). This IP's anonymous daily quota was **already exhausted** by
earlier verification work, so the pre-fix page could not render a partial
chapter: the very first per-verse request returned

```
HTTP/1.1 429
retry-after: 33648
{"success":false,"error":"Too many requests",
 "message":"Rate limit exceeded for AI verse translation (DeepSeek). Try again in 33648 seconds."}
```

With zero verses loaded, the loop threw its generic "No verses could be
loaded" error. That is the *quota-exhausted-at-verse-1* shape, not the silent
mid-chapter shape. The mid-chapter shape was recorded by the production
verification pass on a fresh quota: **Matthew 26 stopped at verse 62 on one
load and 72 on a reload**, with no notice on the page.

Mechanism confirmed from the code and the observed headers:

1. The loop requests verses sequentially; after a successful fifty-nine to
   sixty verse requests inside one minute, the durable policy answers 429.
2. `consecutiveErrors` reaches `maxConsecutiveErrors = 3`, the loop `break`s,
   and no `setChapterNotice` call is made for a 429.
3. `loadChapter` therefore clears its loading state with a *short* verse array
   and `chapterNotice === null`.

Before/after verse counts (anonymous session):

| chapter | before | after | notes |
| --- | --- | --- | --- |
| Matthew 26 | 62 and 72 on two production loads (62 in this session: 0, quota already spent) | **75 of 75** | the full chapter, including verse 74 |
| Psalms 119 | not measured: 176 verses exceed the 60/minute ceiling by construction; the production pass's Matthew figure establishes the cut-off shape | **176 of 176** | one request |
| Isaiah 40 | 31 of 31 (under the ceiling, so the old loop completed it) | **31 of 31** | one request |

The "after" figures are from a local `next dev` against the live
`cached_translations` table, counted in the rendered DOM (verse-number spans)
as an anonymous session, and confirmed independently by the route's JSON
(`rendered`, `expected`, `complete`, `missing`).

## The fix: one cache-only read per chapter

New route: `GET /api/translation/aiv-chapter?book=…&chapter=…&mode=…&uiLanguage=…`

- It selects from `cached_translations` through
  `loadCachedChapterTranslations` (`lib/services/aiv-cache.ts`), which remains
  select-only. There is no generation import, SDK or regeneration header in the
  route's import graph; `tests/services/chapter-passage-zero-spend.test.ts`
  now includes the route in that guard.
- One select returns every verse of the chapter, folded to one row per verse by
  the same rules the chapter page already uses (quarantine, placeholders,
  duplicate ranking).
- The response states `expected`, `complete`, `missing` and `withheld`. It
  never represents a missing verse as a blank paragraph, and it never claims a
  short chapter is whole.
- The reader's `loadAITranslation` is now **one fetch**, not a loop. The
  per-verse call, the 300 ms batch pause, `consecutiveErrors` and
  `maxConsecutiveErrors` are gone.
- `mode=lexicon` reads the lexicon-mode rows when they exist and falls back to
  the auto rows, which mirrors the generation route's own lexicon→auto
  fallback. It does not invent lexicon provenance for an auto row.
- The read is a cheap public read: the proxy applies only the in-memory burst
  brake, not a per-verse quota.

The invariant is now structural: the reader cannot make one request per verse,
so the 60/minute ceiling cannot truncate a chapter.

## What the reader sees when a read is refused

The batch endpoint is not per-verse limited, but the shared burst brake can
still answer 429. A 429 is handled separately from a genuine error:

- no verses are rendered (nothing is shown in their place),
- the amber notice says the chapter's AI translation could not be loaded
  because requests are rate-limited, names the anonymous ceiling
  (`60` verses/minute from `RATE_LIMIT_POLICIES.translationAi.anonymous`), and
- offers a **Sign in** control that opens the existing `AuthModal` (this
  deployment has no standalone sign-in page).

Verified by intercepting the batch fetch in the browser and forcing a 429:
the notice rendered with the sign-in button, `verseCount = 0`, and the button
opened the "Welcome Back" modal.

A cache read failure (`status: read-failed`) and an unconfigured cache are
reported as their own honest notices, never as an empty chapter.

A chapter the cache only partly holds (a future import gap, a non-English UI
language without rows) renders the verses that exist plus the existing
localised `edition.notice.incomplete` sentence naming every missing verse:
"This chapter is incomplete: verses 3–25 could not be loaded from AIV. The
verses shown are genuine; missing text has not been invented." Verified by
forcing an incomplete 200 response.

## Verification ledger coverage is stored, not re-derived

The batch read returns the row's stored `metadata.verification.ledger` when it
exists. It does **not** re-run `verifyAivPayload`: the per-verse route did that
on a cache hit and could persist a fresher report, and this fix must not write
`cached_translations`. Consequence, measured 2026-11-21:

| chapter | rows with a stored ledger |
| --- | --- |
| Matthew 26 | 75 of 75 |
| Psalms 119 | 0 of 176 |
| Isaiah 40 | 1 of 31 |

So a verse with no stored ledger now renders without the verification note
instead of prompting a fresh read-only verification pass. The text, insights,
word studies and any stored ledger are unchanged; no grade is invented. If
per-render re-verification is wanted later, it needs a read-only batch
verifier and a request budget, not a write path.

## The stale query string

Selecting a chapter changed only local state, so the address bar kept the old
`?chapter=`. A new effect in the reader writes `book` and `chapter` with
`router.replace` whenever they differ from the on-screen passage, preserving
every other parameter (`translation`, `interlinear`). It is guarded by an
equality check, so the server's first paint is a fixed point rather than a
loop.

Verified locally: from Isaiah 40, clicking **41** changed the URL to
`?translation=AIV&book=Isaiah&chapter=41` and rendered all 29 verses; clicking
**42** produced `chapter=42` and 25 verses.

## Copy that needs a locale-bearing follow-up

The following keys are passed to `t()` with English fallbacks in
`components/bible-reader.tsx`. They are **not** in `locales/*/components.json`
(locales are owned by another worker), so every non-English interface renders
the English fallback until they are added:

| key | English text |
| --- | --- |
| `reader.limit.aiv` | `This chapter’s AI translation could not be loaded because its requests are rate-limited. Anonymous readers are limited to {perMinute} verses per minute. Nothing is being shown in its place, and no verse has been invented.` |
| `reader.limit.signIn` | `Sign in` |
| `reader.limit.signInHelp` | `for a larger quota, or choose a traditional edition.` |
| `reader.error.aivStore` | `The stored AIV translation for this chapter could not be read just now. Nothing is being shown in its place.` |

`edition.notice.incomplete` (already present in
`locales/*/editions.json`) is reused for the partial-cache notice, so it needs
no new copy. `reader.limit.aiv` is the only key with a placeholder
(`{perMinute}`).

## Verification run

- `npx tsc --noEmit` — clean.
- `npx vitest run` — **223 files, 3,215 tests passed** (baseline 221 / 3,196;
  +2 files and +19 tests: the new route test, the reader request-shape guard,
  and ten cache-fold cases).
- `cached_translations` row count after the work: **31,354**, unchanged. No
  model call was made and no row was written.
