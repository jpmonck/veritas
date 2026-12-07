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
fault. I predicted it would land on the pastoral arm; measured after the fix on
`541c85b`, it lands on the **lexical** path instead, because `psalms` is a
selected term and the pastoral arm's outside-subject test treats it as a subject
that is not the reader's state. The result is

`Luke 20:42; Colossians 3:16; Acts 1:20; Ephesians 5:1; Psalms 95:2; Luke 24:44;
Ephesians 5:19` under `These are the verses in Scripture that match for psalms.`

That is an honest answer where the reader had previously been told the Psalter
was long, so the defect is closed. It is **not** the answer I forecast: only one
of the seven verses is a psalm, and none of them is the comfort set the pastoral
arm gives a bare `when I am sad` (Psalms 34:18, Psalms 46:1, Psalms 23:4 under
`chosen for a heavy heart`). A reader who says "psalms for when I am sad" and
receives seven verses dominated by Ephesians has been answered lexically, not
pastorally. Recorded as a residual, not fixed here: the better behaviour would
be for a distress frame to outrank a book-title subject without letting the
book pointer fire, which is a precedence question for the pastoral arm rather
than another exception in the book gate.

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

## The fix, and one correction to its commit attribution

The concept-frame fix shipped in commit `541c85b` — `CONCEPT_FRAMES` and
`asksAboutConcept` in `lib/services/study-context.ts`, consulted by
`bareBookSubject` beside the existing `LEXICAL_OBJECT` test. Verified measured
after it: the three over-fires are closed (`what numbers mean in Scripture` and
`why are there numbers in the Bible` now answer `No passage text or word entry
is available for this question.`; `psalms for when I am sad` takes the lexical
path as recorded above), and every pinned control is unchanged — `Tell me about
Acts`, `Tell me about Romans`, `Tell me about Genesis`, `Tell me about Hebrews`
give the pointer; `Tell me about Romans 8` gives the chapter; `Tell me about
Job` is byte-identical; `acts of kindness`, `the judges and the kings`,
`Revelation and hope`, `song of Moses`, `kings of Israel`, `exodus from Egypt`,
`judges in the Old Testament`, `proverbs about money` and `the acts of the
apostles` all stay lexical. The three shared-gate hazards held: `Help me prepare
a short sermon on the prodigal son.` still reads Luke 15:11-32 and `what does
transfiguration mean for us` still reads Matthew 17:1-9.

**Attribution, stated plainly.** `541c85b`'s message says "Backlog the
exact-quote defect", but the commit also carries this concept-frame fix. It was
staged by the worker and then swept into my commit because `git commit` commits
the whole index, not only the paths passed to `git add` in the same command —
the exact failure I warn workers about. No content was lost or altered, the tree
is green (`npx tsc --noEmit` clean, **4,937 tests in 332 files**), and the fix
is verified above; only the log message is misleading. It is recorded rather
than rewritten because the commit is already pushed and rewriting history would
disrupt work in flight. Read `541c85b` as the concept-frame fix plus one backlog
row, not as a documentation-only commit.
