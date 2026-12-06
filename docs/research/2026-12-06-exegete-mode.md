# Exegete: a verified evidence-list mode for Ask

**Prepared 2026-12-06 on branch `exegete/ask-mode` at `d048663`.** Every number
below was measured against the live Supabase corpus (`quxkresmbyfgfzaemadj`)
from this worktree, one question per process, with the tree state and file
shasums printed at the moment of each run. The reproduction commands are in
§7. No product code was changed; no migration was applied.

**Dated correction, 2026-12-06, after the design was accepted.** Two findings
below were acted on the same day, and the text that follows is the measurement
that justified them, not a description of the current tree:

- **The verifier now refuses `verified` with an unchecked tail.** The defect the
  "short answer" calls the most important thing to fix — 24 of 34 references
  checked and `status: 'verified'` anyway — was closed in `7c4068d` on main,
  before the mode was built. `verifyGeneralAnswer` extracts every claim first,
  counts those past the 24/16 caps in `unchecked`, and returns `verified` only
  when `unverified` **and** both `unchecked` counts are zero. The caps are
  unchanged and remain a cost bound. §5's "the `status` must be changed so that
  an unchecked row cannot produce `verified`" is therefore **already done**, not
  pending; the Exegete table still stops being prose, because a structural
  table is the better answer, not because the verifier is dishonest.
- **`fulfillment` is now vacant: 0 rows, not six.** The six generated rows
  (§2.1) were reclassified to `thematic` without data loss on 2026-12-06, and
  the generator can no longer emit the type at all — `fulfillment` is reserved
  for `source = 'curated'` rows and a model that claims it is stored `thematic`
  with its reason in `notes`. The cause was also removed: `getCrossReferences`
  used to persist every generated row from a read, so page views and crawls
  mutated the corpus; that split landed in `8a45e5e`. Measured after both
  changes: `fulfillment` **0**, `source = 'curated'` **0**, `cross_references`
  **341,057**. Evidence: `docs/audits/2026-12-06-fulfillment-connection-type.md`
  and `tests/services/cross-reference-read-no-write.test.ts`.

The consequence for this design is unchanged and slightly stronger: the corpus
sources the checklist's **text and pairings**, but it encodes no
prophecy → fulfilment relation, so a curated index is required rather than a
query.

## The short answer

- **The feature is worth building, but not as "general mode with a bigger
  budget".** Measured: raising the general loop to 9 rounds / 5 calls per round
  / 90 s / 4,000 output tokens produced **3 rounds, 4 tool calls and a shorter
  answer** (2,755 characters) than the shipped 3-round run (3,438). The model
  self-limits; it does not want to enumerate. What is missing is an **output
  contract that is a table**, not more rounds.
- **The corpus can source the checklist's text, and most of its pairings, but
  it does not encode prophecy → fulfilment.** `cross_references` has
  **341,062** rows and exactly **six** `connection_type = 'fulfillment'` rows —
  all written on 2026-12-06 by app probing, all `api_generated`, all
  `verified = false`, and none a prophecy/fulfilment relation (§2.1). There is
  no prophecy column anywhere in the schema.
- **A 17-row checklist built from the corpus measured 0.57 s, 34/34 references
  read, **16/17 pairings joined by a real cross-reference row**, zero model
  calls.** A single 0.3 s compose call
  turned it into a faithful table that named no reference outside the evidence.
- **The shipped verifier could not honestly certify that table as it stands.**
  It checked **24 of 34 references and 2 of 34 quotations** and returned
  `status: 'verified'`, because the caps at `general-verification.ts:355,370`
  silently stop at 24 and 16. This was the most important thing the design had
  to fix, and the fix is structural rather than a larger cap. **Fixed on
  2026-12-06 (`7c4068d`), before the mode was built** — see the dated
  correction at the top of this document; the measurement is history, and a
  table of this size now returns `partial` with `unchecked.references: 10`.

---

## 1. What actually binds depth today

The Ask turn is `app/api/chat/route.ts` → `runTurn`. `mode === 'general'` calls
`askGeneral` (`lib/services/general-chat.ts`); the other three modes call
`buildStudyPacket` and one prompt (`lib/services/study-chat.ts`). The relevant
bounds are all in `general-chat.ts`:

| constant | value | file:line | what it does |
| --- | ---: | --- | --- |
| `GENERAL_MAX_ROUNDS` | 3 | `general-chat.ts:30` | model turns that may ask for tools |
| `GENERAL_TOOL_CALLS_PER_ROUND` | 3 | `general-chat.ts:31` | accepted calls per round (`:509`) |
| `GENERAL_TOOL_BUDGET_MS` | 20,000 | `general-chat.ts:32` | whole retrieval phase |
| `GENERAL_TOOL_TIMEOUT_MS` | 6,000 | `general-chat.ts:33` | one tool call |
| `GENERAL_FINAL_TIMEOUT_MS` | 25,000 | `general-chat.ts:34` | final answer |
| `GENERAL_TOTAL_EVIDENCE_CAP` | 26,000 chars | `general-chat.ts:35` | evidence pushed into context |
| final `maxTokens` | 1,600 | `general-chat.ts:638,645` | answer length |
| verifier reference cap | 24 | `general-verification.ts:355` | references examined |
| verifier quotation cap | 16 | `general-verification.ts:370` | quotations examined |
| `SEARCH_RESULT_LIMIT` | 8 | `general-tools.ts:42` | verses per search |
| `CROSS_REFERENCE_LIMIT` | 8 | `general-tools.ts:46` | references per cross-ref call |
| `READ_VERSE_TEXT_CAP` | 3,500 | `general-tools.ts:45` | one read's text |

