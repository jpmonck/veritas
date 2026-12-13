# A verbatim quotation returns every verse except the quoted one (measured 2026-12-07)

The single most damaging retrieval defect found this week. A reader who quotes
the text word-for-word gets eight verses that merely repeat one common noun, and
the verse they quoted is not among them.

## The measurement

One process per question, `buildStudyPacket(q, 'AIV', '', { mode: 'study' })`,
on `69da22a` (behaviour unchanged since `564964c`; none of this week's curated
arms touch it).

| question | what the corpus stores | what retrieval returned |
| --- | --- | --- |
| `I am the bread of life` | John 6:35, verbatim | 8 `bread` verses: Leviticus 22:11, 1 Kings 17:12, 1 Corinthians 11:26, Genesis 21:14, 2 Samuel 3:35, **John 6:58**, Judges 19:5, 1 Chronicles 23:29 |
| `I am the vine` | John 15:5, verbatim (John 15:1 is "the *true* vine") | 8 `vine` verses, **none from John 15**: Ezekiel 15:6, Hosea 2:12, Deuteronomy 32:32, Judges 9:13, Genesis 40:10, Luke 13:7, Haggai 2:19, 2 Kings 18:31 |
| `the lamb of God` | John 1:29, verbatim | 8 `lamb` verses, **none from John 1:29**: Leviticus 22:27, 1 Samuel 7:9, Revelation 12:11, Numbers 29:20, 2 Chronicles 29:21, 2 Samuel 12:3, Genesis 21:30, Exodus 12:4 |
| `I am the light of the world` | John 8:12, verbatim | 8 `light` verses, **none from John 8:12**: 2 Corinthians 4:6, Isaiah 9:2, 1 Samuel 29:10, 2 Kings 20:10, Psalms 13:3, Isaiah 60:1, 1 John 1:7, Acts 12:7 |
| `I am the good shepherd` | John 10:11, verbatim | 8 `shepherd` verses, **none from John 10**: Revelation 12:5, 1 Samuel 17:34, Psalms 49:14, Exodus 2:17, Luke 2:15, Amos 3:12, 1 Peter 5:2, Matthew 2:6 |
| `the good shepherd` | John 10:11, 10:14 | same 8, none from John 10 |
| `the good shepherd lays down his life` | John 10:11 | **John 10:11** — correct |
| `my sheep hear my voice` | John 10:3, 10:27 | **John 10:3, John 10:27** — correct |

Every quoted verse was re-read from `cached_translations`
(`translation_style = 'theological'`, `generation_mode = 'auto'`) before this
table was written; all seven are present verbatim, so this is a retrieval
defect and not a corpus gap.

## Mechanism

The query is built from **selected topic terms**, and the selector drops the
words that carry the distinction. `good`, `world` and `life` are registered as
light or generic (`TOPIC_LIGHT_WORDS` holds `good`, `world`, `bible`,
`scripture`, `people`, `time`, …), so:

- `I am the bread of life` → `['bread']`
- `I am the light of the world` → `['light']`
- `the lamb of God` → `['lamb']`
- `I am the good shepherd` → `['shepherd']`
- `I am the vine` → `['vine']`

The phrase reader then cannot rebuild the phrase either: `judgedPhrase`
requires every word of the run to be a selected term or in `TOPIC_PHRASE_GLUE`,
and `of`, `the`, `I`, `am` are glue while `life` and `good` are not selected, so
the longest run collapses to the single generic noun. The query that survives is
the one word that every unrelated verse also contains.

The two correct rows are the control that proves the mechanism: `lays down`
survives selection, so `shepherd lays down` is a distinctive two-term AND and it
finds John 10:11; `sheep hear` likewise finds John 10:3 and 10:27. **The defect
appears exactly when the distinctive words are the light ones.** That is why it
hits the most famous self-designations in the New Testament and misses ordinary
prose.

## Why this outranks the other defects fixed this week

The book-name, event-name and story-name defects all concern a name the corpus
never prints; each needed a curated map because no lexical read could answer.
This one is the opposite and therefore worse: **the text is stored, the reader
quoted it, and the retrieval steps around it.** A curated map cannot fix it in
general because there is no finite list of quoted phrases; the fix must be in
how a question is read.

## The fix to build (not built here)

An **exact-quote arm**, tried before the topic plan and only as a miss path:

1. Take the question's content words in order, allow the glue words between them,
   and form the longest candidate phrase of at least three words.
2. Read `cached_translations` for that phrase as an AND-of-words contained in one
   verse (the SQL the corpus already supports; measured: `%good shepherd%` returns
   exactly John 10:11 and John 10:14, 2 rows).
3. Serve the rows only when the phrase is **rare** — a small row ceiling, to be
   measured; a phrase that matches 200 rows is not a quotation and must fall
   through to today's ranking.
4. Keep the whole arm behind the existing outside-subject test, so `the lamb of
   God in Revelation` stays a topical question.

This is the same shape the repo already trusts twice: `searchChurchWriters`
tries all terms and widens only on a miss, and `topicQueryPlan` reads the anchor
phrase first and its fallbacks only when the phrase has no candidate. Here the
phrase is simply built from words the selector discarded.

Do not implement this by adding `good`/`life`/`world` back to the selected terms
wholesale: those words are light precisely because they appear in thousands of
verses, and un-lighting them re-opens the "eight verses that print *like*"
defect that `TOPIC_LIGHT_WORDS` exists to prevent. The distinction is the *whole
phrase's* rarity, not any single word's weight.

## What the story index got wrong about this

`docs/audits/2026-12-07-story-name-index.md` refused *the good shepherd* with the
reason "`shepherd` prints, so the lexical path already answers it". The
measurement above shows the lexical path answers a different question: it returns
eight verses containing *shepherd*, none of them from John 10. A word printing is
not the same as a question being answered — the same mistake the book-name row
made for *acts*. Whether *the good shepherd* belongs in the story index is a
separate question; it is a discourse rather than a narrative, so an exact-quote
arm is the more honest home for it, and the story map does not need it.

## The rarity measurements that make the fix safe (2026-12-08)

I told the reader this defect carried "higher guard risk than anything shipped
tonight" before measuring it. Measured, that was wrong: the exact-quote arm is
the **lowest**-risk change of the week, because the ten guards and the five
quotations separate cleanly on a single axis — how many stored rows contain the
phrase. Counts below are `cached_translations` at
`translation_style = 'theological'`, `generation_mode = 'auto'`, Postgres
`%phrase%` containment, measured 2026-12-08.

| phrase the arm would query | rows | under a ceiling of 5 |
| --- | ---: | --- |
| `bread of life` | 2 | **fires** |
| `lamb of god` | 2 | **fires** |
| `good shepherd` | 2 | **fires** |
| `light of the world` | 3 | **fires** |
| `resurrection and the life` | 1 | **fires** |
| `true vine` | 1 | **fires** |
| `i am the vine` | 1 | **fires** |
| `find rest` (guard 4) | 7 | falls through |
| `holy spirit` (guard 5) | 94 | falls through |
| `burnt offering` (guard 6) | 269 | falls through |
| `the vine` | 65 | falls through |

Every quotation is 1–3 rows; the three guard phrases that could collide are
**7, 94 and 269**. A rarity ceiling of **5** therefore fixes all five
quotations and leaves guards 4, 5 and 6 byte-identical by construction — the
same "identical by construction, not by a suppression rule" property the
pastoral arm already relies on. The ceiling must be **≤ 6**: at 7,
`find rest` would fire and move guard 4. That is the single number the fix must
not loosen, and it is worth pinning in a test rather than a comment.

