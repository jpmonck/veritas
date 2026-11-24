/**
 * Pure href builders for the lexicon.
 *
 * Kept in its own module, with no imports, because two client components
 * (`components/lexicon-browser.tsx`, `components/chapter-lexicon.tsx`) render
 * entry links. `lib/seo/lexicon.ts` imports the Supabase-backed catalog for
 * metadata, and importing it from a client component would pull the server
 * read into the browser bundle.
 */

/** The four languages the entry page accepts as a `?language=` hint. */
const LANGUAGE_HINT = /^(greek|hebrew|aramaic|latin)$/

/**
 * Canonical path for an entry, including the language hint that selects it.
 *
 * The hint only changes which row is served when the same Strong's number is
 * filed under more than one language, which happens for Aramaic (filed under
 * the Hebrew numbering). The entry page's own canonical decides whether the
 * hint survives; see `app/lexicon/[strongs]/page.tsx`.
 */
export function lexiconPath(strongs: string, language?: string): string {
  const hint =
    language && LANGUAGE_HINT.test(language) ? `?language=${language}` : ''
  return `/lexicon/${encodeURIComponent(strongs)}${hint}`
}

/**
 * The href a page should emit when it links an entry it did not open itself.
 *
 * Only Aramaic needs the hint: a Greek, Hebrew or Latin row is the only row
 * under its number, so `/lexicon/H7225` already opens it and the entry page
 * canonicalises `?language=hebrew` away. Emitting the redundant hint minted a
 * parallel URL for every linked entry — measured 2026-11-24 as a source of
 * URLs Google had discovered but not indexed — so links carry the hint only
 * where it selects a row the plain URL would not.
 */
export function lexiconEntryHref(strongsNumber: string, language?: string): string {
  return lexiconPath(strongsNumber, language === 'aramaic' ? 'aramaic' : undefined)
}

/**
 * The browse hub an entry belongs to.
 *
 * Aramaic has no hub of its own (its rows are filed under the Hebrew
 * numbering), so an Aramaic entry's trail leads to the Hebrew hub — which is
 * what the page's own breadcrumb says. Linking `/lexicon?language=aramaic`
 * instead gave every entry page one more query-string URL to discover.
 */
export function lexiconHubHref(language?: string): string {
  if (language === 'greek') return '/lexicon/greek'
  if (language === 'latin') return '/lexicon/latin'
  return '/lexicon/hebrew'
}
