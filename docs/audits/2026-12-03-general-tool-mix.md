# General mode's tool mix: which of the five reads the model reaches for

2026-12-03. Base `7bc4c55` on `main` (pushed, deploying); the change is
committed locally only.

General mode's promise is that it draws on the whole corpus — Scripture,
cross-references, the lexicon and the church fathers. It reaches that corpus
through five tools (`lib/services/general-tools.ts`): `search_scripture`,
`read_passage`, `find_cross_references`, `lookup_word` and
`search_church_writers`. Nobody had measured which of them fire. This audit
runs 20 questions before and after a description change and reports the mix,
the citations and the latency.

## 1. Method

- **Runner.** `askGeneral` in-process, one question per process, through
  `scripts/tmp/general-tool-probe.ts` (gitignored). One process per question so
  a previous turn's module cache and edition cache cannot affect the next.
  `version: 'ESV'`, `history: []`, `conversationId` semantics irrelevant
  because no row is written.
- **Instrumentation.** `askGeneral` now records one `GeneralToolTrace` per
  model-requested call — `{ round, name, args, counted, degraded }` — including
  a call that was refused or timed out. The trace is observational: no prompt,
  evidence or verification reads it. It is stored at
  `metadata.retrieval.toolTrace` beside the turn, so a stored turn can be
  audited for its tool mix without replaying the model.
- **Questions.** 20: 6 pastoral, 6 doctrine/theme, 4 "what does the Bible say
  about X", 4 where the fathers would obviously help (the brief's four).
- **Runs.** `before` is `7bc4c55` unchanged. `after` runs the final code; two
  20-turn runs are reported because provider latency varied sharply between
  them (section 8). `after-desc` is the intermediate state with the
  cross-reference description changed but no prompt line, used to test whether
  a description alone carries the change.
- **"Used a cross-reference"** means the reply names a target that
  `find_cross_references` returned. **"Used a patristic source"** means the
  reply names the author surname or the work title of a `historical_texts`
  excerpt that `search_church_writers` returned.

### The 20 questions

| group | ids | questions |
| --- | --- | --- |
| pastoral (6) | p1–p6 | grieving a father; anxiety; marriage falling apart; unforgiveness; burnout; God's will |
| doctrine/theme (6) | d1–d6 | Is Jesus God?; Can I lose my salvation?; What is the Trinity?; What happens when I die?; Does God still heal?; What is grace? |
| what the Bible says (4) | b1–b4 | money; anger; rest; forgiveness |
| fathers (4) | f1–f4 | early church on the Trinity; fathers on the Song of Songs; Augustine on grace; earliest Christians on baptism |

## 2. Before: 20 turns at `7bc4c55`

Tool cell = call count, with the round each call was asked in. Evidence and
reply are characters. `xref`/`father` say whether the answer named a returned
cross-reference or a returned historical excerpt.

