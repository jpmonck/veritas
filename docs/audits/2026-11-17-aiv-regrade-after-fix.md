# AIV re-grade after the 2026-11-17 extractor/frame fix

- **Scope:** the 116 references the triage isolated
  (`docs/audits/2026-11-17-contradiction-triage.md`), their five filing-repaired
  rows, `Psalms 6:3` (repaired source), plus the two rows the lexicon filings
  reach outside the warm (`Matthew 24:15`, `1 Thessalonians 5:6`). 120 cached
  rows in total.
- **Mechanism:** `scripts/aiv-12-regrade.ts --ids-file` through
  `origin: 'cache-recheck'`; `metadata.verification` written by
  `public.regrade_cached_translation`, which merges in the writing statement.
- **Spend:** $0. 0 model requests attempted; 0 generation paths reached.
- **Result:** 120 reports rewritten; **21 rows honestly remain `contradicted`**.
  No row degraded.

## 1. Why a bulk pass was needed at all

`4661b83` changed the extractor and verifier but left `VERIFIER_VERSION` at
`aiv-12`. `reportIsCurrent()` therefore answers `true` for every stored report,
so a reader never refreshes one and the stale badge is permanent. The stored
reports can only be corrected by writing them.

The same missing bump is why the full-table dry run finds changes beyond this
scope: the 9,751 reported rows were written by several different code states
that all call themselves `aiv-12`.

## 2. Dry run

`--dry` was added first (plus `--ids-file` and `--all`). It computes every
outcome and writes nothing; the write phase is a separate function tested with a
spy persister (`tests/scripts/aiv-regrade-dry.test.ts`).

### In-scope delta (120 rows, before → after)

| Transition | Rows |
| --- | ---: |
| `contradicted → partially_verified` | 74 |
| `contradicted → verified` | 20 |
| `contradicted → contradicted` (report updated, badge honest) | 21 |
| `partially_verified → verified` | 1 |
| `partially_verified → partially_verified` | 4 |
| **Degradations** | **0** |

The 21 still contradicted are the triage's honest residue: word-study headers
the corpus files under another entry, two-consonant skeletons the identity rule
refuses, Greek lemmas the index does not key, and conceptual glosses that name a
different lexeme. All 21 were already contradicted before the fix; the fix does
not pretend otherwise.

The one `partially_verified → verified` plus the four unchanged partials are the
rows that were not contradicted at triage time (three references carry more than
one cache row).

### Full-table dry run (9,751 reported rows) — and the stop finding

| Transition | Rows |
| --- | ---: |
| `verified → verified` | 4,871 |
| `partially_verified → partially_verified` | 3,957 |
| `partially_verified → verified` | 350 |
| `contradicted → contradicted` | 283 |
| `contradicted → partially_verified` | 205 |
| `contradicted → verified` | 36 |
| **`partially_verified → contradicted`** | **19** |
| **`verified → partially_verified`** | **3** |
| `unverified → unverified` | 17 |
| failed to compute (no oracle rows) | 10 |

**A blanket re-grade is not permissible.** Twenty-two rows would lose a badge,
and they are all outside the triage's 116:

```
1 Corinthians 6:9  1 Peter 1:15  1 Peter 3:14   Acts 2:33    Acts 20:10
Acts 27:37         Ephesians 6:20 Hebrews 12:2  John 8:7     Luke 21:26
Luke 9:51          Luke 9:56      Luke 9:58     Mark 8:17    Matthew 14:3
Matthew 5:35       Matthew 8:20   Revelation 15:1 Revelation 7:17
Acts 8:4           Matthew 11:30  Romans 3:22
```

**They are not caused by `4661b83`.** The same 22 rows were re-checked in a
detached worktree at `f4d00af` (the parent of the fix) with the same dry-mode
tooling: **identical output, 19 → contradicted and 3 → partially_verified**.
The degradation is pre-existing staleness in reports that were stamped `aiv-12`
by an earlier code state, i.e. the version-without-bump defect above, not
tonight's change. They are reported here for the verifier owner rather than
written.

The ten rows that could not be computed are Textus-Receptus-only verses with no
critical-text occurrence rows (`Luke 23:17`, `Mark 15:28`, `Matthew 23:14`,
`Matthew 18:11`, `Acts 15:34`, `Mark 7:16`, `Romans 16:24`, `Mark 11:26`,
`Matthew 17:21`, `John 5:4`). They are outside every scope here and unchanged.

