# Did the H7462 corruption reach reader-visible prose?

**Date:** 2026-11-18
**Scope:** all 31,429 rows of `public.cached_translations`, every prose table that
carries words, and the `hebrew_words` rows the 2025-11-07 overwrite touched
**Cost:** $0. No model call, no `/api/translation/ai` request that could miss
cache, no regeneration.
**Machine-readable artefacts:**

| File | What it is |
| --- | --- |
| `2026-11-18-h7462-repair-before.json` | table digests + every field carrying the signature before the H7462 repair |
| `2026-11-18-h7462-repair-after.json` | the same after, plus the proof checks |
| `2026-11-18-lexicon-gloss-support.json` | the standing gloss-provenance audit, post-repair |
| `2026-11-18-zaqen-repair-before.json` | digests before the second, same-class repair |
| `2026-11-18-zaqen-repair-after.json` | digests after it, plus the proof checks |

---

## 1. The answer

**Yes.** The corruption reached reader-visible prose, through two channels, and
one of them was live on every page that showed the word:

1. **The lexicon head gloss — the word chip on every verse containing H7462.**
   The 2026-11-17 repair restored `lemma` and `transliteration` but left
   `hebrew_words.definition` opening with H1044's place name. The reader's gloss
   comes from the first line of that column, so **every reader was shown**

   > רֹעִי · H7462 · ra.ah · **House of Shepherds**

   at Psalm 23:1, Genesis 4:2, Ezekiel 34:2, Zechariah 11:15 and the rest of the
   139 verses the word occurs in. Verified live on production through
   `/api/bible/verse-unit`, `/api/bible/chapter-unit` and
   `/api/bible/chapter-lexicon` before the repair; all three read the corrected
   row after it, with no deploy.

2. **Two insights, in `cached_translations`, that invented a textual variant
   out of the corrupt transliteration.** Both rows are reader-readable prose
   (`insights` renders under the verse). Both quoted the pre-repair
   transliteration — which is also the proof that the row was generated from
   the defective source:

   | Reference | Row | What the reader was told |
   | --- | --- | --- |
   | Zechariah 11:15 | `4112bd42-2e9c-4805-8fc3-6e7477f985b6` | `insights[1]`: "The phrase 'House of Shepherds' (בֵּית־עֵקֶד הָרֹעִים) in the received Hebrew text is textually problematic… the transliteration supplied reflects a different reading (ke.li bet-e.qed ha.ro.im e.vi.li)… a textual tradition associating the passage with a specific location." There is no variant. The verse reads כְּלִי רֹעֶה אֱוִלִי ("equipment of a foolish shepherd") and the transliteration the insight quotes was this database's own error. |
   | Psalms 80:13 | `ceea9114-727b-4b91-8961-84f688fae14f` | `insights[2]`: "The phrase 'בֵּית־עֵקֶד הָרֹעִים' (House of Shepherds) in the transliteration is not part of this verse but likely a marginal note or from a different verse." The transliteration was wrong; the verse is not. |

The **English translations were clean everywhere** — all 134 cached rows whose
reference contains H7462 were read, and only 2 Kings 10:12 and 10:14 name
Beth-eked, both correctly. `word_studies` never carried the place name for H7462.

## 2. Counts

| Surface | Exact-string hits (`Beth-eked`, `bet-eqed`, `H1044`, `bet-e.qed ha.ro.im`) | Rows that were actually wrong | Reader-visible? |
| --- | ---: | ---: | --- |
| `cached_translations.translation` | 1 (2 Kgs 10:14) | 0 | — legitimate place name |
| `cached_translations.insights` | 4 (2 Kgs 10:12, 10:14, Ps 80:13, Zech 11:15) | **2** | **yes** |
| `cached_translations.word_studies` | 1 (2 Kgs 10:12) | 0 | — legitimate word study of the place |
| `cached_translations.metadata` | 2 (Micah 5:6, Ps 80:13) | 0 prose fields | no — verifier ledger only |
| `cached_translations.original_text` / `transliteration` | 1 | 0 remaining (repaired 2026-11-17) | — |
| `hebrew_words.definition` | 2 (H1044, H7462) | **1** (H7462) | **yes** |
| `word_study_entries` (gloss, note, components) | 0 | 0 | — |
| `personal_lexicon_entries` (gloss, suppressed gloss, lemma) | 0 | 0 | — |
| `sermon_runs` (7 prose columns) | 0 | 0 | — |
| `commentary_runs` (output, context) | 0 | 0 | — |

