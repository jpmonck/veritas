# A bare book name and a named event (2026-12-07)

Two defects, both measured on `35808fa`, both in the topic and note chain of
`lib/services/study-context.ts`:

- **A** — a question naming a book without a chapter is answered from the
  book's own name as an ordinary English word, so `Tell me about Acts` returns
  eight verses from other books and never reaches Acts.
- **B** — a question naming an event the corpus never prints returns no
  passage and shows the reader a false, model-addressed note.

Both fixes are curated:

- `lib/services/book-name-index.ts` (17 titles) for the bare book name.
- `lib/services/event-index.ts` (3 events) for the event name, in the shape of
  `lib/services/story-index.ts`.

The note chain gained one truthful arm for a question that names no reference.
The ten ranking guards were re-measured one question per process. Every value
below is a measurement, not an estimate; each question was run alone through
`scripts/pastoral-retrieval-probe.ts`, which prints the packet's reference,
note, passage hash, cross-reference count and hash, and lexicon hash.

## A. A bare book name

### What was measured before

`buildStudyPacket(q, 'AIV', '', { mode: 'study' })` on `35808fa`:

| question | passage | note |
| --- | --- | --- |
| `Tell me about Acts` | Numbers 15:30; 2 Chronicles 33:18; Exodus 21:14; Numbers 15:29; Psalms 71:16; 1 Chronicles 29:29; Acts 9:36; 1 Kings 11:41 | `These are the verses in Scripture that match for acts.` |
| `What does the Bible say about Acts?` | Numbers 15:29; Exodus 21:14; Deuteronomy 17:12; Deuteronomy 25:16; Ezekiel 23:29; Psalms 31:23; Revelation 15:4; 1 Chronicles 29:29 | `…that match for acts.` |
| `Tell me about Romans` | Acts 25:16; Acts 28:17; John 11:48; Acts 16:21; Romans 14:26; Acts 16:38 | `…that match for romans.` |
| `Tell me about Hebrews` | Exodus 5:3; 1 Samuel 13:19; Genesis 40:15; Exodus 7:16; 2 Corinthians 11:22; 1 Samuel 13:3; Acts 6:1; 1 Samuel 14:11 | `…that match for hebrews.` |
| `Tell me about Kings` | 2 Kings 3:21; Deuteronomy 3:21; Isaiah 14:18; Jeremiah 19:3; Judges 1:7; Ezra 4:19; 1 Chronicles 1:43; Joshua 10:17 | `…that match for kings.` |
| `Tell me about Numbers` | 1 Chronicles 11:11; Luke 11:29; Numbers 2:32; 2 Chronicles 15:9; Leviticus 26:22; 1 Chronicles 12:23; Numbers 4:40; 2 Chronicles 30:24 | `…that match for numbers.` |
| `Tell me about Job` | none | `Job is long; name a chapter and this question can be answered from that chapter.` |

`Job` was already correct and the reason is the defect: `job` is three letters,
`topicRetrievalTerms` drops it, the lexical plan found nothing, and the
existing wide-book arm (`book.chapters > 16`) produced the pointer. `Genesis`
was right for a second accidental reason — `genesis` prints in **0** stored
rows. The note was never the problem; the note's reach depended on whether the
book's name happened to be a word the corpus prints.

### Root cause

`loadTopicPassage` runs at

```ts
if (!passage && namedCount === 0 && !verseRef && options.mode !== 'language')
```

and anchors on the selected terms, so `acts`, `romans`, `kings` and `numbers`
are searched as nouns and verbs. It finds eight rows and sets `passage`, and
every honest note arm — including the wide-book arm — is gated on `!passage`.

### The curation

A list, not a rule, because a bare book name is not one kind of thing. Every
entry below was first checked to resolve through `mentionedBooks` (a
precondition: a title that detector cannot read is not a candidate), then
counted in the stored AIV corpus: rows in `cached_translations` with
`translation_style = 'theological'` and `generation_mode = 'auto'` that print
the standalone word. Re-measured 2026-12-07 over **31,236** rows / 4,100,204
characters; the count column is verses, which reproduces the counts these two
audits already quoted (`docs/audits/2026-12-07-book-name-topic.md`).

