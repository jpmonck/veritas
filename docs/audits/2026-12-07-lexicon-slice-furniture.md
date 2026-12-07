# 2026-12-07 — request furniture in the packet's lexicon slice

`ed71c7b` stopped a topic question anchoring its *passage* on the word that
describes the answer the reader asked for, and `06b20de` recorded the class in
`AGENTS.md` and `docs/audits/2026-12-07-topic-request-furniture.md`. The same
words still reached the packet's **lexicon slice**, which ranks the chapter
vocabulary against a term list built by `questionTerms`. That list filtered only
by length and `STOP_WORDS`, so the furniture words the selector had just
discarded were still ranking the words a reply would be offered.

## 1. The reproduction

`buildStudyPacket(question, 'AIV')`, one question per process, over
`SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY` from `.env.local` (PostgREST;
`POSTGRES_URL` is stale and was not used). Measured on `b0b73b9`:

```
question: "Write a brief reflection on suffering."
passage:  James 5:10; Hebrews 2:9; Philippians 3:10; Job 2:13; 1 Peter 4:13;
          2 Corinthians 1:5; 2 Peter 2:13; 2 Timothy 3:11
lexicon[0]: G1125 γράφω  "to \"grave\", especially to write"
lexicon[1]: G2962 κύριος
lexicon[2]: G2316 θεός
…
```

The passage is the suffering set and already correct: `topicRetrievalTerms`
planned `['suffering']` before this change. The slice is not: `questionTerms`
returned `['write', 'brief', 'reflection', 'suffering']`, `glossMatches` found
`write` in G1125's gloss ("to grave, especially to write"), and the +1,000 gloss
hit outranks the frequency count, so a reflection on suffering led with "to
write".

`STOP_WORDS` covers `sermon`, `study`, `word`, `words`, `prepare` and `help`, but
it never covered `write`, `draft`, `give`, `make`, `create`, `build`, `plan`,
`develop`, the shape adjectives, or the artefact nouns
`reflection/outline/summary/overview/introduction/explanation/discussion/devotional/lesson/talk/homily`.
Extending `STOP_WORDS` was not an option: it is the lexical path's list, where a
reader may legitimately name those words, and `questionTerms` must keep Greek
and Hebrew because it is also how `trace bara in Genesis 1` names H1254.

## 2. The shared predicate

`lib/services/study-context.ts` now exports one function, `requestFurnitureMask`,
which returns one boolean per word:

```ts
export function requestFurnitureMask(words: readonly string[]): boolean[]
```

It applies the selector's two gates and nothing else:

- an **artefact noun** is furniture only when the list also carries a
  `TOPIC_REQUEST_VERBS` form (`asksForArtefact`);
- a **shape adjective** is furniture only when the next word is an artefact
  noun;
- every other word, including a word in another script, is false.

`topicRetrievalTerms` and `questionTerms` both call it. The first applies it to
`topicWords` (Latin-only); the second applies it to its own more permissive
token list before the length/stop-word filter — before, because `help` and
`give` are in `STOP_WORDS` and gate the class. Keeping the mask over the
unfiltered list preserves adjacency: `a short sermon` is judged on the words as
written, not after the four-letter rule has removed `a`.

The mask is a pure function of the word list; `askedReadings`, `askedStrongs`,
`namedWordsCut` and `lookupNamedTerms` are untouched.

### The selector half is byte-identical

The refactor was checked independently of the packet: a probe printed
`topicQueries(question)` for 36 questions — every case in
`tests/services/study-topic-passage.test.ts`, the ten guards below, the
boundary questions and the named-word questions — on a `b0b73b9` worktree and
on this tree, one process each. The 36 lines are identical (only the dotenv
banner differed, which was stripped). The rule moved; its output did not.

## 3. The ten ranking guards

One question per process, `buildStudyPacket(question, 'AIV')`, before
(`b0b73b9`) and after. **Every reference list is identical, and every lexicon
list is byte-identical too** — none of the ten carries a furniture word, which
is why the fix is scoped to the reported class.

| # | question | references (before and after) | lexicon |
| ---: | --- | --- | --- |
| 1 | `Why does God allow suffering in the world?` | James 5:10; Hebrews 2:9; Philippians 3:10; Job 2:13; 1 Peter 4:13; 2 Corinthians 1:5; 2 Peter 2:13; 2 Timothy 3:11 | unchanged |
| 2 | `I feel anxious all the time` | 1 Corinthians 7:34; Jeremiah 38:19; 1 Samuel 10:2; Joshua 22:24; Isaiah 35:4; Matthew 6:31; Philippians 4:6; 2 Kings 4:13 | unchanged |
| 3 | `Tell me about Jesus` | John 18:37; 2 Corinthians 1:19; Mark 10:21; 1 Thessalonians 4:14; 1 John 5:1; Acts 10:48; Matthew 16:24; Luke 7:22 | unchanged |
| 4 | `How can I find rest?` | Matthew 11:29; Ruth 1:9; Job 3:17; Proverbs 21:16; Jeremiah 6:16; Psalms 55:6; Jeremiah 31:2 | unchanged |
| 5 | `the Holy Spirit` | Luke 1:35; Acts 13:2; Luke 2:26; Matthew 1:20; John 14:26; Acts 9:17; 1 Corinthians 6:19; Mark 12:36 | unchanged |
| 6 | `burnt offering` | 1 Chronicles 16:40; Judges 13:23; Exodus 32:6; 1 Samuel 13:9; Genesis 22:3; 1 Kings 18:38; 2 Chronicles 29:27; Judges 21:4 | unchanged |
| 7 | `What does dianoia mean?` | none | G1271 |
| 8 | `What does reshit mean?` | none | H7225 |
| 9 | `What does hesed mean?` | none | H2617 |
| 10 | `What does John 1:14 say about the Word becoming flesh?` | John 1:14 | unchanged |

