# 2026-11-18 — The three bucket-4 prose defects, regenerated; Romans 1:27 adjudicated

Worklist: `docs/audits/2026-11-18-lexicon-bucket4.md` §2.3, the three rows
bucket 4 recorded with a replacement string rather than writing it, plus that
audit's note on Romans 1:27 ("the row still grades `contradicted` on a different
claim in the same annotation").

Base: `026c498`. Verifier: `aiv-17`. Project: `quxkresmbfyfgfzaemadj` (read and
written through Supabase MCP `execute_sql` / the app's own RPC — `POSTGRES_URL`
is stale, `28P01`, and was not used).

## Bottom line

| Row | Defect | Result | Grade now |
| --- | --- | --- | --- |
| Daniel 6:7 | "Hophal of רְמָה" (Hebrew H7411) for Ithpeel of Aramaic רְמָא (H7412) | **regenerated and kept** | `contradicted` → `partially_verified` |
| Matthew 24:25 | "perfect of προεῖπον" for the verse's `προείρηκα` (G4280) | regenerated, failed the named-slip check, **restored byte-for-byte** | `contradicted` (unchanged) |
| Numbers 34:4 | `עַצְמֹן` for the verse's `עַצְמֹנָה` / lemma `עַצְמוֹן` | regenerated, failed the named-slip check, **restored byte-for-byte** | `contradicted` (unchanged) |
| Romans 1:27 | not regenerated — adjudicated below | — | `contradicted` (unchanged) |

**Spend: $0.00654823** (three calls: $0.000744 + $0.004003 + $0.001801), cap
$0.02. One sample per row, no retry loop, no hand-edited prose.

**Live `contradicted`: 146** (31,354 rows; `partial` 4,475, `verified` 5,360,
`unverifiable` 27, no report 21,346). That is the number to quote. It sits one
below the 147 the two closed repair passes left: `contradicted-219`'s 193 minus
bucket 3's 33 upgrades (193 → 160) minus bucket 4's 13 regrades (160 → 147),
minus Daniel 6:7 today (147 → 146). Nothing else moved.

---

## 1. What was regenerated, and what came back

The vehicle is `scripts/regenerate-transcription-slips.ts`, extended with a
second target plan rather than a second script:

```
--plan=bucket4-prose   (default remains --plan=bucket3, the 46 live slips)
```

Each plan owns its state, journal, lock file, audit path, cap and baseline
digest, so neither replays the other's history. The regeneration path is
unchanged: `POST app/api/translation/ai` in-process with `x-hot-passage-warm: 1`
and `x-aiv-regenerate`, the row's stored `source_language` named explicitly, one
`Promise.race` watchdog per attempt cleared in `finally`, an explicit
`process.exit(0)`. The before-state (prose + metadata + usage_count) is recorded
before the first call, so a restore returns the audited bytes.

`--measure` verified the base before spending: **31,354 rows, digest
`5bedc44a…b197`** — the table the 46-row pass left — and all three named slips
present in the stored prose.

| Row | `wrong` token(s) required absent | `correct` prefix required present | Outcome |
| --- | --- | --- | --- |
| Matthew 24:25 | `προεῖπον` | `προειρηκ` (προείρηκα) | `προειπον` still in the sample — restored |
| Numbers 34:4 | `עַצְמֹן` | `עצמ` (עַצְמֹנָה / עַצְמוֹן) | `עצמן` still in the sample — restored |
| Daniel 6:7 | `Hophal`, `רְמָה` | `ithp` (Ithpeel) or `רמא` | both absent — kept |

The gate is `wrongAbsent`: the folded scan over `insights` and
`word_studies` together must no longer contain the audited slip. `--restore`
clears `checks_after` by design (the row is back to its pre-run bytes, so there
is nothing left to check), so the state records the outcome
(`status: restored`) and the restored bytes, but not the discarded sample.

### 1.1 Matthew 24:25 — the slip was reproduced

The sample still contained `προεῖπον` after regeneration, so the gate failed and
the row was restored. The annotated form is still the one the audit rejected:
the verse prints `προείρηκα` (G4280), and `προεῖπον` is not a form of it. The
restored bytes are the audit's before-state exactly (prose digest `cfc5a56a…`),
so the row is still `contradicted` for exactly the audited reason, and its
`insights[1]` still reads "The perfect tense of προεῖπον (from προερέω)"; its
`word_studies[1].word` is still `προεῖπον`.

### 1.2 Numbers 34:4 — the slip was reproduced

