# The spelled-out other-verse scope: 41 rows scanned, 3 grades changed

**Date:** 2026-11-22
**Verifier:** `aiv-19` → `aiv-20` (`OTHER_VERSE_AFTER` in `lib/verification/extract.ts`)
**Cost:** **$0.00** — the write record reads `model_requests_attempted: 0`. The
run imports `verifyAivTranslation` / `createSupabaseOracle` through
`scripts/aiv-12-regrade.ts`, whose fetch rail refuses every provider host.
**Scope:** the bounded frame gap named in
[`2026-11-22-aiv-19-stale-regrade.md`](2026-11-22-aiv-19-stale-regrade.md) §3.
**Write record:** `/tmp/aiv-verse-write.json` (3 rows; every counter is quoted
below). No JSON record is committed.

## Bottom line

| Question | Measured |
| --- | ---: |
| Rows whose prose contains `in verse <digits>` | **41** |
| Rows whose grade changed | **3** |
| New `contradicted` count | **372** (was 373) |

The phrase is **rare and the fix is surgical**: 41 rows across the whole 31,354
row table, all of them English, and only **3** reports changed — every change
upward. The other 38 recomputed byte-identically apart from the version stamp
and were left unwritten.

| Badge (`ledger.grade`) | Before | After |
| --- | ---: | ---: |
| `verified` | 13,522 | **13,524** |
| `partially_verified` | 17,278 | **17,277** |
| `contradicted` | **373** | **372** |
| `unverified` | 65 | 65 |
| no report | 116 | 116 |
| **rows** | **31,354** | **31,354** |

`would move to contradicted: 0`, `degradations: []`, `new_contradictions: []`,
`failed to compute: 0`.

## 1. The gap, precisely

`OTHER_VERSE_AFTER` is the after-span scope marker: it asks whether the prose
says the word or quotation belongs to a *different* verse, so the claim must
not be measured against the study verse. It already accepted the abbreviated
forms after the span:

```text
in v.8      v.8      vv.8-9      following in verse 8
```

but not the spelled-out form that three rows actually write:

| Row | Prose | Where the claim was measured |
| --- | --- | --- |
| Psalms 80:11 | “refers back to the vine (גֶּפֶן, géphen) **in verse 8**” | Psalms 80:11 |
| Amos 7:12 | “self-designation as a prophet (נָבִיא) **in verse 14**” | Amos 7:12 |
| Galatians 1:5 | “‘our God and Father’ (τῷ θεῷ καὶ πατρὶ ἡμῶν) **in verse 4**” | Galatians 1:5 |

The marker set now contains the spelled-out alternative **next to the
abbreviated ones, in the same after-span position**:

```ts
// before
|in\s+v{1,2}\.?\s*\d+|v{1,2}\.\s*\d+|following\s+in\s+v(?:erse)?\.?\s*\d+)
// after
|in\s+v{1,2}\.?\s*\d+
|in\s+verses?\s*\d+(?:\s*[-–]\s*\d+)?
|v{1,2}\.\s*\d+
|following\s+in\s+v(?:erse)?\.?\s*\d+)
```

This is a **withheld-scope marker, not a matching loosening**. It has no access
to a form, a stem, a lemma or a Strong's number, is never called by
`verify.ts`, and only removes a claim from the extraction list. Every form that
survives extraction is still compared exactly.

## 2. The scan

Definition (`insights`, `word_studies` and `translation`; the same count holds
when `original_text` and `transliteration` are included):

```sql
select count(*)
from cached_translations
where (coalesce(insights::text,'') || ' ' || coalesce(word_studies::text,'')
       || ' ' || coalesce(translation,''))
      ~* 'in[[:space:]]+verses?[[:space:]]+[0-9]';
-- 41
```

All 41 are `ui_language = 'en'`, each on a distinct reference. Before this pass
they were 21 `verified`, 19 `partially_verified`, 1 `contradicted`.

A dry run over all 41 (`--dry --ids-file`, no writes) produced:

| Transition | Rows |
| --- | ---: |
| `verified → verified` | 21 |
| `partially_verified → partially_verified` | 17 |
| `partially_verified → verified` | **2** |
| `contradicted → partially_verified` | **1** |
| anything → `contradicted` | **0** |

