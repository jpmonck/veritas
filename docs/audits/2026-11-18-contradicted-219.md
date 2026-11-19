# The contradicted set after `aiv-17`: classification and closure

> **Superseded by [`2026-11-19-wrong-form-citations.md`](2026-11-19-wrong-form-citations.md):** live `contradicted` is 134, not 193 (measured 2026-11-19, after its 12 corrections).

- **Scope:** the rows `cached_translations.metadata.verification.status` reports
  `contradicted` for, after the 2026-11-18 `aiv-16` pass and the `aiv-17` pass
  recorded here.
- **Question:** for each remaining row, is the *prose* wrong, or is the verifier
  wrong about the prose?
- **Cost of this audit: $0.00.** No model call. One zero-cost cache re-check
  (`scripts/aiv-12-regrade.ts`), which installs a `fetch` rail that aborts on a
  model host and recorded **0** model requests.
- **Prose untouched:** `cached_translations` prose digest
  `1a89950cc7e5b943c305e8d34e39935eaba19bdd7f22e99f5d937e73d7c560d7` over
  **31,354** rows, before and after the write. `prose_moved` on a written row:
  **0**. Only `metadata.verification` and `updated_at` moved.

## Bottom line

The brief's 219 is the count of **live-annotated** `contradicted` rows before
the `aiv-16` pass. Five more rows were `contradicted` only through an earlier
verifier's stored removals (1 Corinthians 16:1, John 1:10, 1:20, 1:34, 1:35),
so `aiv-16` ran over **224** candidates and closed **27**; **197** candidates
remained. This pass closed **4** more, leaving **193** — 188 of the brief's 219
plus the five provenance rows.

| | Rows |
| --- | ---: |
| Live-annotated `contradicted` rows before `aiv-16` (the brief's 219) | 219 |
| Provenance rows (earlier `stripped` records) | 5 |
| Candidates `aiv-16` ran over | 224 |
| **Closed by `aiv-16`** | **27** |
| **Closed by `aiv-17` (new bounded frame markers)** | **4** |
| **Still `contradicted`** | **193** |
| — of the brief's 219 | 188 |
| — provenance rows | 5 |

Of the 193, **51 are flagged for regeneration** at **$0.0022/row = $0.1122**,
which was **not spent**. The other 142 need no model: 75 are verifier/frame
gaps that no safe rule closes tonight, 38 are editorial naming choices, and 29
are lexicon or source-text data defects.

The 4 closed rows:

| Reference | Before | After | Why |
| --- | --- | --- | --- |
| Mark 5:20 | `contradicted` | `verified` | "(not here)" is an absence frame |
| Luke 12:20 | `contradicted` | `verified` | "vv.17-19" scopes the word to another verse |
| Acts 13:36 | `contradicted` | `partial` (grade `partially_verified`) | "(μέν in this verse, δέ in the next)" — elliptical scope |
| Matthew 16:9 | `contradicted` | `partial` (grade `partially_verified`) | the same `vv.` scope marker |

("Before"/"after" are the badge grades the regrade record reports; the stored
summary status is `partial` where the grade is `partially_verified`, per
`verificationStatusOf` in `lib/verification/index.ts`.)

Live check after the pass: `contradicted` **193**, `verified` 5,339, and the
four rows above read `verified`/`partial` at `aiv-17` in
`cached_translations.metadata.verification`.

## Bucket table (193 rows)

| Bucket | Rows | Repair | Spend |
| --- | ---: | --- | ---: |
| 1. Extractor/frame gap — code | 75 | `lib/verification/**`; the four closed tonight, the rest declined (see below) | $0 |
| 2. True editorial decision | 38 | acknowledgement policy; no prose change forced | $0 |
| 3. Transcription slip / genuine error | 51 | regenerate, or correct the form by hand | $0.1122 |
| 4. Lexicon misfiling / data defect | 29 | lexicon filing or source text; not the verifier's remit | $0 |
| **Total** | **193** | | |

The 51 in bucket 3 are the 46 live slips below plus the 5 rows still carrying an
earlier verifier's `stripped` record — 1 Corinthians 16:1 (2 removals),
John 1:10, John 1:20, John 1:34 (2), John 1:35. Those five are provenanced
`contradicted` on purpose: the text an earlier verifier removed is still
missing, so the row must not be re-badged by a re-check.

## What `aiv-17` changed

Three readings of frames the verifier already had, each written shorter or in
the plural. Every one only *withholds* a contradiction — none can make a claim
`supported`.

| Frame | Accepted before | Added | Row |
| --- | --- | --- | --- |
| absence | "is absent", "is not present", "not in this verse" | "(not here)" | Mark 5:20 |
| other verse | "in v.8", "verse 8" | "vv.17-19", bare "v.8" / "vv.9-10" | Luke 12:20, Matthew 16:9 |
| other verse | "in the next verse" | elliptical "in the next" at a clause boundary | Acts 13:36 |

`lib/verification/index.ts` reports `VERIFIER_VERSION = 'aiv-17'`.
`tests/verification/aiv-17-frames.test.ts` asserts all three, plus two negative
controls: "in the next **clause**" keeps its claim, and a plainly asserted word
keeps its claim.

The negative invariants still hold, re-asserted claim-by-claim by
`tests/verification/aiv-16-frames.test.ts` (18 verification files, 344 tests,
all green). Each is a statement about the *claim*, not the row: John 1:1 and
Matthew 9:9 are rows whose other claims verify, and the tests pin that the
specific lexical claim is still contradicted.

- `ἀγαπάω` ≠ `ἀγάπῃ` — Jude 1:21's claim stays contradicted (row `partial`);
- `λέγω` ≠ `λόγος` — John 1:1's claim stays contradicted (row `verified`);
- `τελώνης` ≠ `τελώνιον` — Matthew 9:9's claim stays contradicted (row
  `verified`);
