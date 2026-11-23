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

/**
 * A stored excerpt is only a heading when its first paragraph is the source's
 * own title. Some flat CCEL chunks begin inside an apparatus block — a
 * translator's note (`[334] Abu Walid …`, `* paresin …`) or a link list
 * (`file:///ccel/…`) — and the work index would otherwise print that raw text
 * as a section title. Return null for those so the reader falls back to its
 * own label ("Part 7") instead of advertising a footnote as a heading.
 *
 * This is a display rule only: `full_text` and `excerpt` keep every byte.
 */
const APPARATUS_FIRST_LINE =
  /^(?:\[\d+\]|file:\/\/\/|\*\s|\d+\.\s+file:\/\/\/|_+\s*$|index(?:es)?\b|references?\b|notes?\s*:|^the\s*$)/i

export function titleFromExcerpt(excerpt: string | null | undefined): string | null {
  if (typeof excerpt !== 'string') return null
  const [first] = excerpt.split('\n\n')
  const text = first.replace(/\s+/g, ' ').trim()
  if (!text || APPARATUS_FIRST_LINE.test(text)) return null
  return text
}

/**
 * The excerpt to show on a work page. An excerpt whose first paragraph is
 * apparatus is suppressed rather than trimmed: the following paragraph may
 * still be mid-note, and the label ("Part 27") is more honest than half a
 * footnote. The stored excerpt is untouched.
 */
export function readableExcerpt(excerpt: string | null | undefined): string | null {
  if (typeof excerpt !== 'string') return null
  const text = excerpt.trim()
  return text && titleFromExcerpt(text) ? text : null
}
