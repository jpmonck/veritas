# Multilingual AIV verification

Status: design proposal, 2026-11-15. **Not implemented.** No route, prompt, verifier,
cache row or migration was changed to produce this document; every claim below was read
from the code or measured against the live project (`quxkresmbyfgfzaemadj`) and is cited.

Scope: the AIV translation surface (`app/api/translation/ai/route.ts`, `lib/verification/*`)
extended from English-only to `en`, `fr`, `es`, `zh` (Simplified) and `zh-Hant`
(Traditional), generated **directly from the source languages** rather than through English.

Companion: `docs/runtime-ai-verification.md`. This document assumes that design and its
measured findings and does not re-audit the current verifier or its cost model. It replaces
one part of it: the assumption that the payload is English prose that a regex can read.

**Verdict.** Keep the verifiable spine and move it out of prose. The claim classes that
matter — citation, quoted source text, form, Strong's number, lemma, transliteration,
morphology — are assertions about the *Hebrew or Greek*, and those assertions do not change
when the output language changes. Only the reader-facing prose and the model's paraphrase
of its own output are language-bound, and neither was ever soundly checkable. So the payload
must carry a language-neutral `claims[]` array, the prose must contain no verifiable
assertion that is not backed by one, and a payload with no source-scope claim must be
reported `unverifiable` — never `verified`. One thing is new and cheap: the app already
serves LSG, RV1909, CUVT and CUVS, so each target language has a public-domain edition to
compare against for gross errors. That comparison is a divergence detector, not a quality
score, and it must annotate rather than block.

## 1. The problem, measured

### 1.1 AIV is English in the prompt, not in the schema

`lib/bible/versions.ts` declares AIV once, with `language: 'en'`. The prompt hard-codes the
target:

```
app/api/translation/ai/route.ts:1259
  const prompt = `You are an expert biblical translator specializing in ${sourceLanguage}
  texts. Translate the following ${sourceLanguage} passage into English with ${style} equivalence.
```

Nothing else in the generation path consults a target language. `ui_language` is read from
`context.uiLanguage` (which the reader sends, `components/bible-reader.tsx:1175`) and used
**only** as a cache-key column (`route.ts:1913-1931`, `route.ts:1980-2010`). The result is
already in the table: rows keyed to a non-English locale whose text is English.

| `ui_language` | AIV rows | rows with a stored report | prose actually in |
|---|---:|---:|---|
| `en` | 29,354 | 64 | English |
| `fr` | 69 | 0 | English |
| `zh` | 28 | 0 | English |
| `es` | 6 | 0 | English |

Counts are every row the AIV prompt wrote, including the 22 `generation_mode = 'lexicon'`
English rows. Rows with `translation_style` `translate-box-v1` are a different generator and
are excluded.

Sampled, not inferred: the `fr` key holds *"so that you may walk in a manner worthy of the
Lord…"* (Colossians 1:10), the `zh` key holds *"In the beginning, God created the heavens and
the earth"* (Genesis 1:1), the `es` key holds *"In the beginning was the Word…"* (John 1:1).
A French reader today is served English under a French cache key, with an AIV label and a
verification badge. That is the status quo this design replaces, and it is also why the
existing non-English rows cannot be trusted or "re-verified" — they are not translations.

Measured with `select` on `cached_translations`, 2026-11-15.

### 1.2 The locale key cannot distinguish Traditional from Simplified

`detectUiLanguage` truncates the tag:

```
app/api/translation/ai/route.ts:184-193
  return preferred.trim().split('-')[0].toLowerCase()
```

So `zh-Hant` is stored as `zh`, which is the *Simplified* key. The unique index is
`(reference, source_language, ui_language, translation_style, generation_mode)`
(`supabase/migrations/20250204000000_cached_translations.sql:25-26`), so a Traditional reader
and a Simplified reader upsert the same row. The database already accepts full tags — the same
table holds `zh-Hant` rows written by the translate-box path (`translation_style`
`translate-v1` / `translate-box-v1`) — and `lib/i18n.ts:35` (`normalizeLocale`) already folds
`zh-TW`/`zh-HK`/`zh-Hant` correctly. The truncation is the bug, not the schema.

### 1.3 Prose extraction is English-shaped and gets worse in every target language

The extractor was designed for English output:

- `lib/verification/references.ts:38-39` matches `[A-Z][A-Za-z]+` followed by `chapter:verse`.
  *"Jean 3:16"*, *"Juan 3:16"*, *"約翰福音 3:16"* match nothing. A French insight that cites a
  verse in French produces **zero** citation claims and no warning.
- `lib/verification/morphology.ts` matches English grammar terms ("aorist", "qal"). *"aoriste"*,
  *"aoristo"*, *"分詞"* produce nothing.
- `scriptSpans` still finds source-script quotations, so `quote` survives — but the binding
  heuristics ("is this the study verse?") were tuned on English sentence shapes.

The consequence is not "fewer checks"; it is that a French payload looks *clean* while
containing assertions nothing examined. Which brings the next problem.

### 1.4 The report already says `verified` when nothing was checked

`reportStatus` treats the `display` claim as a settled fact:

```
lib/verification/index.ts:126-138
  function reportStatus(results: ClaimResult[], blocked: boolean): VerificationReport['status'] {
    if (blocked) return 'blocked'
    const settled = results.some(
      (result) => result.verdict === 'supported' || result.verdict === 'contradicted',
    )
    return settled ? 'verified' : 'unverifiable'
  }
```

and the display check returns `supported` for any non-empty prose payload:

```
lib/verification/verify.ts:225-232
  return {
    claim, verdict: 'supported', check: 'sound', oracle: 'none', action: 'keep',
    evidence: 'the displayed text is not mostly source-script letters',
  }
```

`display` is emitted whenever `translation` is non-empty (`extract.ts:440-441`). So for every
AIV payload that exists, `settled` is true and `report.status` is `verified`.

The ledger is the one place a three-way grade is actually decided:

```
lib/verification/ledger.ts:147-166
  if (checked === 0) return 'unverified'
  // …
  if (matched === checked && input.unresolved === 0 &&
      checked >= MINIMUM_CHECKED && soundChecked >= MINIMUM_SOUND_CHECKED) {
    return 'verified'
  }
  return 'partially_verified'
