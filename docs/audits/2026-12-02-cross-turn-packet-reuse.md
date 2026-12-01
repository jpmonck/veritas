# Cross-turn packet reuse: measured, not built

Measured 2026-12-02 on a dev server at `http://localhost:3000` against the live
project `quxkresmbyfgfzaemadj`, baseline `15e772f` (packet code unchanged by
Stage 1 and changed only in ranking by Stage 2, neither of which touches a
read). Two-turn live probe plus in-process timing of each half of
`buildStudyPacket`.

The question was `docs/OPEN_TASKS.md` Engineering item 1: the chapter document is
memoised, so a repeated chapter turn makes no upstream request, but the lexicon
and cross-reference halves are re-read every turn. Is a conversation-scoped
cache worth building?

**Answer: no. The re-read is about 240–320 ms on a turn of about 7 s (3–4 %),
the same-chapter hit rate is low on real follow-ups, and the invalidation rule
cannot be stated precisely without new corpus plumbing. Nothing was built.**

## 1. What one turn costs

`scripts/tmp/stage3/measure-turns.ts`, one process so the module-level caches are
warm exactly as they are between two requests to a dev server.

| read | first | repeat | cached? |
| --- | ---: | ---: | --- |
| `getChapter('John 3','WEB')` (helloao document) | 848 ms | **0 ms** | yes, 5 min / 200 entries |
| `getVerse('John 3','ESV')` (no helloao document) | 900 ms | 239 ms | no, only HTTP keep-alive |
| `getChapterLexicon('John', 3)` | 214 ms | **176 ms** | **no** |
| `cross_references` for `John 3` (200 of 667 rows) | 84 ms | **67 ms** | **no** |
| `readStoredVerses('prayer', 1000)` (121 hits) | 163 ms | **160 ms** | **no** |
| whole packet, `What does John 3 mean?`, ESV | 444 ms | 452 ms | — |
| whole packet, `What does John 3 mean?`, WEB | 175 ms | 128 ms | — |
| whole packet, `How should I pray?`, AIV | 813 ms | 651 ms | — |

A topic packet reads three chapter lexicons (in parallel, `1 Timothy 2`
155/91 ms, `Ephesians 6` 101/99 ms, `Philippians 4` 99/93 ms) and one
cross-reference query per chapter (68 ms for all three in parallel), plus the
stored-verse search. That is **≈ 320 ms of re-read per repeat topic turn**; a
chapter turn is **≈ 243 ms** (lexicon + cross-references) because the chapter
text itself is either memoised (WEB, 0 ms) or an upstream read the packet cannot
memoise (ESV, 239 ms).

The whole packet is therefore 128–452 ms of a turn whose end-to-end time is
**7,137–9,564 ms** (`scripts/tmp/stage3/turn-probe.mjs`, two turns of one
conversation, `study`, ESV: `What does John 3 mean?` 9,564 ms including the
conversation row insert, then `What does John 3:16 mean?` 7,137 ms). The model
call dominates; a perfect cache removes at most 3–4 % of the wait.

## 2. Why the hit rate would be low

The second turn of a real conversation usually narrows: `What does John 3
mean?` → `What does John 3:16 mean?` takes the single-verse path, which reads
the verse and its original-language rows, not the chapter lexicon or the
chapter cross-references. Repeating the same chapter question is what a cache
serves, and that is not what readers send. The second turn in the probe above is
a verse question: its packet is 1 verse, 6 cross-references and 23 lexicon rows
against the first turn's chapter of 6 and 32.

The one place the cache would hit often is a multi-turn study of a single
chapter ("what about verse 3", "and verse 5"), where each turn re-reads the same
chapter lexicon and cross-references. That is the case that would justify it —
but it is also the case where 240 ms of 7,000 is least perceptible.

## 3. Why the invalidation rule cannot be stated precisely

For the cross-reference half it is nearly statable: the rows are public, keyed
by `(book, chapter)`, and change only when a corpus import rewrites
`cross_references` or a `verified` flag flips. Nothing in the schema carries a
watermark for either, so the only honest rule would be a TTL, and a TTL is a
correctness compromise: a freshly verified cross-reference would not appear for
the TTL's length.

The lexicon half is worse:

- `getChapterLexicon(book, chapter, viewer?)` merges the viewer's personal
  lexicon (`loadPersonalLexiconEntries`) into the rows, and
  `bible-data-service.ts` already carries an explicit note that one user's
  glosses must never be served from an instance cache to another request. The
  packet calls it without a viewer, so the packet's own read is
  viewer-independent — but a cache placed inside `getChapterLexicon` would be
  wrong for every other caller unless keyed by viewer, and a cache keyed by
  viewer is a per-user cache with all the invalidation that implies.
- The rows also depend on `greek_occurrences.text_base` existing (the code
  carries a `greekTextBaseColumnMissing` flag), on the Hebrew morpheme batch
  (`fetchMorphemesForOccurrences`), and on the Aramaic union view. A corpus
  import changes all three without touching a timestamp the packet can read.
- `hebrew_occurrence_morphemes` holds 125,932 rows and is rebuilt by imports;
  a cached chapter would answer the previous morpheme split until the TTL.

So a cache would need either (a) a corpus-version stamp written by every import
and read by every cache, which does not exist, or (b) a short TTL plus accepting
that a regrade or an editorial fix is invisible for its length. Neither is a
rule this change can state precisely for the 3 % it buys.

## 4. What was left alone

- The chapter-document memo stays as it is (5 minutes, 200 entries, failures
  never cached) — it is the one measured cross-turn win, 848 ms → 0 ms.
- `BibleDataService`'s instance cache is not shared across turns because
  `buildStudyPacket` constructs a new service per turn. That is deliberate:
  hoisting the service to a module singleton would cache verses and
  cross-references across users without a visible invalidation rule, which is
  the same defect in a different place.
- Nothing was added to `docs/OPEN_TASKS.md`.

## 5. If it is ever revisited

The measurement to beat is 240 ms per repeat same-chapter turn (3.4 % of 7.1 s).
A build should start with a hit-rate count, not a cache: log how often turn
*n+1* of a conversation resolves to the same `(book, chapter)` as turn *n*'s
packet. If that is under roughly one in three, no cache pays for its
invalidation surface. The numbers above, and the two probe scripts
(`scripts/tmp/stage3/`), are what a later pass should re-measure against.

## Files

- `docs/audits/2026-12-02-cross-turn-packet-reuse.md` (this file) — the only
  tracked change; no application code, no test changed.
- `scripts/tmp/stage3/measure-turns.ts` and `scripts/tmp/stage3/turn-probe.mjs`
  — untracked measurement helpers under the existing scratch convention.
