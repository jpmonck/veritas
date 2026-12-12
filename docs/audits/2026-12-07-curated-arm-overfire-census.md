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

**Correction, 2026-12-07, to the arm named above.** The comfort set is not what
the cued pastoral arm gives `when I am sad`. Measured on the shipped gate fix
(`541c85b`, one process per question): `isComfortDisclosure` is **false** and
`matchPastoralThemes` returns `[]` for `I am sad`, `when I am sad` and
`I feel sad all the time`; those three reach the comfort set through
`classifierTopicPassage`, the bounded model call that runs only when the
lexical plan has **no** candidate. `psalms for when I am sad` selects `psalms`,
its anchor read succeeds, and the plan returns before the classifier — which is
the mechanism behind the lexical answer recorded above. Evidence:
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

## The missing sadness theme (added 2026-12-08)

The correction above records the gap, and this section closes it. Plain sadness
was the one distress state the arm did not name: `isComfortDisclosure` and
`matchPastoralThemes` were both empty for `I am sad`, `when I am sad` and
`I feel sad all the time`, so the most common distress phrasing in English was
answered by `classifierTopicPassage` — a bounded DeepSeek round whose label is
never shown to the reader and whose answer moves between runs — and
`psalms for when I am sad` was answered lexically, because `sad` is under the
selector's length cut and `psalms` anchored the plan.

`PASTORAL_THEMES` now carries a sixteenth entry, `sadness`, with nine cues and
eight corpus-verified verses. It is **last** in the array: `sadness` is the
broadest affect in the file, so every narrower theme keeps its cue and its
claim (`I am sad about my marriage` is still `['marriage']`).

```ts
{
  id: 'sadness',
  note: 'sadness and discouragement',
  cues: [
    /\bsad\b/i,
    /\bsadness\b/i,
    /\bunhappy\b/i,
    /\b(?:feeling|feel|am) (?:so |very |really )?(?:down|low|blue)\b(?!\s+(?:on|to|for|of)\b)/i,
    /\bheavy ?hearted\b/i,
    /\bheartbroken\b/i,
    /\bdiscouraged\b/i,
    /\b(?:a )?broken heart\b/i,
    /\bcast down\b/i,
  ],
  verses: [
    { reference: 'Psalms 42:11', quote: 'Why are you cast down, O my soul' },
    { reference: 'Psalms 43:5', quote: 'Why are you cast down, O my soul, and why are you disquieted within me?' },
    { reference: 'Psalms 34:18', quote: 'The LORD is near to the brokenhearted' },
    { reference: 'Psalms 55:22', quote: 'Cast your burden upon the LORD, and He will sustain you' },
    { reference: 'Psalms 23:4', quote: 'your rod and your staff, they comfort me' },
    { reference: 'Psalms 46:1', quote: 'God is our refuge and strength, a very present help in trouble' },
    { reference: 'Matthew 11:28', quote: 'Come to me, all you who are weary and burdened, and I will give you rest' },
    { reference: '2 Corinthians 4:8', quote: 'hard-pressed in every way, but not crushed' },
  ],
}
```

Six of the eight are Psalms, which is what a reader who writes *psalms for when
I am sad* asked for. `2 Corinthians 4:8` and `Psalms 34:18` already appear in
other themes; a reference may repeat **across** themes, never inside one, and
the verifier checks exactly that. Every `quote` was read back from
`cached_translations` (`translation_style = 'theological'`,
`generation_mode = 'auto'`, `ui_language = 'en'`) before it was written:
`scripts/verify-pastoral-index.ts` reports **17 themes, 136 verses, 0 themes
failed**, and it fails on a quote the stored text no longer prints.

### The cue is a gate in both directions

The cues are the brief's narrow list, and the bare adjectives are not cues at
all. Measured one process per question through
`scripts/pastoral-retrieval-probe.ts` (AIV), before and after:

| question | before | after |
| --- | --- | --- |
| `I am sad` | comfort set via `classifierTopicPassage`, note `chosen for a heavy heart` (2,274 ms) | sadness set, note `chosen for sadness and discouragement` (610 ms) |
| `when I am sad` | the same classifier packet (1,027 ms) | the sadness set (385 ms) |
| `I feel sad all the time` | the same classifier packet (1,542 ms) | the sadness set (1,193 ms) |
| `psalms for when I am sad` | `Luke 20:42; Colossians 3:16; Acts 1:20; Ephesians 5:1; Psalms 95:2; Luke 24:44; Ephesians 5:19`, note `that match for psalms` (3,460 ms) | the sadness set (447 ms) |

The after row is the same eight references in both columns' place:
`Psalms 42:11; Psalms 43:5; Psalms 34:18; Psalms 55:22; Psalms 23:4; Psalms 46:1;
Matthew 11:28; 2 Corinthians 4:8`, note
`These are the verses in Scripture chosen for sadness and discouragement.`,
925 characters, passage sha `75983956b98d120d`. The two lexicon hashes move
because the lexicon slice ranks the passage's vocabulary, and the cross-reference
hash moves because the references do. **No model call is involved**: the packet
is byte-identical with `DEEPSEEK_API_KEY=` and `MISTRAL_API_KEY=` empty, and the
note names the cued theme rather than a classified one.

The over-fire brief, measured on real sentences (`matchPastoralThemes` directly,
one process, no packet):

