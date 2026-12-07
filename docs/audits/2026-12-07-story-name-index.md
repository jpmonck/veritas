# The story-name index (2026-12-07)

## The defect

Topic retrieval is lexical: `loadTopicPassage` searches the words a question
prints. That is right for a question that names what Scripture names
(`shepherd`, `anxiety`, `the Holy Spirit`) and wrong for a question that names
a well-known story the stored AIV text never prints as a word.

Measured on `ed71c7b` and unchanged at `f689fe4`:

    Help me prepare a short sermon on the prodigal son.

planned `["prodigal"]` and packed **no passage at all**. The reasons are all
mechanical and all measured:

- `prodigal` prints in **0** of the ~31,236 stored AIV rows in
  `cached_translations`. Luke 15 opens "Then He said, 'A certain man had two
  sons.'" and the adjective is never used.
- `son` is three characters, so the selector drops it before the query is
  built.
- `sermon` is request furniture (`requestFurnitureMask`), and `help`/`prepare`
  are request verbs, so both are removed by the 2026-12-07 furniture pass.

The reply is honest — the repo's documented "no passage rather than a bad
one" — but a reader asking about a famous story gets no verses. The same
happens for `the good Samaritan`, `the rich fool` and `the lost sheep`, where
the lexical path does return something but not the story: a question about
"the good Samaritan" returns an eight-verse sweep of every Samaritan mention
(`John 4:39`, `Acts 8:25`, `Luke 10:33`, …), and "the lost sheep" returns
`Matthew 15:24`, `Jeremiah 50:6`, `Psalms 119:176` and `Matthew 10:6` — four
verses that print the words, not the parable in Luke 15:3-7.

## Why a curated index, and why this seam

No synonym list can reach Luke 15 from "prodigal", because the corpus has no
row to reach. What is missing is the reader's name for a story, and that is
curatorial knowledge, not lexical knowledge. The precedent is
`lib/services/pastoral-index.ts`: a small hand-curated map of reader-language
to references, every entry read back from the corpus, with a gate so it only
fires where it is meant to.

The seam is `loadTopicPassage`, after the pastoral arm and after the lexical
plan has either produced no candidate, no anchor hit, no merged hit, or a
hit only on the story name's own words. The story arm is not a synonym: it
returns the story's contiguous range, read through the chapter path the named
chapter packet already uses.

This is deliberately not an LLM classifier. A model call would be slower,
non-deterministic, and would have to be verified against the same corpus
anyway; the map is a list a reader can audit, and `scripts/verify-story-index.ts`
can fail the build when the corpus no longer serves a range.

### Precedence order (the whole order, not just the new arm)

`buildStudyPacket` decides the passage; `loadTopicPassage` is reached only for
a question with no coordinates. The effective order is:

1. **A named verse** (`extractVerseFromQuery`, `specificVerse`) is read first
   and is never replaced. `What does Luke 15:11 say about the prodigal son?`
   answers Luke 15:11.
2. **`language` mode** is excluded from the topic path entirely; its answer is
   the word entry, and a story range would dilute it.
3. **A named chapter** (`mentionedChapters`, `namedCount > 0`) suppresses the
   topic path. `Tell me about Luke 15 and the prodigal son` reads Luke 15.
4. **The pastoral cue arm** runs inside `loadTopicPassage` before the lexical
   plan. If the reader names their own distress and no lexical cue is present,
   the curated pastoral verses are the passage. `I feel hopeless when I read
   about the prodigal son` answers the despair verses, not Luke 15.
5. **The lexical plan** is read. A hit on a word **outside** the story name
   always wins: `the good Samaritan and anxiety` keeps the `samaritan` packet
   because `anxiety` is an outside subject, and `What does the Bible say about
   the shepherd?` still plans `shepherd`.
