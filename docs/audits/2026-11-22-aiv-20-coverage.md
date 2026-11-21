# Verification coverage: 21,229 uncovered rows checked, 99.6% of the table now has a ledger

**Date:** 2026-11-22 (measurements taken 2026-11-22 UTC+11)
**Verifier:** `aiv-19` (unchanged; no grading rule was edited)
**Cost:** **$0.00** — `model requests attempted: 0`. The run imports the same
`verifyAivTranslation` / `createSupabaseOracle` path the settled
`aiv-12-regrade.ts` uses, and the rail refuses any request to a model host.
**Write record:** [`2026-11-22-aiv-20-coverage.json`](2026-11-22-aiv-20-coverage.json)
**Scope:** the 21,345 `cached_translations` rows whose
`metadata.verification.ledger` was null. No row that already held a report was
re-run.

## Bottom line

The sample gate passed: **18 of 998 computed sample rows are `contradicted`
(1.80% raw, 1.74% stratified)** — under the ~3% gate. The full pass then
checked **21,229 rows**, wrote a ledger on every one, and found **289
contradictions**, a rate of **1.36%**, consistent with the sample.

| Badge (`metadata.verification.ledger.grade`) | Before | After |
| --- | ---: | ---: |
| `verified` | 5,385 | **13,521** |
| `partially_verified` | 4,514 | **17,280** |
| `contradicted` | 83 | **372** |
| `unverified` | 27 | **65** |
| no ledger report | 21,345 | **116** |
| **rows** | **31,354** | **31,354** |

- **Coverage of verifiable rows: 21,229 / 21,318 = 99.58%.** Of the whole
  table, 31,238 / 31,354 = 99.63%.
- **Reader surface (`en` / `theological` / `auto`):** the "Not
  machine-checked" population falls from **21,313 to 89** rows. 88 of the 89
  are beyond their chapter's verse count and never render; the 89th,
  Nehemiah 7:68, is the English-only "horses" verse the Hebrew corpus does not
  carry, so it renders with `∅`. None is an unrun verse.
- **Prose did not move.** 31,354 rows,
  `300b663eca315de2a1f4b5fb432264486b9592a268cd86f1b78b4b7cda428dad`, before
  and after. 21,229 metadata rows moved — exactly the rows written — and **0**
  moved outside the written set.
- The brief's "82 contradicted / 21,346 no report" measured **83 / 21,345**
  live before this pass. The one-row difference predates this work and is the
  same one the chapter-state audit recorded.

## The uncovered population (measured before any write)

| | Rows |
| --- | ---: |
| `cached_translations` | 31,354 |
| with a stored ledger | 10,009 |
| **no ledger** | **21,345** |
| — parseable `Book C:V` references | 21,318 |
| — non-scripture `box:` / `text:` references | 27 |

By the language the verifier actually resolves from the reference
(`verseLanguage`, which corrects the stored `source_language` for Daniel 2–7,
Ezra 4:8–7:26 and Jeremiah 10:11):

| Language | Uncovered parseable |
| --- | ---: |
| Hebrew | 20,653 |
| Aramaic | 201 |
| Greek | 464 |

The uncovered population is overwhelmingly the Hebrew Old Testament. The
7,537 Greek rows covered by earlier passes explain why the gap looked like an
Old Testament gap.

## Phase 1 — the 1,000-row sample

**Method.** Deterministic stratified sample, seed `aiv-20-2026-11-22`:
SHA-256(`seed:id`) orders each stratum, the allocation is proportional to
stratum size with a floor of 5 per non-empty stratum, and the remainder goes to
the largest fractional shares. Strata are `language × testament × book type`.
Book type uses seven buckets (the brief's six plus `history`, which the canon
needs for Joshua–Esther and Acts; Daniel and Revelation are `apocalyptic`,
Lamentations is `wisdom` as a Ketuvim). The first rows by id were not used.

