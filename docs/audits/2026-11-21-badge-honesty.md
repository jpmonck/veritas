# Badge honesty: 20 of 134 `contradicted` rows closed, 114 kept red

**Date:** 2026-11-21
**Verifier:** `aiv-18` (was `aiv-17`)
**Cost:** **$0.00** — the write pass made **0 model requests**. The regrade rail
aborted on every non-Supabase host and recorded `model requests attempted: 0`.
**Scope:** the 134 `cached_translations` rows whose stored
`metadata.verification.status` was `contradicted`. The English `translation`
column of every row was already correct and was not touched.

Record: [`2026-11-21-aiv-18-regrade.json`](2026-11-21-aiv-18-regrade.json).

## Bottom line

| Badge (`metadata.verification.status`) | Before | After |
| --- | ---: | ---: |
| `verified` | 5,366 | **5,374** |
| `partial` | 4,481 | **4,493** |
| `contradicted` | **134** | **114** |
| `unverifiable` | 27 | 27 |
| no verification report | 21,346 | 21,346 |
| **rows** | **31,354** | **31,354** |

**Closed: 20.** 8 rows are now `verified`; 12 are `partial`
(`partially_verified`). **114 stay `contradicted`** because the class cannot be
distinguished mechanically from a wrong written form without loosening the
verifier. No row moved to a worse grade (`degradations: []`,
`new_contradictions: []`, `would move to contradicted: 0`,
`failed to compute: 0`).

The rule is unchanged: a claim that the verse writes a form it does not write
still fails. The 20 closures are claims that were **never presence assertions**
— a citation scoped to another verse, an etymology component, a grammatical
label, or an explicit concept/status/greeting label. Those claims are now
**not extracted**, so they are not graded at all; the rows' remaining claims
carry the badge.

## Why the closures cannot pass a wrong form

Every rule added in this pass lives in `lib/verification/extract.ts`, inside
`namesDeniedOrElsewhere` (or a narrow helper it calls). That function answers
one question: *did the prose assert this form is written in this verse?* It
does not compare forms, does not consult a stem, and is not called by
`verify.ts`. A form that survives extraction is still checked by exact
form/lemma/Strong's membership against the verse's oracle tokens. The negative
invariants are re-asserted claim-by-claim by `tests/verification/aiv-16-frames.test.ts`
and the per-rule tests below:

- `ἀγαπάω` ≠ `ἀγάπῃ` (Jude 1:21) — still contradicted;
- `λέγω` ≠ `λόγος` (John 1:1) — still contradicted;
- `τελώνης` ≠ `τελώνιον` (Matthew 9:9) — still contradicted;
- `τίθειται` ≠ `τέθειται` (Mark 15:47) — still contradicted;
- John 1:39 `ὥρα δεκάτη` — still contradicted (`wordStudies[].word` is still not
  a prose field);
- Ephesians 3:20 `ἐκ` — still contradicted;
- **Matthew 26:74** — still `contradicted` at `aiv-18`; only the `κατά` prefix
  span is withheld, and its headword `καταθεματίζω` is still asserted and still
  absent.

## The 20 closures

| Reference | Before | After | Ledger | Frame class |
| --- | --- | --- | --- | --- |
| 1 Corinthians 7:5 | `contradicted` | **`verified`** | 17/17 | "ideal of concord (συμφωνία)" — concept label |
| Acts 13:19 | `contradicted` | **`verified`** | 12/12 | "combines κατά … κλῆρος … δίδωμι" — etymology component |
| Ephesians 1:2 | `contradicted` | **`verified`** | 19/19 | "the conventional χαίρειν" — greeting label |
| Ephesians 4:10 | `contradicted` | **`verified`** | 18/18 | "theme of divine fullness (πλήρωμα)" — concept label |
| Judges 8:2 | `contradicted` | **`verified`** | 18/18 | "comparative use of מִן" — grammatical label |
| Philemon 1:11 | `contradicted` | **`verified`** | 13/13 | "a pun on the name Onesimus (Ὀνήσιμος)" — pun label |
| Psalms 89:9 | `contradicted` | **`verified`** | 10/10 | "infinitive construct of נָשָׂא" — grammatical label |
| Romans 1:12 | `contradicted` | **`verified`** | 17/17 | "combining σύν … παρακαλέω" — etymology component |
| 1 Corinthians 11:31 | `contradicted` | `partial` | 20/20 | "(cf. 11:28, δοκιμαζέτω)" — cited-verse scope |
| 1 Timothy 1:14 | `contradicted` | `partial` | 19/19 | "intensifying πλεονάζω with ὑπέρ" — etymology component |
| Acts 5:29 | `contradicted` | `partial` | 19/19 | "combines πείθω … ἄρχω" — etymology component |
| Acts 10:15 | `contradicted` | `partial` | 30/30 | "κοινός … was a technical term" — term label |
| Colossians 1:2 | `contradicted` | `partial` | 15/15 | "the Greek epistolary salutation (χαίρειν)" — greeting label |
| Ezekiel 34:29 | `contradicted` | `partial` | 16/15 | "imagery in later prophets" — other-verse scope |
| Genesis 23:20 | `contradicted` | `partial` | 20/16 | "his status as a resident alien (גֵּר)" — status label |
| Hebrews 10:20 | `contradicted` | `partial` | 16/15 | previous verse's "confidence (παρρησίαν) and entering (εἴσοδον)" |
| John 1:22 | `contradicted` | `partial` | 24/24 | "the Johannine theme of testimony (μαρτυρία)" — concept label |
| John 5:39 | `contradicted` | `partial` | 12/11 | "the theme of testimony (μαρτυρία)" — concept label |
| Numbers 17:7 | `contradicted` | `partial` | 13/11 | "Hiphil of נוּחַ" — binyan label |
| Romans 8:37 | `contradicted` | `partial` | 25/25 | "intensifying νικάω with ὑπέρ" — etymology component |

