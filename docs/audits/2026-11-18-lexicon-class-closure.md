# Lexicon entry integrity: the class is closed at three rows

2026-11-18. Third pass after the H7462 gloss repair. Read-only audits
(`scripts/audit-lexicon-structural.ts`, `scripts/audit-lexicon-gloss-support.ts`),
then one proved migration. Production is `https://www.veritasapp.au`; project
`quxkresmbyfgfzaemadj`.

**Verdict.** Across 15,064 lexicon entries and 441,652 corpus tokens, exactly
three entries were inconsistent with the occurrences that cite them: H5868
(lemma overwritten with a neighbour's), H1113 and H783 (both `aramaic_words`
rows numbered onto a different word). All three are repaired. There is no
fourth entry of that class. The remaining flags are inflection, vocalisation,
Greek spelling variants and reference-work indirection; each is enumerated
below with the reason it is not a defect.

Every write is lexicon-only, except three verifier-ledger note strings inside
`cached_translations.metadata`. The prose digest of `cached_translations` is
**unchanged** at `897b1790…`, and the only metadata that moved is those three
notes, proved byte-for-byte by inverting them and re-hashing the whole table.

## Census

`audit-lexicon-structural.ts`, `docs/audits/2026-11-18-lexicon-structural.json`:

| entries | hebrew | greek | aramaic | total |
| --- | --- | --- | --- | --- |
| rows | 8,724 | 5,699 | 641 | **15,064** |

| check | examined | flagged | confirmed defect | disposition |
| --- | --- | --- | --- | --- |
| `lemma-vs-forms` — do the forms cited under the number cover the entry's lemma? | 15,064 (1,050 with no cited forms) | 402 (H 224 / G 141 / A 37) | 3 (H5868, H1113, H783) | 398 form-only triage: inflection, construct state, alternate vocalisation, Greek augment |
| `lemma-vs-reference` — is the entry's lemma one of the number's reference headwords? | 15,064 | 8 (H 2 / G 6) | 3 (the same rows) | 4 reference-only triage (Rekabite vs Rekah; `א/`; two Greek spelling pairs) |
| both fail (`confirmed`) | — | **4** | **3** | the 3 repaired; the other 4 are Greek spelling variants (below) |
| `number-split` — one H-number with two different lemmas | 641 aramaic rows | 2 → **0** | 2 (H1113, H783) | the other table's lemma now agrees; the residual 2 were the same name with different variant lists |
| `aramaic-unattested` — an `aramaic_words` row no Aramaic occurrence cites | 641 | 35 → **2** | 33 | 33 deleted, 2 catalog-only kept |
| `gloss-provenance` — is the head gloss the number's own? | 8,724 H + 641 A (Greek has no imported works) | 111 (4 borrowed, 31 ambiguous, 76 unsupported) | 1 (H8240, spelling) | the rest are single-token coincidences (below) |
| `place-name-on-inflecting-word` | the gloss flags above | **0** | 0 | — |

The `confirmed` rule is deliberately conjunctive: a row is convicted only when
the *written forms* under its number do not cover its lemma **and** its lemma is
not any reference headword for that number. That intersection is what keeps this
census actionable; either test alone flags hundreds of legitimate entries.

## Confirmed defects

### 1. H5868 `hebrew_words` — lemma replaced with a neighbour's word

| | before | after |
| --- | --- | --- |
| lemma | `עוֹנָה` | `עֲיָם` |
| transliteration | `o.nah` | `a.yam` |
| head gloss | `iniquities; heat` | `glow, strength` |

The number's only occurrence is Isaiah 11:15 `בַּ/עְיָ֣ם` (`bā'əyām`, "with
might / a scorching wind"). The row's `phonetic` was already `ah-yawm'`, the
phonetic of `עֲיָם` — the lemma, transliteration and definition had been
overwritten from `עוֹנָה` (H5771-adjacent, "iniquity"), and the gloss
`iniquities; heat` is that word's. Strong's and BDB both head H5868 with
`עֲיָם`, gloss "dubious; probably glow", usage "mighty". `frequency` stays 1.

