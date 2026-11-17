# Hebrew AIV source elisions: is the missing material semantic?

**Date:** 2026-11-17
**Scope:** `public.cached_translations` where `source_language = 'hebrew'` and `ui_language = 'en'`
**Mode:** read-only. Every database call went through `scripts/lib/read-only-client.ts`; the audit made no writes, no migrations, and no commits. The machine-readable companion is `docs/audits/2026-11-17-hebrew-morpheme-source-assessment.json`.

## Bottom line

- **21,776** English AIV rows have Hebrew source text.
- **16,848** are byte-identical to the re-derived oracle. There are **zero** rows that differ only by niqqud, maqqef, slash placement or punctuation. The pre-backfill source was not cosmetically different; it was **missing whole clitic tokens**.
- **4,409** rows are missing at least one clitic token the oracle now carries:
  - **class (a), cosmetic only: 0**
  - **class (b), missing clitic already rendered in English: 3,927**
  - **class (c), missing clitic not rendered in English: 482**
- **379** rows were excluded because the difference is lexical or versificational, not a clitic.
- **140** rows could not be classified (131 references have no Hebrew occurrence row; 7 print more than one stored verse; 2 other).
- Class (c) contains **508 unrendered units**. **495** are preposition + pronominal suffix, across **20** preposition/person combinations. The other 13 are 6 split-token finals, 5 waw conjunctions, and 2 interrogative particles — none is a separate missing word.
- A 30-row systematic sample of class (c) was adjudicated by hand: **2 material, 13 minor, 15 complete** (the English already carries the morpheme by an idiomatic recasting). That puts the true class (c) at roughly **241 rows** and the proposition-changing subset at roughly **32 rows**. The mechanical class is deliberately a superset.
- **Cost at $0.00227/row:** class (c) regeneration **$1.09**; estimated true class (c) **$0.55**; all 4,409 affected rows **$10.01**; class (b) needs **$0** of model work.

**Recommendation:** regenerate **class (c) only** ($1.09) and let the existing read path restamp the class (b) source for free. Class (a) is empty. Do not regenerate class (b) — its English already says everything the added clitic says. Do not write a fresh `sourceTextHash` without regenerating.

**Why "do nothing" is not a safe option:** the cached read path already re-derives the source on every cache hit (`rederiveCachedOriginalText` in `app/api/translation/ai/route.ts:507`). **4,404** of the 4,409 affected rows pass its gate, and **4,406** rows in total will have `original_text` rewritten on their next read, with the English left untouched. The reader will then see a complete Hebrew verse beside an English verse that never translated part of it, and no provenance marker on the row says so.

## 1. The row set

| Bucket | Rows | Meaning |
| --- | ---: | --- |
| Hebrew/English cache rows | 21,776 | `source_language='hebrew'`, `ui_language='en'` |
| Classified | 21,636 | reference resolves to one Hebrew verse |
| Byte-identical | 16,848 | stored `original_text` equals the oracle exactly |
| Class (a) cosmetic | 0 | stored differs but every folded token is identical |
| Class (b) | 3,927 | missing clitic is already rendered in English |
| Class (c) | 482 | missing clitic is not rendered in English |
| Affected (a+b+c) | **4,409** | at least one clitic token missing from the stored source |
| Excluded | 379 | lexical substitution or versification shift |
| Skipped | 140 | no oracle row / combined verse / unparseable reference |

### What "affected" means here

The oracle is `public.hebrew_occurrences` ordered by `word_index`, with `public.hebrew_occurrence_morphemes` used to decide whether an oracle-only token is a clitic. A row is affected when the stored text is an in-order fragment of the oracle **and** every difference is an oracle-only clitic occurrence: `hebrew_word_id is null` and every morpheme role is `preposition`, `suffix_pronoun`, `conjunction`, `object_marker` or `particle`. A non-affix substitution excludes the row, so the 379 excluded rows are outside the morpheme-only set by construction. They could in principle carry a clitic loss alongside their lexical difference; they are not counted here, and any remediation of them belongs to the lexical-difference work, not to this one.

### Class (a) is empty, and that is informative

The stored text was generated from the same corpus text the oracle renders. The backfill did not restyle niqqud or maqqef; it **added slash-separated clitic rows**. Consequently there is no cosmetic residue to clean up: every raw difference is either a whole missing clitic, a lexical difference, or a row the oracle cannot address. The 16,848 identical rows already carry the full source.

### The 140 unclassified rows

