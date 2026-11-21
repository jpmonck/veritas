# Same-lemma acceptance: 21 dictionary-form rows closed, 89 `contradicted` remain

**Date:** 2026-11-21
**Verifier:** `aiv-18` → `aiv-19`
**Cost:** **$0.00** — the write pass made **0 model requests**. The regrade rail
inspects every outgoing request and aborts on any model host; the write record
proves `model_requests_attempted: 0`.
**Scope:** the 61 rows adjudicated in
[`2026-11-21-remaining-wrong-forms.md`](2026-11-21-remaining-wrong-forms.md), plus
the 73 other `contradicted` rows carrying a stored `aiv-18` report (134 total).
**Write record:**
[`2026-11-21-aiv-19-regrade.json`](2026-11-21-aiv-19-regrade.json).

## Result

| | Before (`aiv-18`) | After (`aiv-19`) |
| --- | ---: | ---: |
| **Live `contradicted` rows** | **114** | **89** |
| Live `partially_verified` rows | 12 | 28 |
| Live `verified` rows | 8 | 17 |
| Rows in the 61-row residue still `contradicted` | 61 | 40 |

- **21 of the 25 dictionary-form citations now pass**: 8 reach `verified` and 13
  reach `partially_verified`.
- **4 more rows outside the 61 also close** through the same rule on the
  `lexical-lemma` path: Acts 6:1 (`verified`), Acts 21:38, Acts 23:23 and Luke
  8:26 (`partially_verified`). **25 rows closed in total.**
- **Every protected negative invariant still contradicts**, with a test per
  invariant (table below).
- **0 degradations, 0 new contradictions.** The rail aborts a write on either;
  it never fired.
- **Prose digest did not move:** 31,354 rows,
  `300b663eca315de2a1f4b5fb432264486b9592a268cd86f1b78b4b7cda428dad`, before and
  after. Only `metadata.verification` and `updated_at` changed, on the 134
  rows the rail re-checked.

## The rule

A lexical claim whose cited form the corpus's **written-form index does not
carry** is accepted when that form is an **exact case cell of the verse token's
own lemma**, generated forward from the token's lemma and its TAGNT parse.

| Bound | Where it is enforced |
| --- | --- |
| Runs only when `corpusLexeme(form)` returns `absent` | `verify.ts` `sameLemmaCitation` |
| Only Greek, only nouns/adjectives with a parse | `lemma-form.ts` `parseNominal` |
| Every cell generated from the **verse token's** lemma + parse, never from the cited string | `greekParadigmCells` |
| Exact folded comparison of the whole string (`normalizeGreek`) | `greekParadigmCarrier` |
| No prefix test, no edit distance, no similarity score, no stem | none exists in the module |
| A token with no lemma, or a non-nominal parse, generates nothing | `greekParadigmCells` returns `null` |
| A lemma under 4 folded characters generates nothing | same |
| A form the corpus files under any entry is settled by that entry and is **never** overridden | `lexeme.state !== 'absent'` returns `null` |

The corpus cannot resolve these citations by lookup: `lexicon_forms_for` indexes
the **forms the verses actually print**, so a nominative plural that no NT verse
happens to write (`ἀγοραί`, `στολαί`) is filed under nothing. The repo already
settled the alternative for lexicon search (`lib/services/greek-inflection.ts`):
generate the documented paradigm cells from the entry's own lemma. `aiv-19` does
the same in Greek script and in one direction only. The ending table is in
`lib/verification/lemma-form.ts`.