**A correction to my own table above.** I recorded `I am the vine` as "John
15:1, verbatim". That is wrong: John 15:1 reads "I am the *true* vine", and the
literal phrase "I am the vine" is **John 15:5** ("I am the vine; you are the
branches"). The exact-quote arm finds 15:5 for the literal quote and 15:1 for
`true vine`, which is the correct answer in both cases — exact matching is more
precise here than my hand-written table was. The defect itself is unchanged
(the returned eight verses contain neither).

**The inherent limit, which is not a bug.** The arm fixes a quotation that the
corpus renders **verbatim**. A paraphrased quotation cannot be fixed by exact
matching and must not be forced to fit: a reader who says "I am the vine" when
the text says "I am the true vine" is quoting loosely, and the honest answer is
the ranked topical path, not a silently substituted verse. So the fix's scope is
"quotes the stored text", and the residual for loose quotes belongs to ranking.

## The arm as built (2026-12-08)

Built in `lib/services/study-context.ts` — `exactQuotePhrases` (the pure rule),
`quoteTopicPassage` (the read and the packet) and `TOPIC_QUOTE_RARITY_CEILING` —
and called from `loadTopicPassage`'s miss path. No new module and **no new SQL
surface**: the read is the existing `readStoredVerses`, so the arm asks the same
question of `cached_translations` the topic terms do (`ui_language = 'en'`,
`translation_style = 'theological'`, `generation_mode = 'auto'`, quarantined
rows dropped). `TOPIC_LIGHT_WORDS` is untouched; `good`, `life` and `world` are
content words to this arm, and the safety comes from the whole phrase's rarity.

### The phrase rule as implemented

- **A run may start only at the question's first word**, and it continues while
  each word is a content word or one of the approved glue words (`the`, `of`,
  `and`, `a`, `an`, `is`, `am`, `i`, `who`, `that`, `which`, `in`, `to`, `for`,
  `with`, `your`, `my`, `his`, `her`, `our`). A content word is any other word
  that is not in `STOP_WORDS` and carries no digit. This is what refuses
  `Tell me about Jesus` (`tell` ends the run at position 0), `what is the
  Spirit` (`what`), `the transfiguration` (one content word, two words) and
  `Help me prepare a short sermon on the prodigal son.` (`help`), and it is why
  a quotation the reader introduces with their own words (`Jesus said I am the
  vine`) keeps the ranked path: the words before it name a subject this arm
  does not own.
- **A run qualifies with at least two content words, or with at least three
  words around one content word** (`i am the vine` — four words, one content
  word). A one-content-word run may not open on a bare copula, so `is the
  Spirit` is a predicate fragment and not a phrase. A run containing a numeral
  never qualifies (`Tell me about Romans 8`, `John 1:14`), and a run that is
  only a book's name is refused (`Song of Songs`).
- **The candidates are the run's prefixes and suffixes, longest first.** An
  internal window is never tried, because a phrase nobody wrote is not a
  quotation. The whole question is read first; a shorter run is tried **only**
  when the longer one is over the rarity ceiling, and a phrase that matches
  **nothing** ends the arm rather than being shortened into a phrase the reader
  did not write. That is the "a paraphrased quote must not be forced to fit"
  boundary in code: `I am the vine` matches John 15:5 literally; asked as
  `the true vine` it matches 15:1; a phrasing the corpus does not print falls
  through to today's ranking untouched.
- **The quotation must be the whole subject.** Every term `topicRetrievalTerms`
  kept must be a word of the phrase, so `the lamb of God in Revelation` keeps
  its topical packet, and a word lookup is refused before any read
  (`hasLexicalCue`).
- **It runs last.** Inside `loadTopicPassage` the order is pastoral arm →
  lexical plan (or its miss) → curated story and event arms → **exact-quote
  arm** → classifier and semantic arms → ranking. A named verse or chapter, the
  bare-book pointer and `language` mode never reach `loadTopicPassage` at all.

### The ceiling

`TOPIC_QUOTE_RARITY_CEILING = 5`, measured on 2026-12-08 directly against
`cached_translations` with `count: 'exact'` and `%phrase%` containment:

| phrase | rows | outcome at 5 |
| --- | ---: | --- |
| `bread of life` | 2 | fires |
| `i am the bread of life` | 2 | fires |
| `lamb of god` | 2 | fires |
| `good shepherd` | 2 | fires |
| `i am the good shepherd` | 2 | fires |
| `light of the world` | 3 | fires |
| `i am the light of the world` | 2 | fires |
| `resurrection and the life` | 1 | fires |
| `true vine` | 1 | fires |
| `i am the vine` | 1 | fires |
| `find rest` (guard 4) | 7 | falls through |
| `holy spirit` (guard 5) | 94 | falls through |
| `the holy spirit` | 90 | falls through |
| `burnt offering` (guard 6) | 269 | falls through |
| `the vine` (control) | 65 | falls through |

The ceiling must stay **at or below 6**; at 7 the phrase `find rest` — asked
bare, `find rest` — would fire and change its answer from the ranked eight to
Matthew 11:29 alone, and `find rest` is the nearest thing to a guard this arm
can collide with. Guard 4 as worded (`How can I find rest?`) is protected twice,
by the leading-word rule (`how` is not part of a phrase, so the arm never reads
it) and by the ceiling on the phrase itself;
`tests/services/exact-quote.test.ts` pins the constant, both sides of the
separation and both protections as data, so raising it fails a test rather than
a guard. The
count the arm compares is the number of rows `readStoredVerses` confirms after
dropping quarantined rows, reading at most `ceiling + 1` rows; that one row of
headroom is why guard 4's measurement is a live check of the window, not only of
the SQL count. A future quarantine that removed two of `find rest`'s seven rows
from the first six returned would make guard 4 fire, which the guard table would
show immediately.

### Before/after, one process per question

`node --env-file=.env.local node_modules/tsx/dist/cli.mjs
scripts/pastoral-retrieval-probe.ts "<question>" AIV`, one question per process,
before and after on this tree. Every row below is also identical on the
cross-reference and lexicon hashes unless stated.

| question | before | after |
| --- | --- | --- |
| `I am the bread of life` | eight `bread` verses (Leviticus 22:11, 1 Kings 17:12, 1 Corinthians 11:26, Genesis 21:14, 2 Samuel 3:35, John 6:58, Judges 19:5, 1 Chronicles 23:29) | **John 6:35; John 6:48** — `The passage is John 6:35 and John 6:48, which print the words you quoted.` |
| `the lamb of God` | eight `lamb` verses, none from John 1 | **John 1:29; John 1:36** — same note shape |
| `I am the light of the world` | eight `light` verses, none from John 8 | **John 8:12; John 9:5** — same note shape |
| `I am the good shepherd` | eight `shepherd` verses, none from John 10 | **John 10:11; John 10:14** — same note shape |
| `I am the vine` | eight `vine` verses, none from John 15 | **John 15:5** — `The passage is John 15:5, which prints the words you quoted.` |
| `the good shepherd` | the same eight `shepherd` verses | **John 10:11; John 10:14** (same arm, same measurement as the audited `good shepherd` 2 rows) |
| `the good shepherd lays down his life` | John 10:11 | **John 10:11**, passage sha identical; only the note moved to the reader-facing quote sentence |
| `my sheep hear my voice` | John 10:3; John 10:27 | **John 10:27** — the only row that prints the phrase |

Three further quotations were probe-checked and work as designed:
`I am the resurrection and the life` → John 11:25; `the bread of life` →
John 6:35, 6:48; `I am the door` → John 10:7, 10:9.

The four control phrases and the six precedence questions are **fully
identical** on reference, note, passage sha, cross-reference count+sha and
lexicon sha:

| control / precedence question | fields compared | result |
| --- | --- | --- |
| `How can I find rest?` | all five | identical |
| `the Holy Spirit` | all five | identical |
| `burnt offering` | all five | identical |
| `the vine` | all five | identical |
| `I am sad` | all five | identical (pastoral arm still first) |
| `Help me prepare a short sermon on the prodigal son.` | all five | identical (Luke 15:11-32) |
| `the transfiguration` | all five | identical (Matthew 17:1-9) |
| `Tell me about Acts` | all five | identical (chapter pointer) |
| `Tell me about Romans 8` | all five | identical (Romans 8) |
| `What does John 1:14 say about the Word becoming flesh?` | all five | identical (John 1:14) |

### The ten ranking guards

Byte-identical on every compared field. The hashes are the after-run; the
before-run was identical for each.

| # | question | reference | passage sha | cross-refs | lexicon sha |
| ---: | --- | --- | --- | --- | --- |
| 1 | `Why does God allow suffering in the world?` | James 5:10; Hebrews 2:9; Philippians 3:10; Job 2:13; 1 Peter 4:13; 2 Corinthians 1:5; 2 Peter 2:13; 2 Timothy 3:11 | `35e25d5acdf568b0` | 6 / `bd33f4301c887308` | `382d2ae4ae8e94cd` |
| 2 | `I feel anxious all the time` | 1 Corinthians 7:34; Jeremiah 38:19; 1 Samuel 10:2; Joshua 22:24; Isaiah 35:4; Matthew 6:31; Philippians 4:6; 2 Kings 4:13 | `c37ad3086ae95042` | 6 / `3d26b11bf2fe42b2` | `f59ebc856cd90bd2` |
| 3 | `Tell me about Jesus` | John 18:37; 2 Corinthians 1:19; Mark 10:21; 1 Thessalonians 4:14; 1 John 5:1; Acts 10:48; Matthew 16:24; Luke 7:22 | `457561d6d217321b` | 6 / `ef4498b22efe93b6` | `3d5688e9d9fb31f7` |
| 4 | `How can I find rest?` | Matthew 11:29; Ruth 1:9; Job 3:17; Proverbs 21:16; Jeremiah 6:16; Psalms 55:6; Jeremiah 31:2 | `f6fc35524de00eb7` | 6 / `c3067b2b6c026516` | `6b6db39fdfb0ec72` |
| 5 | `the Holy Spirit` | Luke 1:35; Acts 13:2; Luke 2:26; Matthew 1:20; John 14:26; Acts 9:17; 1 Corinthians 6:19; Mark 12:36 | `5fb8c6756c7f3f20` | 6 / `d5eb610ed65aa9ec` | `ea0c20ed14094e69` |
| 6 | `burnt offering` | 1 Chronicles 16:40; Judges 13:23; Exodus 32:6; 1 Samuel 13:9; Genesis 22:3; 1 Kings 18:38; 2 Chronicles 29:27; Judges 21:4 | `c7d0584f181bbe01` | 6 / `c54064de52810a39` | `d9b6ba9a30f9b9ba` |
| 7 | `What does dianoia mean?` | — | `e3b0c44298fc1c14` | 0 / `e3b0c44298fc1c14` | `a93e8751c82bfb6f` |
| 8 | `What does reshit mean?` | — | `e3b0c44298fc1c14` | 0 / `e3b0c44298fc1c14` | `5de384529ec9a439` |
| 9 | `What does hesed mean?` | — | `e3b0c44298fc1c14` | 0 / `e3b0c44298fc1c14` | `562faf08395ee091` |
| 10 | `What does John 1:14 say about the Word becoming flesh?` | John 1:14 | `f9b5787826f402fa` | 6 / `3e5f1e320c293199` | `3ba95c38cf26125f` |

Guards 7-9 keep the `No passage text is available for this question.` baseline
the 2026-12-07 note fix established; the arm makes no read for them because
`what` ends the run at position 0.

### Gates

- `npx tsc --noEmit` clean.
- `npx vitest run` **4,963 tests in 334 files** against the **4,951 in 333**
  baseline: +12 tests, one new file (`tests/services/exact-quote.test.ts`, 8
  tests) and four packet tests in `tests/services/study-topic-passage.test.ts`,
  which goes from 45 to 49 with no test removed or weakened.
- `npm run lint` **57 errors / 242 warnings**, the baseline, none in a touched
  file.
- `npx vitest run tests/seo/` **154**.

### Found, not fixed

- **A quotation the stored text punctuates is not matched.** `I am the way and
  the truth and the life` still returns the eight `truth` verses, because the
  corpus prints `I am the way, and the truth, and the life` and the containment
  is literal. Folding punctuation would need a second SQL surface
  (`regexp_replace`), which this pass refused; the arm is a substring reader by
  construction.
- **`my sheep hear my voice` changed membership.** It served John 10:3 and
  10:27 on the lexical plan and now serves John 10:27, the only row that prints
  the phrase. The quoted verse is served; 10:3 ("the sheep hear his voice") was
  a near neighbour, not the quotation. Recorded because it is a one-verse
  packet where the before-table called the two-verse answer "correct".
- **`the good shepherd lays down his life` is note-only.** The passage, its sha
  and both other hashes are identical; the model-directed `These are the verses
  in Scripture that match for shepherd lays down.` became
  `The passage is John 10:11, which prints the words you quoted.` That is the
  reader-facing sentence the note chain was already moving toward, and it is
  accurate — the reader did quote the verse.
- **`the good shepherd` was not a pinned guard and moved.** It is the audited
  phrase (2 rows) and now serves John 10:11 and 10:14; the audit's original
  table recorded it as "same 8, none from John 10".
- **Guard 5 pays two extra small reads and guard 6 one.** `the Holy Spirit`
  reads `the holy spirit` (90) and then `holy spirit` (94) before giving up;
  `burnt offering` reads 269. Each read fetches at most six rows, and the
  guard's packet is unchanged. Measured wall time stays in the same band
  (guard 5 1,231–1,559 ms against a 1,347 ms single before-run; guard 6
  1,523–1,791 against 1,900). The five quotation questions are usually
  *faster*, 773–1,328 ms, because the arm returns before the five theme reads;
  a 3,007 ms first run of `I am the bread of life` was a cold connection and
  re-measured at 865 / 933 / 909 ms in three fresh processes.
- **The arm is a literal reader, not a citation database.** It knows a phrase
  the corpus prints and nothing about who said it: `I am the vine` cannot tell
  the reader the words are Jesus'. The reply's own evidence rules still apply.

## Punctuated quotations (fixed 2026-12-08)

The section above recorded this as found-not-fixed: *"A quotation the stored
text punctuates is not matched. … Folding punctuation would need a second SQL
surface."* It did not. The comparison folds punctuation in JavaScript and the
read is pre-filtered on the phrase's content words, which are the words a comma
is not attached to.

### The defect, re-measured on `5f60f6d`

One process per question, `scripts/pastoral-retrieval-probe.ts`, before any
change:

| question | stored at | before |
| --- | --- | --- |
| `be still and know` | Psalms 46:10 — `Be still, and know that I am God; …` | `null`, `No passage text or word entry is available for this question.` |
| `I am the way and the truth and the life` | John 14:6 — `I am the way, and the truth, and the life. …` | the eight `truth` verses |

Row counts, `cached_translations` at `ui_language = 'en'`, `translation_style =
'theological'`, `generation_mode = 'auto'`, Postgres `%phrase%` containment,
measured 2026-12-08: `be still and know` **0**, `still and know` **0**,
`be still` **7**, `i am the way and the truth and the life` **0**, and the
content words `way`/`truth`/`life` together **1**. The comma is the whole cause:
containment is literal and the corpus prints `Be still, and know`.

### The fix: same arm, a broader window and a folded comparison

`quoteTopicPassage` keeps its shape, its precedence (pastoral → lexical plan →
story/event → **exact quote** → classifier/semantic → ranking), its candidate
prefix/suffix rule and `TOPIC_QUOTE_RARITY_CEILING = 5`. Three things changed:

1. **The literal read stays first, at the same limit.** The phrase exactly as
   the reader typed it is read with `readStoredVerses(phrase, ceiling + 1)`, and
   the rows are narrowed by the normalised comparison. Every quotation that
   fires today is found here, so this pass cannot move a packet that already
   worked. All seven audited quotations are byte-identical (table below).
2. **Only a literal miss pays for a content pre-filter read.** When that read
   returns nothing, the arm re-reads through `exactQuotePreFilter(phrase)` at
   `TOPIC_QUOTE_PRE_FILTER_CAP = 40` rows and decides containment on the
   normalised text. This is the comma case: the SQL query no longer has to
   contain the punctuation.
3. **The ceiling is applied after the JS filter, in both reads.** A phrase whose
   normalised matches exceed 5 is still a topic and still falls through to the
   next candidate prefix, exactly as before.

`TOPIC_QUOTE_RARITY_CEILING` is unchanged at **5**. Its separation from guards
4/5/6 (`find rest` 7, `holy spirit` 94, `burnt offering` 269) is the measured
number the arm relies on, and it is re-pinned in
`tests/services/exact-quote.test.ts`.

### The pre-filter rule

`exactQuotePreFilter(phrase)` drops the glue words and returns:

- **the longest contiguous run of content words** when one is at least two words
  long — `be still and know` → `be still`; `i am the good shepherd` →
  `good shepherd`. This is a literal substring the corpus prints, and it is the
  narrowest useful query;
- **the content words together, ANDed**, when no two are adjacent —
  `i am the way and the truth and the life` → `way`, `truth`, `life`. The verse
  that prints the clause prints all three and no adjacent pair, so this is the
  only window that finds it without reading the whole `way` corpus;
- **nothing** when the phrase carries one content word (`i am the vine`), because
  one content word is a topic, not a pre-filter. That phrase already finds John
  15:5 literally.

The **cap is 40**, and it is a cost bound rather than the rarity bound. Measured
windows on 2026-12-08: `be still` **7**, `all evil` (from `money is the root of
all evil`) **9**, `way truth` **17**, `lord shepherd` **35**, `way truth life`
**1**. `be still` must be read whole (7 rows, and Psalms 46:10 is one of them),
`all evil` is the widest window the two punctuated questions and the paraphrase
control actually take (9), and 40 is the first round number above every measured
window. The ceiling is still applied to the rows that survive normalisation, so a
40-row window can (and does, for guard 6) refuse to fire.

### The normalisation rule

`normaliseQuoteText` lowercases, replaces **every run of non-alphanumeric
characters with a single space**, and trims. `Be still, and know that I am God;`
→ `be still and know that i am god`, which contains the question's
`be still and know`. It folds case and punctuation and nothing else: no
stemming, no synonyms, no edit distance, so a paraphrase is never turned into a
match by the comparison.

Containment is a **plain substring** on the normalised text — the same shape the
SQL read uses — not a word-boundary test. That is deliberate and measured: the
first version padded both sides with a space, and guard 6 moved, because
`%burnt offering%` also returns plural `burnt offerings` rows and the
word-boundary test cut the 269-row count behind guard 6 to **21**, letting the
arm fire on three `1 Chronicles` verses. The filter may fold punctuation; it must
not drop a row the read admitted for a reason the ceiling was never measured on.
The ceiling, not the comparison, is what refuses a topic.

**Corrected 2026-12-08.** The substring containment described above is the
defect the next section fixes: `son of man` is a substring of `son of Manasseh`,
so the phrase was "found" in two genealogies and the note said they print it.
Containment is now word-boundary (`(^| )phrase( |$)` on the normalised string).
The reason the 2026-12-08 word-boundary experiment moved guard 6 was that the
*read* was still a truncated six-row window: the boundary cut the six fetched
rows to three, three is under the ceiling, and the arm fired. The window is now
40 rows and a read at its cap is refused, so guard 6 is byte-identical with the
boundary test in place. Measured below.

### Precedence and cost

The arm's position is unchanged and it remains a miss path. The five quotations
are usually faster than the ranked path because the arm returns before the five
theme reads (722–1,034 ms measured here). Guards 4-6 pay exactly the reads they
paid before: the literal read returns `ceiling + 1` rows, is over the ceiling, and
the arm moves on or gives up; the pre-filter is never reached. The one new cost
is a phrase the corpus does not print at all (`money is the root of all evil`,
`the truth shall set you free`): the literal miss is followed by one pre-filter
read of at most 40 rows, which is what proves the miss.

### Before/after, one process per question

Both trees measured with `scripts/pastoral-retrieval-probe.ts "<question>" AIV`,
one process per question: before on a `5f60f6d` worktree, after on the changed
tree. `—` is a null reference; every row compares `reference`, `note`, passage
sha, cross-reference count + sha and lexicon sha.

| question | before | after | fields |
| --- | --- | --- | --- |
| `be still and know` | `null` (no text) | **Psalms 46:10**, `The passage is Psalms 46:10, which prints the words you quoted.` | changed (intended) |
| `I am the way and the truth and the life` | eight `truth` verses (`John 18:37` …) | **John 14:6**, same note shape | changed (intended) |
| `the Lord is my shepherd` | Psalms 23:1 | Psalms 23:1 | identical |
| `love your enemies` | Matthew 5:44; Luke 6:27; Luke 6:35 | same | identical |
| `I can do all things` | Philippians 4:13 | same | identical |
| `God is not unjust` | Hebrews 6:10 | same | identical |
| `money is the root of all evil` | `null` | `null` | identical |
| `my marriage is falling apart` | eight curated marriage verses | same | identical (pastoral arm still first) |
| `How can I find rest?` (guard 4) | Matthew 11:29; Ruth 1:9; Job 3:17; Proverbs 21:16; Jeremiah 6:16; Psalms 55:6; Jeremiah 31:2 | same | identical |
| `the Holy Spirit` (guard 5) | Luke 1:35; Acts 13:2; Luke 2:26; Matthew 1:20; John 14:26; Acts 9:17; 1 Corinthians 6:19; Mark 12:36 | same | identical |
| `burnt offering` (guard 6) | 1 Chronicles 16:40; Judges 13:23; Exodus 32:6; 1 Samuel 13:9; Genesis 22:3; 1 Kings 18:38; 2 Chronicles 29:27; Judges 21:4 | same | identical |

The two intended moves, field by field:

| question | reference | passage sha | cross-refs | lexicon sha |
| --- | --- | --- | --- | --- |
| `be still and know` before | `null` | `e3b0c44298fc1c14` | 0 / `e3b0c44298fc1c14` | `e3b0c44298fc1c14` |
| `be still and know` after | Psalms 46:10 | `26eb936aae814671` | 6 / `2eee52be9e61fa3a` | `10f41d6509699183` |
| `I am the way…` before | John 18:37; Acts 10:34; Jeremiah 26:15; 2 Timothy 2:18; John 1:14; Judges 9:15; Psalms 60:4; 1 John 2:21 | `07a2d44b2c2ae177` | 6 / `3910ed428985784e` | `5bf65d7fb0ccc9f5` |
| `I am the way…` after | John 14:6 | `fad72809d90aecac` | 6 / `37e37b39163a3010` | `3e587bfd0b55a6d9` |

The seven quotations the arm already served are byte-identical on all five
fields, measured on both trees in the same session:

| question | reference | passage sha |
| --- | --- | --- |
| `I am the bread of life` | John 6:35; John 6:48 | `acc9b38e0e14e3bf` |
| `the lamb of God` | John 1:29; John 1:36 | `a5708be78c5c5679` |
| `I am the light of the world` | John 8:12; John 9:5 | `88c5e5cb8ef82749` |
| `I am the good shepherd` | John 10:11; John 10:14 | `ef59de282be38687` |
| `I am the vine` | John 15:5 | `654f22efb91fba88` |
| `my sheep hear my voice` | John 10:27 | `02a14899ed4b8df6` |
| `the good shepherd` | John 10:11; John 10:14 | `ef59de282be38687` |

One more paraphrase of my choosing — `the truth shall set you free` against the
corpus's `the truth will set you free` — is not a quotation on either tree: the
arm finds no row and the ranked path answers it (`These are the verses in
Scripture that match for shall.`). Its packet oscillates between two eight-verse
sets on **both** trees across repeated runs (before: `33930c65…`, `67a4cf73…`,
`67a4cf73…`; after: `33930c65…`, `67a4cf73…`, `33930c65…`), which is
pre-existing nondeterminism in a broad unordered `shall` read, not this change.
**Corrected 2026-12-08:** `readStoredVerses` now carries a total order
(`reference`, `created_at`, `id`), so the window is fixed; re-measured, the
question is **3/3 `33930c65cda27921`**. See "A capped read is deterministic
(fixed 2026-12-08)" below.

### The ten ranking guards

Byte-identical on every compared field (one process per question). Hashes are
the after-run; the before-run matched for each. They are also the hashes the
audit above recorded.

| # | question | reference | passage sha | cross-refs | lexicon sha |
| ---: | --- | --- | --- | --- | --- |
| 1 | `Why does God allow suffering in the world?` | James 5:10; Hebrews 2:9; Philippians 3:10; Job 2:13; 1 Peter 4:13; 2 Corinthians 1:5; 2 Peter 2:13; 2 Timothy 3:11 | `35e25d5acdf568b0` | 6 / `bd33f4301c887308` | `382d2ae4ae8e94cd` |
| 2 | `I feel anxious all the time` | 1 Corinthians 7:34; Jeremiah 38:19; 1 Samuel 10:2; Joshua 22:24; Isaiah 35:4; Matthew 6:31; Philippians 4:6; 2 Kings 4:13 | `c37ad3086ae95042` | 6 / `3d26b11bf2fe42b2` | `f59ebc856cd90bd2` |
| 3 | `Tell me about Jesus` | John 18:37; 2 Corinthians 1:19; Mark 10:21; 1 Thessalonians 4:14; 1 John 5:1; Acts 10:48; Matthew 16:24; Luke 7:22 | `457561d6d217321b` | 6 / `ef4498b22efe93b6` | `3d5688e9d9fb31f7` |
| 4 | `How can I find rest?` | Matthew 11:29; Ruth 1:9; Job 3:17; Proverbs 21:16; Jeremiah 6:16; Psalms 55:6; Jeremiah 31:2 | `f6fc35524de00eb7` | 6 / `c3067b2b6c026516` | `6b6db39fdfb0ec72` |
| 5 | `the Holy Spirit` | Luke 1:35; Acts 13:2; Luke 2:26; Matthew 1:20; John 14:26; Acts 9:17; 1 Corinthians 6:19; Mark 12:36 | `5fb8c6756c7f3f20` | 6 / `d5eb610ed65aa9ec` | `ea0c20ed14094e69` |
| 6 | `burnt offering` | 1 Chronicles 16:40; Judges 13:23; Exodus 32:6; 1 Samuel 13:9; Genesis 22:3; 1 Kings 18:38; 2 Chronicles 29:27; Judges 21:4 | `c7d0584f181bbe01` | 6 / `c54064de52810a39` | `d9b6ba9a30f9b9ba` |
| 7 | `What does dianoia mean?` | — | `e3b0c44298fc1c14` | 0 / `e3b0c44298fc1c14` | `a93e8751c82bfb6f` |
| 8 | `What does reshit mean?` | — | `e3b0c44298fc1c14` | 0 / `e3b0c44298fc1c14` | `5de384529ec9a439` |
| 9 | `What does hesed mean?` | — | `e3b0c44298fc1c14` | 0 / `e3b0c44298fc1c14` | `562faf08395ee091` |
| 10 | `What does John 1:14 say about the Word becoming flesh?` | John 1:14 | `f9b5787826f402fa` | 6 / `3e5f1e320c293199` | `3ba95c38cf26125f` |

**Guards 4-6 and the pre-filter, explicitly.** Guard 4 has no phrase to read
(`how` ends the run at position 0) and moves no read; asked bare, `find rest` is
**7** literal rows. Guard 5 reads `the holy spirit` (90 rows, 6 fetched) and
then `holy spirit` (**94**), both over the ceiling, so it never reaches its
pre-filter (`holy spirit`, the same 94-row query). Guard 6 reads `burnt
offering` (**269** literal rows, 6 fetched) and gives up; its pre-filter would be
the same `burnt offering` query. No guard pays a new read.

### Tests and gates

- `tests/services/exact-quote.test.ts` grows 8 → 15: the normalisation rule, the
  "folds punctuation but never a word" boundary (both paraphrases), the three
  pre-filter shapes, and `TOPIC_QUOTE_PRE_FILTER_CAP = 40` pinned above every
  measured window and far above the ceiling.
- `tests/services/study-topic-passage.test.ts` grows 49 → 57: the two punctuated
  quotations, `money is the root of all evil` (with a decoy row that prints the
  pre-filter's `all evil` and is still refused), the `the truth shall set you
  free` paraphrase, and the over-fire controls `the Lord is my shepherd`,
  `love your enemies`, `I can do all things`, `God is not unjust`, plus
  `burnt offering` with six stored rows of which three print the plural — the
  regression test for the word-boundary experiment, which fails if containment is
  tightened to a boundary test.
- No existing test was changed or removed.
- `npx tsc --noEmit` clean.
- `npx vitest run` **4,978 tests in 334 files** (baseline 4,963 in 334; +15,
  no new file).
- `npm run lint` **57 errors / 242 warnings**, the baseline, none in a touched
  file.
- `npx vitest run tests/seo/` **154**.

### Found, not fixed

- **An internal apostrophe still cannot be matched.** `quoteTokens` keeps it but
  `readStoredVerses`' `safeLikeTerm` turns it into a space, and
  `exactQuotePreFilter` returns nothing for a single-word content run, so
  `God's love` reads `god s love` and finds no row. This is the same failure the
  literal arm always had; the punctuation fix did not widen it, and fixing it
  would mean changing the shared SQL term sanitiser.
- **The pre-filter window can under-read a crowded AND.** It is capped at 40
  rows and the read is unordered, so a quotation whose content words are all
  separated by glue *and* whose combined query returns hundreds of rows can be
  missed. It can only fall through to ranking; it cannot fire on a verse the
  comparison did not confirm. `way`/`truth`/`life` is 1 row and `lord`/
  `shepherd` is 35, so the measured cases are comfortably inside the window.
  **Corrected 2026-12-08:** the read is no longer unordered — it is ordered by
  `reference, created_at, id` — so this window is now the same on every
  process. The cap can still under-read a crowded AND, and the
  `quoteReadIsComplete` refusal is what keeps a read at its cap from being
  rarity evidence.
  **Corrected 2026-12-08:** the last sentence of that paragraph was false. A
  window at its cap *can* fire, because containment was a plain substring and
  the rarity test was applied to whatever page came back; `the son of man`
  fired on five rows of a 204-row phrase and certified two `son of Manasseh`
  genealogies as the reader's quotation. A read at its cap is now refused
  outright, and containment is word-boundary. See "Substring matches are not
  quotations (fixed 2026-12-08)" below.
- **Plain substring containment would credit a rare plural.** `burnt offerings`
  contains `burnt offering`; the ceiling is what keeps that from firing (269
  rows). A phrase that prints once in the singular and once in the plural would
  be served with the plural verse as well. Not observed in the measured
  quotations, and the alternative (a word-boundary test) is measured to move
  guard 6.
- **`the truth shall set you free`'s ranked packet is nondeterministic**, on
  both trees, because a broad `shall` read has no `order` and the candidate cap
  truncates an arbitrary row set. Pre-existing, recorded here because it was
  measured during this pass.
  **Corrected 2026-12-08:** the broad read is now ordered, and the question is
  **3/3 `33930c65cda27921`** in fresh processes. See "A capped read is
  deterministic (fixed 2026-12-08)" at the end of this file.
## A lexical cue can refuse a quotation (found 2026-12-08, not fixed)

`quoteTopicPassage` refuses before it reads when `hasLexicalCue(question)`
matches, because a word lookup's answer is the entry rather than a passage.
That guard is right for `What does the bread of life mean?`, but it is a
question-shape test, not a claim about the text, so it also refuses a
quotation that merely contains a cue word.

Measured on `a65eb6d`, one process per question:

| question | `hasLexicalCue` | result |
| --- | --- | --- |
| `the word became flesh` | **true** (`word`) | `null`, `No passage text or word entry is available for this question.` |
| `the Lord is my light` | false | Psalms 27:1 |
| `faith without works is dead` | false | James 2:26 |

John 1:14 reads `And the Word became flesh and dwelt among us, ...`, so the
stored text prints the phrase the reader typed and the arm is not reached.

Two probes in the same run are **correct** refusals and are recorded so nobody
"fixes" them: `a soft answer turns away wrath` falls through because Proverbs
15:1 prints `A gentle answer`, and `put on the whole armor of God` falls through
because Ephesians 6:13 prints `the full armor of God`. A paraphrase is not a
quotation, and the arm is built not to shorten one into a match.

**Why this is not fixed here.** The narrow fix is to let an exact rare quote win
over the lexical-cue refusal, since the arm's own run rule already refuses the
lookup shapes: `What does the word Romans mean?` cannot start a run at `what`,
and `the word prodigal mean` builds `the word prodigal`, which matches no row
and falls through. But `hasLexicalCue` gates every lexicon route, and the
`Laudem`/`G4514` class of defect is what happens when a lexicon gate is widened
carelessly, so the change is not made unattended. The shape to try is: run the
literal and pre-filter reads first, and let a ceiling-clearing exact match return
before the cue refusal is applied -- never the reverse, and never by loosening
`hasLexicalCue` itself.

## The cue refusal yields to an exact quotation (fixed 2026-12-08)

The section above recorded this as found-not-fixed. It is now fixed, and the
change is local to `quoteTopicPassage`: `hasLexicalCue` itself does not move, so
every other lexicon path in the app keeps the gate it had.

### The defect, re-measured on `02e27ce`

One process per question, `scripts/pastoral-retrieval-probe.ts "<question>" AIV`,
before any change:

| question | `hasLexicalCue` | before |
| --- | --- | --- |
| `the word became flesh` | true (`word`) | `null`, `No passage text or word entry is available for this question.` |
| `the Word became flesh` | true (`word`) | same |
| `In the beginning was the Word` | true (`word`) | same |
| `What does the bread of life mean?` | true (`mean`) | `null`, same note |
| `the root of Jesse` | true (`root`) | `null`, same note |

### The fix: reads first, the refusal only for a lookup shape

`quoteTopicPassage` no longer returns on the cue. It reads the literal phrase
and, on a literal miss, the pre-filter exactly as before; a phrase that clears
the ceiling is a quotation. The refusal is reached **after** that read and only
when the question asks what a word or phrase *means*:

```
const lexicalCue = hasLexicalCue(question)
const lookup = lexicalCue && asksWhatAWordMeans(question)
...
if (hits.length > TOPIC_QUOTE_RARITY_CEILING) continue
if (lookup) return null   // the entry is the answer, not the verse
```

`asksWhatAWordMeans` (`study-context.ts`, exported for the test) is the whole
safety margin and is a closed list of the meaning-asking frames:

| pattern | covers |
| --- | --- |
| `\bmean(?:s|ing|ings)?\b` | `what does X mean`, `which word means …`, `the meaning of …` |
| `\bdefin(?:e|es|ed|ing|ition|itions)\b` | `define X`, `the definition of X` |
| `\btranslat(?:e|es|ed|ing|ion|ions)\b` | `translate X`, `the translation of X` |
| `\bin\s+(?:hebrew|greek|aramaic|latin)\b` | `the word for love in Hebrew` |

The interrogative `what/which does|do|is|are … mean` frame named in the brief is
subsumed by the bare `mean` pattern, so it is not a second regex: the phrase
`mean` is what makes the frame a lookup, and `hasLexicalCue` already treats it
that way. Deliberately absent: a bare cue word (`word`, `root`, `trace`,
`gloss`, `strong's`), which is what a quotation carries, and the generic
question frames (`what is`, `tell me about`), which every question uses.

The gate is `lexicalCue && asksWhatAWordMeans`, not `asksWhatAWordMeans` alone,
because the refusal it replaces was only ever a lexical-cue refusal and
`hasLexicalCue` must keep deciding what counts as a cue. A meaning question with
no cue was already not refused and is not refused now.

**The read runs first, so the discriminator has to be real, and it is.**
`What does the bread of life mean?` cannot reach the read at all — `what` is not
a phrase word, so `exactQuotePhrases` returns `[]` — which means the question
seen in the brief proves nothing about the discriminator on its own. The case
that does is `bread of life meaning`: its run starts at `bread`, builds the rare
phrase `bread of life` (2 stored rows), and clears the ceiling. Measured after:
`bread of life meaning` → `null`, because the lookup gate refuses the match the
read had already confirmed. That is the regression a careless fix makes, and it
is pinned in `tests/services/study-topic-passage.test.ts`.

### The run rule had to admit one stop word

The brief's "same `exactQuotePhrases` run rules" is not quite achievable: `word`
is in `STOP_WORDS` (it is not a lexicon term), so `the word became flesh` built
**no phrase at all** — the run broke at its second word and the arm returned
before any read. `exactQuotePhrases` therefore gained one narrow exception,
`QUOTE_STOP_PASS = new Set(['word'])`: a listed stop word may sit *inside* a run
but may not qualify one, so `the word became flesh` is a phrase while `word` and
`the word` still return `[]`, and `word` stays out of the pre-filter's content
words (`exactQuotePreFilter('the word became flesh')` is `became flesh`). The
list is one word because one is measured; the next addition must be justified by
a quotation that requires it.

### The verification set

Before on `02e27ce`, after on the changed tree, one process per question. Every
row compares all five fields: reference, note, passage sha, cross-reference
count + sha, lexicon sha.

**Must fix — quotation wins:**

| question | before | after |
| --- | --- | --- |
| `the word became flesh` | `null` | **John 1:14** — `The passage is John 1:14, which prints the words you quoted.` |
| `the Word became flesh` | `null` | **John 1:14** — identical to the row above |
| `In the beginning was the Word` | `null` | **John 1:1** — same note shape |

**Must not move — lookup still wins (all five fields identical):**

| question | before and after |
| --- | --- |
| `What does the bread of life mean?` | `null` — the lookup shape, not the phrase rule, is what refuses it |
| `What does the word Romans mean?` | `null` (the bare-book note the pointer path gives), unchanged |
| `What does dianoia mean?` | guard 7, H/G1271 entry, no passage |
| `What does reshit mean?` | guard 8 |
| `What does hesed mean?` | guard 9 |
| `word` / `the word` | no phrase, no arm fire, no passage |
| `the word prodigal mean` | `null`, falls through |

**Byte-identical on all five fields:** the ten ranking guards (hashes below),
`the Lord is my shepherd` → Psalms 23:1, `love your enemies` → Matthew 5:44;
Luke 6:27; Luke 6:35, `I can do all things` → Philippians 4:13, `God is not
unjust` → Hebrews 6:10, `money is the root of all evil` → `null`, `my marriage is
falling apart` → the curated marriage set, and the eight already-served
quotations (`bread of life`, `lamb of God`, `light of the world`, `good
shepherd`, `vine`, `my sheep hear my voice`, `be still and know`, `I am the way
and the truth and the life`).

The two intended moves, field by field:

| question | reference | passage sha | cross-refs | lexicon sha |
| --- | --- | --- | --- | --- |
| `the word became flesh` before | — | `e3b0c44298fc1c14` | 0 / `e3b0c44298fc1c14` | `e3b0c44298fc1c14` |
| `the word became flesh` after | John 1:14 | `52222c30ea1c2003` | 6 / `700bfb634db7e7c8` | `05da95f6df5c198e` |
| `the Word became flesh` after | John 1:14 | `52222c30ea1c2003` | 6 / `700bfb634db7e7c8` | `05da95f6df5c198e` |
| `In the beginning was the Word` before | — | `e3b0c44298fc1c14` | 0 / `e3b0c44298fc1c14` | `e3b0c44298fc1c14` |
| `In the beginning was the Word` after | John 1:1 | `0dff7c1187b9ccaf` | 6 / `700bfb634db7e7c8` | `17b461627e06ab6d` |

The lexicon slice becomes chapter vocabulary once a passage exists (John 1 for
both John rows), which is the shape every served quotation packet already has.

### The ten ranking guards

Byte-identical on every compared field, one process per question. The hashes are
the after-run and are the numbers the two sections above recorded.

| # | question | reference | passage sha | cross-refs | lexicon sha |
| ---: | --- | --- | --- | --- | --- |
| 1 | `Why does God allow suffering in the world?` | James 5:10; Hebrews 2:9; Philippians 3:10; Job 2:13; 1 Peter 4:13; 2 Corinthians 1:5; 2 Peter 2:13; 2 Timothy 3:11 | `35e25d5acdf568b0` | 6 / `bd33f4301c887308` | `382d2ae4ae8e94cd` |
| 2 | `I feel anxious all the time` | 1 Corinthians 7:34; Jeremiah 38:19; 1 Samuel 10:2; Joshua 22:24; Isaiah 35:4; Matthew 6:31; Philippians 4:6; 2 Kings 4:13 | `c37ad3086ae95042` | 6 / `3d26b11bf2fe42b2` | `f59ebc856cd90bd2` |
| 3 | `Tell me about Jesus` | John 18:37; 2 Corinthians 1:19; Mark 10:21; 1 Thessalonians 4:14; 1 John 5:1; Acts 10:48; Matthew 16:24; Luke 7:22 | `457561d6d217321b` | 6 / `ef4498b22efe93b6` | `3d5688e9d9fb31f7` |
| 4 | `How can I find rest?` | Matthew 11:29; Ruth 1:9; Job 3:17; Proverbs 21:16; Jeremiah 6:16; Psalms 55:6; Jeremiah 31:2 | `f6fc35524de00eb7` | 6 / `c3067b2b6c026516` | `6b6db39fdfb0ec72` |
| 5 | `the Holy Spirit` | Luke 1:35; Acts 13:2; Luke 2:26; Matthew 1:20; John 14:26; Acts 9:17; 1 Corinthians 6:19; Mark 12:36 | `5fb8c6756c7f3f20` | 6 / `d5eb610ed65aa9ec` | `ea0c20ed14094e69` |
| 6 | `burnt offering` | 1 Chronicles 16:40; Judges 13:23; Exodus 32:6; 1 Samuel 13:9; Genesis 22:3; 1 Kings 18:38; 2 Chronicles 29:27; Judges 21:4 | `c7d0584f181bbe01` | 6 / `c54064de52810a39` | `d9b6ba9a30f9b9ba` |
| 7 | `What does dianoia mean?` | — | `e3b0c44298fc1c14` | 0 / `e3b0c44298fc1c14` | `a93e8751c82bfb6f` |
| 8 | `What does reshit mean?` | — | `e3b0c44298fc1c14` | 0 / `e3b0c44298fc1c14` | `5de384529ec9a439` |
| 9 | `What does hesed mean?` | — | `e3b0c44298fc1c14` | 0 / `e3b0c44298fc1c14` | `562faf08395ee091` |
| 10 | `What does John 1:14 say about the Word becoming flesh?` | John 1:14 | `f9b5787826f402fa` | 6 / `3e5f1e320c293199` | `3ba95c38cf26125f` |

### Cost

A cue-bearing question that is not a lookup now pays the arm's reads before
falling through: at most three candidate phrases, each one literal read of
`ceiling + 1` rows, plus a 40-row pre-filter on a literal miss. `the word of God`
is the measured worst case in the set — `%the word of god%` is far over the
ceiling, two shorter candidates are tried, and it still returns `null` — and it
costs **171–177 ms** against 8 ms before (single process, warm). `the word`,
`word` and every `what does … mean` lookup pay nothing, because their run never
starts or their phrase is one word. The fix rows measure 678–826 ms warm
(`the word became flesh` → John 1:14 in three runs), in the same band as the
ranked packets they sit beside; one first run measured 4,858 ms on a cold
connection and is not a comparable number.

### Tests and gates

- `tests/services/exact-quote.test.ts` grows 15 → 19: the stop-word pass-through
  (`the word became flesh` is a phrase, `word` and `the word` are not, the
  pre-filter is `became flesh`), and the lookup-shape list pinned as data on
  both sides (nine meaning questions true, eight cue-bearing quotations false,
  and `bread of life meaning` building a rare phrase that the gate then refuses).
- `tests/services/study-topic-passage.test.ts` grows 57 → 61: John 1:14 for
  `the word became flesh`, John 1:14 for the capitalised spelling, John 1:1 for
  the longer clause, and `What does the bread of life mean?` plus
  `bread of life meaning` staying a lookup with no passage.
- No existing test was changed or removed.
- `npx tsc --noEmit` clean.
- `npx vitest run` **4,986 tests in 334 files** (baseline 4,978 in 334; +8).
- `npm run lint` **57 errors / 242 warnings**, the baseline, none in a touched
  file.
- `npx vitest run tests/seo/` **154**.

### Found, not fixed

- **`the root of Jesse` moved, and should have.** `root` is a lexical cue and
  the question asks no meaning, so the arm now reads `the root of Jesse` and
  serves **Isaiah 11:10; Romans 15:12** (both print it). It is outside the
  verification set, it is a genuine exact quotation, and it is recorded because
  it is the first measured example of the class the fix intends: any cue word
  (`word`, `root`, `trace`) can now sit in a quotation.
- **`the word of God` is still `null`.** The phrase is far over the rarity
  ceiling (hundreds of rows), so it remains a topic with no passage rather than a
  quotation. That is the ceiling doing its job, not a miss.

  **Corrected 2026-12-08.** "Hundreds of rows" is wrong and the reason is not
  the ceiling at all: `the word of god` is **44** rows and `the son of god` is
  **39**, over the ceiling of five but not "far over". The phrase returns
  `null` because `topicRetrievalTerms` keeps none of its words (`word` is a stop
  word, `of`/`the` are function words, and three-letter `god`/`son` are dropped
  unless in `TOPIC_SHORT_WORDS`), so the packet has no terms to pack. Measured
  and recorded in "Substring matches are not quotations" below; not fixed,
  because widening the selector is a global change and the guards would have to
  be re-measured.
- **`define hesed` is still a topical packet.** `define` is a meaning shape but
  not a `hasLexicalCue` word (the cue list has `definition`, not `define`), and
  the gate is `lexicalCue && asksWhatAWordMeans`, so the arm still runs and the
  ranked path answers. Widening it would mean editing `hasLexicalCue`, which
  this pass was told not to do; the class is `Laudem`/`G4514` and deserves its
  own measurement.

## Substring matches are not quotations (fixed 2026-12-08)

The arm built in this audit had a false-certification class the earlier passes
did not measure. `the son of man` served five verses and the note said they
print the words the reader quoted. Two of them do not:

- `1 Kings 4:13` — `… he had the villages of Jair **the son of Manasseh** …`
- `1 Chronicles 7:17` — `… son of Machir, son of **Manasseh**.`

The comparison was a plain substring (chosen so `burnt offering` could match
`burnt offerings`), so `son of man` is "contained" in a proper name. The note
then certified a false claim about the text — the class of defect this project
treats as the worst kind.

### The defect, re-measured on `21c0aa9`

One process per question,
`node --env-file=.env.local node_modules/tsx/dist/cli.mjs
scripts/pastoral-retrieval-probe.ts "<question>" AIV`:

| question | before | fields |
| --- | --- | --- |
| `the son of man` | `1 Kings 4:13; 1 Chronicles 7:17; Daniel 7:13; Daniel 8:17; Acts 7:56` — `The passage is …, which print the words you quoted.` | passage `a4f25159d8776fb9`, cross-refs `6/e50820adf26361df`, lexicon `1764a703cc2d6e4a` |
| `son of man` | the same five rows, or `null` — the answer depends on which page the unordered read returns | — |

`son of man` was reproduced at the same five rows in four consecutive isolated
processes on a `21c0aa9` worktree, and the same 37-question before-run answered
it `null` in another process sequence: the window is unordered, so the same
question has more than one answer. That is the second cause.
**Corrected 2026-12-08:** the window is no longer unordered. The substring
defect below is closed by word-boundary containment and the read-at-cap
refusal, and with the read ordered `son of man` is **3/3 `null`** in three
fresh processes, i.e. one answer rather than two. See "A capped read is
deterministic (fixed 2026-12-08)".

Counts, measured 2026-12-08 on `cached_translations` (`ui_language = 'en'`,
`translation_style = 'theological'`, `generation_mode = 'auto'`), literal
`%phrase%` containment and the word-boundary count over the same rows:

| phrase | literal rows | word-boundary rows | substring-only |
| --- | ---: | ---: | ---: |
| `son of man` | 204 | **193** | 11 |
| `the son of man` | 94 | **89** | 5 |
| `burnt offering` | 269 | **191** | 78 |
| `burnt offerings` | 84 | 84 | 0 |
| `word of god` | 49 | 49 | 0 |
| `the word of god` | 44 | 44 | 0 |
| `son of god` | 42 | 42 | 0 |
| `the son of god` | 39 | 39 | 0 |
| `find rest` | 7 | 7 | 0 |
| `holy spirit` | 94 | 94 | 0 |
| `the holy spirit` | 90 | 90 | 0 |

The 11 substring-only `son of man` rows are the `Manasseh` class; the 78
substring-only `burnt offering` rows are the plural. **The 94 real occurrences
of `the son of man` were dropped** and the note certified five rows, two of them
false.

### The two rules

1. **Containment is word-boundary.** `quoteTextContains` compares the
   normalised phrase against the normalised text padded with one space on each
   side — `(^| )phrase( |$)` — so `son of man` is not found in
   `son of Manasseh`. Punctuation and case still fold; nothing else does.
2. **A capped read is not evidence of rarity.** `quoteReadIsComplete(fetched,
   cap)` is `fetched < cap`. Both exact-quote reads now use the 40-row
   `TOPIC_QUOTE_PRE_FILTER_CAP`, and one that returns all 40 is refused and
   falls through exactly as an over-ceiling phrase does. The literal read's
   window was `ceiling + 1` (6 rows); six is not enough headroom, because
   `readStoredVerses` collapses a duplicate reference after the SQL limit —
   `Daniel 7:13` is stored twice — and `%son of man%` therefore answered a
   six-row request with five rows. Forty rows means a common phrase must lose 35
   rows to duplicates before it can look rare. A rare phrase returns only the
   rows it has, so every quotation that fired before still returns the same
   rows and the same packet.

The ceiling is unchanged at **5**; it was not raised and candidate generation
was not widened. `burnt offering` still refuses because 191 word-boundary rows
is far over the ceiling, and because its 40-row read is at its cap. Guard 6's
packet is byte-identical (below). No served quotation depended on an inflection:
all eighteen are byte-identical on all five fields.

### Before/after, one process per question

Before on `21c0aa9`, after on the changed tree. Every row compares reference,
note, passage sha, cross-reference count + sha and lexicon sha.

**The two changed questions:**

| question | reference | passage sha | cross-refs | lexicon sha |
| --- | --- | --- | --- | --- |
| `the son of man` before | 1 Kings 4:13; 1 Chronicles 7:17; Daniel 7:13; Daniel 8:17; Acts 7:56 | `a4f25159d8776fb9` | 6 / `e50820adf26361df` | `1764a703cc2d6e4a` |
| `the son of man` after | — | `e3b0c44298fc1c14` | 0 / `e3b0c44298fc1c14` | `e3b0c44298fc1c14` |
| `son of man` before | the same five, or `null` | — | — | — |
| `son of man` after | — (two after-runs, 37 questions each, identical) | `e3b0c44298fc1c14` | 0 / `e3b0c44298fc1c14` | `e3b0c44298fc1c14` |

The after-note is `No passage text or word entry is available for this
question.` — the truthful answer for a phrase whose subject terms the selector
keeps none of (`son` and `man` are three-letter words). Falling through to the
ranked path is the accepted outcome; a false certification is not.

**Every served quotation — identical on all five fields:**

| question | reference | passage sha | cross-refs | lexicon sha |
| --- | --- | --- | --- | --- |
| `I am the bread of life` | John 6:35; John 6:48 | `acc9b38e0e14e3bf` | 6 / `44726a1cb885a58f` | `a502260680b2e942` |
| `the lamb of God` | John 1:29; John 1:36 | `a5708be78c5c5679` | 6 / `700bfb634db7e7c8` | `b15fc29504d961f3` |
| `I am the light of the world` | John 8:12; John 9:5 | `88c5e5cb8ef82749` | 6 / `abde32d4c4abfa4e` | `6e31acf66f13c7b3` |
| `I am the good shepherd` | John 10:11; John 10:14 | `ef59de282be38687` | 6 / `d9fae9620f173041` | `74797e184ffc442f` |
| `I am the vine` | John 15:5 | `654f22efb91fba88` | 6 / `26380dac4ac7c867` | `740fd79378254595` |
| `my sheep hear my voice` | John 10:27 | `02a14899ed4b8df6` | 6 / `d9fae9620f173041` | `487dc812738ef513` |
| `the good shepherd` | John 10:11; John 10:14 | `ef59de282be38687` | 6 / `d9fae9620f173041` | `74797e184ffc442f` |
| `be still and know` | Psalms 46:10 | `26eb936aae814671` | 6 / `2eee52be9e61fa3a` | `10f41d6509699183` |
| `I am the way and the truth and the life` | John 14:6 | `fad72809d90aecac` | 6 / `37e37b39163a3010` | `3e587bfd0b55a6d9` |
| `the word became flesh` | John 1:14 | `52222c30ea1c2003` | 6 / `700bfb634db7e7c8` | `05da95f6df5c198e` |
| `In the beginning was the Word` | John 1:1 | `0dff7c1187b9ccaf` | 6 / `700bfb634db7e7c8` | `17b461627e06ab6d` |
| `the Lord is my shepherd` | Psalms 23:1 | `d180a74a8bb9eef0` | 6 / `87271d6f44fae0d2` | `55cd9a667563bd60` |
| `the Lord is my light` | Psalms 27:1 | `2b5e5ec9bd80ffcf` | 6 / `ddadad487e68de4d` | `fe0c05b990a4fb13` |
| `faith without works is dead` | James 2:26 | `d86bad92dfb0700c` | 6 / `98d0293ee011d87b` | `9a18360eacbfda36` |
| `God is not unjust` | Hebrews 6:10 | `0d52bf6350df416a` | 6 / `62a28da1688f91ef` | `9ed7139c97655f46` |
| `I can do all things` | Philippians 4:13 | `0a704205934c7b56` | 6 / `8118f6a0894b4e6a` | `0063c298dc6f06b7` |
| `love your enemies` | Matthew 5:44; Luke 6:27; Luke 6:35 | `c93dacd1fc6399fe` | 6 / `b72e0a60bce690ef` | `b79416041d32be11` |
| `the root of Jesse` | Isaiah 11:10; Romans 15:12 | `c3b0d6410c018561` | 6 / `7d764d2664553932` | `96e05efb3bbe7277` |

**Every control — identical on all five fields:**

| question | after |
| --- | --- |
| `What does the bread of life mean?` | `null` (lookup still wins) |
| `bread of life meaning` | `null` (lookup still wins over the 2-row phrase) |
| `money is the root of all evil` | `null` |
| `the word prodigal mean` | `null` |
| `my marriage is falling apart` | 1 Corinthians 7:11; Ephesians 5:25; Malachi 2:16; Matthew 19:6; Colossians 3:13; James 1:5; 1 Corinthians 13:4; Psalms 34:18 — `a4c568c0c7606f0a` |
| `the Holy Spirit` | Luke 1:35; Acts 13:2; Luke 2:26; Matthew 1:20; John 14:26; Acts 9:17; 1 Corinthians 6:19; Mark 12:36 — `5fb8c6756c7f3f20` |
| `burnt offering` | 1 Chronicles 16:40; Judges 13:23; Exodus 32:6; 1 Samuel 13:9; Genesis 22:3; 1 Kings 18:38; 2 Chronicles 29:27; Judges 21:4 — `c7d0584f181bbe01` |

**The ten ranking guards — identical on all five fields** (hashes are the
after-run; the before-run matched for each):

| # | question | reference | passage sha | cross-refs | lexicon sha |
| ---: | --- | --- | --- | --- | --- |
| 1 | `Why does God allow suffering in the world?` | James 5:10; Hebrews 2:9; Philippians 3:10; Job 2:13; 1 Peter 4:13; 2 Corinthians 1:5; 2 Peter 2:13; 2 Timothy 3:11 | `35e25d5acdf568b0` | 6 / `bd33f4301c887308` | `382d2ae4ae8e94cd` |
| 2 | `I feel anxious all the time` | 1 Corinthians 7:34; Jeremiah 38:19; 1 Samuel 10:2; Joshua 22:24; Isaiah 35:4; Matthew 6:31; Philippians 4:6; 2 Kings 4:13 | `c37ad3086ae95042` | 6 / `3d26b11bf2fe42b2` | `f59ebc856cd90bd2` |
| 3 | `Tell me about Jesus` | John 18:37; 2 Corinthians 1:19; Mark 10:21; 1 Thessalonians 4:14; 1 John 5:1; Acts 10:48; Matthew 16:24; Luke 7:22 | `457561d6d217321b` | 6 / `ef4498b22efe93b6` | `3d5688e9d9fb31f7` |
| 4 | `How can I find rest?` | Matthew 11:29; Ruth 1:9; Job 3:17; Proverbs 21:16; Jeremiah 6:16; Psalms 55:6; Jeremiah 31:2 | `f6fc35524de00eb7` | 6 / `c3067b2b6c026516` | `6b6db39fdfb0ec72` |
| 5 | `the Holy Spirit` | Luke 1:35; Acts 13:2; Luke 2:26; Matthew 1:20; John 14:26; Acts 9:17; 1 Corinthians 6:19; Mark 12:36 | `5fb8c6756c7f3f20` | 6 / `d5eb610ed65aa9ec` | `ea0c20ed14094e69` |
| 6 | `burnt offering` | 1 Chronicles 16:40; Judges 13:23; Exodus 32:6; 1 Samuel 13:9; Genesis 22:3; 1 Kings 18:38; 2 Chronicles 29:27; Judges 21:4 | `c7d0584f181bbe01` | 6 / `c54064de52810a39` | `d9b6ba9a30f9b9ba` |
| 7 | `What does dianoia mean?` | — | `e3b0c44298fc1c14` | 0 / `e3b0c44298fc1c14` | `a93e8751c82bfb6f` |
| 8 | `What does reshit mean?` | — | `e3b0c44298fc1c14` | 0 / `e3b0c44298fc1c14` | `5de384529ec9a439` |
| 9 | `What does hesed mean?` | — | `e3b0c44298fc1c14` | 0 / `e3b0c44298fc1c14` | `562faf08395ee091` |
| 10 | `What does John 1:14 say about the Word becoming flesh?` | John 1:14 | `f9b5787826f402fa` | 6 / `3e5f1e320c293199` | `3ba95c38cf26125f` |

**The `burnt offering` question, explicitly.** Counts: `burnt offering` 269
literal / 191 word-boundary, `burnt offerings` 84 / 84. Its literal read asks
for 40 rows, receives 40 (its cap), and refuses; the ranked packet is the same
eight rows as before. Every one of the six rows in
`tests/services/study-topic-passage.test.ts`'s fixture prints the singular at a
word boundary and one also prints the plural, so the packet test still expects
the ranked six — the count, not containment, is what refuses the arm.

### Cost

The literal window widened from 6 rows to 40 for a common phrase, and one
process per question stayed in the same band: `the Holy Spirit` 1,330 → 1,510
ms, `burnt offering` 1,762 → 1,687, `How can I find rest?` 1,298 → 1,010, and
the quotation questions 597–1,351 → 652–1,283. A rare phrase returns only its
1–3 rows, so the arm's request count and payload are unchanged for a quotation.
`the son of man` is *faster* (1,380 → 410 ms) because it now refuses on a
capped read rather than building a packet.

### Tests and gates

- `tests/services/exact-quote.test.ts` grows 19 → 24: the boundary rule and the
  two measured false-positive shapes, the deliberate plural refusal with the
  191/84 counts, and `quoteReadIsComplete` under and at a cap (strict `<`).
- `tests/services/study-topic-passage.test.ts` grows 61 → 63: `the son of man`
  and `son of man` serve no genealogy and no passage at all (the fixture stores
  `Daniel 7:13` twice, as the corpus does), and a 40-row `be still` pre-filter
  window refuses to fire on the one row that prints the whole phrase. No
  existing test was changed or removed (the burnt-offering fixture keeps its
  six rows and its ranked-six assertion, with the comment corrected).
- All seven new tests fail on a `21c0aa9` worktree (5 in the exact-quote suite,
  2 in the packet suite) and pass after; the other 80 pass on both trees.
- The Supabase stub now honours `limit` and answers `count: 'exact'` head reads,
  so the tests exercise a capped read as a page rather than as the whole table.
- `npx tsc --noEmit` clean.
- `npx vitest run` **4,993 tests in 334 files** (baseline 4,986 in 334; +7).
- `npm run lint` **57 errors / 242 warnings**, the baseline, none in a touched
  file.
- `npx vitest run tests/seo/` **154**.

### Found, not fixed

- **`the word of God` and `the son of God` were `null` (fixed 2026-12-08).**
  The reason recorded here was right and the conclusion drawn from it was wrong:
  `topicRetrievalTerms` drops `word` (a stop word), `of` and `the`, and
  three-letter words are dropped unless in `TOPIC_SHORT_WORDS`, so `son`, `god`
  and `man` are dropped too and `topicQueries` returns `[]` for both phrases.
  The fix does **not** widen the global selector — that is what this bullet
  correctly refused — it adds an empty-plan fallback carrying one curated
  last-resort subject, so every question that already had a term keeps its
  exact plan. See "A question whose only subject is a dropped short word
  (fixed 2026-12-08)" below.
- **`son of man` and `the son of man` return no passage at all.** The truthful
  "No passage text or word entry is available" note is the accepted outcome for
  a phrase the arm must not certify and the selector keeps no terms for. The
  empty-plan fallback measured `son` as a candidate anchor and **refused it**:
  an eight-verse packet of genealogies and narrative mentions (`Exodus 1:22`,
  `1 Chronicles 15:15`, `1 Samuel 14:1`, `Luke 24:7`), which is worse than
  `null` for a phrase whose reader means the title. This section stays the
  record that the arm must not be the thing that answers them.
- **The arm is still a literal reader for an apostrophe.** Unchanged from the
  punctuation pass: `God's love` reads `god s love` and finds no row.

## A question whose only subject is a dropped short word (fixed 2026-12-08)

`Found, not fixed` above recorded that `the word of God` and `the son of God`
answer with nothing, that the cause is term selection and not the rarity
ceiling, and that fixing it "means changing the global selector, which was
refused here because it would move the guards". The refusal of a *word-list*
edit was right. The conclusion that no other fix existed was wrong, and this
section closes the defect without touching a list `isTopicTerm` reads.

### The defect, re-measured on `eda1b4a`

Probe: `node --env-file=.env.local node_modules/tsx/dist/cli.mjs
scripts/pastoral-retrieval-probe.ts "<question>" AIV`, one process per question.
The five fields are reference, note, passage sha, cross-reference count + sha
and lexicon sha.

| question | before | note |
| --- | --- | --- |
| `Tell me about God` | — | `No passage text or word entry is available for this question.` |
| `the son of God` | — | the same |
| `the word of God` | — | the same |
| `Who is God?` | 2 Samuel 22:32 | `The passage is 2 Samuel 22:32, which prints the words you quoted.` |
| `Does God love me?` | eight `love` verses | `These are the verses in Scripture that match for love.` |
| `Tell me about Jesus` | eight `jesus` verses | guard 3 |

The cause is entirely in `topicRetrievalTerms`, and no retrieval is involved:

- `word` is a `STOP_WORDS` member;
- `the`, `of` and `about` are function words and `tell`/`me` are
  `TOPIC_LIGHT_WORDS`;
- `god`, `son` and `man` are three letters, and `isTopicTerm` requires four
  unless the word is in `TOPIC_SHORT_WORDS`, which is exactly
  `{die, sin, joy}`.

So `topicQueries('Tell me about God')` is `[]`, the plan is
`{ phrase: null, fallbacks: [] }`, no query is built and nothing packs. The
same three questions are the plainest in the product, and the reader is told no
passage or word entry exists for any of them.

### Why the fix is not a word-list entry

Putting `god` into `TOPIC_SHORT_WORDS` (or any list `isTopicTerm` reads) is
wrong for the reason the earlier pass gave: those lists apply to **every** plan,
so the change would add a term to questions that already have one and the ten
ranking guards would then have to be re-measured question by question. The
safety property should be structural instead. The fix fires only when the plan
is **empty**, so every question with a term keeps its exact plan — and therefore
its exact packet — by construction rather than by re-tuning.

Two more conditions are part of the rule, not the caller's housekeeping:

- it runs only after every existing arm for an empty plan has missed
  (`missPath()` — the curated story/event subject and the exact-quote arm —
  then `classifierTopicPassage`), so a question any arm already answers cannot
  change;
- a question that asks what a word or phrase *means* is refused before a name
  is chosen (`asksWhatAWordMeans`, the same discriminator the exact-quote arm
  applies). `What does the word god mean?` and `the definition of god` stay
  lookups.

### The constant and the preference order

```ts
export const TOPIC_LAST_RESORT_SUBJECTS = ['god'] as const
```

consulted by exactly one function, `lastResortSubject(question)`, which returns
the first listed name the question prints or `null`. The order was decided by
measurement, in this order:

- **`lord`, `father`, `christ`, `jesus` need no entry.** They are four letters
  or more and not light words, so the selector already admits them: `Tell me
  about Jesus` plans `jesus` (guard 3) and `Tell me about the Lord` plans
  `lord`. An entry for any of them would be dead code.
- **`god` is dropped and is admitted.** It is the only three-letter divine name
  whose packet was a reading rather than a mention sweep.
- **`son` was measured and refused.** A `son` plan was built and probed before
  the constant was written. Measured 2026-12-08 on this tree, `the son of man`
  served:

  | reference | stored text, opening |
  | --- | --- |
  | `Exodus 1:22` | `Every son that is born you shall cast into the river, but every daughter you shall keep alive.` |
  | `1 Chronicles 15:15` | `the sons of Levi lifted up the ark of God, just as Moses had commanded … carrying it upon their shoulders with the poles` |
  | `1 Samuel 14:1` | `Jonathan, the son of Saul, said to the young man who carried his armor` |
  | `Luke 24:7` | `the Son of Man must be delivered into the hands of sinful men and be crucified` |
  | `Genesis 21:3` | `Abraham called the name of his son who was born to him, whom Sarah bore, Isaac` |
  | `1 Kings 1:36` | `Benaiah son of Jehoiada answered the king` |
  | `2 Kings 14:6` | `the sons of the assassins he did not put to death` |
  | `Mark 2:14` | `he saw Levi the son of Alphaeus sitting at the tax booth` |

  under `These are the verses in Scripture that match for son.` That is a
  genealogy-and-mention sweep, and it is the packet a reader asking about the
  Son of Man must never receive. It is worse than the truthful `null` the phrase
  answers after `21c0aa9`, so `son` is not admitted and the test pins the
  refusal as data (`TOPIC_LAST_RESORT_SUBJECTS` equals `['god']`, and
  `lastResortSubject` is `null` for `the son of man`, `son of man` and
  `Tell me about the son`).
- **The preference order is therefore `god` first and only.** `the son of God`
  and `the word of God` both print `god`, so the anchor is `god` — not `son` —
  and their packet is the same reading a `god` question gets.

`What is God like?` was checked as a near neighbour and is **not** answered by
this path: its plan keeps the word `like`, so the plan is not empty and the
fallback never runs. It is recorded under `Found, not fixed` below.

### Before/after, one process per question

| question | reference | note | passage sha | cross-refs | lexicon sha |
| --- | --- | --- | --- | --- | --- |
| `Tell me about God` before | — | `No passage text or word entry is available for this question.` | `e3b0c44298fc1c14` | 0 / `e3b0c44298fc1c14` | `e3b0c44298fc1c14` |
| `Tell me about God` after | Romans 1:19; 2 Chronicles 34:23; Deuteronomy 10:17; Job 27:11; Isaiah 45:15; Job 36:26; Psalms 25:5; Jeremiah 23:23 | `These are the verses in Scripture chosen for your situation.` | `91d64df2742f9ce2` | 6 / `a53cd9a9d4fd3110` | `e26d5e029e309810` |
| `the son of God` before | — | `No passage text or word entry is available for this question.` | `e3b0c44298fc1c14` | 0 / `e3b0c44298fc1c14` | `e3b0c44298fc1c14` |
| `the son of God` after | 1 John 3:9; 1 Chronicles 11:19; Acts 2:36; 1 Thessalonians 4:14; Galatians 4:4; 1 Corinthians 8:5; 1 Peter 5:10; 1 Samuel 20:12 | `These are the verses in Scripture that match for god.` | `7d06adf4aed29736` | 6 / `eebe86c9df44708d` | `34070bba1acc4483` |
| `the word of God` before | — | `No passage text or word entry is available for this question.` | `e3b0c44298fc1c14` | 0 / `e3b0c44298fc1c14` | `e3b0c44298fc1c14` |
| `the word of God` after | the same eight references as `the son of God` | `These are the verses in Scripture that match for god.` | `7d06adf4aed29736` | 6 / `eebe86c9df44708d` | `34070bba1acc4483` |

Both after-rows were reproduced twice in fresh processes with identical
hashes. `Tell me about God` costs **4.9–7.4 s** and the other two **1.6–2.4 s**
(against 0.4–0.7 s for the previous `null`), because `god` is a common word: its
candidate pool exceeds the sweep cut, so the semantic arm chooses the packet and
`Tell me about God` also pays one classifier round. Recorded, not tuned — the
scope of this pass is the empty answer, not the cost of the commonest question.

### Every verse served, checked against the stored text

`the son of God` / `the word of God` (`god` anchor, eight rows):

| reference | stored AIV text |
| --- | --- |
| `1 John 3:9` | Everyone who has been born of God does not practice sin, because His seed remains in him; and he is not able to keep on sinning, because he has been born of God. |
| `1 Chronicles 11:19` | And he said, 'Far be it from me, my God, that I should do this! Shall I drink the blood of these men who risked their lives? …' |
| `Acts 2:36` | Therefore let all the house of Israel know assuredly that God has made this Jesus, whom you crucified, both Lord and Christ. |
| `1 Thessalonians 4:14` | For if we believe that Jesus died and rose again, so also God will bring with him those who have fallen asleep through Jesus. |
| `Galatians 4:4` | But when the fullness of time had come, God sent forth his Son, born of a woman, born under the law, |
| `1 Corinthians 8:5` | For even if there are so-called gods, whether in heaven or on earth (as indeed there are many gods and many lords), |
| `1 Peter 5:10` | And the God of all grace, who called you into His eternal glory in Christ Jesus, after you have suffered a little while, will Himself restore you… |
| `1 Samuel 20:12` | And Jonathan said to David, 'By the LORD, the God of Israel, when I have sounded out my father about this time tomorrow…' |

Every row prints `God`/`gods` as a word, and none is a genealogy. The weakest
row is `1 Corinthians 8:5`, which is about "so-called gods" rather than the God
of Israel; it is a real occurrence of the anchor and a reader is not misled by
it, but it is recorded as the packet's weakest member.

`Tell me about God` (semantic arm, eight rows):

| reference | stored AIV text |
| --- | --- |
| `Romans 1:19` | Because what is known about God is plain to them, for God has made it clear to them. |
| `2 Chronicles 34:23` | And she said to them, "Thus says the LORD, the God of Israel: Tell the man who sent you to me, |
| `Deuteronomy 10:17` | For the LORD your God, He is God of gods and Lord of lords, the great, mighty, and awesome God who shows no partiality and accepts no bribe. |
| `Job 27:11` | I will teach you by the hand of God; what is with the Almighty I will not conceal. |
| `Isaiah 45:15` | Truly, You are a God who hides Himself, O God of Israel, the Savior. |
| `Job 36:26` | Behold, God is great beyond our knowing; the number of His years is unsearchable. |
| `Psalms 25:5` | Guide me in Your truth and teach me, for You are the God of my salvation; for You I wait all the day long. |
| `Jeremiah 23:23` | "Am I a God who is near," declares the LORD, "and not a God who is far off?" |

### What did not move

42 questions, one process each, before on a `eda1b4a` worktree and after on the
changed tree, comparing all five fields: **38 of 42 identical**, and the four
that moved are the three questions above plus one measurement artefact.

- **Identical:** the ten ranking guards, `Tell me about Jesus`, `Does God love
  me?`, `Who is God?`, `burnt offering`, `the Holy Spirit`, `How can I find
  rest?`, `my marriage is falling apart`, `I am sad`, `What does the bread of
  life mean?`, `bread of life meaning`, `money is the root of all evil`, `the
  word prodigal mean`, `the son of man`, `son of man`, `Tell me about the son`,
  and all eighteen served quotations from the table above.
- **Moved, intended:** `Tell me about God`, `the son of God`, `the word of God`.
- **Moved, not a packet change:** the before-run of `Tell me about Jesus`
  reported **0 cross-references at 6,251 ms** (its other four fields matched).
  Three re-runs of that question on the same `eda1b4a` worktree answered
  `6 / ef4498b22efe93b6` — the after value and the hash already recorded for
  guard 3 — at 2,708 / 1,719 / 1,615 ms. The first process's cross-reference
  read degraded under a cold start; the packet did not change. This is the same
  class of transient the 2026-12-05 lexicon note records, and the reason every
  statement above is a re-run rather than a single observation.

The empty-plan branch keeps its arms in the same order, and the later
`missPath()` calls are skipped for a last-resort plan: the curated arms, the
exact-quote arm and the classifier have already been asked in that branch, so
asking again would only re-read an unchanged answer. The three `if (lastResort)`
returns do exactly that and nothing else.

### Gates

- `npx tsc --noEmit` clean.
- `npx vitest run` **5,002 tests in 334 files** (baseline 4,993; +9).
  `tests/services/study-topic-passage.test.ts` is 63 → 72 and
  `tests/services/exact-quote.test.ts` is unchanged at 24; no test was weakened
  or removed.
- `npm run lint` **57 errors / 242 warnings**, the baseline, none in a touched
  file.
- `npx vitest run tests/seo/` **154**.

### Found, not fixed

- **`Tell me about God` costs 4.9–7.4 s.** The anchor is a common word, so the
  pool exceeds `TOPIC_CANDIDATE_CAP` and `loadSemanticTopicPassage` chooses the
  packet; the question also contains `me`, so `isReaderExperience` is true and
  one classifier round runs before the semantic arm. `the son of God` and `the
  word of God` do not contain a first-person pronoun and cost 1.6–2.4 s. A
  faster answer would mean a cheaper anchor for the commonest name in the
  corpus, which is a ranking question this pass did not open.
- **`Tell me about God`'s note is the situation voice.** Because the semantic
  arm answers it, the note is `These are the verses in Scripture chosen for your
  situation.` rather than the lexical `…match for god.` Both are existing
  reader-facing voices and neither claims anything false; the situation voice is
  inherited from the `me` in the question, not chosen for this question.
- **`What is God like?` still plans `like` and serves verses that print it**
  (`2 Peter 2:12` "like beasts", `1 Kings 13:18`, `Isaiah 23:10`, …), which is
  the same class of wrong-subject plan this pass fixes for the empty case, in
  the non-empty case. Measured byte-identical on `eda1b4a` and after
  (`8aea7588ed25727a`, `6 / c212b23c00b0184b`, `60f538cdf77f724b`), so it is
  pre-existing rather than a regression; it is a word-class problem (`like` is
  not a light word) and needs its own guard.
- **The fallback is keyed on the exact token `god`.** `gods` is four letters
  and enters the ordinary plan (`Tell me about gods` plans `gods`), and `God's`
  folds to `god` (`Tell me about God's love` plans `love`, so the fallback does
  not run). The unhandled shape is a question whose only subject is a
  dropped three-letter name this list does not hold, which is deliberately
  `son` alone.

## The qualifier is part of the subject (fixed 2026-12-08)

This is the same defect one layer in from the exact-quote arm. There, light
words were stripped and a distinctive noun survived alone; here a distinctive
*qualifier* is dropped and a common noun survives alone. `the kingdom of God`
planned `kingdom`, so the packet was eight verses that print *kingdom* in any
sense — seven narrative kingdoms, and the note honestly said `match for
kingdom`. `the love of God` planned `love` and served Genesis 22:2, Abraham
loving Isaac.

The quote arm cannot catch these. Its ceiling is `TOPIC_QUOTE_RARITY_CEILING =
5` word-boundary rows, and every one of the six phrases is far above it
(measured 2026-12-08 over `cached_translations`, `ui_language = 'en'`,
`translation_style = 'theological'`, `generation_mode = 'auto'`, literal and
word-boundary counts agreeing on every row below):

| phrase | rows | ceiling 5 |
| --- | ---: | --- |
| `house of israel` | 146 | far above |
| `kingdom of god` | 68 | far above |
| `word of god` | 49 | far above |
| `son of god` | 42 | far above |
| `grace of god` | 22 | far above |
| `love of god` | 13 | far above |

They are common by design, so the fix is a **floor**, not a second ceiling:
the arm fires when the phrase is printed widely enough to be a scriptural
subject, and the AND does the narrowing.

### The gate as implemented

`readStoredVerses` already ANDs a list of terms (the `['jesus', 'born']` path),
so the mechanism existed; the change is to *build* the plan from the
collocation. `topicCollocation` (`lib/services/study-context.ts`) reads the
shape from the question's own wording, and `loadTopicPassage` narrows the plan
only when all five conditions hold:

1. **the shape is stated** — `<head> of [the] <name>` or `<name>'s <head>`,
   with the name in `TOPIC_COLLOCATION_QUALIFIERS` (`god`, `lord`, `israel`,
   `christ`, `spirit`) and the head in `TOPIC_COLLOCATION_HEADS` (below);
2. **the plan has a subject and no phrase** — a phrase plan is already reading
   the question's own collocation (`the Holy Spirit`, `find rest`);
3. **the plan's own terms are all words of the collocation** — a question that
   names another subject (`the grace of God in Romans`) keeps its plan;
4. **the question is not a practice/assurance question and does not ask what a
   word means** — those arms read a vocabulary beside the anchor;
5. **the phrase clears `TOPIC_COLLOCATION_FLOOR` in the corpus** — one capped
   read of `TOPIC_COLLOCATION_GATE_ROWS = 40` rows, `> 10` fires.

When it fires, the anchor query becomes the head (the matcher's label), the
read becomes the two content words ANDed, the theme reads carry both words
(`kingdom AND god AND born`), and the note names both (`match for kingdom and
god`). Ranking, packing, the eight-verse cap, `THEME_MARGIN`, `CHAPTER_CAP` and
the edition re-read are untouched: the packet is built by the same code from a
narrower candidate set. The candidate set is always a **subset** of what the
old read offered, because every candidate must print the head the plan anchored
on *and* the qualifier.

`TOPIC_QUOTE_RARITY_CEILING`, `hasLexicalCue` and every exact-quote rule are
unchanged; this is a separate arm.

### Why 10, and why the head set is named

The floor is a floor on how widely the corpus prints the phrase:

| phrase | rows | at floor 10 |
| --- | ---: | --- |
| `children of israel` | 390 | fires |
| `name of the lord` | 99 | fires |
| `people of israel` | 78 | fires |
| `kingdom of god` | 68 | fires |
| `angel of the lord` | 64 | fires |
| `word of god` | 49 | fires (no plan to narrow) |
| `son of god` | 42 | fires (no plan to narrow) |
| `day of the lord` | 30 | fires (head refused) |
| `fear of the lord` | 28 | fires |
| `spirit of god` | 28 | fires |
| `grace of god` | 22 | fires |
| `will of god` | 19 | fires (head refused) |
| `law of the lord` | 18 | fires |
| `glory of god` | 17 | fires |
| `hand of god` | 14 | fires (quote arm answers first) |
| `love of god` | 13 | fires |
| `power of god` | 12 | fires |
| `wrath of god`, `children of god`, `sons of god` | 10 | falls through |
| `righteousness of god` | 7 | falls through |
| `son of israel`, `servant of god` | 6 | falls through |
| `people of god`, `wisdom of god` | 5 | falls through |
| `love of the lord`, `grace of the lord` | 4 | falls through |
| `love of christ` | 3 | falls through |
| `lamb of god`, `kingdom of the lord`, `grace of christ` | 2 | falls through |
| `fruit of the spirit` | 1 | falls through |

Every one of the six is 13 rows or more; every phrase measured at 6 or fewer is
an English word order the corpus does not use (`love of christ`, `son of
israel`) and falls through to today's plan. Ten sits inside the gap between 6
and 13. The floor also keeps the quotation precedence by construction: a phrase
that clears it is above the ceiling of 5, and every shorter window of the same
question contains a superset of that phrase's rows, so no window of a
qualifying question is rare.

The floor alone was not enough. With a generic head, two heads turn the AND
into a co-occurrence sweep dominated by another sense of the head, and the
packet becomes a *different* wrong answer:

- `the day of the Lord` (`day of the lord` 30 rows, `day`+`lord` **688**) served
  Zephaniah 2:2, 1 Samuel 1:20, 2 Samuel 21:1 and five more "in the day that
  the LORD" verses — one of eight about the day of the LORD;
- `the will of God` (`will of god` 19, `will`+`god` **818**) served Judges 13:7,
  1 Samuel 30:15, 1 Kings 18:21 — none about the will of God.

A phrase's *share* of its ANDed set does not separate those from heads that
work: `love of god` is 13/145 = 0.09 and `fear of the lord` 28/162 = 0.17 both
serve a good packet, while `law of the lord` 18/91 = 0.20 and `day of the lord`
30/688 = 0.04 do not. So the gate is the head's identity.
`TOPIC_COLLOCATION_HEADS` holds thirteen heads, each admitted by the same
measurement — the ANDed packet contains more verses *about the collocation*
than the bare-head packet did, counted on the eight served verses, one process
per question, before on a `7b940e3` worktree:

| head | gated phrase | rows | about: before → after |
| --- | --- | ---: | --- |
| `kingdom` | kingdom of god | 68 | 1 → 6 |
| `house` | house of israel | 146 | 0 → 4 |
| `love` | love of god | 13 | 4 → 5 |
| `grace` | grace of god | 22 | 5 → 7 |
| `power` | power of god | 12 | 3 → 5 |
| `children` | children of israel | 390 | 3 → 6 |
| `people` | people of israel | 78 | 1 → 6 |
| `angel` | angel of the lord | 64 | 5 → 8 |
| `name` | name of the lord | 99 | 1 → 8 |
| `law` | law of the lord | 18 | 0 → 6 |
| `glory` | glory of god | 17 | 2 → 5 |
| `fear` | fear of the lord | 28 | 3 → 5 |
| `spirit` | spirit of god | 28 | 1 → 4 |

`word` and `son` are absent for a different reason, and it is the documented
outcome rather than a refusal: a question whose only content words are those
plus a dropped three-letter name plans **no term at all** (`topicQueries` is
`[]`), and this arm narrows a plan the reader already had rather than inventing
one. Their ANDed sweeps (`word`+`god` 262 rows of which 49 print the phrase,
`son`+`god` 394 of which 42 do) were measured to serve 1-of-8 and 2-of-8
collocation verses — a different wrong answer — so both keep the last-resort
`god` packet recorded in the section above.

### The six, judged

One process per question, AIV, before on a `7b940e3` worktree. Every served
reference was read back from `cached_translations`; "prints the phrase" is
tested against the stored text, not assumed from the term match.

**`the kingdom of God`** — before 1 Kings 2:15; Deuteronomy 3:21; 2 Chronicles
21:4; Ecclesiastes 4:14; 1 Samuel 13:14; Amos 6:2; 1 Chronicles 17:14; Matthew
11:11 (`match for kingdom`).

| reference | stored AIV text |
| --- | --- |
| `John 3:3` | …unless one is born from above, he cannot see the kingdom of God. |
| `Acts 28:31` | proclaiming the kingdom of God and teaching the things concerning the Lord Jesus Christ… |
| `Deuteronomy 3:21` | …so will the LORD do to all the kingdoms into which you are about to cross. |
| `Luke 7:28` | …yet the one who is least in the kingdom of God is greater than he. |
| `Mark 1:15` | …the kingdom of God has drawn near; repent and believe in the gospel. |
| `Mark 9:1` | …until they see the kingdom of God having come with power. |
| `1 Corinthians 15:24` | Then comes the end, when He delivers the kingdom to God the Father… |
| `John 3:5` | …unless one is born of water and the Spirit, he cannot enter the kingdom of God. |

Six of eight print the phrase and are about it; 1 Corinthians 15:24 prints
"kingdom … God" and means the kingdom handed *to* God, and Deuteronomy 3:21
prints "kingdoms" with "the LORD your God". Recorded residual: 2 of 8 are
co-occurrence. 1 Kings 2:15 — "the kingdom was mine" — is gone.

**`the house of Israel`** — before Joshua 8:33; 1 Chronicles 17:6; Acts 2:36;
1 Kings 8:20; Amos 5:2; 1 Samuel 17:25; 2 Chronicles 24:16; 2 Kings 3:24
(`match for israel`).

| reference | stored AIV text |
| --- | --- |
| `Ezekiel 44:22` | …but only a virgin from the offspring of the house of Israel… |
| `1 Chronicles 15:12` | …bring up the ark of Yahweh, the God of Israel… |
| `Acts 2:36` | Therefore let all the house of Israel know assuredly… |
| `1 Kings 8:20` | …I have built the house for the name of the LORD, the God of Israel. |
| `Ruth 4:11` | …who together built up the house of Israel. |
| `1 Samuel 7:3` | And Samuel said to all the house of Israel… |
| `2 Chronicles 24:16` | …because he had done good in Israel, and with God and his house. |
| `Ezra 8:25` | …the contribution for the house of our God … and all Israel… |

Four print the phrase; the other four print "house" and "Israel" in the temple
and national senses. Zero are battle narratives, which is what the bare
`israel` plan served (1 Samuel 17:25, 2 Kings 3:24).

**`the love of God`** — before 1 John 4:7; 1 Thessalonians 4:9; 2 Corinthians
5:14; Jeremiah 31:3; Proverbs 17:17; Genesis 22:2; Romans 5:8; Titus 3:4
(`match for love`).

| reference | stored AIV text |
| --- | --- |
| `1 John 4:7` | …love is from God, and everyone who loves has been born of God… |
| `1 Thessalonians 4:9` | …you yourselves are taught by God to love one another. |
| `Romans 5:8` | But God demonstrates His own love toward us… |
| `Titus 3:4` | But when the kindness and love for humanity of our Savior God appeared… |
| `Leviticus 19:34` | You shall love him as yourself … I am the LORD your God. |
| `Hosea 3:1` | Go again, love a woman … even as the LORD loves the children of Israel… |
| `2 Corinthians 13:14` | …the love of God, and the fellowship of the Holy Spirit be with all of you. |
| `1 John 5:1` | …everyone who loves the Father loves the one born of him. |

Five are about God's love or love for God; Leviticus 19:34 (love the foreigner,
with God's name at the end) and Hosea 3:1 (love a woman, with the LORD's love
for Israel beside it) are co-occurrence, and 1 John 5:1 is about loving the
Father rather than about his love. Genesis 22:2 and Proverbs 17:17 are gone.
This is the weakest of the four that move, and it is recorded as such.

**`the grace of God`** — before John 1:14; 2 Corinthians 12:9; 1 Peter 5:10;
Titus 2:11; Ephesians 3:8; Acts 18:27; Acts 4:33; 1 Corinthians 15:10
(`match for grace`).

| reference | stored AIV text |
| --- | --- |
| `James 4:6` | But he gives greater grace … "God opposes the proud, but gives grace to the humble." |
| `1 Peter 5:10` | And the God of all grace … will Himself restore you… |
| `Titus 2:11` | For the grace of God has appeared, bringing salvation to all people. |
| `Colossians 3:16` | …singing with grace in your hearts to God. |
| `Galatians 2:21` | I do not set aside the grace of God… |
| `1 Corinthians 15:10` | But by the grace of God I am what I am… |
| `Romans 1:7` | …Grace to you and peace from God our Father… |
| `Hebrews 2:9` | …that by the grace of God He might taste death for everyone. |

Seven of eight are God's grace in the sense the phrase names; Colossians 3:16
is the one co-occurrence ("grace in your hearts to God"). The before packet was
not wrong, only less specific — John 1:14 and Acts 4:33 are about grace
generally.

**`the word of God` and `the son of God`** — left on the last-resort `god`
packet, byte-identical in every field (1 John 3:9; 1 Chronicles 11:19; Acts
2:36; 1 Thessalonians 4:14; Galatians 4:4; 1 Corinthians 8:5; 1 Peter 5:10;
1 Samuel 20:12, `7d06adf4aed29736`, `match for god`). The ANDed sweeps measured
1-of-8 (`the word of God`: only 1 Peter 5:10) and 2-of-8 (`the son of God`: 1
John 3:9, Acts 2:36) verses about the phrase, and "sons of Belial", "Jonathan
his son" and "ark of God + word of the LORD" are not an improvement on the
generic packet. They stay, as this section's own rule requires, rather than
shipping a different wrong answer.

### What did not move

69 questions, one process each, before on a `7b940e3` worktree and after on
this tree, all five fields (reference, note, passage sha, cross-reference count
+ sha, lexicon sha) compared: **18 moved, 51 identical**. Every moved question
is one whose own wording states a collocation on an admitted head:

`the kingdom of God`, `the house of Israel`, `the love of God`, `the grace of
God`, `God's love`, `Tell me about God's love`, `God's grace`, `the power of
God`, `the children of Israel`, `the angel of the Lord`, `the glory of God`,
`the fear of the Lord`, `the name of the Lord`, `the law of the Lord`, `the
people of Israel`, `the spirit of God`, `the house of the Lord`, and the one
possessive that spells a moved genitive.

**The ten ranking guards are byte-identical on all five fields** (after-run;
the before-run matched for each):

| # | question | passage sha | cross-refs | lexicon sha |
| ---: | --- | --- | --- | --- |
| 1 | `Why does God allow suffering in the world?` | `35e25d5acdf568b0` | 6 / `bd33f4301c887308` | `382d2ae4ae8e94cd` |
| 2 | `I feel anxious all the time` | `c37ad3086ae95042` | 6 / `3d26b11bf2fe42b2` | `f59ebc856cd90bd2` |
| 3 | `Tell me about Jesus` | `457561d6d217321b` | 6 / `ef4498b22efe93b6` | `3d5688e9d9fb31f7` |
| 4 | `How can I find rest?` | `f6fc35524de00eb7` | 6 / `c3067b2b6c026516` | `6b6db39fdfb0ec72` |
| 5 | `the Holy Spirit` | `5fb8c6756c7f3f20` | 6 / `d5eb610ed65aa9ec` | `ea0c20ed14094e69` |
| 6 | `burnt offering` | `c7d0584f181bbe01` | 6 / `c54064de52810a39` | `d9b6ba9a30f9b9ba` |
| 7 | `What does dianoia mean?` | `e3b0c44298fc1c14` | 0 / `e3b0c44298fc1c14` | `a93e8751c82bfb6f` |
| 8 | `What does reshit mean?` | `e3b0c44298fc1c14` | 0 / `e3b0c44298fc1c14` | `5de384529ec9a439` |
| 9 | `What does hesed mean?` | `e3b0c44298fc1c14` | 0 / `e3b0c44298fc1c14` | `562faf08395ee091` |
| 10 | `What does John 1:14 say about the Word becoming flesh?` | `f9b5787826f402fa` | 6 / `3e5f1e320c293199` | `3ba95c38cf26125f` |

This is structural, not tuned: guards 4, 5 and 6 have no `of <name>` and no
`<name>'s`, so `topicCollocation` returns `null` before any read. No guard
contains the shape by construction, and none moved.

**Identical, also:** `Tell me about God` (`91d64df2742f9ce2`, the semantic
packet), `Who is God?` (`4f4469d5d3d93076`), `the son of man` (`null`), `What
does the bread of life mean?` (`null`), `my marriage is falling apart`
(`a4c568c0c7606f0a`), `I am sad` (`75983956b98d120d`), `money is the root of
all evil` (`null`), `Does God love me?` (`94320f6841e28d88`), `What is God
like?` (`8aea7588ed25727a`), `the day of the Lord` (`299a0f2293097bdf`), `the
will of God` (`6e259e34408c95c2`), `the hand of God` (`d56b30dbc890c88a`, the
quote arm), `the love of the Lord` (`5c6b4aa1f98be3fe`), `the kingdom of the
Lord` (`a0cc99957421f18d`), `fruit of the Spirit` (`cf051d67d5662a40`), `the
wisdom of God` (`0ad566b3d8143179`), `the son of israel` (`a1112f28996553d6`),
`the word of the Lord` (`null`), `the name of Jesus` (`bdbc35c80f174a0e`),
`the wrath of God` (`a2ce96d565b338cb`), `the love of Christ`
(`4eeb9d85d1b061be`) and `the kingdom of heaven` (`cf2459bc284e28ab`).

**All eighteen served quotations are byte-identical on all five fields:**

| question | passage sha | cross-refs | lexicon sha |
| --- | --- | --- | --- |
| `I am the bread of life` | `acc9b38e0e14e3bf` | 6 / `44726a1cb885a58f` | `a502260680b2e942` |
| `the lamb of God` | `a5708be78c5c5679` | 6 / `700bfb634db7e7c8` | `b15fc29504d961f3` |
| `I am the light of the world` | `88c5e5cb8ef82749` | 6 / `abde32d4c4abfa4e` | `6e31acf66f13c7b3` |
| `I am the good shepherd` | `ef59de282be38687` | 6 / `d9fae9620f173041` | `74797e184ffc442f` |
| `I am the vine` | `654f22efb91fba88` | 6 / `26380dac4ac7c867` | `740fd79378254595` |
| `my sheep hear my voice` | `02a14899ed4b8df6` | 6 / `d9fae9620f173041` | `487dc812738ef513` |
| `the good shepherd` | `ef59de282be38687` | 6 / `d9fae9620f173041` | `74797e184ffc442f` |
| `be still and know` | `26eb936aae814671` | 6 / `2eee52be9e61fa3a` | `10f41d6509699183` |
| `I am the way and the truth and the life` | `fad72809d90aecac` | 6 / `37e37b39163a3010` | `3e587bfd0b55a6d9` |
| `the word became flesh` | `52222c30ea1c2003` | 6 / `700bfb634db7e7c8` | `05da95f6df5c198e` |
| `In the beginning was the Word` | `0dff7c1187b9ccaf` | 6 / `700bfb634db7e7c8` | `17b461627e06ab6d` |
| `the Lord is my shepherd` | `d180a74a8bb9eef0` | 6 / `87271d6f44fae0d2` | `55cd9a667563bd60` |
| `the Lord is my light` | `2b5e5ec9bd80ffcf` | 6 / `ddadad487e68de4d` | `fe0c05b990a4fb13` |
| `faith without works is dead` | `d86bad92dfb0700c` | 6 / `98d0293ee011d87b` | `9a18360eacbfda36` |
| `God is not unjust` | `0d52bf6350df416a` | 6 / `62a28da1688f91ef` | `9ed7139c97655f46` |
| `I can do all things` | `0a704205934c7b56` | 6 / `8118f6a0894b4e6a` | `0063c298dc6f06b7` |
| `love your enemies` | `c93dacd1fc6399fe` | 6 / `b72e0a60bce690ef` | `b79416041d32be11` |
| `the root of Jesse` | `c3b0d6410c018561` | 6 / `7d764d2664553932` | `96e05efb3bbe7277` |

`the lamb of God` matters most: it is 2 rows, below the floor, so it never
reaches the arm; and even if it did, the quote arm answers first (the note is
`The passage is John 1:29; John 1:36, which prints the words you quoted.`).

### Cost

One extra capped read on a question that states the shape: measured on
2026-12-08 against the corpus, `readStoredVerses(phrase, 40)` takes **58–208
ms** (`kingdom of god` 82–208, `house of israel` 58–77, `love of god` 129–147,
`grace of god` 130–145). A question whose plan has a phrase, or whose plan is
the last resort, pays nothing — the arm is not even asked. `kingdom of god`
returns 40 of an asked-40 window, which is the truncation
`TOPIC_COLLOCATION_GATE_ROWS` exists for.

### Tests and gates

- `tests/services/study-topic-passage.test.ts` grows 72 → 77: the measured
  shapes and the refusals as data, the ANDed packet (`the kingdom of God` never
  serves 1 Kings 2:15), the floor falling through at ten rows, the possessive
  gated on `love of god`, and the empty plan staying the last-resort `god`
  packet. No existing test was weakened or removed; `exact-quote.test.ts` stays
  24.
- On a `7b940e3` worktree the two packet assertions fail (`1 Kings 2:15` is
  served; `Proverbs 17:17` is served for `God's love`) and the recogniser test
  cannot import `topicCollocation` at all. The two guard tests (floor refusal,
  empty plan) pass on both, as guards should.
- `npx tsc --noEmit` clean.
- `npx vitest run` **5,007 tests in 334 files** (baseline 5,002; +5).
- `npm run lint` **57 errors / 242 warnings**, the baseline, none in a touched
  file.
- `npx vitest run tests/seo/` **154**.

### Found, not fixed

- **`the word of God` and `the son of God` still answer the generic `god`
  packet.** Their ANDed packets measured 1-of-8 and 2-of-8, so they keep the
  packet the previous section recorded. A phrase read (not the AND) would serve
  49 and 42 rows printing the phrase exactly, but that is the quote arm's
  mechanism at a floor instead of a ceiling, and it is a separate decision.
- **The `god` pool is not deterministic across processes.** During this pass
  `the word of God` served `2 Kings 6:15` as its eighth row in one run and
  `1 Samuel 20:12` in three re-runs, and `Tell me about God` degraded from the
  semantic packet (`91d64df2…`) to the lexical `god` packet in one before-run.
  Both are pre-existing: the `god` pool exceeds `TOPIC_CANDIDATE_CAP`, and the
  semantic arm can lose the deadline. Three fresh runs on each tree agree, and
  the three questions are reported from those re-runs. Recorded, not fixed.
  **Corrected 2026-12-08 — fixed, the conclusion above was wrong to accept it.**
  The `god` window was arbitrary because `readStoredVerses` had no order; the
  read now orders by `reference, created_at, id` before its cap, so
  `the word of God` is **5/5** at `1 Samuel 20:12` / `7d06adf4aed29736` and
  `Tell me about God`'s lexical fallback is the same packet every time. The
  audit's own recorded after-values are what the ordered read now always serves.
  The second half of the sentence was also wrong: the `Tell me about God`
  degradation measured on 2026-12-08 is a failed provider read (all three
  semantic steps answer 8/8 in isolation; the run spent 6.1 s of a 12 s
  budget), not an expired deadline, so it is recorded separately in "A capped
  read is deterministic (fixed 2026-12-08)"'s `Found, not fixed`.
- **`the law of the Lord` serves Genesis 19:14 because `ilike '%law%'` matches
  "sons-in-law".** The packet is otherwise about the Book of the Law (2
  Chronicles 25:4, 2 Kings 14:6, Daniel 9:13, Jeremiah 9:13, Deuteronomy 31:26,
  Leviticus 6:25), but the substring is the same class of lexical accident the
  exact-quote arm's boundary rule exists for. The topic read has no boundary
  rule. **Fixed 2026-12-08** — `readTopicVerses` now requires a left word start,
  where a hyphen counts as part of the word, so the packet is eight verses about
  the Law and Genesis 19:14 is replaced by Luke 2:23. The read itself is
  unchanged; see "A term matched inside a hyphenated word (fixed 2026-12-08)"
  at the end of this audit.
- **`the house of the Lord` is a weak narrowing.** It moves (`9c4ceb948c7fa687`
  after `299a…` before) but only 2 of 8 print the phrase, because `house` and
  `lord` co-occur in temple narrative. `house of israel` is 4 of 8; the head is
  admitted on that measurement, and the `lord` qualifier is weaker for it.
- **`the kingdom of heaven` is still the bare `kingdom` plan**
  (`cf2459bc284e28ab`). `heaven` is not a qualifier, and admitting it needs its
  own measurement (32 rows) rather than a guess. **Measured 2026-12-08, stays
  bare:** admitting `heaven` moves the packet from 1-of-8 verses about the
  kingdom of heaven to 2-of-8, because the Old Testament pairs "kingdoms of the
  earth" with "heaven(s) and earth" — the measurement is in "A term matched
  inside a hyphenated word (fixed 2026-12-08)" at the end of this audit.
- **`the love of Christ` still plans `christ` and `love`.** The phrase is 3
  rows, under the floor, so the arm refuses it and the old plan serves Romans
  8:35; 2 Corinthians 5:14; Ephesians 3:19, which is not wrong.

## A capped read is deterministic (fixed 2026-12-08)

The passes above recorded the `god` pool's instability as accepted (the last
`Found, not fixed` before this one: *"The `god` pool is not deterministic across
processes … Recorded, not fixed."*). That was the wrong call: it is a property of
`readStoredVerses`, so every "byte-identical on all five fields" measurement in
six passes rested on a read that happened to answer the same way twice. The read
is now ordered, and this section is the before/after.

### The order

`readStoredVerses` (`lib/services/general-tools.ts`) now ends in

```
order by reference, created_at, id
```

before its `limit`. Each key is load-bearing:

- **`reference`** is always present, groups a reference's duplicate rows, and is
  the leading column of the live unique index
  `(reference, source_language, ui_language, translation_style, generation_mode)`,
  so the order starts on an indexed prefix. It sorts textually, not
  canonically; that is deliberate, because the caller re-ranks afterwards.
- **`created_at`** makes the duplicate pick the one the by-reference read
  already documents: `readStoredVersesByReference` orders by
  `(reference, created_at)` and keeps the first, so both reads now choose the
  same row for a duplicated reference. `(reference, source_language)` would also
  be total — the corpus has **0** duplicate `(reference, source_language)` pairs
  under this read's filters — but it picks a *different* row than the
  by-reference read on the two duplicates whose texts differ
  (`John 1:1` would take the 2026 `auto` row over the 2025 `greek` one, and
  `Mark 9:31` the `auto` "telling" over the `greek` "saying"), which would make
  the search read and the by-reference read disagree.
- **`id`** (the primary key) makes the order **total** even when `created_at`
  ties, which a bulk import can produce.

Measured on the live corpus, under this read's filters (`ui_language = 'en'`,
`translation_style = 'theological'`, `generation_mode = 'auto'`): **31,236**
rows, **31,228** distinct references, **7** duplicate references — Daniel 7:13
(Aramaic + Hebrew), Psalms 23:1 (Greek + Hebrew), Deuteronomy 6:4, Mark 9:31,
John 1:1 and two more — and **0** duplicate `(reference, source_language)`
pairs. `reference` alone is therefore not total and the `id` tiebreaker is not
decorative.

No other change: the filters, the `ilike`/`or` predicate, the cap, the
quarantine drop, the in-memory containment re-check, the dedupe and the return
shape are untouched.

### Cost

Two measurements, because they answer different questions.

**The read itself.** The same 1,000-row `god` read under each ordering, one
process, every variant once per round so server drift is shared. Rows below are
the median of 23 rounds after a discarded warm-up:

| ordering | median | min–max | median paired delta vs unordered |
| --- | ---: | ---: | ---: |
| unordered | 1,141.9 ms | 338–2,231 | — |
| `reference, source_language` | 1,083.3 ms | 541–2,777 | **+5.6 ms** |
| `reference, created_at, id` (chosen) | 1,017.6 ms | 338–2,231 | **−99.4 ms** |
| `id` | 1,166.0 ms | 453–3,423 | **+126.5 ms** |

An earlier 10-round run put the same variants at 673.2 / 752.7 / 944.3 / 912.5
ms, i.e. it disagreed with the sign of the chosen order's delta. **The ordering's
cost is not resolvable above the connection's noise** on this machine; what does
repeat is that ordering by `id` alone is the slower option in both runs, because
the primary key's uuid order is not the match set's physical order. Choosing
`created_at` over `source_language` is therefore a coherence decision, not a
cost one, and it costs nothing measurable.

**The packet.** `scripts/pastoral-retrieval-probe.ts`, one process per run,
three runs each, p50:

| question | before (3 runs) | after (3 runs) | p50 delta |
| --- | ---: | ---: | ---: |
| `Tell me about God` | 5,212 / 7,720 / 11,720 → **7,720** | 5,034 / 7,440 / 8,405 → **7,440** | −280 ms |
| `the word of God` | 2,601 / 2,768 / 3,092 → **2,768** | 1,946 / 2,123 / 2,254 → **2,123** | −645 ms |
| `the kingdom of God` | 1,956 / 1,982 / 2,911 → **1,982** | 2,230 / 2,306 / 2,456 → **2,306** | +324 ms |
| `Why does God allow suffering in the world?` | 1,438 / 1,480 / 1,509 → **1,480** | 1,541 / 1,542 / 10,572 → **1,542** | +62 ms |
| `I feel anxious all the time` | 2,333 / 2,571 / 3,729 → **2,571** | 2,377 / 2,668 / 2,834 → **2,668** | +97 ms |
| `John 1:14` (narrow) | 572 / 581 / 659 → **581** | 575 / 577 / 687 → **577** | −4 ms |

The only p50 rise above 150 ms is `the kingdom of God` at +324 ms, and its whole
after range (2,230–2,456) sits inside its before range (1,956–2,911). The 10,572
ms `suffering` run is a transient stall of the same class as the 34.5 s
cross-reference read recorded below; its packet hash was the unchanged one. **No
material cost, and determinism was not traded for speed.**

### Five processes, before and after

`node --env-file=.env.local node_modules/tsx/dist/cli.mjs
scripts/pastoral-retrieval-probe.ts "<question>" AIV`, one question per process,
five processes per tree. A field is stable when all five runs agree.

| question | before | after |
| --- | --- | --- |
| `the word of God` | **unstable** — `reference` and `passageSha` took 2 values: seven of eight verses fixed, the eighth `1 Samuel 20:12` (`7d06adf4aed29736`) or `2 Kings 6:15` (`f6e386bd56882920`) | **stable 5/5** — `1 Samuel 20:12`, `7d06adf4aed29736`, `eebe86c9df44708d`, `34070bba1acc4483` |
| `Tell me about God` | stable 5/5 — semantic packet `91d64df2742f9ce2`, `a53cd9a9d4fd3110`, `e26d5e029e309810` | **stable 5/5** — identical to before |
| `the kingdom of God` | stable 5/5 — `51ab871541fc9e1a`, `9bf5c8c0556fca0d`, `7253fb27b2e08bc8` | **stable 5/5** — identical |
| `Tell me about Jesus` | stable 5/5 — `457561d6d217321b`, `ef4498b22efe93b6`, `3d5688e9d9fb31f7` | **stable 5/5** — identical |

The before table is five runs, not four: the fourth and fifth runs of
`the word of God` split 2–3 across the two variants, which is the defect at a
rate of roughly one run in three. The audit's recorded after-value for
`the word of God` is exactly the packet the ordered read now always serves.

Two questions the earlier notes cite also settle: `the truth shall set you free`
oscillated (`33930c65…` / `67a4cf73…` on both trees, per the punctuation
section) and is now **3/3 `33930c65cda27921`**; `son of man` took two answers
depending on which page the read returned and is now **3/3 `null`**.

### The ten ranking guards

Five processes each, all five fields (`reference`, `note`, `passageSha`,
`crossRefSha`, `lexiconSha`). Hashes are the after-run; every before-run that was
stable has the same hashes.

| # | question | reference | passage sha | cross-refs | lexicon sha | before | after |
| ---: | --- | --- | --- | --- | --- | --- | --- |
| 1 | `Why does God allow suffering in the world?` | James 5:10; Hebrews 2:9; Philippians 3:10; Job 2:13; 1 Peter 4:13; 2 Corinthians 1:5; 2 Peter 2:13; 2 Timothy 3:11 | `35e25d5acdf568b0` | 6 / `bd33f4301c887308` | `382d2ae4ae8e94cd` | 1 of 5 degraded (cross-refs 0, lexicon different — a 34.5 s transient) | 5/5 |
| 2 | `I feel anxious all the time` | 1 Corinthians 7:34; Jeremiah 38:19; 1 Samuel 10:2; Joshua 22:24; Isaiah 35:4; Matthew 6:31; Philippians 4:6; 2 Kings 4:13 | `c37ad3086ae95042` | 6 / `3d26b11bf2fe42b2` | `f59ebc856cd90bd2` | 5/5 | 5/5 |
| 3 | `Tell me about Jesus` | John 18:37; 2 Corinthians 1:19; Mark 10:21; 1 Thessalonians 4:14; 1 John 5:1; Acts 10:48; Matthew 16:24; Luke 7:22 | `457561d6d217321b` | 6 / `ef4498b22efe93b6` | `3d5688e9d9fb31f7` | 5/5 | 5/5 |
| 4 | `How can I find rest?` | Matthew 11:29; Ruth 1:9; Job 3:17; Proverbs 21:16; Jeremiah 6:16; Psalms 55:6; Jeremiah 31:2 | `f6fc35524de00eb7` | 6 / `c3067b2b6c026516` | `6b6db39fdfb0ec72` | 5/5 | 5/5 |
| 5 | `the Holy Spirit` | Luke 1:35; Acts 13:2; Luke 2:26; Matthew 1:20; John 14:26; Acts 9:17; 1 Corinthians 6:19; Mark 12:36 | `5fb8c6756c7f3f20` | 6 / `d5eb610ed65aa9ec` | `ea0c20ed14094e69` | 5/5 | 5/5 |
| 6 | `burnt offering` | 1 Chronicles 16:40; Judges 13:23; Exodus 32:6; 1 Samuel 13:9; Genesis 22:3; 1 Kings 18:38; 2 Chronicles 29:27; Judges 21:4 | `c7d0584f181bbe01` | 6 / `c54064de52810a39` | `d9b6ba9a30f9b9ba` | 5/5 | 5/5 |
| 7 | `What does dianoia mean?` | — | `e3b0c44298fc1c14` | 0 / `e3b0c44298fc1c14` | `a93e8751c82bfb6f` | 5/5 | 5/5 |
| 8 | `What does reshit mean?` | — | `e3b0c44298fc1c14` | 0 / `e3b0c44298fc1c14` | `5de384529ec9a439` | 5/5 | 5/5 |
| 9 | `What does hesed mean?` | — | `e3b0c44298fc1c14` | 0 / `e3b0c44298fc1c14` | `562faf08395ee091` | 5/5 | 5/5 |
| 10 | `What does John 1:14 say about the Word becoming flesh?` | John 1:14 | `f9b5787826f402fa` | 6 / `3e5f1e320c293199` | `3ba95c38cf26125f` | 5/5 | 5/5 |

Guard 1 is the same transient the earlier passes recorded (0 cross-references on
one cold process); it is a failed read, not a packet change. The before-run's
other four processes match the after-run exactly.

### The eighteen served quotations

Five processes each, all five fields. **All eighteen are 5/5 stable after the
change and 5/5 stable before it**; the hashes below are both runs (identical
except where stated).

| question | reference | passage sha | cross-refs | lexicon sha |
| --- | --- | --- | --- | --- |
| `I am the bread of life` | John 6:35; John 6:48 | `acc9b38e0e14e3bf` | 6 / `44726a1cb885a58f` | `a502260680b2e942` |
| `the lamb of God` | John 1:29; John 1:36 | `a5708be78c5c5679` | 6 / `700bfb634db7e7c8` | `b15fc29504d961f3` |
| `I am the light of the world` | John 8:12; John 9:5 | `88c5e5cb8ef82749` | 6 / `abde32d4c4abfa4e` | `6e31acf66f13c7b3` |
| `I am the good shepherd` | John 10:11; John 10:14 | `ef59de282be38687` | 6 / `d9fae9620f173041` | `74797e184ffc442f` |
| `I am the vine` | John 15:5 | `654f22efb91fba88` | 6 / `26380dac4ac7c867` | `740fd79378254595` |
| `my sheep hear my voice` | John 10:27 | `02a14899ed4b8df6` | 6 / `d9fae9620f173041` | `487dc812738ef513` |
| `the good shepherd` | John 10:11; John 10:14 | `ef59de282be38687` | 6 / `d9fae9620f173041` | `74797e184ffc442f` |
| `be still and know` | Psalms 46:10 | `26eb936aae814671` | 6 / `2eee52be9e61fa3a` | `10f41d6509699183` |
| `I am the way and the truth and the life` | John 14:6 | `fad72809d90aecac` | 6 / `37e37b39163a3010` | `3e587bfd0b55a6d9` |
| `the word became flesh` | John 1:14 | `52222c30ea1c2003` | 6 / `700bfb634db7e7c8` | `05da95f6df5c198e` |
| `In the beginning was the Word` | John 1:1 | `0dff7c1187b9ccaf` | 6 / `700bfb634db7e7c8` | `17b461627e06ab6d` |
| `the Lord is my shepherd` | Psalms 23:1 | **`4335d18fb4493843`** (was `d180a74a8bb9eef0`) | 6 / `87271d6f44fae0d2` | `55cd9a667563bd60` |
| `the Lord is my light` | Psalms 27:1 | `2b5e5ec9bd80ffcf` | 6 / `ddadad487e68de4d` | `fe0c05b990a4fb13` |
| `faith without works is dead` | James 2:26 | `d86bad92dfb0700c` | 6 / `98d0293ee011d87b` | `9a18360eacbfda36` |
| `God is not unjust` | Hebrews 6:10 | `0d52bf6350df416a` | 6 / `62a28da1688f91ef` | `9ed7139c97655f46` |
| `I can do all things` | Philippians 4:13 | `0a704205934c7b56` | 6 / `8118f6a0894b4e6a` | `0063c298dc6f06b7` |
| `love your enemies` | Matthew 5:44; Luke 6:27; Luke 6:35 | `c93dacd1fc6399fe` | 6 / `b72e0a60bce690ef` | `b79416041d32be11` |
| `the root of Jesse` | Isaiah 11:10; Romans 15:12 | `c3b0d6410c018561` | 6 / `7d764d2664553932` | `96e05efb3bbe7277` |

### The one packet that moved

`the Lord is my shepherd` serves the same reference and the same quotation, and
the passage sha is the only field that moved:

| | served text | sha |
| --- | --- | --- |
| before | `Psalms 23:1 A Psalm of David. The LORD is my shepherd; I shall not lack.` | `d180a74a8bb9eef0` |
| after | `Psalms 23:1 A psalm of David. The LORD is my shepherd; I shall not lack.` | `4335d18fb4493843` |

Psalms 23:1 is one of the seven duplicated references: the 2025-11-07
Hebrew-source row prints `A psalm`, and the 2026-12-02 Greek-source row that the
Psalm 23 book-alias fix created prints `A Psalm`. The unordered read could serve
either. The ordered read serves the older row, which is **exactly** what
`readStoredVersesByReference` and `/read/psalms/23` already serve — measured
directly: all three now return `A psalm of David.`. So the packet did not get
worse; it stopped disagreeing with the reader page by one capital letter. The
quotation the guard exists for ("The LORD is my shepherd; I shall not lack") is
unchanged in both.

### Tests and gates

- `tests/services/stored-verse-read.test.ts` gains two tests: the order chain is
  `reference`/`created_at`/`id`, and a capped read of a six-row pool with a
  duplicate reference returns the same four hits whatever physical order the
  server answers in. The mock now honours `order` and `limit` and can answer
  forward or reversed. Both tests **fail on `5d468a6`** (verified by copying the
  test into a `5d468a6` worktree: 2 failed, 4 passed) and pass after.
- `npx tsc --noEmit` clean.
- `npx vitest run` **5,009 tests in 334 files** (baseline 5,007; +2).
  `tests/services/study-topic-passage.test.ts` **77** and
  `tests/services/exact-quote.test.ts` **24**, both unchanged.
- `npm run lint` **57 errors / 242 warnings**, the baseline, none in a touched
  file.
- `npx vitest run tests/seo/` **154**.

### Found, not fixed

- **A failed provider read still degrades `Tell me about God`.** The packet is
  deterministic *given that the arms answer*, and it is not if one does not. In
  43 post-change runs of `Tell me about God`, two served the lexical `god`
  packet instead of the semantic one (one at 11.8 s in the first five-run
  batch, one at 6.1 s in a ten-run batch). The instrumented one's debug line was
  identical to a successful run (`merged: 1038`, classifier `none`, theme batch
  not degraded), and `embedQuestion` → `searchSimilarReferences` →
  `readStoredVersesByReference` answered 8/8 in isolation. So this is the
  semantic arm's by-design fail-open on a transient provider read, not the
  expired deadline the earlier note blamed, and not the capped read. The
  fallback it serves is now itself deterministic. Recorded, not fixed: removing
  it would mean either retrying a provider call inside the packet budget or
  un-failing-open the arm.
- **The reader's chapter read is still unordered over the same duplicates.**
  `readCachedChapter` (`lib/services/aiv-cache.ts`) selects `.in('reference', …)`
  with no order. For Daniel 7:13 it currently serves `…was coming, and he
  came…` while the search read and `readStoredVersesByReference` serve
  `…was coming; and he came…`. Seven references are affected. The user's edit
  set for this pass excluded `chapter-passage.ts` and `bible-data-service.ts`,
  and this is a different read; recorded so the next pass can close it the same
  way.
- **A match set above the cap windows the canon's alphabetical tail.**
  `reference` sorts textually, so a capped read takes the alphabetically first
  rows rather than a content-neutral sample: `readStoredVerses('kingdom', 200)`
  stops at `James` and every book whose name sorts after it (Matthew, Mark,
  Luke, John, Psalms, Romans, Revelation, …) is unreachable, and at 1,000
  `readStoredVerses('god', 1000)` is a window over 1,000 of that name's 4,077
  rows (`1 Samuel` through `3 John`). Measured consequence: with a 40-row cap,
  `The LORD our God` no longer reaches Deuteronomy 6:4, and `search_scripture
  ('kingdom')` served only Torah. **Corrected 2026-12-08:** the general tool's
  read is now capped at the read's own 1,000-row maximum, so an ordinary broad
  term's set is complete and `kingdom` sees 371 of its 372 rows across 45 books
  — see "A broad search window dropped the end of the canon (fixed
  2026-12-08)" at the end of this audit. The topic anchor still reads 1,000
  rows, which is the same maximum and still a window for `god`/`lord`; that
  section measures a complete-window packet and keeps the current one. A
  content-neutral `id` order would remove the bias and cost ~127 ms on every
  broad read; it is not chosen, because it would move every broad packet and is
  the one ordering that measured slower in both trials.
