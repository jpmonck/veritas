# A question naming an event returns no passage, and the note it gives is false

Measured 2026-12-07 at `2a323d6`, AIV, one question per process. The end-to-end
probe ran in a `git worktree` of `HEAD` because `lib/services/study-context.ts`
was being edited concurrently; the corpus counts are from the live project
`quxkresmbyfgfzaemadj`.

## 1. The no-passage class is wider than parables

`loadTopicPassage` anchors on the words a question prints. A **parable** name
usually prints in none of the stored rows, which is the class
`docs/audits/2026-12-07-topic-request-furniture.md` §3 recorded and the story
index now covers (`lib/services/story-index.ts`).

But the same failure reaches **theological event names**, which are church
vocabulary rather than Scripture vocabulary. Counted in `cached_translations`'s
AIV rows, `translation ilike '%<word>%'`:

| word | AIV rows printing it |
| --- | ---: |
| `crucifixion` | **0** |
| `transfiguration` | **0** |
| `nativity` | **0** |
| `prodigal` | **0** |
| `ascension` | 1 |
| `exodus` | 2 |
| `gethsemane` | 2 |
| `pentecost` | 3 |
| `golgotha` | 3 |
| `goliath` | 6 |
| `babel` | 26 |
| `flood` | 29 |
| `resurrection` | 40 |
| `bethlehem` | 51 |
| `noah` | 73 |
| `passover` | 73 |

`TOPIC_FOLDS` (`lib/services/study-context.ts:1917`) folds `die/dies/died/
dying/dead → resurrection`, `pray* → prayer`, `loves/loved/loving → love` and
`grieving/grieve/grieved/grieves → mourn`. There is **no** `crucifixion →
crucified` fold and no other route to the event, and a search of
`lib/services/` and `lib/constants/` finds `crucifixion` only as a
`claimedTime` label in `exegesis-index.ts`, which topic retrieval never reads.

So the corpus names most of these events by *what happened* ("he was crucified",
"he was transfigured", "born"), never by the noun a reader uses.

## 2. End to end at `HEAD`

| question | reference | chars | note |
| --- | --- | ---: | --- |
| `What does the Bible say about the crucifixion?` | **NONE** | 0 | *see below* |
| `What does the Bible say about the transfiguration?` | **NONE** | 0 | *see below* |
| `What does the Bible say about the nativity?` | **NONE** | 0 | *see below* |
| `What does the Bible say about the ascension?` | Luke 9:51 | 125 | `These are the verses in Scripture that match for ascension.` |
| `What does the Bible say about Pentecost?` | 1 Corinthians 16:8; Acts 2:1; Acts 20:16 | 356 | `…that match for pentecost.` |
| `What does the Bible say about the exodus?` | Hebrews 11:22; Micah 7:15 | 234 | `…that match for exodus.` |
| `What does the Bible say about the flood?` | Genesis 6:17; Nahum 1:8; Genesis 9:11; Genesis 9:15; Matthew 24:38; Psalms 90:5; 2 Peter 3:6; Job 22:11 | 1,152 | `…that match for flood.` |

The first three are the headline: **the three most common names for the central
events of the Christian story** return no passage at all. `flood` shows the
class is not "religious words fail" — a word the text prints works fine, and the
`flood` packet is genuinely about the flood.

## 3. The note the reader is shown is false, and is addressed to the model

For the three misses the packet note is:

```
The AIV text is not available for this reference. The word entries are still
available; say the AIV text is unavailable.
```

That is the `!passage && version === 'AIV'` arm of the note chain in
`lib/services/study-context.ts`. Three things are wrong with it, and all three
are reader-visible:

1. **It is false.** It says the AIV text is unavailable *for this reference*.
   No reference was named: the reader asked about the crucifixion, not about
   `Luke 23:33`. The AIV text for every chapter of the passion is present and
   readable — the `getChapterRead` path serves Luke 23 whole. What failed is a
   *word match*, not a text.
