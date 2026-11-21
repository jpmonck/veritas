/**
 * `aiv-19`. The dictionary form a study cites, matched to the lemma the verse
 * actually carries.
 *
 * The problem
 * -----------
 * A study writes the English gloss, then the lexical form in apposition —
 * *"the marketplaces (ἀγοραί)"*, *"the robes (στολαί)"*, *"the steps
 * (ἀναβαθμοί)"* — while the verse prints an oblique case (`ἀγοραῖς`, `στολαῖς`,
 * `ἀναβαθμούς`). That is how a lexicon names a word: the nominative plural
 * matches the English plural. It is not a claim that the verse spells the
 * nominative.
 *
 * The verifier's lexical check compares surface forms. `ἀγοραί` ≠ `ἀγοραῖς`
 * byte-wise, so it reports a contradiction — a false positive that put red
 * badges on correct citations. The face-saving rule is a lemma comparison, but
 * the corpus cannot resolve these forms: `lexicon_forms_for` is a *written-form*
 * index over the occurrence tables, and a nominative plural that no New
 * Testament verse happens to print (ἀγοραί, στολαί) is filed under nothing.
 *
 * Why forward generation, and not a stem
 * --------------------------------------
 * The repo already settled this question for lexicon search
 * (`lib/services/greek-inflection.ts`): generate the documented paradigm cells
 * **from the entry's own lemma**, and treat an exact hit as a spelling of that
 * entry. That is deliberately forward generation, not query-side stemming — the
 * lemma is never cut down to a stem a rule could grow into a different word, and
 * every generated string is a cell the grammar of that declension writes.
 *
 * This module does the same thing in Greek script, and only in one direction:
 *
 *   · every cell is generated from the **verse's own indexed lemma** and the
 *     **verse's own morphology code**, so nothing is inferred from the cited
 *     string;
 *   · the cited string is compared **exactly** after NFD/accent folding, with
 *     no similarity score, no edit distance, no prefix test;
 *   · the declension is chosen by the verse token's parse (noun vs adjective,
 *     masculine/feminine/neuter), never by the cited word. That is what keeps a
 *     different lexeme out: φάρμακον is a well-formed accusative of the
 *     *adjective* φάρμακος (G5333, neuter `N-GPN` at Revelation 9:21 via the
 *     3rd-declension arm), but it is **not** a cell of that token's neuter
 *     paradigm, which writes φάρμακα/φαρμάκων, so the citation of the noun
 *     G5332 still contradicts.
 *   · when the morphology does not identify a nominal class — a verb, a
 *     preposition, a missing code — no cell is generated and the claim fails
 *     closed, exactly as it does today.
 *
 * What it deliberately cannot do
 * ------------------------------
 *   · verbs: τίθειται is not generated from τίθημι, because a verb has no case
 *     paradigm and its lemma is not in any nominal class;
 *   · a different lexeme that shares an ending: ἀγαπάω is not a cell of ἀγάπη,
 *     λέγω is not a cell of λόγος, τελώνης is not a cell of τελώνιον;
 *   · a spelling variant the corpus files under another lemma: φαιλόνης is not a
 *     cell of φελόνης (the -αι-/-ε- difference is a spelling, not a suffix);
 *   · a lemma the corpus spells differently from the cited word: φιλοξενία is
 *     not a cell of the filed lemma φιλονεξία.
 */

import { normalizeGreek } from '@/scripts/lib/scripture-normalize'

import type { VerseToken } from './types'

/** A noun's or adjective's case/number cells, as folded Greek script. */
const NOMINAL_MORPH = /^(?:N|A)-/

interface Parse {
  pos: 'noun' | 'adjective'
  gender: 'M' | 'F' | 'N'
}

/**
 * The TAGNT parse, read only for the two facts the generation needs: is the
 * token a noun or an adjective, and what gender is it? A code that does not
 * carry both (`V-RPI-3S`, `PREP`, a Hebrew `HVqp3ms`, a numeral's `A-NUI`)
 * yields null, and the caller fails closed.
 */
function parseNominal(morph: string | null | undefined): Parse | null {
  if (!morph || !NOMINAL_MORPH.test(morph)) return null
  // `N-NSM`, `N-NSM-P`, `N-GSM-T`, `A-GPN` — the gender is the last letter of
  // the first parse segment, not of the whole code.
  const code = morph.split('-')[1] ?? ''
  const gender = code.slice(-1)
  if (gender !== 'M' && gender !== 'F' && gender !== 'N') return null
  return { pos: morph.startsWith('A-') ? 'adjective' : 'noun', gender }
}

/** Append `stem + ending` for every ending, folded like the corpus folds. */
function add(stem: string, endings: readonly string[], out: Set<string>): void {
  for (const ending of endings) {
    const cell = normalizeGreek(`${stem}${ending}`)
    if (cell) out.add(cell)
  }
}

/**
 * Second declension in -ος: masculine/feminine (-ου, -ῳ, -ον, -ε, -οι, -οις,
 * -ους, -ων). The nominative is the lemma and is omitted. Every ending is
 * written **folded**, the way `normalizeGreek` spells it (final sigma → σ), so
 * a generated cell compares to a folded citation byte for byte.
 */