| Stratum | Population | Sample | Verified | Partial | Contradicted | Unverified |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| aramaic / old / apocalyptic | 137 | 6 | 1 | 5 | 0 | 0 |
| aramaic / old / history | 63 | 5 | 1 | 4 | 0 | 0 |
| aramaic / old / prophets | 1 | 1 | 0 | 1 | 0 | 0 |
| greek / new / apocalyptic | 29 | 5 | 3 | 1 | **1** | 0 |
| greek / new / epistles | 194 | 9 | 4 | 2 | **3** | 0 |
| greek / new / gospels | 159 | 7 | 3 | 2 | **1** | 0 |
| greek / new / history | 82 | 5 | 2 | 2 | **1** | 0 |
| hebrew / old / apocalyptic | 149 | 6 | 1 | 5 | 0 | 0 |
| hebrew / old / history | 6,485 | 300 | 113 | 182 | **5** | 0 |
| hebrew / old / prophets | 4,635 | 217 | 86 | 128 | **3** | 0 |
| hebrew / old / torah | 5,535 | 259 | 102 | 152 | **4** | 1 |
| hebrew / old / wisdom | 3,849 | 180 | 70 | 109 | 0 | 0 |
| **total** | **21,318** | **1,000** | **386** | **593** | **18** | **1** |

998 rows computed; 2 could not be checked because their references have no
oracle rows (Mark 16:22, Song Of Songs 1:25 — both beyond the chapter's verse
count). They are not counted as passes or failures of the corpus.

**Distribution (998 computed):**

| Grade | Rows | Rate |
| --- | ---: | ---: |
| `verified` | 386 | 38.66% |
| `partially_verified` | 593 | 59.42% |
| `contradicted` | **18** | **1.80%** |
| `unverified` | 1 | 0.10% |

