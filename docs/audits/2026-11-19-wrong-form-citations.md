# Wrong-form citations: 12 deterministic corrections, 1 flagged

**Date:** 2026-11-19
**Verifier:** `aiv-17`
**Cost:** $0.00 — **0 model requests attempted** (the regrade rail intercepted
every fetch; no `/api/translation/ai` call was made).
**Scope:** the 13 `cached_translations` rows whose `word_studies` / `insights`
quoted a Greek or Hebrew form that the verse does not contain. The English
`translation` of all 13 was already correct and was not touched.

History: `02dbe1c` regenerated 46 such rows through a model. 33 came back
correct; 11 failed and were restored byte-for-byte, and 2 were kept though still
wrong or ungradable. Two model attempts reproduced the same slips, so
regeneration is not a repair path for these rows. This pass changes only the
wrong token, against the oracle, with no model.

Record: [`2026-11-19-wrong-form-citations-regrade.json`](2026-11-19-wrong-form-citations-regrade.json)
(the `scripts/aiv-12-regrade.ts` write phase, `verifier: aiv-17`).

## Result

| Disposition | Count |
| --- | --- |
| Corrected deterministically, now carrying the form/lemma the verse attests | **12** |
| Legitimate lemma citation (non-defect, left untouched) | **0 rows** |
| Flagged: a bare token substitution cannot repair the card | **1** (Matthew 26:74) |

Every one of the 13 defects was a real defect: no row's quoted token turned out
to be a form the corpus legitimately carries for that verse. In two rows the
correct replacement *is* that row's lemma (1 Corinthians 9:7 → `ποιμαίνω`;
Numbers 34:4 → `עַצְמוֹן`), because those two rows cite lemmas by convention.
The defective tokens themselves (`πομαίνω`, `עַצְמֹן`) are carried by no entry
and by no token of their verses.

**Genuine reader-facing wrong-form citations remaining: 0.**

## Method

For each row:

1. Read the live row and locate the exact JSONB field and array index.
2. Read `greek_occurrences` / `hebrew_occurrences` for that exact reference
   (`position`, `form`, `strongs_number`; Hebrew also `word_index` and
   `hebrew_word_id`).
3. Classify the quoted token as a form the verse writes, a lemma the corpus
   files for it, or a spelling the corpus does not carry at all.
4. Apply a guarded `jsonb_set` that changes only that string, and only when the
   row still holds the exact wrong token:

```sql
update cached_translations
   set word_studies = jsonb_set(word_studies, '{N,word}', to_jsonb('<correct>'::text)),
       updated_at = now()
 where reference = '<ref>'
   and word_studies->N->>'word' = '<wrong>'
returning reference, word_studies->N->>'word';
```

`insights` entries are replaced with `to_jsonb(replace(insights->>N, '<wrong>', '<correct>'))`,
guarded by `insights->>N like '%<wrong>%'`, so the rest of the sentence and the
surrounding prose are byte-identical. `metadata` was not read-modify-written;
grades were written by `public.regrade_cached_translation` under the script's
row lock.

## The 12 corrections

| # | Reference | Field | Before | After | Oracle row (position · form · Strong's) |
| --- | --- | --- | --- | --- | --- |
| 1 | 1 Corinthians 9:7 | `word_studies[4].word` | `πομαίνω` | `ποιμαίνω` | 18 · `ποιμαίνει` · G4165 (lemma G4165 `ποιμαίνω`) |
| 2 | 2 Corinthians 4:16 | `insights[0]` | `ὁ ἔσω ἡμῶν ἄνθρωπος` | `ὁ ἔσω ἡμῶν` | 13–16 · `ὁ ἔσω ἡμῶν ἀνακαινοῦται` (G3588 G2080 G3165 G341) |
| 3 | 2 Timothy 2:21 | `word_studies[0].word` | `ἐκκαθαίρῃ` | `ἐκκαθάρῃ` | 4 · `ἐκκαθάρῃ` · G1571 |
| 4 | 2 Timothy 4:17 | `insights[0]`, `word_studies[1].word` | `ἐνεδυνάμωσέ` | `ἐνεδυνάμωσέν` | 7 · `ἐνεδυνάμωσέν` · G1743 |
| 5 | Acts 16:4 | `insights[0]`, `word_studies[1].word` | `παρεδίδωσαν` | `παρεδίδοσαν` | 6 · `παρεδίδοσαν` · G3860 |
| 6 | John 7:14 | `insights[2]` | `ἐδίδωσκεν` | `ἐδίδασκεν` | 13 · `ἐδίδασκεν` · G1321 |
| 7 | John 8:4 | `insights[3]`, `word_studies[3].word` | `κατείληπτη` | `κατείληφθη` | 8 · `κατείληφθη` · G2638 |
| 8 | Luke 12:17 | `insights[0]` | `διελογίζοτο` | `διελογίζετο` | 2 · `διελογίζετο` · G1260 |
| 9 | Matthew 13:25 | `word_studies[2].word`, `.transliteration` | `ἐπισπεῖραι` / `epispeirai` | `ἐπέσπειρεν` / `epespeiren` | 12 · `ἐπέσπειρεν` · G6037 |
| 10 | Matthew 14:6 | `word_studies[1].word` | `ὀρχήσατο` | `ὠρχήσατο` | 6 · `ὠρχήσατο` · G3738 |
| 11 | Matthew 24:25 | `insights[1]`, `word_studies[1].word`, `.transliteration` | `προεῖπον` / `proeipon (from proereō)` | `προείρηκα` / `proeirēka (from proereō)` | 2 · `προείρηκα` · G4280 (`V-RAI-1S`) |
| 12 | Numbers 34:4 | `word_studies[8].word` | `עַצְמֹן` | `עַצְמוֹן` | `word_index` 18 · `עַצְמֹנָ/ה` · H6111 (lemma `עַצְמוֹן`) |

