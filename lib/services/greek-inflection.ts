/**
 * Greek case-ending spelling variants, generated from the entry's own lemma.
 *
 * The problem
 * -----------
 * `greek_words.transliteration` stores the **lemma**: `theos`, `christos`,
 * `kyrios`, `pater`, `logos`, `pistis`, `charis`, `soma`, `Iēsous`. A reader who
 * meets these words in a text meets the inflected form — `theou`, `christou`,
 * `kyriou`, `patros`, `logou`, `pisteos`, `charitos`, `somatos`, `iesou` — and
 * types that. Nothing in the catalogue spells `theou`, so the search returned a
 * sound-alike instead (G2333 Θευδᾶς "Theudas" for `theou`,
 * G5558 χρυσόω for `christou`, G2959 κυρία for `kyriou`) or nothing at all.
 *
 * How it is fixed
 * ---------------
 * The catalogue generates, once per cached load, the documented inflected
 * spellings of every entry from that entry's own lemma, and an exact match on
 * one of them is a spelling of *that entry*. This is deliberately **forward
 * generation**, not query-side stemming:
 *
 *  · `nomos` generates `nomou`, `nomon`, `nomoi` … — it never becomes the stem
 *    `nom`, so no stripping rule can turn one word into another.
 *  · every generated string is an attested paradigm cell of this lemma, so a
 *    hit is not a fuzzy neighbour. `theou` cannot reach `theatron`, because
 *    nothing generates `theou` from `theatron`.
 *  · the band is below identity (see `LEXICON_RANK.inflected`), so an entry
 *    whose own transliteration or gloss is the typed string still leads. A
 *    reader who types a lemma matches it exactly and is unaffected.
 *
 * Endings folded, and why
 * -----------------------
 * Two declensions cover almost every Greek noun the reader meets:
 *
 *   -os (masc./fem. 2nd, also 3rd-decl. neut. in -os)
 *       -ou, -ō, -on, -e, -oi, -ois, -ous, -ōn, and the Epic/Ionic -eos
 *       (`theou`, `logon`, `logo`, `logoi`, `logous`; `geneos`, `teleos`)
 *   -on (2nd-decl. neut.)
 *       -ou, -ō, -a, -ois, -ōn (`dōron` → `dōrou`, `dōra`)
 *   -ē (1st-decl. fem., folded to -e)
 *       -ēs, -ē, -ēn, -ais, -ōn (`graphē` → `graphēs`, `graphēn`)
 *   -a (1st-decl. fem.)
 *       -as and -ēs, -a and -ē, -an and -ēn, -ais, -ōn (`basileia` →
 *       `basileias`; `doxa` → `doxēs`, `doxan`)
 *   -ēs (1st-decl. masc.)
 *       -ou, -ē, -ēn, -ai, -ōn (`prophētēs` → `prophētou`, `prophētēn`)
 *   -ma (3rd-decl. neut., stem in -mat-)
 *       -atos, -ati, -ata, -atōn, -asi (`sōma` → `sōmatos`)
 *   -is (3rd-decl. fem.)
 *       -eōs, -ei, -in, -eis, -eōn, -esi (`pistis` → `pisteōs`);
 *       -itos, -iti, -ita, -ites (`charis` → `charitos`);
 *       -idos, -idi (`elpis` → `elpidos`)
 *   -ēr/-er (3rd-decl. masc., vowel syncope)
 *       -ros, -ri, -ra, -era, -eres, -erōn, -eras, -rsi, and the -dros of
 *       `anēr` (`patēr` → `patros`, `patera`)
 *   -ous (3rd-decl., e.g. `Iēsous`)
 *       -ou, -oun (`Iēsous` → `Iēsou`)
 *
 * Endings refused
 * ---------------
 *  · Consonant-stem `-ous`/`-odos` (πούς → ποδός `podos`, ὀδούς → ὀδόντος):
 *    the stem is not recoverable from the nominative by a rule worth trusting,
 *    and guessing it would put a wrong number in front of a reader.
 *  · `-n` stems (ποιμήν → ποιμένος `poimenos`), liquid `-r` neuters, and the
 *    `-y`/`-u` stems of ἰχθύς: same reason — the genitive changes the stem.
 *  · Any vowel-only ending such as stripping `-os` to `-o` (`nomos` → `nom`).
 *    That is deletion, not inflection, and it is what turn `nomos` into a
 *    three-letter neighbour of unrelated words.
 *  · Contract verbs and second aorists (`agapaō` → `agapō`): a reader typing a
 *    verb form is asking for a parse, not a lexicon entry, and the corpus stores
 *    the uncontracted lemma.
 *
 * Pure: no I/O, no module state.
 */