The sample still contained `עַצְמֹן` (folded `עצמן`), so the gate failed and the
row was restored. The restored bytes are byte-identical to the before-state
(prose digest `d33ce33f…`): `word_studies[8].word` is still `עַצְמֹן`,
`transliteration` `atsmon`, for a verse that reads `עַצְמֹנָה` (lemma
`עַצְמוֹן`). The restored transliteration field also still repeats each phrase
twice (`… ma.a.leh aq.rab.bim ma.a.leh aq.rab.bim …`) — a separate pre-existing
defect this pass did not touch and does not claim to have fixed.

### 1.3 Daniel 6:7 — fixed

The wrong stem and the wrong root are gone; the row's stored tokens are Aramaic
(`יִתְרְמֵא`, `AVui3ms` → H7412 רְמָא "to cast", English 6:7 = stored 6:8). The
fresh prose now names the right stem, root and language:

* `word_studies[4]`: `word: יִתְרְמֵא`, `language: aramaic`, `definition: "shall be
  cast (Ithpeel of רמא)"`, `significance: "The passive form emphasizes …"`.
* The insight that discusses the decree describes the den (`גֹב אַרְיָוָתָא`) and
  quotes the verse's own Aramaic; nothing says Hophal and nothing cites the
  Hebrew root רָמָה (H7411).

This is the correct analysis, not a lucky absence: `יִתְרְמֵא` **is** Ithpeel of
the Aramaic root רמא, and the verse is Aramaic (the row is stored
`source_language = hebrew`, so the oracle is queried in `aramaic` — the target
declares `oracleLanguage: 'aramaic'`, because `verseLanguage` reads Daniel
2:4b–7:28 as Aramaic and the oracle must agree with the verifier).

Stored report after the write: `status: partial`, `origin: generated`,
`verifierVersion: aiv-17`, `independent: 5`, `claimsEvaluated: 24`. The two
remaining notes are `weak` transliterations, not contradictions: `sārəkhê`
("does not match the indexed transliteration of סָרְכֵי (sarekh, sarke)") and
`yitremēʾ` ("… of יִתְרְמֵא (remah, yitrme)"). Fresh re-read through
`verifyAivTranslation` (`origin: cache-recheck`, 0 provider requests) confirms
`partially_verified`.

---

## 2. Romans 1:27 — not a fourth prose defect

The bucket-4 filing moved the `ἄρσην` claim to supported; both of its annotation
entries are now `historical` (and `weak`), so they no longer hold the row. What
keeps it `contradicted` is a pair of `lexical-form` findings marked `sound` —
the verifier accepts its own observation that the named form is absent:

| field | note (`class: lexical-form`, `check: sound`) | what it is |
| --- | --- | --- |
| `insights[0]` | "φυσική is not a form or lemma in Romans 1:27" | the verse prints **φυσικήν** (position 8, G5446, lemma φυσικός). `φυσική` is the adjective's feminine nominative — a citation form, not the written form and not the lemma. |
| `insights[1]` | "ἀκρασία is not a form or lemma in Romans 1:27" | **ἀκρασία** (G192, "want of self-restraint", 2 carriers elsewhere) is not in this verse at all; the sentence names it as a Greco-Roman philosophical concept ("critiques of excess and loss of self-control (ἀκρασία)"). |

Both are measured, not inferred:

* `select * from lexicon_forms_for('greek', array['φυσική','φυσικήν','φυσικός','ἀκρασία'])`
  returns exactly one row — `φυσικήν → G5446 φυσικός`. The other three written
  forms resolve to nothing.
* G192 exists in `greek_words` with a definition and two carriers, neither in
  Romans 1:27. It is not a missing entry.

The same insight uses the same convention one clause later — "(ἀντιμισθία)" for
the verse's `ἀντιμισθίαν` (position 27) — and the verifier did not flag that one.
So the pair is a citation-form convention applied twice, sampled once, not two
different defects.

**Verdict.** Not a prose defect and not a lexicon data gap:

* `φυσική` is bucket 1b — *the verse's own lexeme named in another inflection.*
  The prose says "abandoning the natural order (φυσική)" for the verse's
  `τὴν φυσικὴν χρῆσιν` (positions 7–9), tagging the adjective with its citation
  form; the verifier is right that the written form is absent, and a stem rule
  that would accept it is the rule the audit declined as unsafe (`ἀγαπάω` ≠
  `ἀγάπῃ`). It is not *provably a wrong form* — it is a real form of the right
  lexeme — so there is nothing a regeneration could be required to fix, and
  nothing was spent.
