# Cross-verse translations — regeneration report

Date: 2026-11-16
Base commit: `228ccc9` (the repair of `original_text` / `transliteration` for 916 English Greek rows)
Scope: the English `translation` (plus `insights`, `word_studies`, `metadata.verification`) of
cross-verse English Greek rows whose prose had been generated from the pre-repair (foreign) Greek.

Artifacts:

- `docs/audits/2026-11-16-crossverse-translation-targets.json` — the target set and the proof per row
- `docs/audits/2026-11-16-crossverse-regen-calls.jsonl` — one line per provider call, with token counts
- `docs/audits/2026-11-16-crossverse-regeneration.json` — run summary (spend, grades, failures)

Scripts: `scripts/aiv-crossverse-targets.ts`, `scripts/regenerate-crossverse-translations.ts`,
`scripts/verify-crossverse-translations.ts`.

## 1. The target set

`scripts/aiv-crossverse-targets.ts` re-derived the set from the diagnosis and backup artifacts, then
tested every candidate against the live row. A row counted as *genuinely mismatched* only when the
stored prose bore no textual relationship to the repaired `original_text`:

1. the `word_studies` Greek fingerprint (folded surface forms) matched the foreign verse and not the
   repaired verse, and
2. the English shared content with the foreign verse, not with the repaired one.

Result, printed before any spend:

| bucket | count |
| --- | --- |
| cross-verse rows in the 916-row repair | 537 |
| baseline exclusions (3 synoptic parallels + 2 greeting fragments) | 5 |
| candidates | 532 |
| generated from the foreign Greek (mismatch proven) | 510 |
| already generated from the correct Greek (no regeneration needed) | 16 |
| ambiguous, reviewed individually | 6 |
| ambiguous included (foreign prose or bare gloss) | 5 |
| ambiguous excluded (correct Eph 5:7 prose running into 5:8) | 1 |
| **final targets** | **515** |

The count therefore differs from the 532 estimate by **17 excluded rows**: 16 rows whose prose was
already a translation of the repaired Greek (their `original_text` was overwritten by a key collision
*after* correct generation), and Ephesians 5:7. Adding 5 ambiguous rows that did hold foreign or
non-rendering prose gives 515. The gap is fully explained and each exclusion is recorded with its
reason in the targets artifact — no row was dropped for convenience.

All five baseline exclusions are in the 916-row repair and all five are cross-verse rows with a foreign
source: Luke 16:13 (Matthew 6:24), Matthew 14:34 (Mark 6:53), Matthew 20:26 (Mark 10:43), Matthew 26:15
(Acts 26:15) and Luke 17:1 (Acts 17:1). Note that the two parallels named in the request as
semantically-right, **Mark 2:16 and Luke 5:33, do not appear in the 916-row repair at all** and were
therefore never candidates; the three parallels that do appear are the ones listed above.

Mapping of the three rows named in the request: they are `Mark 12:31` (foreign source 1 Corinthians
12:31), `Mark 16:18` (1 Corinthians 16:18) and `Jude 1:14` (1 Corinthians 1:14).

## 2. Rows completed, spend, and absence of double billing

| metric | value |
| --- | --- |
| targets | 515 |
| completed with current provenance and an `aiv-10` report | **514** |
| remaining | **1** (Ephesians 1:13 — see §7) |
| prompt tokens | 833,465 |
| completion tokens | 523,122 |
| spend (list price $0.27/M in, $1.10/M out) | **$0.8005** of the $8 cap |
| journaled calls | 519 (514 successful, 5 rejected) |
| rows with more than one successful generation | **0** |

The journal and the staging ledger agree exactly: `_aiv_xverse_progress` sums to the same 833,465 /
523,122 tokens and the same $0.80047. The five rejected calls are provider 502s (Ephesians 1:13 three
attempts, Luke 7:22 two, the third succeeding). Exactly one successful call maps to each of the 514
completed rows, so no row was billed twice. `sourceTextHash` and `promptVersion` are stamped on every
written row; 514/514 read `current`.

Batches ran at ~110 rows/minute; the run was reconciling against cache state on start, persisted each
completion to `_aiv_xverse_progress` with retried bookkeeping writes, and held a single-writer lock
(`/tmp/aiv-xverse.lock`, released on exit).

## 3. Before and after on the three rows named in the request

### Mark 12:31

Greek (unchanged, repaired at `228ccc9`):
> καὶ δευτέρα ὁμοία αὕτη ἀγαπήσεις τὸν πλησίον σου ὡς σεαυτόν μείζων τούτων ἄλλη ἐντολὴ οὐκ ἔστιν

Before: *And yet you are earnestly desiring the greater spiritual gifts, but I will show you a way
that surpasses them all.* (1 Corinthians 12:31)

After: *And the second is like this: You shall love your neighbor as yourself. There is no other
commandment greater than these.*

Grade: `verified`.

### Mark 16:18

Greek (unchanged):
> καὶ ἐν ταῖς χερσὶν ὄφεις ἀροῦσιν κἂν θανάσιμόν τι πίωσιν οὐ μὴ αὐτοὺς βλάψει ἐπὶ ἀρρώστους χεῖρας
> ἐπιθήσουσιν καὶ καλῶς ἕξουσιν.