| title | chapters | standalone verses | why a bare mention can only sensibly mean the book |
| --- | ---: | ---: | --- |
| Acts | 28 | 72 | `acts` is a verb and a plural noun ("the stranger who acts") |
| Romans | 16 | 6 | the six rows are the adjective "Roman citizens" (Acts 25:16), not the letter's addressees |
| Hebrews | 13 | 20 | the plural noun for the Hebrew people |
| Numbers | 36 | 10 | an ordinary plural noun |
| Kings | 25 / 25 | 304 | an ordinary plural noun; the book reading is two books, so the note names both |
| Judges | 21 | 66 | an ordinary plural noun and a verb form |
| Proverbs | 31 | 7 | an ordinary plural noun |
| Psalms | 150 | 7 | an ordinary plural noun; the psalter is the only book reading |
| Lamentations | 5 | 2 | the plural noun for laments |
| Exodus | 40 | 2 | the noun for a departure; in this corpus it names the book |
| Revelation | 22 | 16 | the noun for a disclosure |
| Song of Songs | 8 | 67 (`song`) | the whole title only: a bare `Song` does not resolve and is an ordinary noun |
| Leviticus | 27 | 0 | prints in no stored row |
| Deuteronomy | 34 | 0 | prints in no stored row |
| Genesis | 50 | 0 | prints in no stored row (the accidental case, now stated) |
| Job | 42 | 53 | an ordinary noun; the entry is a no-op — the selector already drops it — kept so the behaviour is stated |
| Ecclesiastes | 12 | 0 | no other English sense, prints in no row, and its 12 chapters fell under the `> 16` predicate |

Deliberately **not** curated:

- **Personal names** — `John` (132 standalone verses), `Peter` (153), `Daniel`
  (72), `Esther` (45), `James` (38), `Mark` (31), `Timothy` (27), `Titus`
  (14), `Ruth` (13), `Luke` (4), `Matthew` (5), `Jude` (1). A reader who types
  `Tell me about John` may mean the man, and the current lexical packet is a
  defensible reading rather than a wrong one. `Tell me about John`, `Mark`,
  `Galatians` and `Jude` are pinned as unchanged in the tests and probes.
- **People-group titles** — `Galatians` (2), `Ephesians`, `Philippians`,
  `Colossians`, `Corinthians`, `Thessalonians`. "Tell me about the Galatians"
  is a real question about people. `Romans` is the one exception, because its
  six rows are the adjective, not the addressees.
- **Numbered books** — `2 John`, `1 Corinthians` are unambiguous for a
  different reason (the numeral), and `mentionedBooks` already resolves the
  number; a numeral in a compact spelling is not a bare name.
- **A bare `Song`** — it does not resolve to the book at all, so it is not a
  cue.

### The gate

`bareBookSubject` (in `study-context.ts`) reuses the shared
`curatedNameCoversQuestion`, the gate `storySubject` uses: every term the
selector kept must be a word of the title or a `STORY_FRAME_WORDS` term
(reading language: `story`, `account`, `mean`, `explain`, `read`, `summary`,
…). The title is matched on the reader's own wording, which is why
`Tell me about the book of Hebrews` works and why a three-letter `job` is still
found. The gate also refuses:

- a second curated title anywhere in the question (two subjects, not a
  narrower name);
- a word lookup (`LEXICAL_OBJECT`: `word`, `lexicon`, `hebrew`, `greek`,
  `strong's`, `gloss`, `definition`, `trace`, …);
- a named chapter after a single-book title — `Acts 2` stays the chapter read.
  `Kings` is exempt because no `Kings 3` address exists; its note asks for the
  book as well.