No cached row cites H5868 and no cached prose contains `עוֹנָה` or
`iniquities; heat` in this verse's row (Isaiah 11:15, id `68538658…`), so there
is no prose payload to repair and no `needsRegeneration` stamp.

### 2. H1113 `aramaic_words` — spoils filed under Belshazzar's number

| | before | after |
| --- | --- | --- |
| lemma | `בִּזְבָּז` | `בֵּלְשַׁאצַּר` |
| transliteration | `bizbaz` | `be.le.shats.tsar` |
| head gloss | `spoil, plunder` | `Belshazzar` |
| part of speech | noun | noun (unchanged) |

All seven Aramaic occurrences under H1113 (Daniel 5, 7) write `בֵּלְשַׁאצַּר`.
The row described a different lexeme entirely, and because the table is the
language label a reader sees, the name was being presented as an Aramaic word
meaning "spoil". The Hebrew row was already correct; now both do. `frequency`
stays 7.

### 3. H783 `aramaic_words` — "to come" filed under Artaxerxes' number

| | before | after |
| --- | --- | --- |
| lemma | `אֲתָה` | `אַרְתַּחְשַׁשְׂתְּא` |
| transliteration | `atha` | `ar.tach.shash.te` |
| head gloss | `to come` | `Artaxerxes` |
| part of speech | verb | noun |

All six Aramaic occurrences under H783 (Ezra 4–7) write the emperor's name. The
verb "to come" already has its own correct row at **H858** (`אֲתָה`), which is
untouched; H783 was a duplicate lemma under the wrong number. `frequency` stays
6.

### 4. H8240 `hebrew_words` — head gloss misspelling (found while closing item 1)

`ash heep; hook` → `ash heap; hook`. The sense is the row's own (BDB: "probably
fire-places or ash-heaps … hook-shaped pegs, hooks"), but `heep` is not a word
and it was the misspelled token that made `audit-lexicon-gloss-support.ts`
classify the whole head as borrowed from H8510 (`תֵּל`, "mound, heap"). Fixing
the spelling moves the row from `borrowed` to `ambiguous`, where it belongs: the
tokens `ash`/`heap` are in both its own reference text and H8510's. No cached
row contains `ash heep`, so no prose moved. The row's transliteration
(`sha.phat`, from the reference headword `שָׁפָת`) is left alone: it is odd but
it is the reference work's own spelling of the number, not a provable
corruption.

### The 33 deleted `aramaic_words` rows

Every one was cited by zero Aramaic occurrences (`aramaic_occurrences` by id and
`aramaic_occurrence_union` by number), and each was one of:

- a lemma that is not any reference headword for its number — the same
  alphabetically shifted Aramaic import that produced H450 "Elijah" (H450 is
  Eliada) and H653 "darkness" (H653 is the Hebrew `אֲפֵלָה`, used in Hebrew
  verses); or
- a duplicate of the number's Hebrew entry, which carries the number's
  occurrences in Hebrew verses (H452 Elijah, H639 `אַף`, H693/694 `אָרַב`,
  H723 `אֻרְוָה`, …).

Removed: H1097, H1180, H443, H4432, H444–H452, H525, H570, H571, H639, H653,
H669, H693, H694, H723, H729, H731, H732, H736, H740, H769, H780–H782, H792,
H796 — 33 rows, 674 → 641. `aramaic_occurrences.aramaic_word_id` is
`on delete cascade`; none of the 33 had a child, and the delete carried a
`not exists` guard so a row that acquires a citation can never be removed by a
replay.

### The 2 kept `aramaic_words` rows

| number | lemma | why it stays |
| --- | --- | --- |
| H1751 | `דּוּק` | Aramaic "to shatter"; reference works head the number with it, zero Hebrew occurrences. The corpus tags Daniel 2:35 `דָּקוּ` as **H1855** (`דְּקַק`), so H1751 is catalog-only, not misfiled. |
| H2402 | `חַטָּאָה` | Aramaic "sin offering"; BDB heads the number with it and cites Ezra 6:17. The corpus tags that word **H2409** (`חֲטָאָה`), so H2402 is catalog-only. |

Deleting either would remove a number a reader can legitimately look up; keeping
them costs nothing because neither is reachable from an occurrence. This is the
distinction the `aramaic-unattested` check exists to make: zero citations alone
is not evidence of misfiling — a disagreeing headword or a Hebrew duplicate is.

