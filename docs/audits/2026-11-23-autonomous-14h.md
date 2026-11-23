# Autonomous quality run, 2026-11-23

**Scope:** a single agent working the authorised backlog (A–G) in phases, one phase per commit.

**Rules observed throughout:** `POSTGRES_URL` in `.env.local` is stale (`28P01`) and was never
used; every database read and write went through Supabase MCP `execute_sql` against project
`quxkresmbyfgfzaemadj` (`veritas`). No model, translation, embedding or verifier-model call was
made; the verifier was run only through its stored-payload `cache-recheck` path. No verifier
source was changed to make a row pass. No `supabase db push`. Prose was changed only where the
corpus proves the stored sentence wrong, and every pre-edit value is preserved below.

Baseline at the start of the run: `npx tsc --noEmit` clean, `npx vitest run` **246 files /
3,666 tests** green.

---

## 0. Step 0 — what was just shipped is live

Production deployment `dpl_EnrkpzXf3pYvGkTAHCYAV9Y8DHpT`
(`veritas-4eeakce49-imaginetech.vercel.app`) for commit `8395a25` is **READY** (Vercel MCP,
project `prj_nvaB6AVdsfIldb6STRvFdK2RWNrZ`). Verified against `https://www.veritasapp.au`:

| Check | Result |
| --- | --- |
| `sitemap.xml` `<loc>` | **25,124**, all unique |
| no advertised URL 404s | the ten work pages below all returned 200; the wider 50-URL sample is in section F |
| City of God | `Translator: Rev. Marcus Dods, M.A.` |
| Enchiridion | `Translator: Albert C. Outler` |
| Calvin, Commentary on Romans | `Translator: Rev. John Owen` |
| Calvin, Institutes | `Translator: John Allen` |
| Luther, Table Talk | `Translator: William Hazlitt` |
| Aquinas, Summa Contra Gentiles | `Translator: Joseph Rickaby, S.J.` |
| Newman, Apologia pro Vita Sua | `Language: Original English` |
| Bunyan, The Pilgrim's Progress | `Language: Original English` |
| Bunyan, Grace Abounding | `Language: Original English` |
| Edwards, Sinners in the Hands of an Angry God | `Language: Original English` |

All ten work pages returned HTTP 200. The three pruned works now list only their modern units:
Pilgrim's Progress 16 section links (no legacy residue), Institutes 100, Table Talk 40. The only
repeated links on those pages are the author breadcrumb and the intro section link appearing
twice in the page chrome, not duplicate unit lists.

No regression found. Proceeded to phase A.

---

## A. The two flagged editorial prose rewrites — closed

Both rows were the last two of the 330 `contradicted` rows that needed prose text rather than a
verifier change. The corpus was read first; then the smallest sentence that removes the false
claim was written; then the verifier's own `cache-recheck` path decided the grade. Nothing in
`lib/verification/**` changed.

### A.1 John 12:23 — `30aba848-8dad-469b-a774-782a41eed6f4`

**Corpus fact.** `greek_occurrences` John 12:23 token 11 is `δοξασθῇ`, lemma `δοξάζω`
(G1392), morphological code `V-APS-3S` — aorist passive **subjunctive**, third singular. The
verse prints `ἵνα δοξασθῇ ὁ υἱὸς τοῦ ἀνθρώπου`. The string `δοξασθῆναι` is not a form or lemma
of the verse (it is the aorist passive infinitive, a different form).

Pre-edit prose (verbatim):

- `insights[2]`: "The passive infinitive 'to be glorified' (δοξασθῆναι) implies divine agency:
  the Father glorifies the Son through the Son's obedient completion of his mission, highlighting
  the reciprocal glorification central to Johannine theology."
- `word_studies[3].word`: `δοξασθῆναι`
- `word_studies[3].transliteration`: `doxasthēnai`
- `word_studies[3].contextualMeaning`: "Aorist passive infinitive expressing purpose: the hour
  has come in order that the Son of Man might be glorified—i.e., that he might receive glory and
  reveal divine glory through his redemptive work."

Post-edit prose (the only fields written):

- `insights[2]`: "The aorist passive subjunctive 'to be glorified' (δοξασθῇ) implies divine
  agency: the Father glorifies the Son through the Son's obedient completion of his mission,
  highlighting the reciprocal glorification central to Johannine theology."
- `word_studies[3].word`: `δοξασθῇ`
- `word_studies[3].transliteration`: `doxasthē`
- `word_studies[3].contextualMeaning`: "Aorist passive subjunctive expressing purpose: the hour
  has come in order that the Son of Man might be glorified—i.e., that he might receive glory and
  reveal divine glory through his redemptive work."

