# Every uncached canon verse warmed in one run (2026-11-17)

Date: 2026-11-17. Project `quxkresmbyfgfzaemadj` (`veritas`). Head at run
start `073a43b`, committed as `33e19f8`. Provider list price used for the
ledger: $0.27/M input, $1.10/M output.

`scripts/warm-canon-cache.ts` paid the first-generation cost for every canon
reference that had no `cached_translations` row, through the same
`POST /api/translation/ai` path a reader hits. So `original_text`, the English,
word studies, `promptVersion`, a genuine `sourceTextHash` and a fresh `aiv-12`
report all came from the one writer that knows how to make them.

Record: `docs/audits/2026-11-17-warm-canon-cache.json`. Targets measured
before the run: `docs/audits/2026-11-17-warm-canon-cache-targets.json`. The
two-row smoke is preserved as `docs/audits/2026-11-17-warm-canon-cache-smoke.json`.

## 1. What was missing

The census taken at `06:33:57Z` read:

| census | canon | cached in canon | uncached |
| --- | --- | --- | --- |
| Hebrew | 23,144 | 21,536 | 1,608 |
| Greek | 7,942 | 7,527 | 415 |
| total | 31,086 | 29,063 | 2,023 |

2,023 is the target list. It excludes seventeen references that cannot be
generated and eleven that a sibling run had just written:

- **16 Western non-interpolations** with no critical text — `Matthew 17:21`,
  `Matthew 18:11`, `Matthew 23:14`, `Mark 7:16`, `Mark 9:44`, `Mark 9:46`,
  `Mark 11:26`, `Mark 15:28`, `Luke 17:36`, `Luke 23:17`, `John 5:4`,
  `Acts 8:37`, `Acts 15:34`, `Acts 24:7`, `Acts 28:29`, `Romans 16:24`.
- **`Nehemiah 7:68`**, which has no Hebrew verse (`no_oracle`, 17 entries in
  all).
- **The eleven the provenance run owns** — `Luke 8:14`–`8:19` and
  `Song Of Songs 2:17`, `5:14`, `5:15`, `5:16`, `8:14` — are excluded from
  this run's targets so the same row is not paid for twice. See
  `docs/audits/2026-11-17-aiv-provenance-gaps.md`.

## 2. Targets by book

| book | language | targets |
| --- | --- | --- |
| Psalms | Hebrew | 829 |
| Luke | Greek | 224 |
| Mark | Greek | 134 |
| 1 Chronicles | Hebrew | 109 |
| Nehemiah | Hebrew | 61 |
| Exodus | Hebrew | 52 |
| Ephesians | Greek | 50 |
| Deuteronomy | Hebrew | 47 |
| Daniel | Hebrew | 43 |
| 1 Kings | Hebrew | 40 |
| Numbers | Hebrew | 36 |
| Hosea | Hebrew | 33 |
| Job | Hebrew | 32 |
| 2 Samuel | Hebrew | 31 |
| Ezekiel | Hebrew | 29 |
| Genesis | Hebrew | 27 |
| Isaiah | Hebrew | 27 |
| 1 Samuel | Hebrew | 26 |
| Joel | Hebrew | 26 |
| Leviticus | Hebrew | 25 |
| Jeremiah | Hebrew | 24 |
| 2 Chronicles | Hebrew | 21 |
| 2 Kings | Hebrew | 20 |
| Ecclesiastes | Hebrew | 16 |
| Micah | Hebrew | 13 |
| Nahum | Hebrew | 13 |
| Zechariah | Hebrew | 13 |
| Jonah | Hebrew | 9 |
| Malachi | Hebrew | 6 |
| Romans | Greek | 4 |
| 2 Corinthians | Greek | 1 |
| Acts | Greek | 1 |
| John | Greek | 1 |
| **total** | | **2,023** (1,608 Hebrew, 415 Greek) |

## 3. Result

Started `06:33:57Z`, finished `07:47:53Z` (73m56s), `--concurrency=4`.

| outcome | count |
| --- | --- |
| targets | 2,023 |
| generated | 2,023 |
| failed | 0 |
| skipped (already current) | 0 |
| occupied but non-current | 0 |
| adopted | 0 |
| blocked, no critical text | 16 |

Every one of the 33 books reports `failed: 0`. `failures` is empty.
`cap_hit` is `false`: spend was **$4.3912** against the $15 cap, with a
pre-run projection of $6.88. `remaining_after` is `{}` — no canon reference
is left uncached.

The ledger holds **2,030 call records for 2,023 rows**. Seven references were
billed twice — `1 Samuel 21:9`, `2 Chronicles 14:7`, `Daniel 6:13`,
`Hosea 2:19`, `Nehemiah 4:7`, `Mark 12:36`, `Mark 13:21` — because the route
retried once when the first reply ended on `finish_reason: length` at
`AIV_MAX_COMPLETION_TOKENS` (2,000). Each pair carries the same prompt and a
first completion of exactly 2,000 tokens; both replies were billed. Spend is
summed over calls, not rows, which is why the figure is slightly above a
naive per-row estimate.

## 4. Conformance of the 2,023 rows

| check | result |
| --- | --- |
| `sourceTextHash` matches its own `original_text` | 2,023 / 2,023 |
| stored report is `aiv-12` | 2,023 |
| stored report `origin: generated` | 2,023 |
| `promptVersion` is the live prompt | 2,023 |
| `needsRegeneration` set | 0 |
| hash missing | 0 |
| failures | none |