## The three open items from the previous pass

### 1. `borrowed` 9 → 4 (not 7)

| entry | head gloss | verdict |
| --- | --- | --- |
| H450 *(was in `aramaic_words`)* | Elijah | **defect** — H450 is Eliada (`אֶלְיָדָע`), and the row had no Aramaic occurrence. Removed with the 33. |
| H653 *(was in `aramaic_words`)* | darkness, gloom | **defect** — H653 is the Hebrew `אֲפֵלָה`, used in Hebrew verses, no Aramaic occurrence. Removed with the 33. |
| H8240 | ash heep | **defect** — misspelling of "ash heap", which is also what caused the borrow verdict. Fixed (item 4 above); now `ambiguous`. |
| H2427 `חִיל` | agony | false positive — its own BDB gloss is "a writhing, anguish"; the token also occurs in H7661's text. |
| H2491 `חָלָל` | slain: killed | false positive — Strong's usage for the number is "kill, profane, slain"; the token also occurs under H5221 (`נכה`, "to strike"). |
| H4685 `מָצוֹד` | siegework | false positive — BDB heads `מָצוֹד` with gloss "siege-works". |
| H6282 `עָתָר` | worshiper | false positive — Strong's derivation: "incense … hence a worshipper". |

### 2. H450 / H653 in `aramaic_words`

Resolved by removal, not by rewriting. The truth per number: **H450 is
Eliada** (2 Samuel 5:16 and parallels, Hebrew, 4 occurrences) and **H653 is
`אֲפֵלָה`** "darkness" (Hebrew, Exodus 10:22 and parallels, 10 occurrences).
Both Hebrew rows are correct and were not touched. The `aramaic_words` rows
were import artefacts with zero Aramaic citations, so no reader was ever shown
the wrong language label from them — but they were reachable by number in the
catalog, which is enough to be a landmine. See the migration's delete list.

### 3. The verifier ledger's stale `beteqedharoim` citations

**Cleaned**, without touching grading. Three notes carried a transliteration
that no longer exists:

| row | reference | stale | now |
| --- | --- | --- | --- |
| `c950527c…` | Micah 5:6 | `(beteqedharoim, wrau)` | `(raah, wrau)` |
| `ceea9114…` | Psalms 80:13 | `(beteqedharoim, yirenna)` | `(raah, yirenna)` |
| `20882d0a…` | Daniel 5:30 | `(bizbaz, belsassar)` | `(beleshatstsar, belsassar)` |

Only the indexed value inside `note` changed: `grade`, `checked`/`matched`
counts, `claimId`s and the annotation arrays are identical, which the digest
proof below demonstrates mechanically. The third row is the same landmine for
H1113 that the first two are for H7462, so it was cleaned in the same pass
rather than left for the next audit to find.

## Digest proof

Baseline from `docs/audits/2026-11-18-lexicon-class-before.json`, after from
`…-after.json`, both over all 31,429 `cached_translations` rows (identity +
`original_text, transliteration, translation, insights::text, word_studies::text`
for prose; whole `metadata` document for the second digest):

```
translations:      31429 before, 31429 after
prose before:      897b179058151941d735720d163139f891c6c62c1dd556e4710d7ab7ebf82bb9
prose after:       897b179058151941d735720d163139f891c6c62c1dd556e4710d7ab7ebf82bb9   unchanged
metadata before:   0e3739354f908c853750c0ad1e61746870a73f6b17f3a7a56ebbc8953c0a362e
metadata after:    75c5bd9ea45b486794f431d62bb5beb8abc7fbdfcc774db28c2f52951d3d7c4a   moved
metadata reverted: 0e3739354f908c853750c0ad1e61746870a73f6b17f3a7a56ebbc8953c0a362e   matches before
```

The reverted digest is computed by taking the three rows above, replacing the
new citation span with the stale one in memory, and re-hashing the entire
table. It reproduces the before-digest exactly, so:

- no row other than those three changed metadata;
- inside those three, nothing but the citation span changed — not the grade,
  not the counts, not the annotation list.

