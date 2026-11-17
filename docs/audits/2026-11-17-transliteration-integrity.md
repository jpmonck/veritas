# Stored transliteration vs stored original text — integrity audit

**Date:** 2026-11-17
**Scope:** all 31,429 rows of `public.cached_translations`
**Cost:** $0. No model call, no `/api/translation/ai`, no regeneration.
**Machine-readable artefacts** (regenerate with the commands at the end):

- `docs/audits/2026-11-17-transliteration-integrity.json` — post-repair census
- `docs/audits/2026-11-17-transliteration-repair.json` — the 125 before/after
  pairs and the table digests

---

## 1. Measured distribution

A row's stored `transliteration` was compared with the app's own transliteration
of that row's stored `original_text` (`lib/transliteration` →
`hebrewTransliterate` / `greekTransliterate`, the same function the write path
falls back to). Exact string equality is useless as a verdict: the write path
joins **lemma-level** lexicon transliterations in the lexicon's dotted scheme
(`miz.mor`, `cha.ser`), while the library emits academic phonetics
(`mizmôr`, `ʾeḥsār`). The discriminator is therefore **scope, not spelling**: a
multiword lexicon phrase sitting in the stored value whose words do not occur,
in order, in this verse's own text.

| Verdict | Before repair | After repair |
| --- | ---: | ---: |
| (a) exact match with the app transliteration | 3,928 | 4,053 |
| (b) scheme drift only (same verse's words, other scheme/inflection) | 27,274 | 27,274 |
| (c) **genuinely contaminated** (lexicon phrase from another verse) | **125** | **0** |
| (d) no transliteration at all | 32 | 32 |
| unclassifiable (no source text, or text not in the claimed language) | 70 | 70 |
| **total** | **31,429** | **31,429** |

(b) splits 25,243 legacy (dotted, created 2025-11) + 2,031 recent. (d) is 5
`latin`, 5 `en`, 18 `auto`, 2 `fr`, 1 `aramaic`, 1 `hebrew` — rows whose
`transliteration` is empty, which is a different (and pre-existing) gap, not
contamination. The single Hebrew one is the `fr` / `machine-verse` duplicate of
Psalms 23:1 (`7387dd62-6af9-4dab-9d80-ef1b7c055772`) whose `original_text` is
the Latin Vulgate ("Psalmus David…") — there is nothing Hebrew to transliterate. The 70 unclassifiable rows have an empty `original_text` (65
Hebrew, 5 `auto`); nothing can be asserted about them either way.

By language after repair: Hebrew 23,391 (4,053 exact, 17,663 legacy drift, 1,609
recent drift, 65 unclassifiable, 1 absent), Greek 8,000 (7,579 + 421 drift),
Aramaic 3, the remaining 35 are latin/en/fr/auto with no transliteration.

## 2. The 125 contaminated rows

### 2.1 One phrase, 120 rows — Beth-eked of the shepherds

`bet-e.qed ha.ro.im` appears in **120** rows that never mention Beth-eked. It is
the lexicon entry for **H1044 בֵּית־עֵקֶד הָרֹעִים**, the place named once, at
**2 Kings 10:12**.

Every one of the 120 was written on 2025-11-07/08, before the 2025-11 recovery
work. The stored value is otherwise a plausible lemma-joined rendering of the
verse (`miz.mor david YHWH … lo cha.ser`), which is why nobody noticed: only the
shepherd word was replaced.

Genesis 4:2, Genesis 29:7, Genesis 29:9, Genesis 30:36, Genesis 36:24,
Genesis 37:2, Genesis 37:12, Genesis 37:13, Genesis 41:2, Genesis 41:18,
Genesis 46:34, Genesis 47:3, Genesis 48:15, Genesis 49:24, Exodus 2:17,
Exodus 3:1, Exodus 34:3, Numbers 14:33, 1 Samuel 16:11, 1 Samuel 17:15,
1 Samuel 17:34, 1 Samuel 25:16, 1 Chronicles 27:29, Job 1:14, Job 24:2,
Job 24:21, Psalms 23:1, Psalms 28:9, Psalms 37:3, Psalms 49:15, Psalms 78:71,
Psalms 78:72, Psalms 80:1, Psalms 80:13, Psalms 80:14, Proverbs 10:21,
Proverbs 13:20, Proverbs 15:14, Proverbs 22:24, Proverbs 28:7, Proverbs 29:3,
Song Of Songs 1:7, Song Of Songs 1:8, Song Of Songs 2:16, Song Of Songs 4:5,
Song Of Songs 6:2, Song Of Songs 6:3, Isaiah 5:17, Isaiah 11:7, Isaiah 13:20,
Isaiah 14:30, Isaiah 27:10, Isaiah 30:23, Isaiah 31:4, Isaiah 40:11,
Isaiah 44:20, Isaiah 49:9, Isaiah 56:11, Isaiah 61:5, Isaiah 63:11,
Isaiah 65:25, Jeremiah 2:16, Jeremiah 6:3, Jeremiah 10:21, Jeremiah 12:10,
Jeremiah 17:16, Jeremiah 22:22, Jeremiah 23:1, Jeremiah 23:2, Jeremiah 23:4,
Jeremiah 25:34, Jeremiah 25:35, Jeremiah 25:36, Jeremiah 31:10, Jeremiah 33:12,
Jeremiah 43:12, Jeremiah 49:19, Jeremiah 50:6, Jeremiah 50:19, Jeremiah 50:44,
Jeremiah 51:23, Ezekiel 34:2, Ezekiel 34:3, Ezekiel 34:5, Ezekiel 34:7,
Ezekiel 34:8, Ezekiel 34:9, Ezekiel 34:12, Ezekiel 34:13, Ezekiel 34:14,
Ezekiel 34:15, Ezekiel 34:16, Ezekiel 34:18, Ezekiel 34:19, Ezekiel 37:24,
Hosea 4:16, Hosea 9:2, Hosea 12:1, Amos 1:2, Amos 3:12, Jonah 3:7,
Micah 5:4, Micah 5:5, Micah 5:6, Micah 7:14, Nahum 3:18, Zephaniah 2:6,
Zephaniah 2:7, Zephaniah 3:13, Zechariah 10:2, Zechariah 10:3, Zechariah 11:3,
Zechariah 11:4, Zechariah 11:5, Zechariah 11:7, Zechariah 11:9,
Zechariah 11:15, Zechariah 11:16, Zechariah 13:7, Ecclesiastes 12:11.

**Root cause (fixed in the lexicon, not only in the cache).** On 2025-11-07 the
`hebrew_words` row for **H7462 רָעָה** ("to pasture, tend, shepherd") was
overwritten with H1044's entry: `lemma` became `בֵּית־עֵקֶד הָרֹעִים` and
`transliteration` became `bet-e.qed ha.ro.im`. `app/api/translation/ai/route.ts`
builds `original_text`/`transliteration` by joining `hebrew_words` over the
verse's occurrence rows, so **every verse containing a form of רָעָה** ingested
through that path received the place name instead of the verb. This is not a
one-row copy error; it is one corrupted lexicon row fanned out 120 times.

Repaired in `hebrew_words`:

| Strong's | was | now |
| --- | --- | --- |
| H7462 | `lemma` בֵּית־עֵקֶד הָרֹעִים, `transliteration` `bet-e.qed ha.ro.im` | `lemma` רָעָה, `transliteration` `ra.ah` |
| H1010 | `bet ba.al me.on` | `bet me.on` |
| H3565 | `kor a.shan` | `bor a.shan` |

### 2.2 Five rows with other foreign fragments

| Reference | Fragment stored | Actually is | Belongs to |
| --- | --- | --- | --- |
| Jeremiah 48:23 | `bet ba.al me.on` | בַּעַל מְעוֹן (Baal-meon, H1186) — the verse reads בֵּית מְעוֹן (Beth-meon) | Numbers 32:38 / Joshua 13:17 spelling of the same town |
| Joshua 24:30 | `tim.nat che.res` | תִּמְנַת חֶרֶס (Timnath-heres, H8556) — the verse reads תִּמְנַת סֶרַח (Timnath-serah) | Judges 2:9 |
| Numbers 33:8 | `pi ha.chi.rot` | פִּי הַחִירֹת (Pi-hahiroth, H6367) — the verse reads מִפְּנֵי הַחִירֹת ("from before Hahiroth") | Exodus 14:2 |
| 1 Samuel 30:30 | `kor a.shan` | בּוֹר עָשָׁן (Bor-ashan, H3565) mistransliterated with k for b | the verse's own name, lexicon typo |
| 1 Chronicles 2:54 | `cha.tsi ham.nach.ti me.nash.sheh` | חֲצִי הַמָּנַחְתִּי (Chatsi ham-Manachti) + an inserted `me.nash.sheh` (Manassite) that the verse does not contain | the inserted word is not in this verse |

Jeremiah 48:23, Joshua 24:30 and Numbers 33:8 are exactly the reported class:
the *other* name for the same place, taken from the verse where the lexicon
entry is defined. 1 Samuel 30:30 is a lexicon transliteration typo and
1 Chronicles 2:54 is an extra token; both are wrong in the stored column even
though the verse's own vocabulary is present, so they were repaired with the
same mechanical rule.

## 3. What was repaired

`scripts/repair-transliteration-contamination.ts` — run once, targets derived
from the audit — for each of the 125 rows:

1. Re-reads the row, recomputes `hebrewTransliterate(original_text)` (Greek:
   `greekTransliterate`) and refuses to write if the library reports an error.
2. Writes **only** the `transliteration` column, guarded by
   `.eq('id', …).eq('transliteration', <the value it read>)`, so a concurrent
   write cannot be clobbered.
3. Leaves `metadata` untouched — no read-modify-write, so no key can be dropped
   (the `073a43b` class of bug).

`needsRegeneration` was **not** set, per row and with a reason: the English
prose never depends on the transliteration column. Psalm 23:1 already says "The
LORD is my shepherd; I shall not lack"; Jeremiah 48:23 says "Beth-meon";
Joshua 24:30 says "Timnath-serah"; 1 Samuel 30:30 says "Bor-ashan". The foreign
fragment existed only in the transliteration string. Invalidating the English
would have destroyed correct prose for no reason.

### Blast radius (the proof)

Definition (`scripts/lib/cached-prose-digest.ts`): SHA-256 per row over
`reference, source_language, ui_language, translation_style, generation_mode,
original_text, transliteration, translation, insights::text, word_studies::text`,
then one hash over the sorted `id:hash` lines. 31,429 rows before and after.

| Digest | Before | After |
| --- | --- | --- |
| prose (all columns) | `a19a3ab68bbf3dc9da65fd06041e92e768bbc87fd595900df970ac7ac0046fb1` | `5d899dc4085e687cf45b28ca4755dde2fed656741e97b7db21e05e2100593832` |
| prose **without** `transliteration` | `9f851cf6e29a3808eec074e0206ec55f10f2ef038f8b965d5bed4d7425a6e345` | `9f851cf6e29a3808eec074e0206ec55f10f2ef038f8b965d5bed4d7425a6e345` |
| metadata | `68685ff98f4450b8b74befe1cf8ad83d07e6dad199de02bfbf3cb3c07631449a` | `68685ff98f4450b8b74befe1cf8ad83d07e6dad199de02bfbf3cb3c07631449a` |

Row delta 0, rows created 0, rows deleted 0, exactly **125** rows moved their
transliteration and every one of them is in `rows_detail`. The prose digest
changed because `transliteration` is a prose column; stripping that column
leaves the table byte-identical, which is what proves nothing else moved.

**The canonical all-night digest is now `5d899dc4…0593832`, not `a19a3ab6…46fb1`.**
The change is the 125 repaired transliterations, nothing else; the
without-transliteration digest above proves it. (Post-repair audit verdict
digest: `803b5b840e3557208227784f20d153e645d906ded683fe3c035c54fbf12c6c84`.)

## 4. Why the other buckets were left alone

- **27,274 scheme drift.** Same verse's words, other scheme (`na.vat` for the
  hiphil `וַיַּבֵּט`, `peh` for construct פִּי). Rewriting these would be a
  cosmetic re-spelling of 27k rows and would move the canonical digest far
  beyond the 125 rows this task can justify. They are correct enough to read
  and cost nothing to keep.