- **`readStoredVersesByReference` orders by `(reference, created_at)` without an
  `id` tiebreaker.** Two rows with the same `created_at` would still be an
  arbitrary pick there. It is out of this pass's path (it is a different read and
  its duplicates are 7), and it is recorded rather than changed.

## A term matched inside a hyphenated word (fixed 2026-12-08)

`the law of the Lord` served eight verses and one of them was not about the Law:
`Genesis 19:14`, whose stored text is about Lot's **sons-in-law**. The topic read
matches `%law%` as a bare substring, so `law` is found inside `sons-in-law`, and
the other seven rows are genuinely about the Book of the Law. The packet was
therefore one-eighth wrong in a way the reader could not see: the note said
"These are the verses in Scripture that match for law and lord."

This is the same class as the exact-quote arm's `son of man` → `son of Manasseh`
false certification, in the main lexical path — which far more questions reach.
The quote arm has been boundary-safe since `eda1b4a`; the topic read was not.

### Before and after, one process each on `3104660` and on the fixed tree

| | reference | passage sha | cross-refs | lexicon sha |
| --- | --- | --- | --- | --- |
| before | `1 Corinthians 14:21; 2 Chronicles 25:4; Genesis 19:14; 2 Kings 14:6; Daniel 9:13; Jeremiah 9:13; Deuteronomy 31:26; Leviticus 6:25` | `eb115d4d708fd366` | 6 / `85780a27244cce28` | `380cd895332c99a7` |
| after | `1 Corinthians 14:21; 2 Chronicles 25:4; Jeremiah 9:13; 2 Kings 14:6; Daniel 9:13; Leviticus 6:25; Deuteronomy 31:26; Luke 2:23` | `07295c5f8f0cd04f` | 6 / `bc1c9313c70a1ec5` | `2fb19af9be47aa2f` |