`prove-lexicon-class-repair.ts --after` asserts all of this and exits non-zero
otherwise (`problems: []` in the after artefact).

No `needsRegeneration` stamp was required: no cached row carried any of the
three corrupted lemmas or glosses in prose. Probes for `עוֹנָה`,
`iniquities; heat`, `בִּזְבָּז`, `bizbaz`, `ash heep` return zero cached rows; the
five rows containing the string `אֲתָה` are the legitimate verb H858 and the
Hebrew `נִרְאֲתָה`/`רָאֲתָה`, checked line by line.

## Guard changes

`scripts/lib/lexicon-structural.ts`:

- `wordCorresponds` now falls back to exact bare letters when both sides reduce
  to an empty consonant skeleton. `hebrewConsonants` drops `א` and `ע` as
  silent, so H636 `אָע` ("wood", written `אָעָא` / `אָע` in Ezra) used to fail
  every comparison including against itself. The fallback is exact (`sameLetters`),
  not permissive: `אָע` still does not correspond to `אָעָא`.

`scripts/audit-lexicon-structural.ts`:

- `number-split` no longer flags a number whose two rows carry the same name
  with different variant lists (H1113 `בֵּלְשַׁאצַּר, בֵּלְשַׁאצַּר` vs
  `בֵּלְשַׁאצַּר`). A name shared by the Hebrew and Aramaic tables is correct,
  not a split.

`tests/scripts/lexicon-structural.test.ts`: +3 tests (20 total) pinning the
all-guttural fallback, that the fallback does not cross `אָע`/`אָעָא`, that
H636's Ezra forms are covered, and that `sameLetters` ignores vocalisation only.

## Residual flags, and why they are not defects

- **Confirmed (4, Greek).** G1600 `ἐκπετάννυμι` cited by the aorist
  `ἐξεπέτασα`; G2276 `ἥττον` cited by `ἧσσον` (Attic/Ionic spellings of the
  same comparative); G5441 `φύλαξ` cited by `φύλακές`/`φύλακας` (singular vs
  plural); G964 `Βηθεσδά` cited by `Βηθζαθά` (the John 5:2 textual variant,
  Bethzatha). Three of the four also disagree with TBESG's headword, because
  TBESG itself carries a variant (`ἐκπετάζω`, `ἥσσων`, `Βηθζαθά`) or, for
  G5441, the neighbouring φυλακτήριος. The rows are the standard Strong's
  lemmas and the forms are their own inflections; a structural matcher cannot
  and should not equate the Bethzatha spelling, so these four stay visible as
  triage rather than being silenced.
- **Reference-only (4).** H7397 `רֵכָבִי` (Rechabite gentilic) vs BDB's `רֵכָה`
  (the town); H9019 `/׆` (a punctuation pseudo-entry); G1284 `διαῤῥήσσω` /
  G2274 `ἡττάω` (spelling pairs again).
- **Form-only (398).** Inflection and vocalisation: construct states, suffixed
  plurals, Greek augments. The reference check passes for every one.
- **No cited forms (1,050).** Numbers with a reference entry but no tokenized
  occurrence (catalog words, `H9010–H9019` punctuation).
- **`ambiguous` 31 / `unsupported` 76.** Single-token gloss matches in another
  number's reference text. The five checked by hand tonight (H2427, H2491,
  H4685, H6282 plus H8240 before its typo fix) were all the number's own
  wording; a single English word such as "agony" is not evidence of borrowing.

## Reproduction

```
node --env-file=.env.local node_modules/tsx/dist/cli.mjs scripts/audit-lexicon-structural.ts
node --env-file=.env.local node_modules/tsx/dist/cli.mjs scripts/audit-lexicon-gloss-support.ts
node --env-file=.env.local node_modules/tsx/dist/cli.mjs scripts/prove-lexicon-class-repair.ts --after
```

Repairs: `supabase/migrations/20261118040000_lexicon_class_closure.sql` and
`20261118050000_h8240_head_gloss_spelling.sql`, both idempotent and guarded by
the old value.

Tests: `npx tsc --noEmit` clean; `npx vitest run` — 201 files, 2,944 tests
passed (baseline at the start of this pass: 200 files, 2,911 tests; other
workers added one file and 30 tests while this pass ran).
