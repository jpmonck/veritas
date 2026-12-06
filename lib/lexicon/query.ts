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

/**
 * The bare Strong's numeral the reader typed, or `null`.
 *
 * A numeral is not one word. Strong's counts Hebrew, Greek and Aramaic
 * separately, so `430` names H430 אֱלֹהִים and G430 ἀνέχομαι — two different
 * entries that happen to share a number. This helper only says "the reader
 * typed a number"; which numberings hold it is the search's decision, and the
 * search reads every one of them rather than picking a favourite.
 *
 * A **lettered** query (`H430`, `G26`, `A4430`, `L11326`) is deliberately not
 * accepted here. `strongsNumberQuery` in `lexicon-ranking.ts` already names the
 * single numbering that form asks for, and that shorter path must keep
 * working exactly as it did; widening this helper would make two functions
 * disagree about the same input.
 *
 * The query is normalised first, exactly as every catalogue read normalises
 * it, so a trailing full stop or an apostrophe is folded away rather than
 * making the typed number a different kind of query. What remains must be
 * 1–5 digits and nothing else: an internal space, a letter, a surviving
 * punctuation mark or a sixth digit is not a bare numeral. Leading zeros are
 * dropped (`0430` → `430`) because the corpus stores every Strong's id without
 * them; the five-digit ceiling is counted on what the reader typed, so
 * `000430` is not a number.
 *
 * Kept here rather than beside `strongsNumberQuery` because the client
 * components that explain the ambiguity (the search pointer and the browser's
 * result list) need this answer, and importing `lexicon-ranking.ts` into the
 * browser would pull the whole ranker — and its sound-key folds — into the
 * bundle. This module has no imports and is already the shared "what did the
 * reader type" helper.
 */
export function bareStrongsNumber(raw: string): string | null {
  const compact = cleanLexiconQuery(raw)
  if (!/^\d{1,5}$/.test(compact)) return null
  return String(Number(compact))
}
