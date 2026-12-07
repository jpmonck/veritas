# 2026-12-07 — request furniture in topic retrieval

The defect recorded in `docs/OPEN_TASKS.md` under "Recorded (not assigned work)"
and measured in `docs/audits/2026-12-06-reader-surface-sweep.md` §2.5: a general-
mode topic question could pack a passage on the word that describes the answer
the reader asked for rather than on its subject.

## 1. The reproduction

`POST /api/chat`, `mode: "prepare"`, input
`Help me prepare a short sermon on the prodigal son.` Measured on `731e1b1`,
one question per process:

```
plan      ["prodigal", "short"]
reference Job 14:1; Acts 26:29; Numbers 11:23; 2 Kings 19:26; Isaiah 50:2;
          Hebrews 12:10; 2 Kings 5:19; Philemon 1:15
note      These are the verses in Scripture that match for short.
passage   sha f22c48e8034986ff, 1,244 chars, 6 cross-references
lexicon   sha 4589f7f0f45f6ac7
ms        7,784 (first, cold-ish run; a warm re-run on the same tree is 1,740)
```

`prodigal` is eight letters, is not in `STOP_WORDS` or `TOPIC_LIGHT_WORDS`, and
is selected — but Luke 15 never prints it, so the read returns no row. `short`
is the second fallback, matches 33 stored rows, and becomes the anchor. `son` is
three characters and dropped by the length rule; `sermon` is in `STOP_WORDS`.
The reader paid 7.8 s for eight verses about shortness.

## 2. The selector change

`lib/services/study-context.ts` gains three lists beside `TOPIC_LIGHT_WORDS`,
`TOPIC_SHORT_WORDS` and `TOPIC_AMBIGUOUS_WORDS`, and `topicRetrievalTerms` uses
them before ranking:

- **`TOPIC_REQUEST_ARTIFACTS`** — the 28 forms of the deliverable:
  `sermon(s)`, `study/studies`, `talk(s)`, `lesson(s)`, `devotional(s)`,
  `homily/homilies`, `outline(s)`, `summary/summaries`, `overview(s)`,
  `introduction(s)`, `explanation(s)`, `reflection(s)`, `discussion(s)`,
  `word(s)`.
- **`TOPIC_ANSWER_SHAPE_WORDS`** — exactly `{short, brief, quick, concise,
  detailed, simple, basic, thorough, long}`.
- **`TOPIC_REQUEST_VERBS`** — the instruction forms that make a question a
  request: `prepare`, `write`, `draft`, `give`, `make`, `create`, `build`,
  `plan`, `develop`, `help` and their inflections.

The rules are narrow on purpose:

- An **artefact noun** is furniture only when the question also carries a
  request verb. A lookup keeps it: `What does the Bible say about sermons in
  Acts?` still plans `["sermons", "acts"]`, and `What lessons can we learn from
  Job?` still plans `["lessons", "learn"]`.
- A **shape adjective** is furniture only when the next word is an artefact
  noun. `a short sermon` drops `short`; `Why is life short?`, `What does the
  Bible say about long life?` and `a short temper` keep it, because there it
  describes a subject the corpus prints.
- A **request verb** is furniture only when the question also names an
  artefact, so an instruction (`write`, `give`) can neither anchor a read nor
  spend one of the two fallback slots.

Dropping the words also removes the noun phrase they formed: `topicPhrase`
needs a selected term at one end, so `brief reflection`, `quick overview` and
`short summary` stop being searched as phrases instead of being searched,
missing, and handing the packet to the adjective.

### Membership is measured

Counts are rows of `cached_translations` under the topic read's own filters
(`ui_language = 'en'`, `translation_style = 'theological'`,
`generation_mode = 'auto'`, 31,236 rows), read over PostgREST on 2026-12-07.
A word the corpus never prints cannot produce a packet; a word it prints often
is the hazard.

