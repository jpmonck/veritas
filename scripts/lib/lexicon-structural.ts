/**
 * The structural matchers behind `scripts/audit-lexicon-structural.ts`.
 *
 * Kept out of the script so the calibration is unit-testable. The two lessons
 * this file encodes (both learned on 2026-11-18):
 *
 * 1. **Coverage, not a run.** The occurrence corpus tokenises compound names:
 *    H1027 בֵּית הָרָם is cited as two rows, בֵּ֣ית and הָרָם֩. Requiring a
 *    contiguous run flagged every such name (hundreds of false positives);
 *    requiring every lemma word to be covered by some cited token does not.
 * 2. **Word-exact matching needs an inflection escape for Hebrew only.** A
 *    lexicon lemma is the absolute singular; the corpus cites plurals,
 *    constructs and suffixed forms (בָּצָל / בְּצָלִים, בַּעֲלָה / בַּעֲלַת).
 *    Comparing consonant stems after stripping common endings removes the
 *    noise without letting a different word through: the first two consonants
 *    must survive, and the reference-headword check still has the final say.
 *
 * Greek uses the consonant skeleton because Greek inflection moves vowels and
 * augments freely (λόγος / λόγῳ / λόγον all keep `lg`); vowel-only words (εἰ,
 * οὐ) fall back to folded letters.
 */
import {
  greekConsonants,
  hebrewConsonants,
  lemmaWordCorresponds,
  writtenWords,
} from './transliteration-integrity'

export type LexiconLanguage = 'hebrew' | 'greek' | 'aramaic'

const GREEK = /[\u0370-\u03ff\u1f00-\u1fff]/

/** A lexical lemma has real letters; Strong's H9010–H9019 are punctuation marks. */
export function hasLexicalLetters(lemma: string): boolean {
  return /[\u0590-\u05ff\u0370-\u03ff\u1f00-\u1fffA-Za-z]/.test(lemma)
}

/**
 * Written words of a lemma or form.
 *
 * `writtenWords` is the Hebrew/Aramaic tokeniser (it drops everything outside
 * the Hebrew block), so Greek must not use it: Greek text would become empty
 * and every Greek row would flag. Greek splits on the same separators and keeps
 * its own letters.
 */
export function tokenWords(language: LexiconLanguage, text: string): string[] {
  if (language !== 'greek') return writtenWords(text)
  return text
    .split(/[\s\u00b7/]+/)
    .map((word) => word.replace(/[^\u0370-\u03ff\u1f00-\u1fff]/g, ''))
    .filter(Boolean)
}

/** The lemma's alternatives (comma/semicolon separated), each as written words. */
export function lemmaAlternatives(language: LexiconLanguage, lemma: string): string[][] {
  return lemma
    .split(/[,;]/)
    .map((part) => tokenWords(language, part))
    .filter((words) => words.length > 0)
}

/**
 * Inflectional endings in the consonant scheme, longest first.
 *
 * Hebrew/Aramaic absolute forms gain ־ִים / ־וֹת in the plural, ־ַת / ־ָה in
 * the construct and feminine, and pronominal suffixes after those. Stripping up
 * to two of them lets בָּצָל meet בְּצָלִים without ever reducing a stem below
 * two consonants, which is what stops בְּ from standing for בֵּית.
 */
const HEBREW_ENDINGS = [
  'ym',
  'wt',
  'yw',
  'yh',
  'yk',
  'nw',
  'km',
  'kn',
  'hm',
  'hn',
  'm',
  'n',
  'k',
  'h',
  'w',
  'y',
  't',
]

function hebrewStem(consonants: string): string {
  let value = consonants
  for (let pass = 0; pass < 2; pass += 1) {
    let stripped = false
    for (const ending of HEBREW_ENDINGS) {
      if (value.endsWith(ending) && value.length - ending.length >= 2) {
        value = value.slice(0, -ending.length)
        stripped = true
        break
      }
    }
    if (!stripped) break
  }
  return value
}

