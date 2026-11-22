/**
 * URL slugs for the historical-text reader.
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

export function workPath(authorSlug: string, workSlug: string): string {
  return `/scholar/historical-texts/${authorSlug}/${workSlug}`
}

export function sectionPath(
  authorSlug: string,
  workSlug: string,
  bookNumber: number,
  chapterNumber: number,
): string {
  return `${workPath(authorSlug, workSlug)}/${bookNumber}/${chapterNumber}`
}