```

It excludes display from `checked`, which is why the ledger can be right while the report is
wrong. The two disagree, and the report is the thing that is stored, version-matched and
reused. That is the defect §5 removes.

The commentary surface escapes this particular path by accident, not by design: it emits no
`display` claim (`extract.ts:566-643`), so its status is settled only by a real claim. It also
has no ledger (`index.ts:274-290`), which matters in §5.

Measured on the live table, 2026-11-15:

| `report.status` | ledger grade | rows |
|---|---|---:|
| `verified` | `verified` | 40 |
| `verified` | `partially_verified` | 16 |
| `verified` | `contradicted` | 8 |
| `unverifiable` | any | 0 |

64 reports, 64 of them `verified` — including 8 whose own ledger says claims were contradicted
and stripped. A gate whose only observed output is success has demonstrated nothing. This is
the laundering the design has to remove *before* adding languages, because multilingual output
is exactly where the zero-claim case becomes common.

### 1.5 What is already right

The current claim model is the asset. `ClaimClass` (`lib/verification/types.ts:37-45`) is
already a list of assertions **about the source text**, and `ClaimVerifier` settles them
against `greek_occurrences`/`hebrew_occurrences`/the lexicon (`lib/verification/oracle.ts`).
None of that changes with the output language. The work is to stop routing those assertions
through target-language prose.

## 2. Principle

> **Verify the spine. Never verify target-language prose by parsing it.**

| `ClaimClass` | Oracle | Value carried today | Changes with output language? | v2 home |
|---|---|---|---|---|
| `citation-existence` | chapter counts + versification maps | *"John 1:1"* / *"Jean 3:16"* | the **written form** does; the identity does not | `claims[].reference` (canonical) |
| `quote-occurrence` | occurrence rows | source-script run | no | `claims[].quote` |
| `lexical-form` | occurrence rows | λόγος | no | `claims[].form` |
| `lexical-strongs` | occurrence/lexicon join | G3056 | no | `claims[].strongs` |
| `lexical-lemma` | lexicon | λόγος | no | `claims[].lemma` |
| `lexical-transliteration` | lexicon, folded | logos | no (scheme is fixed) | `claims[].transliteration` |
| `morphology` | morph code → catalogue | `greek.tense.aorist` | no (an enum) | `claims[].construction` |
| `sense` | none | a gloss sentence | **yes** | `wordStudies[].definition` (prose) |
| `display` | script heuristic | the rendering | **yes** | `translation` (prose) |

The design follows mechanically:

1. Every verifiable assertion is a **structured claim whose value is not target-language prose**.
2. The reader-facing prose may not state a source fact on its own authority; it renders one.
3. Verification never needs to parse `fr`, `es` or `zh`. It parses a JSON object whose values
   are Strong's numbers, morphology codes, source-script forms and canonical references.
4. What is left in prose is, by construction, `unverifiable` — the same 64-of-82 field types
   the English design already refuses to score.

## 3. The v2 payload contract

`schema: "aiv-claim-v2"`. The legacy shape (`{translation, insights, wordStudies}`) remains
valid **for `en` only**, as `aiv-prose-v1`, so the 29,354 English rows are not mass-downgraded
when the verifier version turns over. Non-English output requires v2.

### 3.1 Top level

| Field | Kind | Verified | Notes |
|---|---|---|---|
| `schema` | structural | n/a | `aiv-claim-v2`; unknown value = contract failure |
| `outputLanguage` | structural | n/a | full BCP-47: `en`,`fr`,`es`,`zh`,`zh-Hant`; must equal the request |
| `reference` | **claim** (`citation-existence`) | yes | canonical Latin book id + `chapter:verse`; never a localised name |
| `translation` | **prose** | no | target language only; must contain **zero** source-script runs |
| `claims[]` | **claim** | yes | §3.2 |
| `insights[].text` | **prose** | no | target language; `{{c1}}` placeholders only, no raw source material |
| `insights[].claimIds` | structural (binding) | n/a | every placeholder resolves; every id exists |
| `wordStudies[]` | mixed | partly | §3.3 |
| `crossReferences[]` | **claim** (`citation-existence`) | yes | structured; replaces citations typed into prose |

`translation` never contains Hebrew or Greek. The existing script-echo check blocks a payload
that is *mostly* source-script (`verify.ts:208-224`); a single embedded Greek word passes it,
which is why v2 makes the rule absolute and enforces it in the §3.4 scan. A transliteration
("alléluia", "hosanna") is permitted because it is Latin-script, and is not a claim.

### 3.2 Claim object

| Field | Applies to | Verified by | Strength |
|---|---|---|---|
| `id` | all | — | — |
| `kind` | all | closed enum; unknown kind = contract failure, not an ignorable claim | — |
| `reference` | citation, quote, lexical, morphology | chapter counts, version maps | sound |
| `quote` | quote | contiguous match inside the cited verse | sound |
| `form` | lexical, morphology | occurrence rows | sound |
| `strongs` | lexical | occurrence/lexicon join | sound |
| `lemma` | lexical | lexicon | sound |
| `transliteration` | lexical | lexicon, folded | weak |
| `construction` | morphology | morph code → construction catalogue | weak |
| `bind` | all | `{field, sentence}` — where the claim is rendered | structural |

Nothing in this object is a sentence in any human language. `construction` is a catalogue id,
not the label the reader sees; the label is localised at render time from the shared catalogue
`scripts/lib/curriculum-morphology.ts`.

### 3.3 Word study

| Field | Kind | Notes |
|---|---|---|
| `word` (source script) | **claim** `lexical-form` | the only place a source form may appear |
| `strongs`, `lemma`, `transliteration` | **claim** | as above |
| `morphology[]` | **claim** (weak) | `{construction, form?}` |
| `definition` | **prose** | target-language gloss; `sense`, always `unverifiable` |
| `note` | **prose** | target-language comment |
| `claimIds` | structural | |

This is a strict improvement on the current English contract, where `contextualMeaning` is
free target prose that a regex reads for grammar terms. In v2 the grammar assertion is a
claim and the prose is a comment.

### 3.4 Binding prose to claims

The model is told, in the output contract:

- `translation` and `insights[].text` are for the target language. **Do not write a Hebrew or
  Greek word, a Strong's number, or a verse reference in them.** Where such a fact is needed,
  write `{{c1}}` and define `c1` in `claims`.
- Every grammar, morphology, lexical or citation statement must be a claim. Prose may make
  judgements (tone, emphasis, theology) and nothing else.

The server enforces four things; the first two are mechanical and cheap.

1. **Placeholder resolution.** `{{cN}}` is replaced by a locale-formatted rendering of the
   claim: `λόγος (G3056)` in any language, or `Jean 3:16` from `localisedBookName`
   (`lib/bible/book-names.ts:66`). An unresolved or duplicate placeholder is a contract
   failure.
2. **Unbound-assertion scan.** Each prose field is scanned for source-script runs, the
   `[GHA]\s?\d{1,5}` pattern, and canonical or per-locale citation patterns. Any hit outside a
   placeholder is an `unbound-assertion` claim. It is not "unverifiable" — the text is present,
   so the assertion definitely exists and is definitely unbound. Policy: strip the span and
   record it.
3. **Grammar jargon scan.** A per-locale list (~30 terms per locale: `aoriste`, `aoristo`,
   `parfait`, `génitif absolu`, `分詞`, `詞幹`…) flags a grammar statement in prose. Weak:
   annotate, because the same word can be used non-technically.
4. **Claim density.** `claims.length` and `claims.length / prose sentence count` are recorded.
   A payload with five sentences and zero claims is visible in the report, not silently clean.
   Density is a metric, never a pass condition.

Limits, stated plainly: a claim made in purely semantic prose (*"this word carries the idea of
substitution"*) is not detectable by (2) or (3), and is not verifiable by any oracle. It is the
same class the English design already refuses to score. The contract closes the *channel* for
source assertions; it does not make prose true.

### 3.5 Rendering

The renderer is the only place localisation touches verified material, and it is pure:

```
claims (verified) ──► render {{cN}} ──► translation / insights (displayed)
                    └► localisedBookName(claim.reference)
                    └► morphology label from the shared catalogue
