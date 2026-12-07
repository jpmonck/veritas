# `read_passage` called a chapter unavailable when almost all of it was stored

Measured 2026-12-07 at `b83262f`, AIV, one tool call per process. The baseline
probe ran in a `git worktree` of `HEAD` (the working tree's
`lib/services/study-context.ts` was being edited concurrently) with the probe
file copied in; the corpus is the live project `quxkresmbyfgfzaemadj`.

## 1. The defect

`readPassage` (`lib/services/general-tools.ts`) asked `getChapter` for a chapter
reference. That method deliberately answers **whole-or-null**: a bare verse list
has nowhere to say "verse 26 is absent", so it returns `null` when the stored AIV
text has a missing or repeated verse. The tool then fell through to
`getVerse('Romans 16')`, which has no verse number to read and returns nothing,
and the model was handed:

```
No text is available for Romans 16 in AIV. Try another edition, or search for the passage by topic.
```

for a chapter that is 24/26ths present. Measured before the fix, one process per
reference:

| reference | payload |
| --- | --- |
| `Romans 16` | `No text is available for Romans 16 in AIV. …` (error, no evidence) |
| `2 Corinthians 13` | `No text is available for 2 Corinthians 13 in AIV. …` (error, no evidence) |
| `Nehemiah 7` | `No text is available for Nehemiah 7 in AIV. …` (error, no evidence) |

The `getVerse` fall-through also logged `All translation providers failed for
Romans 16; no verse text available`, which is true of a provider and false of the
corpus.

## 2. The fix

The chapter branch now reads `BibleDataService.getChapterRead`, which returns
`{ verses, missing, duplicates }` (for a non-AIV edition it wraps `getChapter`
and returns empty gap arrays, so that path is unchanged). When it returns verses
the tool serves them through the **same** join, the same
`clip(..., READ_CHAPTER_TEXT_CAP)` and the same evidence shape
(`{ kind: 'passage', reference, source: version, text, chapters: [reference] }`),
and adds a model-facing `note` when the gap arrays are non-empty:

- missing — `Verse 68 is not in the stored text, so the chapter is printed without it.` / `Verses 26 and 27 are not in the stored text, so the chapter is printed without them.`
- duplicate — `Verse 13 repeats verse 12 in the stored text.`

The note is a tool payload, which is model-facing and never rendered; no reader
note was added and `components/study-chat.tsx` was not touched. A `null` read or
an empty verse list still falls through to the existing error, unchanged and
still true for a chapter that genuinely has nothing. The verse-reference branch
still skips the chapter read entirely, and `getChapter`, `getChapterRead`,
`chapter-passage.ts` and `study-context.ts` were not modified.

## 3. Measured after

Same probe, one process per reference:

| reference | chars | note |
| --- | ---: | --- |
| `Romans 16` | 2,596 | `Verses 26 and 27 are not in the stored text, so the chapter is printed without them.` |
| `2 Corinthians 13` | 1,811 | `Verse 13 repeats verse 12 in the stored text.` |
| `Nehemiah 7` | 6,973 | `Verse 68 is not in the stored text, so the chapter is printed without it.` |

Each carries `evidence: [{ kind: 'passage', reference, source: 'AIV', text,
chapters: [reference] }]` with the same character count as `payload.text`, and no
`error`. The gap arrays behind them, read directly from `getChapterRead`:

```
Romans 16        { verses: 24, first: 1, last: 25, missing: [26, 27], duplicates: [] }
2 Corinthians 13 { verses: 13, first: 1, last: 14, missing: [], duplicates: [{ verse: 13, sameAs: 12 }] }
Nehemiah 7       { verses: 72, first: 1, last: 73, missing: [68], duplicates: [] }
```

Controls are byte-identical to the `HEAD` worktree, compared as the sha256 of
`{ payload, evidence }`:

| reference | sha256 before | sha256 after |
| --- | --- | --- |
| `Genesis 1` (AIV) | `b595b4a477e5…` | `b595b4a477e5…` |
| `John 1:14` (AIV) | `89f9b394e6e1…` | `89f9b394e6e1…` |
| `Genesis 51` | `8386f062d895…` | `8386f062d895…` |
| `Jude 2` | `e36b5322f253…` | `e36b5322f253…` |

`Genesis 1` is the 4,549-character whole chapter with no `note` property;
`John 1:14` is the verse path (142 characters, `verses: ['John 1:14']`);
`Genesis 51` and `Jude 2` are the canon guard's
`"Genesis 51" is not a book, chapter and verse in the Bible.` error, which is the
honest answer for a chapter that does not exist and is unchanged.

## 4. Nehemiah 7:68 is withheld, not a duplicate

The brief described Nehemiah 7 as repeating 7:69's text at 7:68. The single
assembler reports it differently, and the tool reports what the assembler
reports: `getChapterRead('Nehemiah 7', 'AIV')` returns `missing: [68]` and
`duplicates: []`, because the stored `Nehemiah 7:68` row carries
`metadata.unservable` (its text is the tail of 7:69's, so the row is withheld
rather than printed as a repeat). The note therefore says verse 68 is not in the
stored text, which is what the reader page prints too. Only 2 Corinthians 13
takes the duplicate wording. This is a true report of the corpus as it stands;
the three underlying rows are recorded for regeneration in `docs/OPEN_TASKS.md`.

## 5. Deliberately not changed

- The three corpus defects: Romans 16:26-27 have no stored row, 2 Corinthians
  13:13 repeats 13:12, and Nehemiah 7:68 is `unservable`. Regenerating them
  spends model money on a shared corpus and needs an admin session.
- `BibleDataService.getChapter` / `getChapterRead`, `chapter-passage.ts`,
  `study-context.ts`, and the reader-facing note path in
  `components/study-chat.tsx`. The reader already names these gaps.
- `READ_CHAPTER_TEXT_CAP` (10,000), `READ_VERSE_TEXT_CAP` (3,500) and `clip`.
  A gap note is emitted independently of clipping; a chapter shortened by the
  cap keeps its existing behaviour.
- The `getVerse` fall-through: an edition that serves a whole chapter only
  through `getVerse` still gets it, byte-identically.

## 6. Gates

- `npx tsc --noEmit`: clean, 0 errors.
- `npx vitest run tests/services/`: **1,333 passed in 84 files** before this change;
  **1,342 in 85 files** immediately after the 9 new tests. A later run measured
  1,343 because the concurrent worker had added one more test to the untracked
  `tests/services/study-story-index.test.ts`, which is not part of this change.
- `npx vitest run` (full): **4,906 tests in 330 files** on a clean worktree of
  `61db94f` — 4,899 passed and 7 skipped, the skips being
  `tests/bible/textus-receptus.test.ts`, which skips when the gitignored
  `data/stepbible/` corpus is absent. The main checkout holds that corpus, so
  the same tree passes all 4,906 there.
- `npm run lint`: **57 errors / 247 warnings**, the same as the baseline; `npx
  eslint lib/services/general-tools.ts tests/services/general-tools-gaps.test.ts`
  reports **0 problems**.
- `tests/services/general-tools-gaps.test.ts` (9 tests) pins: missing verses
  serve text and name them (plural and singular), a duplicate serves text and
  names the repeat, a chapter with no gaps has no `note`, a non-AIV chapter is
  unchanged, a chapter served only through `getVerse` is unchanged, a genuinely
  absent chapter still errors, an empty verse list is a miss, and the verse
  branch never calls `getChapterRead`.