| question | result | verdict |
| --- | --- | --- |
| `down to Egypt` | `(none)` | correct — no feeling frame |
| `low in the ground` | `(none)` | correct |
| `I am grateful` | `(none)` | correct, unchanged |
| `I feel anxious all the time` | `(none)` | correct, unchanged |
| `Why was Satan cast down from heaven?` | `(none)` | correct — third person |
| `What does the Bible say about sadness?` | `(none)` | correct — third person |
| `the walls came down` | `(none)` | correct |
| `I am sad about my marriage` | `['marriage']` | correct — the narrower theme leads |
| `I am sad because I lost my job` | `['poverty']` | correct — the narrower theme leads |
| `I feel sad and lonely` | `['loneliness', 'sadness']` | correct — two clauses, two themes, narrower first |

**One cue was narrowed by measurement, not by taste.** The brief's feeling frame
reached `I am low on cash` — a money question answered with a comfort packet,
exactly the class the brief warns about — so the `down|low|blue` cue carries
`(?!\s+(?:on|to|for|of)\b)`. `I feel down in the dumps` still matches; `I am low
on cash`, `I am down to my last dollar` and `I am down for that` do not.
`tests/services/pastoral-index-sadness.test.ts` pins both directions.

### Nothing else moved

The ten ranking guards and the two controls were run one question per process
and are **byte-identical** on reference, note, passage sha, cross-reference sha
and lexicon sha. Guard #2 (`I feel anxious all the time`) keeps
`1 Corinthians 7:34; Jeremiah 38:19; 1 Samuel 10:2; Joshua 22:24; Isaiah 35:4;
Matthew 6:31; Philippians 4:6; 2 Kings 4:13` and sha `c37ad3086ae95042`; that
`1 Peter 5:7` is in the sadness verse set is irrelevant, because matching is by
cue and `anxious` is not one. `I am grieving`, `I feel hopeless` and
`I feel abandoned` keep `['grief']`, `['despair']` and `['abandonment']` and
their exact packets (`10ec817e1b9a9846`, `12d9b9fcf70fdea7`,
`8ead55b8a486e580`). The arm is still fail-open: a failed curated read falls
through to the lexical plan, pinned by a packet test (`I am discouraged about
the future` answers `Jeremiah 29:11` under `that match for future` when the
curated read errors).

### Found, not fixed

- The cue list is the brief's, so three common spellings still miss:
  `I am downcast` (`\bcast down\b` does not match `downcast`), `I feel a bit
  down` and `I am feeling a bit blue` (the qualifier group is `so|very|really`).
  Each is a candidate for the same widening the other themes received, and each
  is a widening of an affect cue, so it should be measured against the same
  over-fire set before it ships.
- `I feel down to my bones` now misses: the fiscal guard excludes a following
  `to`. The fiscal idiom (`down to my last dollar`) was the measured hijack and
  the bodily idiom was not; the trade is recorded rather than guessed at.
- `psalms for when I am sad` is answered by the pastoral arm, **not** by the
  book arm, so the precedence residual this document recorded at line 85 is
  closed only for questions that carry a sadness cue. A distress with no cue
  (`psalms for when I am up against a wall`) still reaches the lexical plan.

## The three missed spellings (closed 2026-12-13)

`Found, not fixed` above listed three spellings the `sadness` cue missed. Two
cues were widened in place, so the theme still holds **nine** cues:

- feeling frame, before
  `\b(?:feeling|feel|am) (?:so |very |really )?(?:down|low|blue)\b(?!\s+(?:on|to|for|of)\b)`,
  after
  `\b(?:feeling|feel|am) (?:so |very |really |a bit )?(?:down|low|blue)\b(?!\s+(?:on|to|for|of)\b)`
  — the qualifier group gained `a bit`.
- cast down, before `\bcast down\b`, after `\b(?:cast down|downcast)\b` — the
  one-word spelling.

Measured one process per question through `matchPastoralThemes` (AIV, no
packet): `I am downcast`, `I feel a bit down` and `I am feeling a bit blue` now
return `['sadness']`, and `I feel down in the dumps` still does. Every guard in
the table above keeps its classification: `I am low on cash`,
`I am down to my last dollar`, `I am down for that`, `down to Egypt`,
`low in the ground`, `I am grateful`, `I feel anxious all the time`,
`Why was Satan cast down from heaven?`, `What does the Bible say about sadness?`
and `the walls came down` stay `(none)`; `I am sad about my marriage` stays
`['marriage']`, `I am sad because I lost my job` stays `['poverty']`, and
`I feel sad and lonely` stays `['loneliness', 'sadness']`. A second pass put the
new qualifier through the guard itself — `I am a bit low on cash`,
`I am a bit down to my last dollar` and `I am a bit down for that` are `(none)`.

**The `to` trade stands as recorded.** `I feel down to my bones` still misses,
because the `to` guard was not touched. Making it match while keeping
`down to my last dollar` out would need a phrase-specific exception, which is
the guessing this census refused; the miss is pinned as the trade, not as
desired behaviour.

**One residual, measured and unchanged.** The guard excludes `on|to|for|of`,
never `the`, so `down the road` was already read as sadness before this change
(`I feel down the road` → `['sadness']`). The `a bit` widening reaches one more
spelling of that same pre-existing hole (`I am a bit down the road on that`).
Adding `the` to the guard was not measured and is not done here.

The three positives and every guard above are pinned in
`tests/services/pastoral-index-sadness.test.ts` (four new tests). Each was
mutated to show it is live: `cast down` without `downcast`, the qualifier
without `a bit`, and the cue without its fiscal guard each fail their own
assertion. tsc clean, vitest **5,106 tests in 349 files** (+4), lint 57/242
unchanged.
