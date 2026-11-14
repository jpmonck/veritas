import * as bookHelpers from '@/utils/book-helpers'

/**
 * Per-token language detection for the Hebrew Bible corpora.
 *
 * The reader used to decide a verse's language from a book/chapter map
 * (`isAramaicBook`, surfaced as `verseLanguage`). That map is measurably wrong:
 * it labels 18 verses Aramaic that are 100% Hebrew tokens (Daniel 2:1-3,
 * Ezra 6:19-22, Ezra 7:1-11) and it cannot express the two verses that
 * genuinely mix the languages in one verse (Daniel 2:4, Genesis 31:47).
 *
 * The morphology code is the reliable signal: the importing pipeline prefixes
 * every code with `H` for Hebrew and `A` for Aramaic (`HR`, `HVqv2ms`,
 * `ANcbsd`, ...). These helpers read that prefix and never guess when it is
 * absent. Greek corpora live in separate tables and are out of scope here.
 */
export type TokenLanguage = 'hebrew' | 'aramaic'

/** A verse whose tokens all agree, or `mixed` when they do not. */
export type VerseLanguageFromTokens = TokenLanguage | 'mixed'

/**
 * The language named by a morphology code's prefix, or `null` when the code is
 * missing, empty, or carries a prefix this module does not classify. Callers
 * get `null` rather than a default so a missing code never becomes a guess.
 */
export function tokenLanguage(
  morphologicalCode: string | null | undefined,
): TokenLanguage | null {
  if (typeof morphologicalCode !== 'string') {
    return null
  }
  const code = morphologicalCode.trim()
  if (!code) {
    return null
  }
  const prefix = code.charAt(0).toUpperCase()
  if (prefix === 'H') {
    return 'hebrew'
  }
  if (prefix === 'A') {
    return 'aramaic'
  }
  return null
}

/**
 * The verse's language as decided by its own tokens.
 *
 * Returns the single language when every classifiable token agrees, `mixed`
 * when Hebrew and Aramaic tokens both occur, and `null` when no token could be
 * classified (all codes missing/empty) — never a fallback.
 */
export function verseLanguageFromTokens(
  codes: Array<string | null | undefined>,
): VerseLanguageFromTokens | null {
  let hebrew = false
  let aramaic = false
  for (const code of codes) {
    const language = tokenLanguage(code)
    if (language === 'hebrew') {
      hebrew = true
    } else if (language === 'aramaic') {
      aramaic = true
    }
  }
  if (hebrew && aramaic) {
    return 'mixed'
  }
  if (hebrew) {
    return 'hebrew'
  }
  if (aramaic) {
    return 'aramaic'
  }
  return null
}

/**
 * True when the tokens contain both Hebrew and Aramaic. Same classification as
 * `verseLanguageFromTokens`, exposed for callers that only need the flag.
 *
 * Caution for callers reading the `aramaic_occurrence_union` view: that view is
 * a positional union, not an Aramaic filter. At Daniel 2:4 it returns 12 rows,
 * of which 4 are backfilled `hebrew_occurrences` rows carrying `H…` codes — so
 * counting its rows reports 12 Aramaic tokens instead of 8. Filter on the
 * morphology prefix (this module) rather than on row presence in the view. The
 * view also omits Genesis 31:47, whose two Aramaic tokens exist only in
 * `hebrew_occurrences`, so it is not a complete census either.
 */
export function hasMixedLanguages(
  codes: Array<string | null | undefined>,
): boolean {
  return verseLanguageFromTokens(codes) === 'mixed'
}

/**
 * Verse-level corrections for the mislabels of the book/chapter map.
 *
 * These 18 verses are entirely Hebrew tokens but `isAramaicBook` claims them:
 * Daniel 2:1-3 and Ezra 6:19-22, Ezra 7:1-11. The real Aramaic spans are
 * Ezra 4:8-6:18 and Ezra 7:12-26, so the map wrongly includes all of Ezra
 * chapter 6 and all of Ezra 7:1-26.
 *
 * The two genuinely mixed verses (Daniel 2:4, Genesis 31:47) are deliberately
 * absent: a verse-level label cannot express them, which is what
 * `verseLanguageFromTokens` exists to answer. Exported so tests can assert the
 * exact set rather than a sample.
 */
export const VERSE_LANGUAGE_CORRECTIONS: Readonly<Record<string, TokenLanguage>> = {
  'Daniel 2:1': 'hebrew',
  'Daniel 2:2': 'hebrew',
  'Daniel 2:3': 'hebrew',
  'Ezra 6:19': 'hebrew',
  'Ezra 6:20': 'hebrew',
  'Ezra 6:21': 'hebrew',
  'Ezra 6:22': 'hebrew',
  'Ezra 7:1': 'hebrew',
  'Ezra 7:2': 'hebrew',
  'Ezra 7:3': 'hebrew',
  'Ezra 7:4': 'hebrew',
  'Ezra 7:5': 'hebrew',
  'Ezra 7:6': 'hebrew',
  'Ezra 7:7': 'hebrew',
  'Ezra 7:8': 'hebrew',
  'Ezra 7:9': 'hebrew',
  'Ezra 7:10': 'hebrew',
  'Ezra 7:11': 'hebrew',
}

function correctionKey(book: string, chapter: number, verse: number): string {
  return `${bookHelpers.normalizeBookName(book)} ${chapter}:${verse}`
}

/** The correction for this verse, or `null` when the map is left to answer. */
export function verseLanguageCorrection(
  book: string,
  chapter: number,
  verse: number,
): TokenLanguage | null {
  return VERSE_LANGUAGE_CORRECTIONS[correctionKey(book, chapter, verse)] ?? null
}

/**
 * The verse-level language with the known mislabels corrected.
 *
 * Consults `VERSE_LANGUAGE_CORRECTIONS` first, then the existing map. Returns
 * `null` for verses outside the Hebrew/Aramaic corpora (Greek books, unknown
 * references) rather than inventing a language. A verse that mixes languages
 * still gets its map label here; ask `verseLanguageFromTokens` for those.
 */
export function verseLanguageCorrected(
  book: string,
  chapter: number,
  verse: number,
): TokenLanguage | null {
  const correction = verseLanguageCorrection(book, chapter, verse)
  if (correction) {
    return correction
  }
  if (bookHelpers.isAramaicBook(book, chapter, verse)) {
    return 'aramaic'
  }
  if (bookHelpers.isHebrewBook(book)) {
    return 'hebrew'
  }
  return null
}