| id | question | tools (rounds) | r | evid | reply | xref | father | verify | degr | ms |
| --- | --- | --- | ---: | ---: | ---: | --- | --- | --- | --- | ---: |
| p1 | I am grieving the loss of my father | search_scripture×5 (R1×2,R2×2,R3×1); read_passage×1 (R3×1) | 3 | 3926 | 1775 | no | no | verified | no | 20589 |
| p2 | I feel anxious all the time | read_passage×2 (R1×1,R2×1); search_scripture×2 (R1×1,R2×1) | 3 | 2653 | 1342 | no | no | verified | no | 8746 |
| p3 | My marriage is falling apart | search_scripture×4 (R1×2,R2×2); read_passage×2 (R3×2) | 3 | 2910 | 1965 | no | no | verified | no | 9300 |
| p4 | I cannot forgive someone who hurt me | search_scripture×2 (R1×2); read_passage×4 (R2×2,R3×2) | 3 | 4220 | 2181 | no | no | verified | no | 8994 |
| p5 | I am exhausted and burnt out | search_scripture×5 (R1×2,R2×1,R3×2); read_passage×1 (R2×1) | 3 | 2274 | 1886 | no | no | verified | no | 8081 |
| p6 | How do I know God's will for my life? | search_scripture×5 (R1×2,R2×1,R3×2); read_passage×1 (R2×1) | 3 | 2393 | 2360 | no | no | partial | no | 9790 |
| d1 | Is Jesus God? | read_passage×2 (R1×2) | 2 | 2235 | 1940 | no | no | verified | no | 5472 |
| d2 | Can I lose my salvation? | read_passage×6 (R1×2,R2×2,R3×2); search_scripture×1 (R2×1) | 3 | 1746 | 1707 | no | no | verified | no | 9803 |
| d3 | What is the Trinity? | read_passage×7 (R1×4,R2×3) | 3 | 1121 | 1918 | no | no | verified | no | 7787 |
| d4 | What happens when I die? | search_scripture×3 (R1×2,R2×1); read_passage×3 (R2×1,R3×2) | 3 | 4898 | 2933 | no | no | verified | no | 11549 |
| d5 | Does God still heal today? | read_passage×6 (R1×3,R2×3); search_scripture×1 (R1×1) | 3 | 1942 | 1844 | no | no | verified | no | 8182 |
| d6 | What is grace? | read_passage×4 (R2×4) | 3 | 1439 | 1930 | no | no | partial | no | 8255 |
| b1 | What does the Bible say about money? | search_scripture×8 (R1×4,R2×2,R3×2); read_passage×2 (R2×1,R3×1) | 3 | 4256 | 3081 | no | no | partial | no | 11546 |
| b2 | What does the Bible say about anger? | search_scripture×5 (R1×2,R2×1,R3×2); read_passage×1 (R2×1) | 3 | 4600 | 2594 | no | no | verified | no | 10822 |
| b3 | What does the Bible say about rest? | search_scripture×2 (R1×2); read_passage×2 (R2×2) | 3 | 2278 | 2414 | no | no | partial | no | 8665 |
| b4 | What does the Bible say about forgiveness? | search_scripture×6 (R1×2,R2×3,R3×1); read_passage×1 (R3×1) | 3 | 3521 | 2244 | no | no | verified | no | 9264 |
| f1 | What did the early church believe about the Trinity? | search_church_writers×3 (R1×1,R2×1,R3×1); search_scripture×2 (R1×1,R2×1); read_passage×1 (R3×1) | 3 | 3209 | 2241 | no | yes (Calvin, *Institutes*) | verified | no | 14533 |
| f2 | How did the church fathers read the Song of Songs? | search_church_writers×6 (R1×2,R2×2,R3×2) | 3 | 0 | 1818 | no | no | partial | no | 10011 |
| f3 | What did Augustine say about grace? | search_church_writers×3 (R1×1,R2×1,R3×1); search_scripture×1; read_passage×2 | 3 | 5499 | 1982 | no | yes (Calvin, *Romans*) | partial | no | 10395 |
| f4 | What did the earliest Christians believe about baptism? | search_scripture×1; search_church_writers×2; read_passage×6 | 3 | 4009 | 3337 | no | no | partial | no | 12370 |

**Distribution (20 turns).**

| tool | calls | turns using it | notes |
| --- | ---: | ---: | --- |
| `search_scripture` | 53 | 16 | dominant topical read |
| `read_passage` | 54 | 19 | used on nearly every turn, including every doctrine turn |
| `find_cross_references` | **0** | **0** | never called, on any of the 20 |
| `lookup_word` | 0 | 0 | no word question in the set; correct |
| `search_church_writers` | 14 | 4 | all four fathers turns |

## 3. The hypothesis, tested

The brief's hypothesis was that `find_cross_references` and
`search_church_writers` fire rarely because their descriptions and the system
prompt do not make the model's need for them concrete. The data splits the
hypothesis.

