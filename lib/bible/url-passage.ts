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

import { resolvePassageBook } from './passage-route'
import type { BibleBook } from '@/lib/constants/books'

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
 * What a reader URL asks for, when that can be served at all.
 *
 * `/word/read?book=…&chapter=…` used to pass its values to the client reader
 * unchecked, so `?book=Hezekiah&chapter=1` rendered a page headed "Hezekiah 1"
 * with an empty source line and a spinner that never resolved, and
 * `?book=Genesis&chapter=51` did the same for a chapter Genesis does not have.
 * A coordinate the canon cannot serve is a 404, the same answer
 * `/read/genesis/51` already gives; an absent `?book=` makes no claim and keeps
 * the reader on the passage it is showing.
 */
export type ReaderRequest =
  | { kind: 'none' }
  | { kind: 'unknown-book'; book: string }
  | { kind: 'out-of-range'; book: BibleBook; chapter: number }
  | { kind: 'ok'; book: BibleBook; chapter: number }

export function readerRequest(
  book: string | null | undefined,
  chapter: number | null | undefined,
): ReaderRequest {
  const requested = typeof book === 'string' ? book.trim() : ''
  if (!requested) return { kind: 'none' }
  const resolved = resolvePassageBook(requested)
  if (!resolved) return { kind: 'unknown-book', book: requested }
  const value =
    typeof chapter === 'number' && Number.isInteger(chapter) && chapter > 0 ? chapter : 1
  if (value > resolved.chapters) return { kind: 'out-of-range', book: resolved, chapter: value }
  return { kind: 'ok', book: resolved, chapter: value }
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