```

The model is never asked to write "Jean 3:16". It is asked for `John 3:16`. The wrong-language
book name therefore cannot enter the verified set, and the French reader still gets "Jean".

## 4. Claim classification and policy

Per-claim strength and action. This extends the table in
`docs/runtime-ai-verification.md` §3.4; the sound/weak split is preserved because the reason
for it (measured precision) has not changed.

| Class | Source | Strength | On contradiction |
|---|---|---|---|
| `display` | `translation` script ratio | sound | block the response |
| `citation-existence` | `claims[].reference`, `crossReferences[]` | sound | strip the claim and its bound sentence |
| `quote-occurrence` | `claims[].quote` | sound | strip the quote span |
| `lexical-form` | `claims[].form` | sound | strip the word study |
| `lexical-strongs` | `claims[].strongs` | sound | replace if unambiguous, else strip |
| `lexical-lemma` | `claims[].lemma` | sound | replace if unambiguous, else strip |
| `lexical-transliteration` | `claims[].transliteration` | weak | annotate |
| `morphology` | `claims[].construction` | weak | annotate |
| `terminology` | glossary, per locale | weak | annotate |
| `unbound-assertion` | prose scan (§3.4) | sound for presence | strip the span |
| `sense` | `wordStudies[].definition` | none | keep; never badge |
| `edition-divergence` | report block (§7), not a claim | weak | annotate |

Two changes to the existing model are required:

**`display` must be script-aware per target language.** Today the check counts source-script
letters against Latin letters (`extract.ts:404-416`). That works for `en`, `fr` and `es` and is
vacuous for `zh`: a Chinese `translation` full of Hebrew has zero Latin letters but also zero
Han characters, and the payload passes. v2 needs `targetScript(outputLanguage)` — Latin for
`en`/`fr`/`es`, Han for `zh`/`zh-Hant` — and should reject a payload whose target-script ratio
is below a floor, and specifically a `zh` payload with **zero** Han characters.

**`claimClass()` and the ledger must learn the new kinds.** `terminology` is a weak ledger
category; `unbound-assertion` is not a category at all — it produces a strip, and a strip
forces `grade: 'contradicted'` (`ledger.ts:139`). That is deliberate: an assertion that
bypassed the contract should cost the payload its grade.

## 5. The zero-claim rule

This is the rule the whole design turns on:

> A payload that yields **zero source-scope claims** is `unverifiable`. It is never `verified`,
> never `partially_verified`, and never counted as a pass.

"Source-scope" means a claim whose value is a fact about the source text:
`citation-existence`, `quote-occurrence`, `lexical-form`, `lexical-strongs`, `lexical-lemma`,
`lexical-transliteration`, `morphology`. `display` is not source-scope; `sense` is not
verifiable. Today the display claim alone upgrades a payload to `verified` (§1.4).

### 5.1 The exact change

`lib/verification/index.ts`:

```ts
const SOURCE_SCOPE: ReadonlySet<ClaimClass> = new Set([
  'citation-existence', 'quote-occurrence',
  'lexical-form', 'lexical-strongs', 'lexical-lemma', 'lexical-transliteration',
  'morphology',
])

function reportStatus(
  results: ClaimResult[],
  blocked: boolean,
  ledger: VerificationLedger,
): VerificationReport['status'] {
  if (blocked) return 'blocked'
  const sourceSettled = results.some(
    (r) => SOURCE_SCOPE.has(claimClass(r.claim)) &&
      (r.verdict === 'supported' || r.verdict === 'contradicted'),
  )
  // Zero source claims is not a pass, however clean the prose looks.
  if (!sourceSettled || ledger.checked === 0) return 'unverifiable'
  // One source of truth: the report may not outrank its own ledger.
  return ledger.grade === 'verified' ? 'verified' : 'unverifiable'
}
```

`VERIFIER_VERSION` must move to `aiv-2` (`index.ts:41`) because the stored reports no longer
mean what they said.

If the status type is widened (recommended below), the mapping is one-to-one with the ledger —
`verified`→`verified`, `partially_verified`→`partial`, `contradicted`→`contradicted`,
`unverified`→`unverifiable` — and `blocked` stays separate, because it means the payload was
not served at all. Without the widening, a stripped payload reports `unverifiable` while its
ledger still says `contradicted`; the reader sees the ledger, but any log that reads `status`
loses the distinction.

Two ordering consequences, both small and both easy to get wrong:

1. In `verifyAivTranslation` the status is computed inside the report literal at
   `index.ts:178` and the ledger is built at `index.ts:187`. The ledger must be built first.
   `verifyCommentary` calls the same predicate at `index.ts:280` and builds no ledger at all;
   it must either build one or keep a two-argument form. It is not affected by the display-only
   case (it emits no display claim), but the zero-claim rule applies to it equally.
2. `report.claimsEvaluated` counts the display claim. Add `sourceClaimsEvaluated` (or exclude
   display) so logs stop saying "9 claims" for a payload with none.

Recommended, not strictly required: widen `VerificationStatus` to
`'verified' | 'partial' | 'unverifiable' | 'blocked'`. Collapsing `partially_verified` into
`unverifiable` at the report level is the conservative choice but it is a false statement about
a payload that was partly checked. Only two call sites read `report.status` outside tests
(`lib/services/commentary-pipeline-service.ts:155-158`, `app/api/commentary/[passage]/route.ts:36-39`),
both of which log; the AIV reader renders `ledger.grade`, not `status`.

### 5.2 Publication rules for `unverifiable`

A short verse ("Jesus wept") may legitimately have no lexical claim. It may be **served** with
the unverified badge. It may not be treated as success:

- not pre-warmed (`lib/constants/hot-passages.ts`), not seeded (`scripts/seed-bible-ai.ts`),
- not counted in a "verified coverage" metric,
- not cached with a `verified` report — the guard in §6 will refuse to reuse it,
- and if the cause is a **missing `claims` key** rather than `claims: []`, the payload is a
  contract failure: fail closed like `interpretAiResponse` does
  (`lib/services/ai-response-interpretation.ts:96-104`), regenerate once, and do not cache.

The distinction matters. `claims: []` is a model that declined to make a checkable assertion.
No `claims` key is a model that ignored the contract, and its prose is exactly the untracked
material the contract exists to prevent.

### 5.3 Tests that make the rule non-vacuous

1. Fixture: every stored/replayed payload with `report.status === 'verified'` must have
   `ledger.categories` with ≥2 sound categories checked (the existing `MINIMUM_SOUND_CHECKED`).
2. Fixture: a payload with a good `translation` and no `claims` key → `unverifiable`, not
   cached.
3. Fixture: a payload with a good `translation` and `claims: []` → `unverifiable`, cached with
   that status.
4. Nightly query, asserted by a script or a CI job:

```sql
select count(*) from cached_translations
where metadata->'verification'->>'status' = 'verified'
  and coalesce((metadata->'verification'->'ledger'->>'checked')::int, 0) = 0;