`STUDY_MODES` is `['general', 'study', 'prepare', 'language']`
(`study-context.ts:46`), the request enum is `z.enum(STUDY_MODES).default('general')`
(`app/api/chat/route.ts:26`), and the packet branch is `if (mode === 'general')`
(`app/api/chat/route.ts:175`).

### Which of those stop a checklist, and which are innocent

**Binding, in order of importance:**

1. **The prose output contract.** This is the real binder. `GENERAL_SYSTEM_PROMPT`
   asks for "plain, warm language and short paragraphs", forbids headings unless
   the reader asks for a list, and the final answer is capped at 1,600 tokens.
   The model writes an essay about the shape of the answer. Measured with the
   wide budget (§3), giving it 9 rounds, 5 calls per round and 4,000 output
   tokens changed nothing: it used 3 rounds and wrote 2,755 characters.
2. **The 9-call ceiling.** `3 × 3 = 9` accepted tool calls. Each
   `read_passage` reads **one** reference (`general-tools.ts:446-508`), each
   `search_scripture` returns at most **8** verses (`general-tools.ts:42`), and
   each `find_cross_references` returns at most **8 references with no text**
   (`general-tools.ts:46,513`). A 17-pair checklist needs 34 texts; nine reads
   cannot reach them. Measured baseline: 8 passages read.
3. **`maxTokens: 1600`** if the model is asked to write the table as prose.
   The 3,438-character baseline is ~860 tokens; a 17-row table with two ~150-char
   texts per row is ~6,000+ characters before commentary, so 1,600 tokens
   truncates it. Under the recommended structured-table design this cap is
   **innocent**, because the prose is short.
4. **The verifier's 24 / 16 caps.** They do not stop retrieval; they stop
   *honest certification*. A 17-row table has 34 references and 34 quotations.
   Measured: `checked: { references: 24, quotations: 2 }`, `status: 'verified'`,
   `unverified: []`. Ten references and thirty-two quotations were never
   examined and the status still says verified.
5. **`GENERAL_TOOL_BUDGET_MS = 20 s`** in practice: the baseline used 11.9 s for
   three rounds. It leaves little room for a fourth round, but the wide run
   showed the model does not ask for one.

**Innocent at this size:**

- `GENERAL_TOOL_TIMEOUT_MS = 6 s`: the measured reads were 99–331 ms.
- `GENERAL_FINAL_TIMEOUT_MS = 25 s`: never approached; the token cap is reached
  first.
- `GENERAL_TOTAL_EVIDENCE_CAP = 26,000 chars`: a 17-row table is ~5,000
  characters of verse text, so it binds only around 90–100 rows or when whole
  chapters are read.
- The streaming TTFT budget: not relevant to a table assembled before the final
  prose call.

**The measured conclusion:** depth is not a constant to raise. It is a retrieval
shape (batch reads, not one call per reference) plus an output shape (rows, not
paragraphs). Both are absent today, and neither is fixed by turning a knob.

---

## 2. What the corpus can and cannot supply

All counts read live on 2026-12-06 through the app's own `corpusClient()`
pattern.

### 2.1 `cross_references` has no prophecy → fulfilment relationship

**341,062 rows**, re-measured later the same day with
`{ count: 'exact', head: true }`. Distinct `connection_type`:

| value | rows |
| --- | ---: |
| `thematic` | 341,040 |
| `parallel` | 13 |
| `allusion` | 3 |
| `fulfillment` | **6** |

- `source`: `openbible` 340,613; `api_generated` 449.
- `verified = true`: **0** rows. All 341,062 are `verified = false`.
- Only **450** rows carry `source_text`/`target_text`; the other 340,612 are
  references without text.
