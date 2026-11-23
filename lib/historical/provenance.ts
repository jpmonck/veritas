/**
 * How the historical-text reader presents a work's translator credit.
 *
 * `historical_texts.translator` is the source's own statement. It is NULL or
 * the literal sentinel `not stated in source` when the edition names nobody.
 * That is the honest value for a translation whose front matter is silent, but
 * it reads as a defect on a work that was written in English and never had a
 * translator. The two cases are different facts:
 *
 *   - `named`     the edition prints a translator; show it;
 *   - `original`  the work is an English original; show that, not a sentinel;
 *   - `unstated`  a translation whose edition names no translator; say so.
 *
 * `originalEnglish` comes from the work catalogue, not from the author's name
 * and not from the absence of a translator: a new translation of a Latin work
 * must still read `unstated` until its edition names someone.
 */

export const NOT_STATED_IN_SOURCE = 'not stated in source'

export const ORIGINAL_ENGLISH_LABEL = 'Original English'

export type TranslatorKind = 'named' | 'original' | 'unstated'

export interface TranslatorCredit {
  kind: TranslatorKind
  /** What the reader prints after "Translator:" (or on its own when original). */
  label: string
}

/**
 * Resolve a stored translator value plus the work's original-language fact into
 * the one label every surface prints.
 *
 * A stored value equal to the sentinel is treated exactly like NULL: both mean
 * the edition named nobody. The comparison is trimmed and case-insensitive so
 * an importer that changes the sentinel's capitalisation cannot smuggle it
 * through as a translator's name.
 */
export function translatorCredit(value: unknown, originalEnglish: boolean): TranslatorCredit {
  const named = typeof value === 'string' ? value.trim() : ''
  if (named.length > 0 && named.toLowerCase() !== NOT_STATED_IN_SOURCE) {
    return { kind: 'named', label: named }
  }
  if (originalEnglish) {
    return { kind: 'original', label: ORIGINAL_ENGLISH_LABEL }
  }
  return { kind: 'unstated', label: NOT_STATED_IN_SOURCE }
}
