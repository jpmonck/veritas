# 2026-11-18 — Bucket 4: the 29 "lexicon/data defects", adjudicated

> **Superseded by [`2026-11-18-lexicon-clitic-composition.md`](2026-11-18-lexicon-clitic-composition.md):** the 97-row Hebrew residual is closed to 0 by the clitic composition repair.

Worklist: `docs/audits/2026-11-18-contradicted-219.md` § "Bucket 4 — lexicon
misfiling / data defect (29 rows)", whose header reads *"The prose is right; the
corpus's form→entry index or the lexicon filing is not."*

That header is true for 14 of the 29 and **false for the other 15**. Every entry
the audit said was missing exists, with a gloss; no row in the 29 needed a
definition written, and none was. What 14 rows did need was a **filing**: the
study names the lexicon's citation form, and this corpus spells the entry's lemma
differently, so the written-form index answered "no entry".

**Spend: $0.00.** No model call, no generation. Every write is data
(filings, one link) or a metadata merge of a stored verifier report.

---

## 1. The two numbers

### 1.1 Of the 29

| | rows | what happened |
| --- | ---: | --- |
| **Fixed** | **14** | a `lexicon_form_filings` row each; 13 now regrade out of `contradicted` (11 → `partially_verified`, 2 → `verified`) |
| **Non-defect** | **12** | the corpus is right and the reader was never affected; the contradiction is prose spelling, a manuscript edition, or a cross-verse citation |
| **Prose defect (bucket 3)** | **3** | the data is right and the prose is wrong; each is recorded below with the exact replacement string, not written (the prose digest must not move) |
| open editorial | 0 | — |

One further repair falls outside the 29 and is included because it is the same
complaint: 2 Chronicles 25:17's `לך` was the corpus's **only** reader-visible
"reading undetermined" token. It is now linked to H3212 (§3.2).

### 1.2 Greek lookups that still resolve to no gloss

Measured through the same path the hover card uses (`shortGloss` +
`headGlossIsFragment` + the TBESG fallback), over every stored token:

| corpus | tokens (occurrences) | no gloss | share | entries | entries with no gloss |
| --- | ---: | ---: | ---: | ---: | ---: |
| Greek | 142,096 | **0** | **0.000%** | 5,699 | 0 |
| Hebrew | 305,507 | 97 | 0.032% | 8,724 | 0 |
| Aramaic | 4,305 | **0** | **0.000%** | 641 | 0 |
| Latin | — | — | — | — | no corpus and no Strong's numbers |

Distinct written forms: Greek 20,620 (0 without a gloss), Hebrew 112,727 (46),
Aramaic 2,796 (0). Greek is a **closed path**: all 142,096 rows link a
`greek_words` row, all 5,699 entries have a non-empty definition, and the 4,384
rows whose entry head is a fragment (49 entries) are rescued by TBESG — 0 fall
through.

The residual is therefore **97 Hebrew rows (0.032%)** — 46 distinct written
forms, 62 distinct card labels once each chain is split — and **every one of them
is a bound clitic chain**: `לִ/י` "to me", `לָ֣/ךְ` "to you", `בַּֽ/הּ` "in
her", `לְ/הֹם` "to them", read through `hebrew_occurrence_morphemes`, whose
components (`לְ`, `בְּ`, pronominal suffixes) have no numbered entry in
`hebrew_words`. The card states "no lexicon entry" for those components; that is
an absence, not a gloss it failed to find. No lexical word is in this list. The
full list is in §5.

**So the user's complaint is not reproducible in the current database.** The
cause was code, and it is already fixed: `shortGloss()` used to slice a
definition at the first `);`, which blanked 3,931 of 5,699 Greek entries (69%).
Commit `7b2539d` ("Read the Greek gloss's first field, not the first ');'")
changed it to read the first field; `scripts/prove-gloss-cut-regression.ts`
replays both implementations over live rows: legacy 3,931 blank, current 0.

---

## 2. The 29, row by row

`asserted` is the string the verifier extracted from the stored payload
(verbatim). `verse has` is the occurrence row's `form` → `greek_words` /
`hebrew_words` / `aramaic_words` entry. Carrier counts are distinct occurrence
rows on 2026-11-18.