The note is unchanged and is now true. Genesis 19:14 is gone; `Luke 2:23` comes
in, and it prints "the Law of the Lord" exactly. The cross-reference and lexicon
hashes move with the passage because they are derived from the eight rows; this
is the only field movement the fix intends.

### The nine distinct rows, judged

"About the Law" here means the verse uses *law* in the sense of the Law of Moses
or the LORD's law, in a sentence that also names the LORD. Each text is the
stored AIV rendering, read back through `readStoredVersesByReference` on
2026-12-08.

| # | reference | stored text | packet | judgement |
| ---: | --- | --- | --- | --- |
| 1 | `1 Corinthians 14:21` | `In the Law it is written: "By men of other tongues and by the lips of foreigners I will speak to this people, and even then they will not listen to me, says the Lord."` | before, after | **about** — "In the Law it is written", and the quotation names the Lord |
| 2 | `2 Chronicles 25:4` | `But he did not put their children to death, according to what is written in the law, in the book of Moses, where the LORD commanded, saying: 'Fathers shall not be put to death for their children, nor children for their fathers; but each shall die for his own sin.'` | before, after | **about** — "written in the law, in the book of Moses" |
| 3 | `Genesis 19:14` | `So Lot went out and spoke to his sons-in-law, who were to marry his daughters, and said, 'Arise, get out of this place, for the LORD is about to destroy the city.' But he seemed like one who jests in the eyes of his sons-in-law.` | **before only** | **not about** — the only `law` is inside `sons-in-law`; the verse is about Lot and the destruction of Sodom |
| 4 | `2 Kings 14:6` | `But the sons of the assassins he did not put to death, according to what is written in the Book of the Law of Moses, where the LORD commanded, saying: 'Fathers shall not be put to death for the sons, nor shall sons be put to death for the fathers; rather, each person shall be put to death for his own sin.'` | before, after | **about** — "the Book of the Law of Moses" |
| 5 | `Daniel 9:13` | `Just as it is written in the Law of Moses, all this calamity has come upon us; yet we have not entreated the favor of the LORD our God by turning from our iniquities and giving attention to your truth.` | before, after | **about** — "written in the Law of Moses" |
| 6 | `Jeremiah 9:13` | `And the LORD said, "Because they have forsaken My law, which I set before them, and have not obeyed My voice, nor walked in it."` | before, after | **about** — "they have forsaken My law" |
| 7 | `Deuteronomy 31:26` | `Take this Book of the Law and place it beside the Ark of the Covenant of the LORD your God, so that it may be there as a witness against you.` | before, after | **about** — "this Book of the Law" |
| 8 | `Leviticus 6:25` | `Speak to Aaron and to his sons, saying, 'This is the law of the sin offering: in the place where the burnt offering is slaughtered, the sin offering shall be slaughtered before the LORD; it is most holy.'` | before, after | **about** — "This is the law of the sin offering" |
| 9 | `Luke 2:23` | `just as it is written in the Law of the Lord: "Every male who opens the womb shall be called holy to the Lord"` | **after only** | **about** — an exact citation of "the Law of the Lord" |

