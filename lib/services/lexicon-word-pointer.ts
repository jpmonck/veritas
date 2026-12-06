import type { CrossLanguageSearch } from '@/lib/services/lexicon-cross-language'
import type { LexiconEntry, LexiconLanguage } from '@/lib/services/lexicon-catalog'

/**
 * A typed word on `/search` points at its lexicon entry.
 *
 * The research page used to answer a single typed word with the passage panel's
 * empty state: no pointer to the lexicon at all, so a reader who searched
 * `Laudem` from the main search box saw nothing. The fix is deliberately a
 * pointer, not a second catalogue: at most `WORD_POINTER_LIMIT` matches, each
 * labelled with the language it came from and linked through
 * `lexiconEntryHref`, and an explicit miss when no language answers.
 *
 * This module is pure (types are erased at build time), so its mapping can be
 * tested without Supabase; the read itself is `searchLexiconAcrossLanguages`.
 */

/**
 * Three matches is enough to recognise the word and open it, and it is exactly
 * the number of Strong's numberings a bare numeral can name (Hebrew, Greek and
 * Aramaic; Latin has no numbers). So a numeral such as `4430` can never have
 * its third entry silently dropped by the cap.
 */
export const WORD_POINTER_LIMIT = 3

/**
 * Whitaker's Words reading for an uncurated Latin form.
 *
 * Latin has no Strong's number and an uncurated form has no Veritas gloss, so
 * this dictionary reading is the only definition the entry can truthfully
 * show. It is omitted when the analyser cannot read the spelling.
 */
export interface WordPointerLatinReading {
  lemma: string
  gloss: string
  parse: string
}

export interface WordPointerMatch {
  language: LexiconLanguage
  strongsNumber: string
  lemma: string
  transliteration: string
  /** The stored Veritas gloss. Empty for an uncurated Latin form. */
  definition: string
  /** Latin only: true for the 40 curated records, false for a corpus form. */
  curated: boolean | null
  /** Latin uncurated only, when the entry carries a Whitaker's reading. */
  latin: WordPointerLatinReading | null
}

export interface WordPointerResult {
  matches: WordPointerMatch[]
  /** Languages actually read, so a miss can say what was searched. */
  searched: LexiconLanguage[]
  /** Languages that could not be read; never reported as a miss. */
  failed: LexiconLanguage[]
}

function toMatch(word: LexiconEntry): WordPointerMatch {
  const reading =
    word.language === 'latin' && word.curated === false ? word.latin?.readings[0] : undefined
  return {
    language: word.language,
    strongsNumber: word.strongsNumber,
    lemma: word.lemma,
    transliteration: word.transliteration,
    definition: word.definition,
    // Absent on Greek, Hebrew and Aramaic, where the curated/uncurated split
    // does not exist. `null` keeps the UI from printing a Strong's number for
    // Latin, whose id is not a Strong's number.
    curated: word.language === 'latin' ? Boolean(word.curated) : null,
    latin: reading
      ? { lemma: reading.lemma, gloss: reading.gloss, parse: reading.parse }
      : null,
  }
}

/**
 * Flatten the cross-language groups in display order, keeping the first
 * `WORD_POINTER_LIMIT` matches. The service ranks the selected language first,
 * so the pointer's order is the browser's default order.
 */
export function buildWordPointer(outcome: CrossLanguageSearch): WordPointerResult {
  const matches: WordPointerMatch[] = []
  for (const group of outcome.groups) {
    for (const word of group.words) {
      if (matches.length >= WORD_POINTER_LIMIT) break
      matches.push(toMatch(word))
    }
    if (matches.length >= WORD_POINTER_LIMIT) break
  }
  return {
    matches,
    searched: outcome.searched,
    failed: outcome.failed,
  }
}
