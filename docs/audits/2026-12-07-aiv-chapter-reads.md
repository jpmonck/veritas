# A whole AIV chapter in Ask (2026-12-07)

Measured on `6f8bcdf`, the tree the change was made on. The defect was
reproduced on that commit before any edit, from a separate worktree, so every
"before" number below is the shipped behaviour rather than an inference.

## The defect

An Ask question that names a chapter in the default AIV edition returned no
passage. `buildStudyPacket` reported `reference: null`, `chars: 0`, no lexicon
slice and the note `Genesis 1 is not included in this reply.`; general mode's
`read_passage` answered `No text is available for Genesis 1 in AIV.` and logged
`All translation providers failed for John 14; no verse text available.`

Root cause, in one sentence: `BibleDataService.getChapter` redirected was
routed only to the public-domain chapter document, AIV has none, and the
per-verse AIV path (`fetchAivVerse`) refuses a reference without a `:`, so a
whole-chapter AIV request had no read at all — although the corpus stores every
verse.

The corpus was never the problem. Measured over `cached_translations` on the
same day: 31,087 display verses across the 1,189 Protestant-canon chapters,
stored as the English AIV text.

## Which seam, and why

There is already exactly one AIV chapter assembler:
`buildChapterPassage` in `lib/services/chapter-passage.ts`, exported uncached
as `loadChapterPassageUncached` and cached as `loadChapterPassage`. It is the
reader page's path (`app/read/[book]/[chapter]/page.tsx`): it versifies the
stored source into English numbering with `getChapterUnits(..., 'ESV')`, reads
the cached AIV renderings for exactly those display verses, and names the
edition's omitted slots (`omittedVerseNumbers`) and the rows that repeat
another verse's rendering (`sharedVerseAivDuplicates`).

The change routes `BibleDataService.getChapterRead` to that function rather
than assembling a second time. It is the (a) seam from the brief — delegate
inside the service — because the two Ask callers both hold a
`BibleDataService` and neither knows it wants a chapter with gaps:

- `lib/services/study-context.ts`'s `chapterVerses` (the packet).
- `lib/services/general-tools.ts`'s `readPassage` at line 459 (general mode's
  `read_passage`), which improves with no edit of its own.

Had the delegation been placed only in `study-context`, general mode would
still have answered an error for every chapter. `getChapter` keeps its exact
signature and return shape, so no caller changed; the conversion happens once,
inside the service.

`getChapterRead(reference, version)` returns

```ts
interface ChapterRead {
  verses: Array<{ verse: number; text: string }>
  missing: number[]
  duplicates: Array<{ verse: number; sameAs: number }>
}
```

- `verses` is `passage.aiv` — the reader's own served list, already filtered of
  duplicate rows and ordered as the page orders it.
- `missing` is a display verse with no servable stored row (absent, or
  quarantined by `aivWithheld`). It is computed from `passage.verses`, the
  edition's display range, minus the served set.
- `duplicates` is `passage.aivDuplicates`, carried verbatim.

Nothing is recomputed: `omittedVerseNumbers` and `sharedVerseAivDuplicates` are
called only inside `buildChapterPassage`, so Ask and `/read` cannot disagree
about a chapter.

The uncached function is used deliberately. `loadChapterPassage` wraps
`unstable_cache`, which needs a Next request context; `getChapter` is also
reached from scripts and unit tests, where the wrapper throws. The cost of
doing so is the reader page's own read, measured warm in a plain process:

| chapter | wall | PostgREST requests | payload |
| --- | ---: | ---: | ---: |
| Genesis 1 | 439 ms | 2 (`hebrew_occurrences`, `cached_translations`) | 742 KB |
| John 14 | 202 ms | 3 (+ `lexicon_reference_entries`) | 424 KB |
| Psalms 119 | 745 ms | 3 (two occurrence pages) | 1.9 MB |
| Jude 1 | 297 ms | 3 | 347 KB |
| Obadiah 1 | 191 ms | 2 | 557 KB |

