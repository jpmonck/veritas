# The contradiction floor — 2026-11-22 (`aiv-22`)

Read-only audit of every row graded `contradicted` before this pass, at $0
(0 model requests), against the verifier's own corpus. It accounts for all 372
rows, records the 42 that closed and the 330 that did not, and defends each
remaining group. The disposition table at the end is the deliverable.

## Result

| Grade | Before | After |
| --- | ---: | ---: |
| `verified` | 13,524 | 13,528 |
| `partially_verified` | 17,277 | 17,315 |
| `contradicted` | 372 | **330** |
| `unverified` | 65 | 65 |
| no report | 116 | 116 |
| **total** | **31,354** | **31,354** |

Coverage is unchanged at **31,238 / 31,354 = 99.63%**; only grades moved.
`contradicted` fell by 42: **4** rows reached `verified` and **38** reached
`partially_verified`. No row moved up without a stated mechanism, and no check
was relaxed.

Of the 330 that stay red:

- **317** are legitimate readings the verifier should not credit — partial or
  reordered quotations, homographs, related inflections, surface by-forms,
  cross-verse or thematic citations, and five rows whose offending text an
  earlier verifier had already stripped.
- **11** are genuine model errors (wrong word, wrong number, wrong tense) that
  would need a prose rewrite, which this pass may not do.
- **2** are the flagged editorial rewrites awaiting approval.

That is the floor. It is not a target; it is what the evidence supports.

## What closed, and how

| Mechanism | Rows | Final grade |
| --- | ---: | --- |
| Oracle-attested token repair | 8 | 4 `verified`, 4 `partial` |
| Ellipsis frame rule (`aiv-22`) | 16 | `partial` |
| Evidenced form-index filing | 18 | `partial` |
| **total** | **42** | |

### 1. Token repairs (8 closed; 9 prose rows moved)

Each is a typographical slip where the model plainly intended the verse token
and the oracle carries the correct form. Nothing was reworded.

| Row | Correction | Grade |
| --- | --- | --- |
| 2 Corinthians 11:25 | `ἐραβδίσθην` → `ἐρραβδίσθην` | `verified` |
| Hebrews 9:19 | `ἐράντισεν` → `ἐρράντισεν` | `verified` |
| Matthew 24:3 | `σῆμεον` → `σημεῖον` | `verified` |
| Romans 1:21 | `εὐχαρίστησαν` → `ηὐχαρίστησαν` | `verified` |
| Luke 7:29 | `δικαίωσαν` → `ἐδικαίωσαν` | `partial` |
| 2 Kings 20:8 | `שְּׁלִִׁ֖י` → `הַ/שְּׁלִישִׁ֖י` | `partial` |
| Isaiah 58:9 | `יוֹטָה` → `מוֹטָה` | `partial` |
| Revelation 2:3 | `βάστασας` → `ἐβάστασας` | `partial` |

The four `partial` rows keep an independent claim that still does not pass;
the correction removed the lexical contradiction, not every defect. A ninth
row, **Hebrews 9:21**, received the same `ἐράντισεν` → `ἐρράντισεν` repair but
stays red on its quotation claim.

### 2. Ellipsis frame rule (`aiv-22`, 16 closed)

Models write a range or merism in a word-study headword with an ellipsis:
`מִן...עַד` (“from … to”), `יָצָא...בּוֹא`, `אִם...אִם`. Read as one surface,
the dots made a pseudo-token no dictionary index could file, so a true range
was graded `contradicted`. `lib/verification/extract.ts` now splits the
headword on `...`/`…` — the same principle as the existing slash delimiter —
checks each named word on its own, and drops a side that is a bound morpheme.
An absent side still contradicts, so a wrong member cannot hide behind the
notation. Regression coverage is `tests/verification/aiv-22-ellipsis.test.ts`
(4 tests), including the fail-closed case.

Closed to `partial`: 1 Chronicles 13:5, 1 Kings 15:16, 1 Samuel 14:44,
1 Samuel 15:7, 1 Samuel 25:21, 2 Chronicles 1:10, Amos 2:9, Deuteronomy 1:31,
Deuteronomy 31:2, Isaiah 34:16, Isaiah 66:23, Jeremiah 38:12, Jeremiah 42:6,
Jeremiah 50:16, Leviticus 26:46, Zephaniah 1:12.

Three ellipsis rows (**Hebrews 9:21, Ezekiel 27:31, Jeremiah 21:7**) stayed
red because an independent quotation claim also fails.

### 3. Evidenced form-index filings (18 closed)

`lexicon_forms_for` joins occurrences on the *normalized written form*. A
prefixed or differently pointed occurrence therefore does not index the bare
citation form a word study prints. In these rows the verse's own token proves
the model's entry, but a homograph elsewhere owned the bare form, so the
verifier attributed the claim to the other entry and called it false. Each
filing records the verse's own entry for that exact written form. The lookup
then returns two entries, and `corpusLexeme` answers `ambiguous` → `unresolved`
(weak check) → `partially_verified`. **This cannot produce `verified`**; it
only stops the verifier asserting a contradiction it cannot support.

| Row | Citation form | Filed entry | The verse token that proves it |
| --- | --- | --- | --- |
| Exodus 24:12 | `הוֹרֹתָֽם` | H3384 יָרָא | `לְ/הוֹרֹתָֽ/ם` (hiphil “teach”), not H2029 הָרָה |
| Exodus 28:20 | `מִלֻּאֹתָם` | H4396 מִלֻּאָה | `בְּ/מִלֻּאֹתָֽ/ם` (“settings”), not the verb H4390 |
| Exodus 39:13 | `מִלֻּאֹתָם` | H4396 מִלֻּאָה | same verse token |
| Joshua 17:18 | `בֵּרֵאתוֹ` | H1254 בָּרָא | `וּ/בֵרֵאתוֹ` (“cut it down”), not H7200 רָאָה |
| Habakkuk 2:13 | `יִגְעוּ` | H3021 יָגֵעַ | `וְ/יִיגְעוּ` (“grow weary”), not H5060 נָגַע |
| Isaiah 41:12 | `מַצּוּתֶךָ` | H4695 מַצּוּת | `מַצֻּתֶךָ` (“your strife”), not H4687 מִצְוָה |
| Jeremiah 25:3 | `אַשְׁכֵּם` | H7925 שָׁכַם | `אַשְׁכֵּים` (“rising early”), not H784 אֵשׁ |
| Job 29:13 | `רָנַן` | H7442 רוּן | `אַרְנִן` (“I will shout for joy”), not the noun H7444 |
| Isaiah 52:9 | `רָנַן` | H7442 רוּן | the verse's ringing-cry verb |
| Jeremiah 31:12 | `רָנַן` | H7442 רוּן | the verse's ringing-cry verb |
| Psalms 98:4 | `רָנַן` | H7442 רוּן | the verse's ringing-cry verb |
| Psalms 101:3 | `שִׂיט` | H7750 שׂוּט | `סֵטִים` (“those who swerve”), not H7885 שַׁיִט “oar” |
| 1 Kings 10:20 | `אֲרָיִם` | H738 אֲרִי | `אֲרָיִם` (“lions”), not the homograph H7311 רוּם |
| Psalms 122:7 | `חֵילֵךְ` | H2426 חֵל | `בְּ/חֵילֵךְ` (“your rampart”), not H2428 חַיִל |
| 1 Chronicles 20:6 | `הָרָפָא` | H7497 רָפָה | `לְ/הָרָפָא` (Rephaim), not H7495 רָפָא “heal” |
| 2 Samuel 15:11 | `תֻּמָּם` | H8537 תֹּם | `לְ/תֻמָּם` (“their integrity”), not the verb H8552 |
| Psalms 41:12 | `תֻּמִּי` | H8537 תֹּם | `בְּ/תֻמִּי` (“my integrity”), not the verb H8552 |
| Psalms 27:5 | `סֻכָּה` | H5520 סֹךְ | `בְּ/סֻכֹּה` (“his booth”), the by-form of H5521 |

The pointing-specific filing for Psalms 41:12 was needed because the existing
`תֻּמִּי` filing (Psalms 7:8) does not match the dagesh in this row's form.

## What stayed red (330)

| Primary reason | Rows | Why it does not pass |
| --- | ---: | --- |
| Partial quotation | 111 | Quotation skips intervening words; contiguity is the protected invariant (John 1:39) |
| Reordered quotation | 39 | The model uses the verse's words out of order; a verbatim quotation is an order claim |
| Related inflection / movable nu / by-form | 69 | Different tense, binyan, or spelling of the same lexeme; accepting it needs stem relaxation |
| Cross-verse, thematic, or grammatical citation | 41 | The prose names a word from an adjacent verse, a theme, a background label, or a construction |
| Homograph / form-index collision | 27 | The written form is genuinely ambiguous or filed under a duplicate number |
| Surface variant / orthographic slip | 20 | The model's spelling is not in the corpus index; no oracle-attested replacement |
| Genuine wrong word, number, or tense | 11 | The verse carries a different lexeme; closing needs a prose rewrite (not this pass) |
| Already stripped; contradiction retained | 5 | An earlier verifier removed the offending text; the grade is kept by design |
| Word absent from the verse | 4 | The quotation contains a word the verse does not carry at all |
| Textual variant | 1 | The model follows an edition the corpus does not store (1 Corinthians 2:1 `μαρτύριον`) |
| Flagged editorial rewrite | 2 | John 12:23 and Matthew 26:74 await approval; byte-identical |
| **total** | **330** | |

### Partial quotation (111)

The verifier requires a quotation to be contiguous, with the narrow frame
exceptions already in `aiv-11`/`aiv-18`. These 111 quotes drop particles,
conjunctions, relative clauses, or a whole clause, and are graded on what they
claim to reproduce. **35 of them are the John 1:39 cluster**, where the
protected `ὥρα δεκάτη` invariant depends on exactly this strictness. A prior
pass declined an ellipsis-tolerant quotation check for that reason; this pass
does not re-propose it.

Named examples: 1 Chronicles 24:5 (skips 2 words), 1 Chronicles 29:20 (skips
5), 1 John 5:13, 1 Kings 13:18, 1 Kings 20:17, 1 Kings 22:17.

### Reordered quotation (39)

The model quotes the verse's own words in a different order. That is a real
deviation from a verbatim quotation, and the verifier grades it `unresolved`/
`contradicted` rather than crediting it. Named examples: 1 Chronicles 5:25,
1 Kings 13:32, 1 Kings 15:29, 1 Kings 16:34, 1 Samuel 9:1.

### Related inflection / movable nu / by-form (69)

The model prints a bare form where the verse prints the same lexeme with
movable nu (`μεριμνῶσι` for `μεριμνῶσιν`, `πνεύμασι` for `πνεύμασιν`), a
different tense (`ἐπιβλέπητε` for `ἐπιβλέψητε`), a different binyan, or a
by-form. These are legitimate readings, but the only rule that would pass them
is stem relaxation, which also passes `ἀγαπάω` for `ἀγάπῃ`, `λέγω` for
`λόγος`, `τελώνης` for `τελώνιον`, and `τίθειται` for `τέθειται`. **Declined.**