- `τίθειται` ≠ `τέθειται` — Mark 15:47's claim stays contradicted, and the row
  is `contradicted` at `aiv-17` (it is a live slip below: the verse prints
  `τέθειται`);
- Ephesians 3:20's `ἐκ` stays contradicted (row `partial`).

## Bucket 1 — extractor/frame gap (75 rows, 4 closed, 71 open)

### 1a. Quote scope and multi-token word-study headers — 36 rows

Two deliberate boundaries hold these:

- **`COMPRESSED_CITATION_MAX_TOKENS = 3`.** A prose quotation whose words occur
  in the verse in order but not adjacently is `unresolved` only up to three
  tokens; longer spans are quotations and must be contiguous. Raising the cap
  would let a fabricated phrase pass because its words happen to occur
  somewhere. Declined.
- **`PROSE_FIELD` excludes `wordStudies[].word`.** A phrase in a word-study
  header is the study's subject, not a construction name — the John 1:39
  `ὥρα δεκάτη` case must stay contradicted because the verse reads
  `ὥρα ἦν ὡς δεκάτη`. Declined.
- **Unframed cross-reference binding.** Four quotes (`Acts 11:12`,
  `Isaiah 65:19`, `Romans 1:32`, `John 5:41`) are bound to the comparison
  citation the sentence names ("cf. Acts 15:9", "Deut 28:32") rather than the
  study verse. The 2026-11-17 triage recommended a containment rescue that
  returns `unresolved`, never `supported`. It is still unimplemented; I did not
  add it tonight because it changes a fail-closed boundary and needs its own
  regression suite, not a one-line widening.