**Weighted to the population** (each stratum's rate times its population):

| Grade | Estimated rows | Rate |
| --- | ---: | ---: |
| `verified` | 8,241 | 38.66% |
| `partially_verified` | 12,685 | 59.50% |
| `contradicted` | **371** | **1.74%** |

### The gate

**Passed.** The weighted contradiction rate is **1.74%**, below the ~3% gate,
so Phase 2 proceeded. The actual full-run rate was **1.36%** (289 / 21,229),
which is if anything better than the sample predicted.

### The one signal the sample raised: Greek is much worse than Hebrew

The 464 uncovered Greek rows are ~2.2% of the population but produced **6 of
the 26 computed Greek sample rows (24%)**, versus **12 of 972 (1.2%)** for
Hebrew/Aramaic. Weighted, Greek is about **113 of the 371** estimated
contradictions (~30%). The full run confirmed the direction and corrected the
magnitude: **72 of 464 Greek rows contradict (15.5%)**, versus **217 of 20,854
Hebrew/Aramaic rows (1.04%)**.

That is a genuine finding, not a verifier change: the uncovered Greek tail is a
different population from the Greek rows earlier passes checked. It is also
only 464 rows, so it does not threaten the overall gate. No stop condition was
triggered.

### What the sample's contradictions are

They map onto the four classes `aiv-19` already knows. None is a new defect
class:

| Reference | Live annotation (abridged) |
| --- | --- |
| Luke 7:29 | `lexical-lemma`: the corpus files no written form `δικαίωσαν` under any entry |
| Romans 13:12 | `lexical-lemma`: no written form `ἀποβαλώμεθα`; `lexical-transliteration`: `eggizō` ≠ indexed `engizo` |
| Acts 23:7 | `lexical-lemma`: `σχίσμα` filed under G4978 but no token of the verse carries it; `λαλέω` absent |
| 2 Timothy 2:23 | `lexical-lemma`: no written form `γεννῶσι` |
| Romans 7:13 | `quote-occurrence`: the quotation skips 14 words of the verse |
| Jeremiah 51:46 | `quote-occurrence`: the quotation uses the verse's words out of order |
| 1 Kings 20:17 | `lexical-transliteration`: `na'arei` ≠ indexed `naar`; plus a one-word quote skip |
| Nehemiah 1:2 | `lexical-lemma`: `שְׁאֵרִית` is filed, but no token of the verse carries it |
| Exodus 26:24 | `lexical-lemma`: `תאומים` is filed under H8380, but no token carries it |

## Phase 2 — closing the coverage

86 batches of 250 rows, run in the foreground, with a JSON state file after
every batch (`/tmp/aiv-20-state.json`); a crash resumes at the next unfinished
batch. Every batch re-reads the computed rows in `in (ids)` batches before
writing and refuses the batch if any prose column changed; **0 batches
refused**. The write is `regrade_cached_translation`, whose `UPDATE` is
`metadata || jsonb_build_object('verification', report)` plus `updated_at` —
there is no prose column in the statement and no read-modify-write.

| | Count |
| --- | ---: |
| rows computed | 21,229 |
| rows written | 21,229 |
| already current (skipped) | 0 |
| could not compute (no oracle rows) | 89 |
| `verified` | 8,136 |
| `partially_verified` | 12,766 |
| `contradicted` | **289** |
| `unverified` | 38 |

**No contradiction spike.** Per-batch contradictions stayed between 0 and 7 of
~250 (0–2.8%); the cumulative rate ended at **289 / 21,229 = 1.36%**. The
tripwire (5% cumulative after 500 rows) never fired. Every batch was logged and
the running total is in the table below.

<details>
<summary>Per-batch accounting (86 batches)</summary>

| # | rows | verified | partial | contradicted | unverified | failed | running contradicted |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | 248 | 92 | 153 | 3 | 0 | 2 | 3 |
| 2 | 249 | 94 | 149 | 5 | 1 | 1 | 8 |
| 3 | 250 | 94 | 150 | 6 | 0 | 0 | 14 |
| 4 | 249 | 102 | 144 | 3 | 0 | 1 | 17 |
| 5 | 249 | 95 | 148 | 5 | 1 | 1 | 22 |
| 6 | 248 | 91 | 154 | 3 | 0 | 2 | 25 |
| 7 | 249 | 94 | 149 | 6 | 0 | 1 | 31 |
| 8 | 250 | 103 | 143 | 3 | 1 | 0 | 34 |
| 9 | 249 | 80 | 163 | 5 | 1 | 1 | 39 |
| 10 | 249 | 89 | 156 | 3 | 1 | 1 | 42 |
| 11 | 249 | 102 | 143 | 4 | 0 | 1 | 46 |
| 12 | 249 | 111 | 137 | 1 | 0 | 1 | 47 |
| 13 | 249 | 84 | 163 | 2 | 0 | 1 | 49 |
| 14 | 248 | 89 | 157 | 2 | 0 | 2 | 51 |
| 15 | 248 | 112 | 134 | 1 | 1 | 2 | 52 |
| 16 | 249 | 100 | 147 | 2 | 0 | 1 | 54 |
| 17 | 248 | 100 | 147 | 1 | 0 | 2 | 55 |
| 18 | 250 | 98 | 145 | 7 | 0 | 0 | 62 |
| 19 | 250 | 88 | 157 | 5 | 0 | 0 | 67 |
| 20 | 250 | 87 | 160 | 3 | 0 | 0 | 70 |
| 21 | 249 | 93 | 153 | 3 | 0 | 1 | 73 |
| 22 | 249 | 94 | 153 | 1 | 1 | 1 | 74 |
| 23 | 250 | 93 | 154 | 2 | 1 | 0 | 76 |
| 24 | 249 | 86 | 161 | 2 | 0 | 1 | 78 |
| 25 | 250 | 93 | 152 | 5 | 0 | 0 | 83 |
| 26 | 248 | 92 | 150 | 5 | 1 | 2 | 88 |
| 27 | 246 | 100 | 143 | 2 | 1 | 4 | 90 |
| 28 | 246 | 90 | 152 | 4 | 0 | 4 | 94 |
| 29 | 249 | 101 | 144 | 4 | 0 | 1 | 98 |
| 30 | 249 | 87 | 160 | 2 | 0 | 1 | 100 |
| 31 | 249 | 87 | 157 | 5 | 0 | 1 | 105 |
| 32 | 250 | 109 | 138 | 2 | 1 | 0 | 107 |
| 33 | 247 | 101 | 140 | 6 | 0 | 3 | 113 |
| 34 | 249 | 99 | 146 | 3 | 1 | 1 | 116 |
| 35 | 250 | 97 | 152 | 0 | 1 | 0 | 116 |
| 36 | 250 | 94 | 153 | 3 | 0 | 0 | 119 |
| 37 | 249 | 88 | 155 | 4 | 2 | 1 | 123 |
| 38 | 250 | 100 | 145 | 4 | 1 | 0 | 127 |
| 39 | 249 | 109 | 135 | 3 | 2 | 1 | 130 |
| 40 | 246 | 99 | 144 | 3 | 0 | 4 | 133 |
| 41 | 249 | 107 | 141 | 0 | 1 | 1 | 133 |
| 42 | 248 | 93 | 148 | 7 | 0 | 2 | 140 |
| 43 | 249 | 103 | 141 | 5 | 0 | 1 | 145 |
| 44 | 250 | 97 | 148 | 4 | 1 | 0 | 149 |
| 45 | 250 | 113 | 131 | 5 | 1 | 0 | 154 |
| 46 | 248 | 99 | 146 | 3 | 0 | 2 | 157 |
| 47 | 249 | 84 | 159 | 6 | 0 | 1 | 163 |
| 48 | 250 | 100 | 148 | 2 | 0 | 0 | 165 |
| 49 | 250 | 87 | 158 | 4 | 1 | 0 | 169 |
| 50 | 248 | 86 | 160 | 2 | 0 | 2 | 171 |
| 51 | 247 | 104 | 140 | 3 | 0 | 3 | 174 |
| 52 | 249 | 97 | 149 | 3 | 0 | 1 | 177 |
| 53 | 249 | 111 | 134 | 4 | 0 | 1 | 181 |
| 54 | 249 | 110 | 135 | 3 | 1 | 1 | 184 |
| 55 | 248 | 98 | 146 | 4 | 0 | 2 | 188 |
| 56 | 249 | 100 | 145 | 4 | 0 | 1 | 192 |
| 57 | 250 | 94 | 156 | 0 | 0 | 0 | 192 |
| 58 | 249 | 90 | 154 | 4 | 1 | 1 | 196 |
| 59 | 250 | 97 | 147 | 6 | 0 | 0 | 202 |
| 60 | 249 | 86 | 160 | 3 | 0 | 1 | 205 |
| 61 | 248 | 102 | 140 | 2 | 4 | 2 | 207 |
| 62 | 249 | 97 | 150 | 2 | 0 | 1 | 209 |
| 63 | 248 | 102 | 145 | 1 | 0 | 2 | 210 |
| 64 | 250 | 88 | 162 | 0 | 0 | 0 | 210 |
| 65 | 250 | 81 | 166 | 3 | 0 | 0 | 213 |
| 66 | 249 | 96 | 148 | 3 | 2 | 1 | 216 |
| 67 | 250 | 96 | 150 | 3 | 1 | 0 | 219 |
| 68 | 249 | 99 | 146 | 4 | 0 | 1 | 223 |
| 69 | 248 | 103 | 139 | 6 | 0 | 2 | 229 |
| 70 | 250 | 89 | 157 | 4 | 0 | 0 | 233 |
| 71 | 250 | 95 | 155 | 0 | 0 | 0 | 233 |
| 72 | 249 | 104 | 139 | 3 | 3 | 1 | 236 |
| 73 | 250 | 95 | 150 | 5 | 0 | 0 | 241 |
| 74 | 249 | 87 | 155 | 6 | 1 | 1 | 247 |
| 75 | 250 | 82 | 162 | 6 | 0 | 0 | 253 |
| 76 | 250 | 104 | 142 | 3 | 1 | 0 | 256 |
| 77 | 250 | 82 | 165 | 3 | 0 | 0 | 259 |
| 78 | 249 | 90 | 154 | 4 | 1 | 1 | 263 |
| 79 | 246 | 88 | 154 | 4 | 0 | 4 | 267 |
| 80 | 248 | 97 | 150 | 1 | 0 | 2 | 268 |
| 81 | 250 | 85 | 159 | 6 | 0 | 0 | 274 |
| 82 | 248 | 90 | 154 | 4 | 0 | 2 | 278 |
| 83 | 249 | 93 | 153 | 3 | 0 | 1 | 281 |
| 84 | 249 | 100 | 149 | 0 | 0 | 1 | 281 |
| 85 | 249 | 99 | 145 | 5 | 0 | 1 | 286 |
| 86 | 68 | 19 | 45 | 3 | 1 | 0 | 289 |

</details>

## The 289 new contradictions

By the report's own `language` field (which reads the verse's tokens):