The 38 unchanged rows were then recomputed a second time and compared to their
stored report with only `verifierVersion` removed: **41 of 41 identical, 0
differing**. No row outside the changed three had a claim withdrawn, so writing
only those three loses no detail.

## 3. The three rows, before and after

| Reference | Before → After | Claim that held the old grade | After |
| --- | --- | --- | --- |
| **Psalms 80:11** | `contradicted` → **`partially_verified`** | `lexical-form`, `insights[1]`: **`גֶּפֶן is not a form or lemma in Psalms 80:11`** | The claim is no longer extracted. Ledger 16/19; the historical note reads “re-checking it under `aiv-20` returns `supported`, so it no longer holds a contradiction” (`historical: true`, `weak`, so it cannot hold a badge). The row stays partial on real residue: 3 transliteration-scheme mismatches and 2 unresolved claims (`יוֹנְקוֹתֶיהָ` identity, and its transliteration). |
| **Amos 7:12** | `partially_verified` → **`verified`** | `lexical-form`, `insights[1]`: **`נָבִיא is not a written token but matches תִּנָּבֵא once clitics are ignored; identity is not adjudicable`** | 11/11 checked, `annotations: []`, `unresolved: 0`. |
| **Galatians 1:5** | `partially_verified` → **`verified`** | `quote-occurrence`, `wordStudies[0].contextualMeaning`: quote **`τῷ θεῷ καὶ πατρὶ ἡμῶν`**, evidence **`quotation is not in Galatians 1:5; it may belong to an uncited passage`** | 12/12 checked, `annotations: []`, `unresolved: 0`. |

Psalms 80:11 is the one that does not reach `verified`, and that is correct: the
false contradiction was removed, but the row's transliteration weaknesses and
its two unsettled `יוֹנְקוֹתֶיהָ` claims remain visible in the unresolved list.

## 4. What the marker accepts, and what it refuses

Added tests: `tests/verification/aiv-20-verse-scope.test.ts`.

| Prose | Outcome |
| --- | --- |
| “the vine (גֶּפֶן) **in verse 8**” | withheld |
| “the vine (גֶּפֶן) **in verses 8-9**” / `8–9` | withheld |
| “(τῷ θεῷ καὶ πατρὶ ἡμῶν) **in verse 4**” (quotation) | withheld |
| “the same claim … (גֶּפֶן). It personifies Israel.” | **kept** |
| “the vine of **verse 8** in the psalm” (bare form) | **kept** |
| “the vine (גֶּפֶן), **8** verses back” (bare number) | **kept** |
| “the noun (גֶּפֶן) **in this verse** is the vine” | **kept** |
| “the vine (גֶּפֶן) in **verse order**” | **kept** |
| “the vine (גֶּפֶן) **in v.8**” (existing abbreviated form) | withheld |

The grammar is the marker's own: the phrase must sit after the span, in the
same sentence, within the existing 60-character window, and must be followed by
digits. A bare `verse 8`, a bare number, the word “verse” elsewhere in the
sentence, and a non-numeric use (“verse order”, “this verse”) do not scope. The
negatives are what stop this from silently blinding the check on ordinary
prose.

## 5. Invariant safety

`npx vitest run tests/verification/` — **21 files / 398 tests passed**. The
protected wrong forms still contradict, asserted claim-by-claim and green by
name:

```text
✓ aiv-16-frames > the negative invariants still contradict > ἀγαπάω is not ἀγάπῃ
✓ aiv-16-frames > the negative invariants still contradict > λέγω is not λόγος
✓ aiv-16-frames > the negative invariants still contradict > τελώνης is not τελώνιον
✓ aiv-16-frames > the negative invariants still contradict > τίθειται is not τέθειται
✓ aiv-16-frames > the negative invariants still contradict > Ephesians 3:20’s ἐκ is not elidable
✓ aiv-19-lemma > every protected wrong form still contradicts > φάρμακον is not a neuter cell of the adjective φάρμακος (G5333)
✓ aiv-19-lemma > every protected wrong form still contradicts > John 1:39’s ὥρα δεκάτη is still a quotation, not a lexical form
```

The same file also re-asserts `ἀγαπάω`, `λέγω`, `τελώνης`, `τίθειται` and
Ephesians 3:20's `ἐκ` through the lemma path; all green.