The 12 `partial` rows are not euphemisms. Each still has at least one claim the
index could not settle, and the reader surfaces it. For example 1 Corinthians
11:31's ledger lists
`quotation is not in 1 Corinthians 11:31; it may belong to an uncited passage`,
and Genesis 23:20 has four transliteration-scheme mismatches. Those appear in
the always-visible unresolved list (slate), not behind the disclosure.

## Bucket table (the 134)

The live annotation partition is the measurement; the bucket names follow
`2026-11-18-contradicted-219.md`.

| Bucket | Of the 134 | Closed | Left | Why |
| --- | ---: | ---: | ---: | --- |
| 1a. Quotation / compressed citation | 36 | 0 | 36 | The three-token cap and quote-contiguity rule are deliberate; raising them lets a fabricated phrase pass. |
| 1b. Grammatical / binyan label | 3 | **3** | 0 | Bounded marker set ("comparative use of", "infinitive construct of", `Qal`…`Hithpael` + "of"). |
| 1c. Etymology / compound component | 5 | **5** | 0 | Requires a compound/hapax headword plus "combines"/"intensifying"/"intensive prefix". |
| 1d. `cf.` / named-verse scope | 1 | **1** | 0 | Requires `cf.`/`compare` + chapter:verse immediately before the word. |
| 2. Concept / status / greeting / term label | 9 | **9** | 0 | Requires an explicit label and the parenthetical/quote. |
| 2b. Neighbouring-verse list / "later prophets" | 2 | **2** | 0 | Requires the prepositional scope phrase; the verbatim marker set is unchanged. |
| 3. Provenance rows (earlier `stripped`) | 5 | 0 | 5 | An earlier verifier removed text from these payloads; a re-check must not silently re-badge them. |
| 4. Lexicon filing / index defect | 19 | 0 | 19 | No written form resolves through the index; `hebrew_words`/`greek_words` are out of scope and a bulk remap is forbidden. |
| 5. Written form is a different inflection / related lexeme / slip | 61 | 0 | 61 | The only string rule available (a shared stem) is exactly what makes `ἀγαπάω`/`ἀγάπῃ` and `λέγω`/`λόγος` match. **Declined.** |
| **Total** | **134** | **20** | **114** | |

(The columns sum to 141 because seven of the 114 carry two live failures: 1
`quote`+`form`, 1 `quote`+`lemma`, 5 `form`+`lemma`.)

A cleaner statement of the residue:

