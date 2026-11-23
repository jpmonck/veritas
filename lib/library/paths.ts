import type { Era } from './eras'

/**
 * URL shapes for the library and the historical-text reader.
 *
 * The reader's canonical pages live under `/scholar/historical-texts`, where
 * they were first published and where inbound links already point. The library
 * is a discovery surface in front of them, so its own routes are additive and
 * every work card still links to the canonical reader path.
 *
 * DB rows are keyed by the exact author and work title, not by a stored slug.
 * A slug is therefore resolved back to the canonical pair by comparing slugs of
 * the distinct pairs, never by decoding the slug into a display name (which
 * would silently accept a near-miss URL for a different work).
 */
export function slugify(value: string): string {
  return value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export const LIBRARY_PATH = '/explore'

export function workPath(authorSlug: string, workSlug: string): string {
  return `/scholar/historical-texts/${authorSlug}/${workSlug}`
}

export function sectionPath(
  authorSlug: string,
  workSlug: string,
  bookNumber: number,
  chapterNumber: number,
  sectionNumber?: number,
): string {
  const chapter = `${workPath(authorSlug, workSlug)}/${bookNumber}/${chapterNumber}`
  // A source that prints articles under a chapter addresses one article by a
  // third ordinal; section 0 is the chapter's own page and stays canonical.
  return typeof sectionNumber === 'number' && sectionNumber > 0 ? `${chapter}/${sectionNumber}` : chapter
}

/**
 * An author's canonical landing page.
 *
 * Authors live beside their works in the reader namespace rather than under a
 * library-only prefix: the work page's breadcrumb, the shelf's author rail and
 * the sitemap all point at one URL, so a reader can never be sent to an author
 * route that does not exist. `/explore/authors/<slug>` remains a permanent
 * redirect for links published before this move.
 */
export function authorPath(authorSlug: string): string {
  return `/scholar/historical-texts/${authorSlug}`
}

export function eraPath(era: Era | string): string {
  return `${LIBRARY_PATH}/era/${era}`
}