### 2.1 Fixed by a filing (14)

| # | reference | asserted | the verse has | entry | verdict |
| ---: | --- | --- | --- | --- | --- |
| 1 | 1 Corinthians 7:38 | `γαμίζω` | `γαμίζων` | G1061 `γαμίσκω`, 8 | fixed |
| 2 | Matthew 24:38 | `γαμίζω` | `γαμίζοντες` | G1061 `γαμίσκω`, 8 | fixed |
| 3 | 1 Timothy 1:18 | `στρατεύω` | `στρατεύῃ` | G4754 `στρατεύομαι`, 7 | fixed |
| 4 | Acts 1:18 | `λακέω` | `ἐλάκησεν` | G2997 `λάσχω`, 1 | fixed |
| 5 | Acts 9:17 | `πίμπλημι` | `πλησθῇς` | G4130 `πλήθω`, 24 | fixed |
| 6 | Mark 2:9 | `κράβαττος` | `κράβαττόν` | G2895 `κράββατος`, 12 | fixed |
| 7 | Matthew 6:24 | `μαμωνᾶς` | `μαμωνᾷ` | G3126 `μαμμωνᾶς`, 4 | fixed |
| 8 | Luke 16:9 | `μαμωνᾶς` | `μαμωνᾶ` | G3126 `μαμμωνᾶς`, 4 | fixed |
| 9 | Matthew 6:7 | `βατταλογέω` | `βατταλογήσητε` | G945 `βαττολογέω`, 1 | fixed |
| 10 | Romans 1:27 | `ἄρσην` | `ἄρσενες`, `ἄρσεσιν` | G730 `ἄῤῥην`, 9 | fixed (row keeps a second contradicted claim — see note) |
| 11 | Luke 3:1 | `τετρααρχέω` | `τετρααρχοῦντος` | G5075 `τετραρχέω`, 3 | fixed |
| 12 | Mark 8:16 | `διελογίζομαι` | `διελογίζοντο` | G1260 `διαλογίζομαι`, 16 | fixed |
| 13 | Jude 1:14 | `προεφητεύω` | `προεφήτευσεν` | G4395 `προφητεύω`, 28 | fixed |
| 14 | Mark 15:7 | `στασιαστής`, `συστασιαστής` | `στασιαστῶν` | G4955 `συστασιαστής`, 1 | fixed → `verified` |