- **131** references resolve to no `hebrew_occurrences` row. Spot checks are verse numbers beyond the Hebrew chapter length — Psalm 53:7 (Hebrew Psalm 53 has 6 verses), Song of Songs 1:24 (chapter 1 has 17), Psalm 19:15 (14 verses). These are phantom/overshoot references, not a morpheme problem.
- **7** English verses print more than one stored Hebrew verse.
- **1** reference is not a passage coordinate.
- **1** English verse has no stored Hebrew verse.

This is a separate data-quality issue and is not costed here.

## 2. Method

1. Fetch the full Hebrew/English cache table, the Hebrew occurrence oracle, and the morpheme table with the read-only client. Keyset pagination; a local `/tmp` cache avoided re-fetching 305k occurrence rows between passes.
2. Align stored and oracle tokens locally. Exact and clitic-sized affix pairs align; oracle-only tokens are admitted only when they are unlinked clitic occurrences; a non-affix substitution is recorded as a mismatch and excludes the row.
3. For each missing unit, test the English:
   - object/oblique pronoun for the matching person (`him`, `them`, `me`, `you`, …);
   - possessive determiner for a bare suffix (`his`, `your`, `their`, …);
   - locative renderings for `ב`/`מ` + 3rd person (`there`, `where`, `therein`);
   - dative-of-possession constructions (`had`, `became his priest`, `belongs to`);
   - a preposition word followed within three words by the pronoun (`to him`, `for them`).
4. A row is (b) when every missing unit is rendered, (c) when at least one is not, and (a) when there is no missing unit at all.

The English test is lexical, so the b/c line is approximate. The 30-row adjudication in §5 measures the error in the c direction. The 767 class (b) rows where at least one unit is rendered only by a non-object construction (possessive, dative or locative) are the place a false (b) — and therefore an under-called (c) — would hide; spot checks were legitimate (see §3).

## 3. Verified examples

### Class (b): the English already says it

**Deuteronomy 19:19** — oracle inserts `ל֔/וֹ` after `וַ/עֲשִׂ֣יתֶם`; the stored text omits it.

- stored: `וַ/עֲשִׂ֣יתֶם כַּ/אֲשֶׁ֥ר זָמַ֖ם לַ/עֲשׂ֣וֹת לְ/אָחִ֑י/ו …`
- oracle: `וַ/עֲשִׂ֣יתֶם ל֔/וֹ כַּ/אֲשֶׁ֥ר זָמַ֖ם …`
- English: “You shall do **to him** as he plotted to do to his brother…”
- Missing `ל֔/וֹ` = ל + Sp3ms, “to him”. The English has it. Source restamp only; no regeneration.

**Leviticus 26:37** — oracle inserts `לָ/כֶם֙` before `תְּקוּמָ֔ה`.

- stored: `… וְ/לֹא תִֽהְיֶ֤ה תְּקוּמָ֔ה לִ/פְנֵ֖י אֹֽיְבֵי/כֶֽם`
- oracle: `… וְ/לֹא תִֽהְיֶ֤ה לָ/כֶם֙ תְּקוּמָ֔ה …`
- English: “…and **you will have** no power to stand before your enemies.”
- The dative of possession `לָ/כֶם` is rendered by “you will have”. Class (b).

**Judges 17:12** — oracle inserts `ל֥/וֹ` in `וַ/יְהִי ל֥/וֹ הַ/נַּ֖עַר לְ/כֹהֵ֑ן`.

- stored: `… וַ/יְהִי הַ/נַּ֖עַר לְ/כֹהֵ֑ן …`
- oracle: `… וַ/יְהִי ל֥/וֹ הַ/נַּ֖עַר לְ/כֹהֵ֑ן …`
- English: “…and the young man became **his** priest…”
- `לוֹ` is rendered by the possessive “his”. Class (b).

### Class (c): the English does not say it

**Numbers 23:27 — material.** Balak asks Balaam to curse Israel **for him**.

- stored: `… אוּלַ֤י יִישַׁר֙ בְּ/עֵינֵ֣י הָ/אֱלֹהִ֔ים וְ/קַבֹּ֥ת/וֹ מִ/שָּֽׁם`
- oracle: `… וְ/קַבֹּ֥ת/וֹ לִ֖/י מִ/שָּֽׁם`
- English: “Then Balak said to Balaam, ‘Please come, I will take you to another place; perhaps it will be right in the eyes of God that you curse them from there.’”
- Missing `לִ֖/י` = ל + Sp1cs, “for me”. The English would need “…that you curse them **for me** from there.”

