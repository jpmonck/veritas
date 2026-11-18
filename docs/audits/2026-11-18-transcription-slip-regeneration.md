# Transcription-slip regeneration — 46 rows (bucket 3, live)

Date: 2026-11-18. Base: `32158bc`. Project: `quxkresmbyfgfzaemadj`.
Worklist: the 46 live transcription slips adjudicated in
`docs/audits/2026-11-18-contradicted-219.md` bucket 3. The five provenance rows
(1 Corinthians 16:1, John 1:10, 1:20, 1:34, 1:35) were **not** touched.

## Bottom line

| | Rows |
| --- | ---: |
| Regenerated and now `verified` | **19** |
| Regenerated and now `partially_verified` | **14** |
| Still `contradicted` — restored to the audited bytes | **11** |
| Still `contradicted` — kept, named slip gone (residual frame-class claims) | **2** |
| **Total** | **46** |

**33 of 46 are fixed and now grade `verified`/`partially_verified`.** 13 remain
`contradicted`; 11 of those were put back byte-for-byte because the
regeneration did not remove the named defect (or replaced it with another), and
2 were kept because the named slip is gone but the verifier still contradicts
the row on claims of the frame-gap class (adjacent-verse lexemes, etymology
components) — the same class as bucket 1, not a transcription slip.

Spend: **$0.093714** (46 first-pass rows + 11 single retries), cap $0.15.

## Per-row result

`wrong gone` is the local check: the audit's wrong form, folded and matched as a
whole token over `original_text`, `transliteration`, `translation`, `insights`
and `word_studies`, is absent from the stored prose. `source` was a subsequence
of the oracle for every row at every checkpoint (never failed).

