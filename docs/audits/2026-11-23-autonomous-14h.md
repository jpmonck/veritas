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


---

## D. Calvin's Romans — the two printed parts, sliced as books 1 and 2

### D.1 What the source prints

`https://www.ccel.org/ccel/c/calvin/calcom38/cache/calcom38.txt` is one volume of
1,876,171 bytes. After the CCEL bibliographic header is stripped, it prints:

| Region | Printed anchor | Lines in the raw download |
| --- | --- | --- |
| Commentary title page | `COMMENTARIES ON THE / EPISTLE OF PAUL THE APOSTLE / TO / THE ROMANS`, `BY JOHN CALVIN` | 16–23 |
| Commentary front matter | `TRANSLATOR'S PREFACE`, then `EPISTLE TO THE ROMANS.` and `THE ARGUMENT` | 41–779 |
| Commentary body | `COMMENTARIES ON THE / EPISTLE OF ST. PAUL TO THE ROMANS.`, then `CHAPTER 1`–`CHAPTER 16` | 1072–23269 |
| Second part title | `A TRANSLATION OF / CALVIN'S VERSION OF / THE EPISTLE TO THE ROMANS.` | 23989–23993 |
| Second part body | `CHAPTER 1`–`CHAPTER 16`, ending `END OF THE NEW TRANSLATION` | 23996–25456 |
| Appendix | `Indexes`, `Index of Scripture References`, … | 25460 onward |

The 34 chapter-level headings the handover noted are **32** `CHAPTER 1`–`CHAPTER 16`
headings (one sequence per part) plus the two part titles. The fifteenth commentary
heading is printed `CHAPTER 15 [436]`; the bracket is the source's own footnote
reference and is stored with the heading rather than stripped.

### D.2 The split the source itself supports

The three-line `A TRANSLATION OF CALVIN'S VERSION OF THE EPISTLE TO THE ROMANS.`
is a printed heading, not an inference, so the work is stored as two books:

| `book_number` | Part | Rows |
| ---: | --- | ---: |
| 1 | The commentary: opening (title page, translator's preface, `THE ARGUMENT`, half-title) + chapters 1–16 | 17 |
| 2 | Calvin's version: opening (the printed title) + chapters 1–16 | 17 |
| | **total** | **34** |

Chapter numbers keep the printed numerals 1–16 in each book, so the unique key
`(book_number, chapter_number, section_number)` remains unique without renumbering
anything. The reader's existing book grouping now prints `Book 1` and `Book 2`, and
`sectionLabel` names the two openings `Preface and Argument` and `Calvin's Version`
for this work only; chapter pages are unchanged.

The second opening stores the title exactly once: its heading is the printed
`A TRANSLATION OF CALVIN'S VERSION OF` and its body is the printed
`THE EPISTLE TO THE ROMANS.`, so the pair reads as the source's three-line title.

### D.3 Tiling and character reconciliation

The extractor is `calvin-romans` in `scripts/lib/ccel/sections.ts`. It refuses the
download unless it finds the title page, `BY JOHN CALVIN`, exactly 32 chapter
headings in two consecutive 1–16 sequences, the commentary half-title before
chapter 1, the three-line version title between the sequences, exactly one `Indexes`
marker, and contiguous line claims from line 0 to that marker. The local probe
(`/tmp/calvin-probe.ts`, throwaway) measured:

| Measurement | Value |
| --- | ---: |
| normalized volume, non-whitespace characters | 1,526,470 |
| before `Indexes`, excluding CCEL rule lines | **1,161,329** |
| CCEL rule characters before `Indexes` | 20,460 |
| `Indexes` appendix, non-whitespace | 344,681 |
| **sum** | **1,526,470** |

The 34 rows store **1,161,329** non-whitespace characters — exactly the source
before the appendix — and the per-character census (not only the length) is equal
to the source region. The only characters not stored are the 20,460 rule-line
characters that `cleanBody` removes from every extractor and the 344,681-character
appendix. No prose character is dropped.

### D.4 Import and prune

1. `npx tsx scripts/import-ccel-texts.ts --batch --only-work "Commentary on Romans" --dry-run --no-resume`
   → `dry-run: would upsert 34 rows`.
2. Import without pruning → `upserted 34 row(s)`. The work then held 127 rows:
   the 93 old flat chunks plus the 34 new sections.
3. Read-only SQL before pruning:

| Check (new `book:` rows only) | Result |
| --- | ---: |
| rows | 34 |
| distinct `(book, chapter, section)` | 34 |
| null `import_key` | 0 |
| openings | 1 in book 1, 1 in book 2 |
| chapter rows | 32 |
| non-whitespace characters | **1,161,329** |
| `book_number` range | 1–2 |
| rows still carrying `chunk:` locators | 0 |

4. `--prune-stale` in a separate run → `pruned 93 stale/legacy row(s)`.
5. Read-only SQL after pruning: 34 rows, 34 distinct keys, 0 null keys, 0 `chunk:`
   locators, 0 `prose_length = 0`, 0 empty excerpts, non-whitespace **1,161,329**.

The 93 old rows stored the whole volume, appendix included (their non-whitespace
sum was 1,526,470, equal to the normalized source); the replacement stores the
work and not its apparatus. They were deleted only after the replacement proved
complete, unique and character-accounted.

### D.5 Reader and sitemap verification (local dev, port 3912)

| URL | Status | Rendered |
| --- | ---: | --- |
| `/scholar/historical-texts/john-calvin/commentary-on-romans` | 200 | `Sections: 34`, `Book 1` with 16 commentary chapters, `Book 2` with 16 version chapters; openings linked as `Preface and Argument` and `Calvin's Version` |
| `/…/commentary-on-romans/1/0` | 200 | `<h1>COMMENTARIES ON THE EPISTLE OF PAUL THE APOSTLE TO THE ROMANS</h1>`, then `BY JOHN CALVIN`, `TRANSLATOR'S PREFACE`, `THE ARGUMENT` |
| `/…/commentary-on-romans/1/1` | 200 | `<h1>CHAPTER 1</h1>`, `Romans 1:1-7`, the commentary |
| `/…/commentary-on-romans/1/15` | 200 | `<h1>CHAPTER 15 [436]</h1>`, `Romans 15:1-3` |
| `/…/commentary-on-romans/1/16` | 200 | chapter 16; Next crosses to book 2 |
| `/…/commentary-on-romans/2/0` | 200 | `<h1>A TRANSLATION OF CALVIN'S VERSION OF</h1>`, body `THE EPISTLE TO THE ROMANS.` |
| `/…/commentary-on-romans/2/1` | 200 | `<h1>CHAPTER 1</h1>`, the version's verses; Previous is `Calvin's Version` |
| `/…/commentary-on-romans/2/16` | 200 | chapter 16 ending `END OF THE NEW TRANSLATION` |

Every one of the 34 section URLs in the local sitemap returned 200 (0 non-200).
The local `sitemap.xml` now carries 25,158 `<loc>` entries, all unique: production
at `8395a25` had 25,124 and advertised only the Calvin work URL (flat chapters
were chapter 0 and are not section URLs), so the +34 are exactly the new section
URLs. The 59 old flat chunk URLs (`/3/0` … `/93/0`) were never in the sitemap and
are no longer rows; the surviving flat URLs `/1/0` and `/2/0` keep their meaning
(opening 1 and opening 2).

### D.6 Verification

- `npx tsc --noEmit` clean.
- `npx vitest run`: **246 files / 3,672 tests** passed (baseline 3,666; six new
  Calvin extractor tests, including the failed-closed anchors and a per-character
  census against the fixture's source region).
- No migration, no schema change, no verifier change, no model call.

## E. Coverage: the 52 no-report rows — 25 quarantined, 27 left

After phase B removed the 65 Song phantom rows, `cached_translations` held
**31,289** rows and **52** with no `metadata.verification`. The four classes,
measured with read-only SQL:

| Class | Rows | `generation_mode` | Created |
| --- | ---: | --- | --- |
| `box:*` / `text:*` (non-scripture) | 24 + 3 | `machine-text` | 2026-11-15/16 |
| Out-of-canon scripture coordinates | 24 | `auto` | 2025-11-12/16 |
| Nehemiah 7:68 versification | 1 | `auto` | 2025-11-14 |
| **total** | **52** | | |

### E.1 Oracle bounds prove the 24 coordinates do not exist

`greek_occurrences` is the oracle. Its last verse in each chapter:

| Book / chapter | Oracle last verse | Rows filed beyond it |
| --- | ---: | --- |
| Ephesians 3 | 21 | 3:22, 3:23 (2) |
| Jude 1 | 25 | 1:26–1:31 (6) |
| Mark 11 | 33 | 11:34 (1) |
| Mark 15 | 47 | 15:48–15:58 (11) |
| Mark 16 | 20 | 16:21–16:24 (4) |

Each row's Greek is a scrambled, incomplete subset of **1 Corinthians** at the
same chapter:verse, and every one of those 24 counterparts already exists with
a report: 15 `verified`, 9 `partially_verified`, 0 missing. Examples:

| Stored reference | Stored Greek (first tokens) | Counterpart | Counterpart grade |
| --- | --- | --- | --- |
| Ephesians 3:22 | `Κηφᾶς μέλλοντα κόσμος ⸀ὑμῶν Παῦλος θάνατος …` | 1 Corinthians 3:22 | `verified` |
| Jude 1:26 | `ὅτι Βλέπετε κατὰ ὑμῶν δυνατοί …` | 1 Corinthians 1:26 | `partially_verified` |
| Mark 15:48 | `οἱ οἷος χοϊκοί καὶ ἐπουράνιοι` | 1 Corinthians 15:48 | `verified` |
| Mark 16:21 | `χειρὶ τῇ ἀσπασμὸς ἐμῇ Παύλου` | 1 Corinthians 16:21 | `verified` |

They are **not repointable**: the stored token order is not the verse's order
and tokens are missing, so changing the reference would replace one bad row
with a duplicate bad row. The correct rows are already present and graded.

### E.2 Nehemiah 7:68 is the verse English prints at 7:69

The stored Hebrew is the WLC verse `גְּמַלִּים אַרְבַּע מֵאוֹת …` ("435 camels;
6,720 donkeys"), and `Nehemiah 7:69` already carries that same verse with
`partially_verified`. English Nehemiah 7:68 (horses and mules) has no Hebrew
verse; `lib/bible/hebrew-versification.ts` returns it as `unresolved` and leaves
display 68 absent. Repointing the row would duplicate 7:69, so it stays at its
coordinate but must not be served.

### E.3 What was wrong: the 24 rows were servable

Unlike the 65 Song rows, these 24 did **not** carry `metadata.unservable`. The
cached path in `app/api/translation/ai/route.ts` returns before
`fetchOriginalText` runs its `englishVerseRangeViolation` guard, so a request
for Ephesians 3:22 would have served the scrambled 1 Corinthians text. The
route already treats `metadata.unservable === true` as a cache miss and then
answers 404 at the range guard. The fix is the existing quarantine mechanism,
not a code change and not a deletion:

- 25 rows flagged `metadata.unservable = true` with `unservableReason` naming
  the English verse bound and `unservableEvidence` naming the replaced
  reference (or, for Nehemiah, the served 7:69 coordinate).
- The pre-quarantine metadata and the stored text are preserved in
  `docs/audits/2026-11-23-no-report-census.json`; removing the three keys
  reverts the change. No row was deleted and no prose was edited.

| Measure | Before | After |
| --- | ---: | ---: |
| `cached_translations` rows | 31,289 | **31,289** |
| no report | 52 | **52** |
| `unservable = true` | 10 | **35** |
| no-report rows that are quarantined scripture | 0 | **25** |
| FK references from `translation_quality_reports` | 0 | **0** |

### E.4 Coverage after the audit

Raw table coverage is unchanged at **31,237 / 31,289 = 99.83%** because no row
was regraded. Among scripture rows a reader can actually be served, coverage is
**31,237 / 31,237 = 100%**: the 25 remaining no-report scripture rows are
quarantined, and the other 27 are the non-scripture `box:`/`text:` inputs to
which a verse report does not apply. Prose digest is unchanged
(`eadc3e4d…`, 31,289 rows) because no text was written.

`app/api/translation/ai/route.ts` carried a stale comment saying the 65 Song
rows were "kept, not deleted"; it now records the 2026-11-23 deletion and this
quarantine, and points at the database as the census. That comment is the only
code change.

- `npx tsc --noEmit` clean.
- `npx vitest run tests/api/translation-ai-route.test.ts tests/services/aiv-cache.test.ts`:
  **81 / 81** passed.

## F. Library-wide integrity sweep

Read-only census of `historical_texts` first; one display-only fix was then
made and tested. Nothing in the database was written.

### F.1 Census

| Measure | Value |
| --- | ---: |
| Rows | **6,544** |
| Distinct works | **39** |
| `prose_length = 0` (stored appendix) | **18** |
| `prose_length` 1–200 | **0** |
| `prose_length` positive (all) | **4** (1,389 / 3,303 / 3,980 / 6,266) |
| `prose_length` null | **6,522** |
| Empty `full_text` / empty `excerpt` | **0 / 0** |
| Null `content_sha256` / null `import_key` | **0 / 0** |

The 18 zero rows are 16 Summa Contra Gentiles and 2 Calvin Institutes chunks
(`chunk:` locators, books 89–104). They are the importer's link/footnote
appendix, and the reader's `prose_length is null or prose_length > 0` predicate
already excludes them from the work index and the sitemap. They render nowhere;
they are kept as stored evidence, not deleted. There is no positive
`prose_length` below 1,389, so no small truncation hides a reading unit.

### F.2 Duplicates and URL collisions

| Check | Groups / rows |
| --- | ---: |
| Exact duplicate `full_text` (`md5`) | **0 groups** |
| Whitespace-normalised duplicate `full_text` | **0 groups** |
| Duplicate groups spanning different works | **0** |
| Colliding `(author, work_title, book, chapter, section)` | **0** |

### F.3 Sitemap sample

`https://www.veritasapp.au/sitemap.xml` serves **25,158** `<loc>` entries and
**25,158** are unique (0 duplicates). The historical library occupies 58
bases: 39 works plus 19 author pages.

Sampled deterministically: the first, middle and last URL of every work base,
plus ten evenly spaced Calvin's Romans URLs (the newest work, whose 34 section
URLs were all checked in phase D):