## 3. The write

`node node_modules/tsx/dist/cli.mjs scripts/aiv-12-regrade.ts --ids-file=...`

| | before | after |
| --- | ---: | ---: |
| rows written | — | 120 |
| status `contradicted` (120 candidates) | 115 | 21 |
| status `partial` | 5 | 78 |
| status `verified` | 0 | 21 |
| `cached_translations` rows | 31,429 | 31,429 |

Table-wide, across every row that carries a report (9,751):

| Grade | before | after |
| --- | ---: | ---: |
| `verified` | 4,874 | 4,895 |
| `partially_verified` | 4,326 | 4,399 |
| `contradicted` | 524 | 430 |
| `unverified` | 27 | 27 |

The whole movement is the 120 written rows: +21 verified, +73 partial, −94
contradicted.

`public.regrade_cached_translation(p_id, p_report)` runs

```sql
update cached_translations
   set metadata = coalesce(metadata, '{}') || jsonb_build_object('verification', p_report),
       updated_at = now()
 where id = p_id;
```

so the merge happens under the row lock and no prose column appears in the
statement. `save_cached_translation` was not used: it upserts the whole row and
would re-supply prose and `usage_count` from a snapshot read minutes earlier.

### Digest proof

Same definition as the full-canon warm (identity + the five prose columns,
SHA-256 per row, one hash over the sorted `id:hash` lines):

| | before | after |
| --- | --- | --- |
| prose digest | `a19a3ab68bbf3dc9da65fd06041e92e768bbc87fd595900df970ac7ac0046fb1` | `a19a3ab68bbf3dc9da65fd06041e92e768bbc87fd595900df970ac7ac0046fb1` |
| rows | 31,429 | 31,429 |
| rows whose prose moved | 0 | 0 |
| rows whose metadata moved | — | 120 |
| metadata moved **outside** the written set | — | **0** |
| rows created / deleted | — | 0 / 0 |

Per written row, read back after the update: no `original_text`,
`transliteration`, `translation`, `insights` or `word_studies` change; the only
metadata key that moved is `verification`; `needsRegeneration` was not cleared
on any row. `Psalms 6:3` still carries `needsRegeneration: true`.

### Provenance

- every written report is `origin: 'cache-recheck'`;
- no `sourceTextHash` was added or replaced (generation-time stamps on the rows
  that carry them are untouched, and no row gained one);
- no `promptVersion` was rewritten;
- no row's English was regenerated — the prose digest proves it.

## 4. Reader-facing check

Eight requests to `https://www.veritasapp.au/api/translation/ai`, with
`x-hot-passage-warm: 1` so the request cannot trigger the hot-passage warm.
Every response was `success: true, cached: true`, and the served English hashes
to the stored `translation` exactly.

| Reference | Grade served | Same English | `cached` |
| --- | --- | --- | --- |
| Psalms 6:3 (improved, source repaired) | partially_verified | yes | true |
| Ezekiel 20:46 (improved, filing) | partially_verified | yes | true |
| Mark 13:14 (improved, filing) | partially_verified | yes | true |
| Psalms 49:9 (improved) | verified | yes | true |
| 1 Thessalonians 5:6 (improved, filing reached) | partially_verified | yes | true |
| Genesis 1:1 (control) | partially_verified | yes | true |
| Psalms 23:1 (control) | partially_verified | yes | true |
| John 1:1 (control) | verified | yes | true |

`cached: true` is the route's own statement that the cache branch served the
request, so no model was called and the spend is $0.

## 5. What was deliberately not done

- **No blanket re-grade.** The full-table dry run alters 613 grades and finds 22
  degradations; the mission's condition for a full pass ("the verifier change
  cannot alter any other row's grade") is false.
- **3,981 other differing reports were left alone.** They are outside the
  justified scope; several improve, but writing them would be a blanket pass by
  another name and would include the 22 degradations.
- **No `lib/verification/**` change.** The needed fix there is a version bump:
  `4661b83` (and at least one earlier `aiv-12`-era change) altered grades without
  changing `VERIFIER_VERSION`, so `reportIsCurrent()` cannot distinguish a
  pre-fix report from a post-fix one. Until it does, every re-grade needs an
  explicit id set, and readers will keep serving reports that the current code
  would not produce.