-- must be 0, for every ui_language
```

5. Fault injection, as in the sibling design §4.2: delete a claim, mis-bind a placeholder,
   swap a Strong's number, and require the verifier to catch each.

## 6. Cache key and report guard

### 6.1 Which report fields are language-dependent

The report is stored per row in `metadata.verification`. The counters are language-neutral;
these are not:

| Field | Language-dependent? | Why |
|---|---|---|
| `verifierVersion`, `surface`, `origin` | no | code and provenance |
| `reference` | no | canonical |
| `language` | **misleading** | it is the **source** language (`route.ts:576`, `route.ts:779` pass `studyLanguage`); it cannot identify the output language |
| `status` | yes, derived | depends on which claims exist and on the prose script |
| `claimsEvaluated`, `byClass`, `independent`, `echo` | no | counts |
| `stripped[].removed` | **yes** | stores the removed target-language text |
| `annotations[].note`, `warnings` | **yes** | free text, quotes target material |
| `ledger.categories`, `checked`, `matched` | no | counts |
| `ledger.grade` | yes, derived | depends on the above |

So a report is not portable across output languages even when every count matches, because its
evidence strings quote the text. The row key is the only thing that prevents reuse, and the row
key is currently unable to separate `zh` from `zh-Hant` (§1.2).

### 6.2 The guard

Add to `VerificationReport`:

- `outputLanguage: string` (full tag),
- `payloadSchema: 'aiv-claim-v2' | 'aiv-prose-v1'`,
- `payloadHash: string` (sha256 of the normalised payload the report describes),
- `glossaryVersion: string | null`,
- `promptVersion: string`.

and change the predicate:

```ts
// lib/verification/index.ts:116-118 — today
export function reportIsCurrent(report: unknown): report is VerificationReport {
  const c = report as Partial<VerificationReport>
  return c.verifierVersion === VERIFIER_VERSION && c.surface === 'aiv'
}

// required
export function reportIsCurrent(
  report: unknown,
  expected: { outputLanguage: string; payloadHash: string },
): report is VerificationReport {
  const c = report as Partial<VerificationReport>
  return c.verifierVersion === VERIFIER_VERSION &&
    c.surface === 'aiv' &&
    c.outputLanguage === expected.outputLanguage &&
    c.payloadHash === expected.payloadHash
}
```

The `payloadHash` closes a second hole that exists today: a report is reused whenever the
version matches, even if the stored payload was later edited by a strip or a migration. The
hash makes "this report describes this payload" literal.

Cache-read guard (`route.ts:539-580`):

- `metadata.outputLanguage` absent means **English**, because every row written before this
  change was produced by the English-target prompt. That single rule makes all 103 `fr`/`es`/`zh`
  rows automatic cache misses for those languages and forces regeneration, without a delete.
- `metadata.outputLanguage !== requested` → cache miss. Never re-verify a mismatched payload:
  re-verification would check the neutral claims (which are true of the Hebrew) and the display
  check (which passes for Latin prose), and stamp English as French. That is the exact laundering
  the rule exists to stop.
- A hit with a current report still must pass the `payloadHash` and language checks before the
  report is reused.

`detectUiLanguage` must use `normalizeLocale` (`lib/i18n.ts:35`) instead of
`split('-')[0]`, so `zh-Hant` reaches the key intact. Full tags are already legal in the
column. Long term, `ui_language` conflates "the language of the chrome" with "the language of
the verse"; they happen to coincide for AIV today. If a reader is ever allowed to want English
AIV with French chrome, a separate `output_language` column and unique index are needed. That
is a migration and is **not** proposed here.

### 6.3 The existing non-English rows

The 103 rows are English prose under foreign keys. Do not re-verify them, do not migrate their
reports, and do not display them as translations. The §6.2 rule retires them on first read.
Regenerating them is the first real runtime exercise of the new path, and it is cheap at this
size. A one-off audit query should assert afterwards that no `fr`/`es`/`zh`/`zh-Hant` row lacks
`metadata.outputLanguage`.

## 7. Published-edition oracle

### 7.1 What exists

The app already serves the exact four editions required, all public domain, all from one host:

| Locale | Edition | Code | helloao id |
|---|---|---|---|
| `fr` | Louis Segond 1910 | `LSG` | `fra_lsg` |
| `es` | Reina Valera 1909 | `RV1909` | `spa_r09` |
| `zh-Hant` | CUV, traditional | `CUVT` | `cmn_cuv` |
| `zh` | CUV, simplified | `CUVS` | `cmn_cu1` |

`lib/services/public-domain-english.ts:42-50` holds the ids; `:187-208` reads one whole chapter
per request. The licence records were verified on 2026-11-15 (`publicDomain: true`) and the
edition table carries the attribution (`lib/bible/versions.ts:281-341`). Nothing is persisted:
the only cache is an in-process `Map` in `BibleDataService` (`bible-data-service.ts:266`) and
whatever the Next fetch cache keeps. There is no table of chapter text to join against.

A locale-to-edition default (`PREFERRED_EDITION_BY_LOCALE`, uncommitted in the working tree at
`lib/bible/edition-for-locale.ts` on 2026-11-15) already encodes the same mapping for the
reader. If it lands, the oracle should read its edition choice from it: the comparison text is
then exactly the edition a reader of that locale would otherwise have been given, rather than a
second hand-maintained table that can drift.

### 7.2 Shape of the guardrail

Do **not** put a 15-second third-party chapter fetch on the generation path. Two steps:

1. **Persist a baseline.** A table `published_verse_texts` keyed `(edition, reference, verse)`
   with `text`, `text_sha256`, `fetched_at`, `source_url`, seeded by a script that walks the
   canon one chapter per call (Psalm 119 = 176 verses in one request). Refresh only on a miss
   or a hash change. This is a proposal; no migration is written by this document.
2. **Compare offline or after the response.** The result lands in
   `metadata.verification.divergence`, never in the response critical path. A cache-warming or
   nightly job can cover the hot passages first.

The comparison is `divergence(aivText, editionText, locale)`. It normalises with the same
conventions the verifier already uses — NFD, strip marks and punctuation, lowercase
(`lib/verification/verify.ts:85`, `lib/verification/transliterate.ts:29`).

| Signal | Computable now? | Catches | False positives |
|---|---|---|---|
| Length ratio | yes, characters | omission, duplication, wrong verse | Chinese is denser than French; per-locale bounds, never one global range |
| Normalised token overlap (Jaccard + edition→AIV containment) | yes for fr/es; character bigrams for zh | wrong subject, wrong clause, different sentence | paraphrase; 1910 vocabulary vs 2026 vocabulary |
| Negation-word presence | yes, per-locale sets (`ne/pas/jamais/rien`, `no/nunca/nada/ningún`, `不/沒/無/未`) | **negation flipped** | restrictive `ne…que`, rhetorical questions, "no" as an answer |
| Divine-name / named-entity presence | yes, small closed sets (`Dieu`, `Dios`, `神`, `耶和華`, `Señor`, `l'Éternel`) | wrong subject of a clause | pronoun substitution; Chinese often drops the subject |
| Number tokens | partial: digits + a small spelled-number set (`trois`, `tres`, `三`) | numeric mismatch | idioms and round numbers |
| Verse length vs chapter distribution | yes, once the whole chapter is in the table | wrong verse fetched, truncated verse | verses whose editions genuinely differ |
| Verbatim containment of a long edition run (>8 words) | yes | — | **not an error signal**: it is evidence of memorisation, record it, do not reward it |