- **32 absent.** A different defect (no transliteration at all), mostly
  non-original-language rows. Recomputing would need the source text, which
  several do not have. Recorded, not touched.
- **70 unclassifiable.** Empty `original_text`; no claim is possible.
- **2 Kings 10:12** itself was checked and left alone: the verse writes
  בֵּית עֵקֶד הָרֹעִים, so its stored phrase is correct. (Its stored value does
  repeat tokens — `hu bet e.qed bet e.qed bet-e.qed ha.ro.im` — an artefact of
  joining one lexicon row per occurrence. Repetition of a verse's *own* words is
  drift/verbosity, not contamination, and it is outside this repair; rewriting it
  would move a row the contamination audit did not convict.) Likewise Zechariah
  10:3 (both words present, but never as a run — correctly not excused) and
  Obed-Edom verses (אֱדֹם / אֱדוֹם defective spelling).

Two calibration traps that the audit now encodes as tests:

- A permissive per-word matcher let the preposition בְּ stand in for בֵּית and
  קָדִים for עֵקֶד, which silently excused 20 Beth-eked rows. Matching is now
  positional (a run, in order) and a single consonant cannot match a longer
  word.
- Proper names are spelled inconsistently **in the Hebrew Bible itself**
  (תִּגְלַת פִּלְאֶסֶר in the lexicon vs תִּלְּגַת פִּלְנֶאסֶר in
  1 Chronicles 5:6; `me.lekh` vs `melek`). A phrase is also excused when the
  verse's own pointed text contains the lemma as a run, with a
  consonant-multiset tolerance **only for words of three or more consonants** —
  the short-word multiset test is what would excuse Beth-eked (בֵּית `bt` vs
  טוֹב `tb`).