| Language | New `contradicted` | Uncovered rows | Rate |
| --- | ---: | ---: | ---: |
| Hebrew | 214 | 20,653 | 1.04% |
| Aramaic | 3 | 201 | 1.49% |
| Greek | **72** | 464 | **15.52%** |
| **total** | **289** | **21,318** | **1.36%** |

By book, the largest concentrations are Jeremiah (27), Isaiah (22), 1 Kings
(17), Exodus (16), Acts (13), Genesis (12), Matthew (11), Psalms (11), Numbers
(11) and Ezekiel (11) — the size of the book, not a single failing surface.

Across all 372 live `contradicted` rows (83 pre-existing plus 289 new), the
live annotation classes are:

| Class | Rows |
| --- | ---: |
| `lexical-lemma` | 179 |
| `quote-occurrence` | 155 |
| `lexical-transliteration` | 115 |
| `lexical-form` | 42 |

(Rows can carry more than one live annotation, so these sum above 372.) The
sample notes above show the same four classes. **No new defect class and no
unexpected spike.**

## The residual 116 no-report rows

These are not "unrun". They are rows with nothing the verifier can read:

- **89 rows whose reference has no oracle rows.** 64 are `Song Of Songs`
  verses beyond the chapter's verse count (1:18–1:31, 3:12–3:23, 4:17–4:21,
  6:14–6:20, 7:15–7:40); 16 are `Mark` (11:34, 15:48–15:58, 16:21–16:24); 6 are
  `Jude 1:26–1:31`; 2 are `Ephesians 3:22–3:23`; and 1 is `Nehemiah 7:68`, the
  English-only "horses" verse that the Hebrew corpus does not carry. All 89
  are `en` / `theological` / `auto`. 88 are beyond the chapter's verse count
  and cannot render; Nehemiah 7:68 is within the chapter's 73 verses and will
  show `∅` honestly.