6. **The story arm** is tried at four points, all of them after the gate below
   proves the story name is the entire subject:
   - the plan has no phrase and no fallbacks;
   - the anchor read returns no hit (`anchor < 0`);
   - the merged candidate set is empty;
   - the merged set is non-empty but every selected term is the name itself or
     story language (this is the `lost sheep` case: the words print, but the
     passage they build is not the parable).
7. **The classifier and semantic arms**, then the normative ranking and
   diversification, run unchanged for every question the story gate rejects.

The last point is the one that needs stating plainly. The story arm sits before
the classifier and semantic arms for a question it accepts, because those arms
exist to **guess a subject when the lexical plan has none**; here the reader
has stated the subject. It cannot pre-empt them for any other question: the
gate returns `null` unless `matchStoryEntry` matched and every selected term is
the name or a story-frame word. All ten ranking guards, the four near-miss
negatives, and every non-story question keep the exact path they had. Section
"The guard comparison" measures that.

It also does not override the pastoral arm: the pastoral arm is tried first and
returns before the story subject is even computed. A question that carries both
a story name and a first-person distress is a pastoral question.

## The map

Every entry is a range **inside one chapter**, so it can be read as one
continuous passage with no cross-chapter stitching. `scripts/verify-story-index.ts`
reads every range through `BibleDataService.getChapterRead(..., 'AIV')` — the
reader page's own assembler — and fails on a missing verse, a duplicate, a
blank verse, an absent evidence line, or a range over the 3,500-character verse
cap.

| id | reader name | range | verses | AIV chars | corpus evidence (a line the stored text prints) |
| --- | --- | --- | ---: | ---: | --- |
| `prodigal-son` | the parable of the prodigal son (also `lost son`) | Luke 15:11-32 | 22 | 2,750 | "A certain man had two sons" (15:11) |
| `good-samaritan` | the parable of the good Samaritan | Luke 10:25-37 | 13 | 1,584 | "A certain man was going down from Jerusalem to Jericho" (10:30) |
| `rich-fool` | the parable of the rich fool | Luke 12:13-21 | 9 | 1,015 | "The land of a certain rich man produced abundantly" (12:16) |
| `lost-sheep` | the parable of the lost sheep | Luke 15:3-7 | 5 | 576 | "having a hundred sheep and having lost one of them" (15:4) |
| `lost-coin` | the parable of the lost coin | Luke 15:8-10 | 3 | 409 | "who has ten drachma coins" (15:8) |
| `unforgiving-servant` | the parable of the unforgiving (unmerciful) servant | Matthew 18:21-35 | 15 | 1,809 | "ten thousand talents" (18:24) |
| `laborers-in-the-vineyard` | the parable of the laborers/workers in the vineyard | Matthew 20:1-16 | 16 | 1,705 | "a landowner who went out early in the morning to hire workers for his vineyard" (20:1) |
| `ten-virgins` | the parable of the ten (wise and foolish) virgins | Matthew 25:1-13 | 13 | 1,133 | "ten virgins who, having taken their lamps" (25:1) |
| `rich-man-and-lazarus` | the account of the rich man and Lazarus | Luke 16:19-31 | 13 | 1,563 | "a certain beggar named Lazarus" (16:20) |
| `pharisee-and-tax-collector` | the parable of the Pharisee and the tax collector | Luke 18:9-14 | 6 | 763 | "one a Pharisee and the other a tax collector" (18:10) |
| `persistent-widow` | the parable of the persistent/importunate widow | Luke 18:1-8 | 8 | 881 | "there was a widow in that city" (18:3) |
| `wheat-and-tares` | the parable of the wheat and the tares/weeds | Matthew 13:24-30 | 7 | 858 | "sowed weeds among the wheat" (13:25) |
| `sheep-and-goats` | the account of the sheep and the goats | Matthew 25:31-46 | 16 | 1,869 | "separates the sheep from the goats" (25:32) |