**Judges 8:2 — material.** Gideon compares his achievement **to what Ephraim has done**.

- stored: `… מֶה עָשִׂ֥יתִי עַתָּ֖ה הֲ/ל֗וֹא ט֛וֹב …`
- oracle: `… מֶה עָשִׂ֥יתִי עַתָּ֖ה כָּ/כֶ֑ם הֲ/ל֗וֹא ט֛וֹב …`
- English: “And he said to them, ‘What have I accomplished now? Is not the gleaning of Ephraim better than the vintage of Abiezer?’”
- Missing `כָּ/כֶ֑ם` = כ + Sp2mp, “compared to you”. The comparison is the point; the English would need “What have I accomplished now **compared to you**?”

**Exodus 35:10 — minor.** The wise-hearted are identified as being **among the congregation**.

- stored: `וְ/כָל חֲכַם לֵ֖ב יָבֹ֣אוּ …`
- oracle: `וְ/כָל חֲכַם לֵ֖ב בָּ/כֶ֑ם יָבֹ֣אוּ …`
- English: “And every wise-hearted person shall come and do all that the LORD has commanded.”
- Missing `בָּ/כֶ֑ם` = ב + Sp2mp, “among you”. Needed: “every wise-hearted person **among you**”.

**Malachi 3:23 — minor.** The promise is addressed **to you**.

- stored: `הִנֵּ֤ה אָֽנֹכִי֙ שֹׁלֵ֣חַ אֵ֖ת אֵלִיָּ֣ה הַ/נָּבִ֑יא …`
- oracle: `הִנֵּ֤ה אָֽנֹכִי֙ שֹׁלֵ֣חַ לָ/כֶ֔ם אֵ֖ת אֵלִיָּ֣ה …`
- English: “Behold, I am sending Elijah the prophet before the coming of the great and awesome day of the LORD.”
- Missing `לָ/כֶ֔ם` = ל + Sp2mp, “to you”. Needed: “I am sending Elijah **to you**”.

**2 Samuel 18:20 — minor.** Joab answers **Ahimaaz**.

- stored: `וַ/יֹּ֧אמֶר יוֹאָ֗ב לֹא֩ אִ֨ישׁ …`
- oracle: `וַ/יֹּ֧אמֶר ל֣/וֹ יוֹאָ֗ב לֹא֩ אִ֨ישׁ …`
- English: “Then Joab said, ‘You are not the man to bring good news today…’”
- Missing `ל֣/וֹ` = ל + Sp3ms, “to him”. Needed: “Then Joab said **to him**”.

### Class (c), but the mechanical rule is wrong (idiomatic recasting)

These are counted in the 482 but are **complete** translations; they are the 15/30 in the sample.

**Psalms 125:2** — oracle has `הָרִים֮ סָבִ֪יב לָ֥/הּ`; stored omits `לָ֥/הּ`. English: “As the mountains surround **Jerusalem**, so the LORD surrounds His people…” The pronoun is resumptive; the named city is the referent.

**Daniel 5:30** — oracle begins `בֵּ֚/הּ בְּ/לֵ֣ילְיָ֔/א`; stored omits `בֵּ֚/הּ`. English: “**That very night** Belshazzar the Chaldean king was slain.” The demonstrative carries “in it, in the night”.

**Isaiah 44:1** — oracle ends `… וְ/יִשְׂרָאֵ֖ל בָּחַ֥רְתִּי בֽ/וֹ`; stored omits `בֽ/וֹ`. English: “…and Israel **whom** I have chosen.” The relative pronoun is the object suffix.

## 4. Class (c) morphology

482 rows carry **508 unrendered units**: 459 rows have one, 20 have two, and 3 have three. (Across all missing units, including the ones the English does render, the distribution is 380 / 85 / 16 / 1.)

| Preposition | Person | Units |
| --- | --- | ---: |
| ל | Sp3ms | 102 |
| ל | Sp3mp | 78 |
| ב | Sp3ms | 51 |
| ל | Sp1cs | 48 |
| ב | Sp3fs | 46 |
| ב | Sp3mp | 37 |
| ל | Sp2mp | 33 |
| ל | Sp2ms | 19 |
| ל | Sp3fs | 13 |
| ל | Sp1cp | 13 |
| מ | Sp3mp | 12 |
| ל | Sp2fs | 10 |
| ב | Sp1cs | 9 |
| ב | Sp2ms | 9 |
| ב | Sp2fs | 6 |
| ב | Sp2mp | 5 |
| ל | Sp3fp | 1 |
| ב | Sp3fp | 1 |
| ב | Sp1cp | 1 |
| כ | Sp2mp | 1 |
| **Total** | | **495** |