Not computable without a new dependency: lemma agreement between AIV and edition (no target-
language morphological analyser in the repo; `Intl.Segmenter` would give word boundaries, not
lemmas), and any semantic similarity. Embeddings would need a provider and a key the project
does not already use for text; a second LLM judge is not an oracle and repeats the mistake the
sibling design retired.

Thresholds are **provisional and must be calibrated before use**; presenting unmeasured numbers
as gates is the failure this repo already paid for. Starting points to calibrate: flag when
Jaccard < 0.35 *and* length ratio outside [0.6, 1.6]; flag any negation-set mismatch; flag any
divine-name mismatch; flag any digit mismatch. Calibrate on ≥200 verses per locale against
human labels and publish precision with a Wilson interval.

### 7.3 Block or annotate

**Annotate.** Three reasons, in order of weight:

1. A 1910 committee text and a 2026 model will differ in register and wording by construction.
   The signal is a gross-error detector; using it as a gate would strip correct translations.
2. The repo has a measured precedent for what a noisy blocker costs: 0.97% precision on the
   gloss class (`scripts/check-glosses.ts:37-43`) is why that class never blocks.
3. Blocking requires a human override path keyed by `(surface, reference, claim hash)`, which
   does not exist yet (sibling design §7, still open).

The one candidate for later promotion is **negation mismatch**, because it is binary and the
harm is high. Promote only after ≥200 labelled verses, precision ≥0.95 with Wilson lower bound
≥0.90, and an override path. Until then, a divergence flag suppresses pre-warming and
featuring, not serving.

### 7.4 What it cannot catch

- Subtle theological drift: imputation vs infusion, "repentance" as remorse vs turning, a
  weakened "propitiation". Same content words, different doctrine.
- Register and readability: whether the French reads like 1910 or like a machine.
- Plausible-but-wrong paraphrase that preserves the content words.
- Emphasis and word order, which is much of what a translation *is*.
- Anything the edition itself gets wrong for a modern reader; the oracle is a 1910 text, not
  truth.
- Verses whose editions rest on a different textual basis or numbering: Psalm titles, the
  Johannine comma, CUV's underlying Greek in places, Hebrew/English verse offsets. These must
  be excluded by list, or the guardrail flags legitimate differences. The repo already owns the
  versification maps (`lib/bible/hebrew-versification.ts`, `greek-versification.ts`); the
  divergence job must use them.
- Any claim. It says nothing about whether `G3056` is right; that is §3's job.
- Memorisation. LSG and CUV are certainly in the model's training data, so a high overlap may
  be recall rather than translation. This is the echo blind spot in a new place: agreement is
  weak evidence, divergence is the informative direction.

## 8. The do-not-translate glossary

Established vocabulary is fixed in each tradition. A rendering that invents novel terms reads
foreign even when it is doctrinally defensible, and the published editions are the evidence of
what each tradition settled on. This is the cheapest quality lever in the design; it is also
the one where this document's authority is weakest, and §8.4 says so.

### 8.1 Where it lives

| Option | Pros | Cons |
|---|---|---|
| **Data file in the repo (recommended)** — `lib/i18n/glossary/{fr,es,zh,zh-Hant}.json` | reviewed in a PR; typed; unit-tested; loaded once and memoised; no query; hash versioned into the report | a term change needs a deploy |
| DB table | an editor can change terms without a deploy; per-locale workflow | migration, RLS, a query per generation, prompt/verifier version skew, edits bypass code review |
| Prompt string in the route | fastest to add | invisible to review, duplicated per prompt variant, cannot be reused by the verifier, drifts silently |

Use the file, with `getGlossary(locale)` memoised and `glossaryVersion` (content hash) written
into the report and cache metadata. The loader's interface makes a later move to a table a
swap, not a rewrite. A DB-backed editor is justified only when a non-engineer owns the terms.

### 8.2 Entry shape and injection

```json
{
  "version": 1,
  "locale": "fr",
  "referenceEdition": "LSG",
  "terms": [
    {
      "id": "priest",
      "strongs": ["G2409"],
      "lemma": ["ἱερεύς"],
      "target": "sacrificateur",
      "requirement": "required",
      "when": "referent is a human priest, not Christ as high priest",
      "confidence": "edition"
    }
  ]
}
```

- `requirement`: `required` (inject and check) or `preferred` (inject only).
- `when`: a prose predicate, advisory by construction. `H0430` covers both "God" and "gods"
  (Psalm 82:1); `G2316` likewise. A Strong's-only map cannot distinguish them, and the sense
  choice is precisely what no oracle settles. This is why the glossary is a prompt instrument
  first and a check second.
- Injection is **verse-scoped**: only terms whose `strongs` occur in the verse's token list are
  injected, typically 3-8 of 30. That keeps the prompt block under ~300 tokens and keeps the
  instruction relevant.
- Prompt wording must be imperative and closed: *"Use exactly these target-language terms for
  the corresponding source words. Do not substitute synonyms. If a term does not fit the
  context, use the nearest listed term and do not invent a new one."*

### 8.3 Verifier use (weak, annotate only)

`terminology` claim: when the source token is present and the entry is `required`, check that
the target term occurs in `translation`. String containment with word boundaries for Latin;
substring for Chinese. Always `check: 'weak'`, always `annotate`.

Why it must never block: pronouns and synonyms are legitimate ("il" for God; "légal" for
"loi"), Chinese has no word boundaries and `神` occurs inside `神蹟` ("miracle"), and the `when`
predicate is not machine-checkable. Its value is a measured **term-hit rate** per locale over a
sample, not a per-payload verdict.

### 8.4 Seed lists

Confidence legend, and it is the point of the table:

- **EDITION** — the exact term was observed in the served edition during this session
  (2026-11-15, `bible.helloao.org`).
- **STANDARD** — the settled term of the tradition's mainstream translations. High confidence,
  not spot-checked here.
- **REVIEW** — this document's author is not qualified to fix it; a native speaker and a
  theological reviewer must decide. Do not ship a REVIEW term as `required`.

No native review of any list below has happened. Treat every row as a proposal.

**French (LSG 1910)**