The sentence's substance is unchanged; only the tense/mood label and the cited form moved to what
the verse prints.

### A.2 Matthew 26:74 — `933c5265-7d29-47f4-8cfe-2a2936134270`

**Corpus fact.** `greek_occurrences` Matthew 26:74 token 3 is `καταθεματίζειν`, lemma
`καταναθεματίζω` (G2653), morphological code `V-PAN` — present active infinitive. `κατά` is not a
token of the verse; neither `καταθεματίζω` nor `κατά` is a form or lemma the corpus files for it.
The lemma the corpus files the printed form under is `καταναθεματίζω`.

Pre-edit prose (verbatim):

- `insights[0]`: "The verb καταθεματίζω (katathematizō) is a hapax legomenon in the New
  Testament, appearing only here; its intensive prefix κατά strengthens the cursing, indicating
  Peter did not merely deny Jesus but invoked curses upon himself—a solemn self-imprecation that
  underscores the depth of his fear and the gravity of his denial."
- `insights[1]`: "The combination of καταθεματίζω and ὀμνύω (to swear an oath) reflects a formal,
  escalating pattern of denial: Peter moves from simple denial to oath-taking to self-cursing, a
  progression that highlights the fulfillment of Jesus' prophecy and the frailty of human resolve
  under pressure."
- `word_studies[2].word`: `καταθεματίζω`
- `word_studies[2].transliteration`: `katathematizō`

Post-edit prose (the only fields written):

- `insights[0]`: "The verb καταναθεματίζω (katanathematizō), printed here in the present
  infinitive καταθεματίζειν, is a hapax legomenon in the New Testament, appearing only here; its
  intensive force strengthens the cursing, indicating Peter did not merely deny Jesus but invoked
  curses upon himself—a solemn self-imprecation that underscores the depth of his fear and the
  gravity of his denial."
- `insights[1]`: "The combination of καταθεματίζειν and ὀμνύω (to swear an oath) reflects a
  formal, escalating pattern of denial: Peter moves from simple denial to oath-taking to
  self-cursing, a progression that highlights the fulfillment of Jesus' prophecy and the frailty
  of human resolve under pressure."
- `word_studies[2].word`: `καταθεματίζειν`
- `word_studies[2].transliteration`: `katathematizein`

The `κατά` prefix claim was dropped rather than rephrased: `κατά` is not a token of the verse,
and keeping a prefix etymology would have re-asserted a claim the corpus cannot support. The
intensive force of the lemma is retained without naming the non-token.

### A.3 Grade decided by the verifier, not by hand

`scripts/aiv-12-regrade.ts --ids-file` (stored payload, `cache-recheck`, zero model requests):

```
* John 12:23               contradicted        -> partially_verified
* Matthew 26:74            contradicted        -> partially_verified
failed to compute: 0
would move to contradicted: 0
model requests attempted: 0
```

The written reports are `origin: 'cache-recheck'`, `verifierVersion: aiv-22`. Every remaining
annotation on both rows is `historical: true` and weak — the record of what earlier verifier
versions flagged — so neither row holds a live contradiction. Both stop at
`partially_verified` because the stored payloads still carry unverifiable senses/insights, which
is the same reason the other partially verified rows do.

Distribution after the pass (read-only SQL, `metadata.verification.ledger.grade`):

| Grade | Rows |
| --- | ---: |
| `verified` | 13,528 |
| `partially_verified` | 17,317 |
| `contradicted` | **328** (was 330) |
| `unverified` | 65 |
| no report | 116 |
| **total** | **31,354** |

Coverage is unchanged at **31,238 / 31,354 = 99.63%**: both rows already carried a report, so the
grade moved, not the coverage.

### A.4 Prose digest — moved, explained

Measured with `scripts/lib/cached-prose-digest.ts` over all 31,354 rows:

| Moment | Prose digest | Metadata digest |
| --- | --- | --- |
| before the pass | `13206ce8bec177757b050948ea418443a5a0637fa9d6c29f64f3d6285fc7c3ae` | `85a688451f39f90bb1cbc2c09a97992f1b84ffe6fb74b7eb91a0f2eab019446b` |
| after the two prose edits | `e1da8f9e30ade12a49e7c8102a11cc7b5b5cd1d1cd9c7f9a4ea8066e7f6c5f97` | `85a688451f39f90bb1cbc2c09a97992f1b84ffe6fb74b7eb91a0f2eab019446b` |
| after the regrade writes | `e1da8f9e30ade12a49e7c8102a11cc7b5b5cd1d1cd9c7f9a4ea8066e7f6c5f97` | `a1798bca0021cbf89a21070c842e0a65c7527f67a207d180e1eb107b03dd102f` |

