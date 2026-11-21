# Remaining wrong-form citations: 0 corrections, 59 legitimate citations, 2 flagged

**Date:** 2026-11-21
**Verifier:** `aiv-18`
**Cost:** $0.00 — **0 model requests attempted** (the regrade rail intercepted every
fetch; no `/api/translation/ai` call was made).
**Scope:** the 61 `cached_translations` rows that carry a **sound** `lexical-form`
annotation and no historical `stripped` record — the residue of
[`2026-11-21-badge-honesty.md`](2026-11-21-badge-honesty.md).

## Result

| Disposition | Rows |
| --- | ---: |
| Corrected deterministically | **0** |
| Legitimate dictionary-form citation (same lexeme, different inflection) | **25** |
| Legitimate related-lexeme / cross-reference / concept citation | **32** |
| Legitimate exact lemma citation | **2** |
| Flagged: a bare token substitution cannot repair the card | **2** |
| **Total** | **61** |

**Legitimate non-defects: 59** (25 dictionary-form + 32 related-lexeme /
cross-reference / concept + 2 exact lemma). **Corrected: 0. Flagged: 2.**

**Live `contradicted` rows: 114 — unchanged.** No prose column and no `metadata`
column was written. Because there are zero corrected tokens, the before/after
table is empty by construction; the oracle evidence for every claimed token is
in Tables A–D below. The prose digest is still
`300b663eca315de2a1f4b5fb432264486b9592a268cd86f1b78b4b7cda428dad` over 31,354
rows, and the metadata digest is still
`f3f94ed6ac0172b33a2b2d8ce0bde9e391fe23d9d05888ad8f14693a0a2088bd`.

The honest defect count in this bucket is **2**, not 61. Every one of the 61
claimed tokens is a real Greek or Hebrew word. Fifty-nine are correct citations
that the verifier cannot distinguish from a claim about the verse's written form;
the remaining two are genuine defects that a token substitution cannot repair.
The premise that the 61 are "claims asserting a written form the verse does not
contain" is true only in the narrow sense that the verifier extracts the token;
it is false as a statement about what the prose is doing.

Rows are counted once even when a row carries more than one claimed token; the
token columns below list every distinct claim. The four historical `stripped`
rows that also carried a sound `lexical-form` annotation (1 Corinthians 16:1,
John 1:10, John 1:20, John 1:34) are **not** in the 61 and were not touched.

## What the 61 actually are

The 12-row pass in
[`2026-11-19-wrong-form-citations.md`](2026-11-19-wrong-form-citations.md)
fixed **wrong spellings and forms**: `πομαίνω`, `ἐδίδωσκεν`, `κατείληπτη`,
`παρεδίδωσαν`, `ὀρχήσατο`, `עַצְמֹן`. Every one was a spelling the corpus
carries under no entry.

The 61 are a different population. They are three kinds of **metalinguistic
citation**:

1. **Dictionary-form gloss.** English prose names a thing, then gives the Greek
   or Hebrew dictionary form in parentheses: *"The marketplaces (ἀγοραί)"*,
   *"the 'builders' (οἰκοδόμοι)"*, *"the 'steps' (ἀναβαθμοί)"*. The verse writes
   an oblique case (`ἀγοραῖς`, `οἰκοδόμων`, `ἀναβαθμούς`); the gloss is the
   nominative plural that matches the English plural. Substituting the verse's
   oblique form would make the Greek in apposition to an English nominative
   grammatically wrong, and would be an editorial regression, not a repair.
2. **Related-lexeme / etymology citation.** A cognate noun or root is cited to
   explain the verse's word: `κοινός` for `κοινοῖ` (Mark 7:23), `λόγος` for
   `λογικόν` (1 Peter 2:2), `θλῖψις` for `θλιβόμεθα` (2 Corinthians 1:6),
   `συναγωγή` for `ἐπισυναγωγήν` (Hebrews 10:25). The verse does not write the
   cited word because the prose is explaining the word family, not quoting.