2. **It is an instruction to the model, rendered to the reader.** "say the AIV
   text is unavailable" is prose for the model, and
   `components/study-chat.tsx:1040` prints any note that does not begin
   `These are the verses in ` — this one does not, so `readerThread` returns it
   and `Sources` renders it verbatim under the answer. This is the same defect
   `5e28edc` closed for the "verses matching …" note and the packet-note echo,
   in a different branch of the same chain.
3. **It makes the reply lie.** The model is told to say the AIV text is
   unavailable, so the answer asserts a corpus-wide absence that is untrue, and
   the reader is left believing the tool lacks the passion narratives.

The branch is presumably meant for a reference the edition genuinely lacks — a
chapter beyond the book's range, say. It fires whenever **no** passage was
produced and no book was named, which on the corpus means almost always a
question whose subject is a word the text does not print. The condition should
distinguish "you named a reference and I cannot serve it" from "you asked about
something I could not match to a verse", and the second must not claim a text
is missing.

## 4. What a fix has to do

Two separate changes, and they should not be conflated:

- **The note.** Split the arm on whether a reference was actually named. With a
  named reference the edition cannot serve, saying so is honest. With none, the
  note must say what happened — the question's subject was not found in the
  text — and it must be reader-voice: no "say …", no "the word entries are
  still available". This is the `5e28edc` rule applied to the one remaining
  model-facing note.
- **The retrieval.** `crucifixion`, `transfiguration` and `nativity` are the
  same class as `prodigal son`, so the same kind of answer applies: a curated
  map from the reader's name to the range that tells it (the crucifixion →
  Luke 23 / Matthew 27 / Mark 15 / John 19, the transfiguration → Matthew
  17:1-9, the nativity → Luke 2:1-20 / Matthew 1:18-25). Unlike the parables
  these are **multi-account events**, so a single range is a choice of which
  telling; that choice is the reason the story index deliberately excluded the
  talents and the sower, and it must be made explicitly rather than by picking
  whichever Gospel the map happened to name first.

## 5. Not fixed in the pass that measured it

The note lives in the note chain of `lib/services/study-context.ts`, which the
story-name index was editing when this was measured, and the retrieval half is
the same file. Recording it is what survives that collision; building a fix on a
file another change is actively rewriting would have had to be re-measured from
scratch anyway.

## 6. How to verify a fix

- The three misses must either serve the event's text or say honestly that the
  subject was not found; none may print the current sentence, and none may
  claim the AIV text is unavailable.
- A question naming a reference the edition truly cannot serve must still say so
  — do not fix the false positive into a false negative.
- `What does the Bible say about the flood?` must keep its eight verses.
- The ten ranking guards in `AGENTS.md` must stay byte-identical, one question
  per process.

## 7. Is this class wider than one line? (swept 2026-12-07)

The false note is bad enough that the obvious question is whether the codebase
holds several model-directed sentences that a reader can see. It does not, and
the sweep is worth recording so the next reader does not re-run it.

Searched every `lib/` and `components/` `.ts`/`.tsx` file (comments excluded) for
imperative model addresses — `say the …`, `tell the reader`, `do not say`,
`say so`, `explain that`. **Exactly one reader-reachable hit exists**, and it is
`lib/services/study-context.ts:3746`, the line this audit is about.

Every other hit is `VOICE_RULES` in `lib/services/study-chat.ts` (the prompt,
assembled into the system message and never stored in or rendered from
`StudyPacket.note`), or course prose in `lib/language-courses/*` that uses
"say" as ordinary English ("Say the participle aloud", "the verse does not say
the brother is exalted now"). Neither can reach the reader as page furniture.

So the invariant is not "notes must avoid imperative mood" — several notes
legitimately instruct the model. It is narrower and enforceable: **a note that
addresses the model must never be one `readerThread` renders**, and
`components/study-chat.tsx:1040` is the only gate. It suppresses one prefix
(`These are the verses in `) and passes everything else through. That gate is
where both this defect and the "verses matching …" defect before it were
possible, and it is deliberately not a blocklist of imperative phrases — a
blocklist would be a second, drifting copy of the note grammar. The fix belongs
at the producer (say something true, reader-voice, or say nothing), not at the
gate.