Exactly two rows moved prose, both by evidenced correction:

1. `30aba848-8dad-469b-a774-782a41eed6f4` (John 12:23) — `δοξασθῆναι` → `δοξασθῇ` and
   "passive infinitive" → "aorist passive subjunctive". Token 11 is `V-APS-3S`; the infinitive
   form does not occur in the verse.
2. `933c5265-7d29-47f4-8cfe-2a2936134270` (Matthew 26:74) — `καταθεματίζω` → the lemma
   `καταναθεματίζω` and the printed form `καταθεματίζειν`; dropped the `κατά` prefix claim, which
   is not a token of the verse.

The regrade moved metadata only on those two ids (`metadata moved outside the written set: 0`,
`prose moved on a written row: 0`, `needsRegeneration cleared: 0`), which is why the metadata
digest moved while the prose digest stayed at its post-edit value.

### A.5 Verification

- `npx tsc --noEmit` clean.
- `npx vitest run`: **246 files / 3,666 tests** passed.
- Regrade record: `docs/audits/2026-11-23-prose-corrections-regrade.json`.
- `AGENTS.md` updated: grade table, floor description, digest, and the "awaiting approval"
  paragraph now records the closure.

---

## B. The 65 phantom Song of Songs rows — verified and deleted

### B.1 What the table held

`cached_translations` carried **182** rows whose `reference` begins `Song Of Songs`. Only
**117** are the English Song of Songs (its canonical verse count). The other **65** were Greek
text under Song coordinates:

| Coordinates | Rows | Song of Songs canonical verses in that chapter |
| --- | ---: | ---: |
| 1:18–1:31 | 14 | 17 |
| 3:12–3:23 | 12 | 11 |
| 4:17–4:21 | 5 | 16 |
| 6:14–6:20 | 7 | 13 |
| 7:14–7:40 | 27 | 13 |
| **total** | **65** | |

`lib/bible/chapter-verse-counts.ts` prints Song of Songs as
`[17, 17, 11, 16, 16, 13, 13, 14]`, so every one of those coordinates is beyond the book's own
verse count. All 65 carried `metadata.unservable = true` from the 2026-11-16 quarantine
(`scripts/repair-song-of-songs.ts`), whose reason string names the out-of-range coordinate.

### B.2 Proof the text is 1 Corinthians, not Song of Songs

Every stored `original_text` token in the 65 rows is Greek (0 Hebrew characters). Comparing the
token multiset accent-insensitively (NFD, combining marks removed) against `greek_occurrences`
for `1 Corinthians` at the same `chapter:verse`:

| Measure | Value |
| --- | ---: |
| rows compared | 65 |
| stored tokens | 787 |
| tokens matching 1 Corinthians exactly | **746** |
| non-matching tokens | 41 |

The 41 non-matching tokens are Greek spelling/elision variants of the same words (`αλλ’`,
`εφ’`, `εστιν` vs `ἐστίν`, `Θελω` vs `θέλω`, …); no token is Hebrew or from another book. The
sample 1 Cor 1:18 is decisive: the stored text is the same 16 tokens as the oracle's
`Ὁ λόγος γὰρ ὁ τοῦ σταυροῦ … δύναμις θεοῦ ἐστιν`, reordered and differently accented.

The 117 surviving Song rows are the inverse: **117 / 117** carry Hebrew `original_text`, none
carries Greek, and no verse number exceeds 17.

### B.3 Proof nothing replaces them and nothing depends on them

- Each of the 65 coordinates has a served `1 Corinthians <chapter>:<verse>` row:
  **65 / 65 replaced, 0 missing**.
- The 65 carried no verification value: **64 "no report" + 1 `unverified`**.
- Foreign keys into `cached_translations`: `translation_quality_reports` (cascade) and
  `commentary_runs`. Rows referencing any of the 65: **0 and 0**.
- `lib/services/aiv-cache.ts` and `app/api/translation/ai/route.ts` already treat
  `metadata.unservable === true` as a cache miss and refuse regeneration of the reference, so no
  reader or API ever served these rows.
- The reader addresses books by canonical chapter/verse; a Song URL beyond chapter length was
  already out of range. No sitemap entry names these coordinates.

Character accounting of the deleted rows (they are duplicate 1 Corinthians prose, not Song
prose): **3,999** non-whitespace `original_text` characters and **5,499** non-whitespace
`translation` characters. The same verses remain under their correct 1 Corinthians references.