3. **Cross-reference citation.** The token is the exact form of a neighbouring
   verse or a cited passage: `τελῶναι` from Luke 3:12 in the Luke 3:13 card;
   `ἐσκανδαλίζοντο` from Matthew 13:57 in the Matthew 13:58 card; `σκηνάς` from
   the transfiguration accounts in 2 Peter 1:14; `ἀγαπάω` from John 21:15–16 in
   the John 21:17 card. The verifier checks only the row's own verse and cannot
   see the cross-reference.

The verifier's `lexical-form` check asks one question: *is this token a form or
lemma of this verse?* That is the right question for a quotation and the wrong
question for a gloss, an etymology, or a cross-reference. Closing these rows by
changing the prose would make the cards less accurate. The correct closure is a
verifier rule that distinguishes a metalinguistic citation from a quotation — a
policy change to `lib/verification/**`, which this pass is forbidden to make and
did not make.

## Method

For each row:

1. Read the live row and the sound `lexical-form` annotation, which names the
   exact field and the claimed token.
2. Read `greek_occurrences` / `hebrew_occurrences` for the exact reference
   (`position` / `word_index`, `form`, `strongs_number`, morphology, lemma).
3. Classify the token:
   - a form the verse writes (including a cross-reference the prose names);
   - a lemma or dictionary form of the verse's lexeme;
   - a related lexeme or a concept the prose is explaining;
   - a spelling the corpus carries under no entry (a genuine error);
   - a genuine defect whose surrounding sentence cannot survive substitution.
4. Check every claimed token against the whole lexicon and the whole occurrence
   corpus with Unicode folding, not exact bytes. The corpus stores precomposed
   polytonic Greek (oxia), while the cards use the tonos spelling; exact-byte
   matching reports false negatives for real words. The folding used PostgreSQL
   `normalize(..., NFD)` plus combining-mark stripping, final-sigma folding, and
   niqqud stripping for Hebrew. This is why `ψυχή`, `λόγος`, `πραΰτης` and the
   other real words resolve as lemmas even though the JS exact-match report in
   `/tmp` said `lemmaExact=0`.
5. Run the **dry** regrade over the 61 to confirm no stored report is stale and
   to prove the rail is zero-cost. No write phase was run.

## Table A — 25 dictionary-form citations (legitimate)

The cited token is the nominative/lexical inflection of the verse's own lexeme,
used as the English gloss. The verse's form is in the next column.

