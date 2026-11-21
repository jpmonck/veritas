# One corpus, one verifier: 9,754 stale reports regraded under `aiv-19`

**Date:** 2026-11-22
**Verifier:** `aiv-19` (unchanged — no file in `lib/verification/**` was edited)
**Cost:** **$0.00** — write records show `model_requests_attempted: 0`. The run
imports the settled `verifyAivTranslation` / `createSupabaseOracle` path and the
`aiv-12-regrade.ts` fetch rail refuses every provider host.
**Scope:** every `cached_translations` row whose stored
`metadata.verification.verifierVersion` was not `aiv-19`.
**Write record:** [`2026-11-22-aiv-19-stale-regrade.json`](2026-11-22-aiv-19-stale-regrade.json).

## Bottom line

The stale population was exactly the one the coverage audit named: **9,754
rows** — 9,683 `aiv-16`, 61 `aiv-17`, 10 `aiv-12`. **9,744 were regraded and
written; 10 could not be computed.** The prose digest did not move.

| Badge (`ledger.grade`) | Before | After |
| --- | ---: | ---: |
| `verified` | 13,521 | **13,522** |
| `partially_verified` | 17,280 | **17,278** |
| `contradicted` | 372 | **373** |
| `unverified` | 65 | **55** |
| no report | 116 | 116 |
| **rows** | **31,354** | **31,354** |

The headline is **not** the expected fall in `contradicted`. It **rose by one**
(372 → 373). The reason is measured, not inferred: **no stale row held a
`contradicted` badge.** All 372 live contradictions were already `aiv-19`
(the coverage pass and the `aiv-19` regrade wrote them), so the predicted
`contradicted → verified/partial` movement had no candidates. The only movement
is one stale `partially_verified` row that the settled verifier now grades
`contradicted` — Psalms 80:11 — and two stale `verified` rows that drop to
`partially_verified`. All three share one root cause, documented below.

**`verified → contradicted`: 0.** The reverse direction the brief feared — a
laxer older version having passed a wrong form — did not occur.

## 1. The stale population, measured

The brief cited `metadata.verification.ledger.verifier`. That field is **null on
every row** (the ledger carries `version: 1`, no verifier string). The version
lives at `metadata.verification.verifierVersion`; that is what was measured.

```sql
select
  metadata->'verification'->>'verifierVersion' as v,
  coalesce(metadata->'verification'->'ledger'->>'grade',
           metadata->'verification'->>'status', '(none)') as grade,
  count(*)::int
from cached_translations
group by 1,2 order by 1,2;
```

| Version | Rows | `verified` | `partially_verified` | `unverified` | `contradicted` |
| --- | ---: | ---: | ---: | ---: | ---: |
| `aiv-16` | **9,683** | 5,260 | 4,406 | 17 | 0 |
| `aiv-17` | **61** | 28 | 33 | 0 | 0 |
| `aiv-12` | **10** | 0 | 0 | 10 | 0 |
| `aiv-19` | 21,484 | 8,233 | 12,841 | 38 | 372 |
| no report | 116 | — | — | — | — |
| **total** | **31,354** | | | | |

The 9,683 / 61 / 10 figures are **confirmed exactly**. **No version exists
beyond those four** (plus the 116 rows with no report at all). All stale rows
have parseable `Book C:V` references and `surface: 'aiv'`.

The brief's expectation depended on stale `contradicted` rows. There are none:
the only red badges are `aiv-19`'s.

## 2. Dry run: every transition before a single write

The settled path (`node scripts/aiv-12-regrade.ts --dry --ids-file=…`) was run
over ten 1,000-id chunks. **9,744 rows computed; 10 failed.**
`model requests attempted: 0`.

| Transition | Rows |
| --- | ---: |
| `verified → verified` | 5,286 |
| `verified → partially_verified` | **2** |
| `partially_verified → verified` | 3 |
| `partially_verified → partially_verified` | 4,435 |
| `partially_verified → contradicted` | **1** |
| `unverified → unverified` | 17 |
| `contradicted → verified` / `→ partial` | **0** |
| `verified → contradicted` | **0** |
| `unverified → verified` / `→ partial` / `→ contradicted` | **0** |