Verification output on 2026-12-07:

    prodigal-son               Luke 15:11-32      22 verses, 2750 chars
    good-samaritan             Luke 10:25-37      13 verses, 1584 chars
    rich-fool                  Luke 12:13-21       9 verses, 1015 chars
    lost-sheep                 Luke 15:3-7         5 verses, 576 chars
    lost-coin                  Luke 15:8-10        3 verses, 409 chars
    unforgiving-servant        Matthew 18:21-35   15 verses, 1809 chars
    laborers-in-the-vineyard   Matthew 20:1-16    16 verses, 1705 chars
    ten-virgins                Matthew 25:1-13    13 verses, 1133 chars
    rich-man-and-lazarus       Luke 16:19-31      13 verses, 1563 chars
    pharisee-and-tax-collector Luke 18:9-14        6 verses, 763 chars
    persistent-widow           Luke 18:1-8         8 verses, 881 chars
    wheat-and-tares            Matthew 13:24-30    7 verses, 858 chars
    sheep-and-goats            Matthew 25:31-46   16 verses, 1869 chars

    13 story entries verified against the stored AIV corpus.

The nine chapters the map reads are complete in the stored AIV corpus
(measured 2026-12-07 through `getChapterRead`): Luke 15 (32 verses), Luke 10
(42), Luke 12 (59), Luke 16 (31), Luke 18 (43), Matthew 18 (34), Matthew 20
(34), Matthew 25 (46), Matthew 13 (58) — all with `missing: []` and
`duplicates: []`. The packet's prodigal passage is 2,992 characters once each
verse's own reference is prefixed; the raw range is 2,750, under the
`VERSE_TEXT_CAP = 3,500`, so no map entry is shortened by the packer.

The note is reader-voice: `The passage is the parable of the prodigal son in
Luke 15:11-32.` It names what was read and never says "verses matching",
"gathered" or "selected". `components/study-chat.tsx` prints any note that does
not begin `These are the verses in `, so this one is shown.

## Entries refused, and why

The map is a judgement, not an enumeration. These were considered and left out:

- **The good shepherd (John 10:1-18).** A Johannine discourse, not a bounded
  narrative, and `shepherd` is a word the corpus prints. Measured on
  `f689fe4`: `What does the Bible say about the shepherd?` plans `shepherd`
  and returns eight verses, and `What does the good shepherd mean?` is a word
  lookup that returns no passage. Both are preserved; a map entry would replace
  the first and invent a range for the second. A test pins the negative.
- **The sower (Matthew 13:1-23; Mark 4:1-20; Luke 8:4-15).** Three tellings
  with different lengths and different detail. One range would privilege
  Matthew and misstate Mark and Luke. `sower` and `seed` print, so the lexical
  path already reaches the material.
- **The talents (Matthew 25:14-30) vs the minas (Luke 19:11-27).** Divergent
  tellings; `talents` prints in Matthew, so a reader of Luke would get the
  wrong book from a single entry.
- **The wedding banquet (Matthew 22:1-14; Luke 14:15-24).** Divergent tellings
  and lengths.
- **The wicked tenants (Matthew 21:33-46; Mark 12:1-12; Luke 20:9-19).**
  Divergent tellings; the three ranges are not the same story in the same
  words.
- **The rich young ruler (Matthew 19:16-30; Mark 10:17-31; Luke 18:18-30).**
  A historical encounter with three tellings, and the reader's name is not the
  text's.
- **The mustard seed (Matthew 13:31-32; Mark 4:30-32; Luke 13:18-19).** Two
  verses in each telling, and `mustard` prints; an entry would be a search
  shortcut, not a missing passage.
- **The hidden treasure (Matthew 13:44) and the pearl of great price
  (Matthew 13:45-46).** One and two verses; the words print; the range is too
  short to justify a story entry.
- **Noah's ark (Genesis 6-9), the exodus (Exodus 1-15), Joseph (Genesis
  37-50), Jonah (Jonah 1-4).** Multi-chapter or whole-book narratives; the
  map's unit is a range inside one chapter, and a range that spans chapters
  would change the packet's display and read shape rather than fix a miss.