| Reference | Claimed token (field) | Verse token (position · form · morphology · Strong's) | Why it is legitimate |
| --- | --- | --- | --- |
| 1 Thessalonians 5:1 | `χρόνοι` (`insights[0]`) | 4 · `χρόνων` · N-GPM · G5550 (`χρόνος`) | Nominative plural gloss for the genitive in "the pairing of χρόνοι … and καιροί"; the same sentence also cites `καιροί` for `καιρῶν`. |
| Acts 1:7 | `χρόνοι` (`insights[0]`) | 9 · `χρόνους` · N-APM · G5550 | Nominative plural gloss for the accusative in "the distinction between χρόνοι … and καιροί". |
| 2 Corinthians 10:1 | `πραΰτης` (`insights[1]`, `wordStudies[1].word`) | 9 · `πραΰτητος` · N-GSF · G4236 (`πρᾳότης`) | Nominative singular gloss for the genitive. `πραΰτης` is G4240, the lexical variant `badge-honesty.md` declined to remap. |
| 2 Timothy 4:13 | `φαιλόνης`, `μεμβράναι` (`insights[1]`) | 2 · `φαιλόνην` · N-ASM · G5341; 16 · `μεμβράνας` · N-APF · G3200 | Nominative glosses for the verse's two accusatives. `φαιλόνης` is the verse's own spelling; the corpus files the lemma as `φελόνης`. |
| Acts 21:35 | `ἀναβαθμοί` (`insights[1]`) | 6 · `ἀναβαθμούς` · N-APM · G304 | Nominative plural gloss for the accusative in "the 'steps' (ἀναβαθμοί)". |
| Acts 4:11 | `οἰκοδόμοι` (`insights[1]`) | 10 · `οἰκοδόμων` · N-GPM · G6065 | Nominative plural gloss for the genitive in "the 'builders' (οἰκοδόμοι)". |
| Ephesians 6:11 | `μεθοδείαι` (`insights[1]`) | 13 · `μεθοδείας` · N-APF · G3180 | Nominative plural gloss for the accusative in "the enemy's μεθοδείαι ('schemes')". |
| Jude 1:12 | `ἀγάπαι` (`insights[1]`) | 6 · `ἀγάπαις` · N-DPF · G26 | Nominative plural gloss for the dative in "the 'love feasts' (ἀγάπαι)". `insights[0]` already quotes the verse's `ἀγάπαις`. |
| Jude 1:15 | `σκληρά` (`insights[4]`) | 23 · `σκληρῶν` · A-GPN · G4642 | Neuter nominative/accusative plural gloss for the genitive in "the 'harsh things' (σκληρά)". |
| Luke 11:43 | `ἀγοραί` (`insights[1]`) | 17 · `ἀγοραῖς` · N-DPF · G58 | Nominative plural gloss for the dative in "'Greetings in the marketplaces' (ἀγοραί)". |
| Luke 20:46 | `στολαί` (`insights[1]`) | 9 · `στολαῖς` · N-DPF · G4749 | Nominative plural gloss for the dative in "their long robes (στολαί)". |
| Luke 21:5 | `ἀναθήματα` (`insights[1]`) | 11 · `ἀναθήμασιν` · N-DPN · G334 | Nominative/accusative plural gloss for the dative in "votive offerings (ἀναθήματα)". |
| Mark 6:56 | `ἀγοραί` (`insights[2]`, `wordStudies[2].word`) | 15 · `ἀγοραῖς` · N-DPF · G58 | Nominative plural gloss for the dative in "The marketplaces (ἀγοραί)". |
| Mark 8:8 | `σπυρίδες` (`insights[1]`) | 11 · `σπυρίδας` · N-APF · G4711 | Nominative plural gloss for the accusative in "The seven baskets (σπυρίδες)". |
| Matthew 13:13 | `παραβολαί` (`insights[1]`) | 4 · `παραβολαῖς` · N-DPF · G3850 | Nominative plural gloss for the dative in "parables (παραβολαί)". |
| Matthew 16:10 | `σπυρίδες` (`insights[0]`, `insights[1]`) | 9 · `σπυρίδας` · N-APF · G4711 | Nominative plural gloss for the accusative; both hits say "the plural 'baskets' (σπυρίδες)". |
| Matthew 17:26 | `ἀλλότριοι` (`insights[1]`) | 8 · `ἀλλοτρίων` · A-GPM · G245 | Nominative plural gloss paired with `υἱοί` (the verse's own nominative); the verse's `ἀλλοτρίων` is genitive. |
| Matthew 18:34 | `βασανισταί` (`insights[1]`) | 9 · `βασανισταῖς` · N-DPM · G930 | Nominative plural gloss for the dative in "torturers (βασανισταί)". |
| Matthew 25:27 | `τραπεζῖται` (`insights[1]`) | 9 · `τραπεζίταις` · N-DPM · G5133 | Nominative plural gloss for the dative in "Bankers (τραπεζῖται)". |
| Matthew 9:23 | `αὐληταί` (`insights[0]`) | 13 · `αὐλητάς` · N-APM · G834 | Nominative plural gloss for the accusative in "flute-players (αὐληταί)". |
| Revelation 17:1 | `φιάλαι` (`insights[1]`) | 12 · `φιάλας` · N-APF · G5357 | Nominative plural gloss for the accusative in "The seven bowls (φιάλαι)". |
| Hebrews 13:2 | `φιλοξενία` (`insights[1]`) | 2 · `φιλοξενίας` · N-GSF · G5381 | Nominative gloss for the genitive. The corpus files the lemma as `φιλονεξία` (a filing defect); the cited spelling is the correct word and the verse's stem. |
| Romans 12:13 | `φιλοξενία` (`insights[2]`) | 7 · `φιλοξενίαν` · N-ASF · G5381 | Nominative gloss for the accusative; same corpus lemma-filing issue as Hebrews 13:2. |
| James 4:1 | `ἡδοναί` (`insights[2]`) | 12 · `ἡδονῶν` · N-GPF · G2237 | Nominative plural gloss for the genitive in "casts ἡδοναί (hēdonai, 'pleasures')". |
| Acts 9:7 | `ἐννεοί` (`insights[1]`) | 8 · `ἐνεοί` · A-NPM · G1769 (`ἐννεός`) | The lemma is `ἐννεός` (double nu); the verse writes the single-nu `ἐνεοί`. The cited spelling is the lexicon's, not a slip. This is the closest boundary case in the 61 and still not a non-word. |

## Table B — 32 related-lexeme / cross-reference / concept citations (legitimate)

The cited token is a cognate, a root, a neighbouring verse's exact form, or a
concept the prose is explaining. It is not a quotation of the row's verse.

| Reference | Claimed token (field) | What the verse actually has | Why it is legitimate |
| --- | --- | --- | --- |
| 1 Corinthians 2:14 | `ψυχή` (`insights[1]`) | 1 · `ψυχικός` · A-NSM · G5591 | `ψυχή` (G5590) is the root noun; the insight explicitly contrasts ψυχή with ψυχικός. |
| 1 Corinthians 6:9 | `εἰδωλολατρία`, `μοιχεία` (`insights[1]`) | 15 · `εἰδωλολάτραι` · N-NPM · G1496; 17 · `μοιχοί` · N-NPM · G3432 | Abstract category nouns for the verse's agent nouns; the sentence is a Decalogue comparison, not a quotation. |
| 1 Corinthians 8:3 | `γνῶσις` (`insights[0]`) | 8 · `ἔγνωσται` · V-RPI-3S · G1097 | Cognate noun (G1108) contrasted with the verb γινώσκω. |
| 1 Peter 2:2 | `λόγος` (`insights[0]`) | 5 · `λογικόν` · A-ASN · G3050 | Root noun (G3056) explained by the adjective; the insight says the adjective points to the Word (λόγος). |
| 1 Timothy 5:8 | `οἶκος` (`insights[1]`) | 9 · `οἰκείων` · A-GPM · G3609 | Household noun (G3624); the cultural note names the institution, while the verse has the adjective οἰκεῖος. |
| 2 Corinthians 1:6 | `θλῖψις` (`insights[1]`) | 3 · `θλιβόμεθα` · V-PPI-1P · G2346 | Cognate noun (G2347) for the verse's verb. |
| 2 Corinthians 1:7 | `κοινωνία` (`insights[0]`) | 11 · `κοινωνοί` · N-NPM · G2844 | Cognate noun (G2842) for the verse's κοινωνός. |
| 2 Peter 1:14 | `σκηνάς` (`insights[0]`) | 8 · `σκηνώματός` · N-GSN · G4638 | The prose cites the transfiguration accounts ("Peter had offered to build σκηνάς"); Matthew 17:4, Mark 9:5 and Luke 9:33 all write the same form (corpus spelling `σκηνάς`). The verifier's note checks 2 Corinthians 5:1 (which has `σκήνους`), a different cross-reference. |
| 2 Peter 2:12 | `λόγος` (`insights[1]`) | 4 · `ἄλογα` · A-NPN · G249 | Root noun (G3056) in the etymology ἀ- + λόγος. |
| 2 Timothy 1:18 | `διακονία` (`insights[2]`) | 17 · `διηκόνησεν` · V-AAI-3S · G1247 | Cognate noun (G1248) for the verb. |
| Acts 13:10 | `μάγος` (`insights[1]`) | The row's verse has no μάγος; v. 8 writes `μάγος` (G3097) | The noun for Elymas's role, introduced in v. 8; the prose describes the character, not a form of v. 10. |
| Acts 16:17 | `πύθων` (`insights[1]`) | The row's v. 17 has no πύθων; v. 16 has `πύθωνα` · N-ASM · G4436 | Cross-reference to the spirit of divination in the preceding verse. |
| Acts 17:4 | `κληρόω` (`insights[0]`) | 7 · `προσεκληρώθησαν` · V-API-3P · G4345 (`προσκληρόω`) | The simplex root (G2820) of the compound; the insight explains the "allotment" language. |
| Ephesians 2:9 | `καύχησις` (`insights[1]`) | 7 · `καυχήσηται` · V-ADS-3S · G2744 | Cognate noun (G2746) for the verb. |
| Ephesians 4:25 | `σῶμα` (`insights[1]`) | 15 · `μέλη` · N-NPN · G3196 | The body noun (G4983) governing the μέλη metaphor; a conceptual citation, not a verse form. |
| Ephesians 5:33 | `φόβος` (`insights[1]`) | 19 · `φοβῆται` · V-PNS-3S · G5399 | Cognate noun (G5401) for the verb. |
| Ephesians 6:20 | `παρρησία` (`insights[1]`) | 9 · `παρρησιάσωμαι` · V-ADS-1S · G3955 | Cognate noun (G3954) for the verb. |
| Habakkuk 1:6 | `מָהִיר` (`insights[1]`) | word 8 · `וְהַ/נִּמְהָר` · VNrmsa · lemma `מָהַר` | Adjective from the same root as the verse's niphal participle; the prose pairs it with `מַר` (word 7). |
| Hebrews 10:25 | `συναγωγή` (`insights[1]`) | 4 · `ἐπισυναγωγήν` · N-ASF · G1997 | Root noun (G4864) deliberately contrasted with the compound. |
| Hebrews 13:5 | `φιλαργυρία` (`insights[1]`) | 1 · `Ἀφιλάργυρος` · A-NSM · G866 | Cognate noun (G5365) for the adjective. |
| John 13:32 | `δόξα` (`insights[1]`) | 4 · `ἐδοξάσθη` · V-API-3S · G1392; 10/16 · `δοξάσει` | Cognate noun (G1391) for the verb. |
| John 15:15 | `φιλία` (`insights[1]`) | 18 · `φίλους` · A-APM · G5384 | Cognate noun (G5373) for φίλος. |
| John 5:45 | `κατήγωρ` (`insights[1]`) | 12 · `κατηγορῶν` · V-PAP-NSM · G2723 | Agent noun (G2725) for the accuser; the insight says "κατήγωρ language". |
| Luke 11:8 | `φιλία` (`insights[1]`) | 12 · `φίλον` · A-ASM · G5384 | Cognate noun (G5373) for φίλος. |
| Luke 3:13 | `τελῶναι` (`insights[1]`) | The row's v. 13 has no τελῶναι; v. 12 has `τελῶναι` · N-NPM · G5057 | Cross-reference to the tax collectors addressed in v. 12. |
| Mark 7:23 | `κοινός` (`insights[0]`) | 8 · `κοινοῖ` · V-PAI-3S · G2840 | Root adjective (G2839) for the verb κοινόω; the insight says the verb is drawn from the purity lexicon (κοινός). |
| Matthew 13:58 | `ἐσκανδαλίζοντο` (`insights[1]`) | The row's v. 58 has no ἐσκανδαλίζοντο; v. 57 has it · V-IPI-3P · G4624 | Cross-reference to the offence in the preceding verse. |
| Psalms 38:11 | `חֶסֶד` (`insights[2]`) | The row's verse has no חסד | The covenant-loyalty concept (H2617) named in the theological note; not a quotation. |
| Revelation 22:9 | `προσκύνησις` (`insights[0]`) | 26 · `προσκύνησον` · V-AAM-2S · G4352 | Cognate noun for the verb; the insight contrasts worship offered to God alone. |
| Revelation 9:21 | `φάρμακον` (`insights[1]`) | 11 · `φαρμάκων` · N-GPN · G5333 (`φάρμακος`) | The word study cross-references G5332 and glosses it `φάρμακον` ("a drug"). `φάρμακον` is a real noun; the verse's `φαρμάκων` is the G5333 `φάρμακος` entry. A related-lexeme citation, not the verse's filing. |
| Romans 1:27 | `φυσική`, `ἀκρασία` (`insights[0]`, `insights[1]`) | 8 · `φυσικὴν` · A-ASF · G5446; no `ἀκρασία` in the verse | `φυσική` is the feminine nominative gloss for the accusative (the same dictionary-form pattern as Table A); `ἀκρασία` (G192) names the Greco-Roman philosophical concept "loss of self-control" in the historical note. |
| Song Of Songs 1:15 | `הִנֵּה` (`insights[0]`) | words 1 and 4 · `הִנָּךְ` · HTm/Sp2fs · lemma `הֵן` | The base particle cited for the verse's twice-used suffixed form; a lexical citation, not a slip. |

## Table C — 2 exact lemma citations (legitimate)

| Reference | Claimed lemma (field) | Where the lemma is written / what the row's verse has | Why it is legitimate |
| --- | --- | --- | --- |
| John 21:17 | `ἀγαπάω` (`insights[0]`, `wordStudies[1].word`) | The row's v. 17 has `φιλεῖς` / `φιλῶ` (G5368); the lemma `ἀγαπάω` (G25) is the verb of Jesus' first two questions in vv. 15–16. | The insight explicitly spans the dialogue: "Jesus asks twice with ἀγαπάω and once with φιλέω." The lemma is the correct citation for vv. 15–16; the verifier checked only v. 17. |
| Philippians 2:20 | `φρονέω` (`insights[0]`, `wordStudies[3].word`) | The row's v. 20 has no φρονέω; Phil 2:5 has `φρονεῖτε` · V-PAM-2P · G5426. | The word study says the "same mind" is "urged in Phil 2:5"; the lemma is the correct citation for that cross-reference. |

## Table D — 2 flagged: a bare substitution cannot repair the card

Both rows are left **byte-identical**. Neither is a non-word; both are genuine
defects at the level of the sentence, not the token.

### John 12:23 — `δοξασθῆναι` labelled as an infinitive

- **Claim:** `insights[2]` says *"The passive infinitive 'to be glorified'
  (δοξασθῆναι) implies divine agency…"*.
- **Oracle:** John 12:23 token 11 is `δοξασθῇ` — `V-APS-3S`, aorist passive
  **subjunctive** 3rd singular, G1392, lemma `δοξάζω`. The verse has no
  infinitive.
- **Why a substitution fails:** replacing `δοξασθῆναι` with `δοξασθῇ` leaves the
  sentence saying "The passive **infinitive** … (δοξασθῇ)", which is false: the
  form is finite. The surrounding prose names a part of speech the real form does
  not have. The word study adds a second mismatch: `wordStudies[3].word` is
  `δοξασθῆναι` (passive) while its definition is the active *"to render (or
  esteem) glorious"*.
- **Proposed editorial fix (not applied):** "The passive **subjunctive** 'to be
  glorified' (δοξασθῇ)…"; set `wordStudies[3].word` to `δοξασθῇ` and reconcile the
  definition with the passive form. This is a two-field rewrite, so it is flagged,
  not substituted.

### Matthew 26:74 — `καταθεματίζω` and the `κατά` etymology

- **Claim:** `insights[1]` says *"The combination of καταθεματίζω and ὀμνύω…"*.
  The same row's `insights[0]` and `wordStudies[2].word` also carry
  `καταθεματίζω`; those fields are `lexical-lemma` annotations in the separate
  lexicon-filing bucket and were not re-adjudicated here.
- **Oracle:** Matthew 26:74 token 3 is `καταθεματίζειν` — `V-PAN`, present active
  infinitive, G2653, which this corpus files under the lemma
  `καταναθεματίζω`. The corpus carries no written form `καταθεματίζω` under any
  entry.
- **Why a substitution fails:** replacing all three citations with
  `καταθεματίζειν` still leaves `insights[0]`'s etymology claim — *"its intensive
  prefix κατά strengthens the cursing"* — standing. `κατά` is not a token of
  Matthew 26:74, and under the corpus's lemma the etymology is
  `κατα-να-θεματίζω`, not `κατά` + `θεματίζω`. Repairing that is editorial
  rewriting, not substitution.
- **Proposed editorial fix (not applied):** replace all three `καταθεματίζω`
  citations with `καταθεματίζειν`, drop the `κατά` prefix sentence, and state the
  lemma as `καταναθεματίζω`. This is the same proposal recorded on 2026-11-19;
  this pass re-confirms it and does not change the row.

## Re-grade: dry, zero model requests, no writes

The dry run used the existing rail (`scripts/aiv-12-regrade.ts`) with the 61 ids
pinned:

```text
verifier: aiv-18
mode: dry (no database writes); reported rows: n/a; candidates: 61
before status:  {"contradicted":61}
before grade:   {"contradicted":61}
…
transitions:
  contradicted -> contradicted               61
failed to compute: 0
would move to contradicted: 0
write phase: dry; reports differing: 0; written: 0
model requests attempted: 0
```

Every one of the 61 is `contradicted → contradicted`. **No stored report is
stale**, so there was no badge to refresh and no write to make. The full dry
record is the session artifact `/tmp/aiv61-regrade-dry.json`; it is not committed
because this pass wrote no database row.

## Digest accounting

The digest is the one defined by `scripts/lib/cached-prose-digest.ts`: one
SHA-256 per row over identity plus the five prose columns
(`original_text`, `transliteration`, `translation`, `insights`, `word_studies`),
combined over sorted `id:hash` lines.

| | Rows | Prose digest | Metadata digest |
| --- | ---: | --- | --- |
| Before this pass | 31,354 | `300b663eca315de2a1f4b5fb432264486b9592a268cd86f1b78b4b7cda428dad` | `f3f94ed6ac0172b33a2b2d8ce0bde9e391fe23d9d05888ad8f14693a0a2088bd` |
| After this pass | 31,354 | `300b663eca315de2a1f4b5fb432264486b9592a268cd86f1b78b4b7cda428dad` | `f3f94ed6ac0172b33a2b2d8ce0bde9e391fe23d9d05888ad8f14693a0a2088bd` |

- `prose moved: 0`
- `metadata moved: 0`
- `created: 0`
- `deleted: 0`
- **Moved ids: none.** There is nothing outside the written set because there is
  no written set. The only file written by this pass is this Markdown document.

The prose digest did **not** move, contrary to the expectation in the brief,
because no prose column was written. That is the proof that the 61 were
adjudicated rather than mass-edited: a pass that changed tokens would show the
25 + 32 + 2 rows in the prose diff; this pass shows none.

## Production check

No row changed, so there is no corrected row to spot-check. The live reader data
is unchanged. To confirm the reader-facing side carries the same oracle forms,
three server-rendered chapters were fetched from
`https://www.veritasapp.au`:

| Route | Oracle form in the live HTML |
| --- | --- |
| `/read/mark/6` | `ἀγοραῖς` (Mark 6:56 token 15) |
| `/read/1-corinthians/2` | `ψυχικὸς` (1 Corinthians 2:14 token 1) |
| `/read/hebrews/13` | `φιλοξενίας` (Hebrews 13:2 token 2) |

The insight and word-study prose is fetched client-side from the same cached row
after the reader loads; it was not written by this pass. No `/api/translation/ai`
call was made, so this check does not claim a fresh render of the study panel —
it claims only that the cached row and the server-rendered source text are
unchanged.

## What changes the honest number

The 61-row framing counted every sound `lexical-form` annotation as a defect. It
is not. The distribution is:

- **25** dictionary-form glosses (English plural + nominative Greek/Hebrew);
- **32** related-lexeme, cross-reference, or concept citations;
- **2** exact lemma citations across a verse boundary;
- **2** genuine defects that a substitution cannot repair.

**Corrected: 0. Legitimate non-defects: 59. Flagged: 2. Live `contradicted`:
114.** The next pass that wants to reduce that 114 should not edit these cards.
It should either (a) teach the verifier to distinguish a metalinguistic citation
from a quotation — a narrow, testable rule, not a loosening of the oracle — or
(b) leave the 59 red and accept that the badge is measuring a citation style it
was not designed to measure. Rewriting 59 correct citations to satisfy the
verifier would make the reader-facing prose worse.

## Files

- **New:** `docs/audits/2026-11-21-remaining-wrong-forms.md` (this file).
- **No** `cached_translations` row was written; no prose or metadata column moved.
- **No** source, migration, schema, lexicon, or verification code changed.
- Reused: `scripts/aiv-12-regrade.ts` (dry mode only).
- Session artifact, not committed: `/tmp/aiv61-regrade-dry.json`.