## 3. The three transitions that go down, individually

They are not three unrelated regressions. All three are prose that **names
another verse in words the settled verifier does not recognise as a scope
marker**: `OTHER_VERSE_AFTER` accepts `in v.8`, `v.8`, `vv.8-9` and
`following in verse 8`, but **not the spelled-out `in verse 8` after the
span**. The claim is therefore graded against the study verse.

| Reference | Before → After | Claim that now fails / is unsettled |
| --- | --- | --- |
| **Psalms 80:11** | `partially_verified → contradicted` | `lexical-form`, `insights[1]`: **`גֶּפֶן is not a form or lemma in Psalms 80:11`**. The prose reads “refers back to the vine (גֶּפֶן, géphen) **in verse 8**.” The stored `aiv-16` report already carried three weak `lexical-transliteration` annotations but graded partial because weak checks cannot hold a badge; the new **sound** lexical-form claim flips the ledger. |
| **Amos 7:12** | `verified → partially_verified` | `lexical-form`, `insights[1]`: **`נָבִיא is not a written token but matches תִּנָּבֵא once clitics are ignored; identity is not adjudicable`**. The prose reads “Amos's own self-designation as a prophet (נָבִיא) **in verse 14**.” Unresolved, not contradicted. |
| **Galatians 1:5** | `verified → partially_verified` | `quote-occurrence`, `wordStudies[0].contextualMeaning`: quote **`τῷ θεῷ καὶ πατρὶ ἡμῶν`**, bound to Galatians 1:5, evidence **`quotation is not in Galatians 1:5; it may belong to an uncited passage`**. The prose reads “referring back to 'our God and Father' (τῷ θεῷ καὶ πατρὶ ἡμῶν) **in verse 4**.” Unresolved, not contradicted. |

This is a **frame gap in the settled verifier**, not an older lax grader
passing a wrong form. The rules were deliberately not changed in this pass
(`lib/verification/**` is untouched, per the brief). Extending
`OTHER_VERSE_AFTER` to accept the spelled-out `in verse N` is a future
verifier change with its own dry run; it would likely return Psalms 80:11 to
`partially_verified` and the other two rows to `verified`.

The three were written only after being listed above, in a separate invocation
with `--allow-degradations` (3 rows, adjudicated). The main write of 9,741 rows
ran with the degradation rail intact and produced **zero** degradations and
**zero** new contradictions.

## 4. The 10 rows that could not be computed

All ten are `aiv-12` `unverified` with `checked = 0`. Their references have no
oracle rows because the verses are absent from the critical text the corpus
carries. No version can grade them; they remain `aiv-12`.

| Reference | Error |
| --- | --- |
| Luke 23:17 | the oracle returned no rows |
| Mark 15:28 | the oracle returned no rows |
| Matthew 23:14 | the oracle returned no rows |
| Matthew 18:11 | the oracle returned no rows |
| Acts 15:34 | the oracle returned no rows |
| Mark 7:16 | the oracle returned no rows |
| Romans 16:24 | the oracle returned no rows |
| Mark 11:26 | the oracle returned no rows |
| Matthew 17:21 | the oracle returned no rows |
| John 5:4 | the oracle returned no rows |

The coverage audit's 89 no-oracle rows were the *uncovered* population; these 10
are stale rows that had an `aiv-12` report from an earlier pass whose reference
also has no oracle rows.

## 5. Per-batch accounting

Three write groups plus the adjudicated set. Each was run in the foreground;
the JSON write record is the state.

