# Neighbouring-verse cache rows: what they were, and the $0.0044 repair

2026-11-18. Audit `scripts/audit-neighbouring-verse-rows.ts`, repair
`scripts/repair-neighbouring-verse-rows.ts`, verification
`scripts/verify-neighbouring-verse-rows.ts`, proof
`scripts/prove-neighbouring-verse-repair.ts`, recovery
`scripts/fill-unreachable-verse-keys.ts`.

This is the class the appended-source audit surfaced and deliberately did not
fix: **293 rows serving a neighbouring verse's English**, e.g. `Psalms 30:11`
serving "Hear, O LORD…" (ESV 30:10) and `Job 41:3` serving ESV 41:11.

The previous worker's conclusion — "their English is the wrong verse, so the fix
is regeneration, ≈$0.65" — was wrong for 292 of the 293. The rows are **not
corrupt translations**. They are correct translations filed under the wrong key,
because the MT (Leningrad) verse number was used as the cache key before
`lib/bible/hebrew-versification.ts` existed. Regenerating them would have bought
a label fix by destroying prose that is already a faithful rendering of the
stored Hebrew. **One row in the class was genuinely mismatched and was
regenerated; the other 292 were repaired by key operations at $0.** Actual spend:
**$0.0044** for two rows (`Psalms 44:6`, `Exodus 34:6`), against a $1.00 ceiling.

## Classification of the 293

| | rows |
|---|---:|
| (a) internally consistent — source and English translate the same MT verse; only the key was wrong | **292** |
| (b) genuinely mismatched — source and English describe different verses; regenerated | **1** (`Psalms 44:6`) |
| (c) resolved by deleting or remapping a duplicate / mis-keyed key, $0 | **292** |
| (d) still open | **0** |

(a) and (c) are the same 292 seen from diagnosis and from repair. Of them:

| repair | rows in the 293 |
|---|---:|
| deleted — a verified correct row already carried the English verse | 213 |
| deleted — the stored verse is an MT superscription English prints unnumbered | 1 |
| relabelled onto the English reference it actually translates | 77 |
| deleted, and the slot refilled by a chained move already in the table | 1 (`1 Samuel 24:12`) |
| regenerated | 1 (`Psalms 44:6`) |

The repair also touched rows outside the 293 because the mis-keyed rows form
chains: **93 further rows deleted** and **16 further rows relabelled**, all at
$0. A second $0 pass relabelled **11 rows that sat under MT coordinates no
English page can ask for** (`Micah 4:14`, `Jonah 2:11`, …) onto the empty
English references they translate.

Totals: **308 rows deleted, 93 relabelled, 11 relabelled from unreachable keys,
2 regenerated**, over a 31,429-row table.

## The mechanism

`cached_translations` is keyed by the reference the reader asks for — the English
display reference. The occurrence tables are numbered the Leningrad way. Where a
psalm counts its superscription as verse 1, MT `Psalms 30:11` is the verse English
prints as `30:10`; where a book's chapter boundary falls differently (Joel,
Micah, Jonah, Hosea, Job, 1–2 Samuel, …) the displacement is not −1 and can cross
a chapter.

A cache row written before the mapper existed was generated from the source at
**the row's own number**:

```
Psalms 30:11   stored Hebrew : שְׁמַע יְהוָה וְחָנֵּנִי …   (MT 30:11)
               English       : "Hear, O LORD, and be gracious to me; O LORD, be my helper."
               → both describe English 30:10. Internally consistent. Wrong key.
```

`Psalms 30:10` already held a verified row for that verse (prose score 1.0
against the home verse, 0.063 against its own label), so the repair is to delete
the mis-keyed duplicate. `Psalms 30:11`'s own content was sitting under
`Psalms 30:12`'s key and was relabelled into place; the table now answers
`Psalms 30:11` with "You have turned my mourning into dancing…" (ESV 30:11).
`Job 41:3` is the same shape: stored MT `Job 41:3` = English `41:11`; the row at
`Job 41:11` was already correct, so `Job 41:3` was deleted and `Job 41:11` still
answers "Who has given to Me first…" (ESV 41:11).

The audit measured, per row: the stored token sequence, which oracle verse it
exactly is, which English verse that stored verse prints as
(`hebrewToEnglishVerse`), whether the English follows the stored verse or the
label (Jaccard against each), whether a verified row already exists at the
English home, and whether the English over-runs into the following verse. The
result is `2026-11-18-neighbouring-verse-triage.json`: 214 `delete-duplicate`,
1 `delete-superscription`, 76 `move`, 2 `regenerate`.

## (a)/(c) The 292 key repairs

`Psalms 52:2` is the superscription: "When Doeg the Edomite came and told Saul…"
is the unnumbered heading of Psalm 52 in English, so no English verse owns it.
Deleted; nothing to fill.

`Psalms 41:9` held MT 41:9 (English 41:8) with correct prose for 41:8, and the
slot at 41:8 was empty: relabelled, source re-derived from the oracle at the
target. Moves were executed in dependency order because the unique index is on
`(reference, source_language, ui_language, translation_style, generation_mode)`
— `Psalms 41:9 → 41:8` could only land after `41:8 → 41:7` had left the key.