import { foldTransliteration } from '@/lib/services/transliteration-match'

/** The folded spelling an entry's own lemma is compared by. */
export function greekLemmaKey(lemmaOrTransliteration: string): string {
  return foldTransliteration(lemmaOrTransliteration)
}

function addEndings(stem: string, endings: readonly string[], out: Set<string>): void {
  if (stem.length < 2) return
  // Endings are written the way a grammar writes them (`-eōs`, `-ōn`), so the
  // generated spelling is folded exactly like a typed query: otherwise
  // `pisteōs` would never equal a reader's `pisteos`.
  for (const ending of endings) out.add(foldTransliteration(`${stem}${ending}`))
}

/**
 * Every inflected spelling this lemma's paradigm is documented to write, folded
 * the same way a typed query is. Deterministic and order-insensitive.
 */
export function greekInflectedSpellings(lemma: string): string[] {
  const key = greekLemmaKey(lemma)
  if (key.length < 3) return []
  const out = new Set<string>()

  // `-ma` before `-a`: the third-declension stem keeps the μ and adds -τ-
  // (`sōma` → `sōmat-os`, `onoma` → `onomat-os`).
  if (key.endsWith('ma')) {
    const stem = `${key.slice(0, -2)}mat`
    addEndings(stem, ['os', 'i', 'a', 'ōn', 'on', 'asi'], out)
  } else if (key.endsWith('ēs')) {
    addEndings(key.slice(0, -2), ['ou', 'ē', 'e', 'ēn', 'en', 'ai', 'ōn', 'on', 'ais'], out)
  } else if (key.endsWith('os')) {
    // 2nd declension, and the 3rd-declension neuters in -os (`genos`).
    addEndings(key.slice(0, -2), ['ou', 'ō', 'o', 'on', 'e', 'oi', 'ois', 'ous', 'ōn', 'eos'], out)
  } else if (key.endsWith('on')) {
    addEndings(key.slice(0, -2), ['ou', 'ō', 'o', 'a', 'ois', 'ōn'], out)
  } else if (key.endsWith('is')) {
    const stem = key.slice(0, -2)
    addEndings(stem, ['eōs', 'eo', 'ei', 'in', 'eis', 'eōn', 'esi', 'itos', 'iti', 'ita', 'ites', 'idos', 'idi'], out)
  } else if (key.endsWith('er')) {
    // `patēr` → `patros` (syncope) and `sōtēr` → `sōtēros` (no syncope) are both
    // generated; only the string a reader types can match, so the unused set
    // costs nothing and neither reading is guessed.
    const stem = key.slice(0, -2)
    addEndings(
      stem,
      ['ros', 'ri', 'ra', 'era', 'eres', 'erōn', 'eras', 'rsi', 'dros', 'dri', 'dra', 'eros', 'ero', 'eron'],
      out,
    )
  } else if (key.endsWith('ous')) {
    // `Iēsous` → `Iēsou`, `Iēsoun`: the stem is the part before `-ous`, and the
    // οῦ contracts to -ου. The consonant-stem -ους/-οδος class (πούς → ποδός) is
    // refused above, so no other reading is guessed here.
    addEndings(key.slice(0, -3), ['ou', 'oun'], out)
  } else if (key.endsWith('ē') || key.endsWith('e')) {
    addEndings(key.slice(0, -1), ['ēs', 'es', 'ē', 'e', 'ēn', 'en', 'ais', 'ōn', 'on'], out)
  } else if (key.endsWith('a')) {
    addEndings(key.slice(0, -1), ['as', 'es', 'a', 'ē', 'e', 'an', 'ēn', 'ais', 'ōn', 'on'], out)
  }

  // A generated spelling of the lemma itself is not an inflection.
  out.delete(key)
  return [...out]
}