The rule is applied on both lexical paths: the `form` assertion and the
`lexeme` assertion (whose whole complaint is "the corpus files no written form
X"). That is why the four extra `lexical-lemma` rows close.

## Why every protected wrong form still fails

The corpus's own filing confirms the table before any test runs
(`greek_words`, queried live):

| Cited | Verse's word | Lexicon evidence |
| --- | --- | --- |
| `ἀγαπάω` (G25, lemma `ἀγαπάω`) | `ἀγάπῃ` (G26, lemma `ἀγάπη`) | two lemmas |
| `λέγω` (G3004, lemma `λέγω`) | `λόγος` (G3056, lemma `λόγος`) | two lemmas |
| `τελώνης` (G5057, lemma `τελώνης`) | `τελώνιον` (G5058, lemma `τελώνιον`) | two lemmas |
| `τίθειται` | `τέθειται` / lemma `τίθημι` (G5087) | `τίθειται` is in no entry; the lemma is verbal, so no nominal class generates a cell |
| `ὥρα δεκάτη` (John 1:39) | `ὥρα` … `δεκάτη`, three tokens apart | a numeral construction, not a case cell; the quote frame rejects it |
| `ἐκ` (Eph 3:20) | absent | a preposition generates nothing and is not a token of the verse |

Tests, all in `tests/verification/aiv-19-lemma.test.ts`:

| Invariant | Test |
| --- | --- |
| `ἀγαπάω` ≠ `ἀγάπῃ`, generation alone | `ἀγαπάω is not ἀγάπῃ — with an empty index (generation alone)` |
| `ἀγαπάω` ≠ `ἀγάπῃ`, corpus files `ἀγαπάω` | `ἀγαπάω is not ἀγάπῃ — with the corpus filing ἀγαπάω under G25` |
| `λέγω` ≠ `λόγος` | `λέγω is not λόγος` |
| `τελώνης` ≠ `τελώνιον` | `τελώνης is not τελώνιον` |
| `τίθειται` ≠ `τέθειται` | `τίθειται generates nothing from the verbal lemma τίθημι` |
| `φάρμακον` ≠ neuter cell of `φάρμακος` | `φάρμακον is not a neuter cell of the adjective φάρμακος (G5333)` |
| Eph 3:20 `ἐκ` | `Ephesians 3:20’s ἐκ is still absent from the quotation` |
| John 1:39 `ὥρα δεκάτη` | `John 1:39’s ὥρα δεκάτη is still a quotation, not a lexical form` |
| Fails closed: no lemma | `fails closed when the verse token has no lemma to generate from` |
| Fails closed: too short | `fails closed when the cited form is too short to be a paradigm cell` |
| Fails closed: filed elsewhere | `fails closed when the corpus files the cited form under another entry` |
| Positive: same lemma, another inflection | 8 tests from `accepts ἀγοραί …` to `accepts the same cell through the lexeme path` |
| The generator is typed, not a stem | `omits the lemma itself and verbs`, `never generates a different lexeme from the verse’s lemma` |

**No protected invariant turned out to be unsafe under lemma comparison.** Each
is either a different lemma or a form the lexicon cannot resolve at all, and the
implementation fails closed in both cases.

## Before / after, named rows

| Reference | Cited form (verse's form) | Before | After |
| --- | --- | --- | --- |
| Luke 11:43 | `ἀγοραί` (`ἀγοραῖς`) | `contradicted` | `partially_verified` |
| Luke 20:46 | `στολαί` (`στολαῖς`) | `contradicted` | `verified` |
| Acts 21:35 | `ἀναβαθμοί` (`ἀναβαθμούς`) | `contradicted` | `verified` |
| Mark 8:8 | `σπυρίδες` (`σπυρίδας`) | `contradicted` | `verified` |
| Matthew 16:10 | `σπυρίδες` (`σπυρίδας`) | `contradicted` | `verified` |
| Matthew 18:34 | `βασανισταί` (`βασανισταῖς`) | `contradicted` | `verified` |
| Matthew 9:23 | `αὐληταί` (`αὐλητάς`) | `contradicted` | `verified` |
| Luke 21:5 | `ἀναθήματα` (`ἀναθήμασιν`) | `contradicted` | `verified` |
| James 4:1 | `ἡδοναί` (`ἡδονῶν`) | `contradicted` | `verified` |
| Mark 6:56 | `ἀγοραί` (`ἀγοραῖς`) | `contradicted` | `partially_verified` |
| Acts 9:7 | `ἐννεοί` (`ἐνεοί`, lemma `ἐννεός`) | `contradicted` | `partially_verified` |
| Acts 6:1 | `Ἑλληνισταί` (`Ἑλληνιστῶν`, `Ἑλληνιστής`) | `contradicted` | `verified` |
| Acts 21:38 | `σικάριοι` (`σικαρίων`, `σικάριος`) | `contradicted` | `partially_verified` |
| Acts 23:23 | `δεξιολάβοι` (`δεξιολάβους`, `δεξιολάβος`) | `contradicted` | `partially_verified` |
| Luke 8:26 | `Γεργεσηνῶν` (`Γερασηνῶν`, lemma `Γεργεσηνός`, G1086) | `contradicted` | `partially_verified` |

Rows that reach `partially_verified` rather than `verified` keep one unrelated
weak or unresolved claim and always did; the lexical contradiction is gone.

## What remains red, and why

**89 live `contradicted` rows.**

- **40 of the 61-row residue:**
  - **32** related-lexeme / cross-reference / concept citations. These cite a
    *different* word (`ψυχή` explaining `ψυχικός`, `λόγος` explaining `λογικόν`)
    or a neighbouring verse's form. That is a frame problem, not a lemma
    problem, and was explicitly out of scope.
  - **2** exact-lemma citations across a verse boundary (John 21:17 `ἀγαπάω`,
    Philippians 2:20 `φρονέω`). The row's own verse does not carry them; the
    lemma belongs to vv. 15–16 and 2:5. Same frame class as the 32.
  - **4** dictionary-form citations whose cited spelling is not a cell of the
    lemma the corpus files:

    | Reference | Cited | Corpus lemma | Why it fails closed |
    | --- | --- | --- | --- |
    | 2 Corinthians 10:1 | `πραΰτης` (G4240) | `πρᾳότης` (G4236) | a different Strong's entry, not a spelling cell |
    | 2 Timothy 4:13 | `φαιλόνης` | `φελόνης` | `-αι-` vs `-ε-` is a spelling difference, not a suffix. (`μεμβράναι` in the same row *is* a cell of `μεμβράνα` and now passes; `φαιλόνης` keeps the row red.) |
    | Hebrews 13:2 | `φιλοξενία` | `φιλονεξία` (filed) | the corpus filing is misspelled; the citation is the correct word |
    | Romans 12:13 | `φιλοξενία` | `φιλονεξία` (filed) | same filing defect |

    These are correct citations blocked by a **lexicon filing defect**, and the
    rule must not paper over one by generating a spelling the lemma does not
    have. Fixing them is a `greek_words` repair, which this pass is forbidden to
    make.
  - **2** flagged rows left byte-identical by instruction: John 12:23
    (`δοξασθῆναι` for the subjunctive `δοξασθῇ`) and Matthew 26:74
    (`καταθεματίζω` for `καταθεματίζειν`, plus a `κατά` etymology the verse does
    not support). They need prose rewrites.
- **49 other `contradicted` rows** outside the residue, each holding a
  contradiction from a class `aiv-19` does not touch (quotation frames,
  transliteration, sense, citations, or a lexicon-filing mismatch of the same
  kind as the four above).

## Regrade accounting

Write run over 134 pinned ids (`/tmp/aiv-134-ids.json`, derived from the stored
`aiv-18` report set):

```text
verifier: aiv-19
transitions:
  contradicted -> contradicted               89
  contradicted -> partially_verified         16
  contradicted -> verified                    9
  partially_verified -> partially_verified   12
  verified -> verified                        8
failed to compute: 0
would move to contradicted: 0
write phase: written; reports differing: 134; written: 134
model requests attempted: 0
rows before/after: 31354/31354
prose digest before: 300b663eca315de2a1f4b5fb432264486b9592a268cd86f1b78b4b7cda428dad
prose digest after:  300b663eca315de2a1f4b5fb432264486b9592a268cd86f1b78b4b7cda428dad
prose moved rows: 0
metadata moved outside the written set: 0
metadata keys moved on a written row: 0
needsRegeneration cleared on a written row: 0
```

The metadata digest moved
`f3f94ed6ac0172b33a2b2d8ce0bde9e391fe23d9d05888ad8f14693a0a2088bd` →
`89eea073fd0b7466d3076eb8348c6d3c6c28d49ce7f78b46a983695ac4f93f78` because
all 134 written rows carry a new `verification` object stamped `aiv-19`, as a
version bump requires. That is the only metadata change; every other metadata
key is preserved by `regrade_cached_translation`.

## Tests and typecheck

```text
npx vitest run tests/verification       20 files / 390 tests passed
npx vitest run                          217 files / 3,153 tests passed
npx tsc --noEmit                        clean
```

Baseline was 216 files / 3,132 tests; the 21 new tests are
`tests/verification/aiv-19-lemma.test.ts`. Three version pins in
`tests/verification/{accuracy,aiv-11-frames,claim-scope}.test.ts` were moved to
`aiv-19`; that is the whole diff in the pre-existing tests.

## Files

- **New:** `lib/verification/lemma-form.ts` (the paradigm generator and carrier).
- **Changed:** `lib/verification/verify.ts` (`sameLemmaCitation`, hooked into the
  form and lexeme paths), `lib/verification/index.ts` (`VERIFIER_VERSION` →
  `aiv-19`, rules documented).
- **New:** `tests/verification/aiv-19-lemma.test.ts` (21 tests).
- **Changed:** the three version pins listed above.
- **New:** `docs/audits/2026-11-21-aiv-19-regrade.json` (write record).
- **New:** this document.
- **Not touched:** `app/read/**`, `app/lexicon/**`, `lib/seo/**`,
  `components/**`, `locales/**`, `lib/rate-limit/**`, the word/occurrence
  tables, `scripts/tmp/`, `scripts/warm-*.ts`, and every pre-existing audit
  document. **No prose column was written.**