Read live at 2026-11-17 after the commit: the table has exactly **2** rows
with `needsRegeneration`, and neither is this run's.
`2 Chronicles 25:17` and `Ezra 6:7` are `origin: cache-recheck` with
derivation verdict `restored`, both stamped `06:32:26Z` — 91 seconds before
this run opened its snapshot. The warm neither created nor cleared a
regeneration flag.

## 5. Coverage proof

| measure | before | after | delta | canon |
| --- | --- | --- | --- | --- |
| `hebrew_servable` | 21,536 | 23,144 | +1,608 | 23,144 |
| `greek_cached_in_canon` | 7,527 | 7,942 | +415 | 7,942 |
| `hebrew_uncached` | 1,608 | 0 | −1,608 | — |
| `greek_uncached` | 415 | 0 | −415 | — |
| `total_rows` | 29,400 | 31,423 | +2,023 | — |

Both cached counts land exactly on their canon totals, and the two deltas are
exactly the two target counts. Nothing was cached twice and nothing was
counted that the census had not already measured as missing.

## 6. Digest reconciliation — inserts only

```
before_rows 29400 | after_rows 31423 | delta +2023
existing_rows_moved 0 | existing_rows_deleted 0
before_prose_digest b76aceebb78d26fca10c54158e2847c175da586be0e12352fd291ede5c707a24
after_prose_digest  83b66fb6d1ad78c9fe5d9163a29616aec01944f368d9eacf0f91593c5c404a5a
```

The two digests are expected to differ: 2,023 rows are in the after snapshot
and not the before one. What licenses the claim that no pre-existing prose
moved is `existing_rows_moved: 0` with `moved_references: []`,
`existing_rows_deleted: 0` and `external_rows_moved: []` — the digest was
taken per row over identity + prose, so a rewritten pre-existing row would
have been named.

Six pre-existing rows had `updated_at` move during the window without a prose
change (`metadata_writes_after_start`):

- `Psalms 23:1` — a read-path derivation stamp;
- `Song Of Songs 2:17`, `5:14`, `5:15`, `5:16`, `8:14` — the sibling
  provenance run's writes.

Metadata is deliberately outside the prose digest. Every one of these six
rows was created before the run started, and none of their prose columns
changed.

## 7. Two known gaps in the record

### 7.1 `PRICE` hardcodes DeepSeek peak rates

`scripts/warm-canon-cache.ts:82` is

```ts
const PRICE = { inputPerM: 0.27, outputPerM: 1.1 }
```

These are DeepSeek's standard rates. DeepSeek discounts roughly 50% inside
its off-peak window, **16:30–00:30 UTC**. The script has no off-peak branch,
so the ledger is priced at peak for every call regardless of when it landed.
Two consequences for a future batch that lands in that window:

- `spend_usd` overstates real billing by about 2×;
- the cap gate compares that overstated figure to `cap_usd`, so it trips at
  roughly half the real budget and stops a run that still had money left.

This run is not affected in its arithmetic: the smoke ran `06:28:56Z`–
`06:29:16Z` and the full run `06:33:57Z`–`07:47:53Z`, both outside the
off-peak window, so $4.3912 is priced at the rate that was in force. The gap
is prospective.

`PRICE` was **not** changed here and no off-peak branch was added. Choosing
between a time-aware rate, a conservative two-row bound, or recording tokens
only is a deliberate decision for the owner.

### 7.2 The full record double-counts the smoke spend by $0.0028

The usage ledger `/tmp/warm-canon-cache-usage.jsonl` is append-only and
shared across invocations: `UsageLedger` parses the whole file on
construction and `spend()` re-parses the whole path, so the full run's cost
was computed over a file that already held the smoke's two calls.

Reconciled from the journal by run id:

| invocation | call span | calls | prompt | completion | cost |
| --- | --- | --- | --- | --- | --- |
| smoke (2 rows) | 06:28:56–06:29:16Z | 2 | 5,392 | 1,261 | $0.002843 |
| full run | 06:34:13–07:47:53Z | 2,030 | 7,745,434 | 2,088,267 | $4.388361 |
| journal total | | 2,032 | 7,750,826 | 2,089,528 | $4.391204 |

The recorded `spend_usd: 4.3912` is the journal total, and

```
$4.3884 (full run's own calls) + $0.0028 (smoke) = $4.3912 (recorded)
```

holds at the four decimals the record stores.

The row counts are **not** inflated, only the spend:

- `targets_total: 2023` and `generated: 2023`;
- the smoke's two rows (`1 Chronicles 12:10`, `12:11`) are not in the full
  run's target list — 1 Chronicles reads 111 uncached before the smoke and
  109 after it, before the full run started;
- the digest delta is exactly +2,023.

So the true first-generation cost of the 2,023 rows is **$4.3884**, and the
record's $4.3912 is $0.0028 conservative. Not corrected in this commit: the
record is the run's own output and rewriting a ledger after the fact is worse
than documenting what it contains.

## 8. Scope of what this settles

- It settles first-generation provenance for every canon reference that had
  no row. It does not re-grade any pre-existing row: 21,761 rows table-wide
  still carry no `sourceTextHash`, and none of them were targets.
- It does not touch the repair queue. The two `needsRegeneration` rows are
  unchanged, with the reasons recorded in the provenance audit.
- Grading is `aiv-12` on the writer's own report, not a proofreading pass. Of
  the ten samples the record keeps, eight are `partially_verified` and two
  (`Daniel 4:1`, `Exodus 22:10`) are `verified`.

## 9. Tests

- `npx tsc --noEmit`: exit 0.
- `npx vitest run`: **192 files, 2,782 tests passed** — the pinned baseline.
- `npm run build` was not run: this commit changes documentation only.