Quote rows (36): 1 John 5:13 · 2 Chronicles 23:3 ·
Acts 1:1 · Acts 11:12 · Acts 12:20 · Acts 13:26 ·
Acts 18:24 · Acts 19:21 · Acts 19:34 · Acts 8:14 · Acts 9:40 · Acts 9:42 ·
Ezekiel 25:12 · Ezra 6:7 · Hebrews 4:11 · Hosea 1:11 · Isaiah 65:19 ·
John 1:39 · John 5:41 · Luke 1:10 · Luke 2:25 · Luke 23:51 · Luke 3:23 ·
Luke 7:17 · Mark 14:30 · Mark 8:17 · Matthew 15:30 · Matthew 22:40 ·
Psalms 41:9 · Psalms 68:33 · Psalms 69:18 · Psalms 85:8 · Revelation 15:1 ·
Revelation 18:14 · Romans 1:32 · Romans 16:19

### 1b. The verse's own lexeme named in another inflection — 35 rows

The prose writes a citation form (`χρόνοι`) or another case (`σπυρίδες`) where
the verse prints `χρόνους` / `σπυρίδας`. Linking them needs morphological
comparison, and the only available string rule — a shared stem — is exactly the
rule that would break `ἀγαπάω` ≠ `ἀγάπῃ`, `λέγω` ≠ `λόγος`,
`τελώνης` ≠ `τελώνιον` and `τίθειται` ≠ `τέθειται`. **Declined as unsafe.** The
verifier says, correctly, that the *written form* is not in the verse; the
model should print the verse's form.

Rows (35): 1 Thessalonians 5:1 · 2 Peter 1:14 · 2 Timothy 1:18 ·
2 Timothy 4:13 · Acts 1:7 · Acts 21:35 · Acts 21:38 ·
Acts 23:23 · Acts 4:11 · Acts 6:1 · Acts 9:7 · Ephesians 6:11 · Hebrews 13:2 ·
James 4:1 · Job 22:21 · John 12:23 · Jude 1:12 · Jude 1:15 · Judges 8:2 ·
Luke 11:43 · Luke 20:46 · Luke 21:5 · Mark 6:56 · Mark 8:8 · Matthew 9:23 ·
Matthew 13:13 · Matthew 16:10 · Matthew 17:26 · Matthew 18:34 · Matthew 25:27 ·
Numbers 17:7 · Psalms 89:9 · Revelation 9:21 · Revelation 17:1 ·
Romans 12:13

### 1c. Etymology and compound components — 4 rows

"The verb `πειθαρχεῖν` combines persuasion (`πείθω`) with rule (`ἄρχω`)"
(Acts 5:29), "intensifying `πλεονάζω` with `ὑπέρ`" (1 Timothy 1:14),
"combining `σύν` (with) and `παρακαλέω`" (Romans 1:12), and
"intensifying `νικάω` with `ὑπέρ`" (Romans 8:37). The extractor deliberately
does **not** treat "combines" or "intensifying" as derivation markers
(`extract.ts`, `DERIVATION_FRAME`): those sentences may name two words the verse
claims. Declined.

Etymology rows (4): Acts 5:29 · 1 Timothy 1:14 · Romans 1:12 · Romans 8:37

## Bucket 2 — true editorial decision (38 rows)

The prose names a *related lexeme or an interpretive category* rather than the
verse's word. The English is defensible; the Greek/Hebrew parenthetical is the
interpreter's term. Examples: `λόγος` for `λογικόν` (1 Peter 2:2), `σῶμα` for
`μέλη` (Ephesians 4:25), `φιλία` for `φίλος` (John 15:15), `χαίρειν` for `χάρις`
(Ephesians 1:2, Colossians 1:2), `ἀγαπάω` for the φιλέω/ἀγαπάω *dialogue*
(John 21:17), and `חֶסֶד` as a theological category (Psalms 38:11).

**There is no acknowledgement channel in the verifier.** No code reads an
`acknowledged` flag, and inventing an inert metadata key would not change the
badge. So these remain `contradicted`; this document is their acknowledgement,
and the recommended policy is either (a) a concept-label frame for
"the concept/theme of X (Υ)" or (b) prose that drops the foreign-language
parenthetical when it is not the verse's word. Both are decisions, not
mechanical fixes.