**Semantic sweep.** Not satisfied with the string, I enumerated the 134 cached
rows whose reference holds an H7462 token (`lexicon_corpus_tokens`, 139 verses)
and un-nested every word study and insight:

| Check over those 134 rows | Entries examined | Place-name sense attached to H7462 |
| --- | ---: | ---: |
| word-study `definition` matching place vocabulary (place, town, city, region, Jezreel, shearing house, n.pr.loc, …) | 16 flagged | **0** — every flagged entry was the legitimate noun in its own verse (Shechem, Tahpanhes, a fortified city, a pasture) or 2 Kings 10:12's Beth-eked |
| `insights` matching the same place vocabulary | 6 flagged | **1** — Zechariah 11:15 `insights[1]`; the other five are legitimate geography in their own verse |

**Reader surface, sampled before the repair** (`curl`, cache-busted):

| Request | H7462 tokens | Gloss shown |
| --- | ---: | --- |
| `/api/bible/verse-unit?reference=Psalms 23:1` | 1 | `House of Shepherds` |
| `/api/bible/verse-unit?reference=Genesis 4:2` | 1 | `House of Shepherds` |
| `/api/bible/verse-unit?reference=Ezekiel 34:2` | 6 | `House of Shepherds` ×6 |
| `/api/bible/verse-unit?reference=Zechariah 11:15` | 1 | `House of Shepherds` |
| `/api/bible/chapter-unit?book=Psalms&chapter=23` | 1 | `House of Shepherds` |
| `/api/bible/chapter-lexicon?book=Psalms&chapter=23` | 1 | `House of Shepherds` |

All three surfaces are separate code paths; all three read
`hebrew_words.definition`, so the chapter path was not clean while the verse path
was not. After the repair all six return `to pasture, tend, graze, feed`.

## 3. What was repaired

Two migrations, both applied in-database so `metadata` is merged
(`metadata || …`) rather than read-modify-written, both idempotent.

### 3.1 `20261118013000_h7462_gloss_and_insight_repair` (ledger `20261117140336`)

| Change | Rows |
| --- | --- |
| H7462 definition head: `House of Shepherds; to pasture; to accompany; to befriend` → `to pasture, tend, graze, feed; to accompany, befriend`; H1044's `perh. "binding-house of the shepherds"` and its appended `BDB: … n.pr.loc … 2 K 10:12` block removed; `part_of_speech noun → verb`; `gender l → null` | 1 |
| Zechariah 11:15: fabricated `insights[1]` removed, `needsRegeneration: true` merged, `sourceTextHash` untouched | 1 |
| Psalms 80:13: fabricated `insights[2]` removed, same | 1 |

The insight is removed, not rewritten. Every true sentence about those verses is
already on the row, and hand-writing replacement prose about Scripture is the
failure mode this repair exists to undo. `needsRegeneration` is set because the
row's own text proves it was generated from the defective source; regeneration
from the corrected one is the honest fix. No `sourceTextHash` was stamped — the
generation-time hash stays, matching `persistSourceTextAudit` and the Psalms 6:3
precedent.

`Usage: … pastor, shearing house, shepherd …` was left alone: "shearing house" is
in Strong's own H7462 usage list (the KJV tags 2 Kings 10:12 to this number), so
it is source data, not the overwrite.

### 3.2 `20261118020000_zaqen_and_chevel_gloss_repair` (ledger `20261117140732`)

The standing invariant (§5) found the same class on two other rows, one of them
already copied into reader-visible prose. This is **a different word and a
different date** (H2204 was created 2025-11-03, four days before the H7462
window), so it is reported separately rather than folded into the incident.

