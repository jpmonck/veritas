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
