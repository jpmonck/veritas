# aiv-10 — the silent partial badge (2026-11-16)

Measured and fixed on the 391 `aiv-9` partial reports. The grade was honest but named
nothing: the annotate policy only emits an annotation for a *contradiction*, and these
rows had none — they were partial because claims were `unresolved`.

## Measurement

| population | partial rows | no annotations | nothing named |
| --- | --- | --- | --- |
| aiv-9 (re-checked here) | 391 | 303 | — |
| aiv-4 (not yet read) | 2159 | 1665 | 1665 |
| aiv-6 (not yet read) | 15 | 10 | 10 |
| aiv-2 (not yet read) | 15 | 10 | 10 |

Table-wide: 2,577 partial rows, 1,985 without annotations, 1,685 with neither an
annotation nor a named unresolved claim. All 1,685 are `aiv-2`/`aiv-4`/`aiv-6` reports,
which are stale and re-check through the free `cache-recheck` path on read.

## Root cause (code, not data)

1. `applyPolicy` only annotates `verdict === 'contradicted'`. An `unresolved` claim is
   not a contradiction, so the honest thing — naming it — had no field to go in. The
   report and ledger had no `unresolvedClaims` structure at all.
2. `tokensFor` in `verify.ts` compared one token. A phrase headword (`ἐγώ εἰμι`) never
   matched, so 224 transliteration claims were reported as "not in this verse".

## Fix (`aiv-10`)

- `VerificationReport.unresolvedClaims` / `VerificationLedger.unresolvedClaims` carry the
  claim, field, class and the verifier's own evidence sentence.
- Per-category `unresolved` counts are stored in `ledger.categories`, so even a report
  without per-claim detail can say which kind of claim is open.
- `VerseEvidence.phraseRun` matches a multi-token phrase as a contiguous run; a
  transliteration that still differs is `unresolved`, never `contradicted`.
- `VERIFIER_VERSION` bumped to `aiv-10`; stored reports go stale and re-check through
  `origin: 'cache-recheck'` with zero provider calls.

## Result

```
{
  "grade": {
    "partially_verified": 388,
    "verified": 3
  },
  "rowsWithoutAnnotations": 303,
  "rowsWithoutUnresolvedClaims": 41,
  "rowsWithNamedPartialReason": 388,
  "unresolvedByClass": {
    "quote-occurrence": 295,
    "lexical-transliteration": 249,
    "lexical-form": 14,
    "morphology": 14,
    "citation-existence": 3
  }
}
```

Rows that flipped to `verified` because the phrase fix settled their last claim: `1 Corinthians 1:14`, `Acts 20:12`, `2 Timothy 2:3`.

## What a reader sees on a partial row now

A slate list under the verse, one line per open claim, labelled with its category and
carrying the verifier's evidence — for example, on Philippians 4:19:

> **Transliteration:** ἐν Χριστῷ Ἰησοῦ occurs in Philippians 4:19 at token 15, but its transliteration does not match the indexed forms (enchristosiesous); schemes vary, so the claim is not contradicted

and on Matthew 24:34:

> **Quotation:** quotation occurs in Matthew 24:34, not Matthew 24:4; the citation binding is not established

These are never rendered as contradictions (rose/red) and never hold a contradiction
badge; the grade stays `partially_verified`, which is what the data supports.
## Provenance (`origin`) — what the column may contain

`metadata.verification` is written in exactly one place on the cached path:
`persistVerifiedCache`, which runs only when `verified.report` differs from the
stored one — that is, only when verification actually ran. A pure cache hit
writes nothing. So a **stored** report can never describe a reuse:

| stored value | meaning | rows before | rows after |
| --- | --- | --- | --- |
| `generated` | a model response was verified at write time | 5,297 | 5,297 |
| `cache-recheck` | a stored payload was re-verified | 391 | 1,311 |
| `cache` | impossible: nothing writes a reused report | 920 | 0 |
| no report | never verified | 22,784 | 22,784 |

The 920 `cache` rows (787 `aiv-9`, 66 `aiv-2`, 38 `aiv-4`, 29 `aiv-6`) were
written by the pre-fix route, which passed its own `origin` input through to the
report: a stale cache read re-verified the payload and then labelled the result
`cache`. They were corrected in place:

```sql
update public.cached_translations c
set metadata = jsonb_set(c.metadata, '{verification,origin}', '"cache-recheck"'::jsonb, true)
where c.metadata->'verification'->>'origin' = 'cache';
```

The route now derives the value from what it did (`origin === 'cache' ?
'cache-recheck' : 'generated'`) and logs the same value, so the log cannot
disagree with the stored report. `origin: 'cache'` stays valid in the report
type — it describes a report reused in memory, which is never persisted.

I could not reproduce a stored `generated` report that was in fact a re-check:
no `aiv-9` or `aiv-10` report holds `generated`, and every `generated` report is
`aiv-4`, the version that generated those payloads.