* `ἀκρασία` is bucket 2 — an editorial concept label. The prose does not claim
  it is the verse's word; it names a philosophical category the argument
  echoes. Dropping the Greek parenthetical is an editorial decision (the bucket-2
  policy), not this task's remit.

Recorded, left as found. The row stays `contradicted`, and the reason is now
written down rather than drifting between reports.

---

## 3. The gloss fix in production — proven live, nothing was behind

Bucket 4's report closed the gloss question with "if you still see it, that is a
deploy-behind symptom". That is wrong, and it matters: `7b2539d` is an ancestor
of every build since, so a blank would mean a live defect, not a pending deploy.

Measured through the endpoint the hover card reads,
`GET https://www.veritasapp.au/api/bible/chapter-lexicon?book=…&chapter=…`
(which calls `getChapterLexicon` → `shortGloss` + `headGlossIsFragment` →
TBESG fallback), against the 49 Greek entries whose stored head is a fragment
and whose number TBESG rescues:

| | |
| --- | ---: |
| entries whose stored head is a fragment | 49 |
| TBESG rescues the number | **49** |
| entries with a corpus carrier (checkable on a verse) | 47 |
| **served a non-blank gloss in production** | **47 / 47** |
| entries with no carrier (`G821` ἀτιμόω, `G1418` δυσ-) | 2 |

Every one of the 47 came back with `glossSource: "tbesg"` and the reference
work's own head, for example:

```
Acts 21:33   ἂν        G302   gloss "if"                        source tbesg
Mark 15:11   ἀνέσεισαν G383   gloss "to incite"                 source tbesg
Luke 5:2     ἀποβάντες G576   gloss "to get out"                source tbesg
Luke 18:8    ἆρα       G687   gloss "no?"                       source tbesg
Hebrews 1:9  θεός      G2316  gloss "God"                       source tbesg
Romans 3:7   ἐμῷ       G1473  gloss "I/we"                      source tbesg
2 Tim 3:3    ἄσπονδοι  G786   gloss "irreconcilable"            source tbesg
2 Thess 3:11 ἀτάκτως   G814   gloss "idly"                      source tbesg
```

The ordinary multi-field heads are served from the first `|` field, not cut at
the first `);` — the exact defect `7b2539d` fixed:

```
John 1:1  λόγος G3056  gloss "something said (including the thought)"  stored
John 1:1  ἐν    G1722  gloss "\"in,\" at, (up-)on, by, etc."          stored
```

**No blank gloss anywhere in the sample; the fix is live.** The sweep was 47
chapters, one per carrier, and every request returned HTTP 200 with the entry
present and non-blank; the only 2 of the 49 with no carrier are lexicon-only
numbers that no hover can reach. Bucket 4's §1 replay of both implementations
over live rows (legacy 3,931 blank, current 0) and this production sample agree:
the deployed code is the current one, and there is no deploy to wait for.

---

## 4. Census correction (the doc numbers were stale)

Measured 2026-11-18, not copied from a report:

| | before (in `AGENTS.md`) | now |
| --- | ---: | ---: |
| `hebrew_occurrence_morphemes` rows | 11,996 | **125,932** |
| occurrences | 5,951 | **60,675** |
| `linked` | 5,853 (`morpheme_linked`) | **125,733** |
| `no_lexicon_entry` | 97 | **199** |
| `unresolved` | 1 | **0** |
| `unclassified` | 0 | **0** |

The split that makes the totals reconcile: **11,996 rows over the 5,951
occurrences whose `hebrew_word_id` is NULL**, plus **113,936 rows over 54,724
linked occurrences** whose `form` spells a fused chain. Parent links did not
move — `select count(*) from hebrew_occurrences where hebrew_word_id is null`
is still 5,951 across 4,802 verses.

