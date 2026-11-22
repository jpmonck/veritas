/**
 * Reading helpers for `historical_texts.prose_length`.
 *
 * Some CCEL volumes end with an auto-generated appendix (Indexes, Index of
 * Scripture References, Visible links, References, or a numbered citation
 * list). The importer stored the whole volume, appendix included, so a row can
 * hold the work's real prose followed by navigation furniture. `prose_length`
 * records where the prose stops:
 *
 *   NULL  -> the whole row is prose
 *   0     -> the row is entirely furniture and is not a reading unit
 *   n > 0 -> the prose is `full_text[0..n]`
 *
 * The column is a measurement, not a rewrite: `full_text` keeps every byte, so
 * setting `prose_length` back to NULL restores the raw stored text.
 */

/** The portion of a stored row that is the work's own prose. */
export function proseFromStoredText(fullText: string, proseLength: unknown): string {
  if (typeof proseLength !== 'number' || !Number.isFinite(proseLength)) return fullText
  if (proseLength <= 0) return ''
  return fullText.slice(0, proseLength)
}

/**
 * Whether a row is a reading unit. `prose_length = 0` rows are furniture: no
 * prose to show and no section to count. The SQL predicate used by the reader
 * is the same rule (`prose_length is null or prose_length > 0`).
 */
export function isReadableProse(proseLength: unknown): boolean {
  return typeof proseLength !== 'number' || !Number.isFinite(proseLength) || proseLength > 0
}