Mechanically the JSON records **23 kinds**: the 20 preposition/person combinations above, the waw conjunction, the bare-preposition artifact, and the interrogative particle. The remaining 13 unrendered units are not independent content:

- **6** bare “prepositions” are split-token finals (`ן` ×4, `ע`, `ד`) left over from the corpus tokenisation. They are classifier artifacts.
- **5** waw conjunctions sit on tokens whose preposition + pronoun is already counted (`וְ/ל/וֹ`, `וְ/לִ/י`, `וּ/בְ/ךָ`). Translating the waw is stylistic.
- **2** interrogative particles (`הֲ`, `הֲ/לָ֥/נוּ`) are rendered by the English question mark.

So the real class (c) is **495 pronominal units in 482 rows**, in **20 preposition/person combinations**, with **ל + 3rd person** (194 units) and **ב + 3rd person** (135 units) dominating. **143 rows** are locative-only (`ב`/`מ` + 3rd person, the “in it / from it” case most likely to be redundant); **339 rows** carry another missing unit.

## 5. How much of class (c) is real?

A 30-row systematic sample (every 16th class-c row) was read by hand and judged:

| Verdict | Rows | Meaning |
| --- | ---: | --- |
| material | 2 | the English loses a propositional element (a beneficiary, a comparison) |
| minor | 13 | a referent/dative is recoverable from context but is not written (“said” for “said to him”, “person” for “person among you”) |
| complete | 15 | an idiomatic recasting already carries the morpheme (resumptive pronoun, named referent, gender-neutral pronoun) |

- Estimated true class (c) = 482 × (1 − 15/30) ≈ **241 rows** (95% CI roughly 155–327).
- Estimated proposition-changing subset = 482 × 2/30 ≈ **32 rows**. With only two material hits in the sample, this is an order-of-magnitude figure, not a tight estimate.
- Estimated cost of the true class = 241 × $0.00227 ≈ **$0.55**.

The mechanical c set is a superset. That matters for the costing: adjudicating 482 rows by hand saves at most $0.54 of model spend, which is less than the human time to adjudicate them. Regenerating all 482 is the cheaper honest option.

## 6. What the read path will do if nothing changes

`rederiveCachedOriginalText` runs on every cache hit before verification. Its gate (`lib/verification/original-text.ts:184`) is: the oracle positions form a contiguous 1..N run, the oracle has at least as many tokens as the stored text, and every stored folded token appears in the oracle folded multiset. A folded match is recorded as `match` and is **not** rewritten; every other eligible row is. All 4,409 affected rows pass the position check.

| Bucket | Passes the gate | Rewritten on next read |
| --- | ---: | ---: |
| Class (b) | 3,927 | 3,927 |
| Class (c) | 477 | 477 |
| Excluded (lexical) | 2 | 2 |
| Byte-identical | 16,848 | 0 (recorded as `match`) |
| **Total** | | **4,406** |

- **4,404 of the 4,409** affected rows will have `original_text` replaced with the complete oracle text, with the English untouched.
- **5** class-c rows fail the subset gate and will keep the elided source (they still need regeneration if fixed).
- **2** of the 379 excluded rows also pass the gate and will be rewritten even though the audit treats them as lexical differences.
- The rewrite is skipped if `verifyAivPayload` blocks the response first (`route.ts:716` returns before the persist block). For these rows the stored source stays elided and the reader gets the blocked response instead.

The write is `persistSourceTextAudit` (`route.ts:560`) or `persistVerifiedCache` (`route.ts:590`): metadata gets an `originalTextDerivation` marker, `original_text` and `transliteration` change, and **`sourceTextHash` is not touched**. Verification receives the re-derived text as `suppliedText`, but it checks quoted claims, not translation coverage, so it will not reliably flag a missing “to him”. The omission is visible only to a reader comparing the Hebrew and the English.

## 7. Honest ordering: source without regeneration

**Today, all 4,409 affected rows are `legacy`.** None carries `metadata.sourceTextHash` (the 112 hashes in the table are the repaired Song of Songs rows), none carries a verification report, and none carries a derivation marker. Therefore:

1. **Updating `original_text` alone does not create a stamped-hash mismatch.** `aivSourceTextProvenance` (`lib/aiv/source-text.ts`) returns `legacy` when the stamp is absent; it stays `legacy` after the update. There is no false `current` claim and no `superseded` claim.
2. **It is still a provenance gap.** Nothing on the row records that the source changed after the English was written. The reader sees a source the translation was not generated from.
3. **If the row did carry a hash** — the 112 Song of Songs rows do — an `original_text`-only update leaves the old hash in place, so the row reads `superseded`. That is honest, not lying: it says “the source changed after generation”.
4. **The lie is the opposite write:** putting the new source in place **and** stamping `sourceTextHash = sha256(newText)` without regenerating. The row would then read `current` while the English never saw the added morphemes. The hash only covers `original_text`; it cannot prove the English is faithful.
5. **Honest order:** regenerate first, then write `original_text`, `transliteration`, `translation`, `insights`, `word_studies`, `promptVersion`, `sourceTextHash` and the verification report in one upsert — which is what the normal generation path already does. If a source-only write must go first, write the `originalTextDerivation` marker and leave the hash absent (or leave the old hash, accepting `superseded`). Never add a fresh hash to an unregenerated English.
6. **For class (b), source-only is honest.** The English already carries every added morpheme, so the marker is enough. A new hash is unnecessary; if you want one, regenerate and let the normal upsert write it.

The current read path already implements the source-only step (marker, no hash), so this ordering is live, not hypothetical. The missing piece is regenerating class (c) before or instead of relying on that silent source correction.

## 8. Costed options, cheapest first

Rate: **$0.00227 per Hebrew row**, the measured Song of Songs figure.

The **do-nothing reader view** is the baseline for every row: complete Hebrew (once the first read re-derives it), unchanged English, and no notice that the two no longer match. The last column states what changes under each option.

| # | Option | Model cost | What the reader sees |
| ---: | --- | ---: | --- |
| 0 | **Do nothing.** The read path rewrites 4,406 sources on first read. | **$0** | Complete Hebrew beside unchanged English. On ~241 rows (est.) the Hebrew shows a clitic the English never says; on ~32 that changes the proposition. No provenance notice. Not stable, not honest. |
| 1 | **Adjudicate class (c), regenerate only the ~241 real ones.** | **$0.55** | Same as option 2 for the regenerated rows; the ~241 “complete” rows are left alone. Saves $0.54 but costs a human pass over 482 rows. |
| 2 | **Regenerate all 482 class-(c) rows; let the read path restamp class (b).** | **$1.09** | Complete source and a matching English for every class-c row; class (b) English unchanged and still faithful; no class (a) work. **Recommended.** |
| 3 | **Regenerate all 4,409 affected rows.** | **$10.01** | Uniform: every affected row is regenerated from the complete source, including 3,927 class-(b) rows whose English was already faithful. Zero adjudication risk; 9× the cost of option 2 and needless stylistic drift. |
| 4 | **Regenerate the whole Hebrew/English table (21,636 rows).** | **$49.11** | No accuracy gain over option 3; 16,848 rows are already byte-identical. Not recommended. |

Class (b) cost if any write is needed at all: **$0 model cost**. A single bulk UPDATE of 3,927 rows (or the existing lazy per-read rewrite) writes the source and the derivation marker; the English does not change. If you insisted on regenerating class (b), it would be 3,927 × $0.00227 = **$8.91**, and there is no accuracy reason to do it.

## 9. Limits

- The b/c boundary is a lexical heuristic. The 767 class-(b) rows where at least one unit is rendered only by a dative/possessive/locative construction are the most likely place for a false (b), which would under-call class (c). Spot checks (§3) were legitimate, but the 30-row sample measures only the c direction.
- The 30-row adjudication is a small sample. The 241 estimate is a planning figure, not a census.
- The 6 split-token finals, 5 waw conjunctions and 2 interrogative particles are known false positives inside the 508 units; they are reported separately rather than silently dropped.
- 131 skipped references point at verse numbers that do not exist in the Hebrew chapter. That is a separate cache-quality issue and is not costed here.
- No row was written, regenerated, or committed during this audit.

## 10. Files written

- `docs/audits/2026-11-17-hebrew-morpheme-source-assessment.md` (this report)
- `docs/audits/2026-11-17-hebrew-morpheme-source-assessment.json` (machine-readable index: totals, live-gate counts, costs, the 30-row adjudication, every affected row with its missing units, and the 379 excluded references)
- `scripts/audit-hebrew-morpheme-source.ts` (new read-only audit script)