- **The tower of Babel (Genesis 11:1-9).** One chapter and unambiguous, but
  `babel` prints and the lexical packet already names Genesis 11:9. Adding it
  would not turn a miss into a passage; it would only take a lexical hit away.
- **The woman at the well (John 4:1-42), Zacchaeus (Luke 19:1-10), Daniel in
  the lions' den (Daniel 6), the fiery furnace (Daniel 3).** One chapter each,
  but the participants' names print; the lexical packet reaches the chapter,
  and 42 verses is long enough that the range would compete with the eight-verse
  packet cap for no measured gain. Left out for scope, not because they fail
  the corpus.
- **The prodigal's elder brother.** Not a story with its own range; it is part
  of Luke 15:11-32 and is served by that entry.
- **"Lost son" as a separate entry.** It is the same range, so it is an alias
  on `prodigal-son`, not a second entry; every alias contributes its words to
  the subject gate (`lost` is in `words`) so `Tell me about the lost son` is
  not rejected for naming an outside subject.

None of the refused entries is a range the corpus cannot serve. The refusals
are about ambiguity, divergent tellings, or a lexical path that already answers
the question — not about missing text.

## The gate, in detail

### Whole-phrase matching, never the selected terms

`matchStoryEntry` tests the reader's question as written. `prodigal son` and
`good samaritan` are two-word names; the cues are `\b(?:the\s+)?prodigal\s+son\b`
and `\b(?:the\s+)?good\s+samaritan\b`. A bare `son` cannot match, and a bare
`samaritan` cannot match, so "Son of David" and "Who were the Samaritans?" are
untouched. The longest matched phrase wins, and the weak one-word cues are
tried only when no whole name matches.

Matching the topic plan's **selected terms** was rejected on measurement, not
taste. The plan drops `son` for its length and folds `loving` to `love`; a name
reassembled from those terms is not the name the reader typed. It would also
make every "son of ..." question a candidate. The whole question is the only
place the two-word name exists intact.

### When the name is the whole subject

`storyCoversQuestion` runs the selector's `topicRetrievalTerms(question)` and
requires every surviving term to be either a word of the name (`entry.words`,
which includes alias forms) or a `STORY_FRAME_WORDS` term — language about
reading a story: `parable`, `story`, `teach`, `learn`, `mean`, `explain`,
`read`, `hear`, `study`, `summary`, `apply`, `today`, and so on. Request
furniture is already removed by `requestFurnitureMask`, so `Write a study on
the good Samaritan` leaves only `good` (a light word) and `samaritan`.

`good` is a light word and is not selected, which is why the two-word name can
be the whole subject even though "good" is not in the selector's terms. This is
the deliberate decision the prompt asked for: the map is matched on the raw
phrase, and the subject gate is matched on the selector's terms. Neither one
alone is enough.

### Two stories in one question

`storySubject` removes the matched name and asks the map again. If a different
entry matches what is left, the arm returns `null` and the lexical path keeps
the question. The selector cannot make this decision: `son` is three letters
and is dropped, so `the lost sheep and the lost son` leaves only `lost sheep`
and would otherwise answer the first story and silently ignore the second.

### The lexical-object guard

`hasLexicalCue` treats every `mean` as a word question, which would refuse
`What does the parable of the prodigal son mean?` — a story question. The story
gate therefore uses a narrower object test, `STORY_LEXICAL_OBJECT`:

    word|words|lexicon|hebrew|greek|aramaic|strong's|transliterat*|etymolog*|
    gloss|definition|root|trace|track|translate|translation|compare

A question that names one of those objects is a word lookup, and no story entry
fires. `What does the word prodigal mean?` and `What does prodigal mean?`
return no passage, exactly as before. `What does the parable of the prodigal
son mean?` reads Luke 15:11-32. The weak one-word cue (`prodigal`) additionally
yields to **any** `hasLexicalCue`, so the bare adjective cannot become a story
on the strength of a single word.