Before: *They have rested my own, for indeed you recognize your spirit therefore.* (1 Corinthians 16:18)

After: *and they will pick up snakes with their hands; and if they drink anything deadly, it will
certainly not harm them; they will lay hands on the sick, and they will recover.*

Grade: `partially_verified`.

### Jude 1:14

Greek (unchanged):
> προεφήτευσεν δὲ καὶ τούτοις ἕβδομος ἀπὸ Ἀδὰμ Ἑνὼχ λέγων ἰδοὺ ἦλθεν κύριος ἐν ἁγίαις μυριάσιν αὐτοῦ

Before: *I give thanks that I baptized Crispus, and that Gaius is not one of you.* (1 Corinthians 1:14)

After: *And Enoch, the seventh from Adam, also prophesied about these men, saying, "Behold, the Lord
came with ten thousand of his holy ones."*

Grade: `contradicted` — the contradiction is **not** in the translation. All 70 contradicted rows have
zero contradicted claims in the `display` (translation) class; the failures are in secondary fields,
chiefly word-study claims that name a lemma or dictionary form (e.g. infinitive `χαίρειν` for `χαίρειν`
in a verse indexed only by its finite form) and insight quotations that reorder or omit a particle.
The translation beside the repaired Greek is correct.

## 4. Grade distribution

| grade | before | after |
| --- | --- | --- |
| none (no report ever existed) | 499 | 1 |
| verified | 1 | 254 |
| partially_verified | 1 | 188 |
| unverified | 4 | 2 |
| contradicted | 10 | 70 |
| **total** | 515 | 515 |

Reported by `VERIFIER_VERSION = aiv-10` for all 514 regenerated rows. The rise in `contradicted` is a
consequence of reports existing at all: previously 499 rows carried no report, so nothing graded them.
Every contradiction is in a secondary claim, none in the translation itself (verified above by
`byClass.display.contradicted = 0` on all 70).

## 5. The five deliberately untouched rows

Luke 16:13, Matthew 14:34 and Matthew 20:26 are synoptic parallels whose English is semantically right
for their reference; they were left alone and remain unchanged.

Matthew 26:15 and Luke 17:1 were left for editorial review as instructed. **Both still display foreign
prose beside their corrected Greek**, so this is a live, user-visible defect that needs a decision, not
a blind regeneration:

- **Matthew 26:15** — Greek is the corrected Matthew 26:15 ("What are you willing to give me…"), English
  reads *"You are pursuing me? I am Jesus, the Lord whom you are persecuting."* (Acts 26:15).
- **Luke 17:1** — Greek is the corrected Luke 17:1 ("Temptations to sin are sure to come…"), English
  reads *"And having passed through Amphipolis and Thessalonica, they came to Apollonia, where there was
  a synagogue of the Jews."* (Acts 17:1).

## 6. Proof that out-of-scope data was not touched

- `original_text`: 515/515 targets match the repair snapshot byte for byte.
- `transliteration`: 515/515 targets match the repair snapshot byte for byte.
- MD5 checksums over every row outside the 515 targets are unchanged from the pre-run snapshot,
  which covers the 6,520 previously stamped rows, the 379 own-verse rows, the 5 exceptions, all Hebrew
  and Aramaic rows, and every other row in the table.
- Table counts after the run: `cached_translations` 29,392 total / 29,378 English / 7,585 English
  Greek; `auth.users` 5; `word_study_entries` 1.
- The AIV prompt was not modified (`AIV_PROMPT_VERSION` remains `aiv-3`), and the route was used as
  published, with `x-aiv-regenerate` and the service role for the cache write.

## 7. Verification and unresolved items

- `node node_modules/typescript/bin/tsc --noEmit` — clean.
- `node node_modules/vitest/vitest.mjs run` — 189 files, 2,715 tests, all passing.
- `TAILWIND_DISABLE_LIGHTNINGCSS=1 node node_modules/next/dist/bin/next build` — succeeded.

Unresolved:

1. **Ephesians 1:13** (`10f8af77-b39e-49ee-8aa1-1ad937c29e8d`) could not be regenerated: three
   consecutive provider 502s ("AI response was not a usable translation"). Per protocol it was left
   unregenerated, its progress row marked `failed`, and no partial output was written. **It still
   serves its old foreign English** — *"The name has been divided—not that Paul was baptized for you
   into Christ."* (1 Corinthians 1:13) — beside the corrected Ephesians 1:13 Greek. A single retry on a
   healthy provider should clear it.
2. Matthew 26:15 and Luke 17:1 remain foreign-prose rows awaiting editorial review (§5).
3. 70 rows are graded `contradicted` on secondary claims only (§4); they need either a verifier
   relaxation for lemma-name claims or word-study edits, not regeneration.

The staging tables `_aiv_xverse_target` and `_aiv_xverse_progress` are retained (RLS enabled, grants
revoked from `anon` and `authenticated`) so the run can be reconciled or resumed; drop them once §7.1
is closed.
