# Latin: is there a Strong's number, and can a word get the same hover card?

Measured 2026-11-18/19 against `HEAD 3cec671`. No database migration was
applied and no row was written: the hover data is a committed file, so the prose
digest (`0d2b9a50…2fb29`, 31,354 rows) cannot have moved.

## The three numbers that decide it

| question | answer |
| --- | --- |
| **Does a Latin form resolve to a lemma?** | **97.56%** of 92,558 tokens across Genesis, Psalms, Matthew, John and Romans; **96.61%** of all 609,412 Vulgate tokens; **99.70%** once capitalised proper names are set aside |
| **Licence** | **Free for any use.** Whitaker's `LICENCE.txt`: *"Permission is hereby freely given for any and all use of program and data"*; attribution recorded in the data file and in the card |
| **Would an alignment to a Strong's number be precise enough to show?** | **74 of 75 hand-checked alignments correct (~99%)**, but the mapping only reaches **47.2%** of John's running words and **32.9%** of Genesis's, and **not** at the level a Strong's number implies |

The hover is built and flagged. The alignment bridge is measured and **not
shipped**: presented per word it would be right about 47 times in 50 while
looking like the Greek/Hebrew index, which is exactly the confusion this
project has spent the week removing.

## 1. Is there a Latin equivalent of Strong's numbering?

**No.** A Strong's number is a concordance entry in *Strong's Exhaustive
Concordance* (1890) covering the Hebrew/Aramaic and Greek testaments. It is an
artefact of those two languages' lexicography. Nothing of the kind was ever
published for Latin, and none exists today: there is no canonical numeral that a
Latin word can be looked up under, so no Latin chip can be clicked through to a
canon-wide index the way `G3056` or `H7225` can.

What Latin has instead is a **lemmatiser**: something that takes an inflected
form (`verbo`, `verbi`, `verbis`) and tells you the dictionary headword it
belongs to (`verbum, verbi`), with a part of speech and a parse.

### The candidates, checked

| source | what it is | licence | size | verdict |
| --- | --- | --- | --- | --- |
| **Whitaker's Words 1.97F** | morphological analyser + dictionary: every inflected form → lemma, POS, parse, English senses | `LICENCE.txt` grants any use of program and data, asks only to be told | 39,338 dictionary entries, 1,785 inflection rules, 119 irregular uniques, 41 tackons, ~230 prefixes | **chosen.** Public-domain-permissive, offline, no runtime dependency |
| Lewis & Short / Elementary Lewis (Perseus) | the classical dictionary itself | public domain text, Perseus TEI encodings carry attribution terms | ~50k headwords (L&S) | good *second* gloss source; it is a dictionary, not an analyser — needs a lemmatiser anyway |
| CLTK Latin lemmatiser | trained tagger/lemmatiser | MIT (code); models have their own terms | — | viable, but a statistical model: its output is a prediction, not a published entry |
| Du Cange | medieval/Late Latin glossary | public domain (1678/1733) | huge | not needed: the Clementine is largely classical, and Du Cange is not machine-readable as a lexicon |
| Logeion | reading interface over L&S, Du Cange, etc. | site terms, no bulk API | — | not a data source |

Only Whitaker's gives lemma + parse + sense offline, for free, at a size that
ships in the repository.

## 2. What a Latin hover card actually shows

The card is built from one published record per reading, and says so:

- **Lemma** — the dictionary headword, reconstructed from the entry's stems:
  `verbum, verbi`; `dico, dicere, dixi, dictus`; `sum, esse, fui, futurus`.
- **Part of speech and parse** — `noun, accusative singular neuter`;
  `verb, perfect active indicative 3rd singular`. Built from the inflection rule
  that matched, not guessed.
- **Sense** — the entry's own `mean` field, cut at a sense boundary, verbatim.
  No paraphrase, no model: `water; sea, lake; river, stream; …`
- **How it was reached**, when it was not a direct match: `dixitque` is marked
  as carrying the enclitic `-que`; `audisset` as a syncopated perfect;
  a prefix-derived reading is labelled *"the reading Whitaker's Words calls right
  about 75% of the time"* (the project's own ADDONS.LAT header says so).
- **Other readings** — the ambiguous ones, listed rather than hidden.
- **The source line** — `Whitaker's Words · no Strong's number`.

### What it cannot show

- **A Strong's number**, and therefore no "appears 197 times in the canon", no
  cross-reference panel, no `/lexicon/G####` link. A Latin word cannot be
  followed across the canon, because there is no key to follow it by.