After the fix all eight served rows are about the Law of the Lord. The packet
lost nothing it should have kept: seven rows are unchanged, and the eighth
replaced the one row whose match was an accident.

### The shape: a post-filter on the topic path, not a boundary in the read

The obvious fix — a word-boundary predicate inside `readStoredVerses` — was
refused because that read has three other callers whose measured behaviour
depends on substring semantics:

1. **The exact-quote arm counts rarity through it.** `readQuoteCandidates` reads
   `%phrase%` and the arm refuses a phrase above `TOPIC_QUOTE_RARITY_CEILING =
   5`. `burnt offering` is **269** literal rows and **191** word-boundary rows;
   `burnt offerings` is 84 both ways. A boundary rule in the shared read changes
   guard 6's rarity, which is the same mistake the 2026-12-08 punctuated-quote
   pass measured and backed out.
2. **`search_scripture` is the same read**, so general mode would change with
   it.
3. **The collocation gate counts rows in SQL** (`TOPIC_COLLOCATION_FLOOR = 10`)
   and the candidate cap is a SQL limit; a JS boundary rule cannot be pushed
   into either without a second read.

So the change is `readTopicVerses` in `lib/services/study-context.ts`: it calls
`readStoredVerses` exactly as before and filters the returned hits. Six call
sites use it — the anchor plan read, the collocation gate, the practice arm, the
promise arm, and the supporting-theme AND reads. The quote arm's
`readQuoteCandidates`, `readStoredVersesByReference` and the named-passage path
still call `readStoredVerses` directly. The read's filters, cap, dedupe and
`order by reference, created_at, id` are untouched; the one export it needed is
`safeLikeTerm` from `general-tools.ts`, so the filter tests the string the SQL
searched for (a question's `o'clock` was read as `o clock`).

Quantifiers are preserved: an AND read keeps a row only if **every** term starts
at a word start, and the practice/promise arms keep a row if **any** term does
(`any: true`), which is how those arms read in SQL. Applying the AND quantifier
to an OR read would have narrowed them to nothing.

### The boundary rule, stated precisely

> A term occurs at a word start iff at least one occurrence begins at index 0 of
> the stored text, or the character immediately before it is neither an ASCII
> letter (`[A-Za-z]`) nor a hyphen (`-`).

The comparison is lowercased; the characters **after** the term are never
examined; every occurrence is tested, so a verse that prints the term once
inside a compound and once on its own is kept; punctuation is not normalised.

Consequences, stated rather than assumed:

- `kingdom` matches `kingdoms`, `kingdom's`, `Kingdom.` and `(kingdom)` — the
  right-hand side is unconstrained, which is what keeps inflection working.
- `law` matches `laws`, `lawgiver` and `law's`, and matches neither
  `sons-in-law` nor `daughter-in-law`.
- a term that only ever prints inside a hyphenated compound is now unreachable
  by topic search: `guilt-offering` no longer matches `offering`. One row was
  measured and accepted (see the inflection table), because a hyphen cannot be
  both part of a word and a boundary, and the alternative — JavaScript `\b` or
  PostgreSQL's `~ '[[:<:]]'` — treats the hyphen as a boundary, which is the
  defect.
- `[A-Za-z]` rather than `\w`, because `\w` includes digits and underscore, so
  `law2` and `law_` are not word starts.

### The four inflections do not regress

Counts over `cached_translations` (`ui_language = 'en'`,
`translation_style = 'theological'`, `generation_mode = 'auto'`): literal
`%term%` rows, the rows the boundary rule keeps, and the rows printing the
plural.

| term | literal rows | boundary rows | rows printing the plural | plural rows kept |
| --- | ---: | ---: | ---: | ---: |
| `kingdom` | 372 | 372 | 55 | 55 |
| `offering` | 695 | 694 | 213 | 213 |
| `prophet` | 453 | 453 | 224 | 224 |
| `disciple` | 259 | 259 | 233 | 233 |

Every one of the 725 plural rows is kept. The one drop is `Leviticus 14:28`
("the guilt-offering blood"), the accepted compound cost above, not an
inflection. The reader-side matcher (`topicMatcher`, which allows a trailing
`s`) is unchanged and its derived term still passes the left test.

### Guard exposure: five processes per question, all five fields

Fields are reference, note, `passageSha`, `crossRefSha`, `lexiconSha`. Every row
below is **5/5 identical** after the change and 5/5 identical before it.

| # | question | reference | passage sha | cross-refs | lexicon sha |
| ---: | --- | --- | --- | --- | --- |
| 1 | `Why does God allow suffering in the world?` | James 5:10; Hebrews 2:9; Philippians 3:10; Job 2:13; 1 Peter 4:13; 2 Corinthians 1:5; 2 Peter 2:13; 2 Timothy 3:11 | `35e25d5acdf568b0` | 6 / `bd33f4301c887308` | `382d2ae4ae8e94cd` |
| 2 | `I feel anxious all the time` | 1 Corinthians 7:34; Jeremiah 38:19; 1 Samuel 10:2; Joshua 22:24; Isaiah 35:4; Matthew 6:31; Philippians 4:6; 2 Kings 4:13 | `c37ad3086ae95042` | 6 / `3d26b11bf2fe42b2` | `f59ebc856cd90bd2` |
| 3 | `Tell me about Jesus` | John 18:37; 2 Corinthians 1:19; Mark 10:21; 1 Thessalonians 4:14; 1 John 5:1; Acts 10:48; Matthew 16:24; Luke 7:22 | `457561d6d217321b` | 6 / `ef4498b22efe93b6` | `3d5688e9d9fb31f7` |
| 4 | `How can I find rest?` | Matthew 11:29; Ruth 1:9; Job 3:17; Proverbs 21:16; Jeremiah 6:16; Psalms 55:6; Jeremiah 31:2 | `f6fc35524de00eb7` | 6 / `c3067b2b6c026516` | `6b6db39fdfb0ec72` |
| 5 | `the Holy Spirit` | Luke 1:35; Acts 13:2; Luke 2:26; Matthew 1:20; John 14:26; Acts 9:17; 1 Corinthians 6:19; Mark 12:36 | `5fb8c6756c7f3f20` | 6 / `d5eb610ed65aa9ec` | `ea0c20ed14094e69` |
| 6 | `burnt offering` | 1 Chronicles 16:40; Judges 13:23; Exodus 32:6; 1 Samuel 13:9; Genesis 22:3; 1 Kings 18:38; 2 Chronicles 29:27; Judges 21:4 | `c7d0584f181bbe01` | 6 / `c54064de52810a39` | `d9b6ba9a30f9b9ba` |
| 7 | `What does dianoia mean?` | — | `e3b0c44298fc1c14` | 0 / `e3b0c44298fc1c14` | `a93e8751c82bfb6f` |
| 8 | `What does reshit mean?` | — | `e3b0c44298fc1c14` | 0 / `e3b0c44298fc1c14` | `5de384529ec9a439` |
| 9 | `What does hesed mean?` | — | `e3b0c44298fc1c14` | 0 / `e3b0c44298fc1c14` | `562faf08395ee091` |
| 10 | `What does John 1:14 say about the Word becoming flesh?` | John 1:14 | `f9b5787826f402fa` | 6 / `3e5f1e320c293199` | `3ba95c38cf26125f` |

**The eighteen served quotations are 5/5 stable on all five fields** — the
questions and hashes are the table under "The eighteen served quotations" above,
re-measured after this change and unchanged.

**The six collocations and the two divine names**, 5/5 each on all five fields:

| question | reference | passage sha | cross-refs | lexicon sha |
| --- | --- | --- | --- | --- |
| `the kingdom of God` | — | `51ab871541fc9e1a` | 6 / `9bf5c8c0556fca0d` | `7253fb27b2e08bc8` |
| `the house of Israel` | — | `db66ee31ec2c09c9` | 6 / `2ebb91eb608436e1` | `8ca6c7bc3e3221f8` |
| `the love of God` | — | `b76a1efab61d7dfc` | 6 / `fb333da493f1d08b` | `ac965f0cd7395872` |
| `the grace of God` | — | `c7f263482db43b21` | 6 / `af52ad353755e4ff` | `9c48bdbbfbf178bf` |
| `the word of God` | — | `7d06adf4aed29736` | 6 / `eebe86c9df44708d` | `34070bba1acc4483` |
| `the son of God` | — | `7d06adf4aed29736` | 6 / `eebe86c9df44708d` | `34070bba1acc4483` |
| `Tell me about Jesus` | as guard 3 | `457561d6d217321b` | 6 / `ef4498b22efe93b6` | `3d5688e9d9fb31f7` |
| `Tell me about God` | — | semantic `91d64df2742f9ce2` / lexical fallback `7d06adf4aed29736` | unchanged both variants | unchanged both variants |

`Tell me about God` is the one answer with two by-design variants, and the
semantic arm can lose its provider read. Five processes returned the semantic
variant 5/5, and every lexical-fallback run reproduced the same five fields as
before the change; neither variant moved.

### Cost

Each run is one fresh process, three runs per question, alternating the two
trees so server drift hits both.

| question | before (ms) | before p50 | after (ms) | after p50 | delta p50 |
| --- | --- | ---: | --- | ---: | ---: |
| `Tell me about God` | 4469 / 4474 / 7412 | 4474 | 4435 / 5164 / 7370 | 5164 | +690 |
| `the kingdom of God` | 1752 / 1867 / 3444 | 1867 | 2563 / 2621 / 3104 | 2621 | +754 |
| `the law of the Lord` | 2281 / 2327 / 4237 | 2327 | 2266 / 2850 / 3895 | 2850 | +523 |
| `John 1:14` | 330 / 342 / 384 | 342 | 295 / 313 / 391 | 313 | −29 |

A second batch of five processes per question put the p50 delta at +225 ms
(`the kingdom of God`) and +196 ms (`the law of the Lord`), with the before and
after ranges overlapping in every question. The filter is not the cost: timed
in-process over a real **999-row** hit set it is **p50 0.204 ms** (min 0.188,
max 2.246, 20 rounds), and on that `god` window it dropped 6 of 999 rows without
moving a single field of the `Tell me about God` lexical packet
(`7d06adf4aed29736`). The deltas above are the arms' network spread (the before
run of `the kingdom of God` had a 3,444 ms outlier, the after run none), not the
post-filter.

### `the kingdom of heaven` stays bare

`heaven` is not in `TOPIC_COLLOCATION_QUALIFIERS` (god/lord/israel/christ/spirit),
so the question still plans the bare head `kingdom` and serves
`Matthew 11:11; 2 Chronicles 2:12; Deuteronomy 3:21; 2 Chronicles 21:4;
Ecclesiastes 4:14; 2 Kings 19:15; Amos 6:2; Daniel 11:4` (`cf2459bc284e28ab`,
unchanged by this pass: `kingdom` loses no rows to the boundary rule, 372/372).

