# Runtime AI verification

Status: implemented for the AIV and commentary surfaces, 2026-10-24. `lib/verification/` (types,
extract, oracle, verify, policy, metrics) runs before display on both
`app/api/translation/ai/route.ts` and the commentary pipeline
(`lib/services/commentary-pipeline-service.ts`), with an offline eval harness in
`tests/verification/`. The sections below keep the original design record; §8 lists what each phase
still needs.
Scope: every AI output that reaches a reader at request time in this repo.
Offline counterpart: `scripts/check-scripture-fidelity.ts`, `scripts/check-glosses.ts`, `scripts/audit-latin-forms.py`.

**Verdict.** Build a narrow checker for claims that name a discrete fact: a citation, a quoted
string, a lexical identity, a morphology, a cross-reference target. Do not build a semantic or
translation verifier. Across the runtime surfaces I counted 82 field types; 10 are soundly
checkable against data this repo already has, 8 are weak heuristics, and 64 are prose or
unfalsifiable. The value is in the 10, not in a general "faithfulness score".

## 1. What is unverified today

### 1.1 Inventory

| Surface | Entry point | Model | Output contract | Persisted | Visible hedge |
|---|---|---|---|---|---|
| AIV translation | `app/api/translation/ai/route.ts` | `deepseek-chat` | JSON by prompt only; no Zod on `wordStudies` | `cached_translations` | Verified-claim ledger (`lib/verification/ledger.ts`, `components/verification-ledger.tsx`). The old confidence percentage was removed: it averaged unrelated `translation_memory` rows. |
| Commentary (pipeline) | `app/api/commentary/generate/route.ts:33-48` | `deepseek-reasoner` | Zod-validated draft (`lib/services/commentary-pipeline-service.ts:24-55`) | `commentary_runs` | QA coverage warnings |
| Commentary (Mastra) | `app/api/commentary/[passage]/route.ts:36-68` | 6 `deepseek/deepseek-chat` agents | JSON for some stages, Markdown for debate | none | LLM quality scores (`agents/workflows/agents.ts:130-153`) |
| Exegesis | `app/api/research/exegesis/route.ts:14-20` | `deepseek-chat` | Prose sections scraped by regex (`lib/services/deepseek-exegesis.ts:420-432`) | none | none |
| Systematic / historical / concept | `app/api/research/{systematic,historical,concept}/route.ts` | `deepseek-chat` | Free prose; historical asks for JSON then returns the raw string (`app/api/research/historical/route.ts:102-110`) | none | none |
| Research orchestrator | `app/api/research/route.ts:75-89` | `deepseek/deepseek-chat` | Free prose | none | none |
| Theologian chat | `app/api/theologian/_shared.ts:78-105` | `deepseek/deepseek-chat` (`agents/theologians/mastra-helper.ts:20`) | Free prose | none | none |
| Sermon | `app/api/sermon/generate/route.ts:81-145` | `deepseek-reasoner` (30 min+), else `deepseek-chat` | JSON, parsed without validation (`app/api/sermon/generate/route.ts:598-614`) | `sermon_runs` | none |
| Devotional | `app/api/devotional/generate/route.ts`; cron `app/api/cron/daily-devotional/route.ts` | `deepseek-chat` | Free prose | `devotional_sent_log` | Served-edition notice and `Scripture (<edition>)` label in the email (`lib/services/devotional-scripture.ts`); the prompt forbids naming an edition that did not serve the text |
| Study chat | `app/api/chat/route.ts:151-201` | `deepseek-chat` | Free prose, packet recorded | `study_messages` | none |
| Content engine | `app/api/content/*`, `lib/services/content-engine.ts:274` | `deepseek-chat` | Free prose / per-format JSON | mostly none | none |
| AI cross-references | `lib/services/bible-data-service.ts:2523-2650` | `deepseek-chat` | JSON array `{reference, text, connectionType, strength, reason}` | `cross_references` | "Unverified lead" badge (exegesis panel); prompts label leads |
| Translation quality | `app/api/translation/quality/route.ts`; service `:595-653` | `deepseek-chat` | JSON scores | quality tables | scores presented as assessment |

`lib/services/predictive-exegesis-service.ts` is **not** AI: it scores DB fields and emits
`overallConfidence = 0.4 + avgScore*0.35 + dataRichRatio*0.25` (`:131`). `lib/agents/historical-agent.ts`,
`lib/agents/systematic-agent.ts` and `lib/agents/debate-simulator.ts` are unwired; live routes inline their own prompts.