## 4. The reported question after the change

```
question: "Write a brief reflection on suffering."
passage:  James 5:10; Hebrews 2:9; Philippians 3:10; Job 2:13; 1 Peter 4:13;
          2 Corinthians 1:5; 2 Peter 2:13; 2 Timothy 3:11      (unchanged)
lexicon[0]: G2962 κύριος
lexicon[1]: G2316 θεός
lexicon[2]: G5547 Χριστός
…
lexicon[31]: G5205 ὑετός
```

Entry-level diff of the 32-row slice: G1125 γράφω is gone and G5205 ὑετός
enters at the cap. The other 31 rows keep their order exactly. The passage and
note are byte-identical; only `lexicon` moved.

## 5. Named words and `language` mode

These are the reason `questionTerms` is permissive, and they must not move.

- `trace bara in Genesis 1`, ESV: `reference Genesis 1`, first lexicon row
  `H1254 בָּרָא "to create"`, 32-row list byte-identical before and after.
  The AIV text for Genesis 1 is not available in this environment, so the ESV
  chapter read is the one that exercises `questionTerms`; the AIV packet is
  empty before and after and is not evidence either way.
- `What does dianoia mean?`, study and language modes: `G1271` only, identical.
- `What does reshit mean?`, study and language modes: `H7225` only, identical.
- `What does hesed mean?`, study and language mode: `H2617` only, identical.

A Greek or Hebrew word cannot match a Latin furniture set, so the mask is
`false` for it by construction; the mask unit test pins that directly.

## 6. Boundary cases

Measured the same way, one process per question, `b0b73b9` against this tree.

| question | result |
| --- | --- |
| `What does the Bible say about long life?` | identical, `long` kept (no artefact) |
| `Why is life short?` | identical, `short` kept (predicated, no next artefact) |
| `What does the Bible say about a short temper?` | identical, `short` kept (no artefact) |
| `What does the Bible say about sermons in Acts?` | identical, `sermons` kept (no request verb) |
| `What does the Bible say about writing?` | identical; `writing` **kept** |
| `Give me a short summary of Romans 8.` (ESV) | identical |
| `Give me a long sermon on long life.` | passage identical; `H5414 נָתַן "to give"` leaves the slice, `H3967` enters at the cap |
| `Write a sermon about writing.` | no passage and no lexicon, before and after |

Two decisions are recorded rather than assumed:

- **The request verb as subject.** `What does the Bible say about writing?`
  carries no artefact noun, so `asksForArtefact` is false and `writing` is kept
  — measured identical to the parent, and the mask unit test pins it. The
  selector and the slice agree because they run the same predicate.
- **The same word as both verb and subject.** `Write a sermon about writing.`
  does carry an artefact, so both `write` and `writing` are masked and the plan
  is empty. The topic selector has behaved that way since `ed71c7b`; this change
  only makes the slice agree with it. Distinguishing the subject use would need
  syntax, not this word class, so it is recorded, not fixed.

`Give me a long sermon on long life.` is the useful positive control: the
`give` that began the request was boosting `H5414` (gloss "to give") in a
question whose subject is `life`. The first `long` is still dropped as the
sermon's modifier and the second is still the subject term, so the slice's
change is exactly the furniture word.

## 7. Tests and gates

`tests/services/study-topic-passage.test.ts` gains four cases in the
`the request furniture rule governs the lexicon slice too` describe:

- the mask's two gates, including `what does the bible say about writing` and
  `what does the bible say about sermons in acts`;
- shape adjacency, including `long life`, `Why is life short?`, `a short
  temper` and `a long sermon on long life`;
- a Greek word is never masked (`give me a short study of ἀγάπη`);
- the packet case: `Write a brief reflection on suffering.` keeps its passage
  and no longer leads the slice with `G1125`; the chapter's `G1125` row stays,
  unboosted.

The packet assertion would fail on the parent tree (measured live there:
`G1125` is first); the three mask tests cannot import `requestFurnitureMask`
on the parent, so they pin the rule rather than demonstrate the regression.

Gates, measured after the change:

- `npx tsc --noEmit` — clean.
- `npx vitest run` — **4,867 passed in 327 files**, 0 failed. On `06b20de` the
  baseline was 4,860; the concurrent `b0b73b9` policy commit added three tests
  (4,863), and this change adds four.
- `npx vitest run tests/seo/` — **154 passed in 16 files**; unchanged, no URL
  source moved, sitemap not re-measured.
- `npm run lint` — **57 errors / 247 warnings**; none in either touched file
  (`npx eslint lib/services/study-context.ts
  tests/services/study-topic-passage.test.ts` is silent). The error count is
  one below the recorded 58 because a concurrent commit deleted an unused
  component; the warning count rose by four in files this change did not touch.
- `npx vitest run tests/services/study-topic-passage.test.ts` — 45 passed.

No database row was written, no route or URL moved, and the sitemap is
unchanged.

### Dated correction, 2026-12-07: the code change landed under another commit's message

The `lib/services/study-context.ts` change and the four tests are in
`06cd3ed`, whose subject is "Delete the unmounted cross-reference graph" — the
coordinator deleted an unrelated dead component with `git add -A` while this
work was uncommitted, and swept the two-file change into it. `ce88704` carries
only this audit, the `AGENTS.md` invariant and the `OPEN_TASKS` entry, so its
message describes a change its diff does not contain. Nothing is lost and the
code in `06cd3ed` is exactly what is measured above, but a bisect on
`lib/services/study-context.ts` should read that commit's diff rather than its
subject line. The history was not rewritten because it is already on
`origin/main`; this note is the record.
