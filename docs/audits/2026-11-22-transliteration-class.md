# The `lexical-transliteration` class: 115 rows, no badge, 93% scheme noise

**Date:** 2026-11-22
**Verifier:** `aiv-21`
**Scope:** the 115 `contradicted` rows that carried a
`wordStudies[N].transliteration` annotation
**Model calls:** 0 (`/api/translation/ai` was never called)

## The headline

**The class never held a badge.** A `lexical-transliteration` claim is emitted
with `check: 'weak'`, and `ledger.ts` counts only `check === 'sound'`
annotations toward the `contradicted` grade:

```ts
// lib/verification/ledger.ts
const liveAnnotations = uniqueAnnotations.filter(
  (annotation) =>
    !annotation.historical &&
    annotation.check === 'sound' &&
    ledgerCategoryForClass(annotation.class) !== null,
).length
```

Every one of the 115 rows was already red for a sound class — 115/115 have at
least one live `lexical-lemma`, `quote-occurrence` or `lexical-form`
annotation; 0 have none. The transliteration annotation was therefore a false
*reader-facing explanation* attached to an already-red row, not the cause of
its grade. The live distribution is **unchanged** at the end of this pass:

| Grade | Before | After |
|---|---:|---:|
| `verified` | 13,524 | 13,524 |
| `partially_verified` | 17,277 | 17,277 |
| `contradicted` | 372 | 372 |
| `unverified` | 65 | 65 |
| no report | 116 | 116 |

That is the correct outcome: a claim that was never sufficient for
`contradicted` cannot be sufficient to leave it. What changed is what the
reader is told.

The second finding is the size of the noise: **162 of the 175 annotations
(92.6%) are the same written form under a different valid scheme**, including
every Hebrew spirantisation and Greek digraph convention the class was expected
to contain. Four tokens (2.3%) were genuinely misspelled and were corrected in
the prose. Three further annotations (1.7%) are valid scheme variants that this
pass deliberately leaves flagged because folding them would require accepting
a different word.

## Census

Method: `scripts/audit-transliteration-class.ts` read every annotation of the
class on the 372 red rows, resolved each `wordStudies[N].transliteration`
field back into the stored payload, parsed the asserted string and the oracle
candidates out of the note, and re-ran `compareTransliterations` over all 175
pairs. The census is reproducible; the comparator is the same one the verifier
uses.

| Category | Annotations | Rows | Decision |
|---|---:|---:|---|
| Same form, different scheme (`match`) | 162 | 107 | supported; annotation removed |
| Inflected form vs the lemma's vocalisation (`scheme-variant`) | 6 | 6 | `unresolved`; kept as a weak note |
| Genuine token corruption (`mismatch`) | 4 | 4 | prose corrected |
| Valid scheme variant needing two folds (`mismatch`) | 3 | 2 | left flagged (see below) |
| **Total** | **175** | **115** | |

Rows overlap: a row can carry a `match` annotation for one word and a
`mismatch` for another, which is why the row counts sum to more than 115.

## Category 1 — same form, different scheme (162 annotations / 107 rows)

The asserted and the indexed strings name the same consonants in the same
order once the documented scheme spellings are folded. Named examples:

| Reference | Asserted | Oracle | Fold |
|---|---|---|---|
| 1 Samuel 15:7 | `nakah` | `nakhah`, `naka` | silent final he |
| Exodus 24:12 | `luchot` | `luach`, `luhot` | כ written `ch` / `h` |
| Judges 11:12 | `mal'akh` | `maleakh`, `malak` | כ written `kh` / `k` |
| Leviticus 27:12 | `ve-he'erikh` | `arakh`, `wheerik` | `w` / `v` prefix, silent he |
| Numbers 3:4 | `vayekhahen` | `kahan`, `waykahen` | `v` / `w`, `kh` / `k` |
| Habakkuk 1:6 | `hineni` | `hen`, `hinni` | dagesh forte `nn` |
| Habakkuk 1:6 | `hagoy` | `goy`, `haggoy` | dagesh forte `gg` |
| Acts 21:6 | `hupestrepsan` | `hupostrepho`, `hypestrepsan` | Greek `y` / `u` |
| Zechariah 14:5 | `qedoshim` | `qadosh`, `qdsym` | vowel difference only (see below) |

The Greek examples also include `parrēsian` / `parrhesian`, `eggizō` /
`engizo`, `anagkaion` / `anankaion` and `ouranou` / `ouranoy`. The Hebrew
examples also include `tsavvareinu` / `sawwarenu` (tsade written `ts` / `s`),
`shloshét` / `sloset` (shin written `sh` / `s`) and `qāvaṣ` / `qabas` (qof
written `q` / `k`).