| Concept | Key | Term | Confidence |
|---|---|---|---|
| God | H0430, G2316 | Dieu | EDITION |
| false gods | H0430 pl. | dieux | STANDARD |
| LORD (YHWH) | H3068 | l'Éternel | STANDARD |
| Lord | G2962 | Seigneur | STANDARD |
| righteousness | G1343 | justice | EDITION |
| justify | G1344 | justifier, justifié | STANDARD |
| sanctification | G38 | sanctification | STANDARD |
| covenant | G1242 | alliance | STANDARD |
| atonement, propitiation | G2434, G2435 | expiation / victime propitiatoire | REVIEW |
| repentance | G3341 | repentance | STANDARD |
| grace | G5485 | grâce | STANDARD |
| glory | G1391 | gloire | EDITION |
| sin | G266 | péché | STANDARD |
| faith | G4102 | foi | EDITION |
| Holy Spirit | G40 + G4151 | Saint-Esprit | STANDARD |
| Christ | G5547 | Christ | STANDARD |
| Messiah | G3323 | Messie | STANDARD |
| law | G3551 | loi | STANDARD |
| mercy | G1656 | miséricorde | STANDARD |
| judgement | G2920 | jugement | STANDARD |
| salvation | G4991 | salut | STANDARD |
| redemption | G629 | rédemption | STANDARD |
| blessing | G2129 | bénédiction | STANDARD |
| curse | G2671 | malédiction | STANDARD |
| prophet | G4396 | prophète | STANDARD |
| priest | G2409 | sacrificateur | EDITION |
| sacrifice | G2378 | sacrifice | STANDARD |
| church | G1577 | Église | STANDARD |
| gospel | G2098 | Évangile | STANDARD |
| disciple | G3101 | disciple | STANDARD |

**Spanish (RV1909)**

| Concept | Key | Term | Confidence |
|---|---|---|---|
| God | H0430, G2316 | Dios | STANDARD |
| false gods | H0430 pl. | dioses | STANDARD |
| LORD (YHWH) | H3068 | Jehová | EDITION |
| Lord | G2962 | Señor | STANDARD |
| righteousness | G1343 | justicia | STANDARD |
| justify | G1344 | justificar, justificado | EDITION |
| sanctification | G38 | santificación | STANDARD |
| covenant | G1242 | pacto | STANDARD |
| propitiation | G2435 | propiciación | REVIEW |
| repentance | G3341 | arrepentimiento | STANDARD |
| grace | G5485 | gracia | STANDARD |
| glory | G1391 | gloria | STANDARD |
| sin | G266 | pecado | STANDARD |
| faith | G4102 | fe | EDITION |
| Holy Spirit | G40 + G4151 | Espíritu Santo | STANDARD |
| Christ | G5547 | Cristo | STANDARD |
| Messiah | G3323 | Mesías | STANDARD |
| law | G3551 | ley | STANDARD |
| mercy | G1656 | misericordia | STANDARD |
| judgement | G2920 | juicio | STANDARD |
| salvation | G4991 | salvación | STANDARD |
| redemption | G629 | redención | STANDARD |
| blessing | G2129 | bendición | STANDARD |
| curse | G2671 | maldición | STANDARD |
| prophet | G4396 | profeta | STANDARD |
| priest | G2409 | sacerdote | STANDARD |
| sacrifice | G2378 | sacrificio | STANDARD |
| church | G1577 | iglesia | STANDARD |
| gospel | G2098 | evangelio | STANDARD |
| kingdom | G932 | reino | STANDARD |

**Chinese (CUV; `zh-Hant` glyphs shown, `zh` is the simplified form)**

| Concept | Key | Term (zh-Hant / zh) | Confidence |
|---|---|---|---|
| God | H0430, G2316 | 神 / 神 | EDITION |
| false gods, gods | H0430 pl. | 別神／諸神 / 别神／诸神 | REVIEW |
| LORD (YHWH) | H3068 | 耶和華 / 耶和华 | STANDARD |
| Lord | G2962 | 主 / 主 | STANDARD |
| righteousness | G1343 | 義 / 义 | STANDARD |
| justify, justification | G1344 | 稱義 / 称义 | EDITION |
| sanctification | G38 | 成聖 / 成圣 | STANDARD |
| covenant | G1242 | 約 / 约 | STANDARD |
| propitiation | G2435 | 挽回祭 / 挽回祭 | EDITION |
| atonement (general) | H3722, G2433 | 贖罪 / 赎罪 | REVIEW |
| repentance | G3341 | 悔改 / 悔改 | STANDARD |
| grace | G5485 | 恩典 / 恩典 | STANDARD |
| glory | G1391 | 榮耀 / 荣耀 | STANDARD |
| sin | G266 | 罪 / 罪 | STANDARD |
| faith | G4102 | 信／信心 / 信／信心 | REVIEW |
| Holy Spirit | G40 + G4151 | 聖靈 / 圣灵 | STANDARD |
| Christ | G5547 | 基督 / 基督 | STANDARD |
| Messiah | G3323 | 彌賽亞 / 弥赛亚 | REVIEW |
| law | G3551 | 律法 / 律法 | STANDARD |
| mercy | G1656 | 憐憫 / 怜悯 | STANDARD |
| judgement | G2920 | 審判 / 审判 | STANDARD |
| salvation | G4991 | 救恩／拯救 / 救恩／拯救 | REVIEW |
| redemption | G629 | 救贖 / 救赎 | STANDARD |
| blessing | G2129 | 祝福／福 / 祝福／福 | REVIEW |
| curse | G2671 | 咒詛 / 咒诅 | STANDARD |
| prophet | G4396 | 先知 / 先知 | STANDARD |
| priest | G2409 | 祭司 / 祭司 | STANDARD |
| sacrifice | G2378 | 祭／獻祭 / 祭／献祭 | REVIEW |
| church | G1577 | 教會 / 教会 | STANDARD |
| gospel | G2098 | 福音 / 福音 | STANDARD |
| disciple | G3101 | 門徒 / 门徒 | STANDARD |

Notes on the Chinese list that a reviewer must settle:

- **Glyph conversion is not editorial review.** Most of these terms convert cleanly, but the
  table must be authored in `zh-Hant` and mechanically converted *and then read*, not assumed.
  Terms outside the seed set may not convert one-to-one.
- **`神` is nearly vacuous as a check.** It is one character and occurs in unrelated words. The
  Chinese glossary's value is almost entirely prompt-side.
- **`基督` vs `彌賽亞`.** The CUV normally renders Χριστός as 基督; 彌賽亞 appears rarely. If
  the glossary `required` 彌賽亞 wherever G5547 occurs, it would fight the edition. Keep
  `preferred` until a reviewer decides.
- **`信` vs `信心`** and **`救恩` vs `拯救`** are noun/verb and context splits, not lexical
  variants. A single required string would be wrong.

### 8.5 Names and untranslatables

A second, shorter list per locale for proper names and loanwords that must be transliterated
per tradition, not invented: Jesus (`Jésus`, `Jesús`, `耶穌`), Satan (`Satan`, `Satanás`,
`撒但`), Passover (`Pâque`, `Pascua`, `逾越節`), baptism (`baptême`, `bautismo`, `洗禮`),
amen, hosanna, hallelujah. `confidence: STANDARD` for all; these are not contested.