When the gate matches, `loadTopicPassage` and the named-book verse search are
skipped, and the note chain reaches its own arm **for every chapter count**, so
Romans (16), Hebrews (13), Lamentations (5), Song of Songs (8) and Ecclesiastes
(12) no longer fall through to the false AIV note. The arm fires in every mode,
because it generalises the wide-book arm, which never looked at the mode.

### After

| question | passage | note |
| --- | --- | --- |
| `Tell me about Acts` | none | `Acts is long; name a chapter and this question can be answered from that chapter.` |
| `What does the Bible say about Acts?` | none | same |
| `Tell me about Romans` | none | `Romans is a whole book; name a chapter and this question can be answered from that chapter.` |
| `Tell me about Hebrews` | none | `Hebrews is a whole book; …` |
| `Tell me about Kings` | none | `Kings is two books; name a book and a chapter and this question can be answered from that chapter.` |
| `Tell me about Numbers` | none | `Numbers is long; …` |
| `Tell me about Job` | none | byte-identical to before |

The `> 16` wording is unchanged, so the packets and audits that already quoted
`Job is long; …` and the Genesis sentence stay comparable. The shorter books
get `is a whole book; …`, which is the same instruction in the reader's terms.
No note claims text is missing and none addresses the model; all three are
printed to the reader by design, because for this question the pointer **is**
the answer.

Measured after, in the same one-question-per-process shape: Ecclesiastes,
Lamentations, Song of Songs, Genesis, Psalms, Revelation, Leviticus,
Deuteronomy, Judges, Proverbs, Exodus and `the book of Hebrews` all return no
passage and their pointer, with `lexicon` empty and every hash the empty-set
hash on `e3b0c44298fc1c14`.

Controls, byte-identical on reference, note and all three hashes:
`Tell me about the acts of kindness` (still the kindness packet),
`Tell me about Acts and grace` (still the grace packet),
`Tell me about John` (still the John packet),
`Tell me about Acts 2` and `What does the Bible say about Acts 2?` (still the
whole chapter, 6,007 characters), `Tell me about Acts` in language mode (the
same pointer the wide-book arm produced), and `What does the word Romans mean?`
(see "Found, not fixed").

## B. A named event

### What was measured before

`crucifixion`, `transfiguration` and `nativity` print in **0** stored AIV
rows: the text narrates what happened and never uses the noun (`crucified`
prints in 37 rows). The lexical plan therefore found nothing, and the chain
fell to

```ts
note = 'The AIV text is not available for this reference. The word entries are still available; say the AIV text is unavailable.'
```

Three claims in one sentence, all wrong: no reference was named, Luke 23 reads
whole, and the second clause addresses the model. `components/study-chat.tsx`
prints it because it only suppresses notes beginning `These are the verses in `.

| question | passage | note |
| --- | --- | --- |
| `What does the Bible say about the crucifixion?` | none | the sentence above |
| `Tell me about the transfiguration` | none | the sentence above |
| `What does the Bible say about the nativity?` | none | the sentence above |

### The note split

The `!passage && version === 'AIV'` arm is now split on whether a reference was
named:

- **A reference was named** (`verseRef` or `namedCount > 0`): keep the
  existing sentence. The case still exists — a reference the canon does not
  hold, e.g. `Bel and the Dragon 1:1`, parses as a verse, resolves to no book,
  and has no text. It is pinned by a test.
- **A book was named but not a chapter**: the existing `bookAbsentNote` arm.
- **Nothing was named**: `No passage text is available for this question.`
  (or `No passage text or word entry is available for this question.` when the
  slice is empty). Reader-voice, true, and it never claims a reference.

### The curated map

`lib/services/event-index.ts` mirrors `story-index.ts`: one entry per event,
a whole-name cue matched against the question as written, an `evidence` line
checked against the stored text, and the same `curatedNameCoversQuestion` gate
as the book and story arms. The three entries are served through the story
arm's `curatedRangePassage`, which was lifted out of `storyTopicPassage` so the
two arms share one reader: one chapter, one continuous range, served whole or
not at all, with the edition re-read for a non-AIV request.