- **None of the six `fulfillment` rows is a prophecy/fulfilment relation.** All
  six are `source = api_generated`, all were written on 2026-12-06 by app
  probing of `/api/research`, and all but the first answer the same passage:

  | created (UTC) | source → target |
  | --- | --- |
  | 06:28:07 | `John 3:16` → `Revelation 21:4` |
  | 06:52:23 | `Psalms 23:1` → `John 10:11` |
  | 06:52:23 | `Psalms 23:1` → `John 10:14` |
  | 06:52:23 | `Psalms 23:1` → `1 Peter 2:25` |
  | 06:52:23 | `Psalms 23:1` → `Hebrews 13:20` |
  | 06:52:23 | `Psalms 23:1` → `Revelation 7:17` |

  "The LORD is my shepherd" is not a prediction, and John 3:16 → Revelation 21:4
  pairs two fulfilments of a promise neither of them makes. Treat the effective
  count as **zero**, and treat the type as carrying no trustworthy data at all.

  **Why they exist, and the defect behind them.** The generator at
  `lib/services/bible-data-service.ts:3505` offers five connection types in its
  prompt with no definition of `fulfillment` and no requirement that one side
  predict the other, and `mapConnectionType` (`:3699`) then accepts any string
  containing `fulfill` or `prophecy`. A model asked for cross-references to
  Psalm 23:1 will reach for the good-shepherd passages and promote shared
  imagery to prophecy when the prompt permits it. The first row of the table was
  produced by the probe run two minutes before the original measurement and the
  other five by the reader-surface sweep's `/search` probe; both were ordinary
  application code paths, not a test fixture. A later fix must either remove
  `fulfillment` from the generated set or gate it behind a check the server can
  make, and reclassify these six to `thematic`.

  **A measurement lesson.** An earlier pass counted `connection_type` by reading
  `.select('connection_type')` and tallying the response, which reported 978
  `thematic` rows. PostgREST served only its first 1,000 rows; the true value is
  341,040. Any count in this document must use `{ count: 'exact', head: true }`.

The OpenBible rows *do* contain the raw lead material — `Isaiah 53:5` points at
`1 Peter 2:24-25` and `Romans 4:25`; `Micah 5:2` at `Matthew 2:6`; `Isaiah 7:14`
at `Luke 1:31`; `Zechariah 9:9` at `Mark 11:7` — but every one is
`connection_type = 'thematic'`, `verified = false`, with no location or time.

### 2.2 No schema column names prophecy, fulfilment, messiah, typology or promise

I scanned all **92** tables in the PostgREST schema for a column matching
`prophec|fulfil|messiah|typolog|promise`: **no matches**. There is no
prophecy/typology/timeline table. The only tables that come close are empty:
`thematic_connections` **0**, `cosmic_cross_references` **0**,
`cosmic_temporal_development` **0**, `instant_answers` **0**, `scholar_works`
**0**. `thematic_dictionary` has 26 terms and `thematic_relationships` 14 edges;
neither is about prophecy.

### 2.3 The "where and when" surface is sparse and attaches to events, not promises

- `biblical_events`: **60 rows** with `event_name`, `event_type`,
  `approximate_year`, `year_range_start/end`, `place_id`, `coordinates`,
  `book_references`. It includes the birth of Jesus (`c. -5`), baptism (`27`),
  crucifixion (`30`), resurrection (`30`) and Pentecost (`30`), each with a
  place id.
- `biblical_places`: **59 rows** with name, country, coordinates.
- `historical_contexts`: 15 rows of period background, not a verse index.

So a "when" exists for the incarnation events and not for the promises. Of the
17 rows in §3, only **5** could take a place and time from `biblical_events`
(birth, crucifixion ×3, resurrection); **6** had to be labelled as a later
reader's identification and **6** are "not stated in the text". This is the
honest answer to the owner's "where and when": the corpus can say *where and
when the fulfilment events happened* for a handful of rows, and for the rest it
must say that the text does not attach a place or a time.

**A found defect in the map.** My first prototype attached the `The birth of
Jesus` event (place: Bethlehem) to the *virgin conception* row and printed
"Bethlehem" for it, which contradicts Luke 1:26 (Nazareth). The corpus place
belongs to an **event**, not to a claim; a broad event hint is enough to
mislabel a nearby row. The design therefore carries a per-cell provenance
label, and the prototype was corrected to leave the conception row as a reader
identification.

### 2.4 `historical_texts`

**10,440 rows, 42 authors, 79 works.** It is a public-domain library of Christian
writers (Augustine, Athanasius, Anselm, Cassian, Gregory, Calvin, Owen, …). It
can comment on messianic reading, but it is not Scripture and it has no
prophecy index. It is useful for a "how the church read this" column, not for
the "where and when" columns.

It does discuss fulfilment, and the document counts say so: a `full_text ilike`
scan finds **1,226 rows** matching `fulfil`, **673** `fulfilled`, **497**
`prophecy`, **214** `anointed`, **141** `messiah`. (`fulfil` is a prefix of
`fulfilled`, so the 1,226 contains the 673.) That is enough to cite a writer
beside a row; it is not an index of which promise a writer thought was
fulfilled where.

### 2.5 An uncurated cross-reference lead is mostly noise

The pairing cannot be "take the first `cross_references` row for this verse".
`strength` over all 341,045 edges is **weak 222,255 (65 %), moderate 114,180
(33 %), strong 4,610 (1.4 %)**, `null` 0. A messianic promise is not
better-served than the corpus average:

- `Isaiah 7:14` has **18** outgoing targets: **6 weak, 9 moderate, 3 strong**
  (`Isaiah 9:6`, `Luke 1:31`, `Luke 1:35`). The weak ones are name-punning
  links (`Genesis 30:6`, `Genesis 30:8`, `Genesis 29:32`, `1 Samuel 4:21`) that
  share the phrase "called his name" and have nothing to do with the virgin
  birth.