### A range is served whole or not at all

`storyTopicPassage` reads the chapter through `chapterVerses` →
`BibleDataService.getChapterRead` (AIV). It builds `blocked` from the read's
`missing` and `duplicates` and returns `null` if any verse in `from..to` is
missing, duplicated or absent. A shortened range is not served as the story,
because a reader would have no way to know a verse was dropped. On `null` the
caller falls through to the path it had before (the lexical packet, classifier,
or no passage), so the arm can never make the answer emptier than it was.

### Reference override, and nothing else

`packTopicPassage` gained an optional `referenceOverride`. Only the story arm
passes it, with the contiguous `Luke 15:11-32`. Every other path leaves it
undefined, so its reference is still the semicolon-joined verse list and its
packet is byte-identical. The text is still one line per verse with the verse's
own reference, because that is what the packet renderer and the edition re-read
expect.

The edition re-read is the existing `readTopicHitsInEdition` round, on the same
`TOPIC_VERSION_READ_MS` deadline. An AIV packet makes no second read and is
byte-identical to the stored corpus. An ESV or public-domain request re-reads
each of the range's verses in the chosen edition and keeps
`verseVersions`, `aivFallbackVerses` and `mixedVersion` exactly as the lexical
path does. A verse the edition cannot supply keeps its AIV words, marked per
verse, and is never relabelled.

### The lexicon slice

The story arm sets `lexiconQuestion: ''`. The story fires only when the name is
the whole subject, so no word in the question is a Greek or Hebrew word to
gloss. `buildStudyPacket` passes that empty string to `lexiconForChapters` and
`searchLexicon`, which leaves the slice as the chapter's own vocabulary rather
than ranking it against the English name.

`questionTerms`, `topicRetrievalTerms` and `requestFurnitureMask` are unchanged;
the story index plugs in only by choosing what the *packet* passes as the
lexicon ranking question. The test seeds a chapter lexicon whose first gloss is
`prodigal` and asserts the first entry is `kingdom`, the chapter's own next
word; with the name left in, the +1000 gloss score would put `prodigal` first.
In the live packet the Luke 15 slice still contains `G811` (ἀσωτία,
"prodigality"), because it is a word of Luke 15:13; it sits where the chapter's
own order puts it, not first because of the English name.

## Before and after

One question per process. The "before" column is `f689fe4`; the "after" column
is this tree. `sha` is the packet hash the probe computes over the passage.

| question | before | after |
| --- | --- | --- |
| Help me prepare a short sermon on the prodigal son. | **no passage** (`null`) | **Luke 15:11-32**, AIV, 2,992 chars, `344b8ea6f5ebb169` |
| What does the parable of the good Samaritan teach us? | 8 Samaritan verses (`John 4:39` …), note "match for samaritan", 1,221 chars, `01f8fb377f856611` | **Luke 10:25-37**, AIV, 1,727 chars, `f1cdade742cac071` |
| Where do we read about the rich fool? | 8 `fool` verses (`Ecclesiastes 2:15` …), 1,333 chars, `5edb346102477532` | **Luke 12:13-21**, AIV, 1,114 chars, `fd15d76957772ab5` |
| Tell me the story of the lost sheep. | 4 `lost sheep` verses (`Matthew 15:24`, `Jeremiah 50:6`, `Psalms 119:176`, `Matthew 10:6`), 501 chars, `67361c83af6a9fda` | **Luke 15:3-7**, AIV, 626 chars, `8437357906227db3` |
| What does the parable of the prodigal son mean? | **no passage** (`null`) | **Luke 15:11-32**, AIV, 2,992 chars, `344b8ea6f5ebb169` |
| I was reading about the prodigal son. | 8 `reading` verses (`Acts 13:15` …), 1,131 chars, `fe995d760fbe35c2` | **Luke 15:11-32**, AIV, 2,992 chars, `344b8ea6f5ebb169` |
| Tell me about the lost son. | **no passage** (`null`) | **Luke 15:11-32**, AIV, 2,992 chars, `344b8ea6f5ebb169` |
| What does the Bible say about the son of David? | 8 verses, note "match for david", 1,793 chars, `452d8ae1529134b2` | **identical** |
| What does the good shepherd mean? | **no passage** (`null`) | **identical** |
| What does the Bible say about the shepherd? | 8 verses, note "match for shepherd", 1,370 chars, `3539b6331b724ca1` | **identical** |
| What does dianoia mean? | **no passage**, lexicon `G1271` | **identical** |
| What does the word prodigal mean? | **no passage** (`null`) | **identical** |
| the good Samaritan and anxiety | 8 Samaritan verses, note "match for samaritan", 1,221 chars, `01f8fb377f856611`, lexicon `2ad0873fae5aa549` | **identical** |