`hebrew_occurrence_lexicon_states` (the unlinked cohort's classifier) now reads
299,556 `linked`, **5,854 `morpheme_linked`**, 97 `no_lexicon_entry`, **0
`unresolved`** — 2 Chronicles 25:17#15 is linked to H3212, so nothing is left
`unresolved`.

Corrected in `AGENTS.md` (the morpheme-census paragraph) and in
`docs/REMAINING_TASKS.md` §1's state split, the audit-role verification line
(`305,507 / 142,096 / 4,305 / 11,996` → `… / 125,932`), and the "Verified state"
bullet that still said 11,996 rows / 17,958 rows. The dated 2026-10-27/11-13
measurement tables and the `--dry-run` behaviour notes were left alone: they
describe that pass and that classifier, not today's table.

---

## 5. Blast radius and spend

Whole-table snapshot (`scripts/lib/cached-prose-digest.ts`) over 31,354 rows:

```
prose digest now                    0d2b9a50a1470f0ba205a043ddfeb63a1f0e7b6074727fea714b93ebec42fb29
metadata digest now                 311af09f35b3156f864a9fdc5fc59b962fc912076c0929ba83962620c4887b56
substitute all three pre-run prose  5bedc44a…b197  == baseline
substitute all three pre-run meta   a7d64a5e…b875  == baseline
```

The substitution is the whole proof: replacing the three targets' current
per-row digests with the recorded pre-run `prose_hash` / `metadata` reproduces
both baselines **exactly**, so every other one of the 31,354 rows is untouched
in prose and in metadata. Per target:

| Row | live prose hash | vs before | vs after |
| --- | --- | --- | --- |
| Matthew 24:25 | `cfc5a56a…` | **equal** | — |
| Numbers 34:4 | `d33ce33f…` | **equal** | — |
| Daniel 6:7 | `d147467c…` | differs | **equal** |

So prose and metadata moved for exactly one id, Daniel 6:7
(`d6442db8-d372-4e9f-a1b2-134ab4154994`), and the two restores returned their
rows to the audit's bytes — prose and metadata both. (`target.metadata ||
excluded.metadata` on the write path means a restore merges the saved metadata
back over itself; the substitution equality shows it left nothing behind.)

Spend, per row and total:

| Row | provider calls | spend |
| --- | ---: | ---: |
| Matthew 24:25 | 1 | $0.000744 |
| Numbers 34:4 | 1 | $0.004003 |
| Daniel 6:7 | 1 | $0.001801 |
| **total** | **3** | **$0.00654823** |

No retry, no second sample, no hand-written prose.

---

## 6. Method and checks

1. `git log --oneline -5` → HEAD `026c498`; committed on top, no rebase/reset.
2. Read `2026-11-18-lexicon-bucket4.md` (§2.3 and the Romans note),
   `2026-11-18-transcription-slip-regeneration.md`,
   `2026-11-18-contradicted-219.md` and `AGENTS.md`.
3. Every claim checked against the live corpus with Supabase MCP
   `execute_sql`: the four rows' stored prose and reports, the verse token
   lists (`greek_occurrences`, `hebrew_occurrences` for Daniel 6:7 = stored
   6:8), `lexicon_forms_for` for the Romans forms, and the morpheme census.
4. `scripts/regenerate-transcription-slips.ts` extended with the
   `bucket4-prose` plan (target set, state, journal, lock, cap, baseline); the
   `bucket3` plan and its state file are untouched. Daniel 6:7 needs
   `oracleLanguage: 'aramaic'` because the row is stored `hebrew` but
   `verseLanguage` reads it as Aramaic; the oracle must agree with the verifier.
5. `--measure` proved the base (rows + digest + all three slips present) before
   the first call; `--run` regenerated; `--restore` put the two failures back;
   `--verify` re-read the kept row with zero provider requests.
6. Blast radius: a full-table snapshot recomputed the prose and metadata
   digests, compared each target to its recorded `before.prose_hash`, then
   substituted all three pre-run hashes back in — reproducing both baselines
   exactly, which is what rules out a fourth row moving.
7. Production gloss proof: the 49 fragment entries were found by importing the
   repo's own `shortGloss` / `headGlossIsFragment` in a throwaway read that was
   not committed; each of the 47 carrier chapters was then fetched from
   `www.veritasapp.au` and the served `gloss` / `glossSource` read per number.
8. `npx tsc --noEmit` clean. `npx vitest run` in the foreground: **203 files /
   2,989 tests passed** (baseline).

## 7. Files

* `scripts/regenerate-transcription-slips.ts` (second plan only; `bucket3`
  behaviour unchanged)
* `docs/audits/2026-11-18-prose-defect-regeneration.json` (state, before/after
  prose, checks, digests)
* `docs/audits/2026-11-18-prose-defect-calls.jsonl` (per-call spend journal)
* `AGENTS.md`, `docs/REMAINING_TASKS.md` (census correction)
* This document
* `cached_translations`: Daniel 6:7 rewritten; Matthew 24:25 and Numbers 34:4
  restored to the audit's bytes.

No existing `docs/audits/2026-11-1[78]-*` file was edited; the three bucket-4
defects and the Romans 1:27 line are carried forward here, and this document is
the correction to that report's deploy-behind sentence.