This is stored text, not a provider round and not a model call. For contrast,
the one-request direct read I first wrote cost 149 ms for Genesis 1; the extra
~290 ms buys the versification the reader page already trusts, which is the
trade the brief asked for.

## Which stored style is the AIV text

`cached_translations`, `ui_language = 'en'`, measured 2026-12-07:

| style | mode | rows |
| --- | --- | ---: |
| `theological` | `auto` | 31,236 |
| `theological` | `lexicon` | 22 |
| `translate-box-v1` | `machine-text` | 18 |
| `literal` | `auto` | **0** |
| `dynamic` | `auto` | **0** |

So `theological` is the only stored English AIV prose; `literal` and `dynamic`
hold nothing, and the 40 non-auto rows are 22 word-study entries and 18
`box:`/`text:` rows, not verses. The reader service reads
en / `theological` / `auto` — the same selection `study-context`'s other AIV
reads and the reader page make — so no style question was re-opened.

Seven references in the auto set carry more than one row (John 1:1,
Psalms 23:1, Psalms 42:7, Deuteronomy 6:4, Daniel 4:12 with three, Mark 9:31 and
one more); `loadCachedChapterTranslations` folds those per verse
deterministically, so the chapter read inherits that fold instead of choosing a
row itself. No AIV text is generated, rewritten or relabelled.

## Verse completeness, measured over the whole canon

Every one of the 1,189 chapters was read through `loadChapterPassageUncached`
and classified by display verses served, withheld or duplicated:

| result | chapters |
| --- | ---: |
| complete (every display verse has its own served row) | **1,186** |
| verse withheld / unservable | 1 — Nehemiah 7:68 |
| verse never stored | 1 — Romans 16:26, Romans 16:27 |
| duplicate rendering | 1 — 2 Corinthians 13:13 repeats 13:12 |
| threw | **0** |

Total display verses read: 31,087. There is no chapter the reader service
cannot versify.

The apparent absence of Song of Songs 1–8 in a raw `reference like 'Song of
Songs%'` query is a spelling, not a gap: the cache keys the book as
`Song Of Songs`, and the reader service resolves the display name. All eight
chapters read complete (measured in the same scan).

## The gap policy

Two surfaces, two contracts, and neither lies:

- **`getChapter`** returns `Array<{ verse: number; text: string }>` or `null`.
  It answers a chapter only when `missing` and `duplicates` are both empty.
  A bare verse list has no place to say "verse 68 is absent", and its callers
  print it as the chapter, so a short list would be the silent truncation the
  repo forbids. The existing `failed` note already says a chapter is not
  included.
- **`getChapterRead`** returns the record, so `study-context` serves the
  chapter and names the gap. `NamedLoad` gained `gaps: NamedGap[]`, filled only
  for a chapter included in full; the note changes only when a gap exists:
  - `The passage is the stored text of Romans 16.` instead of `full text`;
  - `The stored AIV text does not include Romans 16:26 and Romans 16:27, so
    those verses are not printed here.`
  - `2 Corinthians 13:13 holds the same stored rendering as verse 12, so it is
    not printed twice.` — a duplicate is not called a missing verse, because
    the text *is* stored, once, for a pair the source prints as one verse.

A cache that could not be read (`aivStatus` `read-failed` or `unconfigured`)
is not a gap: both methods return `null`, so "the text does not exist" is never
claimed when the store itself could not be read. A chapter whose source units
cannot be versified (`passageVerses` throws rather than shift a verse) is
logged and returned as `null`, not as an empty chapter.

A shortened chapter (the 3,500-character packet cap) keeps its existing
`was shortened to fit this reply` sentence and reports no gap: the note already
says the chapter is not whole.

### The thin chapter, demonstrated

`What does Romans 16 say?` before: `reference: null`, 0 characters.
After:

```
reference: "Romans 16"
note: "The passage is the stored text of Romans 16. The stored AIV text does
       not include Romans 16:26 and Romans 16:27, so those verses are not
       printed here."
labels: 24 verses (1–23, 25; 24 is an ESV omission, never stored or printed)
```

