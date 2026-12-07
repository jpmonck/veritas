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
- **`define hesed` is still a topical packet.** `define` is a meaning shape but
  not a `hasLexicalCue` word (the cue list has `definition`, not `define`), and
  the gate is `lexicalCue && asksWhatAWordMeans`, so the arm still runs and the
  ranked path answers. Widening it would mean editing `hasLexicalCue`, which
  this pass was told not to do; the class is `Laudem`/`G4514` and deserves its
  own measurement.
