/**
 * Pure lexicon query normalisation, kept out of `lexicon-catalog.ts`.
 *
 * The catalogue module reads Supabase and the committed Latin files, so a
 * client component cannot import it. The search page's word pointer only needs
 * to agree with the server on what "one typed word" means, and that decision
 * is this file. `lexicon-catalog.ts` re-exports `cleanLexiconQuery` from here
 * so every existing server caller keeps its import.
 */

/**
 * Fold a typed query the way every lexicon read expects.
 *
 * An apostrophe is a transliteration mark (`b'reshit`, `ha'aretz`), not a word
 * boundary. Deleting it keeps the typed form one token, which is how
 * `foldTransliteration` reads it; replacing it with a space split the form in
 * two and let the sound-key path return dozens of neighbours.
 */
export function cleanLexiconQuery(raw: string): string {
  return raw
    .replace(/['’‘"“”]/g, '')
    .replace(/[%_,.()\\]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 80)
}

/**
 * True when the reader typed exactly one word.
 *
 * A passage, a phrase, or a question is not a word lookup: `/search` keeps its
 * existing behaviour for every query that contains whitespace. The test runs on
 * the *normalised* query, because the service normalises too — `love,joy`
 * reaches the catalogue as two tokens and must not be presented as one word.
 */
export function isSingleWordQuery(query: string): boolean {
  const cleaned = cleanLexiconQuery(query)
  return cleaned.length > 0 && !cleaned.includes(' ')
}