`1 Samuel 24:12` was the one row the triage called `regenerate` that did not need
a model call. It stored MT 24:12 (English 24:11) while its English rendered
24:12–24:15. The row at `1 Samuel 24:13` already carried MT 24:13 (English 24:12)
*and* exactly English 24:12's prose, so the chain fills the slot: the corrupt row
was deleted and `24:13`'s row was moved onto `24:12`, at $0.

The 11 unreachable-key relabels are the same principle one level down. After the
deletes, a reference whose only row had carried its neighbour's verse has no row.
For eleven of those the content existed under a key no English page can ask for,
proven by mapping every stored verse of the book/chapter through
`hebrewToEnglishVerse` and checking the key is not in the result:

| from (unreachable MT key) | to (English reference) |
|---|---|
| `Micah 4:14` | `Micah 5:1` |
| `Jonah 2:11` | `Jonah 2:10` |
| `Genesis 32:33` | `Genesis 32:32` |
| `Exodus 21:37` | `Exodus 22:1` |
| `Deuteronomy 13:19` | `Deuteronomy 13:18` |
| `1 Samuel 24:23` | `1 Samuel 24:22` |
| `2 Samuel 19:44` | `2 Samuel 19:43` |
| `1 Chronicles 12:41` | `1 Chronicles 12:40` |
| `Hosea 2:24` | `Hosea 2:22` |
| `Hosea 14:10` | `Hosea 14:9` |
| `Psalms 60:14` | `Psalms 108:13` |

`Psalms 60:14` is the parallel-psalm case: Psalm 60's stored verse 14 is the
couplet English prints as Psalm 60:12, and the same Hebrew is Psalm 108:13, which
was empty. The relabel is allowed only when the target is empty, its folded oracle
sequence equals the stored sequence **exactly**, and the source key is
unreachable, so a genuine parallel (`Psalms 60:12` itself) is never stolen.

## (b) The two regenerations

Both were regenerated through the route, not a second generator: in-process
`POST app/api/translation/ai/route.ts` with `sourceLanguage: "hebrew"` named
explicitly, `x-hot-passage-warm: 1`, and `x-aiv-regenerate: $AIV_REGENERATE_SECRET`.
`sourceLanguage: "auto"` would have missed the cache and burned a generation for
nothing.

| reference | before | after | why it was genuinely mismatched |
|---|---|---|---|
| `Psalms 44:6` | source MT 44:6 (English 44:5); English rendered 44:6–44:7 and ran into 44:8 | source MT 44:7 (English 44:6); "For I will not trust in my bow, and my sword will not save me." | source and English described different verses |
| `Exodus 34:6` | source MT 34:6; English carried 34:7 ("…visiting the iniquity…") | source MT 34:6; "…abounding in steadfast love and faithfulness." | pre-approved; English ran into 34:7 |

Spend: 2 calls × $0.0022 = **$0.0044**. `metadata` was written through the
route's merge (`save_cached_translation` semantics); `needsRegeneration` is now
`false` on `Exodus 34:6`, `sourceTextHash` and the `generated` verification
report are present on both, and no metadata key was lost (the route's own
`metadata || excluded.metadata` merge).

## Verification

`scripts/verify-neighbouring-verse-rows.ts` checks every one of the 293 against
the oracle, read-only:

| result | rows |
|---|---:|
| one row, stored source **byte-exact** against the oracle, no over-run | 99 |
| no row (cache miss — see below) | 193 |
| superscription, correctly has no row | 1 |
| **failures** | **0** |

Every one of the 308 deletes is absent (0 still present). All 306 distinct
English homes still answer with a row (0 homes without a row), and each home's
row was proved to carry the oracle's source at delete time — that proof is why
the deletion was allowed. All 6 chained moves outside the plan that the verifier
re-checks are source-exact. Both regenerated rows are source-exact, show no
over-run, and carry current provenance.

### The first pass's 217 "failures" were two different things

The first run of the verifier reported 217 failures. None of them was a bad row,
and none should have been repaired as one:

- **204 `no cached row answers this reference`.** That is the expected
  consequence of deleting a duplicate: the deleted row carried the neighbour's
  verse and this reference's own verse was never cached. It is a cache miss, not
  corruption: the route generates on first read, and no wrong text can be served
  in the meantime. 11 of the 204 were recoverable from unreachable keys and were
  filled at $0. **193 remain** (see Open).
- **13 heuristic flags, all source-exact.** 11 were the over-run test
  (`next_gloss >= gloss`), 2 were the gloss floor. Nine of the 11 were an
  artefact of chapter ends: the last verse of a psalm has no next verse,
  `storedOccurrenceCoordinates` runs past the chapter, and the oracle's unmapped
  fallback returns *the same stored verse* again, so `next_gloss` necessarily
  equalled `gloss` (`Psalms 5:12`, `19:14`, `30:12`, `40:17`, `41:13`, `56:13`,
  `59:17`, `70:5`, `81:16`). The other two (`Exodus 22:16`, `Numbers 30:12`)
  shared ordinary vocabulary with the adjacent law verse. The two gloss-floor
  flags (`Deuteronomy 23:22`, `Psalms 22:5`) failed because the gloss metric
  drops words of three letters or fewer — "vow", "sin" — while the English reads
  exactly right.