| Group | Chunks | Ids | Written | Failed | Transitions |
| --- | --- | ---: | ---: | ---: | --- |
| A | 00–03 | 3,992 | 3,992 | 0 | verified→verified 2,195; partial→partial 1,789; partial→verified 1; unverified→unverified 7 |
| B | 04–06 | 2,996 | 2,996 | 0 | verified→verified 1,651; partial→partial 1,335; partial→verified 2; unverified→unverified 8 |
| C | 07–09 | 2,753 | 2,753 | 0 | verified→verified 1,440; partial→partial 1,311; unverified→unverified 2 |
| adjudicated | — | 3 | 3 | 0 | verified→partial 2; partial→contradicted 1 |
| **total** | | **9,744** | **9,744** | **0** | |

Every write used `public.regrade_cached_translation`, whose `UPDATE` is
`metadata || jsonb_build_object('verification', report)` plus `updated_at`.
No prose column appears in the statement; nothing was read-modify-written.

## 6. Prose and metadata proof

Whole-table digests, same definition as `scripts/lib/cached-prose-digest.ts`:

```text
rows before/after: 31354/31354
prose before: 300b663eca315de2a1f4b5fb432264486b9592a268cd86f1b78b4b7cda428dad
prose after:  300b663eca315de2a1f4b5fb432264486b9592a268cd86f1b78b4b7cda428dad
prose equal: true
prose moved rows: 0
metadata before: 51dfc0114c54244a0d721e045db31aaf9eecbe73c7b9437ad2165a333a0f55c5
metadata after:  240bcac63a211374491e28ccb30535408edd7276b867f3799b78e2f1e34a8651
metadata moved rows: 9744
metadata moved outside the written set: 0
written rows whose metadata did not move: 0
model requests attempted: 0
```

The 9,744 moved metadata rows are exactly the 9,744 written ids — no row
outside the written set moved, and every written row moved. Per group, each
record also proves `prose moved on a written row: 0`,
`metadata keys moved on a written row: 0` (the `verification` object is the
computed report), and `needsRegeneration cleared on a written row: 0`.

The baseline prose digest is unchanged: **31,354 rows,
`300b663eca315de2a1f4b5fb432264486b9592a268cd86f1b78b4b7cda428dad`**. Zero moved
ids to account for.

## 7. Final distribution and version census

| Version | Rows |
| --- | ---: |
| `aiv-19` | **31,228** |
| `aiv-12` | 10 (uncomputable, `unverified`) |
| no report | 116 (89 no-oracle + 27 non-scripture) |

## 8. Reproduce

```bash
# 1. Census (the SQL in §1). Write the stale ids, minus the 10 no-oracle
#    references, to /tmp/aiv-stale-ids.json as a JSON array of ids.

# 2. Preview every stale row, no writes (no ids file = version-stale default):
node node_modules/tsx/dist/cli.mjs scripts/aiv-12-regrade.ts --dry --concurrency=8

# 3. Write a pinned, chunked set in the foreground:
node node_modules/tsx/dist/cli.mjs scripts/aiv-12-regrade.ts \
  --ids-file=/tmp/aiv-stale-ids.json --json=/tmp/aiv-stale-record.json --concurrency=8
```

## 9. Tests

No application, verifier or grading code changed. `lib/verification/**`,
`app/read/**`, `app/lexicon/**`, `app/education/**`, `lib/seo/**`,
`components/**`, `locales/**` and the word/occurrence tables are untouched. No
prose column was written. The repository checks, run in the foreground after the
pass, are the unchanged baseline:

```text
npx tsc --noEmit   clean
npx vitest run     224 files / 3,256 tests passed
```

## Is the corpus uniformly graded by one verifier?

**Yes, on every row the verifier can grade.** 31,228 of 31,354 rows (99.60%) now
carry an `aiv-19` report. The 126 exceptions are structural, not stale
judgements: 116 rows have no report at all (89 references with no oracle rows,
27 non-scripture `box:`/`text:` rows), and 10 rows are references with no oracle
rows that therefore cannot be computed by any verifier version. No row is
graded by a verifier version other than `aiv-19` unless it could not be graded
at all.