### 8.6 Tests

`tests/i18n/glossary.test.ts` asserts: the same key set in every locale; no duplicate `target`
for distinct `id`s where the tradition distinguishes them; every entry has a confidence value;
no `REVIEW` entry is `required`; `glossaryVersion` changes when any term changes; and the
verse-scoped selector returns ≤10 terms for a 30-token verse.

## 9. Sequencing

### 9.1 The French hypothesis, tested

The working hypothesis is French first, for four reasons. Scored honestly: one holds, one holds
only in weakened form, one is refuted as stated, and one is unmeasured.

- *(a) "Latin script gives script detection a chance."* **Refuted as stated.** Under this
  design the claims are language-neutral, so French gives script detection no advantage in
  claim verification; it only helps the `display` check and the divergence oracle. A French
  payload with no claims is exactly as unverifiable as a Chinese one.
- *(b) Best tokenizer coverage.* **Holds, partially.** There is no segmenter in the repo, but
  `Intl.Segmenter` is available in Node without a dependency, and Latin word boundaries make
  overlap statistics straightforward. Chinese would need character bigrams.
- *(c) LSG exists as an A/B oracle.* **Holds.** It is the same publication shape as RV1909 and
  CUV, so this reason is not unique to French — but French is where calibration is easiest to
  read.
- *(d) "Largest machine-readable French theological reference."* **Unverified.** Not measured
  here; treat as the owner's belief until a source inventory exists.

The strongest reason, which the hypothesis does not list: **French is where the glossary's
effect is measurable.** LSG's vocabulary is distinctive in ways a modern model will not
reproduce by accident — `sacrificateur` (priest, 11× in Hebrews 7), `alliance` (covenant),
`l'Éternel` (YHWH), `expiation`. If injecting the glossary does not move the term-hit rate in
French, the mechanism does not work and should be dropped before it is built for four locales.
Spanish has the same shape but less distinctiveness (RV and modern Spanish align more closely);
Chinese is the most fixed of all and therefore the least diagnostic.

### 9.2 Order

1. **English, v2 schema + the zero-claim rule.** Not optional, and first. Changing the contract
   and the language at once makes every failure unattributable. This step also retires the
   64-for-64 `verified` problem on the surface with the most rows.
2. **French.** ~69 stale rows to regenerate; LSG calibration; glossary A/B.
3. **Spanish.** Same shape, new edition, no new architecture. If Spanish needs a new signal,
   the design has a gap French hid.
4. **`zh-Hant`, then `zh`, in one release.** The cache-key fix (§6.2) must land with them
   because the two locales share the `zh` key today. Do `zh-Hant` first because CUVT is the
   1919 text and the glossary is authored in traditional glyphs; `zh` is its simplified
   conversion and must be read, not assumed. The script-blind extraction problem makes prose
   checks weakest here, which is why they are last: by then the verified set should be carrying
   the load, and if it is not, this design has already failed in French.

### 9.3 What must be true before a second language

All of these, measured, not asserted:

1. **Zero-claim:** 0 rows in any language with `status = 'verified'` and `ledger.checked = 0`
   (§5.3 query); ≥95% of generated payloads carry ≥2 sound source-scope claims.
2. **Precision:** ≥200 hand-labelled claims in the pilot language, precision ≥0.95 with Wilson
   lower bound ≥0.90, and 0 false blocks on 100 clean payloads.
3. **Publication:** ≥95% of pilot-language generations publish without a strip; every strip in
   the sample is human-reviewed and confirmed a real defect.
4. **Divergence:** false-positive rate ≤10% per hard flag on 200 labelled verses. A flag that
   cannot reach that is demoted or deleted, not tuned indefinitely.
5. **Glossary:** the term-hit rate improves against a control prompt by a pre-registered
   margin, with no increase in strips and no reader-visible regression on a 50-verse sample.
6. **Cache isolation:** a test proves a French request cannot serve an English report, and a
   `zh-Hant` request cannot read a `zh` row. Zero cross-language reuse in a post-release audit.
7. **Cost:** per-verse delta < 35% versus the English baseline. The cost audit is a separate
   workstream; this design's own deltas are the claims array (~+200 output tokens), the
   verse-scoped glossary (≤300 input tokens) and, off the hot path, the divergence read.

### 9.4 Kill criteria

Abort means: publish the findings, keep AIV English-only, do not ship target-language AIV.

- **<60%** of 200 pilot payloads carry ≥2 sound claims after one prompt revision → stop. The
  contract is not being followed, and a verifier that only sees display is laundering. (Between
  60% and the 95% gate: one further revision, then stop. The gate does not bend.)
- **Claim precision <0.90** in the pilot → stop. Do not expand; do not "improve the score".
- **Native review rejects >20% of a 50-verse sample** as unusable target-language prose → stop.
  The bottleneck is the model's target-language competence, not verification, and no verifier
  fixes that.
- **Divergence hard flags exceed 25% of verses after calibration** → the text pair is
  mis-specified; demote to annotate-only and do not add more signals to compensate.
- **Per-verse cost >2×** the English baseline (e.g. if a second verification pass is proposed)
  → stop. This design is verification-first; a quality-first second call is a different project.
- **Reader-visible failures >10% of requests** after the zero-claim rule lands → serve with the
  unverified badge, but never re-enable display-only `verified`. A safe-but-honest downgrade is
  acceptable; a false badge is not.

## 10. What this design does NOT solve

- **Whether the target-language prose is any good.** Register, readability, rhythm, naturalness.
  Nothing here reads French or Chinese for quality.
- **Theological drift.** A faithful word-for-word rendering can still be doctrinally wrong in
  what it leaves implicit. The claims are about the source; the theology is in the choices.
- **Whether the model consulted the source or recited a memorised edition.** All four editions
  are in the training data. High edition overlap may be recall. Agreement is weak evidence;
  only divergence is informative.
- **Omitted claims.** No claims is never no errors. Claim density is a metric, not a guarantee.
- **Sense and gloss.** Unchanged, and still `unverifiable` — the 0.97% precision result was not
  improved by adding languages.
- **Chinese segmentation.** No segmenter, so any prose-level check in `zh` is crude. The design
  deliberately relies on claims instead, which is correct but leaves Chinese prose the least
  examined output in the project.
- **Cross-language consistency.** French AIV and English AIV for the same verse may disagree
  and nothing compares them. A cheap future check exists — the same oracle, two languages, the
  claim sets should be identical for the same reference — and is deliberately out of scope
  here. It would be the strongest independent evidence the project could get for free.
- **The existing mislabelled rows.** They are retired by the cache guard, not repaired; the
  text has to be regenerated.
- **Human override.** No table exists to overturn a strip or a block. Every policy decision is
  still final until the code changes.
- **Languages beyond these four.** No RTL output, no locale the app does not already ship.
- **The badge's meaning.** `verified` after this design means "the source-scope claims matched
  the oracle", not "the French is correct". Any UI that implies the second is a defect.