| Change | Rows |
| --- | --- |
| H2204 זָקֵן: definition `beard, chin, old age` (H2206's head) → `to be old, grow old`, `part_of_speech noun → verb` | 1 |
| H2256 חֶבֶל: head `Mahalab; pain; union; destruction; cord` → `cord, territory, band` (body untouched) | 1 |
| Four word studies whose `definition` was exactly `beard, chin, old age` → `old, aged; to be old, grow old` | 4 |

Evidence: all 27 H2204 occurrences are verbs (`HVqp3ms`, `HVhi3ms`,
`HC/Vqw3ms`, forms זָקֵן / וַיִּזְקַן) and its own reference works gloss it "be or
become old" (BDB), "be old" (TBESH), "to be old" (Strong's). All 62 H2256
occurrences are common nouns, and its own BDB entry leads "cord, territory,
band"; "Mahalab" is the homograph `H2256M` (a name of Ahab's Ahlab) that had
migrated into the head.

The four rows are 1 Chronicles 23:1, 1 Kings 1:15, 1 Samuel 12:2 and Ruth 1:12.
In each, the surrounding word-study fields already spoke of age, honour and
decline — only the copied lexicon head said "beard". So only `definition` moved,
and **no `needsRegeneration` flag was set**: the English was never generated from
a defective source.

### 3.3 Blast radius — the digests

Definition (`scripts/lib/cached-prose-digest.ts`): SHA-256 per row over the row's
identity plus `original_text`, `transliteration`, `translation`, `insights` and
`word_studies`, combined in id order; `metadata` digested separately. The
canonical baseline going in was `5d899dc4…0593832` over 31,429 rows.

| Step | Rows | Prose digest | Residual prose (table minus this repair's targets) |
| --- | ---: | --- | --- |
| before 3.1 | 31,429 | `5d899dc4085e687cf45b28ca4755dde2fed656741e97b7db21e05e2100593832` | `2198302d…9fd` |
| after 3.1 | 31,429 | `af41fa3cdc25c277c9385d2d840f54121ac7a62c4896dbe1baede71a9c62fe97` | `2198302d…9fd` — **identical** |
| before 3.2 | 31,429 | `af41fa3c…fe97` | `64ffab75…e20` / metadata `17da4013…a50` |
| after 3.2 | 31,429 | `897b179058151941d735720d163139f891c6c62c1dd556e4710d7ab7ebf82bb9` | `64ffab75…e20` / `17da4013…a50` — **identical** |

**Prose moved, not just metadata.** Both repairs changed reader-visible text, so
the prose digest had to move; it moved by exactly the 2 rows in 3.1 and the 4 in
3.2. The residual digests are the proof of what did *not* move: with the
repair's own target rows excluded, the hash over the other 31,427 rows is
byte-identical before and after, in both prose and metadata. No other row was
touched.

Per-row checks in `2026-11-18-zaqen-repair-after.json`: on all six rows, the
`translation`, `transliteration`, `original_text`, `insights` (3.2),
`word_studies` (3.1) and every pre-existing `metadata` key are unchanged; the
insight count falls by exactly one on each H7462 row; `sourceTextHash` is neither
added, cleared nor rewritten.

## 4. What was declined, and why

| Thing | Why it was left alone |
| --- | --- |
| `metadata.verification` on Micah 5:6 and Psalms 80:13 still cites the corrupt indexed transliteration `beteqedharoim` | It is a record of the check that actually ran, not prose a reader is served, and `needsRegeneration` on Psalms 80:13 replaces it on regeneration. Rewriting it to say `ra.ah` would falsify the history. |
| H2256's body still opens "This name means a cord, territory, region Another name of ach.lav (אַחְלָב "Ahlab" H0303)" | The head (what every reader sees) is fixed. The body sentence is a names-dataset line that is also trying to record the real homograph; removing it is an editorial change to the entry, not a mechanical deletion. |
| H450 "Elijah" and H653 "darkness, gloom" appear in `aramaic_words` with Hebrew lemmas and Hebrew reference support | A language-filing defect in a different table, not a gloss borrowing. Flagged below for its own sweep. |
| The remaining five `borrowed` candidates: H2427 "agony", H2491 "slain: killed", H4685 "siegework", H6282 "worshiper", H8240 "ash heep" | Checked against their lemmas and reference works and *correct*: single-sense glosses that happen to share a word with another number's entry ("ash heep" is a typo for "ash heap", not contamination). Triage items, not defects. |
| Rewriting the two insights instead of deleting them | Writing new claims about Scripture by hand, with no model and no verification, is the exact failure being repaired. |
| Refreshing `/lexicon` materialised views | This repair changed no corpus tokens, only a definition string and cached prose; `lexicon_word_verses` is unaffected. |

## 5. The class, and the standing invariant

`scripts/audit-lexicon-gloss-support.ts` (+ `scripts/lib/gloss-contamination.ts`,
+ `tests/scripts/gloss-contamination.test.ts`). Read-only, $0, ~6 s:

```bash
node --env-file=.env.local node_modules/tsx/dist/cli.mjs \
  scripts/audit-lexicon-gloss-support.ts [--fail-on-borrowed]
```

It reads the 8,724 Hebrew, 5,699 Greek and 674 Aramaic word rows and the 40,678
`lexicon_reference_entries` rows once, and asks **one** question per entry:
*does this head gloss occur, as an ordered run of its significant words, in this
number's own reference works?* If not, and it occurs in exactly one other
number's works, the entry is `borrowed` and that number is named. Provenance,
not plausibility — so it does not depend on a judgement about what a word
"should" mean. Greek is recorded as `not-covered` because only TBESG was
imported for it.

It also cross-checks the small set of place-shaped heads against
`lexicon_corpus_tokens`; a place name on a word that inflects like a verb (≥10
occurrences, ≥5 distinct forms) is `implausible` and fatal.

Census across the whole Bible lexicon:

| Run | implausible | borrowed | ambiguous | unsupported |
| --- | ---: | ---: | ---: | ---: |
| before the H7462 repair (2026-11-17) | **1** (H7462) | 9 | 47 | 84 |
| after both repairs (2026-11-18) | **0** | 7 | 47 | 84 |

The three entries it caught — H7462, H2204, H2256 — are exactly the ones
repaired here. The remaining seven `borrowed` rows are the triaged false
positives and the two `aramaic_words` misfilings listed in §4; none is the
place-name-on-a-verb shape.

**Not covered by the invariant**, and worth a sweep of its own: entries whose
*lemma* is another number's (the 2026-11-17 transliteration audit covers the
transliteration half; lemma-versus-reference is a separate join), and the
`aramaic_words` language misfiling. Neither is cheap to run tonight without a
full re-import judgement, so they are recorded rather than implemented.

## 6. Tests and build

- `npx tsc --noEmit` — clean.
- `npx vitest run` — **200 files / 2,911 tests, all passing**. I added
  `tests/scripts/gloss-contamination.test.ts` (24 tests) and the tree also
  gained one other test file (+7) after the 198 / 2,880 baseline.
- Both proof scripts are re-runnable and exit non-zero if any check fails:
  `scripts/prove-h7462-repair.ts --before|--after`,
  `scripts/prove-zaqen-repair.ts --before|--after`.

## 7. Commit and deployment

- **Commit:** `7d1d6ae` — `Repair the H7462 gloss every reader was shown, and
  catch the class`, pushed to `origin/main` as a fast-forward from `72299a1`.
  No rebase, no reset, no force-push; another worker's `72299a1` is the parent.
- **Deployment:** Vercel production
  `dpl_2QpSWK7VLmeZXhz3FvPHiQ7xyop5`
  (`veritas-hedap6na6-imaginetech.vercel.app`) built from `7d1d6ae` and reached
  **READY**. The commit touches data, scripts, tests and docs only — no runtime
  code — so the build changed no behaviour; the gloss was already correct on
  production before the deployment finished, because it is read from the
  database per request.
- **Live verification after both migrations and the deployment:** cache-busted
  requests to `https://www.veritasapp.au` return
  `רֹעִי → to pasture, tend, graze, feed` at Psalm 23:1,
  `זָקַנְתִּי → to be old, grow old` at 1 Samuel 12:2 and Ruth 1:12,
  `חֶבְלֵי → cord, territory, band` at Psalm 116:3, and the English at Psalm
  23:1 still reads "The LORD is my shepherd; I shall lack nothing."
  `chapter-lexicon` for Psalm 23 no longer contains the string
  `House of Shepherds` anywhere.

Cached copies of pages already requested keep the old gloss until their
`Cache-Control` (`s-maxage` 3,600 / 86,400) expires; a cache-busted request
proves the origin serves the corrected row.

The two migrations are ledgered under their application times
(`20261117140336`, `20261117140732`) with their filenames in `name`, per the
documented `apply_migration` behaviour. `supabase/migrations/` now holds 99
files against 73 ledger rows — the same 26 unledgered files as before, since
both new files are ledgered. The census paragraph in `AGENTS.md` (89 / 63) is
stale by ten files and ten rows and should be re-measured on the next pass.