The shape is one the repo already documented: a **Greek citation form the
running text never spells**. `20261117230000_lexicon_form_filings.sql` was
created for it, and `20261117235500_…_aiv15.sql` filed six more
(`φοβέομαι` → G5399 because "the verse prints φοβῆται, whose entry is G5399 and
whose lemma this corpus spells φοβέω"). These thirteen are the same test:

* `γαμίζω` is the Strong's headword of G1061; the corpus's lemma is `γαμίσκω`.
* `στρατεύω` is the active citation of the deponent entry G4754 (`στρατεύομαι`).
* `λακέω` is the Strong's headword of G2997; TAGNT's lemma is `λάσχω`.
* `πίμπλημι` is named by Strong's G4130 as the alternate of `πλήθω`.
* `κράβαττος` / `κράββατος`, `μαμωνᾶς` / `μαμμωνᾶς`, `ἄρσην` / `ἄῤῥην`,
  `τετρααρχέω` / `τετραρχέω`, `βατταλογέω` / `βαττολογέω`,
  `διελογίζομαι` / `διαλογίζομαι`, `προεφητεύω` / `προφητεύω` are the same
  entry under two sources' spelling conventions.
* `στασιαστής` is LSJ's headword for G4955 and `συστασιαστής` is Strong's and
  TBESG's; the verse prints `στασιαστῶν`, which is the simplex.

Three rows deliberately got **no** filing because their asserted form already
resolves and a second answer would be `ambiguous` — never a pass:

* `πραΰτης` → G4240 (the form occurs at Galatians 5:23);
* `προεῖπον` → G4277 (occurs at Galatians 5:21);
* `τελῶναι` → G5057 (21 carriers, including Luke 3:12).

Note on Romans 1:27: the filing moved its `ἄρσην` claim to supported, and the
stored report was rewritten (14 reports were written by the regrade, 13 of them
changed grade). The row still grades `contradicted` on a different claim in the
same annotation, which is a prose matter, not this filing's.

### 2.2 Non-defect (12)

| # | reference | asserted | what the verse has | why no repair |
| ---: | --- | --- | --- | --- |
| 15 | 2 Corinthians 10:1 | `πραΰτης` | `πραΰτητος` → G4236 `πρᾳότης` (9) | the same noun has two Strong's numbers and the corpus tags the same genitive `πραΰτητος` as G4240 at Galatians 6:1 and as G4236 here. TBESG heads G4236 `πραότης` and G4240 `πραΰτης`; both gloss "gentleness". A filing would make the form ambiguous, and re-tagging one verse would contradict the source tagging. Reader unaffected. |
| 16 | 2 Timothy 2:25 | `πραΰτης` | `πραΰτητι` → G4236 (9) | same split as #15 |
| 17 | James 3:13 | `πραΰτης` | `πραΰτητι` → G4236 (9) | same split as #15 |
| 18 | Luke 8:26 | `Γεργεσηνῶν` | `Γερασηνῶν` → G1086 `Γεργεσηνός` (3) | edition variant, and the entry heads the **other** spelling: `greek_words` gives G1086 the lemma `Γεργεσηνός` (Byzantine) while all three carriers (Matthew 8:28 group, Mark 5:1, Luke 8:26/37) print `Γερασηνῶν`; TBESG files both under G1086 and puts `Γερασηνός` first. The study asserts the head word, so the written-form index finds nothing — but the card on the actual token resolves to G1086, and the prose already says so in words: *"The variant Γερασηνῶν (Gerasenes) in the Greek text is rendered according to the lexicon entry Γεργεσηνός"*. |
| 19 | James 2:3 | `ἐπιβλέπητε` | `ἐπιβλέψητε` → G1914 `ἐπιβλέπω` (3) | edition variant: the corpus prints the aorist subjunctive, the study the present (Textus Receptus). Same entry, same lemma, gloss unchanged. |
| 20 | Luke 3:13 | `τελῶναι` | — (12 tokens, none is `τελώνης`) | cross-verse label. G5057 has 21 carriers including Luke 3:12, where the tax collectors are addressed; 3:13 is the command to them. The insight names the addressees, not a word of the verse. **The audit's line "τελῶναι attested in the verse" is false.** |
| 21 | Acts 17:4 | see left | `προσεκληρώθησαν` → G4345 `προσκληρόω` (1) | the insight quotes the verse's own form correctly and then glosses it with the simplex root: *"the 'allotment' language (κληρόω)"*. κληρόω is G2820 (1 carrier, Ephesians 1:11) — a real entry, not a missing one, and not this verse's verb. Etymological parenthetical, not a claim about the token. |
| 22 | Revelation 9:5 | `βασανισθῶσιν`, `βασανισμός` | `βασανισθήσονται` → G928 (12); `βασανισμὸς` ×2 → G929 (6) | two separate things. The noun **is in the verse twice** and its entry exists; the verb form is the TR reading of the same verb (NA `βασανισθήσονται`). The audit's line "no entry (`βασανισμός` in the index)" is false — G929 has 2 carriers *in this verse*. |
| 23 | 2 Thessalonians 3:7 | `ἄτακτος` | `ἠτακτήσαμεν` → G812 `ἀτακτέω` (1) | the insight says *"The term ἄτακτος/ἀτακτέω"*: the adjective G813 exists (1 carrier) and the verse's verb is G812. The audit's line "the verse has the adverb ἀτάκτως" is false — `ἀτάκτως` is at 3:6 and 3:11, not 3:7. |
| 24 | Mark 5:15 | `λεγεῶνα` | `λεγιῶνα` → G3003 `λεγεών` (4) | the loanword's transliteration: the corpus writes `λεγιών`, the study `λεγεών`. The corpus's own forms are `λεγιών`, `λεγιὼν`, `λεγιῶνα`, `λεγιῶνας`. Not a citation form, so no filing; the reader's card resolves the token to G3003 with a gloss. |
| 25 | Luke 2:37 | `ἐλάτρευεν` | `λατρεύουσα` → G3000 `λατρεύω` (21) | the insight writes a different tense of the verse's own verb and then gives the verse's form in parentheses: *"The verb ἐλάτρευεν (λατρεύουσα)"*. Self-correcting; no reader is misled. |
| 26 | Acts 16:17 | `πύθων` | — (no `πύθων` in 16:17) | the `πύθων` is in **16:16** (`πύθωνα` → G4436 `Πύθων`, 1 carrier). The audit's line "the proper-noun entry is missing" is false. The insight is a setting label for the girl who follows Paul in 16:17. |

### 2.3 Prose defects, recorded for bucket 3 (3)

These are wrong about the text. The data is right and was not touched; the prose
digest must not move in this task, so each is recorded with its replacement.

| # | reference | as stored | what the verse says | recommended |
| ---: | --- | --- | --- | --- |
| 27 | Matthew 24:25 | word study `προεῖπον`; insight *"The perfect tense of προεῖπον (from προερέω)"* | `προείρηκα` → G4280 `προερέω` (9) | `προείρηκα` — and the sentence is then correct, because `προείρηκα` *is* the perfect. The study names the aorist `προεῖπον`, which is G4277's form at Galatians 5:21, while calling it a perfect. |
| 28 | Numbers 34:4 | word study `עַצְמֹן` | `עַצְמֹנָ/ה` → H6111 `עַצְמוֹן`, "Azmon" | `עַצְמֹנָה` (the verse's form) or `עַצְמוֹן` (the lemma). `עַצְמֹן` is a defective spelling of a word that is not otherwise in the corpus; a filing for a misspelling is exactly what the verifier must not accept. |
| 29 | Daniel 6:7 | insight *"…employs a passive verb (Hophal of רְמָה)"* | stored Aramaic **6:8**, word 29 `יִתְרְמֵא`, morph `AVui3ms` → H7412 `רְמָא`, "to cast" (12 Aramaic carriers) | "Ithpeel of רְמָא (H7412)" — the stem is Ithpeel, not Hophal, and the root is Aramaic. H7411 `רָמָה` is the Hebrew verb (13 Hebrew carriers) and nothing in Daniel 6 is filed under it. The verse number is also offset: English 6:7 is stored Aramaic 6:8. |

---

## 3. Every write, with the evidence

### 3.1 Thirteen filings
`supabase/migrations/20261118060000_lexicon_form_filings_bucket4.sql`
(applied via MCP `apply_migration` after re-reading `list_migrations`).

Read-only re-check — `scripts/audit-bucket4-filings.ts`, 16 checks, 0 failures;
`docs/audits/2026-11-18-lexicon-bucket4-filings.json`:

```
ok γαμίζω        -> G1061 γαμίσκω        · 1 Corinthians 7:38 · carrier γαμίζων
ok γαμίζω        -> G1061 γαμίσκω        · Matthew 24:38      · carrier γαμίζοντες
ok στρατεύω      -> G4754 στρατεύομαι    · 1 Timothy 1:18     · carrier στρατεύῃ
ok λακέω         -> G2997 λάσχω          · Acts 1:18          · carrier ἐλάκησεν
ok πίμπλημι      -> G4130 πλήθω          · Acts 9:17          · carrier πλησθῇς
ok κράβαττος     -> G2895 κράββατος      · Mark 2:9           · carrier κράβαττόν
ok μαμωνᾶς       -> G3126 μαμμωνᾶς       · Matthew 6:24       · carrier μαμωνᾷ
ok μαμωνᾶς       -> G3126 μαμμωνᾶς       · Luke 16:9          · carrier μαμωνᾶ
ok βατταλογέω    -> G945 βαττολογέω      · Matthew 6:7        · carrier βατταλογήσητε
ok ἄρσην         -> G730 ἄῤῥην           · Romans 1:27        · carrier ἄρσενες, ἄρσεσιν
ok τετρααρχέω    -> G5075 τετραρχέω      · Luke 3:1           · carrier τετρααρχοῦντος
ok διελογίζομαι  -> G1260 διαλογίζομαι   · Mark 8:16          · carrier διελογίζοντο
ok προεφητεύω    -> G4395 προφητεύω      · Jude 1:14          · carrier προεφήτευσεν
ok στασιαστής    -> G4955 συστασιαστής   · Mark 15:7          · carrier στασιαστῶν
ok συστασιαστής  -> G4955 συστασιαστής   · Mark 15:7          · carrier στασιαστῶν
```

`lexicon_forms_for` after the write returns exactly **one** entry for each of
the thirteen forms, with the entry's carrier count (γαμίζω 8, στρατεύω 7,
λακέω 1, πίμπλημι 24, κράβαττος 12, μαμωνᾶς 4, βατταλογέω 1, ἄρσην 9,
τετρααρχέω 3, διελογίζομαι 16, προεφητεύω 28, στασιαστής 1, συστασιαστής 1).
Before the write, all thirteen returned nothing.

No `greek_words`, `hebrew_words` or `aramaic_words` row was modified, so the
`needsRegeneration` convention (a definition edit must flag the row instead of
stamping `sourceTextHash`) is **not triggered**: no definition text changed and
no hash was stamped.

### 3.2 One Hebrew link
`supabase/migrations/20261118061000_hebrew_morpheme_2chronicles_25_17_halak.sql`

The corpus's only `unresolved` morpheme. Before → after:

```sql
-- before
occurrence 0822a837-3373-4cb5-a15f-01c7232bd046  2 Chronicles 25:17  word_index 15
  form 'לך'  morph HVqv2ms  role lexical  hebrew_word_id null  state 'unresolved'
-- after
  form 'לך'  morph HVqv2ms  role lexical  hebrew_word_id bb9d173b-… (H3212)
  state 'linked'  → H3212 יָלַךְ, "to walk 1) to go, walk, come … (Qal) …"
```

Evidence for H3212, not a guess:

* context `… מֶלֶךְ יִשְׂרָאֵל לֵאמֹר לך נִתְרָאֶה פָנִים` — "the king of Israel …
  saying, 'Come, let us look one another in the face'" (2 Chronicles 25:17), a
  Qal imperative 2ms of הלך;
* the corpus files the **identical** written form and morph code (form `לך`,
  `HVqv2ms`) at Numbers 23:13 under H3212 — its own precedent for this token;
* H3212 (יָלַךְ, 1,044 carriers) and H1980 (הָלַךְ, 504) are the two Strong's
  entries for this verb. H1980 would gloss the row the same way; an editor who
  prefers it can flip this one row.

`candidate_strongs` is left NULL, matching every other `role = 'lexical'` row
(the FK carries the identity). After the write the corpus has **0 unresolved**
morphemes and 199 `no_lexicon_entry` — all function morphemes (96 suffix
pronouns, 92 prepositions, 6 object markers, 5 conjunctions), none lexical.

No definition was authored: the link only lets the card read the existing H3212
row.

### 3.3 Fourteen stored verifier reports
`scripts/aiv-12-regrade.ts --ids-file=… --all`, the sanctioned path
(`public.regrade_cached_translation` computes `metadata || jsonb_build_object(
'verification', report)` under the row lock; no prose column is in the statement).

| | |
| --- | --- |
| model requests attempted | **0** |
| rows before / after | 31,354 / 31,354 |
| prose digest before | `5bedc44ab7a679b79f30957356fc69b16745093e36cc2d88a9856d184183b197` |
| prose digest after | `5bedc44ab7a679b79f30957356fc69b16745093e36cc2d88a9856d184183b197` |
| prose moved rows | 0 |
| metadata moved rows | 14 (all inside the written set; 0 outside) |
| `needsRegeneration` cleared | 0 |
| degradations / new contradictions | 0 / 0 |

Grade transitions: 11 `contradicted → partially_verified`, 2
`contradicted → verified` (Mark 15:7, Matthew 6:7), 16 unchanged. Records:
`2026-11-18-lexicon-bucket4-regrade.json` (write) and
`…-regrade-dry.json` (the identical dry run, written before it).

---

## 4. Corrections to the bucket-4 one-liners

The bucket table's general claim ("no entry for the lemma surface", "the lemma
entry is missing") is wrong for every Greek row: all 5,699 Greek entries exist
with a definition. Six specific lines are false:

| line | claim | measured |
| --- | --- | --- |
| Luke 3:13 | "`τελῶναι` attested in the verse" | the verse has 12 tokens; none is `τελώνης` (ὁ δὲ εἶπεν πρὸς αὐτούς …) |
| Acts 16:17 | "the proper-noun entry is missing" | G4436 `Πύθων` exists, 1 carrier, `πύθωνα` at Acts 16:16 |
| Revelation 9:5 | "no entry (`βασανισμός` in the index)" | G929 `βασανισμός` exists with **2 carriers in Revelation 9:5** |
| 2 Thessalonians 3:7 | "the verse has the adverb `ἀτάκτως`" | 3:7 has `ἠτακτήσαμεν` (G812); `ἀτάκτως` is at 3:6 and 3:11 |
| Acts 17:4 | "`κληρόω` lemma absent (`ἐκληρώθησαν`)" | the verse has `προσεκληρώθησαν` (G4345) and κληρόω is G2820 |
| Mark 15:7 | "no entry for the lemma surface" | the entry is G4955; only the lemma *spelling* (συστασιαστής) differs from the token |

The audit also measured "lexicon headword → Strong's carrier test … would have
been safe, but closes nothing". That measurement was taken before these thirteen
forms were filed; with them filed, the same rule closes 13 rows. The rule is not
a verifier change — it is what the verifier already does
(`corpusLexeme` → `studyVerseEntry`); the index was the missing half.

---

## 5. Gloss coverage, measured

`scripts/audit-gloss-coverage.ts --fail-on-empty` (exit 0), record
`2026-11-18-lexicon-bucket4-gloss-coverage.json`:

```
greek:   rows 142096, noGloss 0,   forms 20620 (no gloss 0),  entries 5699 (no gloss 0)
         outcomes {"reference-gloss":4384,"gloss":137712}
hebrew:  rows 305507, noGloss 97,  forms 112727 (no gloss 46), entries 8724 (no gloss 0)
         outcomes {"gloss":298649,"morpheme-gloss":5854,"fragment-no-reference":907,"morpheme-marker":97}
aramaic: rows 4305,   noGloss 0,   forms 2796 (no gloss 0),   entries 641 (no gloss 0)
         outcomes {"gloss":4301,"fragment-no-reference":4}
```

Path: `greek_occurrences.greek_word_id → greek_words.definition → shortGloss() →
when headGlossIsFragment, lexicon_reference_entries(source_id=tbesg)`. Hebrew
adds the `hebrew_occurrence_morphemes` arm for the 5,951 rows with no single
entry. Latin has no corpus table and no Strong's numbers.

The 97 Hebrew residual rows, by distinct card label (62 labels over 46 distinct
written forms; all are bound clitic chains, and the reason for every one is
"bound form: at least one component has no lexicon entry"):

```
לִ֑/י · לָ֣/ךְ · בַּֽ/הּ · בֵ֑/הּ · לְ/הֹ֔ם · בָּ֑/ךְ · לְ/כ֤וֹן · וְ/לָ֣/ךְ ·
בְּ/הֽוֹן · לְ/הֽוֹן · לֵ֖/הּ · לֵ֗/הּ · לָ֔/ךְ · לַֽ/הּ · בְּ/הוֹן֒ · בִּ/י֙ ·
לְ/ה֔וֹן · לְ/כֹ֜ם · לֵ֔/הּ · לֵֽ/הּ · לָ֨/ךְ · בֵּ֔/הּ · לָ֖/ךְ · לָ֤/ךְ ·
לֵ֓/הּ · בְּ/ה֗וֹן · בָּֽ/ךְ · לִ֔/י · לֵ/הּ֙ · בַּ/הּ · בֵּ/הּ · בְ/הוֹן֙ ·
בֵּ/הּ֒ · לֵ֥/הּ · וְ/לִ֕/י · לָֽ/ךְ · לְּ/הֹ֑ם · לַ֔/הּ · בֵּ֑/הּ · בֵּ/הּ֙ ·
לְ/ה֔וֹם · לֵ֑/הּ · וְ/לֵ֨/הּ · בְּ/ה֑וֹן · בָּ֔/ךְ · לַ֗/הּ · לֵ֣/הּ ·
לְ/ה֑וֹן · לְ/הֹ֛ם · לְּ/הֹ֖ם · לִֽ/י · לַ֖/נָא · לַ֑/הּ · וְ/לַ֨/הּ · בֵּ֚/הּ ·
לְ/ה֖וֹן · לִ֕/י · לָ֑/ךְ · לְ/הוֹן֙ · בַ֑/הּ · וּ/לְ/כֹ֣ם · לַ/הּ֙
```

Four Aramaic rows and three Hebrew entries keep a fragment head with no TBESG
rescue (the reference fallback is Greek-only), and the fragment itself is
published — H638 `אַף` "also", H637 `אַף` "also", H1571 `גַּם` "also". That is
the documented degradation, not a blank.

Measured drift note: during this session a concurrent backfill (another worker,
`scripts/tmp/`) grew `hebrew_occurrence_morphemes` from **11,996 rows over 5,951
occurrences** to **125,932 rows over 60,675 occurrences**. The word-level census
did not move — 299,556 occurrences still link a `hebrew_words` row and 5,951 are
read only through morphemes — and the re-measured coverage above is identical.
What did change is that 54,724 more occurrences now also carry a morpheme
breakdown, which is a reader-visible addition this report did not cause and does
not claim. The census in `AGENTS.md` ("11,996 rows over 5,951 occurrences") is
now stale and should be re-measured before the next ledger update.

---

## 6. Method and checks

1. `git log --oneline -5` → HEAD `02dbe1c`; committed on top, no rebase/reset.
2. Read the audit, `2026-11-18-h7462-prose-integrity.md`,
   `2026-11-18-lexicon-class-closure.md` and `2026-11-18-lexicon-structural.json`,
   `docs/REMAINING_TASKS.md`, and the two prior filing migrations.
3. Every claim was checked against the live corpus with Supabase MCP
   `execute_sql` (`project_id: quxkresmbyfgfzaemadj`), never `psql`
   (`POSTGRES_URL` is stale, `28P01`): the asserted string from the stored
   payload, the verse's own token list, the entry's lemma and carrier count, and
   `lexicon_forms_for` before and after.
4. The vehicle is the read-only client (`scripts/lib/read-only-client.ts`);
   `rpc` is refused at any depth, so `lexicon_forms_for` was measured in SQL and
   the script fences the structural preconditions instead (§3.1).
5. Migrations: `list_migrations` re-read immediately before each
   `apply_migration`; both are idempotent (filings `on conflict do nothing`, the
   link guarded on `state = 'unresolved'`). Both are ledgered at their
   application time (`20261118121435`, `20261118121500`). No `db push`: the
   ledger is **77 rows against 103 files**, and all 26 unledgered files are
   pre-existing — both files this task adds are ledgered — so the ledger-parity
   warning in `AGENTS.md` still stands.
6. `npx tsc --noEmit` clean. `npx vitest run` in the foreground: **203 files /
   2,989 tests passed** (baseline).

## 7. Spend

**$0.00.** Zero model requests (the regrade aborts on any request to a model
host and reported `model requests attempted: 0`). No prose was regenerated and
the digest is byte-identical. If the three bucket-3 rows are ever regenerated,
that is 3 × $0.0022 = $0.0066 — not spent here.

## 8. Files

* `supabase/migrations/20261118060000_lexicon_form_filings_bucket4.sql`
* `supabase/migrations/20261118061000_hebrew_morpheme_2chronicles_25_17_halak.sql`
* `scripts/audit-bucket4-filings.ts`
* `scripts/audit-gloss-coverage.ts` (from the earlier measurement pass)
* `docs/audits/2026-11-18-lexicon-bucket4-filings.json`
* `docs/audits/2026-11-18-lexicon-bucket4-gloss-coverage.json`
* `docs/audits/2026-11-18-lexicon-bucket4-regrade.json`
* `docs/audits/2026-11-18-lexicon-bucket4-regrade-dry.json`