## 6. Write proof

The three changed ids were written in a separate foreground invocation with
`public.regrade_cached_translation` (the statement computes
`metadata || jsonb_build_object('verification', report)` plus `updated_at`; no
prose column appears in it):

```text
mode: write; candidates: 3
  Amos 7:12          partially_verified -> verified
  Galatians 1:5      partially_verified -> verified
  Psalms 80:11       contradicted       -> partially_verified
write phase: written; reports differing: 3; written: 3
model requests attempted: 0

rows before/after: 31354/31354
prose before: 300b663eca315de2a1f4b5fb432264486b9592a268cd86f1b78b4b7cda428dad
prose after:  300b663eca315de2a1f4b5fb432264486b9592a268cd86f1b78b4b7cda428dad
prose equal: true
prose moved rows: 0
metadata moved rows: 3
metadata moved outside the written set: 0
metadata keys moved on a written row: 0
prose moved on a written row: 0
needsRegeneration cleared on a written row: 0
rows created: 0, deleted: 0
```

The metadata digest moved
`240bcac63a211374491e28ccb30535408edd7276b867f3799b78e2f1e34a8651`
→ `b6a23282247aab31f4c6a6c6f999fe2f370eab0868b2db0f19de985e54f8e878`,
and the three moved ids are exactly the three written ids.

## 7. Version census after the pass

| Version | Rows |
| --- | ---: |
| `aiv-20` | **3** |
| `aiv-19` | 31,225 |
| `aiv-12` | 10 (`unverified`; references the oracle has no rows for) |
| no report | 116 |

The rule change is stamped (`aiv-20`) rather than applied silently to `aiv-19`
reports: a stored report must name the ruleset that produced it, and the
`aiv-13`/`aiv-14` unstamped pass is the documented reason that matters. The
cost of stamping is that the 31,225 `aiv-19` rows are now version-stale. That is
not a correctness risk here — the change can only *withhold* a claim, the dry
run found `would move to contradicted: 0`, and the 41 phrase rows are all
accounted for — and the read path resolves a stale row by re-checking the
stored payload against stored oracle data (`origin: 'cache-recheck'`), at zero
model cost. A later full pass can unify the table as the `aiv-19` pass did.

(The 2026-11-22 coverage pass is named `aiv-20` as a *pass* but ran `aiv-19`;
this document introduces `aiv-20` as the verifier version.)

## 8. Checks

```text
npx tsc --noEmit   clean
npx vitest run     225 files / 3,264 tests passed
```

Baseline was 224 files / 3,256 tests; the new file adds 1 file and 8 tests.
Version pins were updated in `accuracy.test.ts`, `claim-scope.test.ts` and
`aiv-11-frames.test.ts` (`aiv-19` is now asserted stale).

## 9. Files

- Modified: `lib/verification/extract.ts` (one alternative in
  `OTHER_VERSE_AFTER`), `lib/verification/index.ts`
  (`VERIFIER_VERSION = 'aiv-20'` and the ruleset note),
  `tests/verification/accuracy.test.ts`, `tests/verification/claim-scope.test.ts`,
  `tests/verification/aiv-11-frames.test.ts` (version pins).
- New: `tests/verification/aiv-20-verse-scope.test.ts`, this document.
- Not touched: any prose column, `verify.ts`, `app/read/**`, `app/lexicon/**`,
  `app/education/**`, `lib/seo/**`, `components/**`, `locales/**`, the lexicon
  or occurrence tables, `scripts/tmp/`.

## 10. Reproduce

```bash
# 1. Scan (the SQL in §2) and write the 41 ids to /tmp/aiv-verse-ids.json.
# 2. Preview every phrase row with no writes:
node node_modules/tsx/dist/cli.mjs scripts/aiv-12-regrade.ts --dry \
  --ids-file=/tmp/aiv-verse-ids.json --concurrency=8 --json=/tmp/aiv-verse-dry.json
# 3. Write only the rows whose grade changed (3 ids):
node node_modules/tsx/dist/cli.mjs scripts/aiv-12-regrade.ts \
  --ids-file=/tmp/aiv-verse-write-ids.json --concurrency=4 --json=/tmp/aiv-verse-write.json
```
