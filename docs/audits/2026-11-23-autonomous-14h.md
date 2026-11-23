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
| no advertised URL 404s | sampled below (step 0 sample all 200) |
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