`qedoshim` / `qadosh` is not a `match`: the consonants agree and the
vocalisation does not, so it is `scheme-variant` and the claim stays
`unresolved`. That is the correct answer for a lemma transliteration attached
to an inflected form; it is not evidence of an error either way.

## Category 2 — inflected form vs the lemma's transliteration (6 / 6 rows)

These are the Hebrew `scheme-variant` cases: the corpus's indexed
transliteration is the lemma's, while the model transliterated the form in the
verse.

| Reference | Asserted | Oracle | Form |
|---|---|---|---|
| Genesis 45:20 | `kelei'chem` | `keli`, `klekem` | כְּלֵי/כֶ֑ם |
| Jeremiah 18:12 | `machshevoteinu` | `machashavah`, `mahsbotenu` | מַחְשְׁבוֹתֵינוּ |
| Zechariah 14:5 | `qedoshim` | `qadosh`, `qdsym` | קדשים |
| Hosea 1:11 | `veniqbetsu` | `qavats`, `wniqbsu` | וְנִקְבְּצוּ |
| Psalms 69:18 | `qorvah` | `qarav`, `qarba` | קָרְבָה |
| Psalms 144:13 | `mezaveinu` | `mezev`, `mzawenu` | מְזָוֵ֣י/נוּ |

They now resolve to `unresolved` with the evidence line "different
vocalisation", not to `contradicted`. Nothing in the prose was changed.

## Category 3 — genuine token corruption (4 annotations / 4 rows)

These are single-character slips against the oracle's own transliteration of
the written form. Each was corrected in place; no other prose moved.

| Reference | Field | Before | After | Oracle |
|---|---|---|---|---|
| 1 Kings 4:9 | `wordStudies[4].transliteration` | `elon bet chanah` | `elon bet chanan` | `elonbetchanan`, `elonbethanan` |
| 2 Timothy 1:18 | `wordStudies[5].transliteration` | `diakonēsen` | `diēkonēsen` | `diakoneo`, `diekonesen` |
| Daniel 7:28 | `wordStudies[2].transliteration` | `ra'yonal` | `ra'yonay` | `rayon`, `rayonay` |
| Mark 6:22 | `wordStudies[2].transliteration` | `syananakeimenois` | `synanakeimenois` | `sunanakeimai`, `synanakeimenois` |

Each is a pure token substitution where the oracle attests the correct form:
`h`→`n`, `a`→`ē`, `l`→`y`, `a`→`n`. The correction follows the `7eb0a21`
precedent. After the correction each of the four rows re-verifies to
`supported` for that field and the annotation is gone.

## Category 4 — valid scheme variants left flagged (3 / 2 rows)

Two cases need *two* lenient markings at once. Folding both would require
accepting a different word elsewhere, so they stay `mismatch`:

| Reference | Asserted | Oracle | Why it would need two folds |
|---|---|---|---|
| Luke 11:8 | `chrēizei` | `chreizo`, `chrezei` | iota subscript `ēi` / `ē` |
| Ruth 1:13 | `tesavrenah` | `savar`, `tsabberna` | silent final he + dagesh forte `bb` |
| Ruth 1:13 | `te'agennah` | `agan`, `teagena` | silent final he + dagesh forte `nn` |

The Ruth pair is the same composition that the bound exists to reject. The
Luke case is a Greek vowel-addition rule: allowing one vowel insertion would
make `εἰ` (`ei`) match `ἐ` (`e`), a different word, so it is not folded.
These three annotations are visible as weak notes on two rows; they do not
hold a badge.

## The normalisation, and why it is safe

`lib/verification/transliterate.ts` exports
`compareTransliterations(asserted, candidates, language)`, returning `match`,
`scheme-variant` or `mismatch`.

The comparison is **positional and typed**, never a stem, a bag of letters or
an edit-distance threshold:

1. Both strings are reduced to an ordered consonant stream and an ordered
   vowel stream. A consonant position carries the *set* of readings the
   documented spellings allow (`ch` may be כ or ח, `ts` may be tsade or a
   `t`+`s` morpheme boundary), and two positions agree only if their sets
   intersect.
2. Greek digraphs are folded while the spelling is read: `ph`→`f`, `th`→`t`,
   `ch`/`kh`→`k`, `rh`→`r`, `ng`/`gg`→`g`, `gk`/`nk`→`k`, and `y`/`ou`→`u`.
3. Hebrew/Aramaic spirantisation is folded the same way: `b`/`v`/`w`, `p`/`f`,
   `k`/`kh`/`ch`, `q`/`k`, `ts`/`tz`/`s`, `sh`/`s`.
