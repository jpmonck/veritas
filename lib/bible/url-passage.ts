/**
 * Which passage the address bar is asking for.
 *
 * `?book=Genesis&chapter=1` is an explicit request and has to be honoured
 * whenever it is present: a shared link that opens some other chapter is the
 * one failure a deep link cannot afford. The reader is a client component, so
 * its `useState` reads the URL's opinion exactly once — a later navigation to
 * the same route (a link, a history move) delivers new search params to a
 * component that is already mounted, and nothing would apply them. This module
 * is the rule the reader re-applies on every such delivery, kept separate from
 * the component so the precedence can be tested without a DOM.
 *
 * The counterpart matters just as much: an ABSENT parameter makes no claim.
 * The reader writes its own parameters back to the query string when the
 * reader changes the edition or the source-line preference, and those rewrites
 * carry only the parameters that were already there. If "no `?book=`" meant
 * "go to the default book", changing the edition would throw the reader back
 * to John 1 mid-chapter. So a URL with neither parameter returns `null`: the
 * reader keeps the passage it is showing.
 */

/** The reader's starting point when the URL names no passage at all. */
export const DEFAULT_BOOK = 'John'
export const DEFAULT_CHAPTER = 1

export interface UrlPassage {
  /** Canonical book identifier, or null when the URL only named a chapter. */
  book: string | null
  /** 1-based chapter, or null when the URL only named a book. */
  chapter: number | null
}

/** The `?book=` / `?chapter=` values as the route has already parsed them. */
export interface QueryPassage {
  book?: string | null
  chapter?: number | null
}

/**
 * The passage a query string names, or `null` when it names none.
 *
 * A book without a chapter is that book's first chapter — never the chapter
 * the reader happens to be in, which would land a `?book=Genesis` link on
 * Genesis 21 because the reader was reading psalm-adjacent chapters.
 */
export function passageFromQuery(query: QueryPassage): UrlPassage | null {
  const book = typeof query.book === 'string' ? query.book.trim() : ''
  const chapter =
    typeof query.chapter === 'number' &&
    Number.isInteger(query.chapter) &&
    query.chapter > 0
      ? query.chapter
      : null

  if (!book && chapter === null) return null

  return { book: book || null, chapter: book && chapter === null ? 1 : chapter }
}