Rows (38): 1 Corinthians 2:14 · 1 Corinthians 6:9 · 1 Corinthians 7:5 ·
1 Corinthians 8:3 · 1 Peter 2:2 · 1 Timothy 5:8 · 2 Corinthians 1:6 ·
2 Corinthians 1:7 · 2 Peter 2:12 · Acts 10:15 · Acts 13:10 · Colossians 1:2 ·
Ephesians 1:2 · Ephesians 2:9 · Ephesians 4:10 · Ephesians 4:25 ·
Ephesians 5:33 · Ephesians 6:20 · Ezekiel 34:29 · Genesis 23:20 ·
Habakkuk 1:6 · Hebrews 10:20 · Hebrews 10:25 · Hebrews 13:5 · John 1:22 ·
John 5:39 · John 5:45 · John 13:32 · John 15:15 · John 21:17 · Luke 11:8 ·
Mark 7:23 · Matthew 13:58 · Philemon 1:11 · Philippians 2:20 ·
Psalms 38:11 · Revelation 22:9 · Song Of Songs 1:15

## Bucket 3 — transcription slip / genuine error (51 rows, $0.1122)

The asserted form is misspelled, hung on the wrong verse, or a quotation is
reordered. Each is a one-character or one-word defect with a correct gloss and,
usually, a correct transliteration. **Do not hand-write Scripture.** If these
are repaired, regenerate them.

| Reference | Defect in one line |
| --- | --- |
| 1 Corinthians 10:2 | `ἐβαπτίσαντο` for the verse's `ἐβαπτίσθησαν` |
| 1 Corinthians 10:5 | `ηὐδόκησεν` for `εὐδόκησεν` |
| 1 Corinthians 11:31 | `κρινόμεθα` (present) for the verse's `ἐκρινόμεθα` |
| 1 Corinthians 9:7 | `πομαίνω` for `ποιμαίνω` |
| 1 Peter 1:15 | `καθὼς… καὶ αὐτοί`; the verse reads `κατὰ… καὶ αὐτοί` |
| 2 Corinthians 4:16 | Greek quotation reordered |
| 2 Thessalonians 1:9 | `ὅστινες` for `οἵτινες` |
| 2 Thessalonians 2:4 | `σεβάσματ` for `σέβασμα` |
| 2 Timothy 2:21 | `ἐκκαθαίρῃ` for `ἐκκαθάρῃ` |
| 2 Timothy 4:17 | `ἐνεδυνάμωσέ` for `ἐνεδυνάμωσέν` |
| Acts 2:23 | `προσηπήξαντες` for `προσπήξαντες` |
| Acts 8:9 | `ἐξιστάντων` for the verse's `ἐξίσταντο` |
| Acts 12:19 | `διαστρίβω` for `διατρίβω` |
| Acts 13:19 | `κατακληρονόμησεν` for `κατεκληρονόμησεν` |
| Acts 16:4 | `παρεδίδωσαν` for `παρεδίδοσαν` |
| Acts 16:34 | `ἐξαγαγών`; the verse's verb is `ἀναγαγών` |
| Acts 19:9 | `ἐσκληρύνουν` for `ἐσκληρύνοντο` |
| Acts 22:6 | `περιέστραψεν` for `περιήστραψεν` |
| Acts 28:20 | mixed-script `περikeimai` |
| Deuteronomy 29:25 | Hebrew quotation reordered |
| Ephesians 6:16 | Greek quotation reordered |
| John 6:13 | `ἐπερρίσευσαν` for `ἐπερίσσευσαν` |
| John 7:14 | `ἐδίδωσκεν` for `ἐδίδασκεν` |
| John 8:2 | `ἐδίδωσκεν` for `ἐδίδασκεν` |
| John 8:4 | `κατείληπτη` for `κατελήφθη` |
| John 8:51 | Greek quotation reordered |
| John 15:4 | `μένατε` for `μείνατε` |
| John 19:3 | `ἐδίδωσαν` for `ἐδίδουν` |
| Luke 4:10 | `ἐντέλλεται` for `ἐντελεῖται` |
| Luke 12:17 | `διελογίζοτο` for `διελογίζετο` |
| Luke 20:10 | `δείρω` for `δέρω` |
| Luke 21:10 | Greek quotation reordered |
| Luke 23:56 | `ἑτοίμασαν` for `ἡτοίμασαν` |
| Mark 1:25 | `ἐξέλθα` for `ἔξελθε` |
| Mark 2:13 | `ἐδίδωσκεν` for `ἐδίδασκεν` |
| Mark 12:42 | `κοδράντες` for `κοδράντης` |
| Mark 13:4 | Greek quotation reordered |
| Mark 15:23 | `σμυρνισμένον` for `ἐσμυρνισμένον` |
| Mark 15:47 | `τίθειται` / `tithei` for `τέθειται` |
| Matthew 13:25 | `ἐπισπεῖραι` for `ἐπέσπειρεν` |
| Matthew 14:6 | `ὀρχήσατο` for `ὠρχήσατο` |
| Matthew 14:36 | `διασώθησαν` for `διεσώθησαν` |
| Matthew 26:2 | `παραδίδωται` for `παραδίδοται` |
| Matthew 26:74 | `καταθεματίζω` for `καταναθεματίζω` |
| Matthew 27:15 | `ἠθει` for `εἰώθει` |
| Titus 3:8 | `προΐσταμι` for `προΐστημι` |