`What does Nehemiah 7 say?` prints 72 verses and names 7:68. `What does
2 Corinthians 13 say?` prints 13 verses and says 13:13 is the same rendering as
verse 12. `What does Matthew 17 say?` — which contains the ESV's omitted verse
21 — prints 26 verses and is called `the full text`, because the edition does
not print that number rather than the corpus failing to store it.

## Before / after

Measured with the same probe, one question per process, on `6f8bcdf` (before)
and on the changed tree (after).

| question | before | after |
| --- | --- | --- |
| `What does Genesis 1 say?` | `reference: null`, 0 chars, 0 words, 24 ms | `Genesis 1`, 4,797 chars, 31 verses, 32 words, 1,076 ms |
| `Walk me through Genesis 1` | `reference: null`, 0 chars, 0 words, 10 ms | `Genesis 1`, 4,797 chars, 31 verses, 32 words, 1,009 ms |
| `What happens in John 14?` | `reference: null`, 0 chars, 0 words, 10 ms | `John 14`, 3,900 chars, 31 verses, 32 words, 676 ms |
| `trace bara in Genesis 1` | `reference: null`, 0 chars, 0 words | `Genesis 1`, 4,797 chars, 31 verses, 32 words, 868 ms |
| `What does John 1:14 say about the Word becoming flesh?` | `John 1:14`, 142 chars, 19 words, text `2c5941cb…`, lex `6ed05bbc…` | identical in every field |

The verse question is unchanged to the hash, which is the regression guard for
the packet's other path.

The four packet hashes for Genesis 1 are identical for both phrasings
(`32e2dcc6…` text, `4d18d1fb…` cross-references), so the chapter text is one
passage regardless of how the reader asks for it.

### General mode's `read_passage` (the second reader-visible surface)

Same `getChapter` call at `lib/services/general-tools.ts:459`, so it moved
without an edit there:

| reference | before | after |
| --- | --- | --- |
| Genesis 1 (AIV) | `ERROR No text is available for Genesis 1 in AIV.` | 4,549 chars, evidence source `AIV` |
| John 14 (AIV) | same error, plus the `All translation providers failed` warn | 3,714 chars, evidence source `AIV` |
| Romans 16 (AIV) | same error | same error (named gap; `getChapter` refuses a short list) |
| 2 Corinthians 13 (AIV) | same error | same error (duplicate rendering) |
| John 1:14 (AIV) | 142 chars | 142 chars, unchanged |
| Genesis 1 (KJV) | 4,245 chars | 4,245 chars, unchanged |

The two chapters with a gap stay an honest miss in general mode. Ask serves
them and names what is absent; `read_passage`'s payload has no field for that
sentence, so it declines rather than print a chapter that is short.

## The edition question

The reader service is **AIV-only**: it selects
`cached_translations` at `translation_style = 'theological'`,
`generation_mode = 'auto'`, which is the AIV text and nothing else. It cannot
supply another edition for a chapter.

Every other edition therefore keeps its previous path, unchanged:
`getChapter` still answers from the public-domain helloao document (KJV, WEB,
ASV, BBE, DARBY, YLT, and NASB/CSB mapped to WEB) or returns `null` for ESV,
VUL and the licensed editions; `getChapterRead` wraps that result with empty
gap lists. Nothing is ever stitched: one chapter comes from exactly one source,
and `passage.version` / the packet's `passageVersion` is `AIV` only when every
verse came from the AIV cache. No mixed passage can be labelled `AIV`.

## The ten ranking guards

Each question was run in its own process, before (baseline worktree) and after,
for both `AIV` and `ESV`. All ten packets are byte-identical across the change
in both editions — reference list, lexicon slice, cross-reference list, note
and timings aside. The guards were unaffected because the change edits only the
chapter branch, and none of the ten names a whole chapter.

## Tests and gates