**A multi-account event needs one telling, chosen deliberately.** The rule is
stated once and applied twice: *the shortest complete account that carries the
event's own scene*, stated in the note so the reader is never left to guess why
the words differ from the account they had in mind.

| event | chosen | range | verses | AIV chars | verdict |
| --- | --- | --- | ---: | ---: | --- |
| crucifixion | Luke | 23:33-49 | 17 | 1,878 | **chosen** — shortest complete account |
| crucifixion | Matthew | 27:33-56 | 24 | 2,652 | complete, longer |
| crucifixion | John | 19:17-37 | 21 | 2,783 | complete, longer |
| crucifixion | Mark | 15:22-41 | 20 | 2,037 | refused: 15:28 has no stored AIV text |
| transfiguration | Matthew | 17:1-9 | 9 | 1,038 | **chosen** — one character shorter than Mark |
| transfiguration | Mark | 9:2-10 | 9 | 1,042 | complete, longer |
| transfiguration | Luke | 9:28-36 | 9 | 1,148 | complete, longer |
| nativity | Luke | 2:1-20 | 20 | 2,209 | **chosen** — the birth scene itself |
| nativity | Matthew | 1:18-25 | 8 | 1,100 | not the scene the reader names: Joseph's dream |

Length is the wrong test for the nativity and the table records why. Mark is
refused on corpus grounds: 15:28 has no stored text, so a whole-range read
refuses it and a shortened range would be a false reading.

**No `TOPIC_FOLDS` entry was added.** `crucifixion → crucified` is a genuine
lexical fold, but the curated map already answers the question, and the brief's
"prefer one mechanism" is the right rule: a fold would return eight verses that
print `crucified` (the `Why was Jesus crucified?` packet) instead of Luke's
account. Adding both would make the fold dead for this question and live for
`crucified` alone, which is not a name.

Measured after:

| question | passage | note |
| --- | --- | --- |
| `What does the Bible say about the crucifixion?` | Luke 23:33-49, 2,065 packet chars, sha `f896813ff7039313` | `The passage is Luke's account of the crucifixion in Luke 23:33-49.` |
| `Tell me about the transfiguration` | Matthew 17:1-9, 1,155 chars, sha `d193280d745c6273` | `The passage is Matthew's account of the transfiguration in Matthew 17:1-9.` |
| `What does the Bible say about the nativity?` | Luke 2:1-20, 2,400 chars, sha `1366da35441af7f7` | `The passage is Luke's account of the nativity in Luke 2:1-20.` |

The three hashes are stable across repeated runs (the crucifixion packet was run
three times: 2,065 chars, `f896813ff7039313` each time). `What is the nativity
story?` and `Explain the transfiguration` also reach their ranges, because
`story` and `explain` are frame words. `What does the Bible say about the
transfiguration and prayer?` and `Tell me about the crucifixion of Jesus` keep
the lexical packet (`prayer`, `jesus` are outside subjects), which is the gate
working as designed.

## Controls and the ranking guards

The ten ranking guards were run one question per process at both editions, in a
`35808fa` worktree and in this tree. Because my change adds arms that fire only
on a curated name, the guards are untouched by construction; the measurement
confirms it.