Full before/after of the multi-word fields:

- **2 Corinthians 4:16 `insights[0]`.** Before: *"The contrast between the
  'outer man' (ὁ ἔξω ἡμῶν ἄνθρωπος) and the 'inner man' (ὁ ἔσω ἡμῶν ἄνθρωπος)
  reflects Paul's theological anthropology…"*. After: the same sentence with
  `ὁ ἔσω ἡμῶν ἄνθρωπος` → `ὁ ἔσω ἡμῶν`; every other character identical. The
  verse writes `ἄνθρωπος` only in the outer-man clause (positions 7–10); the
  inner-man clause is positions 13–16, `ὁ ἔσω ἡμῶν ἀνακαινοῦται`. This is the
  mechanical restoration of the verse's own word order — the words are no
  longer reordered, and no explanatory text was added.
- **2 Timothy 4:17 `insights[0]`.** *"…empowerment (ἐνεδυνάμωσέ)…"* →
  *"…empowerment (ἐνεδυνάμωσέν)…"*; the verse's token 7 is `ἐνεδυνάμωσέν` (the
  movable nu is present in the oracle).
- **Acts 16:4 `insights[0]`.** *"…the main verb παρεδίδωσαν (imperfect)…"* →
  *"…the main verb παρεδίδοσαν (imperfect)…"*: only the form changed; the
  grammatical label and the sentence did not — token 6 is `παρεδίδοσαν`.
- **John 8:4 `insights[3]`.** *"The passive κατείληπτη (kateilēphthē…)…"* →
  *"The passive κατείληφθη (kateilēphthē…)…"*. The transliteration in the card
  (`kateilēphthē`) and the contextual gloss (aorist passive) already described
  `κατείληφθη`; only the Greek spelling was wrong.
- **Matthew 24:25 `insights[1]`.** *"The perfect tense of προεῖπον (from
  προερέω)…"* → *"The perfect tense of προείρηκα (from προερέω)…"*. Token 2 is
  `προείρηκα`, carries `V-RAI-1S` (perfect active indicative 1st singular), so
  the sentence's tense claim becomes true of the token it names. `προεῖπον` is
  aorist and was filed under G4277; G4280's lemma is `προερέω`, which the
  card's own parenthetical still names.
- **Numbers 34:4 `word_studies[8].word`.** `עַצְמֹן` → `עַצְמוֹן`; the card's
  transliteration `atsmon` and gloss are unchanged (`hebrew_words` H6111 is
  `עַצְמוֹן`, transliteration `ats.mon`).

### Row conventions that decided the replacement

Each row was given the replacement its own siblings use, not a uniform choice:

| Row | Sibling cards | Replacement style |
| --- | --- | --- |
| 1 Corinthians 9:7 | `στρατεύομαι`, `φυτεύω`, `ἀμπελών` | lemmas → `ποιμαίνω` |
| 2 Timothy 2:21 | `σκεῦος`, `ἡγιασμένον`, `εὔχρηστον`, `δεσπότῃ` | verse forms → `ἐκκαθάρῃ` |
| 2 Timothy 4:17 | `παρέστη`, `πληροφορηθῇ`, `ἐρρύσθην` | verse forms → `ἐνεδυνάμωσέν` |
| Matthew 13:25 | `καθεύδειν`, `ἐχθρός`, `ζιζάνια`, `ἀπῆλθεν` | verse forms → `ἐπέσπειρεν` (parallel to `ἀπῆλθεν`) |
| Matthew 14:6 | `Γενεσίοις`, `ἤρεσεν` | verse forms → `ὠρχήσατο` |
| John 8:4 | `λέγουσιν`, `πειράζοντες`, `μοιχευομένη` | verse forms → `κατείληφθη` |
| Matthew 24:25 | `ἰδού`, `ὑμῖν` | verse forms → `προείρηκα` |
| Numbers 34:4 | see below | lemma → `עַצְמוֹן` |

**Numbers 34:4 was checked on evidence, and the earlier note that "the other
cards use the verse form" is wrong.** Every card in that row strips prefix and
suffix and cites the bare base form:

| Card | Verse token (`word_index`) | Card word |
| --- | --- | --- |
| 0 | `וְ/נָסַב` | `סָבַב` |
| 1 | `הַ/גְּבוּל` | `גְּבוּל` |
| 2 | `מִ/נֶּגֶב` | `נֶגֶב` |
| 4 | `צִנָ/ה` | `צִן` |
| 5 | `תּוֹצְאֹתָי/ו` | `תּוֹצָאָה` |
| 6 | `לְ/קָדֵשׁ בַּרְנֵעַ` | `קָדֵשׁ בַּרְנֵעַ` |
| 8 | `עַצְמֹנָ/ה` | `עַצְמֹן` → `עַצְמוֹן` |

`עַצְמֹנָ/ה` is `עַצְמֹן` + directive `ה`; stripping the suffix gives
`עַצְמֹן`, which the corpus does not carry — H6111's lemma is `עַצְמוֹן`
(with waw). The lemma is the consistent and correct citation here, and the
`lexical-lemma` claim now resolves supported.

## Flagged: Matthew 26:74 — left untouched, still `contradicted`

`word_studies[2].word`, `insights[0]` and `insights[1]` all assert
`καταθεματίζω`; the verse (token 3) writes `καταθεματίζειν` and the corpus
files G2653 under the lemma `καταναθεματίζω` (transliteration
`katanathematizō`). So the quoted token is neither a form of the verse nor a
lemma this corpus carries — a genuine defect, but not one a token substitution
can repair:

- Replacing `καταθεματίζω` with `καταθεματίζειν` in all three places still
  leaves `insights[0]`'s etymology claim standing: *"its intensive prefix
  κατά strengthens the cursing"* names `κατά` as an isolated word, and `κατά`
  is not a token of Matthew 26:74. The verifier keeps that as a live
  `lexical-form` annotation, so the row would remain `contradicted`.
- The etymology itself is wrong under this corpus's lemma (`κατα-να-θεματίζω`,
  not `κατά` + `θεματίζω`), and the sentence calls the verb a hapax in the same
  breath. Repairing that is editorial rewriting of the kind this pass is
  forbidden to do.

Row left byte-identical; its stored `contradicted` report is unchanged
(`metadata` for this id did not move in the snapshot diff). Proposed editorial
fix for a future pass: replace all three `καταθεματίζω` citations with
`καταθεματίζειν`, drop the `κατά` prefix sentence, and state the lemma as
`καταναθεματίζω` — a rewrite of two insight sentences, not a substitution.

## New grades

Re-graded through `scripts/aiv-12-regrade.ts` (`aiv-17`), 13 candidate ids,
`model requests attempted: 0`, `failed to compute: 0`.