- New `tests/services/aiv-chapter-read.test.ts` (9 tests): the delegation
  itself (book resolution through the canon spelling, chapter parse, whole
  chapter served, gap refused by `getChapter` and named by `getChapterRead`,
  duplicate treated as a named gap not a missing verse, `read-failed` /
  `unconfigured` reported as a miss, an unversifiable chapter reported as a
  miss, out-of-canon and verse references never reaching the reader, non-AIV
  editions never reaching the AIV assembler).
- `tests/services/study-chat-prompts.test.ts` +3: the note's missing-verse,
  singular and duplicate wording, and that a gap stops the note calling the
  passage "full".
- `tests/services/study-packet-budget.test.ts` +1: the packet wiring — a
  chapter whose read reports missing verses is served, its note names them, and
  the passage does not print them.
- `tests/services/study-topic-passage.test.ts`, `study-packet-budget.test.ts`:
  their stubbed `BibleDataService` classes gained `getChapterRead`, because the
  packet now asks for the gap record. Their documents are whole, so no
  assertion changed.
- `npx tsc --noEmit` — clean.
- `npx vitest run tests/services/` — 1,315 tests, 83 files, all pass.
- `npx vitest run` — **4,880 tests in 328 files**, all pass (baseline
  4,867 / 327; +13 tests, +1 file).
- `npx vitest run tests/seo/` — 154 tests, unchanged and green. No URL source
  moved; the sitemap is untouched at 29,151.
- `npm run lint` — **57 errors / 247 warnings**, exactly the baseline; no
  problem in a touched file.

## Found, not fixed

- **Romans 16:26–27 were never generated.** The chapter now serves 24 of its
  26 display verses and says so. Regenerating those two rows is a corpus
  write, not a read-path change.
- **Nehemiah 7:68's stored row is not servable.** Its cached row is the
  Hebrew 7:68 that English prints at 7:69, so the serving check withholds it.
  The chapter serves 72 verses and names the gap; re-keying the row is a
  corpus decision.
- **2 Corinthians 13:13's stored row repeats 13:12's.** Both display verses
  read the one stored source verse, and the cache holds one rendering for the
  pair (the same fact the reader page explains). Ask names it; the reader page
  already did. Splitting the row is a corpus edit.
- **General mode still refuses a chapter with a gap.** `read_passage` prints a
  bare verse list and has no channel for "verses 26–27 are not stored", so it
  declines rather than print a short chapter. Giving the tool a note field
  would fix it; that is a tool-payload change outside this brief.
- **`getChapter`'s refusal is stricter than "every verse has text".** A
  chapter whose only defect is a duplicate rendering (2 Corinthians 13) is
  refused there even though the text exists, because the deduplicated list
  would silently skip verse 13. `getChapterRead` serves it with the duplicate
  named.

### Where the whole-or-null contract is still reachable (measured 2026-12-07)

A census of every `getChapter(` call site, so a future reader can tell whether
a false "text is unavailable" is bounded or systemic. Production has **two**,
and one of them is a delegation rather than a read:

| call site | what it does | gap-safe? |
| --- | --- | --- |
| `lib/services/bible-data-service.ts:1262` | `getChapterRead` delegating to `getChapter` **for a non-AIV edition only** | yes — non-AIV providers supply their own document, and `getChapterRead` fills `missing`/`duplicates` with `[]` |
| `lib/services/general-tools.ts` `readPassage` | the Ask surface's `read_passage` tool | was **no** — it fell through to `getVerse('Romans 16')` and told the model the chapter was unavailable; being fixed to read `getChapterRead` and name the absent verses in the model-facing payload |

Everything else that renders or reasons over a chapter takes a gap-aware path
already: the reader page calls `loadChapterPassage`/`loadChapterPassageUncached`
directly, and the Ask packet calls `getChapterRead` through `buildStudyPacket`.
So the contract is not a systemic trap — it has one reader-facing consumer, and
that consumer is the one being converted. The lesson to keep is the narrow one:
`getChapter` is the *strict* accessor for callers that can only accept a whole
chapter, and any new caller that wants to serve a chapter should reach for
`getChapterRead` first.
