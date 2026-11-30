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