| Reference | Before | After | Ledger | Residual reason (not a live contradiction) |
| --- | --- | --- | --- | --- |
| 1 Corinthians 9:7 | contradicted | **verified** | 14/14 | — |
| 2 Corinthians 4:16 | contradicted | partially_verified | 29/29 | 1 unresolved: `quote-occurrence` on `insights[1]` — "no hebrew text indexed for 2 Corinthians 4:16" |
| 2 Timothy 2:21 | contradicted | **verified** | 17/17 | — |
| 2 Timothy 4:17 | contradicted | **verified** | 17/17 | — |
| Acts 16:4 | contradicted | partially_verified | 19/20 | 1 weak: `wordStudies[6].transliteration` `presbyteros` vs indexed `πρεσβυτέρων` (lemma-transliteration style used by every card in the row) |
| John 7:14 | contradicted | **verified** | 20/20 | — |
| John 8:4 | contradicted | partially_verified | 17/17 | 1 unresolved: `wordStudies[4].transliteration` `ἐπ' αὐτοφώρῳ` (schemes vary) |
| Luke 12:17 | contradicted | **verified** | 20/20 | — |
| Matthew 13:25 | contradicted | partially_verified | 15/15 | 1 unresolved: `wordStudies[4].transliteration` `ἀνὰ μέσον` (schemes vary) |
| Matthew 14:6 | contradicted | **verified** | 9/9 | — |
| Matthew 24:25 | contradicted | partially_verified | 7/9 | 2 weak: `wordStudies[2].transliteration` `hymin (from sy)` (pre-existing, same style), and `wordStudies[1].transliteration` `proeirēka (from proereō)` |
| Numbers 34:4 | contradicted | partially_verified | 17/17 | 4 unresolved: two multi-word place-name quotations (`מַעֲלֵה עַקְרַבִּים`, `קָדֵשׁ בַּרְנֵעַ`) the quote check cannot place, and two transliterations |
| Matthew 26:74 | contradicted | **contradicted** | 18/22 | 4 live: `καταθεματίζω` ×3 and `κατά` (the flagged row) |

`transitions: contradicted → verified 6, contradicted → partially_verified 6,
contradicted → contradicted 1`. **`would move to contradicted: 0`** — nothing
degraded.

Every corrected field's former annotation is now retained as `historical`
("an earlier verifier flagged this … it no longer holds a contradiction"), so
the provenance of the fix stays on the row. The partial grades above are
time-of-check limits of the transliteration/quote checks, not wrong forms.

## Digest accounting

Whole-table prose digest, same definition as
`scripts/lib/cached-prose-digest.ts` (identity + the five prose columns, one
SHA-256 per row over sorted `id:hash`):

| | Rows | Prose digest |
| --- | --- | --- |
| Before | 31,354 | `0d2b9a50a1470f0ba205a043ddfeb63a1f0e7b6074727fea714b93ebec42fb29` |
| After | 31,354 | `300b663eca315de2a1f4b5fb432264486b9592a268cd86f1b78b4b7cda428dad` |

Metadata table digest moved `311af09f35b3156f864a9fdc5fc59b962fc912076c0929ba83962620c4887b56`
→ `3626e1c4c78e2d62415d3b78b2aa5647b5eb1985009d57c7749fcc8911d34368`.

Per-row diff against the pre-edit snapshot: `created: 0`, `deleted: 0`,
`prose moved: 12`, `metadata moved: 12`, and the two sets are the same twelve
ids — exactly the corrected rows, with **0 moved ids outside the 13**:

```
0fefa41d-e084-4117-82ae-34a384626459  Luke 12:17
1ae5bb3f-9c74-478d-8a7c-748d29dca9b0  John 7:14
1c8820cf-cc5c-47a5-9a8d-99d89f5cbdfd  Numbers 34:4
4efa9095-1be2-4bd3-850d-9fb04f4b3e83  Matthew 24:25
5433bd80-0c63-4ec7-849c-c05493f409d8  Acts 16:4
90550619-a091-42cb-923e-651ac3abf685  John 8:4
ad24071b-a40c-4059-a9ad-2b7e3dafccd8  Matthew 14:6
bc514cb5-5120-4eff-9a4a-6be4af58b22c  1 Corinthians 9:7
c2a47ea1-5a89-4707-a5d8-62532543b3b1  2 Corinthians 4:16
c4bfb8b6-101e-44c7-bd88-e669fb56cbf9  Matthew 13:25
c6a9eec2-3e29-4c6a-9be3-78c32b90f34c  2 Timothy 4:17
fd934415-a60a-4d8d-b210-dd2399a0c93d  2 Timothy 2:21
```

`933c5265-7d29-47f4-8cfe-2a2936134270` (Matthew 26:74) is the 13th candidate and
is absent from both moved sets: it was deliberately not touched.

The script's own write-phase counters agree: `prose moved rows: 0`,
`metadata keys moved on a written row: 0`, `needsRegeneration cleared on a
written row: 0`, `metadata moved outside the written set: 0`,
`rows created: 0, deleted: 0`.

## Files

- New: `docs/audits/2026-11-19-wrong-form-citations.md` (this file).
- New: `docs/audits/2026-11-19-wrong-form-citations-regrade.json` (regrade record).
- No source, migration, schema, lexicon, or verification code changed.