function stripGreek(value: string): string {
  return value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
}

/**
 * Letters only, vocalisation and accents removed.
 *
 * The consonant skeleton drops the silent letters (א, ע) because they are not
 * consonants in the transliteration scheme. A word made only of them — H636
 * אָע "wood", written אָעָא / אָע in the Aramaic of Ezra — therefore has an empty
 * skeleton on both sides and would fail every comparison, including against
 * itself. Comparing the bare letters is exact and cannot excuse anything: two
 * all-guttural words are the same word only when their letters are identical.
 */
function bareLetters(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0591-\u05c7]/g, '')
    .replace(/[^\u0590-\u05ff]/g, '')
}

/** Same written word, ignoring vocalisation (used where the skeleton is empty). */
export function sameLetters(left: string, right: string): boolean {
  const a = bareLetters(left)
  return a.length > 0 && a === bareLetters(right)
}

function consonantCounts(value: string): Map<string, number> {
  const counts = new Map<string, number>()
  for (const char of value) counts.set(char, (counts.get(char) ?? 0) + 1)
  return counts
}

export function similarity(left: string, right: string): number {
  if (!left.length || !right.length) return 0
  const a = consonantCounts(left)
  const b = consonantCounts(right)
  let intersection = 0
  let union = 0
  for (const char of new Set([...a.keys(), ...b.keys()])) {
    const x = a.get(char) ?? 0
    const y = b.get(char) ?? 0
    intersection += Math.min(x, y)
    union += Math.max(x, y)
  }
  return union === 0 ? 1 : intersection / union
}

/**
 * Does this written word correspond to this lemma word?
 *
 * Hebrew/Aramaic first uses the calibrated positional matcher from
 * `transliteration-integrity.ts`, then falls back to stem equality so an
 * inflected occurrence still corresponds to its absolute lemma.
 */
export function wordCorresponds(lemma: string, written: string): boolean {
  if (GREEK.test(lemma) || GREEK.test(written)) {
    const a = greekConsonants(lemma)
    const b = greekConsonants(written)
    if (!a || !b) return stripGreek(lemma) === stripGreek(written)
    if (a === b || a.includes(b) || b.includes(a)) return true
    return similarity(a, b) >= 0.5
  }
  if (lemmaWordCorresponds(lemma, written)) return true
  const a = hebrewConsonants(lemma)
  const b = hebrewConsonants(written)
  if (!a || !b) return a === b ? sameLetters(lemma, written) : false
  if (a.length < 2 || b.length < 2) return a === b && a.length > 0
  const left = hebrewStem(a)
  const right = hebrewStem(b)
  return left === right && left.length >= 2
}

/**
 * Coverage: every word of at least one lemma alternative must be matched by
 * some cited token. Returns the best satisfied fraction (1 means covered).
 */
export function lemmaCoverage(
  language: LexiconLanguage,
  lemma: string,
  forms: ReadonlyArray<string>,
): number {
  const alternatives = lemmaAlternatives(language, lemma)
  if (alternatives.length === 0 || forms.length === 0) return 0
  const corpusWords = forms.flatMap((form) => tokenWords(language, form))
  let best = 0
  for (const words of alternatives) {
    const covered = words.filter((word) => corpusWords.some((token) => wordCorresponds(word, token))).length
    const satisfied = covered / words.length
    if (satisfied > best) best = satisfied
  }
  return best
}

/** Does any reference headword for this number correspond to the entry's lemma? */
export function referenceAgrees(
  language: LexiconLanguage,
  lemma: string,
  headwords: ReadonlyArray<string>,
): boolean {
  for (const headword of headwords) {
    for (const words of lemmaAlternatives(language, lemma)) {
      for (const word of words) {
        for (const referenceWord of tokenWords(language, headword)) {
          if (wordCorresponds(word, referenceWord)) return true
        }
      }
    }
  }
  return false
}