Plus the five provenance rows listed in the bucket table:
1 Corinthians 16:1 · John 1:10 · John 1:20 · John 1:34 · John 1:35.

Subtotal: 51 × $0.0022 = **$0.1122**.

## Bucket 4 — lexicon misfiling / data defect (29 rows)

The prose is right; the corpus's form→entry index or the lexicon filing is not.
These fall outside the verifier's remit and are not prose defects.

| Reference | Defect in one line |
| --- | --- |
| 2 Corinthians 10:1, 2 Timothy 2:25, James 3:13 | `πραΰτης` filed under G4240 while the verse token is G4236 |
| Matthew 24:25 | `προεῖπον` filed under G4277 with no carrier |
| Numbers 34:4 | `עַצְמֹן`; the verse token is `עַצְמֹנָה` |
| Daniel 6:7 | `רְמָה` filed under Hebrew H7411; the verse verb is Aramaic |
| Luke 8:26 | `Γεργεσηνῶν` (Byzantine) vs the supplied `Γερασηνῶν` |
| James 2:3 | `ἐπιβλέπητε` vs the corpus edition's `ἐπιβλέψητε` |
| Luke 3:13 | `τελῶναι` attested in the verse but unresolvable in the index |
| Acts 1:18 | `λακέω` lemma absent (`ἐλάκησεν` is in the verse) |
| Acts 9:17 | `πίμπλημι` lemma absent (`πλησθῇς` is in the verse) |
| Acts 17:4 | `κληρόω` lemma absent (`ἐκληρώθησαν`) |
| Luke 2:37 | `ἐλάτρευεν`; no entry for the lemma surface |
| Mark 8:16 | `διελογίζομαι`; no entry for the lemma surface |
| Mark 15:7 | `στασιαστής`; no entry for the lemma surface |
| Luke 3:1 | `τετρααρχέω`; no entry for the lemma surface |
| Revelation 9:5 | `βασανισθῶσιν`; no entry (`βασανισμός` in the index) |
| Jude 1:14 | `προεφητεύω`; no entry for the lemma surface |
| 1 Corinthians 7:38, Matthew 24:38 | `γαμίζω`; no entry for the lemma surface |
| 1 Timothy 1:18 | `στρατεύω`; no entry for the lemma surface |
| 2 Thessalonians 3:7 | `ἄτακτος`; the verse has the adverb `ἀτάκτως` |
| Mark 2:9 | `κράβαττος`; the lemma entry is missing |
| Mark 5:15 | `λεγεῶνα`; the verse's loan form is `λεγιών` |
| Matthew 6:24, Luke 16:9 | `μαμωνᾶς`; no entry for the lemma surface |
| Matthew 6:7 | `βατταλογέω` vs the verse's `βαττολογήσητε` |
| Romans 1:27 | `ἄρσην`; no entry for the lemma surface |
| Acts 16:17 | `πύθων`; the proper-noun entry is missing |