| artefact noun | rows | note |
| --- | ---: | --- |
| `sermon` / `sermons` | 0 / 0 | already in `STOP_WORDS`; repeated for the adjective marker |
| `study` / `studies` | 1 / 0 | `study` already in `STOP_WORDS` |
| `talk` / `talks` | 30 / 3 | already in `TOPIC_LIGHT_WORDS` |
| `lesson` / `lessons` | 1 / 0 | |
| `devotional(s)` | 0 / 0 | |
| `homily` / `homilies` | 0 / 0 | |
| `outline(s)` | 1 / 1 | |
| `summary` / `summaries` | 0 / 0 | |
| `overview(s)` | 0 / 0 | |
| `introduction(s)` | 0 / 0 | |
| `explanation(s)` | 1 / 0 | |
| `reflection(s)` | 0 / 0 | |
| `discussion(s)` | 0 / 0 | |
| `word` / `words` | 1,723 / 607 | already in `STOP_WORDS`; the member only makes `a brief word` drop `brief` |

| shape adjective | rows |
| --- | ---: |
| `short` | 33 |
| `brief` | 8 |
| `quick` | 67 |
| `concise` | 0 |
| `detailed` | 0 |
| `simple` | 21 |
| `basic` | 1 |
| `thorough` | 25 |
| `long` | 881 |

**Deliberately rejected members.** `meditation` (8 rows), `teaching` (97),
`preaching` (13), `article` (27) and `message` (22) all print in stored verses
and are subjects a reader can ask about; the gate is what would have made them
safe, but none is needed for the measured defect and each would be a silent
policy change to a question the corpus answers. `guide` (41 rows) is the same
call. `prodigal` (0 rows) stays a selected term — dropping it would be the
parable alias this task explicitly refuses.

## 3. The after packet, and the remaining gap

Measured with the same probe on the same tree as the fix:

```
plan      ["prodigal"]
reference (none)
note      The AIV text is not available for this reference. The word entries are
          still available; say the AIV text is unavailable.
ms        3,413 (first; warm re-run 554)
```

The read for `prodigal` returns nothing, the classifier arm refuses the
text-or-task shape (`CLASSIFIER_TEXT_OR_TASK` matches `sermon` and `prepare`),
and the packet is empty. That is the existing design's answer for a question
whose only content word the corpus does not print — no passage rather than a bad
one — and the reply is honest without the packet.

**The gap is recorded, not papered over.** `prodigal son` is a story name the
corpus never prints as a word, so the selector cannot reach Luke 15 and this
pass does not invent a parable alias index. It is a new row in
`docs/OPEN_TASKS.md` where the closed one was.

## 4. The ten ranking guards

One question per process, AIV, via
`scripts/pastoral-retrieval-probe.ts` on `731e1b1` (before) and the fixed tree
(after). `passageSha` is the packed text, `crossRefSha` the six reference rows,
`lexiconSha` the word slice.

| # | question | reference | before = after |
| ---: | --- | --- | --- |
| 1 | `Why does God allow suffering in the world?` | James 5:10; Hebrews 2:9; Philippians 3:10; Job 2:13; 1 Peter 4:13; 2 Corinthians 1:5; 2 Peter 2:13; 2 Timothy 3:11 | identical (`35e25d5a…` / `bd33f430…` / `382d2ae4…`) |
| 2 | `I feel anxious all the time` | 1 Corinthians 7:34; Jeremiah 38:19; 1 Samuel 10:2; Joshua 22:24; Isaiah 35:4; Matthew 6:31; Philippians 4:6; 2 Kings 4:13 | identical (`c37ad308…` / `3d26b11b…` / `f59ebc85…`) |
| 3 | `Tell me about Jesus` | John 18:37; 2 Corinthians 1:19; Mark 10:21; 1 Thessalonians 4:14; 1 John 5:1; Acts 10:48; Matthew 16:24; Luke 7:22 | identical (`457561d6…` / `ef4498b2…` / `3d5688e9…`) |
| 4 | `How can I find rest?` | Matthew 11:29; Ruth 1:9; Job 3:17; Proverbs 21:16; Jeremiah 6:16; Psalms 55:6; Jeremiah 31:2 | identical (`f6fc3552…` / `c3067b2b…` / `6b6db39f…`) |
| 5 | `the Holy Spirit` | Luke 1:35; Acts 13:2; Luke 2:26; Matthew 1:20; John 14:26; Acts 9:17; 1 Corinthians 6:19; Mark 12:36 | identical (`5fb8c675…` / `d5eb610e…` / `ea0c20ed…`) |
| 6 | `burnt offering` | 1 Chronicles 16:40; Judges 13:23; Exodus 32:6; 1 Samuel 13:9; Genesis 22:3; 1 Kings 18:38; 2 Chronicles 29:27; Judges 21:4 | identical (`c7d0584f…` / `c54064de…` / `d9b6ba9a…`) |
| 7 | `What does dianoia mean?` | no passage, G1271 | identical |
| 8 | `What does reshit mean?` | no passage, H7225 | identical |
| 9 | `What does hesed mean?` | no passage, H2617 | identical |
| 10 | `What does John 1:14 say about the Word becoming flesh?` | John 1:14 | identical (`f9b57878…` / `3e5f1e32…` / `3ba95c38…`) |