const SECOND_OS = ['ου', 'ω', 'ον', 'ε', 'οι', 'οισ', 'ουσ', 'ων'] as const
/** Second declension neuter in -ον (-ου, -ῳ, -ον, -α, -οις, -ων). */
const SECOND_ON = ['ου', 'ω', 'ον', 'α', 'οισ', 'ων'] as const
/** First declension feminine in -α (ἀγορά, μεθοδεία, μεμβράνα). */
const FIRST_A = ['ασ', 'α', 'αν', 'αι', 'αισ', 'ασ', 'ων'] as const
/** First declension feminine in -η (στολή, ἀγάπη, ἡδονή, παραβολή). */
const FIRST_E = ['ησ', 'η', 'ην', 'αι', 'αισ', 'ασ', 'ων'] as const
/** First declension masculine in -ης (τραπεζίτης, βασανιστής, αὐλητής). */
const FIRST_ES = ['ου', 'η', 'ην', 'α', 'αι', 'αισ', 'ασ', 'ων'] as const
/** First declension masculine in -ας (νεανίας). */
const FIRST_AS = ['ου', 'α', 'αν', 'αι', 'αισ', 'ασ', 'ων'] as const
/** Third declension neuter in -μα: the stem keeps the μ and adds -τ-. */
const THIRD_MA = ['οσ', 'ι', 'α', 'ων', 'ασι', 'ασιν'] as const
/** Third declension -ις stems: -ιδ- (σπυρίς) and -ιτ- (χάρις). */
const THIRD_IS = ['οσ', 'ι', 'α', 'εσ', 'ων', 'σι', 'σιν'] as const
/** Third declension -εύς (γραμματεύς, βασιλεύς). */
const THIRD_EUS = ['εωσ', 'ει', 'εα', 'εισ', 'εων', 'ευσι', 'ευσιν'] as const
/** Third declension neuter in -ος (γένος): -ους, -ει, -ος, -η, -εσι, -ων. */
const THIRD_OS_NEUTER = ['ουσ', 'ει', 'οσ', 'η', 'εσι', 'εσιν', 'ων'] as const

/**
 * Every documented case/number cell of `lemma`, folded, given the verse token's
 * parse. Returns null when the lemma's class cannot be typed — a verb, an
 * adverb, a short or unusual lemma — so that the caller keeps its contradiction.
 *
 * The set is a superset of any one dialect's paradigm only where a documented
 * alternative exists (the feminine of a -ος adjective is -η in some words and
 * -α in others; a -ις stem is -ιδ- or -ιτ-). No ending is invented.
 */
export function greekParadigmCells(lemma: string, morph: string | null | undefined): string[] | null {
  const key = normalizeGreek(lemma)
  const parse = parseNominal(morph)
  if (!parse || key.length < 4) return null
  const out = new Set<string>()

  if (key.endsWith('ησ')) {
    if (parse.pos !== 'noun' || parse.gender === 'N') return null
    add(key.slice(0, -2), FIRST_ES, out)
  } else if (key.endsWith('ασ')) {
    if (parse.pos !== 'noun' || parse.gender !== 'M') return null
    add(key.slice(0, -2), FIRST_AS, out)
  } else if (key.endsWith('η')) {
    if (parse.pos === 'noun' && parse.gender !== 'F') return null
    add(key.slice(0, -1), FIRST_E, out)
  } else if (key.endsWith('α') && !key.endsWith('μα')) {
    if (parse.pos === 'noun' && parse.gender !== 'F') return null
    add(key.slice(0, -1), FIRST_A, out)
  } else if (key.endsWith('οσ')) {
    const stem = key.slice(0, -2)
    if (parse.pos === 'adjective') {
      // Three-termination adjectives: masculine/feminine/neuter. The feminine
      // is -η in some words and -α in others, and both are documented cells.
      add(stem, SECOND_OS, out)
      add(stem, FIRST_E, out)
      add(stem, FIRST_A, out)
      add(stem, SECOND_ON, out)
    } else if (parse.gender === 'N') {
      // A noun filed under an -ος lemma with a neuter parse is a 3rd-declension
      // neuter (γένος), not a 2nd-declension masculine.
      add(stem, THIRD_OS_NEUTER, out)
    } else {
      add(stem, SECOND_OS, out)
    }
  } else if (key.endsWith('ον')) {
    if (parse.gender !== 'N') return null
    add(key.slice(0, -2), SECOND_ON, out)
  } else if (key.endsWith('μα')) {
    if (parse.gender !== 'N') return null
    add(`${key}τ`, THIRD_MA, out)
  } else if (key.endsWith('ισ')) {
    if (parse.gender !== 'F') return null
    const stem = key.slice(0, -2)
    add(`${stem}ιδ`, THIRD_IS, out)
    add(`${stem}ιτ`, THIRD_IS, out)
  } else if (key.endsWith('ευσ')) {
    if (parse.pos !== 'noun' || parse.gender !== 'M') return null
    add(key.slice(0, -3), THIRD_EUS, out)
  } else {
    return null
  }

  // The lemma itself is not an inflection; the exact-form/lemma check already
  // covers it, and including it would blur the evidence sentence.
  out.delete(key)
  return out.size > 0 ? [...out] : null
}

export interface SameLemmaCarrier {
  token: VerseToken
  lemma: string
}

/**
 * The first token of the verse whose own lemma has `form` as a documented
 * inflection. The cited string is never analysed; only the verse's lemma and
 * parse are. A token with no lemma or no nominal parse can never match, so an
 * unidentifiable form fails closed.
 */
export function greekParadigmCarrier(
  tokens: ReadonlyArray<VerseToken>,
  form: string,
): SameLemmaCarrier | null {
  const target = normalizeGreek(form)
  if (target.length < 4) return null
  for (const token of tokens) {
    if (!token.lemma) continue
    const cells = greekParadigmCells(token.lemma, token.morph)
    if (!cells) continue
    if (cells.includes(target)) return { token, lemma: token.lemma }
  }
  return null
}
