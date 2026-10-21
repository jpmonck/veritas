/**
 * Surface-form normalisation shared by the corpora and the course audits.
 *
 * Both sides must go through the same function, or every comparison fails for
 * a reason that has nothing to do with the course text.
 *
 * Hebrew/Aramaic: consonants only. Pointing and cantillation are dropped because
 * word identity for "was this word dropped?" is consonantal; a wrong vowel is a
 * different defect and is not detected here. WLC's "/" morpheme separators are
 * not word boundaries and are removed.
 *
 * Greek: NFD, combining marks dropped, lowercased, final sigma folded. TAGNT and
 * the courses disagree only in oxia/tonos and case, both of which this erases.
 */
const MARKS = /\p{M}/gu

export function normalizeHebrew(text: string): string {
  return text
    .normalize('NFD')
    .replace(MARKS, '')
    .replace(/\//g, '')
    .replace(/[\u05F3\u05F4]/g, '')
    .replace(/^[^\p{Script=Hebrew}]+|[^\p{Script=Hebrew}]+$/gu, '')
}

/** Maqaf joins two words in a citation but is a word boundary in the source. */
export function hebrewTokens(form: string): string[] {
  return form
    .replace(/\u05BE/g, ' ')
    .split(/\s+/)
    .map(normalizeHebrew)
    .filter(Boolean)
}

export function normalizeGreek(text: string): string {
  return text
    .normalize('NFD')
    .replace(MARKS, '')
    .toLowerCase()
    // Spacing diacritics (koronis, psili, dasia) survive NFD as spacing marks;
    // they are part of an elision ("ἀλλ’", "μετ’") not of the word.
    .replace(/[\u1FBD\u1FBF\u1FCD\u1FCE\u1FDD\u1FDE\u1FEF\u1FFD\u1FFE]/g, '')
    .replace(/ς/g, 'σ')
    .replace(/^[^\p{Script=Greek}]+|[^\p{Script=Greek}]+$/gu, '')
}

export function greekTokens(form: string): string[] {
  return form
    .split(/\s+/)
    .map(normalizeGreek)
    .filter(Boolean)
}

export type ScriptKind = 'hebrew' | 'greek'

export function tokensFor(script: ScriptKind, form: string): string[] {
  return script === 'hebrew' ? hebrewTokens(form) : greekTokens(form)
}