| Reference | Defect | Grade now | Outcome | Wrong gone |
| --- | --- | --- | --- | --- |
| 1 Corinthians 10:2 | ἐβαπτίσαντο for ἐβαπτίσθησαν | verified | kept | yes |
| 1 Corinthians 10:5 | ηὐδόκησεν for εὐδόκησεν | partially_verified | kept | yes |
| 1 Corinthians 11:31 | κρινόμεθα (present) for ἐκρινόμεθα | contradicted | kept (see below) | yes |
| 1 Corinthians 9:7 | πομαίνω for ποιμαίνω | contradicted | **restored** | n/a |
| 1 Peter 1:15 | καθὼς… for κατὰ… | verified | kept | yes |
| 2 Corinthians 4:16 | Greek quotation reordered | contradicted | **restored** | n/a |
| 2 Thessalonians 1:9 | ὅστινες for οἵτινες | verified | kept | yes |
| 2 Thessalonians 2:4 | σεβάσματ(ο) for σέβασμα | partially_verified | kept | yes |
| 2 Timothy 2:21 | ἐκκαθαίρῃ for ἐκκαθάρῃ | contradicted | **restored** | n/a |
| 2 Timothy 4:17 | ἐνεδυνάμωσέ for ἐνεδυνάμωσέν | contradicted | **restored** | n/a |
| Acts 2:23 | προσηπήξαντες for προσπήξαντες | verified | kept | yes |
| Acts 8:9 | ἐξιστάντων for ἐξίσταντο | partially_verified | kept | yes |
| Acts 12:19 | διαστρίβω for διατρίβω | verified | kept | yes |
| Acts 13:19 | κατακληρονόμησεν for κατεκληρονόμησεν | contradicted | kept (see below) | yes |
| Acts 16:4 | παρεδίδωσαν for παρεδίδοσαν | contradicted | **restored** | n/a |
| Acts 16:34 | ἐξαγαγών for ἀναγαγών | verified | kept | yes |
| Acts 19:9 | ἐσκληρύνουν for ἐσκληρύνοντο | partially_verified | kept | yes |
| Acts 22:6 | περιέστραψεν for περιήστραψεν | verified | kept | yes |
| Acts 28:20 | mixed-script περikeimai | partially_verified | kept | yes |
| Deuteronomy 29:25 | Hebrew quotation reordered | partially_verified | kept | yes |
| Ephesians 6:16 | Greek quotation reordered | partially_verified | kept | yes |
| John 6:13 | ἐπερρίσευσαν for ἐπερίσσευσαν | partially_verified | kept | yes |
| John 7:14 | ἐδίδωσκεν for ἐδίδασκεν | contradicted | **restored** | n/a |
| John 8:2 | ἐδίδωσκεν for ἐδίδασκεν | verified | kept | yes |
| John 8:4 | κατείληπτη for κατελήφθη | contradicted | **restored** | n/a |
| John 8:51 | Greek quotation reordered | partially_verified | kept | yes |
| John 15:4 | μένατε for μείνατε | partially_verified | kept | yes |
| John 19:3 | ἐδίδωσαν for ἐδίδουν | partially_verified | kept | yes |
| Luke 4:10 | ἐντέλλεται for ἐντελεῖται | partially_verified | kept | yes |
| Luke 12:17 | διελογίζοτο for διελογίζετο | contradicted | **restored** | n/a |
| Luke 20:10 | δείρω for δέρω | verified | kept | yes |
| Luke 21:10 | Greek quotation reordered | partially_verified | kept | yes |
| Luke 23:56 | ἑτοίμασαν for ἡτοίμασαν | verified | kept | yes |
| Mark 1:25 | ἐξέλθα for ἔξελθε | verified | kept | yes |
| Mark 2:13 | ἐδίδωσκεν for ἐδίδασκεν | verified | kept (retry fixed it) | yes |
| Mark 12:42 | κοδράντες for κοδράντης | verified | kept | yes |
| Mark 13:4 | Greek quotation reordered | verified | kept | yes |
| Mark 15:23 | σμυρνισμένον for ἐσμυρνισμένον | verified | kept | yes |
| Mark 15:47 | τίθειται / tithei for τέθειται | verified | kept | yes |
| Matthew 13:25 | ἐπισπεῖραι for ἐπέσπειρεν | contradicted | **restored** | n/a |
| Matthew 14:6 | ὀρχήσατο for ὠρχήσατο | contradicted | **restored** | n/a |
| Matthew 14:36 | διασώθησαν for διεσώθησαν | verified | kept | yes |
| Matthew 26:2 | παραδίδωται for παραδίδοται | partially_verified | kept | yes |
| Matthew 26:74 | καταθεματίζω for καταναθεματίζω | contradicted | **restored** | n/a |
| Matthew 27:15 | ἠθει for εἰώθει | verified | kept | yes |
| Titus 3:8 | προΐσταμι for προΐστημι | verified | kept | yes |

## The single retry

Eleven rows failed the wrong-form check on the first pass. Each got exactly one
new sample (`--retry-failed`, 11 calls, $0.018011):

- Fixed: **2 Thessalonians 1:9**, **John 15:4**, **Mark 2:13** (now verified/partial).
- Not fixed: 1 Corinthians 9:7, 2 Timothy 2:21, 2 Timothy 4:17, Acts 16:4,
  John 7:14, Luke 12:17, Matthew 14:6, Matthew 26:74 — the second sample
  reproduced the same slip in `insights` and/or `wordStudies[].word`.
- Of the five contradicted rows that passed the local check, three kept a
  defect of the same class: 2 Corinthians 4:16 kept the reordered quotation,
  John 8:4 replaced `κατείληπτη` with `κατείληπται` (a different form the verse
  does not carry), and Matthew 13:25 replaced `ἐπισπεῖραι` with `ἐπισπεῖρον`.
  All three were restored; the other two are described below.

No third sample was taken and no prose was hand-edited.

## Restored (11)

Restored through `save_cached_translation` from the state file's `before`
snapshot; each restore is re-read and compared to the snapshot:

1 Corinthians 9:7 · 2 Corinthians 4:16 · 2 Timothy 2:21 · 2 Timothy 4:17 ·
Acts 16:4 · John 7:14 · John 8:4 · Luke 12:17 · Matthew 13:25 · Matthew 14:6 ·
Matthew 26:74.

All eleven remain `contradicted`, exactly as the audit found them. The three
retry rows that were fixed were kept; the eight that reproduced the slip were
restored rather than left carrying a different draft of the same defect.

## Kept but still contradicted (2)

Both had the audit's named slip removed; the fresh verifier contradicts them on
claims outside this task's remit:

- **1 Corinthians 11:31** — `κρινόμεθα`/`ἐκρινόμεθα` is gone. Residual:
  `δοκιμαζέτω` (11:28) and `παιδευόμεθα` (11:32) named in `insights` — the
  adjacent-verse frame class (bucket 1a/1b).
- **Acts 13:19** — `κατακληρονόμησεν` is gone. Residual: `κατά`, `κλῆρος` and
  `δίδωμι` named while explaining the compound — the etymology frame class
  (bucket 1c).

## Blast radius

Whole-table snapshot (`scripts/lib/cached-prose-digest.ts`) before and after:

```
rows        31,354 -> 31,354
prose       1a89950cc7e5b943c305e8d34e39935eaba19bdd7f22e99f5d937e73d7c560d7
         -> 5bedc44ab7a679b79f30957356fc69b16745093e36cc2d88a9856d184183b197
metadata    9acd8774e6d6086b4d4009500c3499c34e0575ef89df8ab78a0b00bfb500bf1f
         -> 6c6026f2be01052d1dbbd6473f9c535a4de7e59bf82eb3fb090ee311f4658d27
```

Per-pass snapshot diffs (the same comparison the digest records):

| Pass | Rows written | Target ids moved | External ids moved |
| --- | ---: | ---: | ---: |
| First regeneration | 46 | 46 | 0 |
| One retry | 11 | 11 | 0 |
| Restore | 11 | 11 (back to before) | 0 |

Final per-id check against the state file's hashes: **35 targets carry the kept
regeneration, 11 targets are byte-identical to the audited before-state, 0
unexplained, row count unchanged.** The digest therefore moved for exactly the
35 kept target ids and nothing else.

## Residual state of the 193

| Bucket | Rows | State after this task |
| --- | ---: | --- |
| 1. Extractor/frame gap | 75 | **untouched** — no code or prose rule changed |
| 2. True editorial decision | 38 | **untouched** |
| 3. Transcription slip / genuine error | 51 | 33 closed (`verified`/`partially_verified`); 18 open: 11 restored, 2 kept-contradicted, 5 provenance rows untouched |
| 4. Lexicon / source-text data | 29 | **untouched** — no lexicon table or key was changed |

Live `contradicted` count implied: **193 → 160** (the 33 upgraded rows). The 18
open bucket-3 rows are the 11 restored above, the 2 frame-class residuals, and
the five provenance rows, which must not be re-badged by a re-check.

## Method notes

- Every call went in-process through `POST app/api/translation/ai` with
  `x-hot-passage-warm: 1`, `x-aiv-regenerate`, the row's stored
  `sourceLanguage` (never `auto`), `translationStyle: "theological"`,
  `mode: "auto"`, `context.uiLanguage: "en"`.
- One `Promise.race` watchdog per attempt, cleared in `finally`; the batch ends
  with an explicit `process.exit(0)`. A mid-batch interruption was resumed with
  a per-id guard (`--resume`) rather than re-paying the completed rows.
- Per-reference state (before prose, after prose, checks, fresh grade, spend) is
  in `2026-11-18-transcription-slip-regeneration.json`; every provider reply is
  journaled in `2026-11-18-transcription-slip-calls.jsonl`.
- Fresh grades come from `verifyAivTranslation` with `origin: 'cache-recheck'`
  (zero provider requests).
- `npx tsc --noEmit` clean; `npx vitest run` 203 files / 2,989 tests pass.
