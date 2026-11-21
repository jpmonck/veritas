# Four lexicon filing repairs: `contradicted` 89 → 82

**Date:** 2026-11-21
**Verifier:** `aiv-19` (unchanged — no rule was added or altered)
**Cost:** $0.00 — **0 model requests attempted** in every run (the regrade rail
intercepts and refuses every model host; the claim audit refuses every host that
is not the Supabase project).
**Scope:** the four filed-form defects the 2026-11-21 passes left red. One
lemma repair and three audited form filings.

## Result

| Disposition | Rows |
| --- | ---: |
| Closed by a **data repair** (a lemma correction or a form filing) | **7** |
| Closed by a **verifier rule** | **0** |
| Left `contradicted` | **82** |

One lemma was corrected (`G5381`) and three forms were filed
(`φαιλόνης` → `G5341`, `λεγεῶνα` → `G3003`, `πραΰτης` → `G4236`). The seven
rows move as follows: **2 to `verified`, 5 to `partially_verified`, 0 new
contradictions**.

Live tally, measured before and after the write:

| | Before | After |
| --- | ---: | ---: |
| verified | 5,383 | **5,385** |
| partial | 4,509 | **4,514** |
| contradicted | 89 | **82** |
| unverifiable | 27 | 27 |
| no stored report | 21,346 | 21,346 |
| rows | 31,354 | 31,354 |

The prose digest is still
`300b663eca315de2a1f4b5fb432264486b9592a268cd86f1b78b4b7cda428dad` over 31,354
rows. **No prose column was written.** The only metadata that moved is
`verification` on the seven written rows (0 outside the written set).

## Why these are filing defects and not scholarly disagreements

A filing defect is a *form the corpus already has* that the index cannot reach,
or a lemma spelled differently from the reference work that authored the entry.
None of the four touches an occurrence row, a Strong's number, or a verse's
printed text. Each is justified from the reference work's own headword and the
verse token the row cites.

### 1. `G5381` — the lemma was misspelled `φιλονεξία`

| | |
| --- | --- |
| Rows | Hebrews 13:2 (`insights[1]` `φιλοξενία`), Romans 12:13 (`insights[2]` `φιλοξενία`) |
| Verse tokens | Heb 13:2 token 2 `φιλοξενίας` · N-GSF · G5381; Rom 12:13 token 7 `φιλοξενίαν` · N-ASF · G5381 |
| Reference work | TBESG heads `G5381` **`φιλοξενία`** ("hospitality", "love of strangers, hospitality: Rom.12:13, Heb.13:2"), derived from `φιλόξενος` |
| Filed lemma | `φιλονεξία` / `philonexia` — a ν/ξ transposition of that headword |

The occurrence rows and the definition ("hospitableness", from G5382
`φιλόξενος`) already name the right word; only the lemma string was wrong. The
repair is a guarded one-row `UPDATE` (`where lemma = 'φιλονεξία'`), so it is
idempotent and cannot overwrite a later editorial decision. `φιλονεξία`
appeared in no other table (checked `greek_words`, `word_study_entries`,
`lexicon_reference_entries`: 0 rows outside the one repaired).

**Outcome:** the form path matches the verse token's own lemma, so both rows
become `verified`. The live page `/lexicon/G5381` now renders `φιλοξενία`
(spot-checked on production, 200).

### 2. `φαιλόνης` → `G5341` (`φελόνης`)

| | |
| --- | --- |
| Row | 2 Timothy 4:13 (`insights[1]`) |
| Verse token | token 2 `φαιλόνην` · N-ASM · G5341 |
| Reference work | TBESG heads `G5341` **`φελόνης, φαιλόνης`**, and glosses 2Ti.4:13 as `φελόνης` **"(Rec. φαιλ-)"** |
| Written-form index | no occurrence prints `φαιλόνης`, so the asserted nominative was unreachable |

This is not a different word and not a spelling the corpus must accept: it is
the verse's own recension spelling, and the reference work names both forms
under one entry. A filing is the table's stated purpose — an audited,
individually justified mapping from an asserted form to the entry the corpus
files it under — and it is **unioned** with the index, so it cannot remove an
index answer.