| Measure | Value |
| --- | ---: |
| URLs requested | **132** |
| HTTP 200 | **132** |
| Non-200 or network error | **0** |

The sample is saved at `/tmp/sitemap-sample.json`; it covered every work,
largest share to Calvin's Romans.

### F.4 Raw machine text in headings — 30 cards fixed

No readable row has a `file:///` or `Indexes` **first paragraph**; the 13
Summa Contra Gentiles rows that carry `file:///` are all `prose_length = 0` and
therefore hidden. Two readable rows cite a URL inside their prose (On the
Incarnation part 8, Table Talk part 40) and are not apparatus; they were left
alone.

A real defect remained in plain sight. Thirty readable section-0 rows have an
apparatus paragraph as their first paragraph, and the work index printed it as
the card text:

| Work | Rows | Example first paragraph |
| --- | ---: | --- |
| Summa Contra Gentiles | 29 | `[334] Abu Walid Mohammed Ibn Roschd (Averroes) …` |
| On the Incarnation | 1 | `[45] Isaiah liii. 6-8` |

The reader's `storedTitle` and the excerpt paragraph showed that raw footnote.
`lib/library/prose.ts` now exports:

- `titleFromExcerpt` — returns null when the first paragraph begins with a
  footnote marker (`[334]`), a `file:///` link or numbered link list, a rule
  line, or an index/references heading;
