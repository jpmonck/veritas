# Curated-arm over-fire census (2026-12-07)

A curated map is a gate, and a gate has two failure directions. The repo now
holds four of them, and every one was shipped after measuring its **under**-fire
(the question it exists to catch). This pass measured the other direction: the
question it must *not* catch. Method is one question per process —
`buildStudyPacket(q, 'AIV', '', { mode: 'study' })` — because a batched run
degrades quietly under load and is not a comparison.

The arms, in the order `buildStudyPacket` reaches them:

| arm | module | fires when |
| --- | --- | --- |
| pastoral | `lib/services/pastoral-index.ts` | the reader describes their own state |
| story | `lib/services/story-index.ts` | the whole subject is a story's name |
| book | `lib/services/book-name-index.ts` | the whole subject is a bare book title |
| event | `lib/services/event-index.ts` | the whole subject is a named event |

A gate that fires on a question meant for a different answer is worse than one
that never fires, because it replaces an honest `null` with a **true sentence
that answers the wrong question**, and a true wrong answer is harder for the
reader to detect than no answer at all. That is the failure this census hunts.

## The book arm over-fires on concept questions — the one real defect

Found on `6f83c37` in work shipped 20 minutes earlier at `20d64cf`. Measured:

| question | result | verdict |
| --- | --- | --- |
| `psalms for when I am sad` | `null`, `Psalms is long; name a chapter and this question can be answered from that chapter.` | **wrong** — a reader asking for a psalm for a heavy heart is told the Psalter is long |
| `what numbers mean in Scripture` | `null`, `Numbers is long; name a chapter…` | **wrong** — asks what numbers mean, not for the book of Numbers |
| `why are there numbers in the Bible` | `null`, `Numbers is long; name a chapter…` | **wrong** — same |

Mechanism, and it is structural rather than a typo. Every curated arm shares
`curatedNameCoversQuestion` (`lib/services/study-context.ts`), which asks
whether the question's **selected topic terms** are all the name's own words.
Those terms come from `topicRetrievalTerms`, and that selector drops exactly the
words that mark a concept question: `mean` is a light word, `scripture` and
`bible` are registered as generic setting nouns, and `sad` is under the length
cut (`TOPIC_SHORT_WORDS` is exactly `{die, sin, joy}`). So `psalms for when I am
sad` selects `['psalms']` and nothing more, and the gate cannot tell it apart
from `Tell me about Psalms`. The same blindness is what makes the gate **safe**
for stories — a story name is a rare phrase, so little survives selection
beside it — and **unsafe** for book titles, which are ordinary nouns.

The three arms are not equally exposed, which is worth stating so a future
reader does not over-correct:

- **story**: low risk. A name like `prodigal son` or `good samaritan` is a
  distinctive phrase; `the good Samaritan and anxiety` keeps `anxiety` as an
  outside subject and stays lexical.
- **book**: high risk, and the defect above. Titles are common nouns.
- **event**: low risk. `the crucifixion of Jesus` and `the transfiguration and
  prayer` add an outside subject and stay lexical; `crucified with Christ`
  reaches the lexical path rather than the event; and the concept phrasing
  `what does transfiguration mean for us` **should** serve Matthew 17:1-9, so a
  concept test must not be applied here. Scoping the fix to the book arm is
  load-bearing: `curatedNameCoversQuestion` is shared by all three, so an
  in-place edit would break the prodigal son and the transfiguration question
  at once.
- **pastoral**: measured and clean. It did **not** fire on `the marriage feast
  of the Lamb`, `the anger of God`, `the fear of the Lord`, `loneliness of
  Christ` or `panic in the Old Testament` — all five took the lexical path (the
  notes read `These are the verses in Scripture that match for …`, not the
  themed `chosen for a heavy heart`). Its gate evidently requires the reader's
  own state, so a third-person subject about God or Christ does not trigger it.

## What the fix must fall through to

`psalms for when I am sad` is worth measuring for its target, not just its
fault. With the book gate removed the question reaches the pastoral arm, and
that arm answers the class well — `I am sad`, `when I am sad` and `I feel sad
all the time` all return Psalms 34:18, Psalms 46:1, Isaiah 41:10, Matthew
11:28, 1 Peter 5:7, Psalms 23:4, 2 Corinthians 4:8, Romans 8:39 under
`These are the verses in Scripture chosen for a heavy heart.` That set is
Psalms-heavy, which is what a reader asking for "psalms for when I am sad"
wanted, so the gate fix lands on a genuinely good answer rather than on an
honest blank.

**Correction, 2026-12-07, after the fix shipped.** The paragraph above is
right about `I am sad` and wrong to attribute what `psalms for when I am sad`
gets once the book gate is removed. Measured on the shipped gate fix
(`541c85b`, one process per question): `isComfortDisclosure` is **false** and
`matchPastoralThemes` returns `[]` for `I am sad`, `when I am sad` and
`I feel sad all the time`; the arm they reach is `classifierTopicPassage`, the
bounded model call that runs only when the lexical plan has **no** candidate.
`psalms for when I am sad` selects `psalms`, its anchor read succeeds, and the
plan returns before the classifier, so the shipped answer is the lexical packet
(`These are the verses in Scripture that match for psalms.`) — the brief's
allowed fall-through, not the comfort set. Evidence:
`docs/audits/2026-12-07-bare-book-and-event-names.md` §"The gate over-fires on
concept questions".

## Controls that must not move

Measured correct on `6f83c37` and pinned for the fix:

- `Tell me about Acts`, `Tell me about Romans`, `Tell me about Genesis`,
  `Tell me about Hebrews` → the chapter pointer.
- `Tell me about Romans 8` → `Romans 8`, the full chapter.
- `Tell me about Job` → byte-identical `Job is long; …`.
- `acts of kindness` → lexical for `kindness`; `the judges and the kings` →
  lexical for `judges`; `Revelation and hope` → lexical for `revelation`;
  `song of Moses` → lexical for `moses`; `kings of Israel` → lexical for
  `israel`; `exodus from Egypt` → lexical for `exodus`; `judges in the Old
  Testament` → lexical for `judges`; `proverbs about money` → lexical for
  `proverbs`; `the acts of the apostles` → lexical for `apostles`.

The last one is the documented residual: `apostles` is a second subject the
gate cannot tell from a second topic, so `the acts of the apostles` keeps the
lexical packet. It is recorded in
`docs/audits/2026-12-07-bare-book-and-event-names.md`, not fixed here.

## The lesson to keep

Measure a curated map in both directions before shipping it. The under-fire
brief is what makes the map exist; the over-fire brief is what keeps it from
doing harm, and it is the one a worker will not write tests for unless it is
told to, because the map's own evidence table only ever lists the questions it
fixed. Every entry in this census that was wrong was found by asking "what else
contains this word?" rather than "does this word work?".
