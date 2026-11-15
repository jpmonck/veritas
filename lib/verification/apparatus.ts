/**
 * Apparatus marks that travel inside the stored source text.
 *
 * The AIV prompt is given a verse's text as one space-separated string. For the
 * Greek critical text that string can carry SBLGNT's editorial marks: a
 * substitution marker before the reading the edition prints, and substitution
 * brackets around a longer variant. They are part of the edition's apparatus,
 * not of the verse, and they must not make a word unrecognisable to a tokeniser.
 *
 * The set below is measured, not assumed. On 2026-11-15 every character outside
 * the letter, space and ordinary-punctuation ranges was counted across the
 * 29,372 English `cached_translations` rows; exactly six codepoints in the
 * Supplemental Punctuation block occur, and nothing else in U+2000-U+2E7F:
 *
 *   U+2E00 ⸀ right angle substitution marker            3,981 chars / 3,036 rows
 *   U+2E02 ⸂ left  substitution bracket                 1,202 chars / 1,124 rows
 *   U+2E03 ⸃ right substitution bracket                 1,353 chars / 1,239 rows
 *   U+2E01 ⸁ right angle with dot substitution marker      36 chars /    36 rows
 *   U+2E04 ⸄ left  dotted substitution bracket              8 chars /     8 rows
 *   U+2E05 ⸅ right dotted substitution bracket              5 chars /     5 rows
 *
 * `⸂…⸃` bracket one span, so a bracketed variant can contain several words
 * ("⸂Ἐγὼ καὶ εἰμὶ⸃"); deleting the marks leaves each word intact and in place.
 *
 * Two characters that also occur are deliberately NOT in the set. U+00B6 (¶,
 * 13 rows) is SBLGNT's paragraph mark — it says where a paragraph begins, not
 * which reading is printed, and the occurrence rows carry it in the form itself
 * (`χριστός.¶`), so the tokeniser already folds it away. U+2019 (’) is an
 * elision apostrophe inside a word (`ἀλλ’`), punctuation rather than apparatus.
 */
export const APPARATUS_MARKERS = '\u2E00\u2E01\u2E02\u2E03\u2E04\u2E05'

const APPARATUS_PATTERN = /[\u2E00-\u2E05]/g

/** True when the text carries at least one SBLGNT apparatus mark. */
export function hasApparatusMarker(text: string): boolean {
  return /[\u2E00-\u2E05]/.test(text)
}

/**
 * Remove apparatus marks, leaving every word as it was written. A marker sits
 * immediately before or inside a variant, so deletion (not splitting) is what
 * turns `⸀ἐκλεκτὸς` into `ἐκλεκτὸς`.
 */
export function stripApparatusMarkers(text: string): string {
  return text.replace(APPARATUS_PATTERN, '')
}
