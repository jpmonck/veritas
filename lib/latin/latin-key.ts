/**
 * The one fold every Latin lookup in the app uses.
 *
 * Case, the ligatures, i/j, and accents are removed, letters only.
 * `scripts/build-latin-lemmas.py` has to apply exactly this fold; both the
 * Clementine index (`lib/services/latin-lexicon.ts`) and Whitaker's Words
 * (`lib/latin/lemmas.ts`) import it, so the two cannot drift.
 *
 * It lives in its own module rather than in `latin-lexicon.ts` because the
 * entry page now needs Whitaker's Words readings, and `lemmas.ts` already
 * imported the fold from `latin-lexicon.ts`; putting the fold here keeps that
 * dependency one-way instead of a service module importing the dictionary
 * reader that imports the service module back.
 */
export function latinKey(value: string): string {
  const text = value.toLowerCase().replace(/æ/g, 'ae').replace(/œ/g, 'oe').replace(/j/g, 'i')
  return text.normalize('NFD').replace(/\p{M}/gu, '').replace(/[^a-z]/g, '')
}
