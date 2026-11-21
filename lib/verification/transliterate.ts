/**
 * Deterministic transliteration of a written form.
 *
 * The occurrences table carries the *lemma's* transliteration (`δικαιούμενοι`
 * is stored as `dikaioō`, the lemma's), so comparing an inflected form's
 * transliteration against the row alone would fail every correct answer. The
 * route already depends on these two libraries to transliterate original text
 * (`app/api/translation/ai/route.ts:515-548`); using the same implementations
 * keeps the comparison to one scheme family. Aramaic uses the Hebrew
 * transliterator, exactly as the route does.
 */
import { transliterate as greekTransliterate } from 'greek-transliteration'
import { transliterate as hebrewTransliterate } from 'hebrew-transliteration'

import type { Language } from './types'

export function transliterateForm(language: Language, form: string): string | null {
  if (!form.trim()) return null
  try {
    return language === 'greek' ? greekTransliterate(form) : hebrewTransliterate(form)
  } catch {
    return null
  }
}

/** Case-, diacritic- and punctuation-insensitive comparison key. */
export function transliterationKey(value: string): string {
  return value
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')
}

/**
 * `aiv-21`: how two transliterations of *the same written form* compare.
 *
 * `match`          — the two strings are readings of the same letters under the
 *                    recognised schemes.
 * `scheme-variant` — the consonants agree, but the vocalisation does not. A
 *                    Hebrew lexical transliteration is often the *lemma's*, and
 *                    the corpus's pointed forms and the model's scheme can
 *                    disagree on a full vowel (`qedoshim` vs the lemma's
 *                    `qadosh`). That is not adjudicable, so the claim is kept
 *                    unresolved rather than called false.
 * `mismatch`       — the consonants disagree. The asserted string names a
 *                    different consonantal word, which is a contradiction.
 *
 * The fold is typed and bounded, not fuzzy. It recognises only *documented*
 * scheme differences: vowel length marks (removed with the other combining
 * marks), Greek `y`/`ou` for upsilon, `ph`/`th`/`kh`/`ch`/`rh` digraphs and the
 * `gg`/`ng`/`gk`/`nk` nasal spellings; Hebrew/Aramaic spirantisation
 * (`b`/`v`/`w`, `p`/`f`/`ph`, `k`/`kh`/`ch`), `q`/`k`, `ts`/`tz`/`s` for
 * tsade, `sh`/`s` for shin, and the one genuinely ambiguous pair —
 * `ch`/`kh`/`h`/`k` may all spell כ or ח. Those ambiguities stay separate
 * alternatives, so the comparison never replaces a consonant with a different
 * one; it asks whether *some* reading of the two strings coincides, position
 * by position, in order.
 *
 * Two Hebrew-only markings are lenient, and at most **one** of them may be used
 * in a single comparison:
 *
 * - one dagesh-forte doubling (`hinneni` / `hineni`, `haggoy` / `hagoy`), a
 *   doubled consonant written once by the other scheme;
 * - a silent final he (`nakah` / `naka`, `tovah` / `toba`).
 *
 * Composing them would erase a real final consonant: `chanah` (חָנָה,
 * "encamped") would lose its he and `chanan` (חָנָן, "gracious") its final
 * nun, and the two distinct words would match. Requiring one operation at a
 * time keeps `chanah` / `chanan` a `mismatch`. The cost is two live Ruth 1:13
 * pairs (`tesavrenah` / `tsabberna`, `te'agennah` / `teagena`) that really do
 * need both markings; they stay `mismatch` rather than open that hole.
 *
 * Vowels are compared as an ordered string for Greek (strictly: a different
 * vowel is a different form) and for Hebrew (a single inserted or dropped
 * vowel — the shewa/help vowel a scheme may or may not write — is tolerated;
 * a substituted vowel is `scheme-variant`, never `match`).
 *
 * The safety property is asserted in
 * `tests/verification/aiv-21-transliteration.test.ts`: the protected wrong
 * forms stay non-matches. `ἀγαπάω`/`ἀγάπῃ` and `τίθειται`/`τέθειται` differ in
 * a vowel, which Greek does not fold; `λέγω`/`λόγος` and
 * `τελώνης`/`τελώνιον` differ in a consonant or its position;
 * `φάρμακον`/`φάρμακος` differ in the final consonant; and
 * `chanah`/`chanan` need two lenient operations at once, so they stay apart.
 */
export type TransliterationComparison = 'match' | 'scheme-variant' | 'mismatch'