4. Hebrew allows **at most one** of two lenient markings per comparison:
   one dagesh-forte doubling (`hinneni`/`hineni`, `haggoy`/`hagoy`) or one
   silent final he (`nakah`/`naka`, `tovah`/`toba`). They are never combined.
5. Greek vowels must match exactly. Hebrew tolerates one inserted or dropped
   vowel (a shewa the other scheme writes), and treats a substituted vowel as
   `scheme-variant`, never `match`.

**The one-operation bound is the safety property that matters here.** A pair
like `chanah` (חָנָה, "encamped") and `chanan` (חָנָן, "gracious") differs by a
silent final he *and* a real final nun. Folding both is exactly what the old
byte-comparison-free fold would have done; the bound rejects it. The live
1 Kings 4:9 pair is the same test: `elon bet chanah` vs `elonbetchanan` needs
both operations and is a `mismatch` — which is why that row's token was
corrected instead.

The protected wrong forms are asserted in
`tests/verification/aiv-21-transliteration.test.ts` and all pass:

- `ἀγαπάω` / `ἀγάπῃ` — Greek vowel substitution, `mismatch`;
- `λέγω` / `λόγος` — consonant difference, `mismatch`;
- `τελώνης` / `τελώνιον` — consonant and position, `mismatch`;
- `τίθειται` / `τέθειται` — vowel substitution, `mismatch`;
- `φάρμακον` / `φάρμακος` — final consonant, `mismatch`;
- `davar` / `dever` — Hebrew vowel substitution, `scheme-variant`, never
  `match`;
- `chanah` / `chanan` — two lenient operations required, `mismatch`;
- `elon bet chanah` / `elonbetchanan` — the live composition, `mismatch`;
- `melech` / `mele` — a final kaf is not a silent he, `mismatch`.

The comparator also has end-to-end tests through `verifyClaims` for
`nakah` (supported), `qedoshim`/`qdsym` (unresolved), `ra'yonal`/`rayonay`
(contradicted) and `ἀγαπάω` against a verse carrying `ἀγάπῃ` (contradicted).

## Prose-digest accounting

The four token substitutions above are the **only** prose changes in this
pass.

| | |
|---|---|
| Rows before / after | 31,354 / 31,354 |
| Prose digest before | `300b663eca315de2a1f4b5fb432264486b9592a268cd86f1b78b4b7cda428dad` |
| Prose digest after | `ee3946c39f35ae8fb08f65aa2dcb9c09a94fee8b4b79f26a9166719cec3dcbeb` |
| Prose moved rows | 4 |

The four moved ids, verified as the exact set by `diffSnapshots` (not by
subtraction):

| Reference | Id |
|---|---|
| 1 Kings 4:9 | `6e4c3bd6-ee25-452d-95da-e7d2273905a1` |
| 2 Timothy 1:18 | `31474c7a-42bd-4fd4-b726-7d99ed98ed3b` |
| Daniel 7:28 | `7cf49d6c-cd9f-4888-b21b-3df5c64f12b7` |
| Mark 6:22 | `aec3ba52-d38b-44dd-85e5-da33df8d84d3` |

No other row was created, deleted or rewritten in a prose column. The
`metadata.verification` reports of the 115 rows plus those four were
recomputed; metadata changes were confined to the written set
(`metadata moved outside the written set: 0`).

## Result

- **Grade distribution: unchanged** (372 contradicted before and after). No
  row left red, because no row was red for this class.
- **Reader-facing class on red rows: 115 rows → 2 rows** (3 live annotations,
  Luke 11:8 and Ruth 1:13). The 6 scheme-variant rows now carry an
  `unresolved` note rather than an annotation.
- **Four genuine token corruptions corrected** against the oracle, with the
  exact four-id prose accounting above.
- **168 resolved historical notes removed.** The re-grade carries prior
  annotations forward as history; keeping 168 "an earlier verifier flagged
  this … now supported" notes on 110 rows would have replaced one false
  annotation with another. The audit trail for them is this document, not
  per-row prose.
- **`aiv-21` tests:** 45 pass in
  `tests/verification/aiv-21-transliteration.test.ts`; the full suite is
  226 files / 3,309 tests, and `tsc --noEmit` is clean.
- **Model calls:** 0.

## Residual, recorded not fixed

- `Luke 11:8 chrēizei` — iota subscript. Folding it needs a Greek vowel
  insertion rule that would also accept `εἰ`/`ἐ`; left flagged.
- `Ruth 1:13 tesavrenah`, `te'agennah` — silent final he plus a dagesh-forte
  doubling in the same pair. The composition is the hole that
  `chanah`/`chanan` closes; left flagged.
- The 6 inflected-vs-lemma pairs are `unresolved`, not supported. They need a
  lexical decision about whether a transliteration claim names the form or the
  lemma, which is a separate rule change.