- `readableExcerpt` — suppresses the whole excerpt when its first paragraph is
  apparatus, rather than showing half a footnote.

`app/scholar/historical-texts/data.ts` uses both for `SectionSummary.title` and
`SectionSummary.excerpt`, and for the `heading` in `chapterSections`. The
stored `full_text` and `excerpt` are untouched, so this is reversible at the
display layer. Numbered prose headings such as `3. Those propositions …` still
render.

Verified on the local dev server (port 3912):

| Page | Before | After |
| --- | --- | --- |
| Summa Contra Gentiles work index, Part 27 | card showed `[334] Abu Walid …` | `Part 27` with no footnote paragraph |
| Summa Contra Gentiles, Part 3 | prose excerpt | unchanged; still shows `3. Those propositions …` |
| Summa Contra Gentiles, Part 51 | prose excerpt | unchanged; still shows `7. Concerning the origin of things …` |
| On the Incarnation, Part 6 | card showed `[45] Isaiah liii. 6-8` | `Part 6` with no footnote paragraph |
| On the Incarnation, Part 1 | prose excerpt | unchanged; still shows `On the Incarnation` |

### F.5 Not fixed, recorded

The flat Summa Contra Gentiles volume interleaves Thomas's text with the
translator's notes in 20,000-character chunks. Twenty-nine of its 88 readable
chunks begin inside a note; after F.4 the index no longer advertises those
notes, but the reading page still prints them as part of the chunk body. The
honest fix is a sectioned re-import that separates the notes from the work,
not a display truncation that would drop source text. Same class, measured:
88 readable SCG chunks, 29 note-leading.