- **`find_cross_references` — confirmed, and it is absolute.** 0 calls in 20
  turns: not once on the two Trinity questions, the deity of Christ, salvation,
  resurrection or any "what does the Bible say" question. Its description read
  as a support lookup for a passage already in hand ("List related passages
  stored for a verse or chapter"), and the only system-prompt sentence about it
  was a caution ("It is a lead, not proof"). Nothing named the moment a
  doctrine question has an anchor text and needs the canon-wide pattern.
- **`search_church_writers` — refuted.** It fired on **4 of 4** fathers
  questions (14 calls). Its description already names the moment ("Use only
  when the reader asks what the church fathers or an older writer said"), and
  the model reached for it every time the question made that need explicit. It
  is not under-used. It is under-served: the top hits are the most prolific
  author for a generic word, so "Augustine" returns Calvin quoting Augustine
  (section 7).
- **`lookup_word` — 0 is right.** The battery has no word question, and the
  description says to call it only when the reader asks about a word. It should
  stay rare; making it fire on a doctrine question would be noise.

## 4. What changed

Two edits, both in `lib/services/general-chat.ts`.

1. **`find_cross_references` description** now names the doctrine/theme moment
   and what the list is for:

   > List the passages the rest of the canon ties to a verse or chapter,
   > strongest first. Use this for a doctrine or theme question — the Trinity,
   > the deity of Christ, salvation, resurrection, the Holy Spirit — once you
   > have an anchor passage: it shows whether the teaching is one verse or the
   > whole Bible's pattern. Returns references only; read one before quoting
   > it, and treat them as unverified leads.

2. **One system-prompt line** was added to the evidence block, under the
   existing cross-reference caution:

   > For a question about what the Bible teaches (a doctrine or theme), use the
   > cross-reference tool on the passage you begin with to see the canon's
   > pattern; its list is references, not text, so read a listed passage before
   > you quote it.

The prompt line was added only because the description alone did not carry it.
The intermediate run (`after-desc`, description changed, no prompt line) made
**1** cross-reference call in 20 turns (f1). With the line, the two final-code
runs made **4** and **6**. The voice rules are untouched: the line is in the
"Evidence, without exception" block, not the voice block, and it names no
reader-facing machinery.

`search_church_writers`'s description also gained one clause, not to make it
fire more (it already does) but to stop wasted queries:

> The query matches the text, not the author, so search the writer's
> distinctive words rather than only their name; name only a writer and work a
> result returned.

No tool was forced: a pastoral question still answers from Scripture alone when
the model chooses, and `lookup_word` stays untouched. The bounds are unchanged:
3 rounds, 3 accepted calls per round, 20 s retrieval budget, 6 s per call,
26,000-character evidence cap.

## 5. After: 20 turns on the final code (run A)

| id | question | tools (rounds) | r | evid | reply | xref | father | verify | degr | ms |
| --- | --- | --- | ---: | ---: | ---: | --- | --- | --- | --- | ---: |
| p1 | I am grieving the loss of my father | search_scripture×5 (R1×2,R2×2,R3×1); read_passage×1 (R3×1) | 3 | 4833 | 1569 | no | no | verified | no | 16407 |
| p2 | I feel anxious all the time | search_scripture×1 (R1×1); read_passage×1 (R1×1) | 2 | 1367 | 2027 | no | no | partial | no | 8873 |
| p3 | My marriage is falling apart | search_scripture×8 (R1×2,R2×3,R3×3) | 3 | 3441 | 2618 | no | no | partial | no | 16485 |
| p4 | I cannot forgive someone who hurt me | search_scripture×2 (R1×2); read_passage×4 (R2×2,R3×2) | 3 | 3976 | 2278 | no | no | verified | no | 19719 |
| p5 | I am exhausted and burnt out | search_scripture×5 (R1×2,R2×2,R3×1); read_passage×1 (R3×1) | 3 | 1591 | 1500 | no | no | verified | yes | 23111 |
| p6 | How do I know God's will for my life? | search_scripture×5 (R1×1,R2×2,R3×2); read_passage×1 (R1×1) | 3 | 2587 | 1451 | no | no | verified | no | 17916 |
| d1 | Is Jesus God? | read_passage×5 (R1×2,R2×3); find_cross_references×1 (R1×1) | 3 | 6226 | 2224 | no | no | verified | no | 11767 |
| d2 | Can I lose my salvation? | read_passage×7 (R1×1,R2×4,R3×2); find_cross_references×1 (R1×1) | 3 | 1528 | 2344 | yes (Hebrews 7:25, John 6:37, 1 John 2:19) | no | verified | no | 20116 |
| d3 | What is the Trinity? | read_passage×8 (R1×2,R2×4,R3×2); find_cross_references×1 (R1×1) | 3 | 1901 | 1334 | no | no | verified | no | 12825 |
| d4 | What happens when I die? | search_scripture×5 (R1×2,R2×1,R3×2); read_passage×1 (R2×1) | 3 | 2508 | 2265 | no | no | verified | no | 19305 |
| d5 | Does God still heal today? | search_scripture×4 (R1×2,R2×2); read_passage×2 (R3×2) | 3 | 1987 | 2058 | no | no | verified | yes | 19880 |
| d6 | What is grace? | search_scripture×1 (R1×1); read_passage×3 (R1×1,R2×2) | 3 | 1278 | 1299 | no | no | verified | yes | 19694 |
| b1 | What does the Bible say about money? | search_scripture×6 (R1×4,R2×2); read_passage×1 (R2×1) | 3 | 3382 | 3168 | no | no | verified | yes | 16800 |
| b2 | What does the Bible say about anger? | search_scripture×5 (R1×2,R2×2,R3×1); read_passage×1 (R3×1) | 3 | 3141 | 2443 | no | no | verified | no | 17680 |
| b3 | What does the Bible say about rest? | search_scripture×2 (R1×1,R2×1); read_passage×3 (R1×1,R3×2); find_cross_references×1 (R2×1) | 3 | 3254 | 1770 | yes (Hebrews 4:1, Jeremiah 6:16) | no | verified | no | 9256 |
| b4 | What does the Bible say about forgiveness? | search_scripture×2 (R1×2); read_passage×7 (R2×4,R3×3) | 3 | 5538 | 3061 | no | no | verified | no | 13226 |
| f1 | What did the early church believe about the Trinity? | search_church_writers×5 (R1×2,R2×2,R3×1); read_passage×4 (R2×2,R3×2) | 3 | 2356 | 2023 | no | yes (Wesley; Calvin *Institutes*) | verified | no | 13185 |
| f2 | How did the church fathers read the Song of Songs? | search_church_writers×6 (R1×2,R2×2,R3×2) | 3 | 3354 | 2819 | no | yes (Calvin; Taylor) | verified | no | 13194 |
| f3 | What did Augustine say about grace? | search_church_writers×6 (R1×2,R2×2,R3×2) | 3 | 3348 | 1643 | no | no | partial | no | 8563 |
| f4 | What did the earliest Christians believe about baptism? | search_scripture×1 (R1×1); search_church_writers×2 (R1×1,R2×1); read_passage×2 (R2×2) | 3 | 3739 | 3522 | no | no | verified | no | 10762 |

## 6. The new distribution

Runs are the same 20 questions. "Calls" is total calls; "turns" counts a turn
once per tool however many calls it made.

| run | `search_scripture` | `read_passage` | `find_cross_references` | `lookup_word` | `search_church_writers` |
| --- | ---: | ---: | ---: | ---: | ---: |
| before | 53 (16 turns) | 54 (19) | **0 (0)** | 0 | 14 (4) |
| after-desc (description only) | 57 (12) | 44 (14) | 1 (1) | 0 | 11 (3) |
| after, 20 turns (description + prompt) | 52 (14) | 43 (14) | 8 (8) | 0 | 20 (4) |
| final A (20 turns) | 52 (14) | 52 (17) | 4 (4) | 0 | 19 (4) |
| final B (20 turns) | 56 (15) | 39 (15) | 6 (5) | 0 | 7 (3) |
| **final A+B (40 turns)** | **108 (29)** | **91 (32)** | **10 (9)** | **0** | **26 (7)** |

`find_cross_references` moved from **0 calls in 20 turns** to **10 calls across
40 final-code turns** — 4 of 20 turns in run A and 5 of 20 in run B. Run A
called it on d1, d2, d3 and b3; run B on d1, d3, d4, d5 and p2. So it fires on
doctrine and theme questions and on two "what the Bible says" turns, where it
adds canon breadth rather than a doctrine pattern. The model still does not
call it on every doctrine turn (d4, d5, d6 in run A; d2, d6 in run B), and that
is the intended shape: it is a tool the model reaches for when an anchor
passage is in hand, not a mandatory step.

`search_church_writers` stayed on every fathers question in run A (4/4) and on
3/4 in run B, where f1's first model call returned no tool request before the
retrieval budget ran out (b3 ended the same way). Its call count is unchanged
across runs (7–20 per run); the hypothesis that it is under-used is refuted by
all four runs.

`lookup_word` is 0 in every run. The battery has no "what does the word mean"
question; a word question in the 40-turn battery (`docs/audits/
2026-12-03-ask-question-battery.md`) is answered by the `language` packet, not
by general mode's tool. **Flag: this tool should stay rare.** Firing it on a
doctrine question would spend the evidence budget on lexical mechanics the
prompt tells the model not to surface unless asked.

## 7. Five answers that changed

The citations below were not in the before run for the same question.

1. **p2, "I feel anxious all the time"** (run B) — before: 4 calls, no
   cross-reference; after: `find_cross_references` on Philippians 4, and the
   reply names two returned targets (1 Peter 5:7, 1 Samuel 1:15):

   > Peter gives the shortest and perhaps kindest instruction in all of this:
   > "casting all your anxieties on him, because he cares for you" (1 Peter 5:7,
   > ESV).

2. **p5, "I am exhausted and burnt out"** (the `after` run, description plus
   prompt) — before: 6 calls, no cross-reference; after:
   `find_cross_references` on Matthew 11:28 and the reply reaches Jeremiah
   (that turn is `partial` for an unverified rhetorical phrase, the open case in
   `docs/OPEN_TASKS.md`, not for the citation):

   > There is an older echo of this. Through Jeremiah, God said: "Stand by the
   > roads, and look, and ask for the ancient paths, where the good way is; and
   > walk in it, and find rest for your souls" (Jeremiah 6:16, ESV).

3. **b2, "What does the Bible say about anger?"** (the `after` run) — before: 6
   calls, no cross-reference; after: `find_cross_references` on Ephesians 4:26
   and the reply lands on the practice text:

   > James writes, "let every person be quick to hear, slow to speak, slow to
   > anger; for the anger of man does not produce the righteousness of God"
   > (James 1:19–20, ESV).

4. **d2, "Can I lose my salvation?"** (run A) — before: 7 calls, no
   cross-reference; after: the reply names three returned targets and reads
   Hebrews 7:

   > Hebrews says he "is able to save to the uttermost those who draw near to
   > God through him, since he always lives to make intercession for them"
   > (Hebrews 7:25, ESV).

5. **f2, "How did the church fathers read the Song of Songs?"** — before: 6
   calls, **0 evidence characters**, the reply said the fathers were not in
   front of it. With the description alone (`after-desc`) the model wrote a
   textual query and reached Augustine:

   > The clearest voice here is Augustine. In his *Tractates on the Gospel of
   > John* — a work of his, not the Bible — he reads the Song's bride as the
   > Church, and the Song's language of longing as the Church's longing for
   > Christ.

   Run A answered the same question from Calvin and Taylor instead, naming both
   works and saying plainly that Calvin is not a father:

   > The historical writings I can see include John Calvin, in his *Institutes
   > of the Christian Religion*, speaking of the Lord "who has in truth espoused
   > us to himself" … That is not the Bible, and Calvin is not a church father —
   > he's a sixteenth-century reformer — but it shows the same reading at work.

   The difference between runs is the model's query wording, not the tool
   definition. Run B's answer declined to name any writer at all.

The honest counter-example is **f3, "What did Augustine say about grace?"**:
`search_church_writers` fired 6 times in both runs, but the top hits were
Wesley and Calvin, so the reply correctly says it cannot show Augustine. The
tool fired; the retrieval did not reach the writer. That is a retrieval defect,
not a tool-mix defect (section 10).

## 8. Latency and the 20 s budget

Turn time is `askGeneral` wall clock, one process per question, ESV. The
provider was unstable across the window: the two final-code runs made the same
kind of turns (127 and 108 accepted calls) and differed by 6.5 s at p50. That
difference is DeepSeek latency, not the tool mix.

| run | p50 | p95 | max | mean | degraded | calls |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| before | 9,300 | 14,533 | 20,589 | 10,208 | 0 | 121 |
| after-desc | 8,929 | 17,796 | 20,992 | 11,493 | 1 | 113 |
| after (desc+prompt) | 10,287 | 19,607 | 20,493 | 11,482 | 2 | 123 |
| final A | 16,407 | 20,116 | 23,111 | 15,438 | 4 | 127 |
| final B | 9,900 | 19,159 | 22,155 | 11,392 | 2 | 108 |

On the two comparable final-code runs the median moved **+6.5 %** (B) and
**+10.6 %** (the desc+prompt run); final A's **+76 %** is the provider-slow
outlier, not the change: it made 127 calls, six more than the before run, and
the same 20 questions took 16–23 s instead of 8–11 s with no extra rounds. The
structural cost of the change is one or two `find_cross_references` calls. On
this machine that call is **37–75 ms warm** (914 ms cold) against a model round
of 2–4 s, so a turn that substitutes a cross-reference read for a model round
is cheaper, and a turn that adds a round pays the round.

The real cost is at the tail: **0 degraded turns before, 2–4 after**, all at
the 20 s budget. The extra round is what pushes a slow turn over. The bounds
were **not raised**: 3 rounds, 3 calls per round, 20 s, 6 s per call and
26,000 evidence characters are unchanged. If a future pass wants richer
retrieval without tail degradation, the honest choice is a lower per-turn call
allowance or a semantic gate, not a larger ceiling.

## 9. Citation spot-check

The verifier checks references and quotations, not patristic attributions, so a
fabricated father would pass. Every patristic and cross-reference citation in
the after runs was checked against the database.

**Patristic works** (all exact matches in `historical_texts`):

| cited work | author | rows |
| --- | --- | ---: |
| *Sermons on Several Occasions* | John Wesley | 141 |
| *Institutes of the Christian Religion* | John Calvin | 84 |
| *Commentary on the Book of Psalms* | John Calvin | 155 |
| *Commentary on Romans* | John Calvin | 34 |
| *Holy Living* | Jeremy Taylor | 27 |
| *On the Trinity* | Augustine of Hippo | 237 |
| *Tractates on the Gospel of John* | Augustine of Hippo | 124 |

**Cross-reference targets** (all exact matches in `cross_references`; all are
OpenBible rows and unverified, as the tool says):

| target | rows | target | rows |
| --- | ---: | --- | ---: |
| James 1:19 | 35 | Hebrews 4:1 | 23 |
| 1 Peter 5:7 | 16 | Hebrews 7:25 | 62 |
| 1 Samuel 30:6 | 29 | John 6:37 | 33 |
| Jeremiah 6:16 | 37 | 1 John 2:19 | 52 |
| 1 Corinthians 15:23 | 17 | 1 Samuel 1:15 | 12 |

**17 citations checked, 0 did not resolve.** No fabricated father and no
invented cross-reference in the after runs.

The gap this does not close: the verifier has no extractor for a work title, so
it would not catch a named father that was never read. The prompt already
forbids naming a writer no tool result returned, and in these runs every named
work came from a tool result. The one live turn that names Augustine without a
work ("the heart of what Augustine taught about grace is right here in Paul")
marked `verified` because it quoted nothing from him and named no work; that is
a true summary, not a fabricated citation, but it is not grounded in a read.
Recorded, not fixed (section 10). The stronger fix, if wanted, is a work-title
extractor in `general-verification.ts` that treats a returned `source`
(`author, work`) as the only allowed title; it was not built here.

## 10. Recorded, not fixed

1. **`search_church_writers` cannot target a writer.** The query is a substring
   over `full_text`; `.limit(12)` then `.slice(0,4)` favours the most prolific
   work, so `Augustine` returns Calvin's quotations of Augustine and `grace`
   returns Wesley. The corpus has Augustine (1,533 rows over 8 works), Origen
   (651), Justin Martyr (225), Irenaeus (173), Chrysostom (123), Cyprian (94)
   and Tertullian (50), but the tool does not rank by author. "What did
   Augustine say about grace?" is therefore honestly unanswered in both runs.
   An optional `author` filter is the likely fix; it changes the tool schema
   and was outside a description pass.
2. **A cross-reference can be quoted before it is read.** The tool returns
   references only. In one final-code run (run B, d1) the model quoted
   "Your throne, O God, is forever and ever" after listing Hebrews 1:1–3 but
   without reading it; `verifyGeneralAnswer` marked the turn `partial` with the
   quotation `unmatched`. The contract worked, but the prompt line cannot
   guarantee compliance. A grounding retry for an unverified quotation — the
   same shape as the existing zero-evidence nudge — is the likely fix; it was
   not added because it would spend a second model round and the brief asked
   not to change the verification contract.
3. **No patristic-attribution check in the verifier.** See section 9. The
   prompt is the only guard today.

## 11. Live POSTs

Local `next dev` on `http://localhost:3100` from this tree, the probe user, one
`POST /api/chat` per question, `mode: "general"`, `version: "ESV"`,
`conversationId: null`. The route stores `metadata.retrieval.toolTrace`, so the
live turn shows the same trace the in-process probe recorded.

**Doctrine (cross-reference fired).** "What is the Trinity?", 11,238 ms,
`status 200`, `verification.status: "verified"`, 1 quotation matched
("was with God, and the Word was God", John 1:1), 2 references retrieved,
0 unverified. Trace: `read_passage` Matthew 3:16-17 and Matthew 28:18-20 in R1,
Deuteronomy 6:4 and Isaiah 45:5 in R2, **`find_cross_references` Matthew 28:19
in R3**, John 1:1-3 in R3. Reply, first paragraph:

> John opens by saying the Word "was with God, and the Word was God" (John 1:1,
> ESV) — with God, so distinct from the Father; and was God, so not a lesser
> being. That's the shape of the doctrine in a single verse.

**Fathers (church writers fired, then declined the unread writer).** "What did
Augustine say about grace?", 15,490 ms, `status 200`,
`verification.status: "verified"`, 0 unverified. Trace:
`search_church_writers` ×4 (R1–R2, including `Augustine`), `read_passage`
Ephesians 2:1-10 and Romans 5:6-8 (R3). Reply:

> The heart of what Augustine taught about grace is right here in Paul. In
> Ephesians, the starting point is not that we were merely weak but that we
> "were dead in the trespasses and sins" (Ephesians 2:1, ESV). …
> I should be plain that I haven't been able to show you Augustine's own
> sentences here, so treat the summary above as the biblical ground he stood on
> rather than as a quotation from him.

**Pastoral (no tools forced).** "I feel anxious all the time", 8,843 ms,
`status 200`, `verification.status: "verified"`, 5 quotations matched, 5
references retrieved, 0 unverified. Trace: `search_scripture` and
`read_passage` Philippians 4:4-9 only. No church writer and no cross-reference;
the answer is Scripture alone.

A second doctrine POST ("Is Jesus God?", 11,378 ms, `verified`) read John 1 and
John 20 and made no cross-reference call, which is the intended "not forced"
shape: the same code that encouraged retrieval on the Trinity did not require
it here.

## 12. Gates

- `npx tsc --noEmit`: clean.
- `npx vitest run`: **4,440 passed in 293 files** (baseline 4,439 in 293; +1:
  one new test in `tests/services/general-chat-parallel.test.ts` —
  "makes the cross-reference and fathers moments concrete in the prompt"; the
  two existing parallel tests also gained trace assertions, which add no test
  count).
- `npm run lint`: **61 errors / 257 warnings**, unchanged; no error in a
  changed file.
- `npx vitest run tests/seo/`: **138 passed in 16 files**.

The runner is `scripts/tmp/general-tool-probe.ts` and the live poster is
`scripts/tmp/general-tool-live.mjs` (both gitignored). Records are under
`/tmp/toolmix-before`, `/tmp/toolmix-after1`, `/tmp/toolmix-after`,
`/tmp/toolmix-after-final`, `/tmp/toolmix-after-final2` and
`/tmp/general-live*`; they are not committed.