The notes are identical too (`suffering`, `anxious`, `jesus`, `find rest`,
`holy spirit`, `burnt offering`, the AIV-unavailable note and `null`). No guard
moved, so the guard list is unchanged.

## 5. Negative controls

The repo's pastoral and cue battery, one process per question, before and after:

| question | before = after |
| --- | --- |
| `My world is falling apart` | identical |
| `I feel like God has abandoned me` | identical |
| `I am at my limit` | identical |
| `I am addicted` | identical |
| `Can I lose my salvation?` | identical |
| `How should I pray?` | identical |
| `What happens when I die?` | identical |
| `Why do bad things happen to good people?` | identical (no passage) |
| `I am grieving the loss of my father` | identical |
| `My marriage is falling apart` | identical |

Identical means reference, note, `passageSha`, `crossRefSha`, `crossRefCount`,
`lexiconSha` and `version` all compare equal. Nine are curated pastoral packets
or lexical packets; the theodicy question still returns no passage.

## 6. Boundary cases — the rejected words as subjects

These are the sentence tests that decide the two rules. "Plan" is
`topicQueries`; "packet" is the one-process `buildStudyPacket` measurement.

| question | plan before → after | packet before → after |
| --- | --- | --- |
| `What does the Bible say about long life?` | `["long"]` → `["long"]` | identical (`Hebrews 3:13…`, note `long`) |
| `What does the Bible say about a long life?` | `["long"]` → `["long"]` | — |
| `Why is life short?` | `["short"]` → `["short"]` | identical (`Job 14:1…`, note `short`) |
| `What does the Bible say about how short life is?` | `["short"]` → `["short"]` | — |
| `What does the Bible say about a short temper?` | `["short temper","temper","short"]` → same | identical (`Proverbs 14:17`) |
| `What does the Bible say about short prayers?` | `["short prayers","prayers","short"]` → same | identical (note `prayers`) |
| `What does the Bible say about sermons in Acts?` | `["sermons","acts"]` → same | identical (`Numbers 15:29…Acts` packet) |
| `What lessons can we learn from Job?` | `["lessons","learn"]` → same | identical (note `learn`) |
| `What does the Bible say about teaching?` | `["teaching"]` → same | identical |
| `What does the Bible say about meditation?` | `["meditation"]` → same | identical |
| `What does the Bible say about being quick to listen?` | `["being quick","being","quick"]` → same | identical (note `being`) |
| `What does the Bible say about a simple life?` | `["simple"]` → same | identical (note `simple`) |
| `Give me a long sermon on long life.` | `["long"]` → `["long"]` | — |

The two rules are each doing visible work:

- In `Give me a long sermon on long life.` the same word appears twice: the
  first `long` modifies `sermon` and is dropped, the second modifies `life` and
  is the plan.
- `What does the Bible say about short prayers?` keeps `short` (the next word
  is not an artefact) but the longer `prayers` still anchors, which is why the
  packet does not move.