- `npx tsc --noEmit` clean.
- `npx vitest run`: **246 files / 3,681 tests** passed (3,672 before phase F;
  +9 prose-helper tests).
- No database write, no migration, no model call.

---

## G. The eleven genuine model errors — ten repaired, one left on a corpus filing

### G.1 Scope

`docs/audits/2026-11-22-contradiction-floor.md` classified eleven of the 328
remaining `contradicted` rows as a genuine wrong word, number or tense rather
than a legitimate reading the verifier should not credit. Each was re-read
against the occurrence tables before any prose was touched. Ten could be
corrected to a form the verse actually prints; the eleventh (Acts 21:6) cannot
be corrected without changing a correct Greek lemma to a wrong one.

The pre-edit payload of all eleven rows — every `word_studies` and `insights`
entry, plus the stored text and metadata — is preserved verbatim in
`docs/audits/2026-11-23-genuine-error-repairs.json`. The regrade record for the
ten-row batch is
`docs/audits/2026-11-23-genuine-error-repairs-regrade.json`.

### G.2 The repairs

Each “after” form below is a `form` in `greek_occurrences` or
`hebrew_occurrences` at the same reference; each “after” lemma is the lemma the
occurrence row carries. No definition was invented: where the old definition
belonged to a different Strong's number, only the senses that belong to the
printed lemma were kept.