### Cross-verse, thematic, or grammatical citation (41)

The prose names a word that is real but not the verse's token: a word from the
adjacent verse (Acts 13:38 citing v39's `δικαιωθῆναι`/`νόμῳ`; Acts 19:40
citing v39/41's `ἐκκλησία`; Ephesians 5:7 citing v8's `φῶς`/`τέκνα`),
a theological theme (`ψυχή` in 1 Corinthians 2:14, `λόγος` in 1 Peter 2:2,
`οἶκος` in 1 Timothy 5:8, `θλῖψις` in 2 Corinthians 1:6), a background label
(`μάγος`, `πύθων`), or a construction label (`μέν`/`δέ` in Hebrews 7:18/9:1).
These are legitimate citations; the verifier's job is the verse's text, not the
prose's topic.

### Homograph / form-index collision (27)

The bare written form belongs to more than one entry, or the corpus uses two
numbers for one lexeme. Named examples: Job 22:21 `תְּבוֹאָה` (noun) resolved
to the verb `בּוֹא`; 1 Kings 8:63 `חֲנָכָה` for `חֲנֻכָּה`; 2 Kings 6:24
`צָרַר`; 2 Samuel 10:4 and 1 Chronicles 19:4 `מַדְוֵהֶם`, where the corpus
links H4063 (whose own row's definition is “garment”) while the model's
`מַדְוֶה` is filed under H4064 (“disease”). That duplicate number is recorded
below, not remapped.

### Surface variant / orthographic slip (20)

Spelling slips and by-forms the form index does not carry: `μεριμνῶσι`,
`φαιλόνης`/`φελόνης`-shaped differences, `ἐράντισεν`-shaped augment variants
that were not the attested token. A pure factual substitution is allowed only
where the oracle attests the exact right form; nothing else was rewritten.

### Genuine wrong word, number, or tense (11)

| Row | The model says | The verse carries |
| --- | --- | --- |
| Acts 8:14 | `δεκται` (payload typo) | `δέδεκται` |
| Acts 20:5 | `προσελθόντες` (“approaching”) | `προελθόντες` (“going before”) |
| Acts 21:6 | `ἐνέβημεν` (“embarked”) | `ἀνέβημεν` (“went up”) |
| 2 John 1:12 | `μέλας` (“black”, adjective) | `μέλανος` (the noun `μέλαν`, “ink”) |
| Romans 13:12 | `ἀποβαλώμεθα` (“cast off”) | `ἀποθώμεθα` (“put off”) |
| Deuteronomy 9:12 | `סָרַר` H5637 (“rebel”) | `סָרוּ` H5493 (“turned aside”) |
| 2 Chronicles 20:10 | `סָרַר` H5637 | `סָרוּ` H5493 |
| Jeremiah 18:12 | `יוֹאַשׁ` | `נוֹאָשׁ` (niphal of H2976) |
| 1 Kings 2:22 | `מַמְלָכָה` H4467 (“kingdom”) | `מְלוּכָה` H4410 (“royalty”) |
| Psalms 73:12 | `הִשִּׂיגוּ` H5381 (“attained”) | `הִשְׂגּוּ` H7685 (“grown”) |
| Psalms 103:18 | `פקד` H6485 (root) | `פִּקֻּדָיו` H6490 (“his precepts”) |

These are real. They stay red; closing them would require rewording the prose,
which this pass may not do.

### Word absent from the verse (4)

The quotation contains a word the verse does not carry at all: Acts 11:12,
Isaiah 65:19, John 5:41, Romans 1:32. These are not partial quotations; the
claim adds a token the verse never prints.

### Already stripped (5)

1 Corinthians 16:1, John 1:10, John 1:20, John 1:34, John 1:35. An earlier
verifier removed the offending text (`λογεία`, `κτίζω`, `ὁμολόγησεν`,
`ἐκλεκτός`, `τῶν αὐτοῦ...μαθητῶν`), and the record keeps the contradiction
rather than restoring or silently re-crediting it. That is deliberate.

### Flagged editorial (2)

John 12:23 (`δοξασθῆναι` labelled a passive infinitive; the verse prints the
aorist passive subjunctive `δοξασθῇ`) and Matthew 26:74 (`καταθεματίζω` cited
for `καταθεματίζειν` plus a `κατά` prefix etymology, while the corpus files
the form under `καταναθεματίζω` and `κατά` is not a token of the verse). Both
await approval and are **byte-identical** in this pass. They are not described
as fixed.

## Rules declined

1. **Stem/cognate relaxation.** It would pass movable nu and tense variants,
   but also `ἀγαπάω`/`ἀγάπῃ`, `λέγω`/`λόγος`, `τελώνης`/`τελώνιον`, and
   `τίθειται`/`τέθειται`. The protected invariants are the reason the verifier
   is trustworthy.
2. **Ellipsis-tolerant quotation matching.** It would make the John 1:39
   `ὥρα δεκάτη` invariant pass. Declined, as in the prior pass.
3. **Bulk Strong's remap** for the H4063/H4064 duplicate. The numbers are
   shared by `bdb`, `tbesh`, `tbesg` and `strongs-h`; a bulk move would
   corrupt the reference works. Recorded instead.
4. **Filing a form the verse does not carry.** Every one of the 18 filings is
   anchored to the verse's own token. No filing was added merely to make a
   form resolvable.

## Invariants, green by name

`npx vitest run tests/verification/` → **23 files, 447 tests passed**.
`npx vitest run` → **228 files, 3,323 tests passed**. `npx tsc --noEmit` → 0.

The protected negatives were re-run **by name** and pass:

- ✓ `ἀγαπάω is not ἀγάπῃ` — with an empty index and with the corpus filing
  ἀγαπάω under G25 (`aiv-19-lemma.test.ts`)
- ✓ `λέγω is not λόγος`
- ✓ `τελώνης is not τελώνιον`
- ✓ `τίθειται generates nothing from the verbal lemma τίθημι`
- ✓ `φάρμακον is not a neuter cell of the adjective φάρμακος (G5333)`
- ✓ `Ephesians 3:20’s ἐκ is still absent from the quotation`
- ✓ `John 1:39’s ὥρα δεκάτη is still a quotation, not a lexical form`
- ✓ `rejects ἀγαπάω (verb, G25) when the verse carries ἀγάπῃ (noun, G26)`
- ✓ `rejects λέγω (G3004) when the verse carries λόγος (G3056)`
- ✓ `rejects τελώνης (G5057) when the verse carries τελώνιον (G5058)`
- ✓ `rejects the misspelling τίθειται where the verse prints τέθειται`
- ✓ `does not accept a cognate noun for a verb (ἀγάπη vs ἀγαπάω)`
- ✓ `does not accept a cognate verb for a noun (λόγος vs λέγω)`
- ✓ `does not accept a different lexeme from the same family (τελώνης vs τελώνιον)`

## Prose digest

Baseline **`ee3946c39f35ae8fb08f65aa2dcb9c09a94fee8b4b79f26a9166719cec3dcbeb`**
over **31,354** rows. Final
**`13206ce8bec177757b050948ea418443a5a0637fa9d6c29f64f3d6285fc7c3ae`** over
the same **31,354** rows. The move is exactly nine rows, each a pure token
substitution the oracle attests:

| Row | Id | Correction |
| --- | --- | --- |
| Luke 7:29 | `0d50a08e-4237-44e5-bca4-dfe5824709e8` | `δικαίωσαν` → `ἐδικαίωσαν` |
| 2 Kings 20:8 | `34970d89-dfdf-4c4c-bd62-348d3d9fbf78` | corrupted pointing → `הַ/שְּׁלִישִׁ֖י` |
| Hebrews 9:19 | `3bf649dd-89aa-485c-9626-03d53b1b9327` | `ἐράντισεν` → `ἐρράντισεν` |
| Revelation 2:3 | `4c49ce87-22d0-44b8-a7b9-f8b298840502` | `βάστασας` → `ἐβάστασας` |
| Matthew 24:3 | `61f5b879-7c22-40d1-a9c7-c8aec46da597` | `σῆμεον` → `σημεῖον` |
| Hebrews 9:21 | `a7768c4d-a090-4d19-8a26-8428b546c66c` | `ἐράντισεν` → `ἐρράντισεν` |
| Isaiah 58:9 | `b010b2dc-4c27-455f-abdb-1dd927098a78` | `יוֹטָה` → `מוֹטָה` |
| 2 Corinthians 11:25 | `b2fdcc29-627d-496b-bb1d-a43e866a8e47` | `ἐραβδίσθην` → `ἐρραβδίσθην` |
| Romans 1:21 | `c6628265-3c88-46bd-ab8c-68161fa2e888` | `εὐχαρίστησαν` → `ηὐχαρίστησαν` |

The 18 form-index filings and every regrade wrote only
`metadata.verification`/`updated_at`; the digest is unchanged by them.

## Corpus findings recorded, not repaired

The audit compared every mismatched claim against the verse's own tokens. Two
occurrence-level defects surfaced that this pass's write scope does not cover:

- **Isaiah 7:8** — the token `וּ/בְ/עוֹד` is linked to **H1157** (בַּעַד,
  “behind”) though the word is `בְּעוֹד` (“while”, H5750 עוֹד). The model's
  `בְּעוֹד` is right; the occurrence link is wrong. A corpus-import repair,
  not a filing.
- **2 Samuel 10:4 / 1 Chronicles 19:4** — `מַדְוֵיהֶם` (“their garments”) is
  linked to **H4063**, whose own row is lemmatised `מָ֫דוּ` but defined
  “garment”; the model's `מַדְוֶה` is filed under **H4064** (“disease”). This
  is a duplicate-number split for one lexeme. Do not bulk-remap: the numbers
  are shared with the reference works. Recorded for an editorial decision.

## Reproduction

```
npx tsx scripts/audit-contradiction-floor.ts        # full audit, writes /tmp/contradiction-floor.json
npx tsx scripts/aiv-12-regrade.ts --dry --all \
  --ids-file=/tmp/ids-index.json --json=/tmp/aiv-22-index-dry.json
npx vitest run tests/verification/
npx vitest run
npx tsc --noEmit
```

The regrade printed `model requests attempted: 0`; its `fetch` guard aborts on
any provider host, and the write path never imports the translation route.

## Disposition of all 372 pre-pass rows

| Reference | Status | Primary reason | Evidence |
| --- | --- | --- | --- |
| 1 Chronicles 13:5 | closed | Frame rule — partial (ellipsis) | range headword split on the ellipsis; each named word checked alone |
| 1 Chronicles 19:4 | red | Homograph / form-index collision | מַדְוֶה — the corpus files מַדְוֶה under מַדְוֶה (H4064), which no token of 1 Chronicles 19:4 carries |
| 1 Chronicles 20:6 | closed | Data repair — partial (form index) | filing added for the verse token's own entry; the lexeme becomes ambiguous, not false |
| 1 Chronicles 24:5 | red | Partial quotation (contiguity-protected) | שָׂרֵי הָאֱלֹהִים — quotation skips 2 word(s) of 1 Chronicles 24:5: קדש ושרי |
| 1 Chronicles 29:20 | red | Partial quotation (contiguity-protected) | יְהוָה אֱלֹהֵי אֲבֹתֵיהֶם — quotation skips 5 word(s) of 1 Chronicles 29:20: אלהיכם ויברכו כל הקהל ליהוה |
| 1 Chronicles 5:25 | red | Reordered quotation | אֱלֹהֵי אֲבוֹתֵיהֶם — quotation uses the words of 1 Chronicles 5:25 out of order |
| 1 Corinthians 12:25 | red | Surface variant / orthographic slip | μεριμνῶσι — the corpus files no written form μεριμνῶσι under any entry, and no token of 1 Corinthians 12:25 carries it |
| 1 Corinthians 16:1 | red | Already stripped; contradiction retained | an earlier verifier removed the offending text; the grade is retained by design |
| 1 Corinthians 2:1 | red | Textual variant (edition differs) | μαρτύριον — the corpus files μαρτύριον under μαρτύριον (G3142), which no token of 1 Corinthians 2:1 carries |
| 1 Corinthians 2:14 | red | Cross-verse, thematic, or grammatical citation | ψυχή — ψυχή is not a form or lemma in 1 Corinthians 2:14 |
| 1 Corinthians 6:3 | red | Related inflection (movable nu, tense, by-form) | μήτιγε — the corpus files no written form μήτιγε under any entry, and no token of 1 Corinthians 6:3 carries it |
| 1 Corinthians 6:9 | red | Related inflection (movable nu, tense, by-form) | εἰδωλολατρία — εἰδωλολατρία is not a form or lemma in 1 Corinthians 6:9 |
| 1 Corinthians 8:3 | red | Cross-verse, thematic, or grammatical citation | γνῶσις — γνῶσις is not a form or lemma in 1 Corinthians 8:3 |
| 1 John 5:13 | red | Partial quotation (contiguity-protected) | ζωὴν αἰώνιον — quotation skips 1 word(s) of 1 John 5:13: εχετε |
| 1 Kings 10:20 | closed | Data repair — partial (form index) | filing added for the verse token's own entry; the lexeme becomes ambiguous, not false |
| 1 Kings 13:18 | red | Partial quotation (contiguity-protected) | דְּבַר־יְהוָה — quotation skips 2 word(s) of 1 Kings 13:18: אלי בדבר |
| 1 Kings 13:32 | red | Reordered quotation | הָיָה הָיָה — quotation uses the words of 1 Kings 13:32 out of order |
| 1 Kings 15:16 | closed | Frame rule — partial (ellipsis) | range headword split on the ellipsis; each named word checked alone |
| 1 Kings 15:29 | red | Reordered quotation | דְּבַר יְהוָה — quotation uses the words of 1 Kings 15:29 out of order |
| 1 Kings 16:34 | red | Reordered quotation | דְּבַר יְהוָה — quotation uses the words of 1 Kings 16:34 out of order |
| 1 Kings 17:16 | red | Reordered quotation | דְּבַר יְהוָה — quotation uses the words of 1 Kings 17:16 out of order |
| 1 Kings 2:22 | red | Genuine wrong word or number | מַמְלָכָה — the corpus files מַמְלָכָה under מַמְלָכָה (H4467), which no token of 1 Kings 2:22 carries |
| 1 Kings 20:17 | red | Partial quotation (contiguity-protected) | וַיַּגִּידוּ לֵאמֹר — quotation skips 1 word(s) of 1 Kings 20:17: לו |
| 1 Kings 22:17 | red | Partial quotation (contiguity-protected) | אֵין רֹעֶה — quotation skips 1 word(s) of 1 Kings 22:17: להם |
| 1 Kings 4:11 | red | Partial quotation (contiguity-protected) | הָיְתָה לְאִשָּׁה — quotation skips 1 word(s) of 1 Kings 4:11: לו |
| 1 Kings 4:13 | red | Surface variant / orthographic slip | חַוּוֹת — the corpus files no written form חַוּוֹת under any entry, and no token of 1 Kings 4:13 carries it |
| 1 Kings 4:9 | red | Reordered quotation | בֵּית שֶׁ֫מֶשׁ — quotation uses the words of 1 Kings 4:9 out of order |
| 1 Kings 5:24 | red | Partial quotation (contiguity-protected) | עֲצֵי בְרוֹשִׁים — quotation skips 2 word(s) of 1 Kings 5:24: ארזים ועצי |
| 1 Kings 7:29 | red | Surface variant / orthographic slip | לוֹיוֹת — the corpus files no written form לוֹיוֹת under any entry, and no token of 1 Kings 7:29 carries it |
| 1 Kings 8:63 | red | Homograph / form-index collision | חֲנָכָה — the corpus files חֲנָכָה under חֲנֻכָּה (H2598), which no token of 1 Kings 8:63 carries |
| 1 Kings 8:7 | red | Related inflection (movable nu, tense, by-form) | סָכַךְ — the corpus files no written form סָכַךְ under any entry, and no token of 1 Kings 8:7 carries it |
| 1 Peter 2:2 | red | Cross-verse, thematic, or grammatical citation | λόγος — λόγος is not a form or lemma in 1 Peter 2:2 |
| 1 Peter 4:6 | red | Surface variant / orthographic slip | κριθῶσι — the corpus files no written form κριθῶσι under any entry, and no token of 1 Peter 4:6 carries it |
| 1 Samuel 11:1 | red | Partial quotation (contiguity-protected) | כָּרַת בְּרִית — quotation skips 1 word(s) of 1 Samuel 11:1: לנו |
| 1 Samuel 14:44 | closed | Frame rule — partial (ellipsis) | range headword split on the ellipsis; each named word checked alone |
| 1 Samuel 15:12 | red | Partial quotation (contiguity-protected) | מַצִּיב יָד — quotation skips 1 word(s) of 1 Samuel 15:12: לו |
| 1 Samuel 15:7 | closed | Frame rule — partial (ellipsis) | range headword split on the ellipsis; each named word checked alone |
| 1 Samuel 17:9 | red | Related inflection (movable nu, tense, by-form) | הִכָּנִי — the corpus files no written form הִכָּנִי under any entry, and no token of 1 Samuel 17:9 carries it |
| 1 Samuel 19:22 | red | Related inflection (movable nu, tense, by-form) | נָוִיּוֹת — the corpus files no written form נָוִיּוֹת under any entry, and no token of 1 Samuel 19:22 carries it |
| 1 Samuel 22:13 | red | Partial quotation (contiguity-protected) | שָׁאוֹל בֵּאלֹהִים — quotation skips 12 word(s) of 1 Samuel 22:13: למה קשרתם עלי אתה ובן ישי בתתך לו לחם וחרב ושאול לו |
| 1 Samuel 25:21 | closed | Frame rule — partial (ellipsis) | range headword split on the ellipsis; each named word checked alone |
| 1 Samuel 9:1 | red | Reordered quotation | בֶּן־יָמִין — quotation uses the words of 1 Samuel 9:1 out of order |
| 1 Timothy 4:1 | red | Related inflection (movable nu, tense, by-form) | πνεύμασι — the corpus files no written form πνεύμασι under any entry, and no token of 1 Timothy 4:1 carries it |
| 1 Timothy 4:3 | red | Related inflection (movable nu, tense, by-form) | ἐπεγνωκόσι — the corpus files no written form ἐπεγνωκόσι under any entry, and no token of 1 Timothy 4:3 carries it |
| 1 Timothy 5:8 | red | Cross-verse, thematic, or grammatical citation | οἶκος — οἶκος is not a form or lemma in 1 Timothy 5:8 |
| 2 Chronicles 1:10 | closed | Frame rule — partial (ellipsis) | range headword split on the ellipsis; each named word checked alone |
| 2 Chronicles 1:4 | red | Partial quotation (contiguity-protected) | נָטָה אֹהֶל — quotation skips 1 word(s) of 2 Chronicles 1:4: לו |
| 2 Chronicles 12:16 | red | Partial quotation (contiguity-protected) | וַיִּמְלֹךְ תַּחְתָּיו — quotation skips 2 word(s) of 2 Chronicles 12:16: אביה בנו |
| 2 Chronicles 18:16 | red | Partial quotation (contiguity-protected) | אֵין רֹעֶה — quotation skips 1 word(s) of 2 Chronicles 18:16: להן |
| 2 Chronicles 20:10 | red | Genuine wrong word or number | סָרַר — the corpus files סָרַר under סָרַר (H5637), which no token of 2 Chronicles 20:10 carries |
| 2 Chronicles 20:16 | red | Related inflection (movable nu, tense, by-form) | הִנֵּה — הִנֵּה is not a form or lemma in 2 Chronicles 20:16 |
| 2 Chronicles 20:17 | red | Partial quotation (contiguity-protected) | אַל תֵּחַ֔תּוּ — quotation skips 2 word(s) of 2 Chronicles 20:17: תיראו ואל |
| 2 Chronicles 23:3 | red | Partial quotation (contiguity-protected) | בֶּן־דָוִיד — quotation skips 7 word(s) of 2 Chronicles 23:3: המלך ימלך כאשר דבר יהוה על בני |
| 2 Chronicles 24:16 | red | Partial quotation (contiguity-protected) | עִם הָאֱלֹהִים וּבֵיתוֹ — quotation skips 6 word(s) of 2 Chronicles 24:16: המלכים כי עשה טובה בישראל ועם |
| 2 Chronicles 26:13 | red | Reordered quotation | עַל יָדָם — quotation uses the words of 2 Chronicles 26:13 out of order |
| 2 Corinthians 1:6 | red | Cross-verse, thematic, or grammatical citation | θλῖψις — θλῖψις is not a form or lemma in 2 Corinthians 1:6 |
| 2 Corinthians 1:7 | red | Related inflection (movable nu, tense, by-form) | κοινωνία — κοινωνία is not a form or lemma in 2 Corinthians 1:7 |
| 2 Corinthians 11:10 | red | Related inflection (movable nu, tense, by-form) | κλίμασι — the corpus files no written form κλίμασι under any entry, and no token of 2 Corinthians 11:10 carries it |
| 2 Corinthians 11:25 | closed | Data repair — verified | factual token substitution accepted by the oracle |
| 2 Corinthians 5:3 | red | Cross-verse, thematic, or grammatical citation | ἐνδύω — the corpus files no written form ἐνδύω under any entry, and no token of 2 Corinthians 5:3 carries it |
| 2 Corinthians 9:5 | red | Related inflection (movable nu, tense, by-form) | προκαταρτίσωσι — the corpus files no written form προκαταρτίσωσι under any entry, and no token of 2 Corinthians 9:5 carries it |
| 2 John 1:12 | red | Genuine wrong word or number | μέλας — the corpus files μέλας under μέλας (G3189), which no token of 2 John 1:12 carries |
| 2 Kings 20:8 | closed | Data repair — partial (token) | factual token substitution; an independent claim keeps it partial |
| 2 Kings 24:2 | red | Reordered quotation | דְבַר יְהוָה — quotation uses the words of 2 Kings 24:2 out of order |
| 2 Kings 6:24 | red | Homograph / form-index collision | צָרַר — the corpus files צָרַר under צָרַר (H6887), which no token of 2 Kings 6:24 carries |
| 2 Peter 1:14 | red | Cross-verse, thematic, or grammatical citation | σκηνάς — σκηνάς is not a form or lemma in 2 Corinthians 5:1 |
| 2 Peter 2:12 | red | Cross-verse, thematic, or grammatical citation | λόγος — λόγος is not a form or lemma in 2 Peter 2:12 |
| 2 Samuel 10:4 | red | Homograph / form-index collision | מַדְוֶה — the corpus files מַדְוֶה under מַדְוֶה (H4064), which no token of 2 Samuel 10:4 carries |
| 2 Samuel 15:11 | closed | Data repair — partial (form index) | filing added for the verse token's own entry; the lexeme becomes ambiguous, not false |
| 2 Samuel 15:23 | red | Partial quotation (contiguity-protected) | דֶּרֶךְ הַמִּדְבָּר — quotation skips 1 word(s) of 2 Samuel 15:23: את |
| 2 Samuel 18:3 | red | Partial quotation (contiguity-protected) | יָשִׂימוּ לֵב — quotation skips 1 word(s) of 2 Samuel 18:3: אלינו |
| 2 Samuel 20:15 | red | Homograph / form-index collision | צָרַר — the corpus files צָרַר under צָרַר (H6887), which no token of 2 Samuel 20:15 carries |
| 2 Samuel 21:16 | red | Reordered quotation | מִשְׁקַל קֵינוֹ — quotation uses the words of 2 Samuel 21:16 out of order |
| 2 Samuel 7:27 | red | Partial quotation (contiguity-protected) | מָצָא אֶת לִבּוֹ — quotation skips 1 word(s) of 2 Samuel 7:27: עבדך |
| 2 Thessalonians 3:7 | red | Cross-verse, thematic, or grammatical citation | ἄτακτος — the corpus files no written form ἄτακτος under any entry, and no token of 2 Thessalonians 3:7 carries it |
| 2 Timothy 1:18 | red | Cross-verse, thematic, or grammatical citation | διακονία — διακονία is not a form or lemma in 2 Timothy 1:18 |
| 2 Timothy 2:23 | red | Surface variant / orthographic slip | γεννῶσι — the corpus files no written form γεννῶσι under any entry, and no token of 2 Timothy 2:23 carries it |
| Acts 1:1 | red | Partial quotation (contiguity-protected) | ἤρξατο ποιεῖν τε καὶ διδάσκειν — quotation skips 2 word(s) of Acts 1:1: ο ιησουσ |
| Acts 10:41 | red | Related inflection (movable nu, tense, by-form) | μάρτυσι — the corpus files no written form μάρτυσι under any entry, and no token of Acts 10:41 carries it |
| Acts 10:44 | red | Related inflection (movable nu, tense, by-form) | ἐπέπεσε — the corpus files no written form ἐπέπεσε under any entry, and no token of Acts 10:44 carries it |
| Acts 11:12 | red | Word absent from the verse | οὐδὲν διέκρινεν — quotation is not in Acts 15:9 (1 word(s) absent) |
| Acts 12:20 | red | Partial quotation (contiguity-protected) | ὁ ἐπὶ τοῦ κοιτῶνος τοῦ βασιλέως — quotation skips 14 word(s) of Acts 12:20: ηρωδησ θυμομαχων τυριοισ και σιδωνιοισ ομοθυμαδον δε παρησαν προσ αυτον και πεισαντεσ βλαστον τον |
| Acts 13:10 | red | Related inflection (movable nu, tense, by-form) | μάγος — μάγος is not a form or lemma in Acts 13:10 |
| Acts 13:26 | red | Partial quotation (contiguity-protected) | οἱ φοβούμενοι τὸν θεόν — quotation skips 2 word(s) of Acts 13:26: εν υμιν |
| Acts 13:38 | red | Cross-verse, thematic, or grammatical citation | δικαιωθῆναι — the corpus files δικαιωθῆναι under δικαιόω (G1344), which no token of Acts 13:38 carries |
| Acts 15:26 | red | Reordered quotation | παραδεδωκόσι — the corpus files no written form παραδεδωκόσι under any entry, and no token of Acts 15:26 carries it |
| Acts 16:17 | red | Cross-verse, thematic, or grammatical citation | πύθων — πύθων is not a form or lemma in Acts 16:17 |
| Acts 17:4 | red | Cross-verse, thematic, or grammatical citation | κληρόω — κληρόω is not a form or lemma in Acts 17:4 |
| Acts 18:23 | red | Cross-verse, thematic, or grammatical citation | στηρίζων — the corpus files no written form στηρίζων under any entry, and no token of Acts 18:23 carries it |
| Acts 18:24 | red | Partial quotation (contiguity-protected) | δυνατὸς ἐν ταῖς γραφαῖς — quotation skips 1 word(s) of Acts 18:24: ων |
| Acts 19:21 | red | Partial quotation (contiguity-protected) | ἔθετο ἐν τῷ πνεύματι — quotation skips 2 word(s) of Acts 19:21: ο παυλοσ |
| Acts 19:34 | red | Partial quotation (contiguity-protected) | φωνὴ μία ἐκ πάντων — quotation skips 1 word(s) of Acts 19:34: εγενετο |
| Acts 19:40 | red | Cross-verse, thematic, or grammatical citation | ἐκκλησία — the corpus files ἐκκλησία under ἐκκλησία (G1577), which no token of Acts 19:40 carries |
| Acts 2:22 | red | Related inflection (movable nu, tense, by-form) | δυνάμεσι — the corpus files no written form δυνάμεσι under any entry, and no token of Acts 2:22 carries it |
| Acts 20:5 | red | Genuine wrong word or number | προσελθόντες — the corpus files προσελθόντες under προσέρχομαι (G4334), which no token of Acts 20:5 carries |
| Acts 20:6 | red | Related inflection (movable nu, tense, by-form) | ἐκπλεύσαμεν — the corpus files no written form ἐκπλεύσαμεν under any entry, and no token of Acts 20:6 carries it |
| Acts 21:33 | red | Related inflection (movable nu, tense, by-form) | ἁλύσεσι — the corpus files no written form ἁλύσεσι under any entry, and no token of Acts 21:33 carries it |
| Acts 21:6 | red | Genuine wrong word or number | ἀποσπάω — the corpus files no written form ἀποσπάω under any entry, and no token of Acts 21:6 carries it |
| Acts 23:18 | red | Homograph / form-index collision | νεανίαν — the corpus files νεανίαν under νεανίας (G3494), which no token of Acts 23:18 carries |
| Acts 23:7 | red | Homograph / form-index collision | σχίσμα — the corpus files σχίσμα under σχίσμα (G4978), which no token of Acts 23:7 carries |
| Acts 8:14 | red | Genuine wrong word or number | δέδεκται τὸν λόγον τοῦ θεοῦ — quotation skips 2 word(s) of Acts 8:14: η σαμαρεια |
| Acts 9:40 | red | Partial quotation (contiguity-protected) | θεὶς, προσηύξατο, ἐπιστρέψας, εἶπεν — quotation skips 6 word(s) of Acts 9:40: τα γονατα και προσ το σωμα |
| Acts 9:42 | red | Partial quotation (contiguity-protected) | ἐπίστευσαν ἐπὶ τὸν κύριον — quotation skips 1 word(s) of Acts 9:42: πολλοι |
| Amos 2:9 | closed | Frame rule — partial (ellipsis) | range headword split on the ellipsis; each named word checked alone |
| Amos 5:6 | red | Partial quotation (contiguity-protected) | בֵֽית אֵֽל — quotation skips 5 word(s) of Amos 5:6: יוסף ואכלה ואין מכבה לבית |
| Colossians 3:22 | red | Cross-verse, thematic, or grammatical citation | ὀφθαλμοδουλίαις — the corpus files no written form ὀφθαλμοδουλίαις under any entry, and no token of Colossians 3:22 carries it |
| Daniel 10:8 | red | Related inflection (movable nu, tense, by-form) | הוֹדִי — the corpus files no written form הוֹדִי under any entry, and no token of Daniel 10:8 carries it |
| Daniel 3:33 | red | Related inflection (movable nu, tense, by-form) | תִמְהוֹהִי — the corpus files no written form תִמְהוֹהִי under any entry, and no token of Daniel 3:33 carries it |
| Daniel 5:10 | red | Related inflection (movable nu, tense, by-form) | זִיוָיִךְ — the corpus files no written form זִיוָיִךְ under any entry, and no token of Daniel 5:10 carries it |
| Daniel 7:28 | red | Related inflection (movable nu, tense, by-form) | זִיוַי — the corpus files no written form זִיוַי under any entry, and no token of Daniel 7:28 carries it |
| Deuteronomy 1:31 | closed | Frame rule — partial (ellipsis) | range headword split on the ellipsis; each named word checked alone |
| Deuteronomy 21:4 | red | Partial quotation (contiguity-protected) | לֹ֣א יִזָּרֵ֑עַ — quotation skips 3 word(s) of Deuteronomy 21:4: יעבד בו ולא |
| Deuteronomy 31:15 | red | Reordered quotation | עַמּוּד עָנָן — quotation uses the words of Deuteronomy 31:15 out of order |
| Deuteronomy 31:2 | closed | Frame rule — partial (ellipsis) | range headword split on the ellipsis; each named word checked alone |
| Deuteronomy 7:13 | red | Partial quotation (contiguity-protected) | פְּרִי אַדְמָתֶךָ — quotation skips 2 word(s) of Deuteronomy 7:13: בטנך ופרי |
| Deuteronomy 9:12 | red | Genuine wrong word or number | סָרַר — the corpus files סָרַר under סָרַר (H5637), which no token of Deuteronomy 9:12 carries |
| Ecclesiastes 2:7 | red | Partial quotation (contiguity-protected) | הָיָה מִכֹּל — quotation skips 1 word(s) of Ecclesiastes 2:7: לי |
| Ephesians 2:9 | red | Cross-verse, thematic, or grammatical citation | καύχησις — καύχησις is not a form or lemma in Ephesians 2:9 |
| Ephesians 4:25 | red | Cross-verse, thematic, or grammatical citation | σῶμα — σῶμα is not a form or lemma in Ephesians 4:25 |
| Ephesians 4:7 | red | Cross-verse, thematic, or grammatical citation | δόματος — the corpus files no written form δόματος under any entry, and no token of Ephesians 4:7 carries it |
| Ephesians 5:33 | red | Cross-verse, thematic, or grammatical citation | φόβος — φόβος is not a form or lemma in Ephesians 5:33 |
| Ephesians 5:7 | red | Cross-verse, thematic, or grammatical citation | συνκοινωνέω — the corpus files no written form συνκοινωνέω under any entry, and no token of Ephesians 5:7 carries it |
| Ephesians 6:20 | red | Cross-verse, thematic, or grammatical citation | παρρησία — παρρησία is not a form or lemma in Ephesians 6:20 |
| Esther 1:19 | red | Reordered quotation | לֹא יַעֲבוֹר — quotation uses the words of Esther 1:19 out of order |
| Exodus 11:6 | red | Surface variant / orthographic slip | כְּמוֹהוּ — the corpus files no written form כְּמוֹהוּ under any entry, and no token of Exodus 11:6 carries it |
| Exodus 12:40 | red | Partial quotation (contiguity-protected) | שְׁלֹשִׁים וְאַרְבַּע מֵאוֹת — quotation skips 1 word(s) of Exodus 12:40: שנה |
| Exodus 14:10 | red | Partial quotation (contiguity-protected) | וַיִּשְׂאוּ אֶת־עֵינֵיהֶם — quotation skips 2 word(s) of Exodus 14:10: בני ישראל |
| Exodus 14:28 | red | Partial quotation (contiguity-protected) | לֹא נִשְׁאַר עַד אֶחָד — quotation skips 1 word(s) of Exodus 14:28: בהם |
| Exodus 15:2 | red | Related inflection (movable nu, tense, by-form) | אַנְוֵהוּ — the corpus files no written form אַנְוֵהוּ under any entry, and no token of Exodus 15:2 carries it |
| Exodus 16:24 | red | Reordered quotation | לֹא הִבְאִישׁ — quotation uses the words of Exodus 16:24 out of order |
| Exodus 21:29 | red | Homograph / form-index collision | יִשָּׁקֵל — the corpus files יִשָּׁקֵל under שָׁקַל (H8254), which no token of Exodus 21:29 carries |
| Exodus 24:12 | closed | Data repair — partial (form index) | filing added for the verse token's own entry; the lexeme becomes ambiguous, not false |
| Exodus 26:24 | red | Homograph / form-index collision | תאומים — the corpus files תאומים under תּוֹאָם (H8380), which no token of Exodus 26:24 carries |
| Exodus 28:20 | closed | Data repair — partial (form index) | filing added for the verse token's own entry; the lexeme becomes ambiguous, not false |
| Exodus 32:20 | red | Related inflection (movable nu, tense, by-form) | הִשְׁקָה — the corpus files no written form הִשְׁקָה under any entry, and no token of Exodus 32:20 carries it |
| Exodus 33:22 | red | Related inflection (movable nu, tense, by-form) | סָכַךְ — the corpus files no written form סָכַךְ under any entry, and no token of Exodus 33:22 carries it |
| Exodus 38:25 | red | Partial quotation (contiguity-protected) | שֶׁקֶל הַקֹּדֶשׁ — quotation skips 1 word(s) of Exodus 38:25: בשקל |
| Exodus 39:13 | closed | Data repair — partial (form index) | filing added for the verse token's own entry; the lexeme becomes ambiguous, not false |
| Exodus 40:21 | red | Related inflection (movable nu, tense, by-form) | סָכַךְ — the corpus files no written form סָכַךְ under any entry, and no token of Exodus 40:21 carries it |
| Exodus 5:7 | red | Partial quotation (contiguity-protected) | וְקֹשְׁשׁוּ תֶּבֶן — quotation skips 1 word(s) of Exodus 5:7: להם |
| Ezekiel 12:2 | red | Partial quotation (contiguity-protected) | עֵינַיִם לִרְאוֹת — quotation skips 1 word(s) of Ezekiel 12:2: להם |
| Ezekiel 12:7 | red | Partial quotation (contiguity-protected) | כְּלֵי גוֹלָה — quotation skips 2 word(s) of Ezekiel 12:7: הוצאתי ככלי |
| Ezekiel 16:16 | red | Partial quotation (contiguity-protected) | לֹ֥א יִהְיֶֽה — quotation skips 2 word(s) of Ezekiel 16:16: באות ולא |
| Ezekiel 18:7 | red | Partial quotation (contiguity-protected) | לַחְמוֹ יִתֵּן — quotation skips 1 word(s) of Ezekiel 18:7: לרעב |
| Ezekiel 22:28 | red | Partial quotation (contiguity-protected) | טָח֤וּ תָּפֵ֔ל — quotation skips 1 word(s) of Ezekiel 22:28: להם |
| Ezekiel 25:10 | red | Reordered quotation | בְּנֵי קֶדֶם — quotation uses the words of Ezekiel 25:10 out of order |
| Ezekiel 25:12 | red | Reordered quotation | נָקָם נָקָם — quotation uses the words of Ezekiel 25:12 out of order |
| Ezekiel 27:31 | red | Partial quotation (contiguity-protected) | מַר נֶ֖פֶשׁ מִסְפֵּ֥ד מָֽר — quotation uses the words of Ezekiel 27:31 out of order |
| Ezekiel 31:4 | red | Related inflection (movable nu, tense, by-form) | רָמַם — the corpus files no written form רָמַם under any entry, and no token of Ezekiel 31:4 carries it |
| Ezekiel 34:14 | red | Reordered quotation | הָרֵי מְרוֹם — quotation uses the words of Ezekiel 34:14 out of order |
| Ezekiel 36:4 | red | Partial quotation (contiguity-protected) | דְּבַר־יְהוִה — quotation skips 1 word(s) of Ezekiel 36:4: אדני |
| Ezekiel 44:9 | red | Partial quotation (contiguity-protected) | עֶרֶל בָּשָׂר — quotation skips 2 word(s) of Ezekiel 44:9: לב וערל |
| Ezra 1:7 | red | Partial quotation (contiguity-protected) | בֵית אֱלֹהָיו — quotation skips 7 word(s) of Ezra 1:7: יהוה אשר הוציא נבוכדנצר מירושלם ויתנם בבית |
| Ezra 6:7 | red | Partial quotation (contiguity-protected) | בֵּית דֵ֑ךְ — quotation skips 1 word(s) of Ezra 6:7: אלהא |
| Genesis 11:6 | red | Related inflection (movable nu, tense, by-form) | יָזַם — the corpus files no written form יָזַם under any entry, and no token of Genesis 11:6 carries it |
| Genesis 17:2 | red | Reordered quotation | מְאֹד מְאֹד — quotation uses the words of Genesis 17:2 out of order |
| Genesis 17:20 | red | Reordered quotation | מְאֹד מְאֹד — quotation uses the words of Genesis 17:20 out of order |
| Genesis 17:6 | red | Reordered quotation | מְאֹד מְאֹד — quotation uses the words of Genesis 17:6 out of order |
| Genesis 21:12 | red | Partial quotation (contiguity-protected) | יִקָּרֵא זָֽרַע — quotation skips 1 word(s) of Genesis 21:12: לך |
| Genesis 29:3 | red | Related inflection (movable nu, tense, by-form) | הִשְׁקָה — the corpus files no written form הִשְׁקָה under any entry, and no token of Genesis 29:3 carries it |
| Genesis 33:11 | red | Partial quotation (contiguity-protected) | יֵשׁ כֹּל — quotation skips 1 word(s) of Genesis 33:11: לי |
| Genesis 34:22 | red | Surface variant / orthographic slip | יוּאֹתוּ — the corpus files no written form יוּאֹתוּ under any entry, and no token of Genesis 34:22 carries it |
| Genesis 40:18 | red | Related inflection (movable nu, tense, by-form) | פִּתְרֹן — the corpus files no written form פִּתְרֹן under any entry, and no token of Genesis 40:18 carries it |
| Genesis 43:16 | red | Reordered quotation | טְבֹחַ טֶבַח — quotation uses the words of Genesis 43:16 out of order |
| Genesis 45:20 | red | Surface variant / orthographic slip | חֹ֖ס — the corpus files no written form חֹ֖ס under any entry, and no token of Genesis 45:20 carries it |
| Genesis 49:3 | red | Partial quotation (contiguity-protected) | יֶתֶר עָז — quotation skips 2 word(s) of Genesis 49:3: שאת ויתר |
| Habakkuk 1:6 | red | Related inflection (movable nu, tense, by-form) | מָהִיר — מָהִיר is not a form or lemma in Habakkuk 1:6 |
| Habakkuk 2:13 | closed | Data repair — partial (form index) | filing added for the verse token's own entry; the lexeme becomes ambiguous, not false |
| Hebrews 10:25 | red | Cross-verse, thematic, or grammatical citation | συναγωγή — συναγωγή is not a form or lemma in Hebrews 10:25 |
| Hebrews 11:15 | red | Cross-verse, thematic, or grammatical citation | μνημονεύουσιν — the corpus files no written form μνημονεύουσιν under any entry, and no token of Hebrews 11:15 carries it |
| Hebrews 13:5 | red | Cross-verse, thematic, or grammatical citation | φιλαργυρία — φιλαργυρία is not a form or lemma in Hebrews 13:5 |
| Hebrews 3:6 | red | Related inflection (movable nu, tense, by-form) | ἐάν — ἐάν is not a form or lemma in Hebrews 3:6 |
| Hebrews 4:11 | red | Partial quotation (contiguity-protected) | τῷ αὐτῷ ὑποδείγματι τῆς ἀπειθείας — quotation skips 2 word(s) of Hebrews 4:11: τισ πεση |
| Hebrews 5:2 | red | Surface variant / orthographic slip | ἀγνοοῦσι — the corpus files no written form ἀγνοοῦσι under any entry, and no token of Hebrews 5:2 carries it |
| Hebrews 7:18 | red | Related inflection (movable nu, tense, by-form) | δέ — δέ is not a form or lemma in Hebrews 7:18 |
| Hebrews 9:1 | red | Related inflection (movable nu, tense, by-form) | δέ — δέ is not a form or lemma in Hebrews 9:1 |
| Hebrews 9:19 | closed | Data repair — verified | factual token substitution accepted by the oracle |
| Hebrews 9:21 | red | Partial quotation (contiguity-protected) | σκεύη λειτουργίας — quotation skips 1 word(s) of Hebrews 9:21: τησ |
| Hebrews 9:23 | red | Related inflection (movable nu, tense, by-form) | κρείττοσι — the corpus files no written form κρείττοσι under any entry, and no token of Hebrews 9:23 carries it |
| Hosea 1:11 | red | Partial quotation (contiguity-protected) | בְּנֵי יִשְׂרָאֵל — quotation skips 2 word(s) of Hosea 1:11: יהודה ובני |
| Hosea 10:15 | red | Reordered quotation | רָעַ֣ת רָֽעַתְ — quotation uses the words of Hosea 10:15 out of order |
| Isaiah 14:3 | red | Related inflection (movable nu, tense, by-form) | רעז — the corpus files no written form רעז under any entry, and no token of Isaiah 14:3 carries it |
| Isaiah 19:20 | red | Reordered quotation | יְהוָה צְבָאוֹת — quotation uses the words of Isaiah 19:20 out of order |
| Isaiah 2:4 | red | Partial quotation (contiguity-protected) | לֹא יִלְמְדוּ — quotation skips 6 word(s) of Isaiah 2:4: ישא גוי אל גוי חרב ולא |
| Isaiah 21:4 | red | Partial quotation (contiguity-protected) | שָׂם לַחֲרָדָה — quotation skips 1 word(s) of Isaiah 21:4: לי |
| Isaiah 30:8 | red | Reordered quotation | עַ֖ד עַד עוֹלָֽם — quotation uses the words of Isaiah 30:8 out of order |
| Isaiah 34:16 | closed | Frame rule — partial (ellipsis) | range headword split on the ellipsis; each named word checked alone |
| Isaiah 35:8 | red | Reordered quotation | דֶּרֶךְ הַקֹּדֶשׁ — quotation uses the words of Isaiah 35:8 out of order |
| Isaiah 37:25 | red | Related inflection (movable nu, tense, by-form) | חָרַבְתִּי — the corpus files no written form חָרַבְתִּי under any entry, and no token of Isaiah 37:25 carries it |
| Isaiah 41:12 | closed | Data repair — partial (form index) | filing added for the verse token's own entry; the lexeme becomes ambiguous, not false |
| Isaiah 44:25 | red | Partial quotation (contiguity-protected) | מֵשִׁיב אָחוֹר — quotation skips 1 word(s) of Isaiah 44:25: חכמים |
| Isaiah 44:7 | red | Surface variant / orthographic slip | יַגִּידֶהָ — the corpus files no written form יַגִּידֶהָ under any entry, and no token of Isaiah 44:7 carries it |
| Isaiah 48:21 | red | Related inflection (movable nu, tense, by-form) | זָבוּ — the corpus files no written form זָבוּ under any entry, and no token of Isaiah 48:21 carries it |
| Isaiah 49:13 | red | Related inflection (movable nu, tense, by-form) | עֲנִיָּו — the corpus files no written form עֲנִיָּו under any entry, and no token of Isaiah 49:13 carries it |
| Isaiah 49:20 | red | Partial quotation (contiguity-protected) | צַר הַמָּקוֹם — quotation skips 1 word(s) of Isaiah 49:20: לי |
| Isaiah 50:5 | red | Partial quotation (contiguity-protected) | פָּתַח אֹזֶן — quotation skips 1 word(s) of Isaiah 50:5: לי |
| Isaiah 52:9 | closed | Data repair — partial (form index) | filing added for the verse token's own entry; the lexeme becomes ambiguous, not false |
| Isaiah 57:11 | red | Homograph / form-index collision | מֵעֹלָם — the corpus files מֵעֹלָם under מַ֫עַל (H4604), which no token of Isaiah 57:11 carries |
| Isaiah 57:7 | red | Reordered quotation | זָבַח זֶבַח — quotation uses the words of Isaiah 57:7 out of order |
| Isaiah 58:9 | closed | Data repair — partial (token) | factual token substitution; an independent claim keeps it partial |
| Isaiah 64:1 | red | Related inflection (movable nu, tense, by-form) | קָדַח — the corpus files no written form קָדַח under any entry, and no token of Isaiah 64:1 carries it |
| Isaiah 65:19 | red | Word absent from the verse | לֹא...עוֹד — quotation is not in Deuteronomy 28:32 (2 word(s) absent) |
| Isaiah 66:23 | closed | Frame rule — partial (ellipsis) | range headword split on the ellipsis; each named word checked alone |
| Isaiah 7:8 | red | Homograph / form-index collision | בְּעוֹד — the corpus files בְּעוֹד under עוֹד (H5750), which no token of Isaiah 7:8 carries |
| James 2:3 | red | Related inflection (movable nu, tense, by-form) | ἐπιβλέπητε — the corpus files no written form ἐπιβλέπητε under any entry, and no token of James 2:3 carries it |
| Jeremiah 11:11 | red | Partial quotation (contiguity-protected) | לֹא אֶשְׁמַע — quotation skips 6 word(s) of Jeremiah 11:11: יוכלו לצאת ממנה וזעקו אלי ולא |
| Jeremiah 16:13 | red | Partial quotation (contiguity-protected) | לֹֽא אֶתֵּ֥ן חֲנִינָֽה — quotation skips 1 word(s) of Jeremiah 16:13: לכם |
| Jeremiah 18:12 | red | Genuine wrong word or number | יוֹאַשׁ — the corpus files יוֹאַשׁ under יוֹאָשׁ (H3101), which no token of Jeremiah 18:12 carries |
| Jeremiah 18:18 | red | Related inflection (movable nu, tense, by-form) | נַכֵּהוּ — the corpus files no written form נַכֵּהוּ under any entry, and no token of Jeremiah 18:18 carries it |
| Jeremiah 2:11 | red | Partial quotation (contiguity-protected) | לֹא יוֹעִיל — quotation skips 5 word(s) of Jeremiah 2:11: אלהים ועמי המיר כבודו בלוא |
| Jeremiah 21:7 | red | Partial quotation (contiguity-protected) | לֹא יָחוּס...לֹא יַחְמֹל...לֹא יְרַחֵם — quotation uses the words of Jeremiah 21:7 out of order |
| Jeremiah 25:3 | closed | Data repair — partial (form index) | filing added for the verse token's own entry; the lexeme becomes ambiguous, not false |
| Jeremiah 27:18 | red | Partial quotation (contiguity-protected) | יְהוָה צְבָאוֹת — quotation skips 4 word(s) of Jeremiah 27:18: אתם יפגעו נא ביהוה |
| Jeremiah 30:16 | red | Related inflection (movable nu, tense, by-form) | שָׁסָה — the corpus files no written form שָׁסָה under any entry, and no token of Jeremiah 30:16 carries it |
| Jeremiah 31:12 | closed | Data repair — partial (form index) | filing added for the verse token's own entry; the lexeme becomes ambiguous, not false |
| Jeremiah 32:35 | red | Partial quotation (contiguity-protected) | לֹא עָלְתָה עַל לִבִּי — quotation skips 2 word(s) of Jeremiah 32:35: צויתים ולא |
| Jeremiah 34:17 | red | Related inflection (movable nu, tense, by-form) | זַעֲוָה — the corpus files no written form זַעֲוָה under any entry, and no token of Jeremiah 34:17 carries it |
| Jeremiah 37:17 | red | Reordered quotation | יֵשׁ דָּבָר מֵאֵת יְהוָה — quotation uses the words of Jeremiah 37:17 out of order |
| Jeremiah 38:12 | closed | Frame rule — partial (ellipsis) | range headword split on the ellipsis; each named word checked alone |
| Jeremiah 38:17 | red | Partial quotation (contiguity-protected) | יְהוָה צְבָאוֹת — quotation skips 1 word(s) of Jeremiah 38:17: אלהי |
| Jeremiah 39:1 | red | Homograph / form-index collision | צָרַר — the corpus files צָרַר under צָרַר (H6887), which no token of Jeremiah 39:1 carries |
| Jeremiah 39:10 | red | Partial quotation (contiguity-protected) | אֵין מְאוּמָה — quotation skips 1 word(s) of Jeremiah 39:10: להם |
| Jeremiah 42:19 | red | Reordered quotation | יָדַע יָדַע — quotation uses the words of Jeremiah 42:19 out of order |
| Jeremiah 42:6 | closed | Frame rule — partial (ellipsis) | range headword split on the ellipsis; each named word checked alone |
| Jeremiah 48:13 | red | Partial quotation (contiguity-protected) | בֵּית־אֵל — quotation skips 2 word(s) of Jeremiah 48:13: ישראל מבית |
| Jeremiah 5:14 | red | Partial quotation (contiguity-protected) | יְהוָה צְבָאוֹת — quotation skips 1 word(s) of Jeremiah 5:14: אלהי |
| Jeremiah 5:22 | red | Surface variant / orthographic slip | חוֹק — the corpus files no written form חוֹק under any entry, and no token of Jeremiah 5:22 carries it |
| Jeremiah 50:16 | closed | Frame rule — partial (ellipsis) | range headword split on the ellipsis; each named word checked alone |
| Jeremiah 50:44 | red | Surface variant / orthographic slip | רוֹעֶה — the corpus files no written form רוֹעֶה under any entry, and no token of Jeremiah 50:44 carries it |
| Jeremiah 51:25 | red | Partial quotation (contiguity-protected) | הַר שְׂרֵפָה — quotation skips 16 word(s) of Jeremiah 51:25: המשחית נאם יהוה המשחית את כל הארץ ונטיתי את ידי עליך וגלגלתיך מן הסלעים ונתתיך להר |
| Jeremiah 51:46 | red | Reordered quotation | מֹשֵׁל עַל מֹשֵׁל — quotation uses the words of Jeremiah 51:46 out of order |
| Jeremiah 7:34 | red | Partial quotation (contiguity-protected) | ק֣וֹל כַּלָּ֑ה — quotation skips 2 word(s) of Jeremiah 7:34: חתן וקול |
| Job 10:11 | red | Related inflection (movable nu, tense, by-form) | סָכַךְ — the corpus files no written form סָכַךְ under any entry, and no token of Job 10:11 carries it |
| Job 22:21 | red | Homograph / form-index collision | תְּבוֹאָה — the corpus files תְּבוֹאָה under תְּבוּאָה (H8393), which no token of Job 22:21 carries |
| Job 29:13 | closed | Data repair — partial (form index) | filing added for the verse token's own entry; the lexeme becomes ambiguous, not false |
| Job 38:7 | red | Related inflection (movable nu, tense, by-form) | רָעַן — the corpus files no written form רָעַן under any entry, and no token of Job 38:7 carries it |
| Joel 2:24 | red | Homograph / form-index collision | שָׁקָה — the corpus files שָׁקָה under רַבְשָׁקֵה (H7262), which no token of Joel 2:24 carries |
| John 1:10 | red | Already stripped; contradiction retained | an earlier verifier removed the offending text; the grade is retained by design |
| John 1:20 | red | Already stripped; contradiction retained | an earlier verifier removed the offending text; the grade is retained by design |
| John 1:34 | red | Already stripped; contradiction retained | an earlier verifier removed the offending text; the grade is retained by design |
| John 1:35 | red | Already stripped; contradiction retained | an earlier verifier removed the offending text; the grade is retained by design |
| John 1:39 | red | Partial quotation (contiguity-protected) | ὥρα δεκάτη — quotation skips 3 word(s) of John 1:39: δε ην ωσ |
| John 12:23 | red | Flagged editorial rewrite (awaiting approval) | δοξασθῆναι — δοξασθῆναι is not a form or lemma in John 12:23 |
| John 13:32 | red | Cross-verse, thematic, or grammatical citation | δόξα — δόξα is not a form or lemma in John 13:32 |
| John 15:15 | red | Cross-verse, thematic, or grammatical citation | φιλία — φιλία is not a form or lemma in John 15:15 |
| John 17:3 | red | Related inflection (movable nu, tense, by-form) | γινώσκωσι — the corpus files no written form γινώσκωσι under any entry, and no token of John 17:3 carries it |
| John 2:15 | red | Related inflection (movable nu, tense, by-form) | ἱερός — the corpus files no written form ἱερός under any entry, and no token of John 2:15 carries it |
| John 21:17 | red | Cross-verse, thematic, or grammatical citation | ἀγαπάω — ἀγαπάω is not a form or lemma in John 21:17 |
| John 5:11 | red | Related inflection (movable nu, tense, by-form) | κράββαττόν — the corpus files no written form κράββαττόν under any entry, and no token of John 5:11 carries it |
| John 5:33 | red | Related inflection (movable nu, tense, by-form) | μεμαρτύρηκε — the corpus files no written form μεμαρτύρηκε under any entry, and no token of John 5:33 carries it |
| John 5:41 | red | Word absent from the verse | παρ' ἀλλήλων — quotation is not in John 5:44 (1 word(s) absent) |
| John 5:45 | red | Cross-verse, thematic, or grammatical citation | κατήγωρ — κατήγωρ is not a form or lemma in John 5:45 |
| John 5:9 | red | Surface variant / orthographic slip | ἦρε — the corpus files no written form ἦρε under any entry, and no token of John 5:9 carries it |
| Joshua 10:16 | red | Related inflection (movable nu, tense, by-form) | חבה — the corpus files no written form חבה under any entry, and no token of Joshua 10:16 carries it |
| Joshua 15:25 | red | Reordered quotation | חָצוֹר חֲדַתָּה — quotation uses the words of Joshua 15:25 out of order |
| Joshua 17:18 | closed | Data repair — partial (form index) | filing added for the verse token's own entry; the lexeme becomes ambiguous, not false |
| Joshua 17:3 | red | Partial quotation (contiguity-protected) | לֹא הָיוּ בָּנִים — quotation skips 1 word(s) of Joshua 17:3: לו |
| Joshua 22:14 | red | Reordered quotation | בֵּית אָב — quotation uses the words of Joshua 22:14 out of order |
| Joshua 7:8 | red | Partial quotation (contiguity-protected) | הָפַךְ עֹרֶף — quotation skips 1 word(s) of Joshua 7:8: ישראל |
| Joshua 9:6 | red | Partial quotation (contiguity-protected) | כִּרְתוּ בְרִית — quotation skips 1 word(s) of Joshua 9:6: לנו |
| Judges 1:23 | red | Partial quotation (contiguity-protected) | בֵּֽיתְ־אֵל — quotation skips 2 word(s) of Judges 1:23: יוסף בבית |
| Judges 11:12 | red | Partial quotation (contiguity-protected) | מָה כִּי — quotation skips 2 word(s) of Judges 11:12: לי ולך |
| Judges 15:11 | red | Partial quotation (contiguity-protected) | כַּאֲשֶׁר עָשׂוּ כֵּן עָשִׂיתִי — quotation skips 1 word(s) of Judges 15:11: לי |
| Judges 18:29 | red | Related inflection (movable nu, tense, by-form) | וּלָם — וּלָם is not a form or lemma in Judges 18:29 |
| Judges 2:14 | red | Related inflection (movable nu, tense, by-form) | וַֽיִּתְּנֵ֞ — the corpus files no written form וַֽיִּתְּנֵ֞ under any entry, and no token of Judges 2:14 carries it |
| Judges 20:47 | red | Partial quotation (contiguity-protected) | סֶלַע רִמּוֹן — quotation skips 6 word(s) of Judges 20:47: הרמון שש מאות איש וישבו בסלע |
| Judges 20:8 | red | Partial quotation (contiguity-protected) | לֹא נָסוּר — quotation skips 4 word(s) of Judges 20:8: נלך איש לאהלו ולא |
| Lamentations 5:5 | red | Homograph / form-index collision | הֻנַח — the corpus files הֻנַח under יָנַח (H3240), which no token of Lamentations 5:5 carries |
| Leviticus 18:3 | red | Homograph / form-index collision | חֻקִּים — the corpus files חֻקִּים under חֹק (H2706), which no token of Leviticus 18:3 carries |
| Leviticus 19:26 | red | Partial quotation (contiguity-protected) | לֹא תְעוֹנֵנוּ — quotation skips 2 word(s) of Leviticus 19:26: תנחשו ולא |
| Leviticus 22:33 | red | Partial quotation (contiguity-protected) | לִהְיוֹת לֵאלֹהִים — quotation skips 1 word(s) of Leviticus 22:33: לכם |
| Leviticus 26:45 | red | Partial quotation (contiguity-protected) | לִהְיֹת לֵאלֹהִים — quotation skips 1 word(s) of Leviticus 26:45: להם |
| Leviticus 26:46 | closed | Frame rule — partial (ellipsis) | range headword split on the ellipsis; each named word checked alone |
| Leviticus 27:12 | red | Partial quotation (contiguity-protected) | בֵ֣ין רָ֑ע — quotation skips 2 word(s) of Leviticus 27:12: טוב ובין |
| Leviticus 8:26 | red | Partial quotation (contiguity-protected) | חַלַּת לֶחֶם שֶׁמֶן — quotation skips 3 word(s) of Leviticus 8:26: מצה אחת וחלת |
| Luke 1:10 | red | Partial quotation (contiguity-protected) | πᾶν τὸ πλῆθος τοῦ λαοῦ — quotation skips 1 word(s) of Luke 1:10: ην |
| Luke 10:15 | red | Cross-verse, thematic, or grammatical citation | καταβιβασθήσῃ — the corpus files no written form καταβιβασθήσῃ under any entry, and no token of Luke 10:15 carries it |
| Luke 11:8 | red | Related inflection (movable nu, tense, by-form) | φιλία — φιλία is not a form or lemma in Luke 11:8 |
| Luke 13:21 | red | Homograph / form-index collision | ἔκρυψεν — the corpus files ἔκρυψεν under κρύπτω (G2928), which no token of Luke 13:21 carries |
| Luke 2:25 | red | Partial quotation (contiguity-protected) | πνεῦμα ἅγιον — quotation skips 1 word(s) of Luke 2:25: ην |
| Luke 2:37 | red | Cross-verse, thematic, or grammatical citation | ἐλάτρευεν — the corpus files no written form ἐλάτρευεν under any entry, and no token of Luke 2:37 carries it |
| Luke 20:24 | red | Homograph / form-index collision | ἀποκριθέντες — the corpus files ἀποκριθέντες under ἀποκρίνομαι (G611), which no token of Luke 20:24 carries |
| Luke 23:51 | red | Partial quotation (contiguity-protected) | προσεδέχετο τὴν βασιλείαν τοῦ θεοῦ — quotation skips 2 word(s) of Luke 23:51: και αυτοσ |
| Luke 24:49 | red | Cross-verse, thematic, or grammatical citation | ἐξαποστέλλω — the corpus files no written form ἐξαποστέλλω under any entry, and no token of Luke 24:49 carries it |
| Luke 3:13 | red | Cross-verse, thematic, or grammatical citation | τελῶναι — τελῶναι is not a form or lemma in Luke 3:13 |
| Luke 3:23 | red | Partial quotation (contiguity-protected) | υἱὸς Ἰωσὴφ τοῦ Ἠλὶ — quotation skips 2 word(s) of Luke 3:23: ωσ ενομιζετο |
| Luke 7:17 | red | Partial quotation (contiguity-protected) | ὁ λόγος οὗτος περὶ αὐτοῦ — quotation skips 4 word(s) of Luke 7:17: εν ολη τη ιουδαια |
| Luke 7:29 | closed | Data repair — partial (token) | factual token substitution; an independent claim keeps it partial |
| Malachi 2:12 | red | Partial quotation (contiguity-protected) | יְהוָה צְבָאוֹת — quotation skips 10 word(s) of Malachi 2:12: לאיש אשר יעשנה ער וענה מאהלי יעקב ומגיש מנחה ליהוה |
| Mark 10:5 | red | Cross-verse, thematic, or grammatical citation | σύνταγμα — the corpus files no written form σύνταγμα under any entry, and no token of Mark 10:5 carries it |
| Mark 14:30 | red | Partial quotation (contiguity-protected) | σήμερον ταύτῃ τῇ νυκτί — quotation skips 1 word(s) of Mark 14:30: εν |
| Mark 3:4 | red | Homograph / form-index collision | ἀγαθοποιῆσαι — the corpus files ἀγαθοποιῆσαι under ἀγαθοποιέω (G15), which no token of Mark 3:4 carries |
| Mark 6:22 | red | Cross-verse, thematic, or grammatical citation | ἀρεσάσης — the corpus files no written form ἀρεσάσης under any entry, and no token of Mark 6:22 carries it |
| Mark 7:23 | red | Related inflection (movable nu, tense, by-form) | κοινός — κοινός is not a form or lemma in Mark 7:23 |
| Mark 8:17 | red | Partial quotation (contiguity-protected) | οὔπω νοεῖτε, οὐδὲ συνίετε, πεπωρωμένην ἔχετε τὴν καρδίαν — quotation skips 1 word(s) of Mark 8:17: ετι |
| Matthew 13:40 | red | Related inflection (movable nu, tense, by-form) | καίω — the corpus files no written form καίω under any entry, and no token of Matthew 13:40 carries it |
| Matthew 13:58 | red | Cross-verse, thematic, or grammatical citation | ἐσκανδαλίζοντο — ἐσκανδαλίζοντο is not a form or lemma in Matthew 13:58 |
| Matthew 15:30 | red | Partial quotation (contiguity-protected) | ἔρριψαν παρὰ τοὺς πόδας αὐτοῦ — quotation skips 1 word(s) of Matthew 15:30: αυτουσ |
| Matthew 18:10 | red | Related inflection (movable nu, tense, by-form) | βλέπουσι — the corpus files no written form βλέπουσι under any entry, and no token of Matthew 18:10 carries it |
| Matthew 19:11 | red | Surface variant / orthographic slip | χωροῦσι — the corpus files no written form χωροῦσι under any entry, and no token of Matthew 19:11 carries it |
| Matthew 2:16 | red | Surface variant / orthographic slip | πᾶσι — the corpus files no written form πᾶσι under any entry, and no token of Matthew 2:16 carries it |
| Matthew 20:20 | red | Cross-verse, thematic, or grammatical citation | παρά — the corpus files παρά under παρά (G3844), which no token of Matthew 20:20 carries |
| Matthew 22:40 | red | Partial quotation (contiguity-protected) | ὅλος ὁ νόμος καὶ οἱ προφῆται — quotation skips 1 word(s) of Matthew 22:40: κρεμαται |
| Matthew 23:5 | red | Related inflection (movable nu, tense, by-form) | μεγαλύνουσι — the corpus files no written form μεγαλύνουσι under any entry, and no token of Matthew 23:5 carries it |
| Matthew 23:6 | red | Surface variant / orthographic slip | φιλοῦσι — the corpus files no written form φιλοῦσι under any entry, and no token of Matthew 23:6 carries it |
| Matthew 24:3 | closed | Data repair — verified | factual token substitution accepted by the oracle |
| Matthew 26:74 | red | Flagged editorial rewrite (awaiting approval) | καταθεματίζω — the corpus files no written form καταθεματίζω under any entry, and no token of Matthew 26:74 carries it |
| Matthew 28:2 | red | Related inflection (movable nu, tense, by-form) | ἀπεκύλισε — the corpus files no written form ἀπεκύλισε under any entry, and no token of Matthew 28:2 carries it |
| Matthew 4:16 | red | Partial quotation (contiguity-protected) | λαὸς καθημένοις — quotation skips 9 word(s) of Matthew 4:16: ο καθημενοσ εν σκοτει φωσ ειδεν μεγα και τοισ |
| Matthew 5:5 | red | Related inflection (movable nu, tense, by-form) | κληρονομήσουσι — the corpus files no written form κληρονομήσουσι under any entry, and no token of Matthew 5:5 carries it |
| Nehemiah 1:2 | red | Homograph / form-index collision | שְׁאֵרִית — the corpus files שְׁאֵרִית under שְׁאֵרִית (H7611), which no token of Nehemiah 1:2 carries |
| Nehemiah 6:1 | red | Reordered quotation | לֹא נוֹתַר פָּרֶץ — quotation uses the words of Nehemiah 6:1 out of order |
| Numbers 14:34 | red | Related inflection (movable nu, tense, by-form) | תָּרָה — the corpus files no written form תָּרָה under any entry, and no token of Numbers 14:34 carries it |
| Numbers 21:35 | red | Partial quotation (contiguity-protected) | בִּלְתִּי הִשְׁאִֽיר שָׂרִ֑יד — quotation skips 1 word(s) of Numbers 21:35: לו |
| Numbers 27:17 | red | Partial quotation (contiguity-protected) | אֵין רֹעֶה — quotation skips 1 word(s) of Numbers 27:17: להם |
| Numbers 3:4 | red | Reordered quotation | פְנֵ֣י יְהוָ֡ה — quotation uses the words of Numbers 3:4 out of order |
| Numbers 32:41 | red | Surface variant / orthographic slip | חַוּוֹת — the corpus files no written form חַוּוֹת under any entry, and no token of Numbers 32:41 carries it |
| Numbers 32:9 | red | Related inflection (movable nu, tense, by-form) | נִיא — the corpus files no written form נִיא under any entry, and no token of Numbers 32:9 carries it |
| Numbers 35:27 | red | Partial quotation (contiguity-protected) | אֵין דָּם — quotation skips 1 word(s) of Numbers 35:27: לו |
| Numbers 6:6 | red | Homograph / form-index collision | נָזִיר — the corpus files נָזִיר under נָזִיר (H5139), which no token of Numbers 6:6 carries |
| Numbers 7:13 | red | Partial quotation (contiguity-protected) | שֶׁקֶל הַקֹּדֶשׁ — quotation skips 1 word(s) of Numbers 7:13: בשקל |
| Numbers 7:43 | red | Partial quotation (contiguity-protected) | שֶׁקֶל הַקֹּדֶשׁ — quotation skips 1 word(s) of Numbers 7:43: בשקל |
| Numbers 7:79 | red | Partial quotation (contiguity-protected) | שֶׁקֶל הַקֹּדֶשׁ — quotation skips 1 word(s) of Numbers 7:79: בשקל |
| Philippians 2:20 | red | Cross-verse, thematic, or grammatical citation | φρονέω — φρονέω is not a form or lemma in Philippians 2:20 |
| Proverbs 16:19 | red | Homograph / form-index collision | עֲנָוִים — the corpus files עֲנָוִים under עָנָו (H6035), which no token of Proverbs 16:19 carries |
| Proverbs 17:3 | red | Homograph / form-index collision | לֵב — the corpus files לֵב under לֵב (H3820), which no token of Proverbs 17:3 carries |
| Proverbs 3:34 | red | Homograph / form-index collision | עֲנָוִים — the corpus files עֲנָוִים under עָנָו (H6035), which no token of Proverbs 3:34 carries |
| Proverbs 31:31 | red | Related inflection (movable nu, tense, by-form) | יְהַלְלוּהָ — the corpus files no written form יְהַלְלוּהָ under any entry, and no token of Proverbs 31:31 carries it |
| Proverbs 6:2 | red | Homograph / form-index collision | נוקש — the corpus files נוקש under נָקַשׁ (H5367), which no token of Proverbs 6:2 carries |
| Psalms 101:3 | closed | Data repair — partial (form index) | filing added for the verse token's own entry; the lexeme becomes ambiguous, not false |
| Psalms 103:18 | red | Genuine wrong word or number | פקד — the corpus files פקד under פָּקַד (H6485), which no token of Psalms 103:18 carries |
| Psalms 122:7 | closed | Data repair — partial (form index) | filing added for the verse token's own entry; the lexeme becomes ambiguous, not false |
| Psalms 137:3 | red | Partial quotation (contiguity-protected) | שִׁיר צִיּוֹן — quotation skips 5 word(s) of Psalms 137:3: ותוללינו שמחה שירו לנו משיר |
| Psalms 144:13 | red | Reordered quotation | זַּ֗ן אֶ֫ל זַ֥ן — quotation uses the words of Psalms 144:13 out of order |
| Psalms 27:5 | closed | Data repair — partial (form index) | filing added for the verse token's own entry; the lexeme becomes ambiguous, not false |
| Psalms 38:11 | red | Related inflection (movable nu, tense, by-form) | חֶסֶד — חֶסֶד is not a form or lemma in Psalms 38:11 |
| Psalms 41:12 | closed | Data repair — partial (form index) | filing added for the verse token's own entry; the lexeme becomes ambiguous, not false |
| Psalms 41:9 | red | Partial quotation (contiguity-protected) | הִגְדִּיל עָקֵב — quotation skips 1 word(s) of Psalms 41:9: עלי |
| Psalms 66:4 | red | Reordered quotation | יזַמְּרוּ יְזַמְּר֖וּ — quotation uses the words of Psalms 66:4 out of order |
| Psalms 68:33 | red | Reordered quotation | שְׁמֵי שְׁמֵי — quotation uses the words of Psalms 68:33 out of order |
| Psalms 69:18 | red | Reordered quotation | קרבה...גאלה; פדני — quotation uses the words of Psalms 69:18 out of order |
| Psalms 73:12 | red | Genuine wrong word or number | הִשִּׂיגוּ — the corpus files הִשִּׂיגוּ under נָשַׂג (H5381), which no token of Psalms 73:12 carries |
| Psalms 80:14 | red | Related inflection (movable nu, tense, by-form) | כִּרְסֵם — the corpus files no written form כִּרְסֵם under any entry, and no token of Psalms 80:14 carries it |
| Psalms 85:8 | red | Reordered quotation | אֵל יְהוָה — quotation uses the words of Psalms 85:8 out of order |
| Psalms 98:4 | closed | Data repair — partial (form index) | filing added for the verse token's own entry; the lexeme becomes ambiguous, not false |
| Revelation 15:1 | red | Partial quotation (contiguity-protected) | σημεῖον μέγα καὶ θαυμαστόν — quotation skips 3 word(s) of Revelation 15:1: εν τω ουρανω |
| Revelation 17:16 | red | Related inflection (movable nu, tense, by-form) | μισήσουσι — the corpus files no written form μισήσουσι under any entry, and no token of Revelation 17:16 carries it |
| Revelation 18:12 | red | Reordered quotation | ξύλου θύϊνον — quotation uses the words of Revelation 18:12 out of order |
| Revelation 18:14 | red | Partial quotation (contiguity-protected) | οὐκέτι οὐ μὴ εὑρήσουσιν — quotation skips 1 word(s) of Revelation 18:14: αυτα |
| Revelation 2:3 | closed | Data repair — partial (token) | factual token substitution; an independent claim keeps it partial |
| Revelation 22:9 | red | Cross-verse, thematic, or grammatical citation | προσκύνησις — προσκύνησις is not a form or lemma in Revelation 22:9 |
| Revelation 5:10 | red | Related inflection (movable nu, tense, by-form) | βασιλεύουσιν — the corpus files no written form βασιλεύουσιν under any entry, and no token of Revelation 5:10 carries it |
| Revelation 9:21 | red | Related inflection (movable nu, tense, by-form) | φάρμακον — φάρμακον is not a form or lemma in Revelation 9:21 |
| Revelation 9:5 | red | Cross-verse, thematic, or grammatical citation | βασανισθῶσιν — the corpus files no written form βασανισθῶσιν under any entry, and no token of Revelation 9:5 carries it |
| Romans 1:21 | closed | Data repair — verified | factual token substitution accepted by the oracle |
| Romans 1:27 | red | Cross-verse, thematic, or grammatical citation | ἀκρασία — ἀκρασία is not a form or lemma in Romans 1:27 |
| Romans 1:32 | red | Word absent from the verse | μὴ μόνον — quotation is not in Romans 1:18 (2 word(s) absent) |
| Romans 13:12 | red | Genuine wrong word or number | ἀποβαλώμεθα — the corpus files no written form ἀποβαλώμεθα under any entry, and no token of Romans 13:12 carries it |
| Romans 15:23 | red | Homograph / form-index collision | ἱκανῶν — the corpus files ἱκανῶν under ἱκανός (G2425), which no token of Romans 15:23 carries |
| Romans 16:11 | red | Surface variant / orthographic slip | συγγενῆ — the corpus files no written form συγγενῆ under any entry, and no token of Romans 16:11 carries it |
| Romans 16:19 | red | Partial quotation (contiguity-protected) | σοφοὺς εἰς τὸ ἀγαθόν — quotation skips 2 word(s) of Romans 16:19: μεν ειναι |
| Romans 2:8 | red | Surface variant / orthographic slip | ἀπειθοῦσι — ἀπειθοῦσι is not a form or lemma in Romans 2:8 |
| Romans 3:26 | red | Homograph / form-index collision | ἀνοχῇ — the corpus files ἀνοχῇ under ἀνοχή (G463), which no token of Romans 3:26 carries |
| Romans 7:13 | red | Partial quotation (contiguity-protected) | μὴ γένηται — quotation skips 14 word(s) of Romans 7:13: γενοιτο αλλ η αμαρτια ινα φανη αμαρτια δια του αγαθου μοι κατεργαζομενη θανατον ινα |
| Romans 8:28 | red | Surface variant / orthographic slip | ἀγαπῶσι — the corpus files no written form ἀγαπῶσι under any entry, and no token of Romans 8:28 carries it |
| Ruth 1:13 | red | Partial quotation (contiguity-protected) | מַר מְאֹד֙ — quotation skips 1 word(s) of Ruth 1:13: לי |
| Ruth 4:15 | red | Partial quotation (contiguity-protected) | טוֹבָה מִשִּׁבְעָה בָּנִים — quotation skips 1 word(s) of Ruth 4:15: לך |
| Song Of Songs 1:15 | red | Related inflection (movable nu, tense, by-form) | הִנֵּה — הִנֵּה is not a form or lemma in Song Of Songs 1:15 |
| Titus 2:4 | red | Related inflection (movable nu, tense, by-form) | σωφρονίζωσι — the corpus files no written form σωφρονίζωσι under any entry, and no token of Titus 2:4 carries it |
| Zechariah 14:5 | red | Partial quotation (contiguity-protected) | גיא הרים — quotation skips 4 word(s) of Zechariah 14:5: הרי כי יגיע גי |
| Zephaniah 1:12 | closed | Frame rule — partial (ellipsis) | range headword split on the ellipsis; each named word checked alone |
| Zephaniah 2:2 | red | Partial quotation (contiguity-protected) | יוֹם יְהוָה — quotation skips 1 word(s) of Zephaniah 2:2: אף |