The phrase counts make `heaven` look admissible — `kingdom of heaven` is 32
stored rows, above `TOPIC_COLLOCATION_FLOOR = 10` — so it was measured by
temporarily adding `heaven` to the qualifier set on a `3104660` worktree. The
ANDed `kingdom` + `heaven` packet is
`Matthew 11:11; 2 Chronicles 2:12; Matthew 19:12; 2 Kings 19:15; Daniel 11:4;
Ezra 1:2; 1 Chronicles 29:11; Luke 11:2` (`0d7caa42a85b9459`, note "match for
kingdom and heaven").

| row | prints the phrase? | judgement |
| --- | --- | --- |
| `Matthew 11:11` | yes | about the kingdom of heaven |
| `Matthew 19:12` | yes | about the kingdom of heaven |
| `2 Chronicles 2:12` | no | Huram blesses the LORD who made the heavens, and because of his love for David "set him on the throne to build a house for his kingdom" — two unrelated senses |
| `2 Kings 19:15` | no | Hezekiah prays to the God who made heaven and earth, "the kingdoms of the earth" are cited by the envoy's letter — unrelated senses |
| `Daniel 11:4` | no | a geopolitical kingdom is broken and divided "toward the four winds of heaven" — unrelated senses |
| `Ezra 1:2` | no | Cyrus: "all the kingdoms of the earth… the God of heaven has given me" — unrelated senses |
| `1 Chronicles 29:11` | no | doxology: "Yours is the kingdom", "all that is in the heavens" — unrelated senses |
| `Luke 11:2` | no | the Lord's Prayer: "Your kingdom come… on earth as it is in heaven" — the kingdom of God, not the phrase |

The ANDed packet is **2 of 8** verses about the kingdom of heaven against the
bare packet's **1 of 8**, and five of the eight are the co-occurrence class the
head list exists to refuse: the Old Testament pairs "kingdoms of the earth" with
"heaven and earth" constantly (the admission evidence recorded for `day` and
`will` above is the same pattern — `day of the lord` 30 phrase rows against 688
AND rows). The admission gate is the *about-verse* count measured after, not the
phrase-to-AND share, and every head admitted reached 4–8 of 8 (kingdom of god
1 → 6, house of israel 0 → 4, love of god 4 → 5, grace of god 5 → 7, …). 2 → not
admitted. **Decision: stays bare**, recorded with the measurement rather than a
guess; a future pass that wants the phrase served needs a phrase read (the quote
arm's mechanism at a floor, like `the word of God`/`the son of God` above), not
another qualifier.

### Tests and gates

- `tests/services/study-topic-passage.test.ts` gains two tests, 77 → **79**,
  none weakened or removed. The predicate test pins `kingdom`/`kingdoms`,
  `offering`/`offerings`, `prophet`/`prophets`, `disciple`/`disciples`,
  `lawgiver` and the refusals (`sons-in-law`, `daughter-in-law`,
  `guilt-offering`); the packet test builds `the law of the Lord` from a twelve-
  row Law pool plus Genesis 19:14 and asserts the reference does not contain
  `Genesis 19:14` and has length 8.
- Both tests **fail on `3104660`** (verified by copying the test file into a
  `3104660` worktree: the packet assertion fails with `expected [ Array(8) ] to
  not include 'Genesis 19:14'`, and the predicate cannot import
  `termStartsAtWord`). They pass after.
- `npx tsc --noEmit` clean.
- `npx vitest run` **5,011 tests in 334 files** (baseline 5,009; +2);
  `exact-quote.test.ts` **24**, `stored-verse-read.test.ts` **6**, both
  unchanged.
- `npm run lint` **57 errors / 242 warnings**, the baseline, none in a touched
  file (`npx eslint` on the three changed files reports nothing).
- `npx vitest run tests/seo/` **154**.

### Found, not fixed

- **General mode's `search_scripture` still substring-matches.** A model that
  calls it with `['law', 'lord']` ANDs the two through the same
  `readStoredVerses` and can still read Genesis 19:14 as evidence; the verifier
  will then accept a citation of it, because it was retrieved. It is much
  narrower in practice — the common call is the phrase, and
  `%law of the Lord%` does not match `sons-in-law` — but it is reachable. Not
  fixed here because closing it means changing the shared read the quote arm's
  rarity count depends on, which this pass was scoped to leave alone.
  **Fixed 2026-12-08 without changing the read** — the tool applies the same
  word-start test to its hits at its own call site, so the read stays
  substring-based for the quote arm. The reachable case turned out to be the
  one-term call (`law`), not the ANDed pair. Measured, with the served rows and
  the verifier's `verified` → `partial` move, in "General mode no longer reads
  evidence inside a hyphenated word (fixed 2026-12-08)".
- **`searchChurchWriters` has the same class over `historical_texts`.**
  `full_text.ilike.%term%` ANDed over the query's content terms, so a patristic
  sentence about "sons-in-law" can match a search for `law`. Not measured,
  because no guard reaches it; recorded with the general-mode item above.
  **Measured 2026-12-08, left unchanged:** the artefacts exist (`war-song`,
  `love-songs`, `ninety-three`, `sea-goddess`) but the rule changes none of the
  four results on five realistic queries while dropping up to 32 of 200
  candidates (`grace` → `disgrace`). The counts are in the section above.
- **The quote arm's punctuation normalisation still folds a hyphen to a space.**
  `quoteTextContains` compares `normaliseQuoteText` output, so `sons-in-law`
  becomes `sons in law`, and a **one-word** quotation `law` would still be
  "contained" in it. Unreached by any phrase (a phrase would need `the law of`,
  which the compound does not print), and the rarity ceiling refuses the words
  that would reach it (`law` 372 rows, `offering` 695, both above 5). A rare word
  that occurs **only** as a hyphen tail would still certify; no such word was
  found in the measured set.
- **A term printed only inside a hyphenated compound is now unretrievable by
  topic search.** That is the intended direction — a reader asking about the Law
  does not want Lot's sons-in-law — but it means `guilt-offering`,
  `mother-in-law` and every other compound head are no longer reachable through
  the compound's parts. One measured row (`Leviticus 14:28`), accepted.
- **The named-passage and reference reads are not filtered.** `readStoredVerses`
  is still substring-based for the quote arm, and `readStoredVersesByReference`
  reads coordinates and has no term to test; `search_scripture` now filters the
  hits it serves (2026-12-08) but the read underneath it is unchanged, and
  `searchChurchWriters` is unfiltered by measurement. The topic path's filter is
  the second of the two.

## General mode no longer reads evidence inside a hyphenated word (fixed 2026-12-08)

The section above closed the topic path and recorded two general-mode reads as
`Found, not fixed`. One of them builds the evidence a reply may cite, so its
defect is the more serious kind: `search_scripture` calls `readStoredVerses`
directly, and every row the read returns enters `verifyGeneralAnswer`'s evidence
list, where the whole test is "was this retrieved". A model that searched `law`
could therefore cite Genesis 19:14 — Lot's **sons-in-law** — as teaching about
the Law, and the verifier would certify it.

The previous note named the ANDed call (`['law', 'lord']`) as the reachable
shape. It is not: the tool's schema is `query: { type: 'string' }`
(`lib/services/general-chat.ts`) and `executeGeneralTool` passes
`String(args.query)`, so an array arrives as `law,lord`, `safeLikeTerm` folds
the comma to a space, and the read receives the single term `law lord` —
measured, it answers **0** rows ("No stored English verse contains \"law
lord\"."). The ANDed pair is a property of `readStoredVerses` (91 rows,
Genesis 19:14 among them), not of the tool. The reachable defect is the
single-term call, and it is much worse than one row.

### The artifact, before and after

`search_scripture('law')`, the real tool path, one process each, AIV. Before the
fix, seven of the eight served verses print `law` only as the tail of a
hyphenated kinship word:

| # | reference | stored text (AIV) | `law` occurs as | verdict |
| ---: | --- | --- | --- | --- |
| 1 | `Genesis 11:31` | `And Terah took Abram his son, and Lot the son of Haran his grandson, and Sarai his daughter-in-law, the wife of Abram his son; …` | `daughter-in-law` | not about the Law |
| 2 | `Genesis 19:12` | `Then the men said to Lot, 'Who else is here with you? Bring out your sons-in-law, your sons, your daughters, …'` | `sons-in-law` | not about the Law |
| 3 | `Genesis 19:14` | `So Lot went out and spoke to his sons-in-law, who were to marry his daughters, and said, 'Arise, get out of this place, for the LORD is about to destroy the city.' But he seemed like one who jests in the eyes of his sons-in-law.` | `sons-in-law` (twice) | not about the Law — this is the row that certified the verifier |
| 4 | `Genesis 26:5` | `Because Abraham obeyed my voice and kept my charge—my commandments, my statutes, and my laws.` | `laws` (word start) | about the Law |
| 5 | `Genesis 38:11` | `Then Judah said to Tamar his daughter-in-law, 'Remain as a widow in your father's house …'` | `daughter-in-law` | not about the Law |
| 6 | `Genesis 38:13` | `And it was told to Tamar, saying, 'Behold, your father-in-law is going up to Timnah to shear his sheep.'` | `father-in-law` | not about the Law |
| 7 | `Exodus 3:1` | `Now Moses was shepherding the flock of Jethro his father-in-law, the priest of Midian; …` | `father-in-law` | not about the Law |
| 8 | `Exodus 4:18` | `So Moses went and returned to Jethro his father-in-law and said, 'Please let me go …'` | `father-in-law` | not about the Law |

After the fix the tool serves eight verses and all eight are about the Law:

| # | reference | stored text (AIV) | `law` occurs as |
| ---: | --- | --- | --- |
| 1 | `Genesis 26:5` | `…my commandments, my statutes, and my laws.` | `laws` |
| 2 | `Exodus 12:49` | `There shall be one law for the native-born and for the stranger who sojourns among you.` | `law` |
| 3 | `Exodus 16:4` | `…that I may test them, whether they will walk in my law or not.` | `law` |
| 4 | `Exodus 16:28` | `How long will you refuse to keep my commandments and my laws?` | `laws` |
| 5 | `Exodus 18:16` | `…and I make known the statutes of God and His laws.` | `laws` |
| 6 | `Exodus 23:3` | `Do not show partiality to a poor person in their lawsuit.` | `lawsuit` |
| 7 | `Exodus 23:6` | `You shall not pervert the justice due to your poor in his lawsuit.` | `lawsuit` |
| 8 | `Exodus 24:12` | `…that I may give you the tablets of stone, and the law, and the commandment …` | `law` |

Rows 6 and 7 are retained because the rule is left-hand only: `lawsuit` begins
with `law`, which is the same accepted asymmetry that keeps `lawgiver` (and that
the topic section records as the cost of `guilt-offering`). The alternative —
examining the right-hand side — would refuse `kingdoms`, `offerings`, `prophets`
and `disciples`, which are the hits the rule exists to keep.

The ranking, the 200-row cap, the 400-character clipping and the evidence shape
are unchanged: this is a filter over the candidates the read returned, before
`searchOutcome` ranks and clips them. The count in the note moves with the
served rows (`Showing 8 stored verses matching "law"`, unchanged here only
because the filter left eight), and a query whose every match was a compound now
answers the honest miss ("No stored English verse contains \"law\".").

### Where the rule lives

`termStartsAtWord` moved out of `lib/services/study-context.ts` into its own
module, `lib/services/word-boundary.ts`, so both callers use one function and not
two copies:

- `study-context.ts` imports it and re-exports it, which keeps the topic pass's
  test and every existing import on the module they were written against;
  `readTopicVerses` is otherwise untouched.
- `general-tools.ts` imports it and `searchScripture` filters `read.hits` before
  handing them to `searchOutcome`.

`readStoredVerses` is unchanged. That is deliberate and was the topic pass's
reason for a post-filter: `readQuoteCandidates` reads `%phrase%` through it and
the exact-quote arm refuses a phrase above `TOPIC_QUOTE_RARITY_CEILING = 5`, so
`burnt offering` must keep counting **269** literal rows against **191**
word-start rows. Nothing in this pass touches that path.

### The verifier consequence, measured

`verifyGeneralAnswer` was called with one reply and one question — "What does
the law of the Lord mean?" and *"The law of the Lord is his instruction to his
people. Genesis 19:14 shows the Lord destroying the city, which is a picture of
the Law's judgment."* — against the evidence the tool returned on each tree. No
model call was made; this is the evidence input changing, not a turn-level run.

| | evidence references | Genesis 19:14 | verifier status | its reference status |
| --- | --- | --- | --- | --- |
| before | `Genesis 11:31, Genesis 19:12, Genesis 19:14, Genesis 26:5, Genesis 38:11, Genesis 38:13, Exodus 3:1, Exodus 4:18` | present | **`verified`** | `retrieved` |
| after | `Genesis 26:5, Exodus 12:49, Exodus 16:4, Exodus 16:28, Exodus 18:16, Exodus 23:3, Exodus 23:6, Exodus 24:12` | absent | **`partial`** | `not_retrieved` |

`unverified` carries `{ kind: 'reference', text: 'Genesis 19:14' }` after, and
the reply is not deleted or rewritten — the verifier annotates, as its contract
says. The only input that changed is the evidence list. `general-verification.ts`
was not edited.

### `searchChurchWriters`: measured, deliberately not changed

The same class exists over `historical_texts` (`full_text.ilike.%term%`, ANDed),
and hyphenated artefacts do occur there — `war-song`, `love-songs`,
`ninety-three`, `sea-goddess` — so the rule *could* be applied. It was measured
before changing anything. Full-table counts over all **10,440** rows:

| term | literal rows | word-start rows | refused |
| --- | ---: | ---: | ---: |
| `grace` | 2,481 | 2,324 | 157 (`disgrace`, `disgracefully` — letter prefix, no hyphen) |
| `baptism` | 655 | 655 | 0 |
| `regeneration` | 215 | 214 | 1 (`unregeneration`) |
| `one` | 8,524 | 7,430 | 1,094 (`anyone`, `alone`, `none`, `gone`) |
| `god` | 7,222 | 7,205 | 17 (`sea-goddess`, `ungodly`) |
| `three` | 2,016 | 2,009 | 7 (`ninety-three`, `forty-three`, `sixty-three`) |
| `persons` | 1,828 | 1,828 | 0 |
| `song` | 328 | 320 | 8 (`war-song`, `love-songs`) |
| `songs` | 128 | 127 | 1 (`love-songs`) |
| `allegory` | 52 | 52 | 0 |
| `bridegroom` | 105 | 105 | 0 |

The rule was then applied at the call site in a working tree and the tool run on
the five realistic queries, four results each, before and after:

| query | content terms | candidate rows | kept by the rule | read | results changed |
| --- | --- | ---: | ---: | --- | ---: |
| `grace` | `grace` | 200 | 168 | all-terms | **0 of 4** |
| `baptism` | `baptism` | 200 | 200 | all-terms | **0 of 4** |
| `regeneration` | `regeneration` | 200 | 199 | all-terms | **0 of 4** |
| `one God in three persons` | `one, god, three, persons` | 200 | 195 | all-terms | **0 of 4** |
| `Song of Songs allegory bridegroom` | `song, songs, allegory, bridegroom` | 120 | 120 | OR fallback | **0 of 4** |

The code's own OR-widening path was exercised by the last query (the all-terms
read is empty, so `readHistoricalRows` widens to 120 rows across body and title)
and its four results are unchanged. Net effect of the filter: zero results moved,
32 of 200 `grace` candidates lost to `disgrace`. That is recall removed for no
measured defect, so the filter was backed out and the function is unchanged. The
ranker already prefers a whole word (`whole.length * 10`) to a term inside a
longer one (`partial.length * 5`), which is why no artifact reaches the four-row
slice. The decision is recorded in `searchChurchWriters`'s own docstring so the
next pass does not re-derive it.

### The inflections do not regress

Counts over `cached_translations` (`ui_language = 'en'`,
`translation_style = 'theological'`, `generation_mode = 'auto'`) are the topic
section's figures, re-measured here: 372/372, 695/694, 453/453, 259/259. The
general-mode payload is byte-identical before and after for all four terms,
because every row in the served window prints the singular at a word start or
the plural (`kingdoms`, `offerings`, `prophets`, `disciples`) continues it:

| term | literal rows | boundary rows | `search_scripture` references before | after |
| --- | ---: | ---: | --- | --- |
| `kingdom` | 372 | 372 | `Genesis 10:10, Genesis 20:9, Exodus 19:6, Deuteronomy 3:4, 3:10, 3:13, 3:21, 17:18` | identical |
| `offering` | 695 | 694 | `Exodus 10:25, 18:12, 20:24, 24:5, 25:2, 29:14, 29:18, 29:24` | identical |
| `prophet` | 453 | 453 | `Exodus 7:1, 15:20, Deuteronomy 13:1, 13:3, 13:5, 18:15, 18:18, 18:20` | identical |
| `disciple` | 259 | 259 | `Isaiah 8:16, Matthew 10:1, 10:24, 10:25, 10:42, 11:1, 11:2, 12:1` | identical |

A multi-term AND read still returns rows: `readStoredVerses(['jesus', 'born'],
200)` is **10** rows, **8** of them stay under the rule, and the two it refuses
(`Matthew 1:25`, `Revelation 1:5`) print `born` only inside `firstborn`:

| | rows | references |
| --- | ---: | --- |
| read | 10 | `1 John 5:1, 1 Peter 1:3, John 18:37, John 3:3, John 3:5, John 8:58, Matthew 1:16, Matthew 1:25, Matthew 2:1, Revelation 1:5` |
| kept | 8 | `1 John 5:1, 1 Peter 1:3, John 18:37, John 3:3, John 3:5, John 8:58, Matthew 1:16, Matthew 2:1` |

That ANDed read is not reachable through `search_scripture` (one string term),
so the table documents the rule's behaviour rather than a tool payload.

### Guard exposure: all five fields, five processes each

The ten ranking guards and `Tell me about God` are packet-path questions, and
this change does not reach that path: `buildStudyPacket` reads through
`readTopicVerses` (unchanged apart from the import) and never calls
`searchScripture`. Confirmed by measurement rather than by inspection —
`scripts/pastoral-retrieval-probe.ts`, one question per process, five processes
each, comparing reference, note, `passageSha`, `crossRefSha` and `lexiconSha`:

| # | question | reference | passage sha | cross-refs | lexicon sha |
| ---: | --- | --- | --- | --- | --- |
| 1 | `Why does God allow suffering in the world?` | 5/5 `James 5:10; Hebrews 2:9; Philippians 3:10; Job 2:13; 1 Peter 4:13; 2 Corinthians 1:5; 2 Peter 2:13; 2 Timothy 3:11` | `35e25d5acdf568b0` | 6 / `bd33f4301c887308` | `382d2ae4ae8e94cd` |
| 2 | `I feel anxious all the time` | 5/5 | `c37ad3086ae95042` | 6 / `3d26b11bf2fe42b2` | `f59ebc856cd90bd2` |
| 3 | `Tell me about Jesus` | 5/5 | `457561d6d217321b` | 6 / `ef4498b22efe93b6` | `3d5688e9d9fb31f7` |
| 4 | `How can I find rest?` | 5/5 | `f6fc35524de00eb7` | 6 / `c3067b2b6c026516` | `6b6db39fdfb0ec72` |
| 5 | `the Holy Spirit` | 5/5 | `5fb8c6756c7f3f20` | 6 / `d5eb610ed65aa9ec` | `ea0c20ed14094e69` |
| 6 | `burnt offering` | 5/5 | `c7d0584f181bbe01` | 6 / `c54064de52810a39` | `d9b6ba9a30f9b9ba` |
| 7 | `What does dianoia mean?` | — | `e3b0c44298fc1c14` | 0 / `e3b0c44298fc1c14` | `a93e8751c82bfb6f` |
| 8 | `What does reshit mean?` | — | `e3b0c44298fc1c14` | 0 / `e3b0c44298fc1c14` | `5de384529ec9a439` |
| 9 | `What does hesed mean?` | — | `e3b0c44298fc1c14` | 0 / `e3b0c44298fc1c14` | `562faf08395ee091` |
| 10 | `What does John 1:14 say about the Word becoming flesh?` | `John 1:14` 5/5 | `f9b5787826f402fa` | 6 / `3e5f1e320c293199` | `3ba95c38cf26125f` |

Every row is one variant across its five processes and equals the value the
topic section recorded. `Tell me about God` has two by-design variants; the
semantic one is `91d64df2742f9ce2` / `6` / `a53cd9a9d4fd3110` /
`e26d5e029e309810` (4 of 5 runs here) and the lexical fallback is
`7d06adf4aed29736` / `6` / `eebe86c9df44708d` / `34070bba1acc4483` (1 of 5).
Five processes on the pre-change tree returned the semantic variant 5/5 with the
same five fields, and the lexical fallback's three hashes are the ones the topic
section records, so neither variant moved.

### Tests and gates

- `tests/services/general-tools-search-boundary.test.ts` is new: **6 tests**. It
  pins the refused hyphen row (`sons-in-law`), a refused letter-prefixed word
  (`disgrace`), two kept plurals (`kingdoms`, `burnt offerings` for `offering`),
  the honest miss when every match was a compound, and — as a deliberate
  no-regression guard — that `readStoredVerses` itself still returns the
  `sons-in-law` row, because the quote arm's rarity count depends on it.
- Four of the six **fail** on `7a4507f` (the test file copied into a worktree;
  the two that pass are the plural and shared-read guards). They pass after.
- `npx tsc --noEmit` clean.
- `npx vitest run` **5,017 tests in 335 files** (baseline 5,011 / 334; +6 tests,
  +1 file). `tests/services/study-topic-passage.test.ts` **79** and
  `general-tools-gaps` **9**, `general-tools-edition` **4**,
  `general-chat` **38**, `general-chat-parallel` **8**, `stored-verse-read`
  **6**, all unchanged.
- `npm run lint` **57 errors / 242 warnings** — the baseline; `npx eslint` on
  the four changed/added files reports nothing.
- `npx vitest run tests/seo/` **154**.

### Found, not fixed

- **`lawsuit` is served for `law`, and `firstborn` is refused for `born`.** Both
  are the left-hand rule working as designed, and both are recorded rather than
  fixed because the right-hand side is what keeps `kingdoms` and `offerings`.
  Neither is a defect of the filter: `lawsuit` is a real English word about law,
  and `firstborn` is a different lexeme from `born`.
- **`searchChurchWriters` remains substring-based.** Measured above: no result
  moves, so no reason to narrow recall. A future query whose four-row slice is
  actually reached by an artifact is the case that would justify it.
- **The quote arm's punctuation fold is unchanged.** `quoteTextContains` still
  normalises a hyphen to a space, so a one-word quotation `law` would be
  "contained" in `sons-in-law`; the rarity ceiling refuses `law` (372 rows). The
  topic section records this and this pass does not touch it.
- **The tool still searches one term.** `search_scripture`'s schema is a single
  `query` string, so the ANDed read the previous note named was never reachable
  from a model call; a future schema that admits an array would need the filter
  extended from one term to the read's term list (the topic path's `every` /
  `any` quantifiers are the shape to copy).

## A broad search window dropped the end of the canon (fixed 2026-12-08)

`search_scripture` read its candidates at a hardcoded **200** rows. The read
orders by `reference` as a **string** — the ordering `3104660` added so a capped
read is deterministic — so its cap is an alphabetical window over the canon,
not a sample: the 200-row `kingdom` window ran `1 Chronicles 10:14` …
`James 2:5`, which is every book from `1 Chronicles` to `James` in string
order. Every book whose name sorts after `James` — Matthew, Mark, Luke, John,
Psalms, Romans, Revelation, Job, Judges, Leviticus, Numbers … — was
unreachable. A model asking about the kingdom could therefore only be handed
Torah, and a Gospel verse about the kingdom of God could not become evidence at
all.

This is a quality defect the determinism pass made visible but did not cause:
before `3104660` the window was arbitrary, after it the window is arbitrary
*and* consistently the early alphabet.

### The completeness table

Measured on the live corpus, under the read's own filters (`cached_translations`,
`ui_language = 'en'`, `translation_style = 'theological'`,
`generation_mode = 'auto'`), one process per read:

| query | literal rows | cap 200: rows / books | cap 1,000: rows / books | late-canon candidates at 1,000 |
| --- | ---: | --- | --- | --- |
| `kingdom` | 372 | 200 / 29 | **371 / 45** | Matthew 54, Mark 19, Luke 44, John 3, Romans 1, Revelation 9 |
| `law` | 471 | 200 / 24 | **470 / 49** | Matthew 22, Mark 6, Luke 21, John 14, Romans 54 |
| `prophet` | 453 | 200 / 19 | **453 / 44** | Gospels present; the late-canon candidates include `Hebrews 11:32` and `James 5:10` |
| `dianoia` (narrow miss) | 0 | 0 / 0 | 0 / 0 | — |

The one row short of the literal total at 1,000 is a quarantined row, not
truncation: `Mark 15:50` (for `kingdom`) and `Mark 15:56` (for `law`) carry
`metadata` that marks them unservable, and `readStoredVerses` drops them. No
reference is duplicated in either set (372 distinct references for 372
`kingdom` rows, 471 for 471 `law` rows). At 200 the window held 29 and 24 books
respectively; the missing tail is the whole post-`James` canon.

### The fix

`SEARCH_CANDIDATE_CAP = 1_000` in `lib/services/general-tools.ts`, and
`searchScripture` reads at that cap instead of `200`. It is the read's own
maximum: `readStoredVerses` clamps to 1,000 because that is what one PostgREST
response returns. Nothing else changed — the `reference, created_at, id`
ordering, the clamp, the filters, the quarantine drop, the dedupe, the
word-start filter, the 400-character clipping and the served-eight shape are
exactly as they were. The change is candidates, not output shape.

Completeness is therefore bounded by the read's maximum, and that bound must be
stated: a term with more than 1,000 literal rows is still a window. Measured:
`god` **4,077** rows and `lord` **6,696** rows, so at 1,000 `god` returns 999
hits over 18 books (`1 Samuel` … `3 John`) and `lord` 1,000 over 8. The fix
completes every ordinary broad term and does not complete the two commonest
divine names; completing those needs a paged read (the lexicon catalogue's
shape), which this pass deliberately did not add.

### Cost

One process per run, three runs each as requested, then a seven-round repeat
because the connection's spread is larger than some of the deltas. `total` is
the whole tool path (read + word-start filter + canonical rank + clip); `read`
is `readStoredVerses` alone; bytes are the decoded response body measured by a
`fetch` wrapper (PostgREST through the edge sends no `content-length`, so the
decoded size is the only honest number). Every read is one request.

Three runs, cap 200 → 1,000:

| query | 200 ms (p50 / p95) | 1,000 ms (p50 / p95) | Δp50 | bytes 200 → 1,000 |
| --- | ---: | ---: | ---: | ---: |
| `kingdom` | 346 / 383 | 360 / 411 | +14 | 577,002 → 1,023,151 |
| `law` | 285 / 361 | 405 / 637 | +120 | 564,897 → 1,296,909 |
| `prophet` | 243 / 435 | 424 / 536 | +181 | 547,809 → 1,233,732 |
| `dianoia` (2 bytes) | 179 / 191 | 239 / 272 | +60 | 2 → 2 |

The narrow miss moves +60 ms on a **2-byte** response, so that is the process
noise floor, not the cap. Seven runs, alternating the caps so server drift is
shared:

| query | 200 ms (p50 / p95) | 1,000 ms (p50 / p95) | Δp50 | read p50 200 → 1,000 |
| --- | ---: | ---: | ---: | ---: |
| `kingdom` | 276 / 320 | 402 / 429 | **+126** | 220 → 293 |
| `law` | 277 / 362 | 450 / 498 | **+173** | 219 → 317 |
| `prophet` | 242 / 1,039 | 520 / 1,166 | **+278** | 192 → 384 |

So the added latency is real and material at the tail of a broad search:
**+126 to +278 ms p50** and **+0.45 to +0.73 MB** more body per call. It is
paid on a general-mode turn whose budget is 20 s of retrieval and 6 s per call,
so a broad search still fits; it is not free and is not hidden. Most of the
bytes are `metadata` (~2.9 KB of every ~2.9 KB row), which the read selects
only for `isQuarantinedRow` — a narrower select is the obvious next saving and
is recorded below rather than attempted here.

### The served eight, before and after

The tool's selection is `searchOutcome`'s **canonical** sort (book order, then
chapter, then verse) followed by a slice of eight. It is not a relevance rank,
and that matters to what the cap can achieve.

`search_scripture('kingdom')` **before** (cap 200):

| # | reference | stored text (AIV) | judgement |
| ---: | --- | --- | --- |
| 1 | `Genesis 10:10` | And the beginning of his kingdom was Babel, and Erech, and Accad, and Calneh, in the land of Shinar. | Nimrod's realm — a mundane kingdom |
| 2 | `Genesis 20:9` | Then Abimelech summoned Abraham … you have brought upon me and upon my kingdom a great sin … | Abimelech's realm — mundane |
| 3 | `Exodus 19:6` | And you shall be to Me a kingdom of priests and a holy nation … | Israel's vocation — figurative, not the kingdom of God |
| 4 | `Deuteronomy 3:4` | … there was not a single town that we did not take … the kingdom of Og in Bashan. | territory — mundane |
| 5 | `Deuteronomy 3:10` | … as far as Salecah and Edrei—cities of the kingdom of Og in Bashan. | territory — mundane |
| 6 | `Deuteronomy 3:13` | … all Bashan, the kingdom of Og, I gave to the half-tribe of Manasseh … | territory — mundane |
| 7 | `Deuteronomy 3:21` | … so will the LORD do to all the kingdoms into which you are about to cross. | the nations' realms — mundane |
| 8 | `Deuteronomy 17:18` | And it shall be, when he sits upon the throne of his kingdom … | a king's throne — mundane |

**After** (cap 1,000, canonical selection): rows 1–3 identical; `Numbers 24:7`
("his king shall be higher than Agag, and his kingdom shall be exalted") and
`Numbers 32:33` ("the kingdom of Sihon … and the kingdom of Og") enter at 4 and
5; `Deuteronomy 3:4`, `3:10`, `3:13` stay at 6–8; `Deuteronomy 3:21` and
`17:18` leave. Every one of the eight is still a king's realm or territory,
except `Exodus 19:6`'s "kingdom of priests". **The judgement was that the served
set did not get better, and no Gospel verse was served.** This table describes
the cap-only tree on 2026-12-08; the selection was replaced the same day and the
live eight is in "A search serves relevance, not the start of the canon" below.

The Gospel rows are now *candidates* — `Matthew 10:7`, `Matthew 11:11`,
`Matthew 11:12`, `Matthew 12:25`, `Mark 1:15`, `Luke 10:9`, `John 3:3`,
`John 18:36`, `Romans 14:17`, `Revelation 11:15` — but `kingdom` has more than
eight canonically earlier matches, so the slice of eight never reaches them.
The cap was necessary and is not sufficient: the second cause is the selection
order, which is `Found, not fixed` below. The test suite pins the candidate
completeness (a term whose matches all sort after `James` now serves them);
it does not claim a Gospel verse for `kingdom`, because the tool does not serve
one.

Where the cap *does* change the served set is a term whose matches live after
the alphabetical cut. `disciple` (259 rows) is the measured case: at 200 the
window ends inside Matthew at `14:22`, so the served eight was `Isaiah 8:16;
Matthew 10:1; 10:24; 10:25; 10:42; 11:1; 11:2; 12:1`; at 1,000 it is
`Isaiah 8:16; Matthew 5:1; 8:21; 8:23; 8:25; 9:10; 9:11; 9:14`. Still Matthew,
because Matthew is the canonically first book that prints the word, but the
Sermon on the Mount's opening and the call of Matthew were unreachable before.

`search_scripture('law')` is identical before and after —
`Genesis 26:5; Exodus 12:49; 16:4; 16:28; 18:16; 23:3; 23:6; 24:12` — because
its canonically first matches are in Genesis and Exodus, both inside the old
window. Seven are about the Law and two are about a `lawsuit`, which is the
left-hand word-start rule working as designed (the previous section records
it). No `sons-in-law` row returns.

`search_scripture('prophet')` moves from `Exodus 7:1; 15:20; Deuteronomy 13:1;
13:3; 13:5; 18:15; 18:18; 18:20` to `Genesis 20:7; Exodus 7:1; 15:20;
Numbers 11:29; 12:6; Deuteronomy 13:1; 13:3; 13:5`. All eight print the noun
`prophet` in its plain sense (Abraham, Aaron, Miriam, Moses' wish, the false
prophet test); this is new breadth, not a new sense.

### The topic anchor: measured with a complete window, and kept

The same truncation affects the topic anchor read for a broad single term. That
read already uses `TOPIC_CANDIDATE_CAP = 1000`, which is the read's maximum, so
"make it complete" means paging over more than 1,000 rows — a change to
`readStoredVerses`'s clamp and request shape, which this pass excludes. It was
measured anyway, in a scratch tree that paged the read and raised the topic cap
to 5,000, and the scratch change was reverted before the commit.

`god` holds **4,077** rows. The current anchor reads 999 of them over 18 books
(`1 Samuel` … `3 John`), and `the word of God`'s pinned packet is that window's
product: `1 John 3:9; 1 Chronicles 11:19; Acts 2:36; 1 Thessalonians 4:14;
Galatians 4:4; 1 Corinthians 8:5; 1 Peter 5:10; 1 Samuel 20:12`, sha
`7d06adf4aed29736`, p50 **2,848 ms** (1,922–6,423 over five processes).

With the complete window (4,077 rows, five paged requests) the packet becomes
`Judges 13:7; 1 Chronicles 11:19; Acts 2:36; 1 Thessalonians 4:14; 1 John 3:9;
1 Corinthians 8:5; Ephesians 2:16; 1 Samuel 20:12`, sha `01a552fb5e02c39e`,
lexicon sha `a510f6c07dc7e9fd`, p50 **~4,611 ms** (3,528 and 5,694 in two
runs). Two rows are exchanged:

