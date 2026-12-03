# A topic question gets a passage: the Ask defect of 2026-11-30

Measured 2026-11-30 on the local dev server (`http://localhost:3000`) against
the live project `quxkresmbyfgfzaemadj`, with the DeepSeek key from
`.env.local`. The failing question is the one a real reader asked in **Sermon
prep** (`mode: 'prepare'`): `Tell me about Jesus`.

## 1. The defect, verbatim

The stored reply opened:

> The passage text for this question is not present: no chapter or verse is set
> out here, and the cross-reference list is empty. So I can tell you what the
> word entries establish about the name and title, and I must be clear that no
> verse is being cited, because none appears.

It discussed G2424, G5547, G76, G2960 and **H5992 Amminadab** ("first mentioned
at Exo.6.23"), answered `## 2. What the text says, from the passage text` with
"Nothing — because no passage text is present", and closed by asking the reader
to "name the chapter you have in mind".

## 2. Root cause, confirmed

`buildStudyPacket` (`lib/services/study-context.ts`) resolved only two shapes of
question:

- `extractVerseFromQuery` — an explicit `Book 1:1`;
- `mentionedChapters(question, book)` — an explicit `John 1`.

A question naming only a person, theme or topic has neither, so `passage` stayed
`null`. The only retrieval left was the lexicon path, the prompt truthfully said
no passage existed, and the model — forbidden from using its own knowledge —
wrote a lexical essay. `Amminadab` came from `searchLexicon`'s
`ilike('definition', '%jesus%')` over the whole definition field: H5992's TBESH
outline says he was "an ancestor of Jesus", so a coincidental mention in the
reference apparatus made the entry an answer to "Jesus".

## 3. What changed

### 3.1 One stored-verse read, now ANDable

`lib/services/general-tools.ts` — the single read the general mode's
`search_scripture` tool already used — now accepts one term or several:

```ts
readStoredVerses(rawQuery: string | readonly string[], limit = 200)
```

Several terms are ANDed over the whole verse (one `ilike` per term), not
required to be adjacent; the client repeats the containment test so a wildcard
in the term cannot slip a row through. One term behaves exactly as before, so
the general tool's payload, its 200-row ceiling and its 400-char clipping are
unchanged.

### 3.2 A topic passage, ranked for a pastor

`lib/services/study-context.ts`:

- `loadTopicPassage` reads the anchor phrase (`topicQueries`) with a 1,000-row
  ceiling for ranking, then **five theme AND reads** — `born`, `said`, `died`,
  `crucified`, `rose`, 60 rows each and 8 s shared budget. These are the same
  `readStoredVerses`, so the modes cannot disagree about the corpus. A theme
  that matches nothing contributes nothing; for a non-person topic ("suffering",
  "anxiety") all five returned 0 rows on 2026-11-30.
- `topicScore` ranks within the merged set: the subject near the start of the
  verse, teaching verbs, the crucifixion formula (`crucified`/`cross` +12,
  `died for our sins`/`rose again`/`third day` +10), resurrection (+8),
  incarnation (+6), length; epistolary greetings (−18, `grace to you and peace`
  −12), genealogy lines (−18) and confession-test negations ("does not confess",
  "antichrist" −12) are pushed down.
- `diversifyTopicHits` selects: one verse from each of incarnation, teaching,
  passion and resurrection **before** any theme's second verse, and within a
  theme one from each book before a book's second. `other` joins only after the
  four gospel themes have had a slot.
- The passage is packed by the existing `wholeVersePassage` (whole verses, 3,500
  chars, 8 verses) and described by the existing `verseSearchNote`.

Worked example of the rule changing the answer. A plain score sort with book
round-robin (the first implementation) returned **eight resurrection/confession
verses** for "Tell me about Jesus": Mark 16:6, 1 Thessalonians 4:14, John 11:25,
Matthew 17:9, Luke 17:13, 2 Corinthians 4:14, Romans 10:9, 1 John 4:3 — nothing
about the birth, the teaching or the death. The theme-first selection returns:
John 18:37 ("for this I was born, and for this I have come into the world"),
2 Corinthians 1:19, Mark 10:21 ("taking up the cross"), 1 Thessalonians 4:14
("Jesus died and rose again"), 1 John 5:1, Acts 10:48, Matthew 16:24, Luke 7:22.
The reply can then say what the text says about his birth, teaching, cross,
death and resurrection instead of only that he rose.

### 3.3 Packet shape: the existing verse-search shape, no new field

The retrieved verses are stored in `passage` exactly as the phrase-search path
already stores them: `reference` is the semicolon-joined list ("John 18:37; …"),
`text` is one whole verse per line, `version` is `AIV`. That is what
`packetDirections`, `interpretStudyPacket` and `chapterNote` already read, so the
banner, chips and interpretation need no new branch. A separate field would have
needed three readers changed to see it.

### 3.4 `language` mode keeps its purpose

`language` is the one mode that does **not** gain a topic passage: its answer is
the word entry, and eight narrative verses would dilute it. It does keep the
gloss search (now region-filtered, §4), so a topic question there still returns
`G2424, G5547, G76, G2960` rather than nothing.

### 3.5 Prompt and verification

`lib/services/study-chat.ts` tells the packet modes that when the note says
verses match for a topic, section 2 is built from those verses and cites their
chapters and verses. `app/api/chat/route.ts` now also runs
`verifyGeneralAnswer(answer, packetEvidence(packet), message)` for packet modes:
the general-mode verifier is reused over the packet's own passage, lexicon and
cross-reference fields, and the result is stored as `metadata.verification`.

## 4. The relevance fix, quantified

A match in a definition now counts only when it is one of the entry's own
senses: `locateGlossMatch` classifies the field into head / outline / usage /
reference, and a match whose `region === 'reference'` is discarded. A question
with no lexical cue does not run the loose gloss search at all, except in
`language` mode, where the entry *is* the answer.

Measured in `language` mode (the mode that still lists entries for a topic),
before → after:

| question | before | after |
| --- | --- | --- |
| Tell me about Jesus | G2424, G5547, **H5992**, G76, G2960 | G2424, G5547, G76, G2960 |
| What is baptism? | G907, G908, G909, G3067 | G908, G909, G907, G3067 |
| How do I deal with anxiety? | 14 entries (G4160, G4183, H7812, H995, H1984, H2342, G4374, H2729, H2483, G3307, G73, G4928, G5412, H1079) | 8 entries (G4160, G3307, G73, G4928, G5412, H995, H1984, G4374) |

Single-word questions are untouched: `dianoia` → G1271, `reshit` → H7225,
`hesed` → H2617, before and after.

## 5. The failing question, end to end

`POST /api/chat`, `mode: 'prepare'`, `version: 'ESV'`, no conversation id.
Packet reference:

```
John 18:37; 2 Corinthians 1:19; Mark 10:21; 1 Thessalonians 4:14;
1 John 5:1; Acts 10:48; Matthew 16:24; Luke 7:22
```

Reply, verbatim (9,544 ms):

> # Jesus in These Verses
>
> ## 1. Passage, with version
> John 18:37; 2 Corinthians 1:19; Mark 10:21; 1 Thessalonians 4:14; 1 John 5:1; Acts 10:48; Matthew 16:24; Luke 7:22 (AIV).
>
> ## 2. What the text says, from the passage text
> These verses give you several angles on who Jesus is and what he does.
>
> **He testifies to the truth before a ruler.** To Pilate: "You say that I am a king. For this I was born, and for this I have come into the world: to testify to the truth. Everyone who is of the truth hears my voice" (John 18:37). His kingship is stated, but he frames his mission as bearing witness to truth.
>
> **He is the Son of God who is always "Yes."** "The Son of God, Jesus Christ… did not become 'Yes' and 'No'; but in him it has always been 'Yes'" (2 Corinthians 1:19).
>
> **He looks with love and calls to costly following.** "Jesus, looking at him, loved him and said to him, 'You lack one thing: go, sell all that you have and give to the poor… and come, follow me, taking up the cross'" (Mark 10:21). The same call to self-denial is given to the disciples: "If anyone wants to come after me, let him deny himself and take up his cross and follow me" (Matthew 16:24).
>
> **He died and rose.** "If we believe that Jesus died and rose again, so also God will bring with him those who have fallen asleep through Jesus" (1 Thessalonians 4:14).
>
> **He is the Christ, and faith in him is the mark of the newborn.** "Everyone who believes that Jesus is the Christ has been born of God" (1 John 5:1).
>
> **His name is the ground of baptism.** They were "baptized in the name of Jesus Christ" (Acts 10:48).
>
> **His works are the report.** "The blind receive their sight, the lame walk, lepers are cleansed, and the deaf hear, the dead are raised, the poor have good news proclaimed to them" (Luke 7:22).
>
> ## 3. Words worth knowing, from the word entries
> - **Ἰησοῦς (G2424, iesous)** — glossed "Jesus (i.e. Jehoshua), the name of"; the lexicon's count is 916. This is the name used throughout these verses.
> - **Χριστός (G5547, christou)** — "anointed, i.e. the Messiah, an epithet"; count 530. Related to χρίω. This is the title in 1 John 5:1 and Acts 10:48.
> - **θεός (G2316, theou)** — "God"; count 1317. It stands behind "Son of God" (2 Corinthians 1:19) and "born of God" (1 John 5:1).
> - **βασιλεία (G932, basileia)** — "royalty, i.e. (abstractly) rule"; count 162. Related to βασιλεύς — the kingship language of John 18:37.
> - **ναί (G3483, nai)** — "yes"; count 33. The word behind "it has always been 'Yes'" (2 Corinthians 1:19).
>
> ## 4. A frame you can use (Bible study)
> Take the eight verses as a portrait in four movements, letting the group read each aloud:
> 1. **Who he claims to be** — the king who testifies to truth (John 18:37); the Christ (1 John 5:1); the Son of God in whom God's promise is "Yes" (2 Corinthians 1:19).
> 2. **What he does** — heals, raises, proclaims good news to the poor (Luke 7:22); died and rose (1 Thessalonians 4:14).
> 3. **What he asks** — "come, follow me, taking up the cross" (Mark 10:21; Matthew 16:24), spoken while "looking at him, loved him."
> 4. **What his name carries** — baptism into his name (Acts 10:48).
>
> Close by asking the group which of these four they most need to hear this week.
>
> ## 5. What they should not claim
> - Do not build a full doctrine of Christ's person from these verses alone; they are a selection, not a systematic statement.
> - The cross-references offered (1 Corinthians 1:8, 1:9, 1:26, 2:13, 14:20, 16:5–7) are unverified thematic leads with no verse text; treat them as leads to check, not as support.
> - Do not say the passage "proves" a title or office it does not state; keep to what each verse says.
>
> **Where to go next:** John 18:37 for the kingship-and-truth scene, or Mark 10:21 for the loved-and-called disciple.

The study-mode reply (6,533 ms) cites the same eight verses and closes:
"Taken together, these verses present Jesus as the Christ and Son of God, born
and sent to testify to the truth, crucified and risen, the one in whom God's
promise is 'Yes,' who heals and raises the dead and calls people to follow him at
the cost of self-denial."

No "no passage is set out here" appears in either reply, and no Amminadab.

## 6. Control set

`POST /api/chat`, `mode: 'prepare'`. "Passage" is
`assistant.packet.passage.reference`; "cited" counts the passage's own verses
that appear in the reply.

| kind | question | passage | verses | cited |
| --- | --- | --- | ---: | ---: |
| topic | Tell me about Jesus | 8 verses, John–Acts | 8 | 8 |
| topic | What does the Bible say about suffering? | James 5:10; Hebrews 2:9; Philippians 3:10; Job 2:13; 1 Peter 4:13; 2 Corinthians 1:5; 2 Peter 2:13; 2 Timothy 3:11 | 8 | 8 |
| topic | How can I find rest? | Jeremiah 31:2; Psalms 55:6; Ruth 1:9; Jeremiah 6:16; Job 3:17; Proverbs 21:16; Matthew 11:29 | 7 | 7 |
| topic | What does the Bible teach about forgiveness? | Luke 24:47; Mark 1:4; Acts 13:38; Ephesians 1:7; Acts 2:38; Colossians 1:14; Luke 3:3; Daniel 9:9 | 8 | 8 |
| topic | How do I deal with anxiety? | Ezekiel 12:19; Ezekiel 4:16; 1 Peter 5:7; Proverbs 12:25; Jeremiah 49:23; Ezekiel 12:18 | 6 | 6 |
| topic | Tell me about the Holy Spirit | Luke 1:35; Acts 13:2; Luke 2:26; Matthew 1:20; John 14:26; Acts 9:17; 1 Corinthians 6:19; Mark 12:36 | 8 | 8 |
| topic | What is baptism? | Acts 19:4; Colossians 2:12; Matthew 21:25; Romans 6:4; Ephesians 4:5; Luke 3:3; 1 Peter 3:21; Mark 11:30 | 8 | 8 |
| reference | What does John 1:14 say about the Word becoming flesh? | John 1:14 | 1 | 1 |
| reference | What does Genesis 1:1 say? | Genesis 1:1 | 1 | 1 |
| reference | Explain Romans 8:28. | Romans 8:28 | 1 | 1 |
| lexical | What does dianoia mean? | none (G1271) | 0 | 0 |
| lexical | What does reshit mean? | none (H7225) | 0 | 0 |
| lexical | What does hesed mean? | none (H2617) | 0 | 0 |

Every passage verse was cited in every reply; every assertion the verifier
checked was either `retrieved` (text in the packet) or `linked` (a
cross-reference row in the packet), and none was `unverified`.

### Citation honesty

`verifyGeneralAnswer` was applied to both new Jesus replies:
`prepare` — `verified`, 10 quotations matched, 9 references (8 `retrieved`,
1 `linked`); `study` — `verified`, 12 quotations matched, 9 references. The
cross-reference paragraph in each reply names 1 Corinthians 1:8/1:9/1:26/2:13,
14:20 and 16:5–7 as unverified thematic leads with no verse text, which is what
the packet's cross-reference rows are.

## 7. Reference packets are byte-identical

A detached worktree at `HEAD` (`21e9a33`, the pre-change tree) and the working
tree were both asked for the same six questions in all three packet modes, and
the packet JSON compared:

- `What does John 1:14 say about the Word becoming flesh?`
- `What does Genesis 1:1 say?`
- `Explain Romans 8:28.`
- `What does dianoia mean?`, `What does reshit mean?`, `What does hesed mean?`

**18 of 18 packets identical**, and the files are the same size (79,744 bytes
each). Explicit-reference questions never reach `loadTopicPassage`, and a
lexical cue still runs the same lexicon path.

The same worktree comparison over four chapter questions — `John 1`,
`Romans 8`, `What does John 1 say about the Word?`, `Psalms 119` — in all
three modes is **12 of 12 identical**. A question that names a chapter sets
`namedCount > 0`, so the topic path is not reached.

## 8. Latency

Packet build (`buildStudyPacket('Tell me about Jesus', 'ESV', { mode: 'study' })`),
5 samples each:

| | samples (ms) | p50 |
| --- | --- | ---: |
| before (`HEAD`) | 157, 241, 260, 297, 427 | **260** |
| after | 1,128, 1,228, 1,258, 1,332, 1,550 | **1,258** |

End to end, study mode, same question, 5 samples:
6,149 / 6,735 / 7,104 / 7,166 / 9,781 ms — **p50 7,104 ms**, against the
previous measured **6,975 ms** (+129 ms, 1.8 %). The retrieval adds about a
second to packet construction; model generation varies by more than that, and
the reply is now longer because it quotes eight verses.

## 9. Suite, lint, SEO

- `npx tsc --noEmit` — clean.
- `npx vitest run` — **4,317 tests in 278 files**, 0 failures. The three new
  tests are `tests/services/study-topic-passage.test.ts` (theme-first selection,
  book diversity, and `language` gaining no passage, over a stubbed Supabase
  builder that applies the AND filters).
- `npm run lint` — **61 errors / 257 warnings**, the unchanged baseline; the
  touched files report no errors.
- `npx vitest run tests/seo/` — **122 tests in 12 files**, 0 failures; no
  query-string `href` regression.

## 10. Known limits, recorded not fixed

- The anchor read is capped at 1,000 rows. A subject with more stored verses
  than that (a very common word) still sees an arbitrary slice; the five theme
  reads compensate for the pastoral themes but not for exhaustive coverage.
- The theme cues are English surface words over the AIV text (`born`, `said`,
  `died`, `crucified`, `rose`). A verse that says "gave birth" or "breathed his
  last" is reached only through the anchor read.
- `language` mode deliberately returns no topical passage.
- There is no per-question cache: a topic turn makes one anchor read plus five
  theme reads (six round trips, run in parallel).

## Files changed

- `lib/services/general-tools.ts` — `readStoredVerses` accepts one term or
  several, ANDed over the verse; single-term behaviour unchanged.
- `lib/services/study-context.ts` — `loadTopicPassage`, `topicScore`,
  `topicTheme`, `diversifyTopicHits`, `packetEvidence`; gloss-region relevance
  filter; `language`-mode gloss exception.
- `lib/services/study-chat.ts` — the packet modes build section 2 from the
  note's verses.
- `app/api/chat/route.ts` — passes the mode, and runs `verifyGeneralAnswer` over
  `packetEvidence` for packet modes.
- `tests/services/study-topic-passage.test.ts` (new).
- `scripts/topic-retrieval-probe.ts` (new, untracked before this pass).

## Dated addendum, 2026-12-01: the phrase is a preference, not a gate

Measured with `buildStudyPacket(q, 'ESV', '', { mode: 'study' })` on the dev
server against the live project, before (`a42f8cb`, the same code as `72a8016`
for this path) and after.

### The defect, confirmed

`topicPhrase` scans for the longest contiguous run of 2–3 allowed content words
and `topicQueries` returned **only** that phrase when one was found. The phrase
is an English collocation, not necessarily a scriptural one: "allow suffering"
and "feel anxious" appear verbatim in no stored verse, so the one read returned
0 rows, the anchor was `-1`, and `loadTopicPassage` returned `null` — the packet
carried no passage at all. Both failing sentences were measured at 0 verses on
`a42f8cb`.

A **second defect** in the same path: `diversifyTopicHits` reserved round zero
for the four gospel themes and skipped `other` unconditionally, so a query whose
candidate verses were all `other` added nothing and returned an **empty**
passage (`reference: ""`, `text: ""`) whose note said "None of those verses
contain: grieving" — the note contradicted the two rows the read had just
matched. `I am grieving the loss of my father` measured this on `a42f8cb`
(`grieving` has 2 stored verses: Jeremiah 31:18, Matthew 19:22).

### The change

- `topicQueryPlan` (new, private) returns `{ phrase, fallbacks }`; `topicQueries`
  returns the phrase first and the fallbacks after it, or only the fallbacks
  when there is no phrase. Fallbacks are ranked **the phrase's own words first**
  (longest first), then the sentence's remaining terms (longest first), so
  "allow suffering" falls back to `suffering` before `allow`, and "much evil" to
  `evil` before `world` or `much`. The head of the phrase is the subject; an
  adjacent noun is the sentence's setting.
- `TOPIC_QUERY_CAP` stays **2**, applied to the fallbacks rather than the total:
  the list is at most 3 (phrase + 2 terms). The cap is not on the total because
  the phrase must never be traded away for a term. The fallbacks are a **second
  phase** (`readStoredVerses` on the phrase alone first, the terms in parallel
  only when the phrase has no candidate), so a phrase that hits keeps exactly
  the one candidate read and the same packet it had; only a miss pays for the
  two extra 1,000-row reads, which is the same order as the five theme AND reads
  the path already issues. An all-parallel first implementation added those two
  reads to every phrase question (+22 to +240 ms on the five measured and two
  extra 1,000-row scans) and was replaced for that cost.
- Weights are unchanged (`queries.length - index`), so a phrase that hit still
  outranks its own words, and the merge is unchanged: every query's rows must
  contain the anchor.
- `diversifyTopicHits` reserves round zero for the four themes only when one of
  them has a candidate; a topic whose verses are all `other` now returns them.

### The acceptance table, re-run

| question | `topicQueries()` | passage |
| --- | --- | --- |
| `suffering` | `["suffering"]` | 8 — James 5:10; Hebrews 2:9; Philippians 3:10; Job 2:13; 1 Peter 4:13; 2 Corinthians 1:5; 2 Peter 2:13; 2 Timothy 3:11 |
| `rest` | `["rest"]` | 8 — Isaiah 23:12; 1 Kings 8:56; 2 Chronicles 13:23; Revelation 20:5; 1 Chronicles 22:9; 2 Kings 23:18; Deuteronomy 12:10; Nehemiah 4:14 |
| `forgiveness` | `["forgiveness"]` | 8 — Luke 24:47; Mark 1:4; Acts 13:38; Ephesians 1:7; Acts 2:38; Colossians 1:14; Luke 3:3; Daniel 9:9 |
| `Who is the Holy Spirit?` | `["holy spirit","spirit","holy"]` | 8 — Luke 1:35; Acts 13:2; Luke 2:26; Matthew 1:20; John 14:26; Acts 9:17; 1 Corinthians 6:19; Mark 12:36 |
| `how do I deal with anxiety` | `["anxiety","deal"]` | 6 — Ezekiel 12:19; Ezekiel 4:16; 1 Peter 5:7; Proverbs 12:25; Jeremiah 49:23; Ezekiel 12:18 |
| `Tell me about Jesus` | `["jesus"]` | 8 — John 18:37; 2 Corinthians 1:19; Mark 10:21; 1 Thessalonians 4:14; 1 John 5:1; Acts 10:48; Matthew 16:24; Luke 7:22 |
| `Why does God allow suffering in the world?` | `["allow suffering","suffering","allow"]` | **8** — the `suffering` set above; note: "These are the verses in Scripture that match for suffering." |
| `I feel anxious all the time` | `["feel anxious","anxious","feel"]` | **8** — 1 Corinthians 7:34; Jeremiah 38:19; 1 Samuel 10:2; Joshua 22:24; Isaiah 35:4; Matthew 6:31; Philippians 4:6; 2 Kings 4:13; note: "…match for anxious." |

### A wider sentence set, judged verse by verse

| question | passage | first two verses | judgement |
| --- | --- | --- | --- |
| `Why is there so much evil in the world?` | 8 (`evil`) | 1 John 5:18 "the evil one does not touch him"; 1 Kings 2:44 "all the evil which your heart acknowledges" | **New, partly relevant.** The word is used in several senses and no verse states a theodicy; better than no passage, not the answer the question asks for. |
| `How can I know God loves me?` | 8 (`loves`) | 1 John 4:7 "everyone who loves has been born of God"; John 14:23 "my Father will love him" | **Unchanged, partly relevant.** Proverbs 17:17 ("a friend loves") and 2 Chronicles 2:11 (Huram's love for David) are human love, not God's. |
| `What happens when I die?` | 8 (`happens`) | 2 Samuel 18:23 "Whatever happens, I will run"; Ecclesiastes 2:15 "as it happens to the fool" | **Unchanged, irrelevant.** `happens` is a light verb; the passage is about the word, not death. Recorded as a limit below. |
| `I am grieving the loss of my father` | 2 (`grieving`) | Jeremiah 31:18 "heard Ephraim grieving"; Matthew 19:22 "he went away grieving" | **Changed from empty to 2 real verses; weak.** Both are literal uses of the word, neither consoles a bereaved reader. The note no longer falsely says the word is absent. |
| `How should I pray?` | 8 (`pray`) | 1 Kings 14:2 "Arise, I pray you"; Deuteronomy 3:25 "I pray, let me cross over" | **Unchanged, irrelevant.** The KJV "I pray you" is not petitionary prayer. |
| `What does the Bible say about money?` | 8 (`money`) | Acts 22:28 "a large sum of money"; Genesis 42:28 "My money has been returned" | **Unchanged, mixed.** Hebrews 13:5 and 1 Timothy 6:10 are on point; the rest are incidental mentions. |
| `Can I lose my salvation?` | 8 (`salvation`) | Luke 19:9 "Today salvation has come to this house"; 2 Corinthians 7:10 "a repentance that leads to salvation" | **Unchanged, weak.** Three verses bear on salvation; Mark 16:8 and 1 Samuel 11:13 do not. |
| `Why do bad things happen to good people?` | 7 (`things happen`) | Luke 24:21 "since these things happened"; 1 Corinthians 10:11 "these things happened to them as examples" | **Unchanged, irrelevant.** The phrase hits, but "things happen" is an event-reporting collocation, not a scriptural one; the phrase preference still anchors on it. |

### `find rest` still resolves to the phrase

`topicQueries('How can I find rest?')` → `["find rest","find","rest"]`; the
passage is unchanged at 7 verses — Jeremiah 31:2; Psalms 55:6; Ruth 1:9;
Jeremiah 6:16; Job 3:17; Proverbs 21:16; **Matthew 11:29** ("you will find rest
for your souls"). The fallback phase is never entered, and the packet is
byte-identical to `a42f8cb`.

### Packet invariance

Same 23 questions, three modes, packet JSON compared (`a42f8cb` vs this tree):

- `study`: **19/23 identical**; the four changed are exactly the four rows the
  fix is for (`allow suffering`, `feel anxious`, `much evil`, `grieving`).
- `prepare`: **19/23 identical**, the same four changed.
- `language`: **23/23 identical** — the mode still gains no topical passage.

Every explicit-reference packet (`What does John 1:14 say about the Word
becoming flesh?`) and every lexical packet (`dianoia`, `reshit`, `hesed`) is
byte-identical, including the lexicon rows (`G1271`, `H7225`, `H2617`) and the
absence of `H5992 Amminadab` from `Tell me about Jesus`.

### Latency, before → after

Packet build for five questions per group, five samples each, p50 of the group:

| group | before (`a42f8cb`) | after | note |
| --- | ---: | ---: | --- |
| topic (single terms) | 888 ms | 865 ms | unchanged reads |
| phrase (`find rest`, Holy Spirit, burnt offering, baptism) | 1,042 ms | 896 ms | read count unchanged; the difference is run-to-run noise |
| sentence (the failing class) | 283 ms | 1,246 ms | before returned `null` after one wasted read; after retrieves |

The sentence path's increase is the cost of doing the retrieval that previously
did not happen, not a regression on a working path. Per-question p50 after:
`allow suffering` 1,016, `feel anxious` 1,246, `much evil` 1,379, `God loves me`
972, `when I die` 1,256 ms.

### End to end, `prepare`, `Why does God allow suffering in the world?`

Signed in with the probe account (`scripts/tmp/chat-probe.mjs` pattern: service
role creates/updates the user, `createServerClient` signs in, the cookie jar is
forwarded), `POST /api/chat`, 200 in 9,539 ms. Packet reference is the eight
`suffering` verses; the note, verbatim:

> These are the verses in Scripture that match for suffering.

The reply opens "The verses gathered here are James 5:10; … (AIV)", works
through each verse, and states "The verses do not offer one explanation of why
God permits suffering … It does not state a single reason why God allows
suffering in the world." `metadata.verification` is `verified`, 14 quotations
and 14 references checked: 8 `retrieved`, 6 `linked`, none `unverified`. No
"no passage" sentence, no Amminadab.

### Suite, lint, SEO

- `npx tsc --noEmit` — clean.
- `npx vitest run` — **4,321 tests in 278 files**, 0 failures. The four new
  tests are in `tests/services/study-topic-passage.test.ts`: the query ordering,
  the phrase-miss fallback, the phrase-hit-not-widened case, and the all-`other`
  selection.
- `npm run lint` — **61 errors / 257 warnings**, the unchanged baseline.
- `npx vitest run tests/seo/` — **122 tests in 12 files**, 0 failures.

### Known limits, recorded not fixed

- The fallback is **lexical**, not thematic. A single light-verb term is still
  searched literally: `What happens when I die?` → `["happens"]` (8 verses about
  the word, none about death) and `How should I pray?` → `["pray"]` (8 KJV "I
  pray you" verses). Unchanged by this pass.
- A phrase that hits is not judged for relevance: `things happen` has 7 hits and
  still anchors `Why do bad things happen to good people?` on event-reporting
  verses. Making the phrase a preference fixed the miss, not the bad hit.
- `grieving` now returns its two literal verses instead of an empty passage; it
  is non-empty and honestly labelled, not a pastoral answer.
- The sentence path makes one extra read: the phrase (which misses) plus two
  fallback reads plus five theme reads, against one read before.

## Dated addendum, 2026-12-01 (second): a light word cannot be the subject

### The defect, confirmed

`isTopicTerm` accepted any word with `length >= 4 && !STOP_WORDS.has(word)`.
`STOP_WORDS` is built for **lexicon** disambiguation ("what does *hesed*
mean" must not look up "mean"), so the retrieval-only function words were
never in it. The subject noun was then either outranked by a longer light verb
(`happens`, 7 letters, beat `die`, 3) or the only candidate left was a light
word (`pray`, `loves`). `diversifyTopicHits` and `topicScore` rank candidate
*verses*, so no change there could have fixed it.

Re-measured on `dbcb60c` before changing anything:

| question | `topicQueries()` | first verses |
| --- | --- | --- |
| `What happens when I die?` | `["happens"]` | 2 Samuel 18:23 "Whatever happens, I will run"; Ecclesiastes 2:15 "as it happens to the fool" |
| `How should I pray?` | `["pray"]` | 1 Kings 14:2 "Arise, I pray you"; Deuteronomy 3:25 "I pray, let me cross over"; Genesis 50:5 "let me go up, I pray"; Exodus 10:17 "I pray you, forgive my sin" |
| `Why do bad things happen to good people?` | `["things happen"]` | Luke 24:21 "since these things happened"; 1 Corinthians 10:11 "these things happened to them as examples" |
| `I am dying` | `["dying"]` | Genesis 35:18 "as her soul was departing—for she was dying"; 2 Corinthians 6:9 "as dying and behold, we live"; Zechariah 11:9 "Let the dying die" |

Four of the five `pray` verses are the politeness idiom, and one (Deuteronomy
3:25) is petition by accident of the same spelling. All eight `dying` verses are
narrative deaths; none is about the hope of the dead.

### The rule

A dedicated topic vocabulary, used only by the topic path. `STOP_WORDS` is
untouched and still read by `mentionedBooks`-style proper-noun detection and by
`questionTerms`/`glossMatches` for the lexicon; three new sets sit beside it:

- `TOPIC_LIGHT_WORDS` — words that are never a query and never a fallback:
  auxiliary and light verbs (`happen*`, `feel*`, `deal*`, `allow*`, `should`,
  `would`, `could`, `do/does/did/done/doing`, `know*`), saying and asking verbs
  (`say/says/said/saying`, `mean*`, `tell/tells/told`, `talk*`, `speak*`),
  generic setting nouns (`thing*`,
  `something`, `anything`, `everything`, `nothing`, `people`, `person*`,
  `life/lives`, `time*`, `world*`, `way*`, `much`, `many`, `some`, `any`, `all`,
  `every`, `each`, `both`, `other`, `another`, `bad`, `good`), the study
  register (`bible`, `scripture*`, `verse*`), light activity verbs (`get`,
  `give`, `make`, `take`, `come`, `go`, `see`, `look`, `think`, `seem`, `keep`,
  `let`, `put`, `use`, `want`, `need`), and the adverbs and function words the
  length rule does not already drop.
- `TOPIC_SHORT_WORDS = {die, sin, joy}` — the three-letter exception the length
  rule needs; `die` is the topic of "what happens when I die".
- `TOPIC_AMBIGUOUS_WORDS = {love, loves, loved, loving, loveth}` — as often a
  verb as the subject; eligible, ranked below a concrete noun, and never the
  head that makes a phrase worth searching.

Selection: a word is a topic term when (it is at least four letters or short-
listed) and it is in neither `STOP_WORDS` nor `TOPIC_LIGHT_WORDS`; the question
is tokenised to `[a-z'’-]`, possessives stripped (`God's love` → `god`, `love`),
lowercased, de-duplicated in question order.

Phrase: the longest contiguous 2- or 3-word run whose **first or last** word is
a selected term and every word is either a selected term or in
`TOPIC_PHRASE_GLUE` (`allow*`, `feel*`, `know*`, `deal*`, `happen*`), and whose
first or last word is **not** ambiguous. So `allow suffering` and
`feel anxious` qualify (the light verb is glue, the object is the subject),
`find rest`, `holy spirit` and `burnt offering` qualify as before, and
`things happen` is rejected because neither end survives selection — it does
not become a phrase at all, and with every word light the question has no
terms.

Ranking, in `topicQueryPlan`: phrase first (its own words lead the fallbacks),
then a concrete subject (rank 2) before an ambiguous one (rank 1), then longer
before shorter, deduplicated, capped at two fallbacks. The synonym fold is
applied **after** ranking, so a fold cannot change which word of the question
is the subject. `TOPIC_QUERY_CAP` stays 2 and `topicScore` /
`diversifyTopicHits` are untouched.

### The acceptance table, re-run

| # | question | `topicQueries()` | references, first one or two quoted | verdict |
| --- | --- | --- | --- | --- |
| 1 | `What happens when I die?` | `["resurrection"]` | 2 Timothy 2:18; Acts 17:32; John 11:25; Mark 12:18; Matthew 22:31; Philippians 3:10; Revelation 20:6; 1 Corinthians 15:21. "I am the resurrection and the life. The one who believes in me, even if he dies, will live" (John 11:25); "For since death came through a man, the resurrection of the dead also comes through a man" (1 Corinthians 15:21) | **good.** Resurrection and eternal life; 2 Samuel 18:23 gone |
| 2 | `How should I pray?` | `["prayer"]` | 1 Kings 9:3; 2 Kings 20:5; 2 Chronicles 33:18; Luke 22:45; 1 Timothy 2:1; 2 Samuel 7:27; 2 Chronicles 7:12; 2 Corinthians 1:11. "I urge that petitions, prayers, intercessions, and thanksgivings be made for all people" (1 Timothy 2:1); "I have heard your prayer, I have seen your tears" (2 Kings 20:5) | **partly.** Every verse is petition or the practice of prayer and the "I pray you" idiom is gone, but none of Matthew 6:5-13, Luke 11:1-4, Philippians 4:6 or 1 Thessalonians 5:17 is selected — see the limit below |
| 3 | `Why do bad things happen to good people?` | `[]` | none — "No passage text or word entry is available for this question." | **partly, unfixable here.** It no longer anchors on `things happen`; every word is light, so there is nothing lexical to search. A theodicy needs semantic retrieval |
| 4 | `What does the Bible say about money?` | `["money"]` | Acts 22:28; Genesis 42:28; Ezekiel 18:13; Genesis 17:13; Hebrews 13:5; 1 Timothy 6:10; Jeremiah 32:25; 2 Kings 12:16. "Keep your manner of life free from the love of money" (Hebrews 13:5); "the love of money is a root of all kinds of evils" (1 Timothy 6:10) | **partly, unchanged.** Three of eight are about money as a subject; the rest are incidental mentions. The query was already `["money"]`, so nothing in this pass can move it |
| 5 | `Can I lose my salvation?` | `["salvation","lose"]` | Luke 19:9; 2 Corinthians 7:10; Mark 16:8; Revelation 7:10; 1 Samuel 11:13; Titus 2:11; 1 Chronicles 16:35; Psalms 3:2. "Today salvation has come to this house" (Luke 19:9); "godly grief produces a repentance that leads to salvation" (2 Corinthians 7:10) | **partly, unchanged.** `salvation` is the anchor and `lose` is never read (the anchor has candidates); three of eight bear on salvation, none on perseverance. The ranking is the remaining lever |
| 6 | `How can I know God loves me?` | `["love"]` | 1 John 4:7; 1 Thessalonians 4:9; 2 Corinthians 5:14; Jeremiah 31:3; Proverbs 17:17; Genesis 22:2; Romans 5:8; Titus 3:4. "let us love one another, because love is from God" (1 John 4:7); "God demonstrates His own love toward us … Christ died for us" (Romans 5:8) | **good.** Divine love leads; human love (Proverbs 17:17) moved from the top to fifth |
| 7 | `I am grieving the loss of my father` | `["mourn","father"]` | Jeremiah 31:13; Genesis 27:41; 2 Chronicles 35:24; Ezra 10:6; 1 Samuel 16:1; 1 Kings 14:18; Genesis 37:35; 1 Corinthians 5:2. "I will turn their mourning into joy, and will comfort them" (Jeremiah 31:13); "his father wept for him" (Genesis 37:35) | **good.** Consolation first, then mourning for a father. `father` is a term but is not read while `mourn` hits |
| 8 | `Why does God allow suffering in the world?` | `["allow suffering","suffering"]` | James 5:10; Hebrews 2:9; Philippians 3:10; Job 2:13; 1 Peter 4:13; 2 Corinthians 1:5; 2 Peter 2:13; 2 Timothy 3:11 | **good, unchanged.** `allow` is no longer a fallback term; the packet is byte-identical |
| 9 | `I feel anxious all the time` | `["feel anxious","anxious"]` | 1 Corinthians 7:34; Jeremiah 38:19; 1 Samuel 10:2; Joshua 22:24; Isaiah 35:4; Matthew 6:31; Philippians 4:6; 2 Kings 4:13. "Do not be anxious about anything, but in everything by prayer and supplication … let your requests be made known to God" (Philippians 4:6) | **good, unchanged.** `feel` is no longer a fallback term; the packet is byte-identical |
| 10 | `Tell me about Jesus` | `["jesus"]` | John 18:37; 2 Corinthians 1:19; Mark 10:21; 1 Thessalonians 4:14; 1 John 5:1; Acts 10:48; Matthew 16:24; Luke 7:22 | **good, unchanged**, 8 verses, packet byte-identical |

Two questions did not improve (4 and 5) and are flagged as such; their term
selection was already right. Question 3 cannot be fixed by term selection at
all. Question 2 improved past the idiom but not all the way to the named
teaching passages.

### The synonym map, decided by measurement

Counts over the rows `readStoredVerses` reads (`ui_language='en'`,
`translation_style='theological'`, `generation_mode='auto'`, `ilike`):

| term | rows | fold | rows |
| --- | ---: | --- | ---: |
| `die` | 701 | `resurrection` | 40 |
| `pray` | 324 | `prayer` | 123 |
| `loves` | 61 | `love` | 749 |
| `grieving` | 2 | `mourn` | 127 |

The map is four substitutions, applied after ranking: `die/dies/died/dying/dead`
→ `resurrection`, `pray/prays/prayed/praying` → `prayer`,
`loves/loved/loving` → `love`, `grieving/grieve/grieved/grieves` → `mourn`. It is
a substitution, not an extra read: the folded form is the query and the original
word is not, so the number of statements does not grow.

Measured, not added on principle:

- `I am dying` on `dbcb60c` → `["dying"]` → Genesis 35:18, 2 Corinthians 6:9,
  Zechariah 11:9, Hebrews 11:21, 2 Chronicles 24:22, Isaiah 5:13, Exodus 12:33,
  Luke 8:42 — all narrative deaths. With the fold → `["resurrection"]` → the
  eight verses in row 1 above.
- `How should I pray?` on `dbcb60c` → `["pray"]` → 1 Kings 14:2 "Arise, I pray
  you" and three more politeness idioms in the first four. With the fold →
  `["prayer"]` → the petition set in row 2.
- `How can I know God loves me?` on `dbcb60c` → `["loves"]` → 1 John 4:7 then
  John 14:23, with Proverbs 17:17 (a friend's love) and 2 Chronicles 2:11
  (Huram's love for David) in the eight. With the fold → `["love"]` → row 6.
- `grieving` alone reached 2 literal verses (Jeremiah 31:18, Matthew 19:22);
  `mourn` reaches consolation (Jeremiah 31:13).

`die` is admitted by the selector (`isTopicTerm('die')` is true; it is in
`TOPIC_SHORT_WORDS`), but the query is the fold's form. The query list
therefore contains `resurrection`, not `die` — recorded plainly, because the
alternative measured above is eight narrative deaths.

### Packet invariance

Every guard was built one question per process on both trees and compared field
by field against `dbcb60c`:

| question | queries (unchanged) | packet |
| --- | --- | --- |
| `How can I find rest?` | `["find rest","find","rest"]` | **byte-identical** (7 verses, Matthew 11:29 last) |
| `the Holy Spirit` | `["holy spirit","spirit","holy"]` | **byte-identical** |
| `burnt offering` | `["burnt offering","offering","burnt"]` | **byte-identical** |
| `Tell me about Jesus` | `["jesus"]` | **byte-identical** (8 verses) |
| `Why does God allow suffering in the world?` | `["allow suffering","suffering"]` | **byte-identical** |
| `I feel anxious all the time` | `["feel anxious","anxious"]` | **byte-identical** |

`burnt offering` needs a note: a batched run compared *partial* packets on both
trees (0 cross-references, a cut lexicon), and the first attempt at the guard
therefore differed. Re-measured one question per process, both trees return the
same 8 verses and 32 word rows; the difference was a transient read failure on
both sides, not this change. The packet path degrades quietly under load by
design (`chapterNote`/empty reads), which is why the guards are compared one
question at a time.

Unchanged by construction, and re-checked: `What does dianoia mean?` → no
passage, G1271; `reshit` → H7225; `hesed` → H2617; `What does John 1:14 say
about the Word becoming flesh?` → 1 verse, John 1:14; `language` mode for
`Tell me about Jesus` → no passage; `study` mode → the same 8 verses with no
H5992 (Amminadab) in the lexicon.

### Latency, before → after

Five sentence questions, three repeats each, the same script and machine, one
tree after the other: group p50 **14,132 ms** on `dbcb60c` → **7,044 ms** on
this tree. Per question (p50):

| question | before | after |
| --- | ---: | ---: |
| `Why does God allow suffering in the world?` | 14,579 | 3,359 |
| `I feel anxious all the time` | 15,283 | 13,041 |
| `Why is there so much evil in the world?` | 21,896 | 13,018 |
| `How can I know God loves me?` | 11,132 | 7,044 |
| `What happens when I die?` | 13,878 | 4,940 |

The pass cannot add a read: term selection changes the string, not the number of
statements, and two questions lose one fallback each (`allow`, `feel` are no
longer terms). The 2026-12-01 figure of 1,246 ms was recorded under much
lighter database load; both trees measured ~10× that today, so the ratio here is
same-session, not a claim about the change's speed. An earlier 5-repeat run in
the same session measured the same direction (11,073 → 5,084 ms). Per-question
deltas on identical statements (row 2) show how load-sensitive the absolute
numbers are.

### End to end, `prepare`, `What happens when I die?`

Signed in through the probe account as before (`scripts/tmp/chat-probe.mjs`
pattern: service role creates/updates `general-probe@veritas.local`,
`createServerClient` signs in, the cookie jar forwarded). `POST /api/chat` with
`mode: "prepare"`, `version: "ESV"` returned **200 in 12,649 ms**. Packet
reference is the eight resurrection verses; the note is "These are the verses in
Scripture that match for resurrection." The reply opens:

> ## 1. Passage, with version
>
> 2 Timothy 2:18; Acts 17:32; John 11:25; Mark 12:18; Matthew 22:31;
> Philippians 3:10; Revelation 20:6; 1 Corinthians 15:21 (AIV). These are the
> verses that match for *resurrection*, so the passage is these verses
> together, not one chapter read whole.

and closes its reading with "the text's answer to 'what happens when I die' is
that death is real ('even if he dies'), and that the one who believes in Jesus
will live, because resurrection comes through the man who is himself the
resurrection and the life." `metadata.verification` is `verified`: 11
quotations checked (10 `matched`, 1 `reader`), 14 references (8 `retrieved`, 6
`linked`), `unverified: []`. No 2 Samuel 18:23.

### Suite, lint, SEO

- `npx tsc --noEmit` — clean.
- `npx vitest run` — **4,326 tests in 278 files**, 0 failures; the baseline of
  4,321 grew by the five tests in `tests/services/study-topic-passage.test.ts`
  (`a light word cannot be the subject`: the subject-noun queries, the rejected
  event phrase, the ambiguous word kept when it is all there is, the
  function-word phrases, and grief-before-person). The file runs **12 tests**.
- `npm run lint` — **61 errors / 257 warnings**, the unchanged baseline, none in
  `study-context.ts` or the test.
- `npx vitest run tests/seo/` — **122 tests in 12 files**, 0 failures.

### Known limits, recorded not fixed

- **`pray` is traded for `prayer`, and the named teaching passages are not
  reached.** Matthew 6:5-13, Luke 11:1-4 and 1 Thessalonians 5:17 print the
  verb, so the noun anchor cannot reach them; Philippians 4:6 prints `prayer`
  and is in the 123-row pool but scores below the "I have heard your prayer"
  narrative verses. The verb anchor reaches the teaching passages but ranks the
  "I pray you" politeness idiom first. The remaining fix is a candidate-ranking
  one (a frame penalty in `topicScore`), not term selection.
- **`money` and `salvation` are unchanged.** Both already anchored on the right
  subject noun; their packets are broad lexical hits and the lever is the
  candidate ranking. Reported as partly relevant rather than forced.
- **The theodicy question now has no passage.** "Why do bad things happen to
  good people?" has no content word at all under the rule, so the honest result
  is the no-passage note. Fixing it needs semantic retrieval.
- **`die` is folded, so `topicQueries()` does not contain `die`.** The selector
  admits it (and `I am dying` is the measured reason the fold exists); the
  query is `resurrection`.
- The batch-read degradation above is pre-existing: under load a packet can
  return 0 cross-references and a cut lexicon on either tree without an error,
  so measurements of packet content must build one question per process.

## Addendum, 2026-12-02: the candidate ranking reads the verse's speech act

Measured on a dev server at `http://localhost:3000` against the live project
`quxkresmbyfgfzaemadj`, baseline `15e772f` for the packets and `df2af55` for the
prompt. `lib/services/study-context.ts` and its test only; term selection
(`TOPIC_LIGHT_WORDS`, `topicPhrase`, `TOPIC_FOLDS`) is untouched, `language`
mode still gets no topical passage, and the ten guard packets are byte-identical
(§2).

### 1. Why the good verses lost

Not verse length and not theme crowding, in the first instance: a **flat +5
speech-verb bonus and a +8 early-anchor bonus with no speech-act term**. The
score was `weight × 100` plus a bonus for the anchor appearing in the first 60
characters plus `+5` for `said|says|answered|taught|commanded|…` — which is the
signature of a *report*, not of a teaching. So on `prayer`
(`topicQueries` = `["prayer"]`, weight 1):

| verse | frame | score before | score after |
| --- | --- | ---: | ---: |
| 1 Kings 9:3 — "And the LORD said to him: 'I have heard your prayer …'" | report | 116 | 102 |
| Philippians 4:6 — "Do not be anxious … by prayer and supplication …" | paraenesis | **111** | **125** |
| 1 Thessalonians 5:17 — "Pray without ceasing." | paraenesis | 100 | 114 |

Philippians 4:6 lost to 1 Kings 9:3 by five points, and the five points were
the word `said`. Theme diversification then made it worse: round zero handed
the teaching stream its slot to a bare report while the stated norm waited
further down, so the frame defect was amplified once per theme.

### 2. What changed

Four terms, all computed from a row already in hand — `translation` text,
`reference`, and the question string. No new read, table, column or embedding.

1. **`discourseFrame(text)`** returns `report | petition | paraenesis |
   assertion | other` from four coarse regexes, tested in that order, so a
   report that quotes an imperative stays a report. `FRAME_WEIGHT` is
   `paraenesis +14`, `assertion +12`, `petition −14`, `report −14`. A promise
   that God guards the believer (`KEEPING_PROMISE`: a guarding verb within 80
   characters of `salvation|faith|redemption|eternal life`) adds `+10` on an
   assertion, so 1 Peter 1:5 reaches 125.
2. **`isNormativeQuestion(question)`** gates all of it. Only
   `how|what should|must|can|do|ought I|we`, `can I|we`,
   `what does the Bible say|teach`, `is it a sin|wrong|okay|permissible` and
   `what should|must I|we do` are framed. A subject lookup — `Tell me about
   Jesus`, `the Holy Spirit`, `burnt offering` — and a narrative question —
   `How did David defeat Goliath?`, `How long was Jesus in the tomb?` — take the
   pre-2026-12-02 path exactly, which is why the guards do not move.
3. **`THEME_MARGIN = 8` in `diversifyTopicHits(..., framed)`**: a theme may
   take its reservation turn only while its best remaining verse is within
   eight points of the packet's best; what the reservation does not reach is
   filled best-first afterwards, so the passage is never shorter than before.
4. **An incidental-mention penalty**, anchor-interpolated so it is not a
   `money` special case: a transaction verb within 30 characters of `with|for|
   by` and the anchor ("bought the field with my money"), a handling verb such
   as `put|laid|bound` before the anchor ("put his money in his sack"), or
   `money bag|box|chest|purse|belt|pouch` each take `−14`.

The tie-break inside one book also follows canon on the framed path
(`normaliseReference` chapter/verse order), because a string sort puts
`Luke 10:4` before `Luke 3:14`.

### 3. The three packets, before → after

One question per process, `study`, `AIV` (`scripts/tmp/stage2/one-packet.ts`;
the before files are the `15e772f` worktree at `/tmp/veritas-base`).

**`How should I pray?`**

- before: `1 Kings 9:3; 2 Kings 20:5; 2 Chronicles 33:18; Luke 22:45; 1 Timothy 2:1; 2 Samuel 7:27; 2 Chronicles 7:12; 2 Corinthians 1:11`
- after: `1 Timothy 2:1; Ephesians 6:18; Philippians 4:6; Isaiah 1:15; James 5:15; Colossians 4:2; Romans 12:12; Proverbs 15:29`
- gained, read: **Philippians 4:6** "Do not be anxious about anything, but in
  everything by prayer and supplication with thanksgiving let your requests be
  made known to God"; **Ephesians 6:18** "Praying at all times in the Spirit
  with every prayer and petition …"; **Colossians 4:2** "Devote yourselves to
  prayer, being watchful in it with thanksgiving"; **James 5:15** "And the
  prayer of faith will save the one who is sick …"; **Romans 12:12**
  "Rejoicing in hope, enduring in tribulation, persevering in prayer";
  **Proverbs 15:29** "The LORD is distant from the wicked, but He hears the
  prayer of the righteous"; **Isaiah 1:15** "When you spread out your hands in
  prayer, I will hide my eyes from you …".
- **Acceptance is met in part, and this is the limit.** Only one of the four
  named passages (`Philippians 4:6`) can be reached. Matthew 6:5-13, Luke
  11:1-4 and 1 Thessalonians 5:17 are not in the candidate pool at all: the
  fold is `pray → prayer` and those sixteen verses print the verb only.
  Measured in `cached_translations`:
  `position('prayer' in lower(translation)) = 0` for all thirteen verses of
  Matthew 6:5-13 and Luke 11:1-4 and for 1 Thessalonians 5:17 ("Pray without
  ceasing."); only Philippians 4:6 carries the noun (`prayer` at character 56).
  Reaching them means unfreezing the fold — a term-selection change this stage
  was told not to make — so they are left, recorded, not forced.

**`What does the Bible say about money?`**

- before: `Acts 22:28; Genesis 42:28; Ezekiel 18:13; Genesis 17:13; Hebrews 13:5; 1 Timothy 6:10; Jeremiah 32:25; 2 Kings 12:16`
- after: `Hebrews 13:5; Ezekiel 18:13; Deuteronomy 23:19; Exodus 22:25; 1 Timothy 6:10; 2 Timothy 3:2; Ecclesiastes 7:12; Luke 16:14`
- both required verses stay, and both improve: **Hebrews 13:5** "Keep your
  manner of life free from the love of money, being content with what you have;
  for He Himself has said, 'I will never leave you nor will I ever forsake
  you'" moves first; **1 Timothy 6:10** "For the love of money is a root of all
  kinds of evils …" stays. Gained, read: **Exodus 22:25** "If you lend money to
  my people, to the poor among you, you shall not act as a creditor toward
  them; you shall not charge them interest"; **Deuteronomy 23:19** "You shall
  not charge your brother interest—interest on money …"; **Ecclesiastes 7:12**
  "wisdom provides protection just as money provides protection …";
  **2 Timothy 3:2** "people will be lovers of themselves, lovers of money …";
  **Luke 16:14** "the Pharisees, who were lovers of money …".
- every incidental-coinage verse falls: **Acts 22:28** ("a large sum for
  citizenship"), **Genesis 42:28** ("My money has been returned … in my sack",
  now 99 where it was 113), **Genesis 17:13** ("bought with money"),
  **Jeremiah 32:25** ("buy the field for money"), **2 Kings 12:16** (money
  brought for guilt offerings).

**`Can I lose my salvation?`**

- before: `Luke 19:9; 2 Corinthians 7:10; Mark 16:8; Revelation 7:10; 1 Samuel 11:13; Titus 2:11; 1 Chronicles 16:35; Psalms 3:2`
- after: `Revelation 7:10; 1 Chronicles 16:23; 1 Peter 1:5; Psalms 96:2; 2 Peter 3:15; 2 Corinthians 6:2; Acts 4:12; Isaiah 52:7`
- gained, read: **1 Peter 1:5** "who are being guarded by the power of God
  through faith for a salvation ready to be revealed in the last time" — the
  perseverance passage the question asks for, and 125 on the framed score
  against 103 before, which is the `KEEPING_PROMISE` term; **Isaiah 52:7**
  "How beautiful … are the feet of the herald … who declares salvation";
  **Acts 4:12**; **2 Corinthians 6:2**; **2 Peter 3:15**; **Psalms 96:2**;
  **1 Chronicles 16:23** "Sing to the LORD, all the earth; proclaim His
  salvation from day to day."
- The other named acceptance passages cannot be reached for the same reason the
  prayer passages could not: they do not print the anchor. Measured
  `position('salvation' in …) = 0` for **John 10:28**, **John 10:29**,
  **Philippians 1:6**, **Romans 8:38**, **Romans 8:39** and **2 Timothy 1:12**
  — "no one will snatch them out of my hand" and "He who began a good work in
  you will complete it" are perseverance assurances that never use the noun.
  **2 Peter 3:15** ("count the patience of our Lord as salvation") is the one
  other noun-bearing perseverance text and it is now in the packet.

### 4. The ten guards are byte-identical

Each question in its own process, `AIV`, `15e772f` worktree against this tree,
comparing `reference`, `note`, `text`, cross-reference count and lexicon count:

| question | result |
| --- | --- |
| `Why does God allow suffering in the world?` | same, 8 verses |
| `I feel anxious all the time` | same, 8 |
| `Tell me about Jesus` | same, 8 |
| `find rest` | same, 7 |
| `the Holy Spirit` | same, 8 |
| `burnt offering` | same, 8 |
| `dianoia` | same, no passage |
| `reshit` | same, no passage |
| `hesed` | same, 2 |
| `What does John 1:14 say about the Word becoming flesh?` | same, 1 |

10/10 identical on every compared field. `dianoia` is still NULL and `reshit`
still gets no passage — the frame term never runs on a subject lookup.

### 5. Live turns

`POST /api/chat` through `scripts/tmp/chat-probe.mjs`.

| mode | question | ms | verification | refs | quotes |
| --- | --- | ---: | --- | ---: | ---: |
| study | How should I pray? | 5,602 | verified | 8 | 6 |
| study | What does the Bible say about money? | 7,052 | verified | 8 | 9 |
| study | Can I lose my salvation? | 7,033 | verified | 6 | 5 |
| prepare | How should I pray? | 6,993 | verified | 9 | 0 |
| prepare | What does the Bible say about money? | 7,553 | verified | 8 | 11 |
| prepare | Can I lose my salvation? | 7,785 | verified | 10 | 8 |

No `unverified` entry in any turn. The study salvation turn was run five times
because the model quoted its own labels and questions — `"eternal security."`,
`"once saved, always saved"`, `"is that name enough?"` and `"am I held by that
name, or by something else?"` — and the verifier correctly called each one an
unmatched quotation, so three of five turns came back `partial` on a packet
whose every reference was `retrieved`. That was a prompt defect (Stage 1's
quotation rule said "never put your own paraphrase … in quotation marks" but did
not name a slogan or the model's own question), not a retrieval one. The rule is
now explicit and the two turns after it are `verified` with `unverified: []`;
the hardening, the before/after and the counts are in
`docs/audits/2026-12-02-packet-voice.md` §9.

### 6. Suite, lint, SEO

- `npx tsc --noEmit` — clean.
- `npx vitest run` — **4,339 tests in 278 files**, 0 failures. That is the
  `15e772f` baseline of 4,326 plus Stage 1's 4 prompt tests, plus the eight new
  ranking tests in `tests/services/study-topic-passage.test.ts` (the file now
  runs 20) and Stage 1's one further prompt test for the quotation rule in §9 of
  the voice audit. The ranking tests: the question shapes, the speech act read
  from the verse, a teaching verse beating a report only when framed, the
  keeping promise, the theme fill, the narrative how-question that stays
  unframed, and the incidental-price penalty.
- `npm run lint` — **61 errors / 257 warnings**, unchanged, none in
  `study-context.ts` or the two tests.
- `npx vitest run tests/seo/` — **122 tests in 12 files**, 0 failures.

### 7. Limits, recorded

- `1 Chronicles 16:23`, `Psalms 96:2` and `1 Chronicles 16:35` are calls to
  worship that carry the noun; an imperative that names salvation is now
  preferred to a report that narrates it, which is the intended direction, but
  a doxology is still evidence of usage rather than teaching about
  perseverance.
- The incidental-mention penalty is heuristic: a verse that mentions money
  inside a transaction *and* teaches about it (Isaiah 55:1, "come, buy wine and
  milk without money") would also take the `−14`. No such verse reaches the
  eight on the measured question, and the term is applied only on the framed
  path.
- The remaining prayer and salvation gaps are term-selection gaps, not ranking
  ones. Unfreezing `pray → prayer`, or adding a second anchor for the assurance
  vocabulary, would reopen exactly the regression surface `f4f534c` closed; it
  is left as a decision for the owner.

## Addendum, 2026-12-02 (second): the prayer verb arm measured and refused

Measured on a dev server and the live project `quxkresmbyfgfzaemadj`, baseline
`c1c51fc`. `lib/services/study-context.ts` only; the change was reverted, so the
tree still answers with the noun fold described above.

### 1. What was tried

`topicQueryPlan` gained an optional `arms` field: for a question whose shape is
petitionary (`how|what … pray`, `teach me … pray`, `should I pray`) and whose
subject word folds to `prayer`, the verb `pray` joins the folded noun as a peer
arm. `loadTopicPassage` reads both arms (`pray`, `prayer`), admits a verse when
*either* arm matches it, gives a second matching arm no extra weight, and lets
`topicScore` and the speech-act frames rank the pooled candidates. The phrase and
fallback paths are untouched, so a question that is not petitionary reads
exactly as before. It is one extra 1,000-row candidate read, not a replacement.

### 2. The measured packets

One packet per process (`scripts/tmp/stage2/one-packet.ts`), `AIV`, `study`.

**`How should I pray?` — before (c1c51fc)**

`1 Timothy 2:1; Ephesians 6:18; Philippians 4:6; Isaiah 1:15; James 5:15; Colossians 4:2; Romans 12:12; Proverbs 15:29`

> Philippians 4:6 Do not be anxious about anything, but in everything by prayer
> and supplication with thanksgiving let your requests be made known to God.

**`How should I pray?` — with the two arms**

`Matthew 26:39; 1 Corinthians 14:13; 1 Timothy 2:1; Luke 10:2; 2 Thessalonians 3:1; Acts 8:22; Colossians 4:3; Daniel 9:20`

> Matthew 26:39 And going a little farther, he fell on his face, praying and
> saying, "My Father, if it is possible, let this cup pass from me; nevertheless,
> not as I will, but as you will."
>
> 1 Corinthians 14:13 Therefore, the one who speaks in a tongue should pray that
> he may interpret.
>
> 2 Thessalonians 3:1 Finally, brothers, pray for us, that the word of the Lord
> may run and be glorified, just as it also is among you.

The `I pray you` idiom itself is not in this eight, but the pool it comes from
is the one measured in `f4f534c`: the packet is now intercession commands and a
narrative prayer scene. A variant that let a verse matched by both arms carry
weight 2 put the courtesy formula back in the top eight — Nehemiah 1:6, "Let
Your ear, I pray, be attentive" — and a variant without the equal-weight rule
also surfaced Numbers 20:17, "We pray, let us pass through your land".

### 3. Acceptance fails

- **Required passages: 0 of the set.** No Matthew 6:5-13, no Luke 11:1-4, no
  1 Thessalonians 5:17, and Philippians 4:6 — the one required verse the noun
  fold already reached — is *dropped*. The arm reaches the verb-only verses, but
  the score cannot separate them from the intercession commands: Matthew 6:5,
  6:6 and 6:7 score 125, exactly the score of "pray for us" and "pray for this
  people"; 1 Thessalonians 5:17 ("Pray without ceasing.") scores 122; Matthew
  6:9 ("Therefore, you should pray in this way") is read as `other` and scores
  111. Five of the eight slots go to verses present in neither the old packet
  nor the acceptance set.
- **The idiom is not excluded by the machinery.** Equal weight happens to keep
  the literal "I pray you" out on this question, but only because the tie-break
  and the theme reservation chose other verses; the two variants above show the
  formula returning as soon as the arm's own weighting changes.
- **The guards are byte-identical.** All ten guard packets (suffering, anxious,
  `Tell me about Jesus`, `find rest`, `the Holy Spirit`, `burnt offering`,
  `dianoia`, `reshit`, `hesed`, John 1:14) compare `reference`, `note`, `text`,
  cross-reference count and lexicon count equal to `c1c51fc`; so do `money`,
  `salvation`, `when I die` and `God loves me`, which do not carry the arm.

### 4. Cost

The arm adds exactly one candidate read (six topic reads → seven) and leaves the
five theme AND reads unchanged. Packet build for `How should I pray?`, one
question per process, three runs: **739 / 706 / 734 ms** before (median 734) and
**937 / 890 / 853 ms** with the arm (median 890), **+156 ms (+21 %)** on this
machine. Four of the five sentence-group questions are unchanged and cost
nothing extra; the fifth pays the one read. On the chat's 7–9 s turn that is a
small absolute rise, but it buys a worse packet.

### 5. Decision

**Reverted, not committed.** The acceptance test is not met and the packet is
strictly worse for the question the item was about (it loses Philippians 4:6
and Ephesians 6:18 without gaining a single required passage). The measured
cause is the score's flat tie at 125, not the arm: `topicScore` has no term that
distinguishes "how to pray" teaching ("in this way", "without ceasing", "at all
times", "whenever you pray") from an intercession command ("pray for us", "pray
for this people"). Adding such a manner/practice frame would be a new ranker
term tested on the same question, not the second-arm experiment this pass was
asked to run, so it is recorded rather than attempted.

### 6. The salvation arm, skipped

`Can I lose my salvation?` cannot use this machinery. Its subject word
(`salvation`) is already the noun, and the missing verses print neither the noun
nor any fold of the question's own words: John 10:28-29 says "no one will snatch
them out of my hand", Philippians 1:6 says "he who began a good work in you will
bring it to completion", Romans 8:38-39 says "nothing will be able to separate
us". Reaching them needs a promise-vocabulary arm (`guarded`, `keep`, `hold`,
`nothing shall separate`), a bespoke term list this machinery does not derive.
Skipped, as instructed.

Evidence scripts (untracked scratch, `scripts/tmp/`): `prayer-arm-experiment.ts`,
`packet-time.ts`, `probe-pray-rows.ts`, `stage2/one-packet.ts`. Packets are in
`/tmp/vbefore` and `/tmp/varm` on the measuring machine.


## Addendum, 2026-12-02 (third): the practice frame and two filtered arms

Baseline `03d1e0c` on `main`. The second addendum above refused the prayer verb
arm and skipped the salvation arm. Both are built here, and both are built as a
**filtered** second read plus a frame signal, because the refusal's diagnosis was
exactly that: the flat 125 tie in `topicScore` could not separate teaching on the
practice of prayer from a request for intercession, and no ranking term could
reach a verse the anchor read never returned.

Files: `lib/services/study-context.ts` (plan flags, two gates, two signals, two
arm reads), `lib/services/general-tools.ts` (`readStoredVerses` gained
`{ any: true }`, one OR statement for a curated vocabulary), and the tests. The
anchor, `TOPIC_LIGHT_WORDS`, `topicPhrase` and the fold table are untouched.

### 1. Mechanism

**The gate.** `isPracticeQuestion` matches five shapes — `how should|do|can|might|would|ought I|we|you pray`, `how to pray`, `teach me|us to|how to pray`,
`what should|do|can I|we pray`. `isAssuranceQuestion` matches
`can I|we|a believer|a christian lose`, `lose|ing|t my|your|their|our salvation`,
`falling away`, `once saved`, `eternal security`, `assurance of salvation`. A
question that matches neither takes `practice: false, promise: false`, issues no
extra read, passes `{}` as the intent bag, and its scores are the pre-change
arithmetic — the ten guard packets below depend on that.

For a practice question the plan searches the folded noun **alone** (`Teach me to
pray` otherwise ranks `teach` (five letters) above `prayer` (six), and the arm
would have no noun to stand beside). For an assurance question that names
salvation, the noun is the subject even when the two-term cap ranks it out
(`Can a believer lose their salvation` ranks `believer lose` first).

**The practice signal** is read from the row, in three tiers, and a first-person
petition or an intercession request takes nothing:

| tier | cues | points |
| --- | --- | ---: |
| model | `in this way`, `this manner`, `after this manner` | 34 |
| instruction | `whenever you pray`, `how to pray`, `teach us to pray`, `all kinds of prayers`, `do not be anxious about anything` | 28 |
| habit | a prayer word within 25 characters of `without ceasing`/`at all times`/`on all occasions`/`always`/`continually`/`perseveringly`/`night and day`/`fervently`, or the reverse within 40, or `every prayer` | 20 |
| — | `pray for|that us/me/…`, `ask … to pray`, `I|we pray`, `I beseech` | 0, excluded |

**The promise signal** is 30 for a row that states a divine keeping: `no one will
snatch`, `will certainly never perish`, `able to separate us`,
`nothing shall separate us`, `guarded|kept by the power of God`,
`sealed with the Spirit|for the day of redemption`, `able to guard`,
`able to keep you`, `able to save completely`, `saved to the uttermost`,
`began a good work`, `firm to the end`. The read behind it ORs fourteen terms in
one statement (`snatch`, `never perish`, `separate`, `guarded`, `kept`, `sealed`,
`able to guard`, `able to keep`, `able to save`, `saved to the uttermost`,
`began a good work`, `good work`, `firm to the end`, `eternal life`) and the
filter above is what keeps it from being a mentions sweep.

**One read, in the existing batch.** Each arm is a single `readStoredVerses`
call, and it is issued inside the promise batch the five theme AND reads already
run in — not after it. A serial version was measured first and rejected: on
`Can a believer lose their salvation` the anchor phase used the packet deadline
and the arm read returned nothing, so the packet silently lost the arm. Joining
the batch removes both the serialisation and the starvation. A row the anchor
read already reached keeps its own weight, so an arm cannot double-count; a row
only the arm reached is weighted like an anchor row and scored against its own
admitting term (`pray`, not the absent `prayer`), because the early-anchor bonus
would otherwise penalise every arm row by a flat eight.

### 2. The practice score table

Measured with the shipped functions over the live corpus
(`scripts/tmp/stage3/prayer-table.ts`), question `How should I pray?`,
`framed = true, practice = true`.

| group | reference | frame | noun | verb | signal | before | after |
| --- | --- | --- | :-: | :-: | ---: | ---: | ---: |
| winner | Matthew 6:5 | paraenesis | n | y | 28 | absent | 153 |
| winner | Matthew 6:6 | paraenesis | n | y | 28 | absent | 153 |
| winner | Matthew 6:7 | paraenesis | n | y | 28 | absent | 153 |
| winner | Matthew 6:9 | other | n | y | 34 | absent | 145 |
| winner | Luke 11:2 | report | n | y | 28 | absent | 130 |
| winner | 1 Thessalonians 5:17 | paraenesis | n | y | 20 | absent | 142 |
| winner | Philippians 4:6 | paraenesis | y | n | 28 | 125 | 153 |
| winner | Ephesians 6:18 | paraenesis | y | y | 20 | 125 | 145 |
| loser | Matthew 26:39 | paraenesis | n | y | 0 | absent | excluded |
| loser | 1 Corinthians 14:13 | assertion | n | y | 0 | absent | excluded |
| loser | Luke 10:2 | paraenesis | n | y | 0 | absent | excluded |
| loser | 2 Thessalonians 3:1 | paraenesis | n | y | 0 | absent | excluded |
| loser | Acts 8:22 | paraenesis | n | y | 0 | absent | excluded |
| loser | Colossians 4:3 | paraenesis | n | y | 0 | absent | excluded |
| loser | Daniel 9:20 | paraenesis | n | y | 0 | absent | excluded |
| loser | Numbers 20:17 | paraenesis | n | y | 0 | absent | excluded |
| loser | Nehemiah 1:6 | petition | y | y | 0 | 89 | 89 |
| loser | 1 Kings 9:3 | report | y | n | 0 | 102 | 102 |

The two losers that stay in the pool are both noun mentions the anchor already
reached, and both sit below every winner. `Nehemiah 1:6` is the `I pray` idiom
("Let Your ear, I pray, be attentive") and scores 89 against the weakest
required verse at 130; `Numbers 20:17` ("We pray, let us pass through your
land") is excluded outright. The intercession commands score zero because the
negative class fires on them, not because the arm stopped reading them.

### 3. The practice packet

One packet per process, `AIV`, `study`.

**Before (`03d1e0c`)**

`1 Timothy 2:1; Ephesians 6:18; Philippians 4:6; Isaiah 1:15; James 5:15; Colossians 4:2; Romans 12:12; Proverbs 15:29`

**After**

`Matthew 6:5; Philippians 4:6; Ephesians 6:18; Matthew 6:6; Matthew 6:7; Matthew 6:9; 1 Thessalonians 5:17; Colossians 4:2`

> Matthew 6:5 And whenever you pray, do not be like the hypocrites, for they
> love to pray standing in the synagogues and on the street corners so that they
> may be seen by people. Truly I tell you, they have received their reward in
> full.
>
> Philippians 4:6 Do not be anxious about anything, but in everything by prayer
> and supplication with thanksgiving let your requests be made known to God.
>
> Ephesians 6:18 Praying at all times in the Spirit with every prayer and
> petition, and to this end keeping alert with all perseverance and petition for
> all the saints,
>
> Matthew 6:6 But you, whenever you pray, enter into your inner room and shut
> your door, and pray to your Father who is in secret; and your Father who sees
> in secret will reward you openly.
>
> Matthew 6:7 And when you pray, do not heap up empty phrases as the Gentiles
> do, for they think that they will be heard for their many words.
>
> Matthew 6:9 Therefore, you should pray in this way: Our Father, who is in the
> heavens, may your name be sanctified.
>
> 1 Thessalonians 5:17 Pray without ceasing.
>
> Colossians 4:2 Devote yourselves to prayer, being watchful in it with
> thanksgiving.

Acceptance: three of the four named passages (Matthew 6:5-9, 1 Thessalonians
5:17, Philippians 4:6), Philippians 4:6 kept, no `I pray you`, `we pray, let us`
or `I beseech` in the eight.

**The other four practice shapes return the same eight** (one packet per
process, committed tree): `How do I pray?` 1,173 ms, `How to pray?` 1,051 ms,
`Teach me to pray.` 1,267 ms, `What should I pray?` 1,220 ms, each
`Matthew 6:5; Philippians 4:6; Ephesians 6:18; Matthew 6:6; Matthew 6:7;
Matthew 6:9; 1 Thessalonians 5:17; Colossians 4:2`. `Teach me to pray.` is the
one the narrowed plan exists for: before the plan searched the folded noun
alone, its anchor was `teach` and the packet was
`Acts 2:42; Mark 11:17; Philippians 4:6; Ephesians 6:18; Colossians 4:2;
Romans 12:12; 1 Corinthians 7:5; 1 Kings 8:38` — one required passage and no
Matthew 6.

### 4. The assurance pool: what the anchor cannot reach

Read from `cached_translations` for the ten references the item names (`en`,
`theological`, `auto`):

| reference | prints `salvation` | prints a keeping cue | reachable |
| --- | :-: | :-: | --- |
| 1 Peter 1:5 | yes | yes | anchor + arm |
| 2 Peter 3:15 | yes | no | anchor only |
| Ephesians 1:13 | yes | yes | anchor + arm |
| John 10:28 | no | yes | arm |
| John 10:29 | no | yes | arm |
| Philippians 1:6 | no | yes | arm |
| Romans 8:38 | **no** | **no** | neither |
| Romans 8:39 | no | yes | arm |
| 2 Timothy 1:12 | no | yes | arm |
| Hebrews 7:25 | no | yes | arm |

Seven of the ten never print the noun, which is why the anchor ranking alone
cannot answer the question, and Romans 8:38 prints neither the noun nor a cue —
it is the one named verse neither read reaches.

### 5. The assurance score table

`scripts/tmp/stage3/salvation-dump.ts`, question `Can I lose my salvation?`,
`queries = ["salvation","lose"]`, `framed = true`. The arm admitted eight rows.

| reference | frame | arm | signal | before | after |
| --- | --- | :-: | ---: | ---: | ---: |
| 1 Peter 1:5 | assertion | n | 30 | 225 | 255 |
| Philippians 1:6 | assertion | y | 30 | 215 | 245 |
| Jude 1:24 | assertion | y | 30 | 215 | 245 |
| John 10:29 | assertion | y | 30 | 215 | 245 |
| 2 Timothy 1:12 | assertion | y | 30 | 215 | 245 |
| John 10:28 | assertion | y | 30 | 215 | 245 |
| Ephesians 4:30 | paraenesis | y | 30 | 214 | 244 |
| Ephesians 1:13 | other | n | 30 | 203 | 233 |
| Romans 8:39 | other | y | 30 | 203 | 233 |
| Hebrews 7:25 | other | y | 30 | 203 | 233 |
| Revelation 7:10 | assertion | n | 0 | 228 | 228 |
| 1 Chronicles 16:23 | paraenesis | n | 0 | 227 | 227 |
| Psalms 96:2 | paraenesis | n | 0 | 227 | 227 |
| 2 Peter 3:15 | paraenesis | n | 0 | 225 | 225 |
| Acts 4:12 | assertion | n | 0 | 223 | 223 |

184 candidates in the pool; the eight that survive selection are the top of this
table. `Ephesians 1:13` reaches the pool through the anchor ("the gospel of your
salvation"), so it is not an arm row, and it loses the tie at 233 to
`Romans 8:39` and `Hebrews 7:25`; `John 10:29` is admitted at 245 and dropped by
the theme/book reservation in favour of `John 10:28`, which is the intended
behaviour of `diversifyTopicHits` and not a scoring loss.

### 6. The assurance packet

**Before (`03d1e0c`)**

`Revelation 7:10; 1 Chronicles 16:23; 1 Peter 1:5; Psalms 96:2; 2 Peter 3:15; 2 Corinthians 6:2; Acts 4:12; Isaiah 52:7`

**After**

`1 Peter 1:5; 2 Timothy 1:12; John 10:28; Jude 1:24; Philippians 1:6; Ephesians 4:30; Hebrews 7:25; Romans 8:39`

> 1 Peter 1:5 who are being guarded by the power of God through faith for a
> salvation ready to be revealed in the last time
>
> 2 Timothy 1:12 For this reason I also suffer these things, but I am not
> ashamed, for I know whom I have believed, and I am convinced that He is able
> to guard my deposit until that day.
>
> John 10:28 And I give them eternal life, and they will certainly never perish
> forever, and no one will snatch them out of my hand.
>
> Jude 1:24 Now to the one who is able to keep you from stumbling and to present
> you blameless before the presence of his glory with great joy,
>
> Philippians 1:6 Being confident of this very thing, that He who began a good
> work in you will complete it until the day of Jesus Christ.
>
> Ephesians 4:30 And do not grieve the Holy Spirit of God, by whom you were
> sealed for the day of redemption.
>
> Hebrews 7:25 Therefore he is also able to save completely those who draw near
> to God through him, since he always lives to intercede for them.
>
> Romans 8:39 neither height nor depth, nor any other created thing, will be
> able to separate us from the love of God that is in Christ Jesus our Lord.

Acceptance: six of the ten named verses (John 10:28, Philippians 1:6,
2 Timothy 1:12, Hebrews 7:25, Romans 8:39 and 1 Peter 1:5), 1 Peter 1:5 kept,
and 2 Peter 3:15 dropped — it prints the noun but no promise, so it is not an
answer to the question.

### 7. Guards

One packet per process on each tree, ten questions, two passes because the
shared project was under load. Six of the ten are byte-identical in the first
pass and every `reference` list is identical across the two passes. The four
packets that differed did not differ in retrieval:

- `Why does God allow suffering…`: the same eight references, `crossReferences`
  6 vs 0 — one side's cross-reference read failed.
- `the Holy Spirit`: the same eight references; one side's run returned
  `reference: null` (the "AIV text is not available" path) and the other's JSON
  was empty, and each tree produced the full packet on the pass where its read
  succeeded.
- `find rest`: the same eight references in both passes; first-pass diff was a
  count field.
- `burnt offering`: two different pools, and the **baseline** produced both in
  back-to-back runs (`1 Chronicles 16:40; Judges 13:23; …` then
  `Genesis 22:2; Genesis 22:3; …`), so the candidate slice's order — not the
  ranking — moved.
- `hesed`: the same two references (1 Chronicles 3:20; 1 Kings 4:10) in both
  passes; the diff was `lexicon` 1 vs 32 and one empty JSON.

`Tell me about Jesus`, `dianoia`, `reshit` and John 1:14 are byte-identical.
The reading is that the gate holds: no non-practice, non-assurance question
issues an extra read or gains a signal term, and the residual differences are
the project's own row-order and read-failure noise, demonstrated on the baseline
tree itself.

### 8. Cost

The arm adds exactly one candidate read to the batch the theme reads already
occupy, so it adds no serialised time. Paired one-question-per-process runs,
`AIV`, `study`:

| question | baseline ms | with the arm ms |
| --- | --- | --- |
| `How should I pray?` | 1,081 / 1,206 / 930 | 1,210 / 1,109 / 1,122 |
| `Can I lose my salvation?` | 1,447 / 1,320 | 2,254 / 2,146 |

The practice arm is the single-word read `pray` (median +41 ms, inside the
+150 ms budget). The promise arm is a fourteen-pattern OR over the 31,289-row
table, the slowest single read in the batch, and costs **+0.8 s** on the
assurance question only. Measured alone on the same machine, one read costs
1.5–1.8 s (`pray`, 322 rows) and 2.2–2.5 s (the OR, 361 rows) against 1.0–1.7 s
for a plain anchor read.

### 9. Gates

- `npx tsc --noEmit` clean.
- `npx vitest run`: **4,352 passed in 279 files** (baseline 4,340 in 278). New:
  eight tests in `tests/services/study-topic-passage.test.ts` (the two gates,
  the narrowed plan, the admitted/excluded rows for each arm, the framing
  arithmetic, and both "does not take the arm" cases) and four in the new
  `tests/services/stored-verse-read.test.ts` (AND default, one OR statement, the
  in-memory re-check, and a single term keeping the AND path).
- `npm run lint`: 61 errors, unchanged; no finding in either changed file. The
  warning total moves only with the gitignored `scripts/tmp/` scratch files,
  which the baseline worktree does not carry.
- `npx vitest run tests/seo/`: 122 passed.
- Live `POST /api/chat`, one probe per mode per question
  (`scripts/tmp/chat-probe.mjs`), `study` and `prepare` both return the packets
  above with status 200. Verification, read from
  `study_messages.metadata.verification`: `study` prayer
  `verified` 8/8 quotations, `prepare` prayer `verified` 8/8, `study` salvation
  `verified` 7/7, `prepare` salvation **`partial`** — 10 quotations, 9 matched,
  one `unmatched`: the reply wrote Hebrews 7:25 as "is able to save completely
  those who draw near…", dropping the AIV's "also". The verifier annotated it
  and did not rewrite the reply, which is the intended behaviour.

### 10. Not improved, recorded

- **Romans 8:38** is in neither pool: it prints no form of `salvation` and no
  cue the arm reads. Reaching it needs its own vocabulary ("neither death nor
  life"), which is a third arm, not this one.
- **Ephesians 1:13** is reachable (anchor) and scores 233 — above every
  doxology, below the eight. No change is claimed for it.
- **The arm is best-effort like the theme reads.** If the shared batch exceeds
  the packet deadline, the arm returns nothing and the packet falls back to the
  anchor's ranking. One measured run of `Can a believer lose their salvation`
  during the load spike did exactly that; the questions in the acceptance set
  have not.
- **`Can I lose my salvation?` keeps `lose` as its second read.** The noun does
  not lead the list for that spelling, and narrowing it would change every score
  by a constant and remove a read the accepted packet was measured with, so it
  is left as it is.

## Addendum, 2026-12-02 (fourth): the per-chapter breadth cap

Baseline `ff778d8` on `main`. The third addendum's practice arm raised all of
Matthew 6:5-9 at once, and the selection then gave that one chapter five of the
eight slots. The packet was correct and narrow: `Matthew 6:5; Philippians 4:6;
Ephesians 6:18; Matthew 6:6; Matthew 6:7; Matthew 6:9; 1 Thessalonians 5:17;
Colossians 4:2`, five distinct books (Matthew, Philippians, Ephesians,
1 Thessalonians, Colossians). This pass caps a later slot at two verses from one
book+chapter.

### 1. What changed

`CHAPTER_CAP = 2` in `diversifyTopicHits`. A theme's **first** successful pick
is still its reservation and is exempt; every later turn of that theme, and
every best-first fill slot, skips a candidate whose book+chapter already holds
two verses. The cap is soft in both directions: the fill runs once with the cap
on and, if the packet is still short of `cap`, again with the cap off, so no
packet is ever shorter than the ranking allows; and the theme reservation is
never traded away. `loadTopicPassage` reads exactly what it read before — no
query, candidate read or deadline changed; only the eight chosen rows differ.

### 2. Before / after, one question per process

`How should I pray?` (`study`):

| | references | distinct books |
| --- | --- | ---: |
| before `ff778d8` | Matthew 6:5; Philippians 4:6; Ephesians 6:18; Matthew 6:6; Matthew 6:7; Matthew 6:9; 1 Thessalonians 5:17; Colossians 4:2 | 5 |
| after | Matthew 6:5; Philippians 4:6; Ephesians 6:18; Matthew 6:6; 1 Thessalonians 5:17; Colossians 4:2; Romans 12:12; 1 Corinthians 7:5 | **7** |

Acceptance, measured: two of the practice set survive (Philippians 4:6 and
1 Thessalonians 5:17), Philippians 4:6 is kept, no "I pray you" idiom is in the
passage, and there are 7 distinct books (≥ 4). The two Matthew 6 verses that
survive are **6:5 and 6:6**, not the hypothesised 6:5 and 6:9. The reason is
score, not the cap: 6:5, 6:6 and 6:7 all score 153 and the framed in-book
tie-break is canonical order, so the two highest-ranked verses are 6:5 and 6:6;
6:9 scores 145 and is the third. The cap therefore drops 6:7 and 6:9 as well as
the arm's other Matthew rows. The cost is the model prayer; the gain is Romans
12:12 and 1 Corinthians 7:5 beside the four books the packet already had.

`Can I lose my salvation?` (`study`) is **byte-identical** to `ff778d8` —
`1 Peter 1:5; 2 Timothy 1:12; John 10:28; Jude 1:24; Philippians 1:6;
Ephesians 4:30; Hebrews 7:25; Romans 8:39`, 8 distinct books, and the passage
text hash, cross-reference hash and lexicon hash all match. The acceptance
(keeps 1 Peter 1:5, at least one of the keeping set, ≥ 3 books) is met without
the cap firing because no chapter has two rows.

### 3. Guards

All ten guard packets compare `reference`, `note`, passage text hash,
cross-reference count and hash, and lexicon hash equal to `ff778d8`:
`Why does God allow suffering in the world?`, `I feel anxious all the time`,
`Tell me about Jesus`, `How can I find rest?`, `the Holy Spirit`,
`burnt offering`, `What does dianoia mean?`, `What does reshit mean?`,
`What does hesed mean?`, `What does John 1:14 say about the Word becoming
flesh?`. None of them ranks a third verse from one chapter into a slot, so the
cap never fires on the guard set.

### 4. Cost

No read was added. Packet build for `How should I pray?`, one question per
process, three runs: **1,370 / 1,255 / 1,226 ms** (median 1,255), inside the
pre-change 1.0-1.4 s band for a topic question on this machine. The selection
itself is in-memory.

### 5. Gates

- `npx tsc --noEmit` clean.
- `npx vitest run`: **4,354 passed in 279 files** (baseline 4,352 in 279). New:
  two in `tests/services/study-topic-passage.test.ts` — the cap keeps two
  Matthew 6 verses, Philippians 4:6 and 1 Thessalonians 5:17 across 7 books, and
  an all-one-chapter ranking still returns eight verses (the soft escape).
- `npm run lint`: 61 errors / 257 warnings, unchanged; no finding in either
  changed file.
- `npx vitest run tests/seo/`: 122 passed.
- Live `POST /api/chat` (`scripts/tmp/chat-probe.mjs`, one probe per changed
  mode): `study` `How should I pray?` status 200, 7,933 ms,
  `metadata.verification.status = verified` (7 quotations matched, 9 references
  retrieved, 0 unverified); `prepare` `Can I lose my salvation?` status 200,
  9,161 ms, `verified` (8 quotations matched, 9 references retrieved, 0
  unverified). Every retrieved verse is cited; the study reply quotes 6:5 and
  6:6 and names the rest.

### 6. Decision

**Accepted.** The acceptance set is met, the ten guards and the salvation packet
are unchanged, the reply is `verified`, and the packet regains cross-canon
witness (Romans, 1 Corinthians) it had lost to one chapter. The honest cost is
Matthew 6:9: the cap keeps the two highest-scoring Matthew verses, and the
model prayer is not among them. A future pass that wants the prayer block's
instruction **and** model must either rank 6:9 above 6:6/6:7 (a scoring change,
not a cap change) or add a second reserved slot for the block; neither is this
item.

## Addendum, 2026-12-03 (fifth): a topic answer displays the reader's edition

Commit `f088372`. The AIV corpus remains the retrieval index. What changed is
the text and the label after the ranking has chosen the eight references.

### 1. What changed

`loadTopicPassage` now takes the requested edition and the service. It still
runs the same AIV reads, scoring and `diversifyTopicHits`, so the reference
list, its order and its note are the ranking's. For a non-AIV request the eight
chosen references are re-read in the requested edition before the passage is
packed; for an AIV request there is no second read at all.

The re-read is one provider round. `BibleDataService.getVerses` answers ESV in
one `passage/text` request whose `q` carries the eight references separated by
semicolons; the ESV API returns one `passages` entry per reference in order. A
public-domain edition keeps the `getVerse` path, which is already one memoised
chapter document per chapter. The displayed text is normalised exactly as the
named-passage path does: whitespace collapsed and the ESV verse marker
(`[9]`) removed.

The packet gains three optional fields, written only when they describe
something the single `version` label cannot:

- `verseVersions: Array<{ reference, version, fallback }>` — the edition
  actually displayed for each verse in the packed passage, in order.
- `aivFallbackVerses: string[]` — the references whose displayed words are AIV
  because the chosen edition could not supply them.
- `mixedVersion: true` — present when some displayed verses are the chosen
  edition and some are AIV. When every re-read fails, `version` is `AIV` and no
  mix is claimed.

`passage.version` is the edition of the first verse actually displayed, or
`AIV` when nothing was. A documented stand-in keeps its marker: if the KJV path
answers `KJV*`, the label says `KJV*`, not `KJV`.

The fields reach the model through `renderPacketForModel`, are preserved by
`study-interpretation` when a stored packet is normalised, and appear in the UI
source line as `(ESV; AIV for Mark 9:50)`. `VOICE_RULES` now tells the model to
name a fallback verse AIV and never give it the chosen edition's label.

The re-read has an 8-second ceiling of its own (`TOPIC_VERSION_READ_MS`), the
same ceiling a named passage gives its single verse. The ranking has already
spent part of the packet budget by the time the eight references are known;
starving the second round on that budget's tail is what turned an ordinary ESV
question into a mixed packet on a loaded server.

### 2. The missing-verse policy, and why

A reference the chosen edition cannot supply keeps its AIV text and is marked,
per verse, in `aivFallbackVerses` / `verseVersions`. `mixedVersion` says the
passage is not one label.

The alternative was to drop the verse and backfill from the ranked list. That
was rejected because it changes the reference list the ten guards pin and the
pastoral balance `diversifyTopicHits` was built to protect. The reader is
better served by the verse the ranking chose, in the edition that can supply
it, with the one unavailable line named, than by a different set of verses.

The AIV text is never given another edition's label. That is the defect
`5e28edc` exposed, and the silent-swap test pins it: when the ESV provider
answers plain WEB, the packet shows the AIV words and says AIV, not ESV.

A failed batch fails every slot it covers, never a shifted one. The ESV batch
requires one `passages` entry per requested reference; a short or long answer
is refused as a whole. Each `canonical` entry is compared with its requested
reference, so a clamped verse (`John 19:999` -> `John 19:42`) becomes a null
slot while its neighbours still display.

### 3. Cost: the two strategies, measured

One question per process, eight references from `How should I pray?` and
`Tell me about Jesus`. Times are wall-clock for the reads only, not the whole
packet.

| Strategy | Requests | Cold | Warm | Behaviour under load |
|---|---:|---:|---:|---|
| Eight parallel `getVerse` calls (ESV) | 8 | 860 ms | 259 ms | 3,264-4,582 ms for the set; a 4 s ceiling fell back on 3-4 verses, an 8 s ceiling on none |
| One batched `getVerses` request (ESV) | 1 | 4,298 ms (prayer), 541 ms (Jesus) | 264 ms (prayer), 900 ms (Jesus) | 1 request; no burst to throttle |
| Public-domain `getVerse` (DRA etc.) | 1 per chapter | 64 ms | 1 ms | already memoised chapter document |

The eight-call strategy met the ~300 ms warm threshold in the quiet run, but
the ESV endpoint does not always answer eight concurrent requests quickly: the
same set took 3.3-4.6 s, and with the original 4 s ceiling three or four verses
fell back to AIV on every packet. Batching removes the burst and keeps the
edition, so it was chosen for ESV. The public-domain editions were already
paying one chapter request, so `getVerses` delegates to `getVerse` for them.

After batching, the whole ESV packet built in **2,392 ms** (`How should I
pray?`), **3,581 ms** (`Can I lose my salvation?`), **2,446 ms** (`Tell me about
Jesus`) and **2,194 ms** (`Why does God allow suffering in the world?`). The
pre-change topic packet was about 1.3 s on this machine, so the edition re-read
adds roughly 0.9-2.3 s cold and about 0.3-0.9 s warm. A DRA packet built in
**4,098 ms**, including its missing-verse fallback.

### 4. The ten guards at both versions

One process per question and version. `AIV` and `ESV` selected the same
references in the same order for every guard; the ESV column below repeats them
to show the re-read changed no member. No ESV guard needed a fallback in the
final run.

| # | Question | AIV references | ESV references | ESV fallbacks |
|---|---|---|---|---|
| 1 | `Why does God allow suffering in the world?` | James 5:10; Hebrews 2:9; Philippians 3:10; Job 2:13; 1 Peter 4:13; 2 Corinthians 1:5; 2 Peter 2:13; 2 Timothy 3:11 | same | none |
| 2 | `I feel anxious all the time` | 1 Corinthians 7:34; Jeremiah 38:19; 1 Samuel 10:2; Joshua 22:24; Isaiah 35:4; Matthew 6:31; Philippians 4:6; 2 Kings 4:13 | same | none |
| 3 | `Tell me about Jesus` | John 18:37; 2 Corinthians 1:19; Mark 10:21; 1 Thessalonians 4:14; 1 John 5:1; Acts 10:48; Matthew 16:24; Luke 7:22 | same | none |
| 4 | `How can I find rest?` | Matthew 11:29; Ruth 1:9; Job 3:17; Proverbs 21:16; Jeremiah 6:16; Psalms 55:6; Jeremiah 31:2 | same | none |
| 5 | `the Holy Spirit` | Luke 1:35; Acts 13:2; Luke 2:26; Matthew 1:20; John 14:26; Acts 9:17; 1 Corinthians 6:19; Mark 12:36 | same | none |
| 6 | `burnt offering` | 1 Chronicles 16:40; Judges 13:23; Exodus 32:6; 1 Samuel 13:9; Genesis 22:3; 1 Kings 18:38; 2 Chronicles 29:27; Judges 21:4 | same | none |
| 7 | `What does dianoia mean?` | no passage (lexical) | no passage | — |
| 8 | `What does reshit mean?` | no passage (lexical) | no passage | — |
| 9 | `What does hesed mean?` | no passage (lexical) | no passage | — |
| 10 | `What does John 1:14 say about the Word becoming flesh?` | John 1:14 | John 1:14 | none |

At both versions the three lexical questions take the same no-passage path;
the other seven keep their reference list exactly.

### 5. Byte identity

`AIV` is the default and must not move. Full `buildStudyPacket` JSON was hashed
with SHA-256 against a `a9ccf71` worktree, one process per question. **22 of 22
identical**: the ten guards plus `How should I pray?` and `Can I lose my
salvation?` at AIV (12), and `John 1:14`, `Genesis 1:1`, `Romans 8:1`, `John 1`
and `Psalm 23:1` at both ESV and AIV (10). The AIV branch issues no second
read and adds no field, so the default packet is byte-for-byte what it was.

The named-passage path is untouched; its ESV and AIV packets are identical to
`a9ccf71`. The only code that changed there is none: `buildStudyPacket` passes
`version` and `bible` to the topic loader, and the topic branch is not taken
when a passage or a named reference exists.

### 6. Displayed text and live turns

The ESV packet for `How should I pray?`, with every verse re-read, prints:

- `Matthew 6:9 Pray then like this: “Our Father in heaven, hallowed be your name.`
- `Colossians 4:2 Continue steadfastly in prayer, being watchful in it with thanksgiving.`
- `Romans 12:12 Rejoice in hope, be patient in tribulation, be constant in prayer.`

The AIV packet prints `Therefore, you should pray in this way: Our Father, who is
in the heavens, may your name be sanctified` (6:9) and `Rejoicing in hope,
enduring in tribulation, persevering in prayer` (12:12), so the change is the
edition's wording, not a paraphrase.

Live `POST /api/chat`, `study`, one turn per version, same question:

- **ESV**: 200, 8,440 ms. `metadata.verification.status = verified`, 7
  quotations matched, 8 references retrieved, 0 unverified. The reply quotes
  ESV: "In Matthew 6:9 he says, 'Pray then like this: Our Father in heaven,
  hallowed be your name.'" and "Colossians 4:2 says the same: 'Continue
  steadfastly in prayer, being watchful in it with thanksgiving.'"
- **AIV**: 200, 6,412 ms, `verified` (7 quotations, 8 references, 0
  unverified); the reply is the unchanged AIV wording, e.g. "Therefore, you
  should pray in this way: Our Father, who is in the heavens, may your name be
  sanctified" (Matthew 6:9, AIV).
- **DRA** (`have salt in yourselves`, 200, 12,715 ms): `passage.version` is
  `DRA`, `passage.aivFallbackVerses` is `['Mark 9:50']`, `mixedVersion` is true,
  and `verseVersions` marks Mark 9:50 as `AIV, fallback: true` while the other
  seven are `DRA`. The reply opens "The verse you are asking about is Mark 9:50,
  and in the AIV rendering it reads: ...", and the verifier still reports
  `verified` (5 quotations, 13 references, 0 unverified).

The verifier risk was real and is closed by construction: `packetEvidence`
builds its haystack from `packet.passage.text` and uses
`packet.passage.version` as the source. Since the displayed text is now the
edition, an ESV quotation matches the ESV haystack. The old behaviour would
have matched AIV words only, and a correct ESV quotation would have read
`unmatched`.

### 7. Gates

- `npx tsc --noEmit`: clean.
- `npx vitest run`: **4,414 passed in 289 files** (baseline 4,406 in 288). New:
  four in `tests/services/study-topic-passage.test.ts` (successful re-read,
  missing verse, silent swap, AIV no-op) and four in
  `tests/services/bible-data-service-batch.test.ts` (order and one request,
  clamped slot, count mismatch, provider error).
- `npm run lint`: 61 errors / 257 warnings, unchanged.
- `npx vitest run tests/seo/`: 130 passed in 14 files.

### 8. Limits, recorded

The ESV endpoint's latency is the remaining variable. A batch that exceeds 8 s
still falls back, verse by verse, and the packet says so; that is the intended
honesty, not a silent failure. Re-reading eight references adds one provider
round to a topic answer, measured above; a reader who chooses ESV pays it, an
AIV reader does not. The three lexical guards still return no passage, which is
their designed path, and `John 1` at AIV still has no passage reference; both
are unchanged by this work.

## Addendum, 2026-12-03 (sixth): the edition re-read is cached and overlapped

Commit after `cd68eb0`. The fifth addendum made a topic answer display the
reader's edition and measured the packet at 2,194–3,581 ms. The default edition
in chat is ESV, so that cost landed on the default question type. This pass
measured the round on its own, cached it, and moved the await so it overlaps the
rest of the packet. AIV packets did not move a byte.

### 1. Where the time goes

Three separate measurements, 2026-12-03, one process per case.

The provider round alone, eight references from each of the four measured
questions, three rounds in one process (`passage/text`, `include-verse-numbers`):

| Question | Round 0 | Rounds 1–2 | Response |
|---|---:|---:|---:|
| `How should I pray?` | 910 ms | 252, 255 ms | 3,468 B |
| `Can I lose my salvation?` | 252 ms | 252, 260 ms | 3,419 B |
| `Tell me about Jesus` | 254 ms | 248, 257 ms | 3,782 B |
| `Why does God allow suffering in the world?` | 262 ms | 268, 253 ms | 3,600 B |

The 910 ms is the process's first request (DNS, TLS and the provider's own
warm-up); every later round is **248–268 ms**. So the round has a ~250 ms floor
warm and a ~0.9 s first-request ceiling, and the 2.2–3.6 s packets of the fifth
addendum were mostly the rest of the packet, not this round.

The packet before this commit, `packet` mode (first build cold, second build
warm in the same process), with the ESV fetch time inside it:

| Question | Cold | ESV in cold | Warm | ESV in warm | ESV calls |
|---|---:|---:|---:|---:|---:|
| `How should I pray?` | 1,840 ms | 868 ms | 1,090 ms | 257 ms | 1 + 1 |
| `Can I lose my salvation?` | 2,955 ms | 873 ms | 2,095 ms | 256 ms | 1 + 1 |
| `Tell me about Jesus` | 2,266 ms | 864 ms | 1,491 ms | 250 ms | 1 + 1 |
| `Why does God allow suffering…` | 9,747 ms | 877 ms | 1,140 ms | 249 ms | 1 + 1 |

Every build paid the round, including the warm one, and one cold build paid
9.7 s — of which the ESV call was 877 ms, so that outlier was a stored-verse
read, not this round. The round is therefore **0.25 s of every warm ESV packet**
and **0.9 s of a cold one**, and the packet around it is **0.8–2.0 s**.

### 2. What was tried

**Chapter ranges.** One request can carry `Matthew 6; Philippians 4; …` instead
of eight verse references. Measured on the prayer set, three alternating rounds:

| Shape | Warm | Cold | Response |
|---|---:|---:|---:|
| Eight verse references | 253, 264 ms | 926 ms | 3,468 B |
| Seven chapter ranges | 251, 269 ms | 487 ms | **23,965 B** |

No latency gain warm (both are the same one request), **6.9× the bytes**, and
the answer then has to be sliced back to the eight verses. The cold 487 ms is
the second request of that process, so it is not a fair cold number either.
**Rejected.**

**Eight parallel `getVerse` calls.** Already rejected in the fifth addendum: the
endpoint throttles a burst and three or four verses fell back to AIV. Not
retried.

**A one-hour, process-wide verse cache.** Accepted. See §3.

**Deferring the await.** Accepted. `buildStudyPacket` started the lexicon and
cross-reference reads only after the passage was fully packed, so the provider
round ran alone. `loadTopicPassage` now returns the started promise and the
await happens after both reads. A/B on the same machine, `phases` mode, one
process per question, cold ESV:

| Question | Await before lexicon | Await after | Saving |
|---|---:|---:|---:|
| `How should I pray?` | 1,718 ms | 1,440 ms | 278 ms |
| `Can I lose my salvation?` | 2,921 ms | 2,558 ms | 363 ms |
| `Tell me about Jesus` | 1,951 ms | 1,635 ms | 316 ms |
| `Why does God allow suffering…` | 1,743 ms | 1,439 ms | 304 ms |

The read is 866–877 ms and the lexicon plus cross-references are ~400–500 ms,
so about 300 ms of the round is now overlapped; a second deferred run measured
1,468 / 2,536 / 1,705 / 1,557 ms, a 186–385 ms saving. The warm packet has no
read to overlap, so the deferral does nothing there.

**Warming the cache at session start.** Rejected. A hit is instantaneous, so
warming would only move the same round earlier, add a read to every session that
never asks a topic question, and cannot know the references before the ranking
does.

### 3. The cache, exactly

`lib/services/edition-verse-cache.ts`, process-wide, keyed
`(version, reference)`; `BibleDataService.getVerses` asks for the whole set,
reads only the misses, and merges the answers back into their requested order.

- **Public-domain editions are immutable.** They are read from one fixed helloao
  chapter document, so an entry has **no TTL** and leaves only by capacity
  eviction.
- **ESV and every licensed or generated edition get a one-hour TTL**
  (`EDITION_CACHE_TTL_MS`), the same hour `BibleDataService` already gives a
  provider verse. The reason is not staleness of the reference but revision of
  the text: Crossway may re-edit and asks caches to be cleared periodically. AIV,
  NLT, NIV, NRSVue, VUL and the rest take the same hour because their text is
  generated or licensed rather than a public-domain artefact.
- **The ESV licence bounds the size.** Capacity is 240 verses and at most six
  verses per book; the licence allows 500 verses or half of any book, and six is
  half of the shortest book (2 John, 13 verses). The per-book ceiling means a
  packet that takes more than six verses from one book warms only six; the four
  measured packets span seven or eight books, so this has not bitten, and the
  remaining verses still read.
- **What is never stored.** A failed read, an empty verse, and any answer whose
  own `version` does not name the requested edition. A `WEB` answer to an ESV
  request is refused, so no entry can ever be AIV or WEB text filed under ESV.
  On every hit the caller re-checks `isRequestedEdition` again; the test
  `tests/services/edition-verse-cache.test.ts` pins both the refusal to store
  and the refusal to serve a cross-edition entry, which is the fatal-defect case
  named in the brief.
- **Sharing is legitimate.** The cache holds public verse text and no reader
  data, so one reader's read serves another. It is per process, so a serverless
  cold start re-reads; that is the residual recorded in `docs/OPEN_TASKS.md`.

### 4. After

Same `packet` mode, one process per question, ESV:

| Question | Cold | ESV in cold | Warm | ESV calls | AIV warm, same process |
|---|---:|---:|---:|---:|---:|
| `How should I pray?` | 1,589 ms | 883 ms | **781 ms** | 1 + 0 | 834 ms |
| `Can I lose my salvation?` | 2,552 ms | 868 ms | **2,026 ms** | 1 + 0 | 2,023 ms |
| `Tell me about Jesus` | 2,705 ms | 1,867 ms | **1,289 ms** | 1 + 0 | 1,307 ms |
| `Why does God allow suffering…` | 1,605 ms | 867 ms | **992 ms** | 1 + 0 | 1,215 ms |

The second build issues **zero** ESV calls. Warm ESV is now within noise of warm
AIV for every question, which is the honest claim: the edition no longer costs a
provider round on a repeat.

Three of the four warm builds are under 1.8 s. `Can I lose my salvation?` is
**2,026 ms**, and its AIV packet alone is **2,023 ms** in the same process (it
takes the promise arm, an extra filtered read), so ~2.0 s is that packet's floor
and not a read this change can remove. It is 186 ms above 1.8 s for the same
reason warm AIV is: the whole packet, not the edition. Lowering it means
attacking the assurance arm, not this cache.

The table is one quiet-machine sample. The same code re-measured while another
project's `tsc --noEmit` and `mediaanalysisd` were loading the host built the
four packets in **5.8–11.8 s cold and 4.3–9.8 s warm**, with the same hashes and
the same zero warm calls. Only the call counts and hashes are load-independent;
the millisecond figures are comparable within a run, which is why each A/B and
each before/after pair above was taken back to back.

### 5. Invariants, hashed

Full `buildStudyPacket` JSON, SHA-256 prefix, one question per process, against
a `cd68eb0` worktree.

**AIV, 12 of 12 identical**: the ten guards plus `How should I pray?` and
`Can I lose my salvation?`.

| Question | Hash |
| --- | --- |
| `Why does God allow suffering in the world?` | `c7e1094658dcf65e` |
| `I feel anxious all the time` | `0c5b9c342ce2186a` |
| `Tell me about Jesus` | `96188b2fdae24332` |
| `How can I find rest?` | `9eea8499e30f70b2` |
| `the Holy Spirit` | `820df8d16d40a793` |
| `burnt offering` | `a2da1a346073e494` |
| `What does dianoia mean?` | `0ceb0a15a07bcb6d` |
| `What does reshit mean?` | `016454e3b15402eb` |
| `What does hesed mean?` | `c09fb9110ae8afba` |
| `What does John 1:14 say about the Word becoming flesh?` | `2f0d734653a267f3` |
| `How should I pray?` | `01e55f10946721ba` |
| `Can I lose my salvation?` | `349b44e92b268bd4` |

**ESV, 4 of 4 identical**, cold and warm, and identical to the `cd68eb0` hash:

| Question | Hash |
| --- | --- |
| `How should I pray?` | `47bbbaeea4b10932` |
| `Can I lose my salvation?` | `db8fdbbfcea02dd7` |
| `Tell me about Jesus` | `264414715f5c0e27` |
| `Why does God allow suffering…` | `ca0138bbc64eb9bf` |

A full-packet hash covers the references, the note, the displayed text, the
lexicon and the cross-references, so identical hashes are stronger than a
reference comparison: the ESV packets keep the same eight references and the
same displayed edition per verse, and the AIV packets are byte-for-byte what
they were. The cache cannot alter either, because it is only consulted by the
second read, which AIV does not make.

### 6. A repeat is a hit

`packet` mode's second build, same process, all four questions: `warmCalls = 0`,
`warmEsvMs = 0`, and `hashWarm == hashCold`. The packet is byte-identical on the
hit, so the cache returns the same text rather than an equivalent one.

### 7. Live turns

`POST /api/chat`, `study`, one turn per version.

- **ESV**, `How should I pray?` (200, 15,782 ms — the dev server's first
  compile): `passage.version` is `ESV`, `mixedVersion` is absent,
  `aivFallbackVerses` is absent, all eight `verseVersions` entries are
  `ESV, fallback: false`. `metadata.verification` is `verified`, 8 references
  retrieved and 7 quotations matched, 0 unverified. The reply quotes the ESV:
  "Jesus gives the shape first: “Pray then like this: ‘Our Father in heaven,
  hallowed be your name’” (Matthew 6:9, ESV)".
- **DRA**, `have salt in yourselves` (200, 12,250 ms — the missing-verse case,
  because the DRA chapter document ends Mark 9 at verse 49): `passage.version`
  is `DRA`, `aivFallbackVerses` is `['Mark 9:50']`, `mixedVersion` is true, and
  `verseVersions` marks Mark 9:50 `AIV, fallback: true` while the other seven
  are `DRA`. The reply opens "The verse you are asking about is Mark 9:50, and
  in the AIV rendering it reads: ...", so the fallback text is named AIV, not
  DRA. `metadata.verification` is `verified`.

### 8. Gates

- `npx tsc --noEmit`: clean.
- `npx vitest run`: **4,431 passed in 292 files** (baseline 4,425 in 291). New:
  six in `tests/services/edition-verse-cache.test.ts` (repeat hit with no read,
  partial miss read in order, the one-hour expiry, refusal to store a
  cross-edition answer, the stand-in marker, the per-book ceiling).
  `tests/services/bible-data-service-batch.test.ts` keeps its four cases but
  each now clears the cache, because the process-wide cache otherwise served the
  first case's answer to the failure cases.
- `npm run lint`: 61 errors / 257 warnings, unchanged.
- `npx vitest run tests/seo/`: 138 passed in 16 files, unchanged.

### 9. Limits, recorded

The cache is per process; a serverless instance and any reference set it has not
seen pay the round again (0.9 s cold, 0.25 s warm), and the one-hour TTL means a
question repeated after an hour re-reads. The per-book cap of six means a packet
that takes more than six verses from one book does not fully warm. Neither is a
correctness limit: a miss goes to the provider and the missing-verse policy is
unchanged, and the edition check on every hit is what keeps a stale or
cross-edition entry from ever being displayed.

## Addendum, 2026-12-03 (seventh): a durable edition cache is measured and refused

Commit after `78824da`, closing the `docs/OPEN_TASKS.md` row the sixth addendum
left. That addendum wrote the per-process cache and recorded the residual: a
serverless instance re-reads, and a reference set the instance has not seen pays
the provider round. This pass measured what a durable `(version, reference)`
tier would have to beat. **Nothing was built: no table, no schema change, no
application change.** Only this file, the backlog row and `AGENTS.md` changed.

The question was whether a shared store beats its own cost. It does not, on
four measurements: the round it replaces is 276–295 ms warm and 967–1,188 ms
cold; a PostgREST read is 32 ms; a provider round is skipped only when *every*
reference in the packet is already held; and that full-packet event happened for
**2 of 73** stored packets beyond the process cache. The accounting is
negative in the realistic window, and the only text a durable tier would
usefully hold is licensed.

### 1. What the round costs, re-measured

`scripts/tmp/durable-provider-cost.ts`, one process, the eight references of
`How should I pray?`, every answer ESV, four processes:

| Read | ms |
| --- | ---: |
| First ESV request in the process (cold) | 967 / 995 / 996, and 1,188 on a fourth |
| Later requests, cache cleared (warm) | 276–295 |
| Same set from the in-process cache | 0 |

The cold first request carries DNS and TLS to the provider; every later round is
~285 ms, matching the sixth addendum's 248–268 ms.

The whole packet, one question per fresh process, `How should I pray?`:

| Edition | Runs | ms |
| --- | --- | ---: |
| ESV | 3 | 1,737 / 1,747 / 1,780 |
| AIV (no edition read) | 3 | 981 / 997 / 1,016 |

So a cold instance's edition round is **740–780 ms** of a 1.7–1.8 s ESV packet;
the same packet at AIV, with no edition read, is 1.0 s. On a warm instance the
round is mostly overlapped with the lexicon and cross-reference reads: the same
process alternating a cache hit and a cleared cache measured **834 vs 942 ms**
(prayer, delta 108) and **1,905 vs 1,941 ms** (`Can I lose my salvation?`, delta
36). A hit is worth **36–108 ms** warm and ~**730 ms** on a cold instance's
first topic turn.

### 2. What a durable read and write cost

`scripts/tmp/durable-latency.mjs` and `durable-pk-latency.mjs`, PostgREST from
this machine to the project, three or four 15-run samples after a warm-up of
each. Production answers `x-vercel-id: syd1::syd1` and the project is Oceania
(Sydney), so this is the app region:

| Request | Median across samples | Range of sample medians |
| --- | ---: | ---: |
| Eight references by key (reference filter, four samples) | 32 ms | 28–39 |
| Eight rows by primary key (three samples) | 34 ms | 31–35 |
| One row | 24 ms | 23–26 |
| A write round trip that matches no row | 26 ms | 25–28 |

A new table keyed `(version, reference)` would answer through a primary-key
lookup, which measured no faster than the reference filter because PostgREST and
the network dominate; the accounting below uses **32 ms**, the lower of the two
eight-row shapes. The outliers (106–181 ms) are network noise; the median is the
number.

### 3. How often the durable tier would complete a packet

A provider round is saved only when **every** reference is already held, so
per-reference overlap is the wrong unit. Both were measured over every distinct
question the Ask surface has stored, rebuilt in first-ask order
(`scripts/tmp/durable-real-overlap.ts`, `durable-marginal-overlap.ts`,
`durable-packet-overlap.ts`).

The corpus, read from the live project on 2026-12-03: **431**
`study_conversations`, **455** user turns and 455 assistant turns, **102**
distinct normalised questions, 12 active days. Six `user_id`s; **one holds 398
of the 431 conversations** and the busiest day carried 240. The other five
accounts hold **33 conversations in seven weeks**. The corpus is overwhelmingly
the operator's audit batteries, so any hit rate measured on it is an upper bound
on reader traffic, not an estimate of it.

| Measure | Value |
| --- | ---: |
| Questions with a passage / lexical | 73 / 29 |
| References | 479 |
| Distinct references | 320 |
| Per-reference repeats with an infinite TTL | 159 (33.2%) |
| Per-reference within 10 min (per-process window) | 42 (8.8%) |
| Per-reference within 1 h (durable TTL) | 66 (13.8%) |
| Per-reference durable-only (1 h, outside 10 min) | 24 (5.0%) over 4 questions |
| **Packets fully covered within 1 h** | **7 of 73 (9.6%)** |
| Packets already covered by the process cache at 10 min | 5 |
| **Packets the durable tier alone would complete** | **2 of 73 (2.7%)** |

The last row by process-window assumption: 3 of 73 (4.1%) at 5 minutes, 2
(2.7%) at 10, 1 (1.4%) at 15 and at 30. The 33.2% per-reference figure is 3.5×
the 9.6% full-packet rate and must not be quoted as a hit rate.

### 4. The accounting

A durable read is paid on every local miss; a provider round is skipped only on a
full-packet hit. At 10 minutes (5 process-covered, 68 local misses, 2 hits):

| Scenario | Saved | Read cost | Net |
| --- | ---: | ---: | ---: |
| Both hits are a cold instance's first turn (730 ms each) | 1,460 ms | 68 × 32 = 2,176 ms | **−716 ms** |
| Both hits warm (36–108 ms each) | 144 ms | 2,176 ms | **−2,032 ms** |
| 5-minute window, three hits, all cold | 2,190 ms | 69 × 32 = 2,208 ms | **−18 ms** |

The best row is **−18 ms across 73 questions** (−0.2 ms per question) before the
write, and at the 10-minute window the expected saving is 0.027 × 730 ≈ 20 ms per
packet against a 32 ms read and a 26 ms write. A write is 26 ms, so 68 misses
add **1,768 ms of function time** that is off the reader path only if it is
unawaited; an unawaited write in a serverless invocation may be lost, which is
the failure mode that would leave the store empty while every read still paid.
Break-even needs a full-packet durable-only hit on **4.4%** of local misses when
the round is cold (32/730) and **44%** when it is warm (32/72). The measured
cold rate is 2.9% of local misses at 10 minutes and 4.3% at 5, at the edge and
inside the noise; the warm rate is an order of magnitude away.

The read cost is also paid on the cold path it is meant to help: a durable miss
puts 32 ms in front of the provider round, so a cold packet is 32 ms slower
until the store is warm enough to hit.

### 5. The licence complication

`loadTopicPassage` makes no second read when the reader asks for AIV, and
`displaySearchHits` returns the stored AIV text at AIV, so the cache is only
consulted for a non-AIV edition. The public-domain editions are read from the
memoised helloao chapter document (5 minutes, 200 entries,
`lib/services/public-domain-english.ts`), so the round a durable tier would
replace is overwhelmingly the licensed text: ESV (Crossway) and, when
configured, NIV and NLT (API.Bible).

- **ESV.** The repository encodes the 500-verse / half-a-book limit as 240
  verses and six per book *per process*. A durable table would have to make that
  a global cap, add a TTL sweep and a purge, and justify the aggregate
  retention; otherwise the product can hold more than the licence allows. None
  of that is written down today.
- **NIV and NLT.** The repository documents no API.Bible retention allowance. A
  per-process hour is one thing; a product-wide table of NIV/NLT text is a
  retention decision with no documented basis here.
- A public-domain-only durable store is the one compliant shape, and it buys
  nothing the five-minute chapter memo has not already bought.

The brief's condition — a shared cache must not be able to hold more licensed
text than the licence permits for one product — is exactly the policy this pass
could not implement, and a break-even best case does not pay for it.

### 6. Decision

Refused. The per-process cache stays the first and only tier. The win is
negative at the measured 10-minute window, is at best break-even (−18 ms across
73 questions) in the 5-minute scenario, and the only text a durable tier would
usefully hold is the licensed text. `docs/OPEN_TASKS.md` carries the refusal and
the condition below, and `AGENTS.md` gains one sentence so a later pass does not
rebuild it without re-measuring.

### 7. When to revisit

- Re-measure **packet-level** coverage, not per-reference overlap. The number to
  beat is a full-packet durable-only hit on more than 4.4% of local misses for
  a cold round and 44% for a warm one.
- If real reader traffic replaces the battery corpus and the same question is
  asked by different instances within the hour, the rate can be re-measured from
  `study_messages` with `scripts/tmp/durable-packet-overlap.ts`. The census that
  decides it is distinct questions per hour, not turns per day.
- If an ESV-only shared store with a global 240/6-per-book cap and a TTL sweep
  is built for another reason, this measurement still says the latency does not
  pay for it.
- A lower-latency shared store changes the arithmetic but not the decision. An
  edge KV at about 5 ms instead of PostgREST at 32 ms would make the 5-minute
  row positive by roughly 1.8 s across 73 questions (**~25 ms per turn**, about
  0.3% of a 7–9 s turn) and the 10-minute row positive by ~1.1 s (~15 ms per
  turn). The hit rate and the licence question are unchanged.
- If a written retention policy for NIV/NLT (API.Bible) ever exists, the licence
  half is answerable; the latency half is unchanged.

### 8. Limits

- The corpus is six accounts, one of them 398 of 431 conversations; the 102
  distinct questions are mostly battery questions, and the ranking was rebuilt
  for every question regardless of the mode it was asked in. The measured hit
  rates are therefore generous to the durable tier.
- The simulation populates the store only from each question's topic packet.
  General mode's `search_scripture` display also calls `getVerses` and would
  write to a real store, so its prior reads could add coverage the model above
  does not count. That cuts both ways: an extra populator raises the packet rate
  somewhat, and it also adds a write for every general-mode search, which the
  accounting above does not charge.
- The process-window (5–30 minutes) is an assumption: Vercel's instance
  lifetime is not observable from here, and a warm instance may serve a
  different set of turns than one instance per question.
- The PostgREST numbers are from this machine to Sydney, not from a Vercel
  function. Both are in the same metro, but the network path differs; the
  provider numbers include this machine's DNS/TLS, and a deployed cold start may
  differ by some tens of milliseconds.
- A write is measured as a zero-row PATCH. An upsert with a conflict target is
  the same one round trip, but it was not measured, because the refusal does not
  justify a table.
- This pass did not change `lib/services/edition-verse-cache.ts`, so the fifth
  and sixth addenda's invariants stand: the provider's own `version` must name
  the requested edition before an entry is stored, the caller re-checks the
  edition on every hit, ESV is bounded at 240 verses and six per book, and the
  licensed editions carry the one-hour TTL.

### 9. Gates

Only documentation changed: this file, `docs/OPEN_TASKS.md` and one sentence in
`AGENTS.md`. `npx tsc --noEmit` clean; `npx vitest run` 4,489 passed in 296
files, unchanged; `npm run lint` 61 errors / 257 warnings, unchanged; `npx
vitest run tests/seo/` 138 in 16 files, unchanged. Nothing the sitemap reads was
touched, so its 29,156 `<loc>` / md5 `9c5309d9fc8c3fdd6df471fa0a11b72a` was not
re-rendered.