**Outcome:** `partially_verified`. The form claim is now `unresolved` rather
than contradicted, with the sentence "the corpus files it under φελόνης
(G5341), which 2 Timothy 4:13 carries as φαιλόνην, so the claim is about the
verse under study and only its written form differs". It cannot be `supported`:
the verse does not spell the nominative.

### 3. `λεγεῶνα` → `G3003` (`λεγεών`)

| | |
| --- | --- |
| Row | Mark 5:15 (`wordStudies[2].word`) |
| Verse token | token 18 `λεγιῶνα` · N-ASF · G3003 |
| Reference work | TBESG heads `G3003` **`λεγεών`** with "λεγιών (Rec. -εών) ... Mrk.5:9, 15" |
| Corpus lemma | already `λεγεών` — the *filed* lemma is correct; only this case cell was unreachable, because no verse prints `λεγεῶνα` |

`λεγεῶνα` is the accusative singular of the corpus's own lemma, written in the
recension spelling the reference work records. Because the claim is a
**lexeme** assertion, the filing resolves the form to G3003, the entry's tokens
include `λεγιῶνα`, and the claim grades `supported`.
**Outcome:** `partially_verified`, with one residual `unresolved`
transliteration (`legeōna`, which cannot be compared because the verse spells
`λεγιῶνα`, not `λεγεῶνα`) — an honest partial, not a contradiction.

### 4. `πραΰτης` → `G4236` (`πρᾳότης`) — filed, and deliberately left ambiguous

| | |
| --- | --- |
| Rows | 2 Corinthians 10:1, 2 Timothy 2:25, James 3:13 |
| Verse tokens | `πραΰτητος` · N-GSF (2Co 10:1); `πραΰτητι` (2Ti 2:25); `πραΰτητι` (Jas 3:13) — all G4236 |
| Reference work | TBESG heads `G4236` **`πραότης`** and reads "πρᾳότης, πραότης, **see: πραΰτης** ... late form of πραοτης", listing 2Co.10:1, 2Ti.2:25, Jas.3:13 |
| G4240 | heads **`πραΰτης`** with the *same* duplicate entry, listing the same verses; its 2 NT occurrences are Gal 5:23 and Gal 6:1 |

The asserted form is a real word under **two** filed entries. That is a data
fact, not a thing to paper over: `lexicon_forms_for('greek', ['πραΰτης'])`
already answered `G4240` from the index, and the filing adds `G4236`, so the
union answers **both** and the verifier's `ambiguous` branch applies. The result
is `unresolved` with a weak check — never `supported`:

> the corpus files πραΰτης under more than one entry (πραΰτης (G4240);
> πρᾳότης (G4236)); the lexeme is not identifiable

**Why not remap:** a bulk Strong's remap is forbidden (`AGENTS.md`: the BDB,
TBESH, TBESG and Strong's-H works share the numbers), and the two rows are
distinct entries with distinct derivations. Filing the identity as ambiguous is
the only write that is true to both. **Outcome:** three rows
`contradicted → partially_verified`, none `verified`.

## The seven rows

| Reference | Before | After | Claim that moved |
| --- | --- | --- | --- |
| Hebrews 13:2 | contradicted | **verified** | `insights[1]` `φιλοξενία` → supported (the corpus lemma of `φιλοξενίας`) |
| Romans 12:13 | contradicted | **verified** | `insights[2]` `φιλοξενία` → supported |
| 2 Timothy 4:13 | contradicted | partially_verified | `insights[1]` `φαιλόνης` → unresolved (filed G5341, verse prints `φαιλόνην`) |
| Mark 5:15 | contradicted | partially_verified | `wordStudies[2].word` `λεγεῶνα` → supported (G3003 carries `λεγιῶνα` at token 18) |
| 2 Corinthians 10:1 | contradicted | partially_verified | `insights[1]` / `wordStudies[1].word` `πραΰτης` → unresolved (ambiguous) |
| 2 Timothy 2:25 | contradicted | partially_verified | `wordStudies[0].word` `πραΰτης` → unresolved (ambiguous) |
| James 3:13 | contradicted | partially_verified | `wordStudies[4].word` `πραΰτης` → unresolved (ambiguous) |