### B.4 Deletion, by id, in three batches

Deleted with `delete … where id = any(array[…]) and reference ilike 'Song Of Songs%'
and metadata->>'unservable' = 'true'`, so the guard is repeated on every batch:

| Batch | Ids offered | Rows deleted |
| --- | ---: | ---: |
| 1 | 22 | **22** |
| 2 | 22 | **22** |
| 3 | 21 | **21** |
| **total** | **65** | **65** |

The ids, references, reasons, grades and pre-deletion text are preserved in
`docs/audits/2026-11-23-song-phantoms.json`, so the deletion is reversible from the record.

### B.5 After

| Measure | Before | After |
| --- | ---: | ---: |
| `cached_translations` rows | 31,354 | **31,289** |
| Song of Songs rows | 182 | **117** |
| Song rows with `unservable = true` | 65 | **0** |
| `unverified` | 65 | **64** |
| no report | 116 | **52** |
| `1 Corinthians 1:18` still present | 1 | **1** |

Grades after: `verified` 13,528, `partially_verified` 17,317, `contradicted` 328,
`unverified` 64, no report 52 (total 31,289). Coverage rises to
**31,237 / 31,289 = 99.83%** because 64 no-report rows were removed along with one reported
`unverified` row.

Digest after the deletion: **31,289 rows**, prose
`eadc3e4d3dbc92201d2b9743689792208d3456463dc07b04acb8806b73a1db17`, metadata
`e384233760bbe7a19543d47709cd9c4aef258741b48df6a2d687937efd6db349`. The prose digest moved
from the post-phase-A `e1da8f9e…` because the row set changed; no surviving row's prose was
edited in this phase.

---

## C. Test accounts and voice captures — verified, then removed in the app's order

### C.1 State before (read-only)

| Object | Value |
| --- | --- |
| `audit+signup1795316304@veritasapp.au` | id `88cc4ab4-b637-4b31-9459-1531d22e016f`, confirmed 2026-11-22 03:12:24Z, last sign-in 04:02:32Z |
| `audit+voice20261122192834@veritasapp.au` | id `7379cd4c-212a-4908-8ecb-2333882cddfd`, confirmed 2026-11-22 08:28:34Z, last sign-in 08:30:05Z |
| `voice_captures` for those users | **2** rows, both `audio_status = 'present'` |
| storage objects under both user prefixes | **2**, in bucket `voice-captures` |
| `user_profiles` rows | **2** |
| every other public table with a `user_id`/owner column | **0** rows (24 tables checked, including `personal_lexicon_*`, `sermon_runs`, `study_*`, `community_*`, `word_study_entries`) |

The two captures:

| id | object path | mime | row `audio_bytes` | object `metadata.size` |
| --- | --- | --- | ---: | ---: |
| `f9919909-aa33-4bab-9699-165ac5051d48` | `7379cd4c…/f9919909…/source.webm` | `audio/webm` | 128,751 | 128,751 |
| `f62ac2c7-dcf7-46e6-968c-4b7f04fa5677` | `7379cd4c…/f62ac2c7…/source.wav` | `audio/wav` | 24,044 | 24,044 |

Both object sizes equal the row's stored `audio_bytes`, so the bytes on disk are the bytes the
rows describe. No other object in any bucket names either user.

### C.2 The order, and why it matters

`app/api/capture/[id]/route.ts` deletes the **storage object first**, and only deletes the row
once Storage confirms; `voice_captures.user_id` and `user_profiles.user_id` both cascade from
`auth.users`. Deleting the user first would therefore remove the rows and leave the objects
orphaned in the private bucket. The cleanup repeated the app's order for each capture:

1. `storage.from('voice-captures').remove([path])` — returned the object metadata for both
   (sizes 128,751 and 24,044), so the bytes were really removed.
2. `delete from public.voice_captures where id = …` — one row each.
3. Only then `auth.admin.deleteUser(id)` for the voice account and the signup account.

The capture rows' content and the browser evidence are already preserved in
`docs/audits/2026-11-22-voice-capture-browser.md`; this pass deleted only the two test rows.

### C.3 After

| Object | Before | After |
| --- | ---: | ---: |
| auth users matching the two emails | 2 | **0** |
| `auth.identities` for them | 2 | **0** |
| `auth.sessions` for them | — | **0** |
| `voice_captures` rows | 2 | **0** |
| storage objects under both prefixes | 2 | **0** |
| `user_profiles` rows | 2 | **0** |

No orphaned bytes and no half-deleted user. No application code changed.

