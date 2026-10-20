# Greek pronunciation convention

The Greek course and the `greek_words.phonetic` column use one convention: the
historical Koine respelling printed in the public-domain Strong's Greek
dictionary (1890). Erasmian classroom spellings are not used for new content.

The reference implementation is `scripts/koine-phonetics.ts`. It converts a
lesson respelling from the Greek `form`, so the Greek text decides the phonemes
and the existing lesson string only supplies word breaks, syllable breaks and
stress position.

## Source rules

- Strong's Greek dictionary (1890) is public domain and is the authority for the
  respellings in the lexicon.
- `https://thehistoricfaith.com/biblical-greek-pronunciation` was consulted only
  to confirm which Koine conventions are standard. No text or data from that
  page is stored in this repository, and nothing at runtime depends on it.
- When the Greek form and the lesson string disagree about the number of words
  or syllables, the converter leaves the string untouched. A blank or an
  unchanged Erasmian string is preferable to a guessed pronunciation.

## Phonemes

| Greek | Strong's | Example |
| --- | --- | --- |
| α | a / ah | ἀγάπη `ag-ah-pay` |
| ε | e / eh | ἐγώ `eg-o` |
| η | ay | ἡμέρα `hay-mer-ah` |
| ι | i / ee | ἰάομαι `ee-ah-om-ahee` |
| ο, ω | o | λόγος `log-os`, φῶς `fos` |
| υ | oo | ὕδωρ `hoo-dore` |
| αι | ahee | καί `kahee` |
| ει | ee / i | εἰς `ice`, εἶπον `ee-pon` |
| οι | oy | οἶκος `oy-kos` |
| υι | wee | υἱός `hwee-os` |
| αυ | ow | αὐτός `ow-tos` |
| ευ, ηυ | yoo, ayoo | πνεῦμα `pnyoo-mah` |
| ου | oo | οὐρανός `oo-ran-os` |
| β γ δ | b g d | βολή `bol-ace` |
| γ before ε η ι | gh | γένος `ghen-os`, γίνομαι `ghin-om-ahee` |
| γ before γ κ χ ξ | ng | ἄγγελος `ang-gel-os` |
| ζ | dz | ζωή `dzo-ay` |
| θ χ φ | th kh f | θεός `theh-os`, Χριστός `khris-tos`, φῶς `fos` |
| ξ ψ | x ps | ξύλον `xoo-lon`, ψυχή `psoo-khay` |
| initial ρ with rough breathing | hr | ῥῆμα `hray-mah` |
| initial vowel with rough breathing | h | ἡμέρα `hay-mer-ah`, υἱός `hwee-os` |

### Final endings

| Greek ending | Strong's | Example |
| --- | --- | --- |
| -ης | -ace | μαθητής `math-ay-tace` |
| -ως | -oce | ἀληθῶς `a-lay-thoce` |
| -ους | -ooce | λόγους `log-ooce` |
| -ευς | -yooce | βασιλεύς `bas-il-yooce` |
| -εις, εἰς | -ice | ἡμεῖς `hay-mice`, εἰς `ice` |
| -αις | -aheece | ταῖς `taheece` |
| -οις | -oice | τούτοις `too-toice` |
| -ομαι, -εται, -ονται | -om-ahee, -e-tahee, -on-tahee | γίνομαι `ghin-om-ahee` |

`Ἰησοῦς` is the documented exception to the `-ους` ending: Strong's keeps
`ee-ay-SOOS`, not `-SOOCE`.

## Lesson house style

- Words are separated by spaces, syllables by hyphens: `en ar-KHAY ho LO-gos`.
- The stressed syllable is uppercase. Stress is never moved by a conversion.
- The converter does not add or remove words, and does not move syllable
  boundaries, except for one case: Erasmian split `ε` and `υ` across two
  syllables (`PNEH-oo-ma`). Koine `ευ` is one syllable, so those two syllables
  are joined (`PNYOO-ma`). Doubled consonants keep the boundary the lesson
  already had, even where that is not Strong's preferred division.
- That `ευ` join is applied only where the merge is unambiguous. Strings whose
  syllables do not line up cleanly with the Greek form are left unchanged
  rather than guessed at, so a small number of strings (`nay-STEH-oo-sin`,
  `po-REH-oo-tai` and a few others) still show the older two-syllable split.
  They are known and deliberate, not an oversight.

## Lexicon notes

- `greek_words.phonetic` stores the Strong's respelling with apostrophes
  removed and, for most rows, without uppercase stress. A minority of rows keeps
  the capitalised-stress house form.
- 75 extended entries (`G20447`, `G20833`, `G6000`-`G6095`, and a few others)
  have no Strong's entry and therefore no phonetic. They are intentionally
  blank: the derivation rules reproduce 95.8% of the phonemes on rows that do
  have a source, and only 97.4% of syllable counts, with no reliable stress
  ground truth. A blank is better than a wrong pronunciation.