The two `verified` rows have no residual unresolved claim and no history. The
five `partial` rows carry a residual that is a true statement about the verse:
an unverifiable sense gloss (every row has those by design), the
`λεγεῶνα` transliteration, or the pre-existing split quotation in
2 Corinthians 10:1 (`αὐτὸς ἐγὼ Παῦλος`, with `δέ` between the words).

Eight further stored rows mention one of the four forms (1 Corinthians 4:8,
1 Peter 3:16, Ephesians 4:2, Ephesians 4:31, Galatians 5:23, James 1:21,
Luke 8:30, Mark 5:9). A dry re-grade over all eight found **no grade change**,
so no badge was stale and nothing was written for them.

## What is left in the 82

| Sound failure(s) on the row | Rows | What it is |
| --- | ---: | --- |
| `quote-occurrence` only | 35 | a quotation that elides words ("`σημεῖον μέγα καὶ θαυμαστόν`" for `… ἐν τῷ οὐρανῷ …`) |
| `lexical-form` only | 32 | related-lexeme, cross-reference and concept citations (Table B of the 2026-11-21 audit) |
| `lexical-lemma` only | 5 | 2 Thess 3:7 `ἄτακτος`, James 2:3 `ἐπιβλέπητε`, Rev 9:5 `βασανισθῶσιν`, Job 22:21 `תְּבוֹאָה`, Luke 2:37 `ἐλάτρευεν` |
| `lexical-form` + `lexical-lemma` | 4 | Acts 13:10 (`μάγος` + `εὐθεῖς`), John 12:23, John 21:17, Matthew 26:74 |
| `lexical-lemma` + `quote-occurrence` | 1 | Acts 8:14 (`δεκται`) |
| no live sound failure — a retained `stripped` record | 5 | John 1:10, 1:20, 1:34, 1:35, 1 Corinthians 16:1 |

The five retained-removal rows are not a stale badge: their payloads carry a
removal the *current* rules still justify, so `activeRemovals > 0` and the grade
is `contradicted` by design. They are the historical `stripped` provenance rows
the earlier passes recorded.

## Bucket B — the remaining `lexical-lemma` claims: none is a filing defect

Twelve claims across ten rows. Each was checked against the occurrence table and
the reference work; **none** has a filing that is wrong.