| Reference | Field(s) | Before | After | Oracle / grade |
| --- | --- | --- | --- | --- |
| 1 Kings 2:22 | `word_studies[3].word`, `.transliteration`, `.definition` | `מַמְלָכָה`, `mamlakah`, “kingdom, dominion, reign” | `הַ/מְּלוּכָ֔ה`, `me.lu.khah`, “royalty, kingship, reign” | form `הַ/מְּלוּכָ֔ה`, lemma `מְלוּכָה` H4410 — not H4467 `מַמְלָכָה`. **verified** |
| 2 Chronicles 20:10 | `word_studies[3].word` | `סָרַר` (H5637) | `סָ֥רוּ` | form `סָ֥רוּ`, lemma `סוּר` H5493. **verified** |
| 2 John 1:12 | `word_studies[4].word`, `.transliteration`, `.definition`, `.semanticDomains` | `μέλας`, `melas`, “black (as the color of ink)”, `["Materials","Writing","Color"]` | `μέλανος`, `melan`, “ink”, `["Materials","Writing"]` | form `μέλανος`, lemma `μέλαν` G3188 (ink, a noun) — not the adjective G3189 `μέλας`. **verified** |
| Acts 20:5 | `insights[2]`, `word_studies[1].word`, `.transliteration`, `.definition`, `.contextualMeaning`, `.semanticDomains` | `προσελθόντες` (G4334, to approach), “arrival”; insight says the arrival precedes the remaining | `προελθόντες` (G4281, to go before), “going ahead”; insight corrected | form `προελθόντες`, lemma `προέρχομαι` G4281. **verified** |
| Acts 21:6 | `word_studies[3].word`, `.transliteration` | `ἐνέβημεν`, `enebēmen` | `ἀνέβημεν`, `anebēmen` | form `ἀνέβημεν`, lemma `ἀναβαίνω` G305. **stays contradicted** (see G.3) |
| Acts 8:14 | `insights[0]`, `word_studies[2].word` | “The phrase ‘received the word of God’ (δέδεκται τὸν λόγον τοῦ θεοῦ)”; `δεκται` | “The phrase ‘Samaria received the word of God’ (ἡ Σαμαρεία δέδεκται τὸν λόγον τοῦ θεοῦ)”; `δέδεκται` | form `δέδεκται`, lemma `δέχομαι` G1209; the verse opens `ἡ Σαμαρεία …`. **partially_verified** |
| Deuteronomy 9:12 | `word_studies[2].word`, `.definition` | `סָרַר`, “to turn aside, depart, rebel, revolt” | `סָ֣רוּ`, “to turn aside, depart, avoid” | form `סָ֣רוּ`, lemma `סוּר` H5493 — not H5637. **verified** |
| Jeremiah 18:12 | `word_studies[0].word`, `.transliteration` | `יוֹאַשׁ`, `yo'ash` (H3101) | `נוֹאָ֑שׁ`, `no.ash` | form `נוֹאָ֑שׁ`, lemma `יָאַשׁ` H2976 — not the name H3101 `יוֹאָשׁ`. **partially_verified** |
| Psalms 73:12 | `word_studies[3].word`, `.transliteration`, `.definition`, `.contextualMeaning` | `הִשִּׂיגוּ`, `hiśśîgû`, “attained, acquired, increased, grown” | `הִשְׂגּוּ`, `sagah`, “they have grown, increased, become great” | form `הִשְׂגּוּ`, lemma `שָׂגָה` H7685 — not H5381 `נָשַׂג`. **partially_verified** |
| Psalms 103:18 | `word_studies[3].word` | `פקד` (H6485) | `פִ֝קֻּדָ֗י/ו` | form `פִ֝קֻּדָ֗י/ו`, lemma `פִּקּוּד` H6490 — not H6485 `פָּקַד`. **partially_verified** |
| Romans 13:12 | `word_studies[0].word`, `.transliteration`, `.definition`, `.contextualMeaning` | `ἀποβαλώμεθα`, `apoballōmetha`, “to throw off; figuratively, to lose” | `ἀποθώμεθα`, `apothōmetha`, “to put off, lay aside” | form `ἀποθώμεθα`, lemma `ἀποτίθημι` G659 — not `ἀποβάλλω`. **verified** |

The four `partially_verified` rows stop there for existing reasons that are not
contradictions: Acts 8:14 keeps a weak unresolved note about the word order of
the quotation (every quoted word occurs in the verse); Jeremiah 18:12 keeps a
weak transliteration note; Psalms 73:12 and Psalms 103:18 keep weak
lemma/transliteration notes about forms the index cannot adjudicate
(`שַׁלְוֵי`, the ketiv/qere of `פִקּוּד`). All sound annotations on those rows
are now `historical: true`.

### G.3 Why Acts 21:6 stays red

The verse prints `ἀπησπασάμεθα`, and the stored insight calls it “a vivid verb
(ἀποσπάω) … used for violent separation” — the correct lexeme. But
`greek_occurrences` links that token to `greek_words` **G782 `ἀσπάζομαι`**
(“to greet”), not to `ἀποσπάω`. The verifier is corpus-bound, so it reports
that no token of the verse carries `ἀποσπάω` and the row remains
`contradicted`.

Repointing the occurrence or rewriting the prose to `ἀσπάζομαι` would both be
wrong: the first would edit the oracle to make a row pass, and the second would
say the Ephesian elders “greeted themselves away” from Paul. The row is left
red with this measurement. `word_studies[3]`'s `ἐνέβημεν` was still corrected
to the printed `ἀνέβημεν` (G305), because that error is independent of the
filing; the report now records it as historical and supported, leaving only
the `ἀποσπάω` contradiction.

