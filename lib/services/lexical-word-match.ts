import type { OriginalLanguageWord } from '@/lib/schemas/theological'

/**
 * Which original-language word an English surface form is being asked about.
 *
 * The research panel lets a reader click an English word in a verse and shows
 * that word's Greek or Hebrew entry. The click carries the English token's
 * index, but English and Greek word order only roughly correspond, and the
 * older matcher resolved the gap with progressively looser guesses: a
 * transliteration prefix coincidence, "any particle" for a function word, and
 * an English word split on its vowels and matched against any two-letter part
 * of any transliteration or definition. Measured on John 1:14 at `d048663`,
 * clicking "dwelt" answered λόγος G3056 ("word"), "became" answered καὶ G2532
 * ("and"), "the" answered ἐθεασάμεθα G2300 ("behold"), and "us" answered ἐν
 * G1722 ("in") — each a confident-looking word study of a word the reader did
 * not click.
 *
 * This module replaces the guesses with two tests a reader can defend: the
 * candidate's transliteration is the clicked word, or the clicked word is a
 * gloss in the candidate's definition (its leading gloss, or a whole word of
 * it). A word the definition does not name returns `null` — the panel already
 * says "No lexical data available" for that — because an absent entry is honest
 * and a wrong Strong's number is not. Definitions are Strong's dictionary text
 * ("flesh (as stripped of the skin)", "glory (as very apparent)"), so a
 * sentence-like gloss usually matches; a context-specific translation ("dwelt"
 * for σκηνόω) usually does not, and is left unanswered rather than mislabelled.
 */

/** Function words that appear in almost every definition; they may only match a leading gloss. */
const FUNCTION_WORDS = new Set([
  'the', 'and', 'but', 'for', 'nor', 'yet', 'not', 'are', 'was', 'were', 'been', 'being',
  'have', 'has', 'had', 'does', 'did', 'him', 'her', 'his', 'she', 'they', 'them', 'their',
  'this', 'that', 'these', 'those', 'with', 'from', 'unto', 'into', 'upon', 'than', 'then',
  'also', 'even', 'very', 'much', 'more', 'most', 'may', 'might', 'can', 'could', 'would',
  'should', 'shall', 'will', 'who', 'whom', 'whose', 'which', 'what', 'when', 'where', 'why',
  'how', 'all', 'any', 'one', 'two', 'its', 'our', 'your', 'you', 'out', 'off', 'over', 'under',
])

/** Lowercase, strip accents and punctuation, and collapse runs to one space. */
function fold(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
}

/** The words of a definition, as whole tokens. */
function definitionWords(definition: string): string[] {
  return fold(definition).split(' ').filter(Boolean)
}

/** Does this candidate's entry name the clicked English word? */
function namesWord(word: string, candidate: OriginalLanguageWord): boolean {
  const folded = fold(word)
  if (!folded) return false
  if (fold(candidate.transliteration) === folded) return true

  const words = definitionWords(candidate.definition ?? '')
  if (words.length === 0) return false
  // Strong's definitions lead with the gloss: "flesh (as stripped…)", "the
  // reflexive pronoun self…", "and, also, even…".
  if (words[0] === folded) return true
  // A later gloss is only trusted for content words, so "the" and "and" cannot
  // match whichever definition happens to contain them.
  return folded.length >= 3 && !FUNCTION_WORDS.has(folded) && words.includes(folded)
}

/**
 * The original-language candidate the clicked English word names, or `null`.
 *
 * A position, when the caller has one, is a hint about where to look first: the
 * exact slot, then its immediate neighbours, then the whole verse. Every hit
 * still has to pass `namesWord`, so the hint narrows an answer but can never
 * manufacture one.
 */
export function matchOriginalLanguageWord(
  word: string,
  candidates: readonly OriginalLanguageWord[],
  position?: number,
): OriginalLanguageWord | null {
  if (!word?.trim() || candidates.length === 0) return null

  if (
    position !== undefined &&
    Number.isInteger(position) &&
    position >= 0 &&
    position < candidates.length
  ) {
    if (namesWord(word, candidates[position])) return candidates[position]
    for (const index of [position - 1, position + 1, position - 2, position + 2]) {
      if (index >= 0 && index < candidates.length && namesWord(word, candidates[index])) {
        return candidates[index]
      }
    }
  }

  return candidates.find((candidate) => namesWord(word, candidate)) ?? null
}