| Reference | Claim | What the verse carries | Disposition |
| --- | --- | --- | --- |
| Acts 13:10 | `εὐθεῖς` (`wordStudies[7].word`) | token `εὐθείας` · A-APF · G2117 `εὐθύς` | A case cell of the verse's own adjective, but the third-declension **-υς** class has no forward-generation arm. Adding one would not close the row (`μάγος` still fails), so it is not worth a new rule. **Leave red.** |
| Acts 8:14 | `δεκται` (`wordStudies[2].word`) | `δέδεκται` · V-RMI-3S · G1209 | `δεκται` is not a word in any entry — a payload typo for `δέδεκται`. Not a filing defect. **Leave red**; a one-word substitution is proposed, not applied (it is a regenerated payload's defect). |
| John 12:23 | `δοξασθῆναι` | `δοξασθῇ` · V-APS-3S · G1392 | Bucket D, below. **Leave red.** |
| John 21:17 | `ἀγαπάω` (`wordStudies[1].word`, `insights[0]`) | v. 17 has `φιλεῖς`/`φιλῶ` (G5368); `ἀγαπάω` is vv. 15–16 | A cross-verse citation the prose states explicitly ("Jesus asks twice with ἀγαπάω"). **Leave red.** |
| Matthew 26:74 | `καταθεματίζω` | `καταθεματίζειν` · V-PAN · G2653, filed under `καταναθεματίζω` | Bucket D, below. **Leave red.** |
| 2 Thessalonians 3:7 | `ἄτακτος` | `ἠτακτήσαμεν` · G812 `ἀτακτέω` | The prose names the pair "ἄτακτος/ἀτακτέω" — a cognate citation of the adjective for the verse's verb. **Leave red.** |
| James 2:3 | `ἐπιβλέπητε` | `ἐπιβλέψητε` · V-AAS-2P · G1914 | Same lemma, different tense (present subjunctive cited for the aorist). A verb paradigm generator is the only closure; see "declined" below. **Leave red.** |
| Revelation 9:5 | `βασανισθῶσιν` | `βασανισθήσονται` · V-FPI-3P · G928 | Same lemma, different tense, in a slashed study (`βασανισθῶσιν / βασανισμός`). **Leave red.** |
| Job 22:21 | `תְּבוֹאָה` | word 6 `תְּֽבוֹאַתְ/ךָ֥`, filed `HVqi3fs` · H935 · lemma `בּוֹא` | The study cites the noun (H8393); this corpus follows the BHSA parse of the token as the verb. A homograph disagreement, not a filing error to patch from a word study. **Leave red.** |
| Luke 2:37 | `ἐλάτρευεν` | `λατρεύουσα` · V-PAP-NSF · G3000 | Same lemma, different tense, and the prose prints the verse's form in parentheses. **Leave red.** |

## Bucket C — 32 related-lexeme rows: the frame rule was declined

The rule I considered, and why it cannot be made safe:

1. **"A parenthetical Greek word after an English gloss is a lexeme label, not
   a presence claim."** This is the shape of almost all 32 — *"shared reality
   (κοινωνία)"*, *"the household (οἶκος)"*, *"tax collectors (τελῶναι)"*. But it
   is **the same shape** as the 25 legitimate dictionary-form citations the
   `aiv-19` pass exists to accept: *"the marketplaces (ἀγοραί)"*, *"the robes
   (στολαί)"*. The two differ only in whether the cited word is the verse's own
   lexeme — which is exactly the fact the oracle reports. A rule broad enough
   to withhold the first group withholds the second, and would hide a genuinely
   wrong gloss (a study that wrote `(ἀγοραῖς)` for a verse that prints
   `ἀγορά`). **Declined.**
2. **"A grammatical-category label before the span (`the noun X`, `the verb
   X`) means the lexeme is named, not quoted."** `aiv-18` already withholds on
   the existing labels. Extending the label set covers exactly **one** row in
   the remainder (`Job 22:21`, "uses the noun תְּבוֹאָה") and is not reliable in
   general: "the noun ἀγάπη" is equally how a study reports a presence claim.
   Withholding removes a contradiction, which *raises* the row's badge — so a
   frame must be one where a correct citation could not be a presence claim.
   This one is not. **Declined.**
3. **A verb paradigm generator** (closes James 2:3, Luke 2:37, Rev 9:5, and
   possibly Acts 8:14). Refused: a verb has no case paradigm, the aorist and
   imperfect stems are not derivable from the lemma without principal parts,
   and the protected invariant `τίθειται ≠ τέθειται` exists precisely to keep
   a plausible-looking verb spelling from passing. Four prior passes declined
   this; a fifth should not add it for four rows. **Declined.**
4. **An ellipsis-tolerant quotation check** (would close most of the 35
   `quote-occurrence` rows). Refused: the protected invariant `John 1:39 ὥρα
   δεκάτη` is exactly a quotation that elides `ἦν ὡς`, and it must stay
   contradicted. Honouring elisions would make that invariant pass. **Declined.**
5. **Remapping a token's Strong's number to match a word study** (Job 22:21 →
   H8393; Acts 8:14's typo). Refused: `AGENTS.md` forbids bulk remaps, the
   reference works share the numbers, and the BHSA parse of `תְּבוֹאָתְךָ` as
   the verb is a defensible reading of a homograph. A word study does not
   outrank the occurrence filing. **Declined.**

## Bucket D — the two flagged rewrites, unchanged

Both rows are byte-identical to the stored payload. Neither can be repaired by
a token substitution.

### John 12:23 — `δοξασθῆναι` labelled a passive infinitive

`insights[2]` reads "the passive **infinitive** 'to be glorified'
(δοξασθῆναι)". The verse prints `δοξασθῇ`, aorist passive **subjunctive**.
Substituting the form alone leaves the sentence naming the wrong part of speech,
and `wordStudies[3].word` is also `δοξασθῆναι` while its definition is the
*active* "to render (or esteem) glorious".

**Proposed text (for approval, not applied):** "The passive **subjunctive** 'to
be glorified' (δοξασθῇ) implies divine agency…"; set `wordStudies[3].word` to
`δοξασθῇ` and reconcile the definition with the passive form.

### Matthew 26:74 — `καταθεματίζω` and the `κατά` etymology

Three fields cite `καταθεματίζω`; the verse prints `καταθεματίζειν`, which this
corpus files under the lemma `καταναθεματίζω`. `insights[0]` further says "its
intensive prefix κατά strengthens the cursing" — under the corpus's lemma the
compound is `κατα-να-θεματίζω`, and `κατά` is not a token of the verse.

**Proposed text (for approval, not applied):** replace all three citations with
`καταθεματίζειν`, drop the `κατά` prefix sentence, and state the lemma as
`καταναθεματίζω`.

## Verification

- `npx vitest run tests/verification/` — **20 files, 390 tests, all pass**.
  The protected invariants were re-run by name (**18 tests** across
  `aiv-11-frames`, `aiv-12-modes`, `aiv-16-frames`, `aiv-19-lemma`):
  `ἀγαπάω` ≠ `ἀγάπῃ`, `λέγω` ≠ `λόγος`, `τελώνης` ≠ `τελώνιον`,
  `τίθειται` ≠ `τέθειται`, `φάρμακον` vs the neuter cell of `φάρμακος`,
  Ephesians 3:20 `ἐκ`, and John 1:39 `ὥρα δεκάτη`.
- `npx tsc --noEmit` — clean.
- **Dry re-grade**, seven ids pinned: `contradicted -> verified` ×2,
  `contradicted -> partially_verified` ×5, `would move to contradicted: 0`,
  **model requests attempted: 0**.
- **Dry re-grade**, the eight other rows that mention a repaired form: no grade
  change on any of them, so no write.
- **Write re-grade**, seven ids pinned: `written: 7`, model requests attempted
  **0**, rows 31,354/31,354, prose digest before = after
  (`300b663e…`), `prose moved rows: 0`, `metadata moved rows: 7`,
  `metadata moved outside the written set: 0`, `needsRegeneration cleared: 0`.
- `npx vitest run` — **218 files, 3,162 tests, all pass** (the stated baseline,
  re-measured).

## Production check

| Route | Result |
| --- | --- |
| `/lexicon/G5381` | 200, renders `φιλοξενία` |
| `/lexicon/g5381` | 200, renders `φιλοξενία` |

No prose column changed, so the reader-facing insight text is byte-identical to
what it was before this pass; only the verification badge and its evidence line
change on the seven rows.

## Honest floor

**82.** Of those, **35** are partial quotations the verifier marks contradicted
on purpose (the `John 1:39` invariant), **32** are cross-word citations a
syntactic rule cannot tell from a wrong form, and **5** are historical
`stripped` payloads the current rules still justify. The remaining **10** are
genuine mismatches: two need editorial prose rewrites, and eight are a
tense/cognate/homograph citation outside any paradigm class the verifier can
certify. I am not able to take the number lower than 82 without adding one of
the five rules listed as declined, and each of those would either blind the
oracle or break a protected invariant. That is a finished answer, not a
partial one.

## Files

- **New:** `supabase/migrations/20261121120000_lexicon_filing_repairs.sql`
  (one guarded `UPDATE` on `greek_words`, three `INSERT … ON CONFLICT DO
  NOTHING` rows in `lexicon_form_filings`).
- **New:** this file.
- **No** code, test, schema-column or prose change. `lib/verification/**` is
  untouched, so the verifier stays at `aiv-19` and no regression test is owed.
- Reused: `scripts/aiv-12-regrade.ts`, `scripts/aiv-claim-audit.ts`.
- Session artifacts, not committed: `/tmp/contradicted-inventory.json`,
  `/tmp/aiv-filing-regrade.json`, `/tmp/veritas-filing-ids.json`.
