/**
 * Scripture-reference formatting for the geography popups.
 *
 * `biblical_events.book_references` stores lowercase book slugs (`"joshua"`,
 * `"1 maccabees"`). The popup shows the first one in the same title case the
 * Book dropdown uses, with the chapter and no verse — e.g. `Joshua 6`.
 */

export interface ScriptureReference {
  book?: string | null
  chapter?: number | null
  verse?: number | null
}

const MINOR_WORDS = new Set(['of', 'the', 'and', 'in'])

/** `"1 maccabees"` → `"1 Maccabees"`, `"song of solomon"` → `"Song of Solomon"`. */
export function formatBookName(book: string): string {
  return book
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((word, index) => {
      const lower = word.toLowerCase()
      if (index > 0 && MINOR_WORDS.has(lower)) return lower
      return lower.charAt(0).toUpperCase() + lower.slice(1)
    })
    .join(' ')
}

/**
 * The popup label: book plus chapter, e.g. `Joshua 6`. Returns `null` when the
 * payload has no book, so the caller can omit the line entirely.
 */
export function formatScriptureReference(reference: ScriptureReference | null | undefined): string | null {
  if (!reference?.book || !reference.book.trim()) return null
  const book = formatBookName(reference.book)
  return typeof reference.chapter === 'number' ? `${book} ${reference.chapter}` : book
}
