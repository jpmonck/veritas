import { lexiconPath } from '@/lib/seo/lexicon-href'

/**
 * Routing decisions shared by `/lexicon/[strongs]` and
 * `/lexicon/aramaic/[strongs]`.
 *
 * Pure, so the redirect rules can be tested without a database: the tests in
 * `tests/seo/aramaic-entry-route.test.ts` pin the direction and prove the two
 * addresses agree on one canonical. The pages themselves only read the entry
 * and call these.
 */

/**
 * The address a `?language=aramaic` request permanently moves to, or `null`
 * when it renders in place.
 *
 * It only redirects when the read actually selected the Aramaic row. The hint
 * on a Hebrew number did nothing (the plain URL already serves that entry) and
 * must keep answering 200, exactly as it did before the redirect existed.
 */
export function aramaicHintRedirect(
  id: string,
  hint: string | undefined,
  selectedLanguage: string,
): string | null {
  if (hint !== 'aramaic' || selectedLanguage !== 'aramaic') return null
  return lexiconPath(id, 'aramaic')
}

/**
 * Where `/lexicon/aramaic/<id>` sends a number whose read did not return an
 * Aramaic row, or `null` when it did.
 *
 * A number with no Aramaic row still has a real entry, and sending the reader
 * there is the honest answer to "the Aramaic reading of H430". The destination
 * carries no `?language=aramaic`, so it cannot bounce back.
 */
export function aramaicPathFallback(
  selectedLanguage: string,
  strongsNumber: string,
): string | null {
  return selectedLanguage === 'aramaic' ? null : lexiconPath(strongsNumber)
}

/**
 * The one canonical both routes declare for a word.
 *
 * Measured 2026-11-25: 639 of the 641 Aramaic rows carry the lemma and
 * definition of the Hebrew row under the same number, the two that differ
 * differ only in pointing, and occurrence counts match row for row. The
 * Aramaic page is a presentation of the same word, not a second word, so it
 * canonicalises here and the sitemap advertises this path only.
 */
export function entryCanonical(strongsNumber: string): string {
  return lexiconPath(strongsNumber)
}