### G.4 Grades and distribution

Ten rows moved out of `contradicted`; Acts 21:6 stayed in it. All eleven were
regraded through `scripts/aiv-12-regrade.ts --ids-file` (stored payload,
`cache-recheck`); every run reported `model requests attempted: 0`.

```
contradicted -> verified                 6
contradicted -> partially_verified       4
contradicted -> contradicted             1   (Acts 21:6)
```

| Grade | Before G | After G |
| --- | ---: | ---: |
| `verified` | 13,528 | **13,534** |
| `partially_verified` | 17,317 | **17,321** |
| `contradicted` | 328 | **318** |
| `unverified` | 64 | **64** |
| no report | 52 | **52** |
| **total** | **31,289** | **31,289** |

Coverage is unchanged at **31,237 / 31,289 = 99.83%**: all eleven rows already
carried reports. The 318 rows now carry live sound annotations on 313 distinct
rows (123 `lexical-lemma`, 154 `quote-occurrence`, 40 `lexical-form`; a row can
hold more than one class). Five carry no live sound annotation because an
earlier verifier had already stripped the offending text; two carry weak
`lexical-transliteration` notes (3 annotations).

The floor has therefore fallen by exactly the ten evidenced corrections. No
genuine wrong-form model error remains: the 317 “legitimate reading” rows plus
Acts 21:6 account for all 318, and Acts 21:6 is a correct reading with a
corpus-filing defect.

### G.5 Prose digest

The table digest moved from `eadc3e4d3dbc92201d2b9743689792208d3456463dc07b04acb8806b73a1db17`
to `6211a10f53f93de3cc6fd231202b26d998a8e5b0ee33ace2b7416e80b4766888`
(31,289 rows both times). The move is exactly the eleven rows in G.2: each
changed a `word_studies` entry, and Acts 20:5 and Acts 8:14 also changed an
`insights` entry. No other row's prose moved. The regrade runs wrote
`metadata.verification` only — each run reported `prose moved on a written
row: 0` and `needsRegeneration cleared: 0`.

The per-row after-state can be re-read from the ids in
`docs/audits/2026-11-23-genuine-error-repairs.json`; applying the “before”
values from that file restores the prior digest.

### G.6 Verification

- `npx tsc --noEmit` clean.
- `npx vitest run`: **246 files / 3,681 tests** passed (unchanged from phase F;
  no code or schema changed).
- No model, embedding or translation call; no `lib/verification/**` change; no
  migration; no `supabase db push`.

### G.7 The five no-live-annotation rows — measured, not shipped

Five of the 318 contradicted rows carry no live sound annotation:
1 Corinthians 16:1, John 1:10, John 1:20, John 1:34 and John 1:35. Each has a
historical (non-live) sound annotation recording that an earlier verifier
stripped the offending Greek, and each insight still carries the artifact the
strip left behind — an empty citation such as `('')` or `()` in John 1:35,
John 1:34 and John 1:10, or a bare transliteration such as `(logeia)` and
`(ὁμολογέω)` in 1 Corinthians 16:1 and John 1:20.

The artifacts are real prose defects, so John 1:35 was cleaned as a test:
`insights[2]` changed from “uses a genitive absolute ('')” to “uses a genitive
absolute”. A dry regrade returned `contradicted -> contradicted`.

The cause is in the regrade path, not the sentence: `scripts/aiv-12-regrade.ts`
passes the stored `annotations` back to `verifyAivTranslation` as `prior`, and
the verifier deliberately keeps a prior sound annotation so a stripped row
cannot be silently re-badged as verified. Cleaning the remaining text
therefore cannot lift these five; lifting them would need a verifier-semantic
change (not permitted) or the editorial `stripped` record the verifier expects,
which these rows do not carry.

The John 1:35 edit was reverted verbatim, so the database and the
`6211a10f…` digest are unchanged. The five rows stay red with this measurement;
their empty citations are recorded here rather than half-cleaned in a pass that
cannot change their grade.