- `What does the Bible say about long sermons?` is the one subject lookup where
  the adjective rule bites: before `["sermons","long"]` packed eight verses
  printing `long`; after `["sermons"]` matches nothing, so there is no passage.
  The old packet was not about sermons either, and the corpus prints neither
  form; recorded here rather than treated as a guard.
- `Why are sermons so short?` keeps both words because `short` is at the end,
  where it is predicated of sermons rather than modifying an artefact.

## 7. The two packets that moved

Both are the change working, not a guard moving:

- `Write a brief reflection on suffering.` — before, plan
  `["brief reflection","reflection","brief"]` and packet `Ecclesiastes 6:12;
  Ezra 9:8; Isaiah 54:7; Ephesians 3:3` under the note `… that match for brief`
  (sha `80201de3c3613c5e`). After, plan `["suffering"]` and the packet is the
  suffering set — `James 5:10; Hebrews 2:9; Philippians 3:10; Job 2:13;
  1 Peter 4:13; 2 Corinthians 1:5; 2 Peter 2:13; 2 Timothy 3:11`, sha
  `35e25d5acdf568b0`, identical to guard 1's passage. The lexicon hash moves
  with the passage (`9f2b6e57…` against `5e9b3f21…`), and its first entry is
  `G1125` γράφω because `questionTerms` — the reader that ranks the word slice —
  does not consult the new lists: `write` is still a term there, so an entry in
  the packed chapters whose gloss names `write` takes the match bonus. That is
  a list of the passage's own vocabulary, not a query, so it is recorded here
  rather than fixed in this pass.
- `Give me a quick overview of Job.` — before, plan
  `["quick overview","overview","quick"]` and packet `1 Samuel 20:38;
  Ecclesiastes 5:2; James 1:19; Titus 1:7` under the note `… that match for
  quick`. After, plan `[]` (Job is three characters and the length rule drops
  it), so there is no passage and the packet builder's bare-book note says
  `Job is long; name a chapter and this question can be answered from that
  chapter.` The `quick` packet was not about Job.

No other measured packet moved.

## 8. Tests

`tests/services/study-topic-passage.test.ts` gains four tests in
`a request for an artefact does not make its shape the subject`:

- **Fails on `731e1b1`:** the plan assertion
  (`Help me prepare a short sermon…` is `["prodigal","short"]` there) and the
  packet assertion (seeded with `Job 14:1` and `Acts 26:29`; the old tree packs
  both under the note `short`). Re-run against a worktree with the production
  file stashed: **2 failed, 39 passed**.
- **Passes on both, by design:** the shape-word-as-subject assertions
  (`long life`, `Why is life short?`, `short temper`, `long sermon on long
  life`) and the artefact-noun-as-subject assertions (`sermons in Acts`,
  `lessons from Job`, `teaching`, `meditation`) are the over-reach guards; a
  blanket stop list would fail them.

## 9. Gates

Measured on the committed tree:

- `npx tsc --noEmit` — clean.
- `npx vitest run` — **4,860 tests in 327 files**, from a **4,856 in 327 files**
  baseline: +4, no failures. `npx vitest run
  tests/services/study-topic-passage.test.ts` — 41 passed.
- `npx vitest run tests/seo/` — **154 tests**, unchanged.
- `npm run lint` — **58 errors / 243 warnings** excluding gitignored scratch
  (the full run reports 58/247; the four extra warnings are pre-existing
  `scripts/tmp` files, and this pass adds none in a changed file).
- Sitemap not re-measured: no route, href or URL source changed. The 2026-12-06
  measurement stands at **29,151** `<loc>`.

## 10. Files and scratch

Production: `lib/services/study-context.ts` only. Tests:
`tests/services/study-topic-passage.test.ts`.

Scratch probes left behind in the gitignored `scripts/tmp/`:
`guard-run.zsh` (one process per question), `furniture-count.ts` (the corpus
counts), `topic-queries.ts` (the plan table), and the JSON fingerprints under
`before/`, `after/`, `controls-before/`, `controls-after/`, `edge-before/` and
`edge-after/`. They are reproducible, not evidence; this document and the tests
are.