**Dated correction, 2026-12-11, the two reasoner call sites now have a wall budget.** The
Commentary (pipeline) and Sermon rows above were the only two callers that fetched
`api.deepseek.com` with **no timeout and no abort signal**, so a stalled socket held the
invocation until the platform killed it — which is indistinguishable from "the connection
keeps failing", and left no row and no message. Both now pass
`AbortSignal.timeout()` into the provider fetch through `providerTimeoutSignal`
(`lib/services/provider-timeout.ts`), with the budget exported beside the caller:
`COMMENTARY_TIMEOUT_MS = 180_000` (seven times `GENERAL_FINAL_TIMEOUT_MS`, under a new
`maxDuration = 240`) and `SERMON_TIMEOUT_MS = 240_000` (under a new `maxDuration = 300`;
the team is on Vercel Pro, where 300 s is allowed). Neither retries: one reasoner turn is
already minutes long, so a second attempt extends the wait rather than recovering it.
A timeout answers **504** with `code: 'timeout'` and a sentence naming the budget; every
other provider failure keeps its previous shape (`500` with the provider text, or the
commentary pipeline's long-standing seed-draft degrade path). Everything else in this
table is unchanged and still has no wall budget — that is recorded, not fixed.

The same pass closed a measured failure-as-success in the commentary pipeline. With
`deepseek-reasoner` the reasoning tokens are billed against the 1,800-token output cap
(`tests/fixtures/commentary-claims.jsonl` records it), so a draft can return empty
`content` with `finish_reason: 'length'`; the pipeline then threw while parsing `{}`,
caught itself, and served the **seed draft** — a success-shaped answer to a failure.
`finish_reason: 'length'` and an empty message now throw `CommentaryCompletionError`,
which the route reports as `500` with the cause named. The cap and the model are
unchanged: both were measured and refused.

### 1.2 Three concrete failure paths

Recorded as they stood when this document was written; each entry now names what changed.

1. **AI cross-references become trusted context.** *(Fixed on the read and prompt paths; the write
   path still stores every AI row unverified.)* `findAICrossReferences` asks for at most
   20 bounded references (a truncated reply contributes none) and persists them with
   `source: 'api_generated'`, `verified: false`
   (`lib/services/bible-data-service.ts:3472-3482`). The read path now carries both columns
   (`crossReferencesFromRows`), ranks verified rows first (`orderCrossReferences`), and the
   commentary, exegesis, sermon and theologian prompts render verified evidence and unverified
   leads as separate blocks with an instruction not to present a lead as established support
   (`formatCrossReferenceContext`). The schema's columns are in use; what remains is the write
   path, which still labels every source `api_generated` and saves before any connection check.

2. **Malformed JSON becomes displayed scripture.** If the AIV model ignores the JSON instruction,
   `interpretAiResponse` returns the cleaned whole response as `translation`
   (`app/api/translation/ai/route.ts:1285-1301`). *(Fixed: the verifier treats a JSON-object
   translation as a contradicted display claim and blocks the response before it is cached or
   rendered.)*

3. **The cache makes one bad generation permanent.** `cached_translations` is keyed by
   reference/language/style/mode (`supabase/migrations/20250204000000_cached_translations.sql:25-26`)
   and was served before any check (`app/api/translation/ai/route.ts:141-171`). *(Fixed: a cache
   hit reuses the stored report only when its `verifierVersion` matches; otherwise the stored
   payload is re-verified and the sanitized payload plus report are written back.)* Seven hot
   passages are pre-warmed (`lib/constants/hot-passages.ts`); without that re-check a verifier that
   runs only on fresh generation would miss the rows readers see.

### 1.3 What "structured" buys

Counting field types (top level plus one nested level; a prose array counts once). "Sound" means an
existing oracle settles it; "weak" a heuristic that must not block; the rest is prose.

| Surface | Fields | Sound | Weak | Prose / none |
|---|---:|---:|---:|---:|
| AIV | 9 | 2 | 3 | 4 |
| Commentary pipeline | 12 | 1 | 1 | 10 |
| Mastra commentary | 6 | 0 | 0 | 6 |
| Exegesis | 7 | 0 | 2 | 5 |
| Systematic, historical, concept, orchestrator, theologian | 5 | 0 | 0 | 5 |
| Sermon | 21 | 5 | 1 | 15 |
| Devotional | 1 | 0 | 0 | 1 |
| Content | 1 | 0 | 0 | 1 |
| Study chat | 1 | 0 | 0 | 1 |
| AI cross-references | 5 | 2 | 1 | 2 |
| Translation quality | 14 | 0 | 0 | 14 |
| **Total** | **82** | **10** | **8** | **64** |

Two cautions make the 10 smaller than it looks. First, several are **echo checks**: the AIV prompt
already contains the verse's forms and the first 12 lexical rows
(`app/api/translation/ai/route.ts:602-604`), so "does this form occur in this verse" can only catch
the model contradicting its own input. That is still a real
bug class (wrong Strong's, wrong transliteration, word study about a different verse), but it is not
evidence about the language. Second, only **citation existence** and **quoted-text contiguity** are
independent of the generation input. Those two are where the design should start.

The exegesis prompt is also unbounded: it pretty-prints every original-language word
(`lib/services/deepseek-exegesis.ts:383-385`). A 17-word verse serialises to roughly **10 KB**; a 30-verse chapter
is ~300 KB before cross-references, which are not capped either. That is both a cost problem and a
silent-truncation path to wrong claims.

## 2. Oracles that already exist

| Oracle | Settles | Runtime today | Confidence |
|---|---|---|---|
| `lib/bible/chapter-verse-counts.ts:324` + `scripts/lib/scripture-reference.ts:116` | Book/chapter/verse exists and is in range; footnote-only verses | Pure, no DB, tested (`tests/bible/chapter-verse-counts.test.ts`) | Sound |
| `greek_occurrences`, `hebrew_occurrences`, `aramaic_occurrences` | Token order, form, lemma, Strong's, morph code per verse | Production DB; already queried by the AIV/commentary/sermon paths | Sound for contiguity and identity; derived index |
| `greek_words`, `hebrew_words`, `aramaic_words` | Lemma↔Strong's↔definition↔semantic domains↔frequency | Production DB; `lib/services/chapter-lexicon.ts` and `lib/services/study-context.ts` already read it | Sound for identity; weak for sense |
| `scripts/lib/fidelity-audit.ts:165-215` | Contiguous quotation, ellipsis runs, dropped interior words | Offline corpora only | Sound; the same matcher that gates 15,010 forms |
| `scripts/lib/curriculum-morphology.ts:421,458` | Morph code → named construction (`greek.tense.aorist`, `hebrew.stem.piel`, …) | Pure | Sound for "does this form exhibit X" |
| `scripts/lib/scripture-text.ts:148,230` | Full corpora | **Not deployable**: `data/stepbible` is 29 MB and gitignored (`.gitignore:19`); `loadGreekCorpus` measured 1.0 s and 213 MB heap for 7,958 verses | Build-time only |
| `cross_references` table | Target reference and cached target text | Production DB | Sound for existence and text, **not** for the connection claim |
| `scholar_works` / `data/scholars` | Patristic quotation attribution | `data/scholars/raw` is empty; no ingestion in repo | No oracle |
| `translation-quality-service` | "Quality" | LLM judging LLM (`:595-653`) | Not an oracle |

Therefore use the DB rows at runtime and keep the corpora for fixtures and CI. The runtime oracle is
weaker than the offline one (derived index, no Nestle edition stream, no Swete); say so plainly.

### 2.1 Per-surface checkability

| Surface | Checkable claim | Oracle | Verdict |
|---|---|---|---|
| AIV translation | Language/script sanity; no JSON/prompt echo; length plausibility | Deterministic | Sound but narrow |
| AIV word studies | Form/lemma/Strong's/transliteration belong to this verse | Occurrence rows + deterministic transliteration | Sound (echo for the first 12 words; independent for the rest) |
| AIV word studies | Claimed definition/domain matches the lexicon row | Lexicon rows | Weak; annotate, never block |
| AIV insight prose | Citations exist; quoted Greek/Hebrew occurs in the cited verse | Chapter counts + corpus matcher | Sound |
| Commentary | Citations exist and quoted text matches | Same | Sound |
| Commentary | Lexical notes | Same as word studies, plus claim envelope | Weak to sound |
| Commentary | "This citation supports this doctrine" | none | Impossible |
| Sermon | `lexicalIntegrations` identity; `scriptureSupport` and `memoryVerse` | Same | Sound |
| AI cross-references | Target exists; supplied text matches target | Chapter counts + occurrence rows | Sound |
| AI cross-references | `direct-quote` label; `allusion`; `strength` | Shared-token overlap at best | Direct-quote weak; the others impossible |
| Study chat | Cited Strong's/verse was supplied in the packet; quote matches packet/corpus | Packet + rows | Sound |
| Theologian / research prose | Citation existence | Chapter counts | Sound |
| Theologian / research prose | Attribution to a father or work | No corpus | Impossible; policy, not checking |
| Translation quality | Scores | none | Not verifiable |

## 3. Design

### 3.1 Where verification sits

No route streams tokens. The theologian route emits `status`/`context` events and then splits the
already-complete text into paragraph "deltas" (`app/api/theologian/_shared.ts:78-105`); every other
route returns one JSON body. So a post-generation, pre-display gate costs no streaming behaviour.
Do not run it after display, and do not make it async: there is nothing to unblock.

```mermaid
flowchart LR
  R[request] --> C{cache hit?}
  C -- yes --> V{report matches verifier version?}
  V -- yes --> S[serve cached payload + report]
  V -- no --> K[verify stored payload]
  K --> P[strip / annotate]
  P --> W[update cache row]
  W --> S
  C -- no --> G[generate]
  G --> N[parse + normalise]
  N --> E[extract claims]
  E --> O[oracle: in-request rows + batched refs]
  O --> D{policy}
  D -->|contradicted| X[strip claim or replace with oracle value]
  D -->|weak| A[annotate; keep claim]
  D -->|supported| KEEP[keep]
  X --> W2[persist payload + report]
  A --> W2
  KEEP --> W2
  W2 --> S
```

Latency budget: extraction is pure and under 5 ms. For the generated verse, the token rows are
already in memory in the AIV, commentary, sermon and study paths, so the common case adds **0 ms of
I/O**. Cross-reference checks need one batched query (`.in('reference', refs)`) — 30-80 ms typical,
150 ms p95 — capped at 8 refs. Total budget: **p95 under 200 ms**, on generation paths that take
2-15 s. Cache hits add 0 ms if the report is stored, or one query plus CPU if a re-check is due.
If a future surface genuinely streams tokens, verify at field boundaries (a completed citation or
word-study object), never on partial prose.

### 3.2 Claim model

```ts
type Language = 'greek' | 'hebrew' | 'aramaic'
type Surface = 'aiv' | 'commentary' | 'sermon' | 'study' | 'exegesis' | 'theologian' | 'crossrefs' | 'content'

interface ClaimBase {
  id: string
  surface: Surface
  /** JSON path, e.g. wordStudies[2].definition */
  field: string
  /** Character span in the displayed text, when the claim is rendered prose. */
  span?: [number, number]
}

type Claim = ClaimBase & (
  | { kind: 'citation'; ref: string; quote?: string; role: 'quoted' | 'alluded' }
  | { kind: 'lexical'; language: Language; verse: string; form?: string; lemma?: string; strongs?: string;
      asserted: { gloss?: string; morph?: string; transliteration?: string; domains?: string[] } }
  | { kind: 'morphology'; language: Language; verse: string; form?: string; lemma?: string; construction: string }
  | { kind: 'crossref'; from: string; to: string;
      type: 'direct-quote' | 'allusion' | 'thematic' | 'parallel' | 'fulfillment'; quote?: string }
  | { kind: 'attribution'; author: string; work: string; locus?: string; quote?: string }
)

type Verdict = 'supported' | 'contradicted' | 'unresolved' | 'unverifiable'
interface Result { claim: Claim; verdict: Verdict; check: 'sound' | 'weak';
  oracle: 'verse-counts' | 'occurrences' | 'lexicon' | 'supplied' | 'none';
  evidence?: string; action: 'keep' | 'annotate' | 'strip' | 'replace' | 'block' }
```

`oracle: 'supplied'` is the echo label. It is recorded so the eval can separate "the model repeated
its input correctly" from "the claim is true"; only `verse-counts`, `occurrences` for a verse not in
the prompt, and `lexicon` for a word outside the first 12 count as independent.

### 3.3 Extracting claims: structured fields first, a claims field second, prose last

- **Structured fields** (`wordStudies`, `citations`, `lexicalIntegrations`, cross-reference rows) are
  extracted mechanically. This is the only extraction that should gate phase 1.
- **Prose surfaces** should ask for a second field at generation time:
  `{ "answer": "...", "claims": [...] }`. This is a prompt change, not a parser: the model knows
  which form "the aorist here" names, can give a span, and claims outside a fixed shape drift into
  paraphrase. It costs ~150-300 output tokens and no extra round trip.
- The objection is real: JSON wrapping flattens a persona's voice, and the model can omit failing
  claims. Unwrap `answer` server-side (the theologian UI already consumes a custom envelope) and
  measure **claim density** against a control prompt. The field indexes what to check; it is not
  evidence of coverage.
- **Do not regex-parse grammar claims.** Regex extraction is appropriate for citations only, because
  book names are finite. `parseVerseReference` (`lib/utils/verse-parser.ts:31`) is fuzzy enough to
  accept non-books, so use `parseReference` plus a canonical-book check.
- **Unverifiable by construction**: attributions, historical reconstructions, allusions, "strength",
  and any sense claim. Put them in the report as `unverifiable`; do not pretend a check exists.

### 3.4 Severity policy

`aiv-6`: a contradiction is **annotated in place**, never edited out of the prose. The verifier may
say a claim is contradicted; it may not rewrite what the model wrote. An annotation names the field,
the claim class and the oracle's evidence, and the reader sees it beside the prose. `stripped`
remains in the report as history for rows an earlier destructive policy already edited, and it is
never applied again.

`aiv-7` keeps that policy and narrows one attribution rule. A word named as a compound's component,
a cognate or a derivative — "συνωμοσία (from σύν + ὀμνύω)", "the cognate ἱλάσκεσθαι", "derived from
τρυφή" — is not asserted to occur in the verse, so it yields no presence claim; and "chosen over" /
"distinct from" deny a word the way "rather than" already did. The change is in extraction
(`extract.ts`), so it changes *which* claims are checked, not what a contradiction means: the
severity table below is unchanged.

`aiv-8` re-adjudicates a stored annotation instead of trusting it. A carried annotation the current
rules still produce is superseded by the fresh one; any other is retired into `historical`, where the
reader still sees it but it no longer holds a badge. Without this a rules fix could not clear a row
that already held the annotation, and a `cache-recheck` would report the previous rules forever.

`aiv-9` fixes three extractor overreaches: an ellipsis-joined construction ("μέν…δέ") is a name, not
a misordered quotation, so it is `unresolved`; a slash-separated headword ("δεδόξασται /
δεδοξασμένον") is a list of alternatives, so each is its own claim; and a book number outside the
citation pattern ("4 Ezra 7:77", "2 Macc 3:3") stays part of the asserted book instead of resolving
to a canonical book the model never cited.

| Claim | Check | On contradiction | Why |
|---|---|---|---|
| Citation out of range / book absent | Sound | Annotate the claim; never 500 | Deterministic; no false positives |
| Quoted text not in the cited verse | Sound | Annotate the quote, keep the reference, mark the field | This is the offline gate's core rule |
| Form/lemma/Strong's not in this verse | Sound | Annotate the word study; keep the translation | A learner can see the note and the model's claim |
| Strong's/lemma mismatch | Sound | Annotate with the oracle value; leave the prose unchanged | The reader needs both values, not a silent edit |
| Morphology contradicted | Sound on the code, ambiguous on naming | Annotate "grammar note unverified" | Middle/passive and stem naming have legitimate ambiguity |
| Gloss/sense vs lexicon | Weak | Keep; flag for review; never block | The repo measured 0.97% precision on this class (`scripts/check-glosses.ts:37-43`) |
| Translation coverage | Weak | Internal metric only | Lexical string matching is not translation quality |
| Crossref `direct-quote` with no shared run | Weak | Downgrade the label to thematic, or strip | Allusion is a judgement |
| Crossref target invalid | Sound | Strip the reference before it is saved or shown | Prevents propagation |
| Attribution with no corpus | None | Never display a verbatim quotation; allow "reported in" with an unverified badge | No oracle exists |

Severity asymmetry: a wrong Greek form or Strong's number is a factual error a learner will memorise;
a loose dynamic paraphrase is a translation choice. Block identity claims; annotate style.

### 3.5 Cache and provenance

- Persist the report as JSONB in the metadata columns that already exist:
  `cached_translations.metadata.verification` and `commentary_runs.model_metadata.verification`.
  There are no `verification`, `verified_at` or `verifier_version` columns; the version travels
  inside the report (`VERIFIER_VERSION`, `COMMENTARY_VERIFIER_VERSION`). `sermon_runs` and
  `cross_references` do not carry a report yet.
- Verify **before** `saveCachedTranslation` and before the response; a cache hit re-verifies only if
  the stored report's `verifierVersion` differs. A hit with no report is re-verified before display,
  not treated as passed.
- Crossrefs: write the true `source` (`ai_generated`, `openbible`, `word-based`, …), keep
  `verified = false` until the sound checks pass, and label unverified rows as leads wherever they
  are used. The read path and every prompt now do that labelling, and the exegesis panel shows an
  "Unverified lead" badge instead of evidence; the write path still labels every row
  `api_generated` (`lib/services/bible-data-service.ts:3478`), so the DB cannot yet be sampled by
  source.
- Never edit stored prose on a re-check. `aiv-6` returns the payload byte-identical, records every
  contradiction as an annotation, and keeps `stripped` only as history for rows an earlier policy
  already edited; a later run must still distinguish "the model did not say it" from "the verifier
  deleted it".

### 3.6 UI

Render the report, not a confidence percentage. AIV's "Confidence: 87%" comes from
`calculateConfidence` (`lib/services/enhanced-aiv-service.ts:356`), a function of frequency,
definition presence and context availability, not correctness; the route even deletes values within
0.05 of 0.7 (`app/api/translation/ai/route.ts:1330-1332`). Replace it with "3 claims checked · 1
removed" and per-field markers; hedge in the chrome, not in the model's voice.

## 4. Anti-rubber-stamp measures

The failure mode this repo spent a day fixing is a gate that reports success over an empty set, or
accepts everything. Each measure below has a number that must be published with every run.

1. **Non-vacuity.** Assert `claims_evaluated > 0` per surface and per language; assert the fixture
   run contains at least one `contradicted` and one `supported` case for every rule. A rule with no
   failing fixture is deleted or marked unproven.
2. **Fault injection on every run.** Mutate passing outputs (delete an interior word, shift a verse by
   one, swap a Strong's number, change Qal to Piel) and require the verifier to catch **every**
   injected defect. This is the precedent at `scripts/check-scripture-fidelity.ts:325-375`; it also fails the
   run when zero eligible samples are found. Runtime harness must print `caught/total` per class.
3. **Oracle-independence accounting.** Report echo checks separately from independent checks.
   Headline precision excludes `oracle: 'supplied'`; a 100% echo pass rate is never evidence.
   Mutation-test the verifier itself: disable each rule in a test build and require a fixture to
   fail. Property-test matchers on ellipsis, maqef, final sigma, ketiv/qere and versification.
4. **Hand-labelled precision and recall.** 200 claims per phase, stratified by language and check
   class, double-labelled, Cohen's kappa ≥ 0.8 before the labels are trusted. Report Wilson 95%
   intervals, not point estimates.
5. **Adversarial and evasion sets.** A "confident liar" fixture set where the model is instructed to
   fabricate citations/forms, and a benign set for false positives. Measure recall on the first and
   false-block rate on the second. Track claim density per 100 words before and after adding the
   claims field; a >30% drop means the model is withholding claims to pass, not improving.

## 5. How to prove it works

### 5.1 Fixtures

Use real verses, not synthetic ones:

| Fixture | Language | Injected defect | Expected verdict |
|---|---|---|---|
| John 1:1 | Greek | Quote `Ἐν ἀρχῇ ἦν λόγος` (drop ὁ) | contradicted |
| John 1:1 | Greek | Claim `ἦν` is aorist | contradicted |
| John 1:1 | Greek | Study λόγος with G2316 (θεός) | contradicted |
| Genesis 1:1 | Hebrew | Claim `בָּרָא` is Piel | contradicted |
| Isaiah 53:5 | Hebrew | Cite Isaiah 53:6 for a 53:5 quotation | contradicted |
| Daniel 7:13 | Aramaic | Valid form, wrong stem | contradicted |
| Jonah 1:2 | Greek (Swete) | Cite a Jonah 1:2 quotation against 1:10 | contradicted |
| Romans 3:24 | Greek | Fabricate "Paul quotes Isaiah 53:5" with no shared run | contradicted (ref) / unverifiable (connection) |
| Any | — | Clean model output | supported |

Capture real outputs into `tests/fixtures/runtime-claims.jsonl`; CI replays them offline, and
`--live` regenerates but never runs in CI. Assert the 15,010-form oracle is non-empty first.

### 5.2 Metrics

Per claim class, build a 2×2 table of verifier verdict vs human label. Precision = TP/(TP+FP);
recall = TP/(TP+FN). Report per class and language; never aggregate sound with weak. Also report
claims per response, share `unverifiable`, responses with zero claims (vacuity), removals per 100
responses, and ≥20 human-labelled negatives — a flagless verifier has undefined precision.

### 5.3 Gates

| Phase | Gate to continue |
|---|---|
| 0 | 200 labelled claims; kappa ≥ 0.8; every fixture class has a failing example |
| 1 | Blocking precision ≥ 0.95 (Wilson lower bound ≥ 0.90); recall ≥ 0.95 on injections; 0 false blocks on 100 clean claims; p95 added latency ≤ 200 ms; ≥ 90% of responses have one independent check |
| 2 | Per-surface precision ≥ 0.95; false-block ≤ 1%; ≥ 70% of citations checked; verifier cost delta < 35%; claim density stable |
| 3 | Recall on fabricated citations ≥ 0.90; if the checker only catches citations a regex would catch, delete the model-based part |

If phase 1 misses the precision floor, stop: removing true claims destroys trust in every other gate.

## 6. Cost and latency

Measured from this repo: Greek NT has 7,958 verses and 142,096 words; mean 17.9 words/verse, p95 30,
max 60; TAGNT provides Strong's and morphology for 100% of tokens. Static prompt sizes: AIV 1.8 KB,
commentary 1.7 KB, exegesis system+guide+template 5.7 KB, sermon system 3.7 KB. Output ceilings:
AIV 2,000 tokens, commentary 1,800, exegesis 4,000. Corpus load: 1.0 s and 213 MB for Greek alone;
the files are gitignored, so runtime must use the DB.

| Change | Extra tokens | Extra latency | Cost |
|---|---:|---:|---|
| Phase 1, no model change | 0 | 0-150 ms (one batched ref query) | $0 marginal |
| Claims field at generation | +100 input, +150-300 output | none (same call) | ~1.2-1.4× generation |
| Second verification call | +1.5-2.5k input, +200 output | +1-3 s | ~1.5-2× generation |
| Cache re-verification | 0 | +30-80 ms | negligible |

For scale, using 2025 `deepseek-chat` list prices ($0.27/M input, $1.10/M output — re-price before
committing), an AIV request at ~2,000 input / 700 output costs **$0.0013**. A claims field at
2,100 / 950 is **$0.0016** (+23%); a second call is **$0.0021** (+58%) and doubles critical-path
latency. Per 10,000 requests: +$3 versus +$7.60. The existing cross-reference generation already
allows 3,000 output tokens (`lib/services/bible-data-service.ts:2589`) plus 50 verse fetches — more expensive
than the verifier that would police it. Store the report with the payload and re-verify only on a
version bump, or the check becomes a tax on hot passages.

## 7. Honest limits

- **Meaning is not checkable.** The 0.97% precision result on "is this gloss the right sense?"
  (1 genuine defect in 103 suspects; `scripts/check-glosses.ts:37-43`) is the empirical answer. A verifier can
  confirm a gloss exists in a lexicon, not that it is right here. Do not ship a semantic score.
- **Translation fidelity is unverifiable.** Lexical coverage counts English keyword hits
  (`lib/services/translation-quality-service.ts:231-261`); it misses paraphrase, word order and theology. A second
  LLM judge is not an oracle; `TranslationQualityService` is already an LLM grading an LLM, and its
  scores should be labelled as opinion, not verification.
- **Pointing and cantillation are not checked.** Hebrew comparison is consonantal
  (`scripts/lib/fidelity-audit.ts:31-32`), so a wrong vowel passes. Runtime inherits this.
- **Edition and versification differences** are a false-positive source: Nestle/TR, ketiv/qere,
  Hebrew numbering, and `strength` sorting. Normalise both sides, use the repo's versification maps,
  and prefer annotate over block where the oracle cannot distinguish. Both maps are now measured
  rather than assumed: `lib/bible/hebrew-versification.ts` (58 differing English chapters across 23
  books, Psalms included) and `lib/bible/greek-versification.ts` (38 differing NT chapters, 109
  segments). Each is re-derived from morphhb/TAGNT in CI by `audit:versification`, `audit:psalms`,
  `audit:daniel` and `audit:greek`. A verse boundary that falls inside a stored verse has no
  sub-verse evidence, so claims on it grade `unresolved` rather than confirmed — a deliberate
  reduction in coverage, not an oversight.
- **No patristic corpus.** `data/scholars/raw` is empty and `scholar_works` has no ingestion in the
  repo. Attribution is unverifiable; the policy should forbid verbatim quotation rather than invent
  a check.
- **Echo blind spot.** If the DB row is wrong and the model repeats it, both agree. The offline
  corpora remain the authority; the runtime checker is a consistency check against production data.
- **False-positive cost.** A stripped true claim is a content regression. Keep a manual override
  table keyed by `(surface, reference, claim hash)`, review every override, and feed it to fixtures.

What remains unverifiable after all phases: whether a translation is faithful, whether a theological
inference is sound, whether an allusion is real, whether an attribution is accurate, and whether a
sermon application is responsible. Also, the model can omit claims, so "no claims" is never "no
errors". Do not build UI that implies otherwise.

## 8. Phases

**Phase 0 — fixtures and provenance (2 days).** Fix the cross-reference `source` label (still open)
and stop treating unverified rows as context (done on the read path and in prompts: they are
labelled leads). Capture and hand-label 200 real claims; build the mutation set.
Exit: kappa ≥ 0.8; every rule has a failing fixture.

**Phase 1 — smallest real increment (1 week).** Verify AIV word studies and citations, and gate AI
cross-references before saving. No prompt change, no model call, no new schema beyond a
`verification` column. Exit: the phase-1 gates above. If precision < 0.90, stop and record why.

**Phase 2 — commentary and sermon (2 weeks).** Add a `claims` array to both JSON contracts; verify
citations, `lexicalIntegrations`, `scriptureSupport`, `memoryVerse`, and crossref targets. Store the
report and re-verify cached rows. Exit: precision ≥ 0.95, false-block ≤ 1%, cost delta < 35%, claim
density stable.

**Phase 3 — prose and agents (2-4 weeks, optional).** Add `answer` + `claims` to the theologian and
research routes, unwrap server-side, adopt the attribution policy. Exit: if the only value is
citation regex, keep the regex and delete the envelope.

## 9. Recommendation

Build phases 0-2. The highest-leverage change is refusing to let unverified AI cross-references into
the database and into other prompts. The second is verifying AIV word-study fields, because a wrong
form or Strong's number is the error a learner cannot detect. Do not build a general theological
faithfulness checker, a translation scorer, or a confidence model. Those produce numbers that look
like verification and are not — the exact failure this repo already paid to remove from its gates.

## 10. Addendum, 2026-10-25: silent-incompleteness closures

Five defect classes were found and closed after phases 0-2 landed. Each was silent: no error, no
blank screen, no failing gate. They are recorded here because each one had a gate-shaped cause.

1. **A partial occurrence run was translated as a whole verse.** `fetchWordsFromSupabase` accepted
   any non-empty token array, and the verifier then checked claims against those same short tokens,
   so it could not notice a missing word. `lib/bible/occurrence-coverage.ts` now requires positions
   to start at 1 and be contiguous, with a whole-verse floor from Greek `context_window`. A provably
   partial verse returns 404 rather than a fragment.
2. **`aramaic_occurrences` is a partial derivative of `hebrew_occurrences`.** 193 of 268 Aramaic
   verses were short; 525 words were missing. Ezra 4:9 held 7 of 17. Seven verses were contiguous
   but truncated at the end, which contiguity cannot detect. The route and the oracle now merge both
   tables by `word_index` (Aramaic row wins) and read each word's own lexicon. `chapterLastVerse`
   was affected too: three chapters end in Hebrew, so their citations had been stripped as out of
   range.
3. **A withheld chapter tail was reported `complete: true`.** Only WEB and KJV had an expected
   verse count; ESV/NASB/CSB had none, so a definitive absence at the start of a withheld tail read
   as end-of-chapter. All five now use `expectedVerseCount` plus `omittedVerseNumbers`, and the
   reader shows an incomplete-chapter notice instead of a shorter chapter.
4. **A served edition was labelled as the requested one.** `BibleDataService` marks a WEB stand-in
   `NASB*`/`CSB*`/`KJV*`; the chapter path disclosed it, the single-verse path discarded
   `verse.version`, and both devotional generators discarded it while handing the text to a model
   that would happily print "NASB". `components/edition-notice.ts` owns the decoding; the pickers
   declare the stand-in before any read; `lib/services/devotional-scripture.ts` tells the model which
   edition it actually has and forbids naming another.
5. **Generated references named verses that do not exist.** The devotional reading plan asked for
   `Psalm 6:26-30` and `Philippians 6:1-15`, so on those days every provider missed and the model
   wrote the Scripture section from memory. Now clamped via `expectedVerseCount`, with a 366-day
   test that every reference resolves.

**Lesson citations** were swept against both maps: 15 wrong-chapter links in 3,096 lessons (5 Jonah
in MT/LXX numbering pointing at ESV chapter 2, 10 Daniel) now open the English chapter that contains
the text, with the numbering disclosed in the label. `tests/language-courses/versification-labels.test.ts`
fails if an href's chapter disagrees with its reference.

**Editorial decisions left open, deliberately:** whether to licence CSB/NASB (neither has a source;
both are served as WEB and labelled as such), and whether to relabel `Genesis 32:1-5`, whose MT range
straddles the chapter boundary while the taught forms do not.