- **27 non-scripture rows** with `box:` / `text:` references
  (`translate-box-v1` / `translate-v1`). There is no verse for the verifier to
  check.

That leaves **21,229 / 21,318 = 99.58%** of structurally verifiable rows
covered, and **31,238 / 31,354 = 99.63%** of the whole table.

## Prose and metadata proof

The digest definition is the repository's
`scripts/lib/cached-prose-digest.ts`: SHA-256 over identity plus the five prose
columns, one hash per row over sorted `id:hash`.

```text
rows before/after: 31354/31354
prose before: 300b663eca315de2a1f4b5fb432264486b9592a268cd86f1b78b4b7cda428dad
prose after:  300b663eca315de2a1f4b5fb432264486b9592a268cd86f1b78b4b7cda428dad
prose moved rows: 0
metadata digest before: b39509e432846cf42c68fc8ef54046157402268592e159160af75f41eacbcf43
metadata digest after:  51dfc0114c54244a0d721e045db31aaf9eecbe73c7b9437ad2165a333a0f55c5
metadata moved rows: 21229
metadata moved outside written batches: 0
model requests attempted: 0
```

Every moved metadata row is in the written set; no row outside it moved. The
write statement never names a prose column, and `needsRegeneration` and every
other metadata key are preserved by the database-side `||` merge. No
read-modify-write was performed.

## Stale reports were not touched

**9,754 rows still carry a pre-`aiv-19` report:** 9,683 `aiv-16`, 61
`aiv-17`, 10 `aiv-12`. They already had a ledger, so they were outside this
pass's uncovered set and were not re-run. All 372 contradicted rows are
`aiv-19`, so no stale contradiction is displayed. Regrading those 9,754 rows
under `aiv-19` is a separate decision with its own degradation risk; it is not
part of this coverage pass.

## Tests and typecheck

```text
npx tsc --noEmit   clean
npx vitest run     224 files / 3,256 tests passed
```

The baseline was 224 files / 3,256 tests; the new script adds no tests and no
grading code changed.

## Files

- **New:** `scripts/aiv-20-coverage.ts` (sample / dry / batched write modes,
  resumable state, contradiction tripwire, streaming prose digest).
- **New:** `docs/audits/2026-11-22-aiv-20-coverage.md` (this document).
- **New:** `docs/audits/2026-11-22-aiv-20-coverage.json` (per-batch accounting,
  sample, final distribution, proof).
- **Not touched:** `lib/verification/**`, `app/read/**`, `app/lexicon/**`,
  `app/education/**`, `lib/seo/**`, `components/**`, `locales/**`, the word and
  occurrence tables, `scripts/tmp/`, and every pre-existing audit document.
  **No prose column was written.**

## Reproduction

```bash
# Phase 1 — sample and dry-check, no writes
npx tsx scripts/aiv-20-coverage.ts --mode=sample --n=1000 --out=/tmp/aiv-20-sample.json
npx tsx scripts/aiv-20-coverage.ts --mode=dry --ids-file=/tmp/aiv-20-sample.json \
  --out=/tmp/aiv-20-sample-dry.json --concurrency=8

# Phase 2 — batched write, resumable, prose baseline enforced
npx tsx scripts/aiv-20-coverage.ts --mode=run --state=/tmp/aiv-20-state.json \
  --json=docs/audits/2026-11-22-aiv-20-coverage.json --batch-size=250 --concurrency=8 \
  --sample-rate=0.0180 --max-contradicted-rate=0.05 \
  --expected-prose=300b663eca315de2a1f4b5fb432264486b9592a268cd86f1b78b4b7cda428dad \
  --expected-rows=31354
```