The verifier now asks the discriminative question: does the English render words
that are **unique** to the neighbour's lexicon glosses and absent from its own,
at least twice, at a higher rate than its own unique vocabulary? It also records
`next_same_as_own` and refuses to test over-run when the next evidence is the
same stored verse. With that test the 13 resolve to zero flags and the three
remaining warnings are the short-word artefact (`Deuteronomy 23:22`,
`Psalms 22:5`, and `Psalms 108:13`, one of the filled rows). The oracle-exactness
check, not the heuristic, is the evidence that the rows are correct.

## Prose and metadata proof

`scripts/prove-neighbouring-verse-repair.ts` re-reads the live table and asserts
the accounting. `docs/audits/2026-11-18-neighbouring-verse-proof.json`:

| | before | after |
|---|---:|---:|
| rows | 31,429 | 31,121 |
| prose digest (identity + 5 prose columns) | `5532ce07…c9db6ec` | `4f40163d…dee692f` |
| metadata digest (id + metadata) | `27968d17…8d5ce4` | `6af82adc…dca67a` |

The "before" digest is not only our own snapshot: the committed
`2026-11-18-appended-source-text-after.json` at HEAD `5896970` records
31,429 rows and the same `5532ce07…` prose digest, so the starting point is
corroborated by an artifact that predates this work.

Accounting for the change, one by one:

- **−308 rows, 0 created.** `row_delta = −308 = −deletes`, no created id, every
  deleted id absent, and 306 distinct homes still answer.
- **93 relabelled, prose byte-identical.** 91 measured in the repair run
  (`translation_digest_before == after`, `metadata_unchanged: true`); the 2 moves
  applied in the run that crashed (`2 Chronicles 14:12 → 14:13`,
  `Psalms 56:13 → 56:12`) are compared against the committed snapshot's copy of
  their `translation` and are byte-identical (md5).
- **11 unreachable-key relabels, prose byte-identical.** Each relabel rewrites
  `reference`, `original_text` and `transliteration` only, guarded by
  id + old reference + old source.
- **2 regenerations, prose replaced on purpose**, verified above.
- **Metadata: no surviving row's metadata moved.** The repair never puts
  `metadata` in a payload; the resumed run measured the table metadata digest
  flat (`317b6fef…` before and after). The table metadata digest still differs
  from the pre-write value because it is one hash over `id:metadata` for every
  row, and 308 ids left the table — that is the deletions, not an edit.

## Open, and deliberately not done

- **193 references have no cached row.** They had none of their own before
  either — the deleted row carried the neighbour's verse. They are cache misses
  that generate on first read; the reader gets the right verse, and no stored
  text is wrong. Filling them would cost ≈$0.42 at $0.0022/row, which is spend
  the task did not ask for: there is nothing to verify before the call, and the
  page already self-heals. Listed in `…-verification.json` under
  `empty_references`.
- **82 rows the audit could not adjudicate are untouched** (none of them in the
  293): 78 whose stored text matches no oracle verse exactly — mostly the
  quarantined `Song Of Songs` rows with English-impossible references, which the
  route already treats as unservable — and 4 whose text matches more than one
  coordinate. They are a separate class, recorded in the triage's `assignments`,
  and were not part of this defect.
- **The parallel psalms** (`Psalms 14`/`53`, `60`/`108`, `18`/`2 Samuel 22`)
  are legitimately reachable duplicates and were never treated as mis-keyed.

## Reproduction

```bash
# audit (read-only) — 23,391 Hebrew rows at the time of the run
node --env-file=.env.local node_modules/tsx/dist/cli.mjs scripts/audit-neighbouring-verse-rows.ts

# repair — deletes then dependency-ordered relabels, $0
node --env-file=.env.local node_modules/tsx/dist/cli.mjs scripts/repair-neighbouring-verse-rows.ts --apply
# the two regenerations ($0.0044)
node --env-file=.env.local node_modules/tsx/dist/cli.mjs scripts/repair-neighbouring-verse-rows.ts --generate

# reclaim content from MT keys no English page can ask for ($0)
node --env-file=.env.local node_modules/tsx/dist/cli.mjs scripts/fill-unreachable-verse-keys.ts --apply

# verification and proof (read-only)
node --env-file=.env.local node_modules/tsx/dist/cli.mjs scripts/verify-neighbouring-verse-rows.ts
node --env-file=.env.local node_modules/tsx/dist/cli.mjs scripts/prove-neighbouring-verse-repair.ts
```

Artifacts: `…-triage.json` (the 293 and the 82 open), `…-before.json` (the
archived write plan), `…-repair.json` (deletes/moves ledger, digests, blast
radius), `…-regeneration.json` (spend, both rows), `…-unreachable-fill.json`,
`…-verification.json` (verse-level, `empty_references`, `regenerated`),
`…-proof.json` (the checks above).