- **The reading this verse actually uses.** The analyser is context-free. It
  knows `verbum` can be nominative, accusative or genitive plural; it cannot know
  which one John 1:1 uses. The first reading shown is the commonest in the
  Vulgate corpus (see below), *not* the verse's — and the card says so.
- **A gloss for a proper name.** `Joseph`, `Abimelech`, `Noë` are Hebrew/Greek
  names the Vulgate transliterated; there is no Latin entry to quote, and the
  card stays silent rather than paraphrasing.

### How the readings are ordered

Every resolved token in 609,412 words of Vulgate contributes 1/n to each of its
n readings; each form's readings are then sorted by Whitaker's own frequency
flag first (so `ibi` the adverb outranks `ibis` the bird), then by that corpus
count. Both arrays are written into the data file (`lemmaWeights`,
`parseWeights`) so the order can be audited. It is corpus evidence plus the
dictionary's own flags — not an editorial choice and not a model.

## 3. What was measured, and how

### Form resolution

`scripts/build-latin-lemmas.py --measure`, against the eBible Clementine
(`latVUC`), 77 files:

| sample | tokens | resolved | rate |
| --- | --- | --- | --- |
| Genesis | 25,396 | 23,918 | 94.18% |
| Psalms | 30,110 | 29,888 | 99.26% |
| Matthew | 16,454 | 16,175 | 98.30% |
| John | 14,023 | 13,819 | 98.55% |
| Romans | 6,575 | 6,503 | 98.91% |
| **five-book sample** | **92,558** | **90,303** | **97.56%** |
| whole canon | 609,412 | 588,770 | 96.61% |

Of the 20,642 unresolved tokens, **18,872 are capitalised** (91.4%) — proper
names the Vulgate transliterated and Latin never lexicalised. The 1,770 lowercase
misses (0.29% of all tokens) are the tail: compounds (`unusquisque`,
`quidquid`, `hujuscemodi`), reduplications, and irregulars Whitaker keeps in
`UNIQUES.LAT`, which this build does not load. Excluding proper names, the
resolver reads **99.70%** of the Vulgate.

Genesis is the weakest book precisely because it is the most name-dense.

### Alignment bridge (prototype only)

`scripts/latin-alignment-probe.py --book John`. Verse-scoped co-occurrence:
for each Latin lemma and each Strong's number, count the verses they share, then
require coverage ≥ 0.35, exclusivity ≥ 0.30 **and** lift ≥ 2 over the number's
base rate (a number present in nine verses out of ten predicts nothing).

| | John | Genesis |
| --- | --- | --- |
| verses with both sides | 878 | 1,529 |
| distinct Latin lemmas | 986 | 1,988 |
| lemmas with support ≥ 8 | 189 | 228 |
| one-to-one candidates | **144** | **181** |
| ambiguous (a rival also clears) | 45 | 47 |
| share of lemma types aligned | 14.6% | 9.1% |
| **share of running words aligned** | **47.2%** | **32.9%** |

Examples of what it gets right: `aqua → G5204 ὕδωρ`, `veritas → G225 ἀλήθεια`,
`frater → G80 ἀδελφός`, `panis → G740 ἄρτος`, `arca → H8392` (Genesis).

Hand check of 75 alignments (John's top 50 by mutual prediction, then a
one-in-three sample down the rest): **74 correct, 1 wrong**. The wrong one is a
lemmatiser artefact — `ut` (that) was read as `utor, uti` and aligned to G2443
ἵνα — not a fault in the co-occurrence signal.

Four of the 144 fail for a systematic reason worth naming: **form-level
homographs**. `ibi` (there) and the dative of `ibis` (the bird) are the same
string, so `ibis → G1563` (there) looks confident and is nonsense; likewise
`modo → G737`, `mandatum → G1785`, `novissimo → G2078`. The signal measures the
*verse*, so a rare reading of a common form inherits the common lemma's
alignment.

**Conclusion: do not ship it as an alignment.** At 47% of John's words it would
cover about half the text, and the half it misses is silent while the half it
shows looks authoritative — the failure mode is "the reader concludes the other
half does not occur". If it is ever pursued, the shape would be a *word-study
annex* ("candidates for this Latin lemma, measured, with their counts"), never a
Strong's number rendered in a chip, and never a bulk import.

## 4. What was built, and what was stopped short of

Built:

- `scripts/build-latin-lemmas.py` — reproducible builder. Fetches
  `DICTLINE.GEN`, `INFLECTS.LAT`, `ADDONS.LAT` at pinned commit `fb7fb6f`, parses
  Whitaker's records, synthesises the `sum/esse` entry the data files omit
  (stems `s . fu fut`, as `INFLECTS.LAT`'s own comment documents), applies
  Whitaker's syncope rewrites and tackon/prefix rules, reconstructs citation
  forms, and writes the index.
- `lib/data/latin-lemmas.json` (2.3 MB) — 42,199 indexed forms → 10,248 lemmas,
  with distinct parse (337) and `via` (20) tables so the file is reviewable
  rather than 5 MB of repeated strings. Of the 51,053 distinct spellings the
  corpus contains, 42,223 parse, 24 parse to no usable headword, and 8,830 do
  not parse at all (the proper names; see §2). A rebuild from a cold cache
  reproduces the committed file byte for byte
  (`sha256 7271e1214a18b507024fe42b7a89bdf58cb1ebbbded8c405dfff95b460233a4e`),
  and the cache lives outside the repo (`$WHITAKERS_CACHE`, default
  `/tmp/whitakers-words`).
- `lib/latin/lemmas.ts` — `analyseLatin(text)`, `latinReadings(form)`,
  `latinHoverEnabled()`. Splits the verse into its existing runs and never
  re-punctuates or re-cases it: with the flag off, the rendered text is
  byte-identical to today's.
- `lib/services/translate-view.ts` + `lib/bible/translate-layers.ts` — additive
  `latinHover` field on the Latin source layer, present only when the language is
  Latin and the flag is on.
- `components/translate-layers-view.tsx` — dotted-underline words with a
  CSS-only card (no client JS, no new locale keys, works on keyboard focus);
  the note under the verse states the source, that Latin has no Strong's number,
  and that the first reading is the corpus's commonest, not this verse's.
- `scripts/latin-alignment-probe.py` — read-only probe; the numbers above.
- `tests/latin/lemma-hover.test.ts` — 13 tests: the fold, the headwords, `esse`,
  the enclitic and syncope markers, text preservation, John 1:1, the unresolved
  proper name, the flag, and the layer contract.

Flag: `LATIN_LEMMA_HOVER=1`. Unset, it is on outside production and off in
production. Nothing in the deployed site changes until it is set.

Stopped short of, deliberately:

1. **No alignment import, no table, no chip.** Reasons and numbers above.
2. **No migration.** There is nothing to key a Latin row by — no Strong's number,
   no stable per-word id — so a table would be a copy of the committed file.
3. **No gloss for proper names.** Where the dictionary has no entry the card is
   absent; the word stays plain text.
4. **`UNIQUES.LAT` not loaded** (119 irregular forms: `vult`, `bobus`). It costs
   about 60 tokens in the canon and was not worth the extra parse in this pass;
   it is the first thing to add if the coverage number needs to move.
5. **The Honest copy on the heard-word surface** (`translate.heard.group.latinNote`,
   "Latin has no lexicon … no gloss is claimed") becomes stale once the flag is
   on. It lives in `locales/**`, which this pass may not touch; it needs a
   locale-bearing change before the flag is enabled in production.

## Reproduction

```
python3 scripts/build-latin-lemmas.py --measure     # coverage table
python3 scripts/build-latin-lemmas.py               # rebuild the index
python3 scripts/latin-alignment-probe.py --book John
LATIN_LEMMA_HOVER=1 npm run dev                     # /translate with a Latin source
```

## Files

- `scripts/build-latin-lemmas.py` (new)
- `scripts/latin-alignment-probe.py` (new)
- `lib/data/latin-lemmas.json` (new, generated)
- `lib/latin/lemmas.ts` (new)
- `lib/services/latin-lexicon.ts` (exports `latinKey`)
- `lib/bible/translate-layers.ts` (additive `latinHover`)
- `lib/services/translate-view.ts` (computes it when flagged)
- `components/translate-layers-view.tsx` (card behind the flag)
- `tests/latin/lemma-hover.test.ts` (new)

## Verification, at commit time

```
npx tsc --noEmit                      clean
npx vitest run                        204 files / 3,011 tests passed
                                      (baseline 203 / 2,998; +13 new)
cached_translations rows              31,354        unchanged
prose digest                          0d2b9a50…2fb29 unchanged
metadata digest                       311af09f…7b56 unchanged
```

The metadata digest is the stronger of the two: it is unchanged because this
pass wrote **nothing** to the database — no migration, no import, no row.