The six story rows' **lexicon** hashes move (`the good Samaritan teach` before
`0c035eee275e2ae9` / after `88c5cff37200dc79`; `rich fool` `c65c62eb557f3f01` /
`0b405fa1d117bd0e`; `lost sheep` `29b2426a8de5e480` / `49d81a16c17ab479`), and
that is the point of the `lexiconQuestion` change: the slice no longer ranks
against the name. The four word-lookup negatives and `the good Samaritan and
anxiety` keep their lexicon hash. The ten ranking guards (below) keep all five
values.

The `good shepherd` and `word prodigal` negatives are **unchanged nulls**, not
new failures: the story gate intentionally does not fire on a lookup shape or a
name that is not in the map.

## The guard comparison

Ten questions, one per process, run on `f689fe4` and on this tree with the same
probe (`scripts/pastoral-retrieval-probe.ts`), then compared on
`reference`, `note`, `passageSha`, `crossRefSha`, `crossRefCount` and
`lexiconSha`. The diff is empty after normalising JSON key order (the two
emitters differed only in key order). These are the after values; the before
values are identical.

| question | reference | passage sha | cross-ref sha / count | lexicon sha |
| --- | --- | --- | --- | --- |
| Why does God allow suffering in the world? | 8 verses (James 5:10 …) | `35e25d5acdf568b0` | `bd33f4301c887308` / 6 | `382d2ae4ae8e94cd` |
| I feel anxious all the time | 8 verses (1 Corinthians 7:34 …) | `c37ad3086ae95042` | `3d26b11bf2fe42b2` / 6 | `f59ebc856cd90bd2` |
| Tell me about Jesus | 8 verses (John 18:37 …) | `457561d6d217321b` | `ef4498b22efe93b6` / 6 | `3d5688e9d9fb31f7` |
| How can I find rest? | 7 verses (Matthew 11:29 …) | `f6fc35524de00eb7` | `c3067b2b6c026516` / 6 | `6b6db39fdfb0ec72` |
| the Holy Spirit | 8 verses (Luke 1:35 …) | `5fb8c6756c7f3f20` | `d5eb610ed65aa9ec` / 6 | `ea0c20ed14094e69` |
| burnt offering | 8 verses (1 Chronicles 16:40 …) | `c7d0584f181bbe01` | `c54064de52810a39` / 6 | `d9b6ba9a30f9b9ba` |
| What does dianoia mean? | `null` | `e3b0c44298fc1c14` | `e3b0c44298fc1c14` / 0 | `a93e8751c82bfb6f` |
| What does reshit mean? | `null` | `e3b0c44298fc1c14` | `e3b0c44298fc1c14` / 0 | `5de384529ec9a439` |
| What does hesed mean? | `null` | `e3b0c44298fc1c14` | `e3b0c44298fc1c14` / 0 | `562faf08395ee091` |
| What does John 1:14 say about the Word becoming flesh? | `John 1:14` | `f9b5787826f402fa` | `3e5f1e320c293199` / 6 | `3ba95c38cf26125f` |