interface SchemeKey {
  /** Ordered vowel letters, with length marks already removed. */
  vowels: string
  /**
   * True only when the spelling ends in a literal he that is not the `h` of a
   * digraph (`sh`, `th`, `ch`, `kh`, `ph`). The silent-final-he fold is keyed
   * on the written letter, not on whether some reading of the last consonant
   * *could* be h: `melech` ends in kaf, and must not lose it.
   */
  finalHe: boolean
  /**
   * Each variant is one reading of the consonant stream, position by position.
   * Most strings have one; `ts`/`tz` may be a single tsade or a `t` + `s`
   * cluster (`tesavrenah` writes the prefix and the root apart, while
   * `tsabberna` writes them together), so that spelling has two readings.
   */
  consonantVariants: Array<Array<Set<string>>>
}

const VOWELS = new Set(['a', 'e', 'i', 'o', 'u'])

function baseLetters(value: string): string {
  return value
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^a-z]/g, '')
}

/**
 * Collapse a doubled run in a Greek spelling (`rr`, `ss`, `tt`). Greek schemes
 * write a geminate once or twice; this makes the spelling the same before
 * consonants are read. Hebrew keeps its runs: there a doubled letter may be a
 * dagesh forte or two real consonants, and the comparison decides that with the
 * bounded single fold in `consonantsAgree`.
 */
function collapseRuns(value: string): string {
  return value.replace(/(.)\1+/g, '$1')
}

const GREEK_DIGRAPHS: Record<string, string> = {
  ph: 'f',
  th: 't',
  sh: 's',
  kh: 'k',
  ch: 'k',
  rh: 'r',
  gk: 'k',
  ng: 'g',
  nk: 'k',
}

/**
 * `ts`/`tz` may spell tsade (one consonant) or a `t` + `s` cluster at a
 * morpheme boundary (`tesavrenah` = ת + שׂ, `tsabberna` = the same letters
 * joined). Both readings are kept; the comparison accepts either.
 */
const HEBREW_TSADHE: Array<Array<string>> = [['s'], ['t', 's']]

const HEBREW_DIGRAPHS: Record<string, string[]> = {
  ph: ['p'],
  th: ['t'],
  sh: ['s'],
  kh: ['k', 'h'],
  ch: ['k', 'h'],
}

/** The variants a string may have. Bounded: only tsade branches the stream. */
const MAX_CONSONANT_VARIANTS = 8

const HEBREW_SINGLES: Record<string, string[]> = {
  q: ['k'],
  w: ['v'],
  b: ['v'],
  f: ['p'],
  c: ['k'],
  k: ['k'],
  h: ['h', 'k'],
  j: ['i'],
}

function appendReading(
  variants: Array<Array<Set<string>>>,
  readings: string[],
): Array<Array<Set<string>>> {
  return variants.map((variant) => [...variant, new Set(readings)])
}

function branchReading(
  variants: Array<Array<Set<string>>>,
  alternatives: Array<Array<string>>,
): Array<Array<Set<string>>> {
  const next: Array<Array<Set<string>>> = []
  for (const variant of variants) {
    for (const alternative of alternatives) {
      next.push([...variant, ...alternative.map((reading) => new Set([reading]))])
      if (next.length >= MAX_CONSONANT_VARIANTS) return next
    }
  }
  return next
}

function greekKey(value: string): SchemeKey {
  const base = collapseRuns(baseLetters(value))
  const vowels: string[] = []
  let consonants: Array<Array<Set<string>>> = [[]]
  for (let index = 0; index < base.length; index += 1) {
    const pair = base.slice(index, index + 2)
    if (GREEK_DIGRAPHS[pair]) {
      consonants = appendReading(consonants, [GREEK_DIGRAPHS[pair]])
      index += 1
      continue
    }
    const letter = base[index]
    if (letter === 'y' || VOWELS.has(letter)) {
      vowels.push(letter === 'y' ? 'u' : letter)
      continue
    }
    consonants = appendReading(consonants, [letter])
  }
  // `ou` and a single upsilon are the same vowel to both schemes.
  const vowelString = vowels.join('').replace(/ou/g, 'u')
  return { vowels: vowelString, consonantVariants: consonants, finalHe: false }
}

function hebrewKey(value: string): SchemeKey {
  const base = baseLetters(value)
  const vowels: string[] = []
  let consonants: Array<Array<Set<string>>> = [[]]
  for (let index = 0; index < base.length; index += 1) {
    const pair = base.slice(index, index + 2)
    if (pair === 'ts' || pair === 'tz') {
      consonants = branchReading(consonants, HEBREW_TSADHE)
      index += 1
      continue
    }
    if (HEBREW_DIGRAPHS[pair]) {
      consonants = appendReading(consonants, HEBREW_DIGRAPHS[pair])
      index += 1
      continue
    }
    const letter = base[index]
    if (letter === 'y') {
      vowels.push('i')
      continue
    }
    if (VOWELS.has(letter)) {
      vowels.push(letter)
      continue
    }
    consonants = appendReading(consonants, HEBREW_SINGLES[letter] ?? [letter])
  }
  return {
    vowels: vowels.join(''),
    consonantVariants: consonants,
    // A literal final he, but not the h of `sh`, `th`, `ch`, `kh` or `ph`.
    finalHe: /[^shtckp]h$/.test(base),
  }
}