| | reference | text | judgement |
| --- | --- | --- | --- |
| out | `Galatians 4:4` | But when the fullness of time had come, God sent forth his Son, born of a woman, born under the law, | God's initiative in the incarnation |
| out | `1 Peter 5:10` | And the God of all grace, who called you into His eternal glory in Christ Jesus … will Himself restore you … | God's grace and restoration |
| in | `Judges 13:7` | Behold, you are pregnant and will bear a son … the boy will be a Nazirite of God … | Samson's birth announcement — not about God's word, and a worse row |
| in | `Ephesians 2:16` | and might reconcile both in one body to God through the cross … | reconciliation — not about God's word |

Neither replacement is about "the word of God", `Judges 13:7` is a birth
narrative, and the packet is a last-resort `god` packet either way: the
collocation arm specifically measured `word`+`god` (262 rows, 49 printing the
phrase) as serving 1-of-8 collocation verses and refused it, so paging the
anchor cannot make this packet about the phrase. The complete window therefore
**does not improve the packet**, swaps two `god` verses for two other `god`
verses (one worse), costs **+1.7 s p50** and about **11 MB** of payload, and
would require the paged read this pass excludes. **It stays at
`TOPIC_CANDIDATE_CAP = 1000`.** `Tell me about God` is unaffected: its semantic
variant does not read this anchor (measured 5/5 unchanged), and its lexical
fallback would take the same wide packet.

### Guard exposure: five processes, all five fields

`buildStudyPacket` reads through `readTopicVerses` and never calls
`searchScripture`, so the change should not reach the packet path. Confirmed by
measurement, not inspection: `scripts/pastoral-retrieval-probe.ts`, one
question per process, **17 questions × 5 processes**, comparing `reference`,
`note`, `passageSha`, `crossRefSha` and `lexiconSha`. The values are the ones
the topic and determinism sections record; every one matched.

- **The ten ranking guards** — `Why does God allow suffering in the world?`,
  `I feel anxious all the time`, `Tell me about Jesus`, `How can I find rest?`,
  `the Holy Spirit`, `burnt offering`, `What does dianoia mean?`,
  `What does reshit mean?`, `What does hesed mean?`,
  `What does John 1:14 say about the Word becoming flesh?` — **5/5 on all five
  fields**, identical to the pinned table.
- **The six collocations** — `the kingdom of God`, `the house of Israel`,
  `the love of God`, `the grace of God`, `the word of God`, `the son of God` —
  5/5 on reference, note, passage sha and lexicon sha, identical to the pinned
  values (`the word of God` and `the son of God` both `7d06adf4aed29736`).
- **`Tell me about God`** — 4/5 the semantic variant
  (`91d64df2742f9ce2`) and 1/5 the lexical fallback (`7d06adf4aed29736`), the
  documented split; both variants' five fields are the pinned ones.

One field moved once, and it is a failed read rather than a packet change:
`the house of Israel`'s `crossRefSha` was 6 rows / `2ebb91eb608436e1` in four
processes and 0 rows / `e3b0c44298fc1c14` in one, while its `reference` and
`passageSha` were 5/5 `db66ee31ec2c09c9`. That is the cross-reference read's
transient fail-open (the class the topic section records for guard 1), not
anything `searchScripture` can reach.

### Tests and gates

- `tests/services/general-tools-search-window.test.ts` is new: **2 tests**. The
  pool has 200 rows from books that sort after `Matthew` canonically plus a
  `Matthew 4:17` at index 200, so a 200-row window cannot see it and a
  1,000-row read serves it first. The second test pins the call-site cap at the
  read's 1,000-row maximum.
- Both **fail on `5000005`** (verified by copying the file into a `5000005`
  worktree: 2 failed, 0 passed) and pass after. The live-corpus assertion — a
  `kingdom` candidate reaching a Matthew verse — is not in the default run
  because it needs the database; the mocked pool is the same shape and the live
  measurement is the table above.
- `npx tsc --noEmit` clean.
- `npx vitest run` **5,019 tests in 336 files** (baseline 5,017 / 335; +2
  tests, +1 file). `tests/services/general-tools-search-boundary.test.ts`
  **6**, `tests/services/stored-verse-read.test.ts` **6**,
  `tests/services/study-topic-passage.test.ts` **79**,
  `tests/services/exact-quote.test.ts` **24**, `general-tools-gaps` **9**,
  `general-tools-edition` **4**, `general-chat` **38**,
  `general-chat-parallel` **8** — all unchanged.
- `npm run lint` **57 errors / 242 warnings**, the baseline, none in a touched
  file.
- `npx vitest run tests/seo/` **154**.

### Found, not fixed

- **The served eight was canonical order, not relevance — fixed 2026-12-08.** At
  the time of that pass the window was fixed and the selection was not: with 54
  Matthew and 44 Luke kingdom candidates, `search_scripture('kingdom')` still
  served the canonically first eight matches, all Torah. A relevance-ranked
  `searchOutcome` was recorded rather than attempted inside a candidates-only
  pass, because it moves every broad search's payload. The selection now ranks
  by term density with canonical order as the tiebreak; the measurement and the
  before/after tables are in "A search serves relevance, not the start of the
  canon (fixed 2026-12-08)" below.
- **`god` (4,077 rows) and `lord` (6,696) remain windows at the read's 1,000-row
  maximum.** Completeness for those needs a paged read. The topic-anchor
  measurement above shows why paging is not obviously a gain: a complete `god`
  window does not improve the packet it was meant to improve, and it costs
  ~1.7 s.
- **The read selected `metadata` on every row for one quarantine test — fixed
  2026-12-08.** That was ~2.9 KB per row, so the 1,000-row cap cost 0.45–0.73 MB
  more than the 200-row cap, and `god` at 1,000 moved 2.8 MB. The read now
  selects `unservable:metadata->unservable`, the one key it decides on:
  measured 943,375 → 84,177 bytes on `kingdom`, 1,195,344 → 102,755 on `law`,
  1,137,868 → 102,062 on `prophet`, with the same row decisions and the same
  packet hashes (17 questions × 5 processes, see the new section).
- **`readStoredVersesByReference` still has no `id` tiebreaker** and
  `readCachedChapter` is still unordered over the seven duplicate references;
  both are recorded in the determinism section above and untouched here.

## A search serves relevance, not the start of the canon (fixed 2026-12-08)

The candidate-window fix in the section above completed the pool and left the
selection as the only truncation. `searchOutcome` sorted every candidate by
canonical order and sliced eight, so with 371 `kingdom` candidates over 45 books
the served eight were the canonically first eight — `Genesis 10:10;
Genesis 20:9; Exodus 19:6; Numbers 24:7; Numbers 32:33; Deuteronomy 3:4;
3:10; 3:13` — and every one is a mundane realm, a territory or a king's throne.
A model asking about the kingdom was handed Torah only, and the verifier then
certified a reply built on that evidence.

The fix is a relevance score with canonical order as the tiebreak. It is a
selection change only: the read, the 1,000-row cap, the word-start filter, the
400-character clip, the edition re-read, the fallback tracking, the evidence
shape and the `payload.note` contract are unchanged (the note's wording now
says "most relevant first (canonical order for ties)").

### The score

`relevanceScore(text, term)` in `lib/services/general-tools.ts` is:

```
score = (whole + 0.5 × prefix) / words
      + 0.02 × min(max(whole − 1, 0), 3)
```

- **`whole`** — the term as the whole token, its `s` plural (`kingdoms`), or its
  `'s` possessive (`kingdom's`). Counted 1 each.
- **`prefix`** — a word-start mention of a longer word: `restricted` and
  `restore` for `rest`, `Sinite` for `sin`, `lawsuit` for `law`. Counted 0.5
  each.
- **`words`** — the verse's word count. Density is the score's whole first
  term, which is what makes a short verse *about* the term outrank a long
  narrative that mentions it once: `Matthew 3:2` is eleven words built on the
  kingdom of heaven; `Genesis 20:9` is forty-five words mentioning Abimelech's
  kingdom once.
- **The repetition term** — 0.02 for each whole-word mention after the first,
  capped at three extra. It is a tie-break, not a second ranker: the largest
  bonus (0.06) is smaller than the gap between the served rows and the next
  eight for both measured terms (`kingdom` 0.091 vs 0.077, `law` 0.091 vs
  0.083), so it can reorder near-ties but cannot lift a once-mentioned long
  verse over a term-dense one. It is what puts `John 18:36` (three mentions) in
  the eight.
- **Canonical order** breaks equal scores, so the sort is total and the same
  list comes back on every process.

Two candidate signals were measured and **not** adopted:

- **The term as a phrase.** This tool issues one `ilike '%term%'`, so a
  multi-word query is already a contiguous phrase match; `kingdom of heaven`
  scores identically under every variant. A phrase bonus has nothing to add.
- **Position in the clause.** A +0.01 bonus when the first mention falls in the
  first ten words swapped `Isaiah 19:2` for `Daniel 2:39` in `kingdom`'s eight
  — one `kingdom against kingdom` verse for another — and only reordered `law`
  and `Melchizedek`. No measured gain.

There is also **no boost from another ranking system**. The packets have a topic
ranker, but it is a different read over a different question shape; importing
it would make `search_scripture` answer a curated passage order the model has
no reason to trust as "most relevant", and nothing measured supports it.

### The prefix half-weight, measured

Without the prefix half-weight, density lifts short verses that merely begin
with the term:

| query | served eight without the prefix half-weight | non-matches |
| --- | --- | --- |
| `rest` | `2 Corinthians 6:12` ("restricted" twice), `Lamentations 5:21` ("Restore"), `Exodus 16:30`, `Exodus 34:21`, `Isaiah 28:12`, `Leviticus 26:35`, `Psalms 126:4`, `Hebrews 4:9` | **3** (`restricted`, `Restore`, `Restore`) |
| `sin` | `1 John 3:4`, `1 John 5:17`, `Hosea 8:11`, `1 Corinthians 15:56`, `1 Peter 4:8`, `Job 13:23`, `Genesis 10:17`, `1 Chronicles 1:15` | **2** (the `Sinite`) |

With `prefix` at 0.5 both families leave the eight (`rest` → `Exodus 34:21;
Isaiah 28:12; Leviticus 26:35; Hebrews 4:9; Job 37:22; Matthew 22:6;
2 Chronicles 14:6; Ezra 4:10`; `sin` → `1 John 3:4; 1 John 5:17;
1 Corinthians 15:56; Job 13:23; John 8:34; 1 Kings 16:19; 1 Kings 16:13;
John 20:23`), and `kingdom` and `law` are unchanged in sense.

### `kingdom`, before and after

Before (canonical), the served eight and each verse's stored AIV text — the
table is the previous section's, re-measured through the tool:

| # | reference | stored text (AIV) | judgement |
| ---: | --- | --- | --- |
| 1 | `Genesis 10:10` | And the beginning of his kingdom was Babel, and Erech, and Accad, and Calneh, in the land of Shinar. | Nimrod's realm — mundane |
| 2 | `Genesis 20:9` | Then Abimelech summoned Abraham and said, 'What have you done to us? And how have I sinned against you, that you have brought upon me and upon my kingdom a great sin? …' | Abimelech's realm — mundane |
| 3 | `Exodus 19:6` | And you shall be to Me a kingdom of priests and a holy nation … | Israel's vocation — figurative |
| 4 | `Numbers 24:7` | … his king shall be higher than Agag, and his kingdom shall be exalted. | Balaam's oracle — a king's realm |
| 5 | `Numbers 32:33` | … the kingdom of Sihon king of the Amorites and the kingdom of Og king of Bashan … | territory — mundane |
| 6 | `Deuteronomy 3:4` | … the kingdom of Og in Bashan. | territory — mundane |
| 7 | `Deuteronomy 3:10` | … cities of the kingdom of Og in Bashan. | territory — mundane |
| 8 | `Deuteronomy 3:13` | … the kingdom of Og, I gave to the half-tribe of Manasseh … | territory — mundane |

After (relevance):

| # | reference | stored text (AIV) | judgement |
| ---: | --- | --- | --- |
| 1 | `Mark 3:24` | And if a kingdom is divided against itself, that kingdom cannot stand. | Jesus' teaching on a divided kingdom — Gospel, the term is the subject |
| 2 | `Psalms 145:13` | Your kingdom is an everlasting kingdom, and your dominion endures throughout all generations. | God's everlasting kingdom — divine |
| 3 | `Daniel 7:27` | And the kingdom, dominion, and greatness of the kingdoms under the whole heaven shall be given to the people of the saints of the Most High. His kingdom is an everlasting kingdom … | the saints' everlasting kingdom — divine |
| 4 | `Luke 21:10` | Then he was saying to them, "Nation will rise against nation, and kingdom against kingdom." | mundane war — not the kingdom of God |
| 5 | `Daniel 7:18` | But the holy ones of the Most High shall receive the kingdom and possess the kingdom forever … | the saints' kingdom — divine |
| 6 | `Matthew 24:7` | For nation will rise against nation, and kingdom against kingdom … | mundane war — not the kingdom of God |
| 7 | `John 18:36` | Jesus answered, "My kingdom is not of this world. If my kingdom were of this world, my servants would have been fighting … my kingdom is not from here." | Jesus' own kingdom — Gospel, named by the previous pass as unread |
| 8 | `Isaiah 19:2` | I will stir up Egyptian against Egyptian … city against city, kingdom against kingdom. | mundane war — not the kingdom of God |

**Judgement.** The set now carries the Gospel sense: `John 18:36` is the
kingdom Jesus claims, and `Mark 3:24` is his teaching about one; four of the
eight (`Psalms 145:13`, `Daniel 7:27`, `Daniel 7:18`, `John 18:36`) are the
divine kingdom, where before none was. The bar — at least one Gospel kingdom
verse — is met by name, not by a Torah verse re-read as typology. Three slots
are the same mundane formula (`kingdom against kingdom` in Matthew 24:7, Luke
21:10 and Isaiah 19:2); that is the honest limit of a lexical score. It is a
large improvement, not a perfect set, and the audit does not claim otherwise.

The reachable-by-name rows the previous pass listed but the tool still does not
serve are `Matthew 10:7`, `11:11`, `11:12`, `12:25`, `Mark 1:15`,
`Luke 10:9`, `John 3:3` and `Romans 14:17`; several are longer verses with one
mention, so density ranks them below the short ones above. `Matthew 3:2`
("the kingdom of heaven has drawn near", eleven words) ranks ninth and is the
first row outside the eight.

### `law`, before and after

Before (canonical):

| # | reference | stored text (AIV) | judgement |
| ---: | --- | --- | --- |
| 1 | `Genesis 26:5` | Because Abraham obeyed my voice and kept my charge—my commandments, my statutes, and my laws. | the Law — good |
| 2 | `Exodus 12:49` | There shall be one law for the native-born and for the stranger who sojourns among you. | the Law — good |
| 3 | `Exodus 16:4` | … that I may test them, whether they will walk in my law or not. | the Law — good |
| 4 | `Exodus 16:28` | … How long will you refuse to keep my commandments and my laws? | the Law — good |
| 5 | `Exodus 18:16` | … I make known the statutes of God and His laws. | the Law — good |
| 6 | `Exodus 23:3` | Do not show partiality to a poor person in their lawsuit. | **a lawsuit** — not the Law |
| 7 | `Exodus 23:6` | You shall not pervert the justice due to your poor in his lawsuit. | **a lawsuit** — not the Law |
| 8 | `Exodus 24:12` | … the tablets of stone, and the law, and the commandment which I have written … | the Law — good |

After (relevance):

| # | reference | stored text (AIV) | judgement |
| ---: | --- | --- | --- |
| 1 | `Romans 2:12` | For all who have sinned without the law will also perish without the law, and all who have sinned under the law will be judged through the law. | the Law — good |
| 2 | `Romans 2:14` | … Gentiles, who do not have the law, do by nature the things of the law … are a law to themselves. | the Law — good |
| 3 | `1 Corinthians 9:21` | … not without the law of God but under the law of Christ … | the Law — good |
| 4 | `Romans 2:23` | You who boast in the law, do you dishonor God through breaking the law? | the Law — good |
| 5 | `Romans 3:31` | Do we then abolish the law through faith? Absolutely not! Rather, we establish the law. | the Law — good |
| 6 | `Romans 4:15` | For the law produces wrath, but where there is no law, neither is there transgression. | the Law — good |
| 7 | `Romans 9:31` | But Israel, pursuing a law of righteousness, did not attain to that law of righteousness. | the Law — good |
| 8 | `1 Corinthians 9:20` | … to those under the law, as under the law—though I myself am not under the law … | the Law — good |

**Judgement.** No regression: all eight are about the Law, and the two
`lawsuit` rows are gone. The cost is breadth — the eight are now entirely
New Testament and mostly Romans, because the OT Law verses mention the term
once inside a long narrative while Paul's argument repeats it. That is a change
in where the evidence comes from, not in whether it is about the term; recorded
below rather than corrected with a book quota this pass did not measure.

### The narrow case

| query | before (canonical) | after (relevance) |
| --- | --- | --- |
| `Melchizedek` (10 candidates, 8 served) | Genesis 14:18; Psalms 110:4; Hebrews 5:6; 5:10; 6:20; 7:1; 7:10; 7:11 | Hebrews 5:10; 7:10; 7:15; 7:17; Genesis 14:18; Hebrews 5:6; Psalms 110:4; 6:20 |
| `dianoia` | — (0 stored rows; honest miss) | — (0 stored rows; honest miss) |

`Melchizedek` still returns eight rows, all about the name; the order changes
(Hebrews 5:10's "according to the order of Melchizedek" leads; Genesis 14:18,
the narrative, is fifth) and `Hebrews 7:1`/`7:11` give way to `7:15`/`7:17`.
Nothing is empty or dropped. `dianoia` has **no** stored AIV row before or
after — the tool's miss `No stored English verse contains "dianoia"` is the
correct answer, not a regression. `Melchizedek` is the narrow case the change
actually reorders.

### Determinism

Five separate processes per query, one query per process, after the change:

| query | process 1–5 |
| --- | --- |
| `kingdom` | Mark 3:24; Psalms 145:13; Daniel 7:27; Luke 21:10; Daniel 7:18; Matthew 24:7; John 18:36; Isaiah 19:2 — **5/5 identical** |
| `law` | Romans 2:12; 2:14; 1 Corinthians 9:21; Romans 2:23; 3:31; 4:15; 9:31; 1 Corinthians 9:20 — **5/5 identical** |
| `Melchizedek` | Hebrews 5:10; 7:10; 7:15; 7:17; Genesis 14:18; Hebrews 5:6; Psalms 110:4; 6:20 — **5/5 identical** |

Equal scores tie to canonical order, and canonical order is total over the
corpus's unique references, so the sort cannot depend on the read's order or
on a process's memory. `tests/services/general-tools-search-ranking.test.ts`
pins the tie case with the hits passed in both orders.

### Cost

One process per run, alternating the two trees so server drift hits both.
`before` is `c97f6cb` (wide `metadata` select, canonical sort); `after` is this
change (narrow select, relevance sort). Seven rounds, not three, because one
`law` run hit a 2.6 s edge outlier and three samples cannot separate it.

| query | before ms | before p50 / p95 | after ms | after p50 / p95 | Δp50 |
| --- | --- | ---: | --- | ---: | ---: |
| `kingdom` | 371 / 373 / 379 / 450 / 451 / 726 / 808 | **450 / 808** | 242 / 258 / 300 / 328 / 341 / 501 / 617 | **328 / 617** | **−122** |
| `law` | 441 / 450 / 463 / 485 / 486 / 530 / 799 | **485 / 799** | 261 / 284 / 298 / 306 / 308 / 347 / 2595 | **306 / 2595** | **−179** |
| `prophet` | 408 / 428 / 431 / 446 / 452 / 456 / 469 | **446 / 469** | 295 / 309 / 314 / 316 / 317 / 324 / 335 | **316 / 335** | **−130** |
| `dianoia` | 176 / 182 / 184 / 187 / 269 / 292 / 318 | **187 / 318** | 191 / 192 / 204 / 206 / 221 / 246 / 263 | **206 / 263** | +19 |

The `law` p95 is one 2,595 ms edge outlier; its other six runs are 261–347 ms.
`dianoia` returns 2 bytes, so its +19 ms is the noise floor and not the score.
The after tree is *faster* on every broad term despite the added JS, because the
select now carries 90 % less body:

| query | rows | `metadata` select | `unservable` select |
| --- | ---: | ---: | ---: |
| `kingdom` | 372 | 943,375 B | **84,177 B** |
| `law` | 471 | 1,195,344 B | **102,755 B** |
| `prophet` | 453 | 1,137,868 B | **102,062 B** |
| `dianoia` | 0 | 2 B | 2 B |

The scoring pass itself was not isolated from the read; it is smaller than the
payload saving, which is what the net numbers show. The score is computed over
at most 1,000 rows in JavaScript (two regex scans and a sort per call), not in
SQL, so it adds no request and needs no index.

### Guard exposure: 17 questions × 5 processes

`buildStudyPacket` reads through `readTopicVerses` and never calls
`searchScripture`, so the ranking should not reach the packet path; the
narrowed `readStoredVerses` select is shared with it, so the guards are the
measurement that the select change decides the same rows. Run with
`scripts/pastoral-retrieval-probe.ts`, one question per process, **17 questions
× 5 processes = 85 runs**, comparing `reference`, `note`, `passageSha`,
`crossRefSha` and `lexiconSha` against the pinned values:

- **The ten ranking guards** — `Why does God allow suffering in the world?`,
  `I feel anxious all the time`, `Tell me about Jesus`, `How can I find rest?`,
  `the Holy Spirit`, `burnt offering`, `What does dianoia mean?`,
  `What does reshit mean?`, `What does hesed mean?`,
  `What does John 1:14 say about the Word becoming flesh?` — **5/5 on all five
  fields**, identical to the pinned table.
- **`Tell me about God`** — **4/5 the semantic variant**
  (`91d64df2742f9ce2`, `6/a53cd9a9d4fd3110`, `e26d5e029e309810`) and **1/5 the
  lexical fallback** (`7d06adf4aed29736`, `6/eebe86c9df44708d`,
  `34070bba1acc4483`), the documented by-design split; each variant's five
  fields are its pinned ones and the reference lists are internally identical.
- **The six collocations** — `the kingdom of God`, `the house of Israel`,
  `the love of God`, `the grace of God`, `the word of God`, `the son of God` —
  **5/5 on all five fields**, identical to the pinned values
  (`the word of God` and `the son of God` both `7d06adf4aed29736`).

No transient failed read occurred in this run. A second 85-run sweep on the
same tree reproduced every row above **5/5 per variant** (the `Tell me about
God` split again 4 semantic / 1 lexical) and logged one background
`Hot passage warming` `fetch failed` for `Psalm 23:1` during each of the five
`John 1:14` runs; that guard's five fields stayed `5/5` (`f9b5787826f402fa` /
`3e5f1e320c293199` / `3ba95c38cf26125f`), so the failure was in a warm-up
prefetch, not in the packet read. The one `kingdom`-of-God
`reference` list is `John 3:3; Acts 28:31; Deuteronomy 3:21; Luke 7:28;
Mark 1:15; Mark 9:1; 1 Corinthians 15:24; John 3:5`, the pinned packet.

### Tests and gates

- `tests/services/general-tools-search-ranking.test.ts` is new: **3 tests**.
  The first serves a Gospel kingdom verse from a nine-row pool where canonical
  order excludes it; the second refuses to let `Sinite` outrank `sin`; the
  third pins canonical order for an equal score with the input passed both
  ways. **2 of the 3 fail on `c97f6cb`** (the first and the second), verified
  by copying the file into a `c97f6cb` worktree: 2 failed, 1 passed.
- Two existing order assertions were updated, not weakened:
  `tests/services/general-tools-search-boundary.test.ts` still asserts the same
  two rows for `grace` and the same two for `kingdom`/plural, in the new
  relevance order; `tests/services/general-tools-search-window.test.ts` keeps
  its 200-row-window defect and lengthens the late-canon mock text so the
  beyond-the-window row still wins, now by density rather than by canonical
  order. No test was deleted.
- `npx tsc --noEmit` clean.
- `npx vitest run` **5,022 tests in 337 files** (baseline 5,019 / 336; +3
  tests, +1 file). `general-tools-search-boundary` **6**,
  `stored-verse-read` **6**, `study-topic-passage` **79**,
  `exact-quote` **24**, `general-tools-gaps` **9**,
  `general-tools-edition` **4**, `general-chat` **38**,
  `general-tools-search-window` **2** — all pass.
- `npm run lint` **57 errors / 242 warnings**, the baseline, none in a touched
  file.
- `npx vitest run tests/seo/` **154**.

### Found, not fixed

- **`kingdom`'s eight spend three slots on `kingdom against kingdom`.** The
  phrase is mundane in `Matthew 24:7`, `Luke 21:10` and `Isaiah 19:2`; density
  cannot tell it from the divine kingdom, so the same formula is served from
  three books. A per-book or per-phrase diversity rule would be a second
  selection rule with its own measurement obligation; not added here.
- **`law` is now entirely New Testament.** All eight are Pauline (Romans and
  1 Corinthians) because the OT Law verses mention the term once in a long
  narrative. The sense is right; the breadth is narrower. Recorded, not fixed.
- **A prefix mention can still be served when the whole-word pool is small.**
  Half weight demotes `restricted`/`Sinite`/`lawsuit` but does not bar them; a
  query with fewer than eight whole-word rows can still reach one. The
  left-hand-only word-start rule is the exact-quote arm's documented rule, and
  changing it is a different pass.
- **`dianoia` has no stored English row.** The tool answers its documented
  miss; this change neither creates nor hides that. `god`/`lord` remain
  windows at the read's 1,000-row maximum, as recorded above.

## `the kingdom of heaven` is read as a phrase (served 2026-12-13)

The section above, "`the kingdom of heaven` stays bare", measured the two
available answers for this question and refused one of them: `heaven` is not a
collocation qualifier, and admitting it moves the packet from 1-of-8 to 2-of-8
verses about the kingdom of heaven, because the Old Testament pairs "kingdoms of
the earth" with "heaven and earth". Its conclusion was that the phrase needs a
phrase read — the quote arm's mechanism at a floor — and that is what this pass
implements. The qualifier set is unchanged; `TOPIC_COLLOCATION_QUALIFIERS` still
has five members and `heaven` is not one.

### The mechanism

`readTopicVerses` already reads a phrase as a phrase (`ilike '%phrase%'`, then a
word-start re-check), and the exact-quote arm already decides phrase containment
with `quoteTextContains` — as **words**, so `son of man` is not found in
`son of Manasseh`. The one thing the quote arm cannot do here is serve the
phrase: it fires only on a quotation at most `TOPIC_QUOTE_RARITY_CEILING = 5`
stored rows print, and `kingdom of heaven` is far above that. This pass adds the
same read with the inequality reversed.

- `topicLinkingPhrase` (`lib/services/study-context.ts`) is the pure detector: a
  contiguous run of at most four words whose first and last are the plan's own
  terms, every word between them is `of` or `the`
  (`TOPIC_PHRASE_LINKING_WORDS`), and at least two distinct terms sit inside.
  It is asked only when the plan has no phrase, so a run of two adjacent terms
  (`find rest`, `holy Spirit`) keeps the older path.
- `gatedLinkingPhrase` asks the corpus: `readStoredVerses` reads the phrase
  literally, `quoteTextContains` counts the rows that print it **as words**, and
  the arm fires only when more than `TOPIC_PHRASE_FLOOR = 10` rows do. The gate
  window is `TOPIC_COLLOCATION_GATE_ROWS = 40`; a capped window is a lower bound,
  which is the direction a floor needs.