| # | question | AIV after | verdict |
| ---: | --- | --- | --- |
| 1 | `Why does God allow suffering in the world?` | James 5:10; Hebrews 2:9; Philippians 3:10; Job 2:13; 1 Peter 4:13; 2 Corinthians 1:5; 2 Peter 2:13; 2 Timothy 3:11, sha `35e25d5acdf568b0` | **identical** |
| 2 | `I feel anxious all the time` | 1 Corinthians 7:34; Jeremiah 38:19; 1 Samuel 10:2; Joshua 22:24; Isaiah 35:4; Matthew 6:31; Philippians 4:6; 2 Kings 4:13, sha `c37ad3086ae95042` | **identical** |
| 3 | `Tell me about Jesus` | John 18:37; 2 Corinthians 1:19; Mark 10:21; 1 Thessalonians 4:14; 1 John 5:1; Acts 10:48; Matthew 16:24; Luke 7:22, sha `457561d6d217321b` | **identical** |
| 4 | `How can I find rest?` | Matthew 11:29; Ruth 1:9; Job 3:17; Proverbs 21:16; Jeremiah 6:16; Psalms 55:6; Jeremiah 31:2, sha `f6fc35524de00eb7` | **identical** |
| 5 | `the Holy Spirit` | Luke 1:35; Acts 13:2; Luke 2:26; Matthew 1:20; John 14:26; Acts 9:17; 1 Corinthians 6:19; Mark 12:36, sha `5fb8c6756c7f3f20` | **identical** |
| 6 | `burnt offering` | 1 Chronicles 16:40; Judges 13:23; Exodus 32:6; 1 Samuel 13:9; Genesis 22:3; 1 Kings 18:38; 2 Chronicles 29:27; Judges 21:4, sha `c7d0584f181bbe01` | **identical** |
| 7 | `What does dianoia mean?` | no passage, sha `e3b0c44298fc1c14`, lexicon `a93e8751c82bfb6f` | reference and hashes identical; **note moved** |
| 8 | `What does reshit mean?` | no passage, sha `e3b0c44298fc1c14`, lexicon `5de384529ec9a439` | reference and hashes identical; **note moved** |
| 9 | `What does hesed mean?` | no passage, sha `e3b0c44298fc1c14`, lexicon `562faf08395ee091` | reference and hashes identical; **note moved** |
| 10 | `What does John 1:14 say about the Word becoming flesh?` | John 1:14, sha `f9b5787826f402fa` | **identical** |

The three moved notes are the intended half of Defect B, not an accident:
`dianoia`, `reshit` and `hesed` name no reference, and in AIV they carried the
false sentence this pass exists to remove. Their note changes from

```
The AIV text is not available for this reference. The word entries are still available; say the AIV text is unavailable.
```

to

```
No passage text is available for this question.
```

References, passage hash, cross-reference count and hash, and lexicon hash are
unchanged for all three. In ESV mode the note was already absent (`null`) and
is still absent, so the movement is AIV-only.

The ESV column is not usable as a byte comparison today: the provider answered
`ESV API returned 429` during both runs, so the edition re-read fell back to
AIV/WEB on some questions and not others (guards 1, 5, 6 and 10 differ in
passage hash and edition label between the two runs). That is provider noise,
not this change; every guard's **reference** is identical at both editions, and
the AIV column is exact. Re-run the ESV comparison on a day the provider is not
rate-limiting before quoting ESV hashes.

Every negative control run on both trees is byte-identical on reference, note
and all three hashes: `the acts of kindness`, `Acts and grace`, `John`, `the
crucifixion and the resurrection`, `flood`, `the Holy Spirit`, `Job` and `the
book of Judges 2` (a chapter, not a bare title). `tests/services/study-story-index.test.ts`
(18 tests) and `tests/services/study-topic-passage.test.ts` (45 tests) pass
unchanged.

## Verification scripts

- `scripts/verify-event-index.ts` — re-reads all three ranges through
  `BibleDataService.getChapterRead` and fails on a missing, duplicated or blank
  verse, a range over the 3,500-character cap, a missing evidence line, an
  overlap, or two entries on one reference. Measured: 3 entries, 17 / 9 / 20
  verses, 1,878 / 1,038 / 2,209 characters, all clean.
- `scripts/verify-book-name-index.ts` — checks every title against the canon,
  the chapter count against the longest listed book, the title against the
  by-name rule `mentionedBooks` uses, that the cue matches the title, that the
  sentence is reader-voice, and that no two entries match each other's title.
  Measured: 17 entries, all clean.

## Gates