Measurement discipline: one early baseline run of `How can I find rest?`
returned `crossRefCount: 0` because a cross-reference read failed; the same
question re-run on both trees in its own process returned 6 and matched. That
was a transient read, not the change, and it is why every row above is a
single-question process.

## Tests

`tests/services/study-story-index.test.ts` has 18 tests. On `f689fe4` **six**
fail; all 18 pass here. The six are the new behaviour:

    FAIL  ... > a story question reads the story range > answers the reported question with Luke 15:11-32
    FAIL  ... > a story question reads the story range > reads the story when the question says it is reading or writing about it
    FAIL  ... > a story question reads the story range > answers the good Samaritan, the rich fool and the lost sheep
    FAIL  ... > a story question reads the story range > re-reads the range in the reader edition and names the AIV fallback
    FAIL  ... > the gate leaves a lexical hit and a word lookup alone > reads a question about the parable that uses the word "mean"
    FAIL  ... > the lexicon slice does not rank the story name > does not let a gloss match for the story name lead the slice

The exact first failure, from the pre-change run:

    AssertionError: expected undefined to be 'Luke 15:11-32' // Object.is equality

    - Expected:
    "Luke 15:11-32"

    + Received:
    undefined

    ❯ tests/services/study-story-index.test.ts:226:39
        226|     expect(packet.passage?.reference).toBe('Luke 15:11-32')

    Tests  6 failed | 12 passed (18)

The module is new, so the test file cannot load on `f689fe4` at all; to make the
comparison, `lib/services/story-index.ts` and the test file were copied into a
detached `f689fe4` worktree and `lib/services/study-context.ts` was left at
`f689fe4`. The 12 passing tests are the map's own unit checks (matching, the
one-chapter invariant, the range table) and the precedence pins for named
chapters, named verses, `language` mode and the pastoral arm — behaviours that
already existed and that this change must not move.

The suite gates on the final tree:

- `npx tsc --noEmit` — clean.
- `npx vitest run` — **4,907 passed in 330 files** on this commit. The tree
  gained 27 tests and two files over `f689fe4`: this change's 18 tests in
  `tests/services/study-story-index.test.ts`, and a concurrent commit
  (`61db94f`, not part of this change) that added 9 tests in
  `tests/services/general-tools-gaps.test.ts`. Excluding that file, this
  change measures **4,898 passed in 329 files**, which is the 4,880 baseline
  plus the 18 new tests.
- `npm run lint` — **57 errors, 247 warnings (304 problems)**, the same as
  `f689fe4`; no new problem in a changed file.
- `npx vitest run tests/seo/` — **154 passed in 16 files**. The prompt's 168 is
  stale for this tree; 154 is what `f689fe4` reports too. No URL source was
  touched, so the sitemap is unchanged at 29,151 `<loc>`.

`tests/services/study-topic-passage.test.ts` (45 tests, including the §12
negative controls) passes unchanged.

## Limits

- The map is 13 entries, not every parable. A story not in the map still falls
  to the lexical path and, on a miss, to the classifier's "no passage".
- A story name plus an outside subject keeps the lexical packet; the story
  range is not a substitute for answering the reader's actual question.
- A story that spans chapters is out of scope; the unit is a range inside one
  chapter.
- A question naming two different stories gets the lexical packet, not one of
  the two ranges.
- The map is English-only. A reader asking in another language gets the
  lexical path.
- A range the corpus cannot print whole yields no passage. That is the fail-safe
  direction, but it means a future corpus regression silently loses the story
  rather than showing a gap; `scripts/verify-story-index.ts` exists to catch it
  before a reader does.
- The note is one sentence naming the story and range. It does not carry the
  translation label; the packet's `version` does.

Re-run `node --env-file=.env.local node_modules/tsx/dist/cli.mjs
scripts/verify-story-index.ts` after any corpus import that touches Luke 10,
12, 15, 16, 18 or Matthew 13, 18, 20, 25.