function schemeKey(language: Language, value: string): SchemeKey {
  return language === 'greek' ? greekKey(value) : hebrewKey(value)
}

type ConsonantVariant = Array<Set<string>>

/** Position-wise agreement, in order — never a bag of letters. */
function sameConsonants(left: ConsonantVariant, right: ConsonantVariant): boolean {
  return (
    left.length === right.length &&
    left.every((readings, index) =>
      [...readings].some((reading) => right[index].has(reading)),
    )
  )
}

/**
 * The one dagesh-forte fold: drop a single consonant from an adjacent pair of
 * identical singleton readings. Position is not restricted — `hagoy` / `haggoy`
 * doubles the final consonant before its vowel letter — but the fold is applied
 * on its own, never together with the silent final he.
 */
function reduceOneGeminate(variant: ConsonantVariant): ConsonantVariant[] {
  const reductions: ConsonantVariant[] = []
  for (let index = 0; index + 1 < variant.length; index += 1) {
    const first = variant[index]
    const second = variant[index + 1]
    if (first.size !== 1 || second.size !== 1) continue
    if ([...first][0] !== [...second][0]) continue
    reductions.push([...variant.slice(0, index), ...variant.slice(index + 1)])
  }
  return reductions
}

/** The one silent-final-he fold: drop a final `h` reading from one side. */
function dropFinalHe(key: SchemeKey, variant: ConsonantVariant): ConsonantVariant | null {
  if (!key.finalHe) return null
  const last = variant[variant.length - 1]
  if (!last || !last.has('h')) return null
  return variant.slice(0, -1)
}

/**
 * Consonant agreement with at most one Hebrew lenient marking. Greek gets the
 * exact comparison only: its geminates are folded while the spelling is read.
 * A geminate and a silent final he are never combined — that is what keeps
 * `chanah` / `chanan` apart.
 */
function consonantsAgree(left: SchemeKey, right: SchemeKey, language: Language): boolean {
  const lenient = language !== 'greek'
  for (const leftVariant of left.consonantVariants) {
    for (const rightVariant of right.consonantVariants) {
      if (sameConsonants(leftVariant, rightVariant)) return true
      if (!lenient) continue
      // One silent final he, and nothing else.
      const leftWithoutHe = dropFinalHe(left, leftVariant)
      if (leftWithoutHe && sameConsonants(leftWithoutHe, rightVariant)) return true
      const rightWithoutHe = dropFinalHe(right, rightVariant)
      if (rightWithoutHe && sameConsonants(leftVariant, rightWithoutHe)) return true
      // Or one dagesh forte, and nothing else.
      for (const reduction of reduceOneGeminate(leftVariant)) {
        if (sameConsonants(reduction, rightVariant)) return true
      }
      for (const reduction of reduceOneGeminate(rightVariant)) {
        if (sameConsonants(leftVariant, reduction)) return true
      }
    }
  }
  return false
}

/** One inserted or dropped vowel, which is how schemes write a shewa. */
function oneVowelInsertionOrDeletion(left: string, right: string): boolean {
  if (Math.abs(left.length - right.length) !== 1) return false
  const [shorter, longer] = left.length < right.length ? [left, right] : [right, left]
  for (let index = 0; index < longer.length; index += 1) {
    if (longer[index] === shorter[index]) continue
    if (!VOWELS.has(longer[index])) return false
    return longer.slice(0, index) + longer.slice(index + 1) === shorter
  }
  return false
}

/**
 * Compare an asserted transliteration with every transliteration the oracle
 * offers for the same form. The caller guarantees `form` has already been
 * matched to a token of the verse; this function only asks whether the asserted
 * string can describe that form.
 */
export function compareTransliterations(
  asserted: string,
  candidates: readonly string[],
  language: Language,
): TransliterationComparison {
  const left = schemeKey(language, asserted)
  if (!left.consonantVariants.some((variant) => variant.length)) return 'mismatch'
  let variant = false
  for (const candidate of candidates) {
    if (!candidate.trim()) continue
    const right = schemeKey(language, candidate)
    if (!consonantsAgree(left, right, language)) continue
    if (left.vowels === right.vowels) return 'match'
    if (language === 'greek') continue
    // An unpointed oracle form contributes no vowels at all, so the asserted
    // vocalisation is neither confirmed nor denied.
    if (!left.vowels || !right.vowels) {
      variant = true
      continue
    }
    if (oneVowelInsertionOrDeletion(left.vowels, right.vowels)) return 'match'
    variant = true
  }
  return variant ? 'scheme-variant' : 'mismatch'
}