- `npx tsc --noEmit`: clean.
- `npx vitest run`: **4,932 tests in 332 files**, all passing. Baseline on
  `35808fa` is 4,907 in 330 files; the delta is exactly the 25 new tests in the
  two new files. No existing test was weakened or deleted;
  `tests/services/study-topic-passage.test.ts` keeps its 45 tests.
- `npm run lint`: **57 errors / 242 warnings**. A clean `35808fa` worktree
  measures exactly the same 299 problems (57/242): the 247 in the brief was a
  tree that still had the gitignored `scripts/tmp/` scratch directory, whose
  files ESLint lints. An unused type import was caught and removed; no touched
  file reports.
- `npx vitest run tests/seo/`: **154 passed** (baseline 154). The sitemap was
  not re-rendered: no URL source moved, so the 29,151 `<loc>` measured on
  2026-12-06 stands.

The new test files:

- `tests/services/study-book-name-index.test.ts` (14 tests) — the cohort names
  canonical books with real chapter counts, the personal and people-group
  titles stay out, the title inside a sentence is found while a bare `Song` is
  not, the three sentence shapes are pinned byte-for-byte, the reported
  questions reach the pointer, `Job` stays byte-identical, and a second
  subject, a lookup, a named chapter and language mode keep their packets.
- `tests/services/study-event-index.test.ts` (11 tests) — the three events
  match, each range is read and named, an ESV reader is re-read and says so, a
  second event or an outside subject keeps the lexical packet, the true note is
  emitted when no reference was named, and the AIV sentence is kept for a
  reference the edition cannot serve.

## Found, not fixed

- **`What does the word Romans mean?`** names a word to look up, so the book
  gate correctly refuses it and the question takes the lexicon path. Its note
  used to be the false AIV sentence; after the split it is
  `Romans text is not included in this reply, and no word entry is available
  for this question.` — true as far as it goes, but it is the book-absent arm
  doing duty for a lexicon miss. The real answer would be the entry for
  `Ῥωμαῖος` (G4514), which the English spelling does not reach. Not fixed: it is
  a lexical-match question, not a book-name question.
- **`the book of Galatians`** and `the Galatians` keep the lexical packet (2
  stored rows print `Galatians`), which is before-identical. Curating the
  people-group titles is a judgement call recorded above, not an oversight.
- **`Tell me about the crucifixion of Jesus`** keeps the lexical packet,
  because `jesus` is an outside subject. Making the event gate accept an
  "of Jesus"/"of Christ" complement was refused: the same tolerance would let
  `the crucifixion and Jesus' teaching` through, and the person packet is a
  defensible reading rather than a false one.
- **Mark 15:22-41** is refused for the crucifixion because 15:28 has no stored
  AIV text. That is a corpus gap of the same family as Romans 16:26-27 and
  2 Corinthians 13:13, recorded in `docs/OPEN_TASKS.md`; regenerating it is not
  part of this pass.
- **A bare `Song`** does not resolve to the book (`mentionedBooks` reads it as
  no book), so `Tell me about Song` keeps the lexical packet. Curating it would
  make an ordinary noun into a title, which is the opposite of the rule.
- **ESV hashes could not be compared byte-for-byte** because the provider
  rate-limited both runs (see the guard section). The references were compared
  at both editions and are identical.

## Files

- `lib/services/book-name-index.ts` (new) — the curated book titles, the
  sentence, the cue matcher.
- `lib/services/event-index.ts` (new) — the curated events, the telling each
  chooses, the note.
- `lib/services/study-context.ts` — `curatedNameCoversQuestion` shared by the
  story, event and book arms; `bareBookSubject` and `eventSubject`; the
  `curatedRangePassage` extraction; the note split.
- `scripts/verify-book-name-index.ts`, `scripts/verify-event-index.ts` (new).
- `tests/services/study-book-name-index.test.ts`,
  `tests/services/study-event-index.test.ts` (new).
- `docs/OPEN_TASKS.md` — the two open rows closed.