- **36** rows carry a quotation / citation failure (`quote-occurrence`).
- **19** rows carry a `lexical-lemma` failure ("the corpus files no written form
  X under any entry") — the lexicon bucket.
- **61** rows carry a `lexical-form` failure (a form the verse does not write).
- **5** rows are provenanced only by historical removals.
- **35** of the 36 quote rows carry nothing else; **55** of the 61 form rows
  carry nothing else; **12** of the 19 lemma rows carry nothing else.

## The rules added, with the invariant for each

### 1. `cf.` / `compare` + chapter:verse in front of the word

```ts
const CF_REFERENCE_BEFORE =
  /(?:\bcf\.|\bcompare)\s+(?:(?:[1-3]\s*)?[A-Z][A-Za-z]+\.?\s+)?\d+:\d+(?:\s*[-–]\s*\d+)?\s*[,:]?\s*$/iu
```

*Closed:* 1 Corinthians 11:31 → `partial`. *Invariant:* the marker must end the
same clause immediately before the word. "The word δοκιμαζέτω appears here. The
parallel is in 11:28." still extracts `δοκιμαζέτω`; "(cf. the same verb
elsewhere)" does not match. Test:
`tests/verification/aiv-18-frames.test.ts` → *keeps a word when "cf." is in
another clause or has no verse*.

### 2. Grammatical / binyan label

```ts
const GRAMMATICAL_LABEL_BEFORE =
  /(?:comparative\s+use\s+of|infinitive\s+construct\s+of|(?:qal|niphal|niph\W?al|piel|pual|hiphil|hophal|hithpael|hitpael|hithpolel|polel|polal|poel|pilpel)\s+of)\s*['"“”‘’(\[]?\s*$/iu
```

*Closed:* Judges 8:2, Psalms 89:9, Numbers 17:7. *Invariant:* the grammatical
category must be named. Bare "the use of מִן in this clause" still extracts
`מִן`; a word that is merely mentioned near a binyan is unaffected. Tests:
*withholds a comparative preposition named as such*, *withholds an infinitive
construct named as such*, *withholds a binyan label*, *keeps a bare "use of"
without the grammatical category*.

### 3. Etymology / compound component

A sentence is an etymology frame only when it (a) names a compound or hapax
headword (`compound verb`, `verb <Greek/Hebrew> (…)`, `hapax legomenon`,
`intensive prefix`) and (b) says the headword `combines`, `intensifying`,
`intensive prefix`, `strengthens`, or continues a list with `with`/`and`. Only
the component span is withheld; the headword is kept.

*Closed:* Acts 5:29, Acts 13:19, 1 Timothy 1:14, Romans 1:12, Romans 8:37.
*Invariant:* the headword is still a claim. Matthew 26:74's
`καταθεματίζω` stays extracted and stays contradicted; only `κατά` is withheld.
Tests: *withholds the components of πειθαρχεῖν*,
*withholds both components of ὑπερεπλεόνασεν*, *withholds a three-part component
list*, *does not treat a plain "combines" as a component marker*, *does not
suppress a word merely because a compound is named*, *keeps the hapax headword
while withholding its prefix (Matthew 26:74)*.

### 4. Concept / status / greeting / technical-term label

```ts
const CONCEPT_GLOSS_BEFORE =
  /(?:concept|idea|notion|ideal|virtue|theme|category)\s+of\s+(?:the\s+)?(?:[A-Za-z][A-Za-z'’-]*\s+){0,3}[([]\s*$|status\s+as\s+(?:a|an)\s+(?:[A-Za-z][A-Za-z'’-]*\s+){0,3}[([]\s*$/iu
const CONCEPT_LABEL_AFTER =
  /^\s*\([^)]{0,40}\)\s*(?:is|was)\s+(?:a|an)\s+(?:technical\s+term|concept|idea|label)\b/iu
```

`wordplay`/`pun on` were added to the existing `CONCEPT_BEFORE` marker set.

*Closed:* 1 Corinthians 7:5, Ephesians 4:10, Philemon 1:11, Genesis 23:20,
Acts 10:15, John 1:22, John 5:39. *Invariant:* the label and the bracket/quote
are both required. A bare apposition — "the household (οἶκος)" — still
extracts `οἶκος`; "The status of the field (הַשָּׂדֶה)" still extracts the
field; a bare "greeting" is not a frame. Tests: *keeps a bare apposition that
names the verse's word*, *withholds the name that carries the pun*, *keeps the
words the verse actually spells*, *withholds a status label*, *does not treat a
bare "status" as a frame*, *withholds an explicit "was a technical term"
label*.

### 5. Greeting label and neighbouring-verse scope

`GREETING_LABEL_BEFORE` requires `greeting|salutation|conventional` plus a
bracket/quote. *Closed:* Ephesians 1:2, Colossians 1:2. The existing
`OTHER_VERSE_BEFORE/AFTER` was broadened to accept "in the later/former
prophets…". *Closed:* Ezekiel 34:29, Hebrews 10:20. *Invariant:* the
prepositional phrase is still required; "the theme of X" is not "in later
prophets". Tests: *withholds the Greek salutation in Colossians 1:2*,
*withholds the conventional greeting in Ephesians 1:2*, *withholds a word
attributed to later prophets*, *withholds the second word of a previous-verse
list*.

## Rules considered and declined

| Candidate | Rows | Decision |
| --- | ---: | --- |
| Stem / inflection match for lexical claims | ~55 form rows | **Declined.** It is the exact rule that would make `ἀγαπάω`/`ἀγάπῃ`, `λέγω`/`λόγος`, `τελώνης`/`τελώνιον` and `τίθειται`/`τέθειται` pass. |
| Raise `COMPRESSED_CITATION_MAX_TOKENS` (3) | ~35 quote rows | **Declined.** It would let a fabricated phrase pass as `unresolved` because its words occur somewhere in the verse. |
| Treat `wordStudies[].word` as a prose field | ~14 | **Declined.** It would let John 1:39's `ὥρα δεκάτη` pass; the field is the study's subject, not a construction name. |
| Lexicon headword → Strong's carrier test | 0 confirmed | Measured before; still closes nothing. The model's lemma is almost always a different lexeme. |
| Merge `πραΰτης` (G4240) into `πρᾳότης` (G4236) | 3 | **Declined.** The spellings are variants of the same word, but a bulk Strong's remap is forbidden by the repository's data rules; the lexicon filing is a separate editorial decision. Left red. |
| An `acknowledged` flag | remaining | **Declined.** No code reads it, and adding one would let a metadata write silence a verifier designed to fail closed. |

## Rows that did not fit a known bucket

No new frame class was found. Three rows needed a note:

- **2 Peter 1:14** — the live annotation reads
  `σκηνάς is not a form or lemma in 2 Corinthians 5:1`. That is correct
  behaviour, not a defect: the prose quotes 2 Corinthians 5:1, so the word is
  checked against the cited verse. It stays red because the quoted words are
  not in 2 Corinthians 5:1 either.
- **Acts 10:15** — the `citation-existence` failure
  (`"1 Macc" is not a canonical book name`) is historical; the live residue is
  the `κοινός` index gap. The row is `partial`, and its open claim is listed.
- **John 1:22** — two rows share the reference (one `partial`, one `verified`).
  That duplication predates this pass; this pass did not create or merge rows
  (`rows created: 0, deleted: 0`).

## UI honesty

No new state was introduced, so no badge copy changed. `partially_verified`
already renders as **"Partially verified"** (en), **"Partiellement vérifiées"**
(fr), **"Verificadas en parte"** (es), **"部分已核实"** (zh) and
**"部分已核實"** (zh-Hant) through `locales/*/components.json`. The badge is
never the only signal:

- contradicted claims render in rose, always visible, under the verse;
- historical removals ("an earlier verifier flagged this … no longer holds a
  contradiction") render in amber and are labelled `historical`;
- claims the index could not settle render in slate via
  `VerificationUnresolvedView`, with the verifier's own sentence
  ("quotation is not in …; it may belong to an uncited passage").

The 12 new `partial` rows therefore show the badge **and** the sentence that
explains why they are not `verified`. Nothing was re-badged green by hiding a
problem.

## Digest accounting

Same definition as `scripts/lib/cached-prose-digest.ts` (identity + the five
prose columns, one SHA-256 per row over sorted `id:hash`):

| | Rows | Prose digest |
| --- | ---: | --- |
| Before | 31,354 | `300b663eca315de2a1f4b5fb432264486b9592a268cd86f1b78b4b7cda428dad` |
| After | 31,354 | `300b663eca315de2a1f4b5fb432264486b9592a268cd86f1b78b4b7cda428dad` |

Metadata digest moved `3626e1c4c78e2d62415d3b78b2aa5647b5eb1985009d57c7749fcc8911d34368`
→ `f3f94ed6ac0172b33a2b2d8ce0bde9e391fe23d9d05888ad8f14693a0a2088bd`.
Write-phase counters: `prose moved rows: 0`, `prose moved on a written row: 0`,
`metadata keys moved on a written row: 0`,
`needsRegeneration cleared on a written row: 0`,
`metadata moved outside the written set: 0`, `rows created: 0, deleted: 0`.

## Regrade proof

Command:
`npx tsx scripts/aiv-12-regrade.ts --ids-file=/tmp/aiv-ids-134.json --json=docs/audits/2026-11-21-aiv-18-regrade.json`

```
transitions:
  contradicted -> contradicted               114
  contradicted -> partially_verified         12
  contradicted -> verified                   8
failed to compute: 0
would move to contradicted: 0
write phase: written; reports differing: 134; written: 134
model requests attempted: 0
prose digest equal: true
```

## Tests

`npx tsc --noEmit` — clean.

`npx vitest run` — **216 files / 3,132 tests passed** (baseline 215 / 3,107; the
new `aiv-18-frames.test.ts` adds 1 file and 25 tests).

## Files

- Modified: `lib/verification/extract.ts` (five frame classes), `lib/verification/index.ts`
  (`VERIFIER_VERSION = 'aiv-18'`), `tests/verification/accuracy.test.ts`,
  `tests/verification/claim-scope.test.ts`, `tests/verification/aiv-11-frames.test.ts`
  (version pins).
- New: `tests/verification/aiv-18-frames.test.ts`,
  `docs/audits/2026-11-21-badge-honesty.md`,
  `docs/audits/2026-11-21-aiv-18-regrade.json`.
- Not touched: any prose column, `verify.ts`, `app/read/**`, `app/lexicon/**`,
  `lib/seo/**`, `locales/**`, `lib/rate-limit/**`, `hebrew_words`,
  `greek_words`, `aramaic_words`, `hebrew_occurrence*`, `scripts/tmp/`,
  `scripts/warm-*.ts`, existing `docs/audits/*.md`.