## 5. Phase 3 — the guard

`scripts/audit-transliteration-integrity.ts` is the standing check. It is
read-only (`scripts/lib/read-only-client.ts`), costs $0, completes in ~45 s by
fanning classification out to worker processes (the `hebrew-transliteration`
package retains ~50 KB per call and a single process thrashes GC after ~10k
rows), writes the census JSON, and exits **2** with `--fail-on-contaminated`
when any row stores a transliteration that does not describe its own text:

```bash
node --env-file=.env.local node_modules/tsx/dist/cli.mjs \
  scripts/audit-transliteration-integrity.ts --fail-on-contaminated
```

**Invariant.** For every `cached_translations` row with a non-empty
`transliteration` and `original_text`, no multiword lexicon phrase may appear in
the stored `transliteration` unless either (a) the app's transliteration of the
same text contains those words as a run, or (b) the row's own pointed text
contains the phrase's lemma as a run. A stored value is a function of the row's
own text; any token that is not is a defect.

It is deliberately **not** wired into `lib/verification/**` (owned by another
worker) and not added to the request path. Running it after any lexicon import
or bulk cache write is enough; the two calibration failure modes above are
pinned by `tests/scripts/transliteration-integrity.test.ts`.

## 6. Reproduction

```bash
# read-only census (writes docs/audits/2026-11-17-transliteration-integrity.json)
node --env-file=.env.local node_modules/tsx/dist/cli.mjs \
  scripts/audit-transliteration-integrity.ts

# the repair: dry run by default (prints the plan and before-digest, writes nothing)
node --env-file=.env.local node_modules/tsx/dist/cli.mjs \
  scripts/repair-transliteration-contamination.ts

# ...and --apply writes the 125 transliterations
node --env-file=.env.local node_modules/tsx/dist/cli.mjs \
  scripts/repair-transliteration-contamination.ts --apply
```