- When it fires, the plan's query list becomes the phrase itself, so every
  candidate must print it, the normal ranking and diversification choose the
  eight, and the note is the ranked path's own sentence: `These are the verses
  in Scripture that match for kingdom of heaven.`

Measured 2026-12-13 over `cached_translations` (`ui_language = 'en'`,
`translation_style = 'theological'`, `generation_mode = 'auto'`): **32** stored
rows print `kingdom of heaven` — 31 Matthew rows and Daniel 4:26 — and
`quoteTextContains` counts the same 32 (no row is a tail inflection such as
`kingdom of heavens`). The floor of 10 is cleared by a factor of three.

`the word of God` (49 rows) and `the son of God` (42) do **not** move and are not
claimed as fixed. Neither plans a selected term — `word` is a stop word, and
`god` and `son` fall under the length rule — so both reach the last-resort `god`
plan, and this arm, like the collocation arm, narrows a plan the reader already
had rather than inventing one. A phrase read for them is a different packet that
this pass did not measure.

### Before and after, six questions

One question per process; `sha` is sha256 over the packet's reference list
joined with `; `, first 16 hex (the recipe this pass's probe prints). The earlier
section's `cf2459bc284e28ab` labels the same reference list under a recipe that
is not recorded in the tree.

| question | before | after |
| --- | --- | --- |
| `the kingdom of heaven` | `Matthew 11:11; 2 Chronicles 2:12; Deuteronomy 3:21; 2 Chronicles 21:4; Ecclesiastes 4:14; 2 Kings 19:15; Amos 6:2; Daniel 11:4` — `c8dd3c748e05822d`, note "match for kingdom" | `Matthew 11:11; Daniel 4:26; Matthew 19:12; Matthew 13:24; Matthew 11:12; Matthew 13:31; Matthew 16:19; Matthew 7:21` — `3bc37e74b2bf87b5`, note "match for kingdom of heaven" |
| `the word of God` | `1 John 3:9; 1 Chronicles 11:19; Acts 2:36; 1 Thessalonians 4:14; Galatians 4:4; 1 Corinthians 8:5; 1 Peter 5:10; 1 Samuel 20:12` — `b741e5aa0de864df` | identical — `b741e5aa0de864df` |
| `the son of God` | same `god` packet — `b741e5aa0de864df` | identical — `b741e5aa0de864df` |
| `What does the Bible say about the kingdom?` | `Matthew 11:11; 1 Samuel 13:14; Amos 6:2; Esther 2:3; 2 Chronicles 36:23; Mark 9:1; Exodus 19:6; Luke 7:28` — `d51c3279a7417156` | identical — `d51c3279a7417156` |
| `Why was Satan cast down from heaven?` | `Revelation 12:9; Mark 3:26; Acts 5:3; Luke 11:18; Job 2:4; Matthew 12:26; John 13:27; 1 Corinthians 5:5` — `7548ecce4d8e5d1a` | identical — `7548ecce4d8e5d1a` |
| `psalms for when I am sad` | `Psalms 42:11; Psalms 43:5; Psalms 34:18; Psalms 55:22; Psalms 23:4; Psalms 46:1; Matthew 11:28; 2 Corinthians 4:8` — `8cf7899e11dd62f8`, pastoral note | identical — `8cf7899e11dd62f8` |

The five controls did not move by a byte. `Why was Satan cast down from heaven?`
is untouched by construction as well as by measurement: its own plan is the
phrase `satan cast down`, and the linking shape requires `of`/`the` between two
terms, which that run has not.

### The admission gate, verse by verse

The served text is the reader's edition (ESV here); the phrase is matched in the
stored AIV row, as every topic packet's retrieval is.

| row | prints the phrase? | judgement |
| --- | --- | --- |
| `Matthew 11:11` | yes | "least in the kingdom of heaven" — about the kingdom of heaven |
| `Daniel 4:26` | in the AIV row; the ESV renders "that Heaven rules" | AIV: "the Most High rules over the kingdom of heaven" — about heaven's rule; the displayed edition does not print the phrase |
| `Matthew 19:12` | yes | eunuchs "for the sake of the kingdom of heaven" — about it |
| `Matthew 13:24` | yes | "the kingdom of heaven may be compared to a man who sowed good seed" — a kingdom parable |
| `Matthew 11:12` | yes | "the kingdom of heaven has suffered violence" — about it |
| `Matthew 13:31` | yes | "the kingdom of heaven is like a grain of mustard seed" — a kingdom parable |
| `Matthew 16:19` | yes | "the keys of the kingdom of heaven" — about it |
| `Matthew 7:21` | yes | "will enter the kingdom of heaven" — about it |

**7 of 8** displayed verses print the phrase and speak of the kingdom of heaven;
the eighth prints it in the stored retrieval row and speaks of the same rule in
the edition's other words. Against the admission gate — at least **4 of 8**
genuinely about the phrase — the packet clears by four, and every one of the six
negative-class verses the qualifier measurement refused (`2 Chronicles 2:12`,
`2 Kings 19:15`, `Daniel 11:4`, `Ezra 1:2`, `1 Chronicles 29:11`, `Luke 11:2`)
is gone from the packet because none of them prints the contiguous phrase.
This is not the 2-of-8 the refused qualifier produced: an ANDed read still
serves a verse that prints `kingdom` and `heaven` separately, and a phrase read
cannot.

### Tests and gates

- `tests/services/study-topic-passage.test.ts` gains a `a linking phrase the
  bare head serves badly` block, **79 → 84** tests, none weakened or removed.
  Four packet tests (served phrase, floor refusal at ten rows, another subject
  named beside the phrase, and a cast-down-from-heaven question) and one
  detector test pin the shape and the refusals as data.
- Each live by mutation on this tree: making `topicLinkingPhrase` return `null`
  fails **2** (the detector test and the served-phrase test); raising
  `TOPIC_PHRASE_FLOOR` to 1000 fails **1** (the served-phrase test); removing the
  linking-word requirement fails **1** (the detector test).
- `npx tsc --noEmit` clean.
- `npx vitest run` **5,112 tests in 349 files** (baseline 5,107 / 349; +5).
- `npm run lint` **57 errors / 242 warnings**, the baseline, none in a touched
  file.

### Found, not fixed

- **Daniel 4:26 is the one served row whose displayed edition does not print the
  phrase.** The arm's guarantee is about the stored retrieval row, which is the
  same split every topic packet has (AIV retrieval, edition display). Reading
  the phrase in the reader's edition would be a second read and a different
  measurement; recorded, not attempted.
- **The arm's phrase is at most four words.** A longer contiguous subject (a
  quoted clause, `the kingdom of our God and of his Christ`) is the plan's
  phrase or the quote arm's business, not this detector's. The bound is the
  detector's, not a measurement of those phrases.
- **`the kingdom of God` keeps its collocation packet** (`kingdom` AND `god`,
  note "match for kingdom and god"). The phrase `kingdom of god` is 68 stored
  rows and would clear this floor too, but the collocation arm is asked first
  and its packet is the admitted one; this pass did not measure the two against
  each other.

## `the word of God` and `the son of God` are read as phrases (served 2026-12-13)

The section above ends with both questions still serving the last-resort `god`
packet and says a phrase read for them is "a different packet that this pass did
not measure". This pass measures it. Both questions served the identical packet
— `1 John 3:9; 1 Chronicles 11:19; Acts 2:36; 1 Thessalonians 4:14; Galatians
4:4; 1 Corinthians 8:5; 1 Peter 5:10; 1 Samuel 20:12` (`b741e5aa0de864df`), note
"These are the verses in Scripture that match for god." — eight unrelated verses
that print *god* in any sense.

### Which list dropped each word, and why

`topicLinkingPhrase` was already correct: called with the right terms it returns
`word of god` and `son of god`. The arm was never given those terms. Measured on
this tree (`requestFurnitureMask` and `topicQueries` are exported;
`linkingPhraseTerms` is private, so the second line is the detector called with
the terms the arm now supplies):

| word | dropped by | not dropped by | consequence |
| --- | --- | --- | --- |
| `word` | `STOP_WORDS` (`study-context.ts:205-206`) | `TOPIC_REQUEST_ARTIFACTS` — the mask is `[false,false,false,false]` because the question carries no `TOPIC_REQUEST_VERBS` form | the plan is empty |
| `son` | `isTopicTerm`'s length cut (`word.length < 4 && !TOPIC_SHORT_WORDS.has(word)`) | `STOP_WORDS`, `TOPIC_LIGHT_WORDS` (it is in neither) | the plan is empty |
| `god` | the same length cut | the same two lists | rescued only by `lastResortSubject` |

`topicQueries('the word of God')` and `topicQueries('the son of God')` are both
`[]`, so the empty-plan branch ran `missPath` (the quote arm refuses: 49 and 42
rows are far above its ceiling of 5), the classifier (no theme), and then
`lastResortSubject` — `god`.

The `'son'` at `study-context.ts:1508` is `FUNCTION_GLOSS`, read at line 1679 to
decide whether a **gloss** is only a function word in the packet's lexicon slice.
It is not a retrieval list and was not touched. The `word`/`words` entry in
`TOPIC_REQUEST_ARTIFACTS` was likewise untouched: deleting either word from
`STOP_WORDS` or from the artefact list would move the lexical path and the
furniture rules the file documents, and neither was the defect.

### The mechanism

An empty plan now supplies the linking-phrase arm its own terms instead of the
plan's (which are none):

- `linkingPhraseTerms(question)` is `TOPIC_PHRASE_HEAD_WORDS` ∪
  `TOPIC_COLLOCATION_QUALIFIERS` over the question's own words.
  `TOPIC_PHRASE_HEAD_WORDS = ['word','words','son']` is the new, one-caller set:
  each word is dropped for another path's sake (the lexicon selector's stop list;
  the length rule), and the set is consulted only when the plan kept no term.
  `TOPIC_COLLOCATION_QUALIFIERS` is the existing measured name set, so the run is
  `<head> of [the] <name>` or nothing.
- `loadTopicPassage` asks `gatedLinkingPhrase(linkingPhraseTerms(question))` after
  the miss arms and before `lastResortSubject`, so a rare quotation still wins and
  the phrase is a better subject than the bare name it also prints. The
  last-resort name is only deferred, never disabled: if the phrase does not clear
  the floor, the old packet answers exactly as before.
- Nothing else moves by construction. The arm is asked from the empty-plan branch
  only; a question with a selected term takes the pre-existing `gatedCollocation`
  → `gatedLinkingPhrase(plan.fallbacks)` order unchanged.

`man` is not a qualifier, so `the son of man` keeps its truthful `null` without a
second rule: the run `son of man` has one eligible end and `topicLinkingPhrase`'s
two-word rule refuses it. `day` and `law` are absent from the head set for the
reason `TOPIC_COLLOCATION_HEADS` records — their refusals were measured against a
packet, not against another path's rule.

Corpus counts measured 2026-12-13 over `cached_translations`
(`ui_language = 'en'`, `translation_style = 'theological'`,
`generation_mode = 'auto'`, distinct references):

| phrase | stored rows | at the floor of 10 |
| --- | ---: | --- |
| `word of god` | 49 | fires |
| `son of god` | 42 | fires |
| `word of the lord` | 257 | fires (same path, see below) |
| `words of god` | 8 | falls through |
| `son of man` | 202 | refused by the run, not the floor |
| `kingdom of heaven` | 32 | fires (unchanged, the earlier pass) |

### Before and after, two questions and nine controls

One question per process, `buildStudyPacket(q,'ESV','',{mode:'study'})`, `sha` =
sha256 over the packet's `verseVersions[].reference` joined with `; `, first 16
hex.

| question | before | after |
| --- | --- | --- |
| `the word of God` | `1 John 3:9; 1 Chronicles 11:19; Acts 2:36; 1 Thessalonians 4:14; Galatians 4:4; 1 Corinthians 8:5; 1 Peter 5:10; 1 Samuel 20:12` — `b741e5aa0de864df`, note "match for god" | `Acts 17:13; Hebrews 13:7; 2 Corinthians 2:17; 1 Chronicles 17:3; Luke 3:2; 1 Kings 12:22; Mark 7:13; John 10:35` — `d5f28e0f0695dcdc`, note "match for word of god" |
| `the son of God` | the same `god` packet — `b741e5aa0de864df` | `Luke 1:35; 2 Corinthians 1:19; Matthew 27:40; Romans 1:4; John 10:36; Galatians 2:20; 1 John 5:10; Mark 15:39` — `98b9e995f0f74e2d`, note "match for son of god" |
| `the kingdom of heaven` | `Matthew 11:11; Daniel 4:26; Matthew 19:12; Matthew 13:24; Matthew 11:12; Matthew 13:31; Matthew 16:19; Matthew 7:21` — `3bc37e74b2bf87b5` | identical — `3bc37e74b2bf87b5` |
| `What does the Bible say about the kingdom?` | `Matthew 11:11; 1 Samuel 13:14; Amos 6:2; Esther 2:3; 2 Chronicles 36:23; Mark 9:1; Exodus 19:6; Luke 7:28` — `d51c3279a7417156` | identical — `d51c3279a7417156` |
| `Why was Satan cast down from heaven?` | `Revelation 12:9; Mark 3:26; Acts 5:3; Luke 11:18; Job 2:4; Matthew 12:26; John 13:27; 1 Corinthians 5:5` — `7548ecce4d8e5d1a` | identical — `7548ecce4d8e5d1a` |
| `psalms for when I am sad` | `Psalms 42:11; Psalms 43:5; Psalms 34:18; Psalms 55:22; Psalms 23:4; Psalms 46:1; Matthew 11:28; 2 Corinthians 4:8` — `8cf7899e11dd62f8` | identical — `8cf7899e11dd62f8` |
| `the love of money` | `1 Timothy 3:3; 1 Timothy 6:10; Hebrews 13:5` — `ad5078cd6a255281` | identical — `ad5078cd6a255281` |
| `the grace of God` | `James 4:6; 1 Peter 5:10; Titus 2:11; Colossians 3:16; Galatians 2:21; 1 Corinthians 15:10; Romans 1:7; Hebrews 2:9` — `7cd4caa07250a54a` | identical — `7cd4caa07250a54a` |
| `the house of Israel` | `Ezekiel 44:22; 1 Chronicles 15:12; Acts 2:36; 1 Kings 8:20; Ruth 4:11; 1 Samuel 7:3; 2 Chronicles 24:16; Ezra 8:25` — `b8691a2084bc616b` | identical — `b8691a2084bc616b` |
| `Tell me about Jesus` | `John 18:37; 2 Corinthians 1:19; Mark 10:21; 1 Thessalonians 4:14; 1 John 5:1; Acts 10:48; Matthew 16:24; Luke 7:22` — `28836c0a180b7300` | identical — `28836c0a180b7300` |
| `What is the meaning of the parable of the sower?` | none — `e3b0c44298fc1c14` | identical — `e3b0c44298fc1c14` |

The nine controls did not move by a byte. Every question with a selected term is
untouched by construction as well as by measurement, because the new arm runs
only when `plan.fallbacks` is empty.

Adjacent questions measured one process each, before → after:

| question | before | after |
| --- | --- | --- |
| `the son of man` | none — `e3b0c44298fc1c14` | none — `e3b0c44298fc1c14` (refused by the run) |
| `the words of God` | `god` packet — `b741e5aa0de864df` | identical (`words of god` is 8 rows, under the floor) |
| `the word of the Lord` | none — `e3b0c44298fc1c14` | `1 Kings 13:2; 1 Chronicles 22:8; 2 Kings 1:17; 2 Chronicles 12:7; Deuteronomy 34:5; 1 Thessalonians 1:8; 2 Samuel 24:11; 1 Kings 14:18` — `73b10ab71d9a050b` |
| `Tell me about God` | semantic arm `a6bbbb4925b00a6e`, note "chosen for your situation" | the same two answers alternate on the same tree (see below) |

`the word of the Lord` is the same defect one name over (`word` is the dropped
head, `lord` the qualifier) and is closed by the same rule: all eight served
verses print "the word of the LORD" and are about it. `Tell me about God` is not
touched by this pass — it has no `<head> of <name>` run — and its two answers
alternate *on the unmodified tree too*, because the semantic arm is a provider
call: three consecutive runs on the fixed tree returned
`a6bbbb4925b00a6e` twice and the `god` fallback once.

### The admission gate, verse by verse

Displayed text is the reader's edition (ESV); the phrase is matched in the stored
AIV row, as every topic packet's retrieval is.

`the word of God` — **6 of 8** print the phrase in the reader's ESV and **8 of 8**
speak of it (the same headline convention as `the kingdom of heaven` above: the
print count, with the relevance judgement beside it):

| row | prints the phrase in ESV? | judgement |
| --- | --- | --- |
| `Acts 17:13` | yes | "the word of God was proclaimed by Paul" — about it |
| `Hebrews 13:7` | yes | "those who spoke to you the word of God" — about it |
| `2 Corinthians 2:17` | no — "peddlers of God's word" (AIV: "peddle the word of God") | about it; the edition reverses the genitive |
| `1 Chronicles 17:3` | no — "the word of the LORD" (AIV: "the word of God") | about it; the same revelation formula |
| `Luke 3:2` | yes | "the word of God came to John" — about it |
| `1 Kings 12:22` | yes | "the word of God came to Shemaiah" — about it |
| `Mark 7:13` | yes | "making void the word of God by your tradition" — about it |
| `John 10:35` | yes | "to whom the word of God came" — about it |

`the son of God` — **8 of 8** print the phrase and speak of the title:

| row | prints the phrase in ESV? | judgement |
| --- | --- | --- |
| `Luke 1:35` | yes | "will be called holy—the Son of God" — the title |
| `2 Corinthians 1:19` | yes | "the Son of God, Jesus Christ" — the title |
| `Matthew 27:40` | yes | "If you are the Son of God" — the title, mocked |
| `Romans 1:4` | yes | "declared to be the Son of God in power" — the title |
| `John 10:36` | yes | "I am the Son of God" — the title |
| `Galatians 2:20` | yes | "faith in the Son of God" — the title |
| `1 John 5:10` | yes | "believes in the Son of God" — the title |
| `Mark 15:39` | yes | "this man was the Son of God" — the title |

Against the admission gate — at least **4 of 8** genuinely about the phrase —
both packets clear at **8 of 8**, and neither contains a verse where the head
word and the name are unrelated senses. The negative class this pass defined
(a verse where `word`/`son` and `God` are separate senses) is empty in both.

### Tests and gates

- `tests/services/study-topic-passage.test.ts` gains a `a phrase whose head term
  selection drops` block, **84 → 89** tests, none weakened or removed: the
  detector on the arm's own terms, the word-of-God packet, the son-of-God packet,
  the floor refusal at ten rows, and `the son of man` staying a truthful miss
  with twelve rows printing it. The older collocation test
  `does not invent a plan for a head the selector drops` keeps its point
  (`topicCollocation` is still `null` and `topicQueries` is still `[]`) and now
  expects the phrase packet, which is the measured change.
- Each live by mutation on this tree: making the empty-plan arm return `null`
  fails **3** (the two served-phrase tests and the updated collocation test);
  adding `man` to `TOPIC_PHRASE_HEAD_WORDS` fails **1** (the `the son of man`
  test); changing `>` to `>=` at `TOPIC_PHRASE_FLOOR` fails **2** (this pass's
  floor test and the earlier kingdom-of-heaven one); removing `son` from
  `TOPIC_PHRASE_HEAD_WORDS` fails **1** (the son-of-God packet test).
- `npx tsc --noEmit` clean.
- `npx vitest run` **5,117 tests in 349 files** (baseline 5,112 / 349; +5).
- `npm run lint` **57 errors / 242 warnings**, the baseline, none in a touched
  file.

### Found, not fixed

- **Two served word-of-God rows do not print the phrase in ESV.** 2 Corinthians
  2:17 renders "God's word" and 1 Chronicles 17:3 renders "the word of the LORD";
  both print it in the stored AIV row the arm matches. This is the same
  retrieval-versus-display split the earlier pass recorded for Daniel 4:26.
  Reading the phrase in the reader's edition is a second read and a different
  measurement.
- **`the words of God` (8 rows) stays on the `god` packet.** The floor is doing
  its job; the plural is an English phrase the corpus rarely prints. `God's word`
  is the other spelling and is not admitted at all: it has no `of`/`the` link, so
  `topicLinkingPhrase` does not read it.
- **`the day of the Lord` still serves the bare `lord` packet** —
  `Judges 13:3; 1 Chronicles 13:11; 1 Samuel 14:6; Romans 14:9; 1 Kings 1:2;
  1 Corinthians 7:17; 2 Samuel 13:33; Matthew 2:19` (`e86126d2bcc43797`, note
  "match for lord"). The head `day` is three letters and is dropped the way
  `son` was, but `lord` survives the cut, so the plan is **not** empty and the
  arm this pass added never runs; the run `day of lord` has one eligible end and
  the two-word rule refuses it. Closing it is a different change — letting the
  arm read a non-empty plan's question words when the plan's own term is only
  the phrase's name end — and nothing in this pass measured that.
- **`Tell me about God` still reaches the semantic arm non-deterministically.**
  It predates this pass and is not caused by it; the path is byte-identical by
  construction. Measured once more on the fixed tree: `b741e5aa0de864df`, the
  `god` arm, which is one of the two answers the alternation note records.

## `the day of the Lord` and `the law of the Lord` are read as phrases (served 2026-12-13)

This retires the residual recorded under "Found, not fixed" above. Both
questions now serve verses about the phrase; the admission gate is measured
after it, and the packet is about the phrase in **8 of 8** displayed verses in
each.

### The defect

`the day of the Lord` planned `lord` alone. `day` is three letters, under
`isTopicTerm`'s length cut, and `lord` survives it, so the plan was **not**
empty: the empty-plan branch the same day's earlier pass added
(`linkingPhraseTerms`) never ran. Asked with the plan's own term,
`topicLinkingPhrase` has one eligible end and refuses on its two-word rule, so
the packet was eight unrelated `lord` verses. `the law of the Lord` had the same
plan (`law` is also three letters), but it reached the **collocation** arm —
`law` is an admitted head — and served the ANDed `law` + `lord` packet, which is
a co-occurrence sweep rather than the phrase ("as it is written in the Book of
the Law of Moses" is not "the law of the LORD").

Measured on `3e3135f`, one process per question:

| question | before | packet |
| --- | --- | --- |
| `the day of the Lord` | `e86126d2bcc43797` | `Judges 13:3; 1 Chronicles 13:11; 1 Samuel 14:6; Romans 14:9; 1 Kings 1:2; 1 Corinthians 7:17; 2 Samuel 13:33; Matthew 2:19` (note "match for lord") |
| `the law of the Lord` | `4e3a51b272c05630` | `1 Corinthians 14:21; 2 Chronicles 25:4; Jeremiah 9:13; 2 Kings 14:6; Daniel 9:13; Leviticus 6:25; Deuteronomy 31:26; Luke 2:23` (note "match for law and lord") |

The corpus prints `day of the lord` in **30** stored AIV rows and `law of the
lord` in **18** — both above `TOPIC_PHRASE_FLOOR = 10`, so only the arm's reach
was missing.

### The mechanism

`linkingPhraseTailTerms` (`lib/services/study-context.ts`) is a new, narrower
admission for a **non-empty** plan. It recognises a `<head> of [the] <name>` run
in the question's own words and fires only when the plan's surviving terms are
exactly that run's name end and nothing else (`planTerms.length === 1 &&
planTerms[0] === name`). The head is then added from the question's wording
through `TOPIC_PHRASE_TAIL_HEADS = ['day', 'law']`, and the existing
`gatedLinkingPhrase` floor and gate decide the phrase. It is asked **before**
the collocation arm, so `law of the lord` serves the phrase rather than the
ANDed sweep.

The rule is structural, not a word list, and the guard rails were kept:

- `day`/`law` are not added to the empty-plan `TOPIC_PHRASE_HEAD_WORDS`; the
  tail set has one caller and needs the plan to be the name end.
- `topicLinkingPhrase` is unchanged, so the general path still requires two
  eligible ends.
- `the house of the Lord` plans `house` and `lord`, so the plan is not the tail
  and the collocation arm keeps it (verified: `e69bb85af8f64b91` before and
  after, three repeat runs).
- `the day of Pentecost` has no admitted name end, so no run is recognised
  (`e4168fc8a7537a55` before and after).
- `man` is not admitted: `the son of man` stays the empty packet
  (`e3b0c44298fc1c14`).
- `the words of God` (8 rows) stays on the floor's refusal and serves the
  `god` packet (`b741e5aa0de864df`).

### The served packets

| question | after | packet | print / relevance |
| --- | --- | --- | --- |
| `the day of the Lord` | `c5251f38233459f8` | `Zephaniah 2:2; 1 Thessalonians 5:2; 2 Peter 3:10; Amos 5:18; Ezekiel 30:3; Isaiah 13:9; Joel 1:15; Obadiah 1:15` | **7 of 8 print** in ESV; **8 of 8 about** the phrase |
| `the law of the Lord` | `8afa5ec9ddec09cf` | `Luke 2:23; 1 Chronicles 16:40; Ezra 7:10; 2 Chronicles 17:9; Jeremiah 8:8; Amos 2:4; Psalms 1:2; 2 Chronicles 31:4` | **8 of 8 print** in ESV; **8 of 8 about** the phrase |

`the day of the LORD` (capitalised) is the same packet, `c5251f38233459f8`.

Verse by verse, judged in the reader's ESV:

| reference | prints `day of the lord`? | about the phrase? |
| --- | --- | --- |
| Zephaniah 2:2 | no — "the day of the anger of the LORD" | yes: the day-of-Yahweh oracle |
| 1 Thessalonians 5:2 | yes | yes |
| 2 Peter 3:10 | yes | yes |
| Amos 5:18 | yes (twice) | yes |
| Ezekiel 30:3 | yes | yes |
| Isaiah 13:9 | yes | yes |
| Joel 1:15 | yes | yes |
| Obadiah 1:15 | yes | yes |

The one print miss is the retrieval-versus-display split this audit already
records for Daniel 4:26 and the word-of-God rows: the AIV row the arm read
prints the phrase contiguously, and the ESV rendering prints the same event as
"the day of the anger of the LORD". It is about the phrase, and it is not a
different subject.

| reference | prints `law of the lord`? | about the phrase? |
| --- | --- | --- |
| Luke 2:23 | yes | yes |
| 1 Chronicles 16:40 | yes | yes |
| Ezra 7:10 | yes | yes |
| 2 Chronicles 17:9 | yes | yes |
| Jeremiah 8:8 | yes | yes |
| Amos 2:4 | yes | yes |
| Psalms 1:2 | yes | yes |
| 2 Chronicles 31:4 | yes | yes |

### Controls, one process each

All twelve are byte-identical to `3e3135f`.

| question | sha before = after |
| --- | --- |
| `the kingdom of heaven` | `3bc37e74b2bf87b5` |
| `the word of God` | `d5f28e0f0695dcdc` |
| `the son of God` | `98b9e995f0f74e2d` |
| `the word of the Lord` | `73b10ab71d9a050b` |
| `What does the Bible say about the kingdom?` | `d51c3279a7417156` |
| `Why was Satan cast down from heaven?` | `7548ecce4d8e5d1a` |
| `psalms for when I am sad` | `8cf7899e11dd62f8` |
| `the love of money` | `ad5078cd6a255281` |
| `the grace of God` | `7cd4caa07250a54a` |
| `the house of Israel` | `b8691a2084bc616b` |
| `Tell me about Jesus` | `28836c0a180b7300` |
| `What is the meaning of the parable of the sower?` | `e3b0c44298fc1c14` (empty) |

### Over-fire probes

| probe | before | after | changed? | correct? |
| --- | --- | --- | --- | --- |
| `the day of Pentecost` | `e4168fc8a7537a55` | `e4168fc8a7537a55` | no | yes: `pentecost` is not an admitted name end |
| `the day of atonement` | `d7e20f578470fbec` | `d7e20f578470fbec` | no | yes: same |
| `the house of the Lord` | `e69bb85af8f64b91` | `e69bb85af8f64b91` | no | yes: the plan keeps `house`, so it is not the tail; the collocation arm keeps it |
| `the mountain of the Lord` | `de1961bb724e0aef` | `de1961bb724e0aef` | no | yes: the plan keeps `mountain`, so the tail rule refuses; the general two-end arm already ran and did not clear the floor |
| `the angel of the Lord` | `ba052fd6f3c85c21` | `ba052fd6f3c85c21` | no | yes: the collocation arm keeps it |
| `the word of the Lord` | `73b10ab71d9a050b` | `73b10ab71d9a050b` | no | yes: `word` is a lexical cue, the plan is empty, and the empty-plan arm already serves the phrase |
| `the servant of the Lord` | `e9ba11238470bf04` | `e9ba11238470bf04` | no | yes: the plan keeps `servant` |
| `the fear of the Lord` | `f78a5020ad568a64` | `f78a5020ad568a64` | no | yes: the collocation arm keeps it |
| `the law of Moses` | `22076192e2ec077a` | `22076192e2ec077a` | no | yes: `moses` is not an admitted name end |

One `the house of the Lord` run took 10.2 s inside the packet budget and served
a different window (`606f1f46ff9a121c`) on that run; three repeat runs on the
same tree all answered `e69bb85af8f64b91`, so it is the unordered-read
nondeterminism the budget can expose, not this change. The probe's before and
after are the steady state.

### Tests and gates

- `tests/services/study-topic-passage.test.ts` gains 8 tests. New describe
  `a phrase whose plan keeps only its name end` (7): the plan is still `['lord']`
  and adds no term, the day packet, the law packet, the floor refusal at ten
  rows, the `house of the Lord` plan kept, the other-subject refusal, and the
  `day of Pentecost` name refusal. The hyphen block gains a collocation case
  (`the grace of God`, `disgrace` decoy) because `the law of the Lord` now takes
  the phrase arm; its packet test is updated to the phrase note and keeps the
  Genesis 19:14 exclusion. **97 tests in the file** (89 before).
- Each live by mutation: removing the new hook fails **3** (day, law, and the
  updated law packet); emptying `TOPIC_PHRASE_TAIL_HEADS` fails the same **3**;
  loosening `planTerms.length !== 1` to `planTerms.includes(name)` fails **1**
  (the other-subject refusal). `the son of man` and `the words of God` still pass
  unchanged.
- `npx tsc --noEmit` clean.
- `npx vitest run` **5,125 tests in 349 files** (baseline 5,117 / 349; +8).
- `npm run lint` **57 errors / 242 warnings** (the baseline; the three temporary
  probe scripts were deleted and the count returned to it).

### Found, not fixed

- **Zephaniah 2:2 prints the phrase in AIV, not in ESV.** It is the day of the
  LORD's anger and is about the subject, but it is one print short in the
  displayed edition. Reading the phrase in the reader's edition is a second read
  and a different measurement, as the word-of-God rows already record.
- **`the day of the Lord` still starts from the 1,000-row `lord` window** when
  the phrase floor refuses (a hypothetical question whose phrase the corpus
  prints ten times or fewer). The tail arm does not widen that window; it only
  decides whether the phrase is a subject.