## Rules considered and declined

| Candidate rule | Rows it would close | Decision |
| --- | ---: | --- |
| Stem/inflection match for lexical claims | ~33 | **Unsafe.** A shared stem is exactly what makes `ἀγαπάω`/`ἀγάπῃ`, `λέγω`/`λόγος` and `τελώνης`/`τελώνιον` match. Declined. |
| Lexicon headword → Strong's carrier test | 0 | Measured on all 181 live lexical claims: 53 resolve through `lexicon_forms_for`, but **none** of those entries is carried by the study verse. The model's lemma is almost always a different lexeme. Would have been safe, but closes nothing. |
| A2 policy (bound form → `unresolved`, never supported) | 0 | Same measurement: no asserted form resolves to an entry the verse carries. |
| Raise `COMPRESSED_CITATION_MAX_TOKENS` | ~21 | **Declined.** It would let a fabricated phrase pass as `unresolved` because its words occur somewhere; the three-token cap is deliberate. |
| Treat multi-token `wordStudies[].word` as containment | ~14 | **Declined.** It would let John 1:39's `ὥρα δεκάτη` pass; `PROSE_FIELD` excludes `word` fields on purpose. |
| "combines/intensifying" as derivation markers | 2 | **Declined.** The extractor documents why: those sentences can name two words the verse claims. |
| Acknowledgement flag for editorial rows | 38 | **Declined.** No acknowledgement channel exists, and adding one would let data silence a verifier that is designed to fail closed. |

The four short scope markers in `aiv-17` were the only bounded, provable rule
change available tonight. Everything else in the 193 is either prose that names
a word the verse does not carry, a data defect, or a boundary the verifier is
right to keep.

## Method

1. Read `docs/audits/2026-11-17-contradiction-triage.md`,
   `2026-11-18-neighbouring-verse-repair.md` and
   `2026-11-18-appended-source-text.md`; reused the documented class shapes.
2. Pulled the live contradicted annotations with Supabase MCP `execute_sql`
   (`project_id: quxkresmbyfgfzaemadj`), **not** `psql` (`POSTGRES_URL` is
   stale, `28P01`).
3. Re-ran the stored payloads through the current extractor and verifier with a
   read-only `/tmp` script that reuses `createSupabaseOracle` and
   `verifyAivTranslation` — same inputs as `scripts/aiv-12-regrade.ts` — and
   dumped every live claim with 130 characters of surrounding prose.
4. For each asserted form, asked the oracle whether the verse's own token list
   contains the form, the lemma, or a lexeme the corpus resolves to the verse's
   Strong's entry. That measurement is why the three candidate lexical rules
   close nothing.
5. Regraded with `node node_modules/tsx/dist/cli.mjs scripts/aiv-12-regrade.ts
   --ids-file=… --concurrency=8 --json=docs/audits/2026-11-18-aiv-17-regrade.json`
   (197 ids). Grade transitions: `contradicted → partially_verified` 2,
   `contradicted → verified` 2; `degradations 0`; `new_contradictions 0`;
   `model requests attempted 0`; `prose moved rows 0`. The record is
   `2026-11-18-aiv-17-regrade.json`.
6. `npx tsc --noEmit` (clean) and `npx vitest run` in the foreground:
   **203 files / 2,989 tests passed**, against a 201-file / 2,966-test baseline
   (the two new frame files add 2 files and 23 tests).

## Spend

**$0.00.** The only write was a cache re-check; it issued zero model requests,
and the prose digest is unchanged. If the 51 bucket-3 rows are regenerated
later, that is **51 × $0.0022 = $0.1122**; regenerating any other row would be
wasted money because the verifier does not read the prose differently.