## 11. Open questions a human must decide

1. **The glossary's authority.** Who owns the terms, and is a native speaker with theological
   training available to sign `fr`, `es`, `zh` and `zh-Hant`? Without that, only EDITION-tagged
   terms can be `required`; the rest are `preferred` or absent.
2. **`alliance`, `sacrificateur`, `l'Éternel`.** LSG is early-20th-century French. Preserving
   its vocabulary maximises continuity with the edition the oracle compares against, and makes
   the output feel dated. Which is the product: continuity or contemporary French? The same
   question applies to `Jehová` and to `稱義`.
3. **Should a short verse with no claims be served at all?** The design says yes, with an
   unverified badge. The alternative — require an anchor claim for every verse — is stricter
   and adds a field the model can get wrong.
4. **Should the divergence flag suppress pre-warming?** It is the only consequence proposed.
   Anything stronger needs the override path that does not exist.
5. **Does `ui_language` remain the verse-language key?** It conflates chrome and content. A
   separate `output_language` column is cleaner and is a migration.
6. **Is the v1 English contract frozen, or migrated?** This design keeps it valid for `en` to
   avoid downgrading 29,354 rows. The alternative is a one-off v2 backfill with a claim
   extractor that has to be maintained.
7. **What is the publication gate for `unverifiable`?** Serving is allowed; search indexing,
   the picker, hot-passage seeding and any "coverage" dashboard are separate decisions.
8. **What happens to the 103 stale rows?** They are English text under `fr`/`es`/`zh` keys.
   They can be deleted or left to be overwritten on regeneration; either way someone should
   confirm no reader saw them as translations.

## 12. `aiv-3`: what the audit of the stored reports changed (2026-11-15)

An audit of the 8 contradicted and 16 partial English AIV payloads found that 6 of the 9
contradicted claims were **verifier defects, not model errors**: `citation-existence` was 24
checked / 24 supported with 0 contradicted corpus-wide, and there were no wrong Strong's
numbers. The single pattern was **surface-form literalism** — judging string identity where
the model had made a factual claim. The corrections, all in `lib/verification/*`:

1. **An emptied bracket pair is never emitted.** Over-stripping left `()`, `('')`, `[]` and
   fullwidth pairs in stored prose (John 1:3, 1:8, 1:34, 1:35). `stripEmptiedBrackets` removes
   the pair and closes the gap, and it runs both when a strip edits a field and as a final pass
   over the payload, so a pair an *earlier* run emptied is repaired on the next re-check.
2. **A contradicted claim cannot vanish.** A multi-word `word` field produced a span-less
   quotation the policy could not edit, so John 1:39's `ὥρα δεκάτη` was counted contradicted
   and served unchanged. The claim now carries a span, and any contradicted claim that produces
   neither a strip nor an annotation gets an annotation — the silent state is unreachable.
3. **An ellipsis or a contrast is not a presence claim.** `οὐ...ἀλλά` routed to
   `lexical-form` and a word named after "rather than" was read as an assertion of presence.
   Discontinuous spans now take the quote path, a word inside an evident contrast frame is not
   extracted as a lexical claim, and a **short in-order citation that skips verse words in
   prose** (`χωρὶς οὐδέ` for χωρὶς αὐτοῦ ἐγένετο οὐδὲ) is `unresolved` — it names a construction.
   The cap is three tokens, prose fields only, and a reordering or an absent word is still
   contradicted.
4. **A lexicographic convention is not a contradiction.** John 1:46/1:47 store G1492 under
   **εἴδω**; the model wrote `ὁράω`, which most lexica use for εἶδον. When a token's own
   definition says the tense is "borrowed from the equivalent … G3708 (ὁράω)", a differently
   recorded headword for that same token is `unresolved`, not `contradicted`.
5. **A stale removal is provenance, not a permanent verdict.** The cached path carries a
   stored report's removals forward so a sanitized payload cannot be re-badged `verified`. That
   would also freeze a defect from an older ruleset, so each carried record is now
   **re-adjudicated**: the claim it describes is rebuilt from `removed` + `field` and re-checked
   by the current verifier. A record the current rules still contradict is carried as a removal;
   one they do not is **retired** into an annotation (the text is *not* restored), and the
   ledger counts it in `retired`, which caps the grade at `partially_verified`.

### Before/after on the 24 stored rows

Re-run with `scripts/aiv-recheck-stored-reports.ts` (read-only, anon key, non-Supabase `fetch`
refused): **8 contradicted / 16 partial → 5 contradicted / 19 partial**.

| row | before | after | why |
| --- | --- | --- | --- |
| John 1:3 | contradicted | partial | `χωρὶς οὐδέ` re-adjudicated as a short compressed citation (`unresolved`) |
| John 1:8 | contradicted | partial | `οὐ...ἀλλά` re-adjudicated as a discontinuous citation |
| John 1:46 | contradicted | partial | `ὁράω` for G1492/εἴδω re-adjudicated `unresolved` |
| John 1:47 | contradicted | partial | same |
| John 1:39 | partial | **contradicted** | the fail-open is fixed: `ὥρα δεκάτη` is now stripped *and recorded* |
| John 1:20 | contradicted | contradicted | genuine: `ὁμολόγησεν` for `ὡμολόγησεν` (omicron/omega) |
| John 1:35 | contradicted | contradicted | genuine: `τῶν αὐτοῦ...μαθητῶν` reverses `τῶν μαθητῶν αὐτοῦ` |
| John 1:10 | contradicted | contradicted | the removal is already in the payload; the contrast frame that justified it is not recoverable from the sanitized field, so the removal is retained |
| John 1:34 | contradicted | contradicted | see the apparatus finding below |

### The apparatus-marker finding (assessed, not repaired)

`⸀` (SBLGNT variant marker) appears in **3,036 of 29,386** `cached_translations.original_text`
values (10.3%, all English); any SBL apparatus character appears in 3,883. John 1:34 is one:
its stored source is `ἑώρακα ὅτι κἀγὼ θεοῦ μεμαρτύρηκα οὗτός ἐστιν τοῦ ⸀ἐκλεκτὸς καὶ` — the
prompt printed the variant, and the verifier then removed `ἐκλεκτός` because it is not in the
indexed verse.

Such rows **should** be flagged rather than silently verified against a different text. The
suggested signal is not usable: `originalTextDerivation` exists on only 67 of 29,372 English
rows (29,305 carry none) and its `unverifiable` verdict appears exactly once, so it would
discriminate almost nothing. The marker itself is only in `original_text`, which
`verifyAivTranslation` never receives; plumbing it through means the AIV route, and a
row-wide rule would blanket-`unresolve` 10.3% of the corpus — the wrong trade for a payload
whose every other claim is sound. **Decision: no behavioural change in `aiv-3`.** The follow-up
is a claim-scoped rule: pass `originalText` into `AivVerificationInput` and downgrade a claim to
`unresolved` only when the asserted text is absent from the oracle *and* present in the marked
original. Affected rows: 3,036.