- `Isaiah 53:5` has **19** targets and its `strong` ones are the ones a reader
  expects (`1 Peter 2:24-25`, `Romans 4:25`, `Matthew 20:28`), but they are
  interleaved with `Genesis 3:15` and `Isaiah 53:6-8`.

So the pairing rule in §4.2 is **rank by `strength`, then curate**: a row may
be labelled `cross-reference` only when the edge is `strong` (or `moderate` and
curated), and every weak edge is shown, if at all, as a rejected candidate.
This is also why the design keeps the curated index as a fallback rather than
enumerating pairs from the table.

One shape detail that breaks a naive reader: `biblical_events.book_references`
is an array of **objects** (`[{ book: 'exodus', verse: 1, chapter: 32 }]`), not
strings. A probe that joins it as strings prints `[object Object]`; the design
reads `book` and `chapter` explicitly.

### 2.6 What the corpus *can* do for this question

I curated 17 standard messianic categories and asked three questions of each
pair (promise reference, fulfilment reference):

- **Text present in `cached_translations`:** **34/34** references, both sides,
  in one batched read.
- **Directly joined by a `cross_references` row:** **16/17**, comparing the
  row's own promise against its own fulfilment with range expansion.
  `Zechariah 9:9 → Matthew 21:5` is joined, but the stored row prints the
  fulfilment as a range, so a single-verse comparison reports it as unjoined.
  The one genuine exception is `2 Samuel 7:12 → Romans 1:3`: no row joins that
  pair in either direction, and `Romans 1:3` is instead targeted by 17 other
  verses, including `Acts 2:30` and `Acts 13:23`, which carry the same Davidic
  promise. That row is a curated arrangement, not a corpus link.
- **A typed prophecy/fulfilment relationship:** **0/17**. Every pairing in the
  table is either a `thematic` cross-reference lead or the curated index's
  arrangement.

**Honest verdict:** the corpus gives the text and most of the pairings as
unlabelled leads. A checklist is a **scholarly construction from those rows**,
not a query over a prophecy table. The design must say that on the page, not
only in a footnote.

---

## 3. The prototype, measured against today's general mode

### 3.1 Baseline: general mode on the owner's question

Question used (the owner's verbatim wording was not supplied; this is the
faithful reconstruction in the brief): *"What are all of the qualifications the
Christ had to fulfil to be proven as the Messiah — what did he have to tick off,
and where and when did he do each one?"*

Measured in one process, `version: 'ESV'` (the route default,
`app/api/chat/route.ts:27`):

| measure | value |
| --- | ---: |
| wall time | 11,861 ms |
| answer | 3,438 chars |
| rounds / tool calls | 3 / 9 |
| tool mix | 8 `read_passage`, 2 `search_scripture` (one traced call not counted) |
| evidence items / chars | 15 / 4,496 |
| references read | 8 (Matthew 11:5; Matthew 1:20; Matthew 2:5-6; Luke 24:26-27; Isaiah 53:5; 1 Corinthians 15:3-5; Psalms 16:10; Luke 24:27) |
| verification | `partial`; 8/8 references retrieved; 8/9 quotations matched; one false-positive quotation (`"it was necessary"`) |
| shape | prose, 7 promises, no table, no per-row place/time |

A second run at `version: 'AIV'` (8,096 ms, 2,715 chars) is worse: `read_passage`
cannot serve AIV through `BibleDataService`, so five reads returned no evidence
(3 items / 293 chars) and the answer quoted Luke 24 and Isaiah 53 it had not
read. That is the same failure the owner saw in production. The mode is only as
good as the edition path; `AIV` is not a `BibleDataService` edition.

### 3.2 The wide-budget experiment (negative result)

Temporarily changed in the worktree, then restored (`general-chat.ts` shasum
`a4967a1c…` before and after):

`GENERAL_MAX_ROUNDS 3→9`, `GENERAL_TOOL_CALLS_PER_ROUND 3→5`,
`GENERAL_TOOL_BUDGET_MS 20 s→90 s`, `GENERAL_TOOL_TIMEOUT_MS 6→10 s`,
`GENERAL_FINAL_TIMEOUT_MS 25→60 s`, `GENERAL_TOTAL_EVIDENCE_CAP 26k→90k`,
final `maxTokens 1600→4000`.

Measured with the modified file (shasum `9464e63c…`, recorded in the run
output):

| measure | shipped | wide |
| --- | ---: | ---: |
| wall time | 11,861 ms | 11,180 ms |
| rounds used (of allowed) | 3 (of 3) | **3 (of 9)** |
| tool calls | 9 | **4** |
| passages read | 8 | 4 chapters (Isaiah 53, Psalms 22, …) |
| answer | 3,438 chars | 2,755 chars |
| verification | partial | verified |

**The model did not use the wider budget.** It read whole chapters (efficient)
and still answered in prose. More rounds/calls/tokens is **not** what unlocks a
checklist. This is the central negative result of the investigation, and it is
why the recommendation is an output contract rather than a cap raise.

### 3.3 Prototype: deterministic 17-row retrieval

`scripts/tmp-exegete-prototype.ts` (to be committed as
`scripts/exegete-checklist-probe.ts`) does what the general loop cannot:

1. A curated list of 17 categories, each with an OT promise and an NT
   fulfilment reference.
2. **One** batched `readStoredVersesByReference` call for all 34 references.
3. One `cross_references` read for all promise sources, forward and reverse.
4. One `biblical_events` + `biblical_places` read for the event-backed rows.
5. Emits the table with the **exact retrieved string** in every text cell.

Measured (clean tree at `d048663` apart from the untracked probe scripts;
shasums in the run output):

| measure | value |
| --- | ---: |
| rows | 17 |
| references requested / read | 34 / **34** |
| rows with both texts | **17/17** |
| rows directly linked by a cross-reference | **16/17** (own promise → own fulfilment, ranges expanded) |
| place/time from `biblical_events` | 5 rows |
| place/time reader-assigned | 6 rows |
| place/time "not stated" | 6 rows |
| batch read | 225 ms |
| cross-reference read | 99 ms |
| events/places read | 213 ms |
| **total** | **574 ms** |
| **model calls** | **0** |

A note on the 16/17, and on how the count was got wrong twice. The first
version of this probe matched each row's fulfilment against **every** promise in
the batch, so any row whose fulfilment was the target of some *other* promise
counted as linked; it reported 17/17. The second version compared single verses
through `normaliseReference`, which returns a start verse and an end verse, so a
stored row that printed `Matthew 21:4-9` no longer joined `Matthew 21:5`; it
reported 15/17. The committed probe now expands both sides with `verseKeys` (the
same helper the verifier's evidence index uses) and compares the row's own
promise against the row's own fulfilment: **16 forward, 0 reverse, 1 unjoined**.
A third count made independently by querying each promise's own edges produced
the same 16/1 split.

The design's `confidence` column therefore has to say which comparison it made,
and the `pairing` field must be computed from `verseKeys` rather than from a
string equality. An unjoined row is not an error: it is `curated`, which is the
honest label for `2 Samuel 7:12 → Romans 1:3`.

### 3.4 The verifier's honest limit, measured on that table

`verifyGeneralAnswer(table, evidence, '')` over the 17-row table:

| measure | value |
| --- | ---: |
| references in the table | 34 |
| references checked | **24** |
| quotations in the table | 34 |
| quotations checked | **2** |
| unverified | 0 |
| status | **`verified`** |

The status is `verified` because `unverified` is empty — but ten references and
thirty-two quotations were never examined. The `checked` counts are the honest
part of the annotation; the status is not. Any design that puts a 34-reference
table through this verifier without changing the contract is **claiming a check
that did not run**.

### 3.5 The compose step (one model call)

One `deepseek-chat` call at `temperature: 0`, `max_tokens: 3000`, given the
retrieved table and told it may add no reference, quote, place or date:

| measure | run 1 | runs 2–4 |
| --- | ---: | ---: |
| wall time | 353 ms | 282 / 346 / 312 ms |
| prompt tokens | 2,102 | 2,102 (1,920 cached) |
| completion tokens | 2,160 | 2,075 / 2,143 / 2,053 |
| answer | 8,201 chars | 7,954–8,085 chars |
| references named outside the evidence | **0** | 0 |
| verifier | 24/34 refs, 16/32 quotes, verified | same |

The table was faithful, quoted the retrieved strings exactly, and separated
"what the verses state" from "what a later reader assembled" in the closing
paragraph. Two defects to design out: it printed the internal corpus tag
`(biblical_events)` in a reader-facing cell, and the closing paragraph described
the table's machinery ("the table's columns") rather than the reader's text.

### 3.6 The proposal step (the general path, not a one-question hack)

If categories are hardcoded, the mode answers one question. The general path is:
model proposes categories + references → server validates → server retrieves.
Tested on two questions at `temperature: 0`, `response_format: json_object`:

| question | rows | raw refs | invalid refs | after range expansion | present in corpus |
| --- | ---: | ---: | ---: | ---: | ---: |
| Messiah (two-sided) | 15 | 30 | 0 | 55 verse keys | **55/55** |
| Elder (one-sided) | 15 | 15 | 0 | 15 verse keys | **15/15** |

- Wall time ~250–423 ms, ~260–490 completion tokens.
- The model emits **ranges and semicolon lists** (`Matthew 2:1-6`,
  `Matthew 1:1; Luke 1:32-33`) and `Psalm` for `Psalms`. Exact-key
  `readStoredVersesByReference` misses all of those unless the server expands
  ranges with `verseKeys()` and canonicalises the book first. In the first
  pass this looked like 19 of 34 references were absent; after expansion it was
  0 of 55.
- The model also made two format errors in one run (`27:9-10`, `20:25-27`,
  bare ranges with no book) and echoed the response-format object as a
  `"type":"json_object"` key, with trailing text after the JSON. Parsing must be
  strict, tolerant of a wrapper key, and must **drop** an unparseable reference
  rather than guess.

This is the honest generalisation: the model is good at naming categories and
candidate references; the server must do the validation, expansion and reading.

---

## 4. The design

### 4.1 Mode shape: one `exegete` mode with a `depth` option

Add **one** stored mode, `exegete`, with `depth: 'standard' | 'deep'` carried in
`study_messages.metadata`, not in the mode enum.

- `standard`: up to 15 rows, one proposal call, one batched read, one compose.
- `deep`: up to 30 rows, two proposal rounds (the second fills categories the
  first missed), one batched read of every reference plus the texts of the
  strongest cross-reference partners, one compose. The depth is **breadth of
  the evidence table**, not more retrieval rounds — §3.2 measured that more
  rounds are not used.

Why one mode, not two: both variants share the same output contract, verifier
and renderer; only the curated/proposed breadth and the budgets differ. Two
enum values would double the stored-mode surface for no second behaviour.

**`STUDY_MODES` becomes** `['general', 'study', 'prepare', 'language', 'exegete']`
(`study-context.ts:46`) and the request schema gains `depth: z.enum(['standard',
'deep']).default('standard')` (`app/api/chat/route.ts:22-31`).

**A stored mode value needs a migration.** The live constraint is
`study_conversations_mode_check` on `public.study_conversations` with
`mode = any (array['general','study','prepare','language'])` (the definition
written by `supabase/migrations/20261130120000_general_chat_mode.sql`). The
route writes `mode` into `study_conversations` on every turn
(`app/api/chat/route.ts:250-285`), so an `exegete` turn would fail the CHECK
until it is altered. **I did not apply this**, and it must not be applied from
this document. The migration would be a new file mirroring the idempotent
pattern of `20261130120000_general_chat_mode.sql`:

```sql
-- supabase/migrations/20261206120000_exegete_mode.sql
begin;

do $$
begin
  if exists (
    select 1
    from pg_constraint
    where conname = 'study_conversations_mode_check'
      and conrelid = 'public.study_conversations'::regclass
      and pg_get_constraintdef(oid) not like '%''exegete''%'
  ) then
    alter table public.study_conversations
      drop constraint study_conversations_mode_check;
  end if;

  if not exists (
    select 1
    from pg_constraint
    where conname = 'study_conversations_mode_check'
      and conrelid = 'public.study_conversations'::regclass
  ) then
    alter table public.study_conversations
      add constraint study_conversations_mode_check
      check (mode = any (array['general', 'study', 'prepare', 'language', 'exegete']));
  end if;
end
$$;

commit;
```

`study_messages` has no `mode` column, so no second constraint moves. `depth`
needs no DDL: it lives in the `metadata` jsonb that already exists
(`study_messages.metadata`, added by the same 2026-11-30 migration).

### 4.2 Output contract

The answer is **two stored things**, not one:

1. `study_messages.content` — a short prose lead (≤ 400 chars) and a closing
   paragraph that distinguishes what the verses state from what a later reader
   assembled. This is the string that streams, and it obeys the one-string rule
   (deltas equal the stored string).
2. `study_messages.metadata.exegesis` — the structured table:

```ts
interface ExegesisRow {
  qualification: string          // "Born in Bethlehem"; a heading, not a claim
  promise: {
    reference: string            // canonical, e.g. "Micah 5:2"
    text: string                 // EXACT retrieved text; never model-written
    source: 'AIV'                // the edition that served it
  } | null                       // null for a one-sided checklist
  fulfilment: {
    reference: string
    text: string
    source: 'AIV' | 'ESV' | ...
  }
  pairing: 'quotation' | 'cross-reference' | 'curated'
  // quotation: the NT text itself prints the OT words (normalised containment)
  // cross-reference: a cross_references row joins them (unverified lead)
  // curated: only the index's arrangement joins them
  linkStrength: 'strong' | 'moderate' | 'weak' | null
  place: { value: string | null; provenance: 'event' | 'reader' | 'none' }
  time:  { value: string | null; provenance: 'event' | 'reader' | 'none' }
  confidence: 'verified' | 'linked' | 'assembled' | 'incomplete'
}

interface ExegesisTable {
  rows: ExegesisRow[]
  dropped: Array<{ qualification: string; reason: 'unread-reference' | 'invalid-reference' | 'missing-text' }>
  verification: { status: 'verified' | 'partial'; checked: number; ... }
}
```

The one-sided form (`promise: null`) is what a "qualifications of an elder"
question produces; it is the same table with one reference column.

**How the page distinguishes "Scripture states this" from "a later reader
assembled this":**

- Every text cell is rendered from the retrieval record, not typed by the model.
  A cell that was not read is not rendered; the row goes into `dropped`, not
  into the table. This is not a post-hoc rewrite of model prose — the model
  never wrote the text.
- `pairing` names the strength of the join: `quotation` (the fulfilment text
  itself prints the promise's words), `cross-reference` (a `thematic` OpenBible
  row, unverified), `curated` (only the index says so). This is the column the
  current answer lacks.
- `place`/`time` carry `provenance: 'event'` (from `biblical_events`, with its
  approximate year), `'reader'` (a later identification, labelled as such), or
  `'none'` ("not stated in the text"). The prototype's conception → Bethlehem
  error is the reason this is per cell and not a free string.
- The closing paragraph is required to say, in reader language, that the
  pairing and the place/time are the table's arrangement and not words the
  quoted verses print.

**Rendering.** `components/study-chat.tsx` renders answers with
`whitespace-pre-wrap` and the app has **no markdown renderer** (no
`react-markdown`/`remark`/`rehype` dependency). A markdown table would print as
pipes. The design therefore renders `metadata.exegesis` through a dedicated
`ExegeteEvidenceTable` component, beside the prose, the same way `packet` and
`interpretation` are structured siblings today. The alternative — putting a
markdown table in `content` — requires a renderer dependency and would make the
1,600-token cap binding again; it is the fallback, not the recommendation.

### 4.3 Verification: structural per row, prose at the existing caps

The rule "the verifier annotates, never rewrites" stays. What changes is that
the table is not run through the quotation extractor at all.

- **`verifyEvidenceTable(rows, evidence)`** (new, pure): for each row,
  - both references are canonical and present in the turn's evidence;
  - each `text` equals the evidence text for that reference after the existing
    `normaliseProse` fold (exact, not fuzzy);
  - `pairing` and `linkStrength` are recomputed from the `cross_references`
    rows, not trusted from the model;
  - `place`/`time` with `provenance: 'event'` must resolve to a
    `biblical_events` row; `'reader'` is allowed but labelled; `'none'` renders
    "not stated in the text".
  It returns a per-row verdict. A row whose text does not match is **not
  constructed** (dropped before render), because the table is built from the
  read record. There is no cap: this is O(rows) equality, not extraction.
- **`verifyGeneralAnswer`** stays exactly as it is, and applies to the prose
  (`content`). Its 24 / 16 caps are untouched because the prose is short (the
  lead + closing measured ~1,000 characters in the compose run). **The caps do
  not need to become larger; the table must stop being prose.** If a future
  variant does put the table in `content`, the caps must rise to at least
  `2 × rows` references and `2 × rows` quotations, and the `status` must be
  changed so that an unchecked row cannot produce `verified`. Raising the cap
  alone is the weaker fix: it makes the truncation later, not impossible.
- The stored annotation carries both `verification` (prose) and
  `metadata.exegesis.verification` (table). A stored turn can then be audited
  row by row without re-running retrieval.

### 4.4 Cost and latency

Measured on this machine/network, warm process, non-streaming:

| stage | measured | notes |
| --- | ---: | --- |
| propose (1 call) | 250–423 ms | ~137–460 tokens |
| batch read (34 refs) | 225 ms | one request, AIV stored text |
| cross-references | 99 ms | one `in` read, forward + reverse |
| events/places | 213 ms | two small reads |
| compose (1 call) | 282–353 ms | 2,102 prompt tokens (1,920 cached), ~2,100 completion |
| **total, hot** | **~1.0–1.3 s** | plus Supabase round-trip on the host |
| baseline general mode | **11.9 s** | 3 rounds, 9 tool calls |

- Model calls: **2** (propose + compose) for `standard`; **3** for `deep`
  (propose, gap-fill, compose).
- Tokens: ~2,600 prompt + ~2,600 completion for `standard`; the table text is
  not generated, so the completion size tracks rows, not verse text.
- No licensed-edition read is required for the table if it uses the stored AIV
  rendering. If the reader's edition is ESV, the displayed verse text needs the
  existing `EditionVerseCache` path (one batched `getVerses`); the same
  per-verse fallback and `mixedVersion` rules apply, and the table must label
  each cell's edition.
- `deep` is bounded by the 30-row cap and the 60,000-character evidence budget
  (≈120 verses), not by rounds. The measured 55 verse keys for 15 proposed rows
  is ~8,000 characters, so `deep` fits comfortably.

### 4.5 The fabrication risk and the specific guard

The failure mode is a beautiful 30-row table that asserts pairings, places and
dates the text does not carry. The guards, in order:

1. **The model never writes a text cell or a reference in the table.** It
   proposes categories and candidate references; the server canonicalises,
   expands, reads and renders. A proposed reference that does not normalise or
   is not present in `cached_translations` is **dropped and reported**, never
   rendered.
2. **`pairing` is computed, not narrated.** `quotation` only when the
   normalised fulfilment text contains the normalised promise text;
   `cross-reference` only when a `cross_references` row joins them;
   otherwise `curated`. A later reader's arrangement is visible as
   `curated` on the row, not hidden in an introduction.
3. **Place/time provenance is per cell**, and `'reader'` renders with its
   label. The measured conception → Bethlehem error is the regression test:
   the test fixture must fail if a birth-event place is attached to the
   conception row.
4. **The closing paragraph is required** and the renderer refuses to show the
   table without it; it must state that the pairings and the place/time are the
   table's arrangement. This is the honesty the owner found unsatisfying, kept
   rather than faked away.
5. **The table is stored**, so a later auditor can re-read every reference and
   compare it to the stored text exactly.

The one thing this design deliberately does **not** do is infer a fulfilment
from a model's theological judgement. If no cross-reference row and no
quotation joins a pair, the row is `curated` and says so.

---

## 5. Recommendation

**Build it**, at this scope:

- one stored mode `exegete` + `depth` in metadata (one migration);
- a `lib/services/exegesis-index.ts` for the curated standard checklist, on the
  `pastoral-index.ts` pattern, with a `scripts/verify-exegesis-index.ts` that
  re-reads every reference and fails on an absent text, a duplicate, or a
  `linked` row the corpus does not join;
- a `lib/services/exegesis.ts` that proposes, canonicalises, expands, batches,
  resolves places/times and builds the rows;
- `lib/services/exegesis-verification.ts` (structural, per row);
- an `ExegeteEvidenceTable` component and a route branch beside `general`;
- tests for: range expansion (`Matthew 2:1-6` → 6 keys), `Psalm` → `Psalms`,
  the 24/16 truncation (a 17-row table must not report `verified` on 24
  checked), the conception/Bethlehem regression, and a fabricated reference
  being dropped.

**Cost:** ~600 lines of service + component + tests, one migration, two model
calls per turn, ~1.0–1.3 s hot (vs 11.9 s general). The measured retrieval is
cheap; the risk is curation and labelling, not compute.

**Do not** implement it as a bigger general loop. §3.2 is the measurement that
says that road does not lead there.

---

## 6. What I did not test

- **The migration.** Not applied; no DDL channel was used. The SQL in §4.1 is a
  proposal only.
- **The production route, auth, persistence and the client.** No browser or
  authenticated `POST /api/chat` was exercised. The compose step called
  DeepSeek directly, not through `askGeneral`.
- **The ESV batch read for 34 references.** The prototype used the stored AIV
  text (`cached_translations`), which is the packet's evidence source. The ESV
  display path (`BibleDataService.getVerses` / `EditionVerseCache`) was not
  timed at 34 references; the baseline general run did read ESV passages one at
  a time.
- **The proposal → retrieve → compose loop end to end.** The proposal was
  measured separately (55/55 verse keys present); the prototype used a curated
  list, not the model's proposal. Wiring the two together is design, not
  measurement.
- **A second full question.** Two proposal shapes were tested (two-sided and
  one-sided), but only the messianic question got a full table and a compose.
  The elder checklist was not retrieved or rendered.
- **A deep variant.** The 30-row / 60k budget is arithmetic, not measured.
- **`historical_texts` as a column.** Counts only; no retrieval of patristic
  commentary on these 17 rows.
- **The wide-budget run is one sample** at `temperature: 0.45`; the model is
  stochastic. The negative result (3 of 9 rounds used) is strong but not a
  distribution.
- **The sitemap.** No route, page, `app/sitemap.ts` or sitemap source changed,
  so I did not rebuild it; the 29,151 count is not re-measured here.
- **Lint/test gates.** Run only if the doc + probe script are committed; see the
  commit message for the counts.

---

## 7. Reproduction

All runs were from `/tmp/veritas-exegete` (a worktree on `exegete/ask-mode` at
`d048663`), with `node_modules`, `.env` and `.env.local` symlinked from the main
checkout. The probes printed `git rev-parse --short HEAD`, `git status
--porcelain` and the `shasum` of every file they exercised **at the moment of
the run**; those outputs are quoted in §3.

The **retrieval** half is committed and reproducible as-is:

```bash
node --env-file=.env.local node_modules/tsx/dist/cli.mjs \
  scripts/exegete-checklist-probe.ts
```

It prints the summary and the table, and exits non-zero if any row lacks a text.
The baseline, wide-budget, compose and propose probes were temporary files in
`scripts/tmp-*` and were deleted after measurement (they are not part of the
change). They can be rebuilt from the descriptions in §3.1–§3.6:

- **Baseline:** call `askGeneral({ question, version: 'ESV', history: [] })`,
  time the promise, and print `rounds`, `toolCalls`, `toolTrace`, `evidence`,
  `verification` and the answer. One question per process.
- **Wide budget:** change the six constants at `general-chat.ts:30-35` and the
  two `maxTokens: 1600` literals to the values in §3.2, run the same call,
  then `git checkout -- lib/services/general-chat.ts`. Record the shasum
  before and after.
- **Compose:** POST the retrieved table to `deepseek-chat` with the system and
  user messages described in §3.5, then run `verifyGeneralAnswer(answer,
  evidence, question)` and diff the references named in the answer against the
  evidence list.
- **Propose:** POST the question to `deepseek-chat` in JSON mode with the
  two-sided or one-sided schema, expand every returned reference with
  `normaliseReference` + `verseKeys`, and read the expanded keys with
  `readStoredVersesByReference`.

### Provenance recorded at the measured runs

- `HEAD d048663`; the only working-tree changes were the untracked probe
  scripts (and, during the wide-budget run, `M lib/services/general-chat.ts`,
  restored to `a4967a1c…`).
- `lib/services/general-chat.ts` `a4967a1c…` (shipped) / `9464e63c…` (wide
  experiment, reverted).
- `lib/services/general-tools.ts` `02671aaa…`.
- `lib/services/general-verification.ts` `ae3e8b16…`.
- `lib/services/study-context.ts` `48251be7…`.
