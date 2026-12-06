import { readFileSync } from 'node:fs'
import { join } from 'node:path'

import { describe, expect, it } from 'vitest'

import {
  DEFAULT_BOOK,
  DEFAULT_CHAPTER,
  passageFromQuery,
  readerRequest,
} from '@/lib/bible/url-passage'

/**
 * Which passage the address bar asks for, and which it does not.
 *
 * The reader is a client component, so its `useState` reads the URL once and a
 * later same-route navigation delivers search params nobody applies. That is
 * how a `?book=Genesis&chapter=1` link can open John 3 in a session that had
 * visited John 3: the address bar is right and the reader is not. These are
 * the rules that keep the two in step.
 */

describe('passageFromQuery: an explicit parameter wins', () => {
  it('reads a complete passage', () => {
    expect(passageFromQuery({ book: 'Genesis', chapter: 1 })).toEqual({
      book: 'Genesis',
      chapter: 1,
    })
  })

  it('takes a book without a chapter as that book’s first chapter', () => {
    // Not the chapter the reader was in: `?book=Genesis` must not open
    // Genesis 21 because the reader was reading Psalms.
    expect(passageFromQuery({ book: 'Genesis' })).toEqual({ book: 'Genesis', chapter: 1 })
  })

  it('takes a chapter without a book as a chapter change only', () => {
    expect(passageFromQuery({ chapter: 3 })).toEqual({ book: null, chapter: 3 })
  })

  it('trims the identifier the URL carries', () => {
    expect(passageFromQuery({ book: '  1 Samuel  ', chapter: 2 })).toEqual({
      book: '1 Samuel',
      chapter: 2,
    })
  })

  it('keeps the identifier canonical, never a localised label', () => {
    // `?book=` carries the value of the option, which is the Latin name in
    // `BIBLE_BOOKS` order in every locale. The label is display only.
    expect(passageFromQuery({ book: 'Genesis', chapter: 1 })?.book).toBe('Genesis')
    // A Han label is not an identifier: it is passed through unchanged rather
    // than silently mapped, so the reader's own "unknown book" behaviour is
    // what the URL gets.
    expect(passageFromQuery({ book: '創世記', chapter: 1 })?.book).toBe('創世記')
  })
})

describe('passageFromQuery: an absent parameter makes no claim', () => {
  it('returns null for a bare reader URL', () => {
    // The reader keeps the passage it is showing. This is what stops an
    // edition change (which rewrites the query string with only the
    // parameters that were already there) from resetting to John 1.
    expect(passageFromQuery({})).toBeNull()
    expect(passageFromQuery({ book: undefined, chapter: undefined })).toBeNull()
    expect(passageFromQuery({ book: null, chapter: null })).toBeNull()
  })

  it('ignores an empty or whitespace-only book', () => {
    expect(passageFromQuery({ book: '', chapter: 2 })).toEqual({ book: null, chapter: 2 })
    expect(passageFromQuery({ book: '   ' })).toBeNull()
  })

  it('ignores a chapter that is not a positive integer', () => {
    // `?chapter=0`, `-1`, `2.5` and `abc` are not chapters. The route already
    // parses the raw string, so anything else arrives here as absent.
    for (const chapter of [0, -1, 2.5, Number.NaN]) {
      expect(passageFromQuery({ book: 'Genesis', chapter })).toEqual({
        book: 'Genesis',
        chapter: 1,
      })
      expect(passageFromQuery({ chapter })).toBeNull()
    }
  })
})

describe('readerRequest: a URL coordinate the canon cannot serve', () => {
  /**
   * These are the four answers `/word/read` gives before it renders. The page
   * used to pass `?book=`/`?chapter=` to the client unchecked, so an
   * out-of-canon coordinate rendered a plausible shell (heading "Genesis 51",
   * empty source line, a spinner that never resolved) instead of a 404.
   */
  it('makes no claim when no book is named', () => {
    expect(readerRequest(undefined, undefined)).toEqual({ kind: 'none' })
    expect(readerRequest('', 3)).toEqual({ kind: 'none' })
  })

  it('resolves a canon book and chapter', () => {
    expect(readerRequest('Genesis', 50)).toEqual({
      kind: 'ok',
      book: expect.objectContaining({ name: 'Genesis', chapters: 50 }),
      chapter: 50,
    })
    expect(readerRequest('John', undefined)).toMatchObject({ kind: 'ok', chapter: 1 })
  })

  it('accepts the spellings the rest of the app accepts', () => {
    expect(readerRequest('gen', 2)).toMatchObject({ kind: 'ok', chapter: 2 })
    expect(readerRequest('Song Of Songs', 1)).toMatchObject({ kind: 'ok' })
  })

  it('refuses a book that is not in the canon', () => {
    expect(readerRequest('Hezekiah', 1)).toEqual({ kind: 'unknown-book', book: 'Hezekiah' })
  })

  it('refuses a chapter the book does not have', () => {
    expect(readerRequest('Genesis', 51)).toMatchObject({ kind: 'out-of-range', chapter: 51 })
    expect(readerRequest('Psalms', 151)).toMatchObject({ kind: 'out-of-range', chapter: 151 })
    expect(readerRequest('1 Samuel', 32)).toMatchObject({ kind: 'out-of-range', chapter: 32 })
  })

  it('treats a non-positive chapter as the book’s first chapter', () => {
    expect(readerRequest('Genesis', 0)).toMatchObject({ kind: 'ok', chapter: 1 })
    expect(readerRequest('Genesis', null)).toMatchObject({ kind: 'ok', chapter: 1 })
  })
})

describe('the reader applies the URL after mount', () => {
  const source = readFileSync(join(process.cwd(), 'components/bible-reader.tsx'), 'utf8')

  it('seeds its state from the URL rather than a hard-coded book', () => {
    expect(DEFAULT_BOOK).toBe('John')
    expect(DEFAULT_CHAPTER).toBe(1)
    expect(source).toContain('useState(urlBook ?? DEFAULT_BOOK)')
    expect(source).toContain('useState(urlChapter ?? DEFAULT_CHAPTER)')
  })

  it('re-applies an explicit parameter on a same-route navigation', () => {
    // Without this effect the initial `useState` value is the only time the
    // URL is ever read, so a link or history move to another passage would
    // leave the address bar and the reader disagreeing.
    expect(source).toContain('passageFromQuery({ book: urlBook, chapter: urlChapter })')
    expect(source).toMatch(/\}, \[urlBook, urlChapter\]\)/)
  })

  it('renders the book select with the canonical value and a localised label', () => {
    // A select whose `value` is the localised label would show no selection
    // (or the wrong one) as soon as the labels changed. The value stays the
    // identifier `?book=` carries; only the option text is localised.
    expect(source).toContain('value={book.name}')
    expect(source).toContain('{localisedBookName(book.name, t)}')
    expect(source).toContain('value={selectedBook}')
  })
})

/**
 * Browser-verified 2026-11-15, `next start` on a throwaway port, request
 * counts read from `performance.getEntriesByType('resource')` rather than
 * inferred from the dependency arrays.
 *
 * - Deep link `/word/read?book=Genesis&chapter=1` in en, es, fr, zh and
 *   zh-Hant: Genesis 1, the locale's `<html lang>`, and the localised book
 *   label.
 * - en, real in-app clicks: lesson -> reader (Daniel 2) -> chapter 5 (one
 *   verse request) -> the bare `/word/read` nav link (passage kept, zero
 *   requests) -> browser Back: title `Daniel 2`, book select `Daniel`,
 *   chapter button 2, and exactly one `/api/bible/verse` plus one
 *   `/api/bible/chapter-unit` request for the return. Forward restores the
 *   later step the same way.
 * - zh-Hant, starting from a URL/reader mismatch: the same sequence restored
 *   `但以理書 2` with the book label `但以理書`, one verse and one chapter-unit
 *   request. No double fetch in either locale.
 * - `?book=Ezra` with no chapter opened Ezra 1; the edition control then
 *   rewrote the query to `?book=Ezra&translation=KJV`, kept chapter 1 and
 *   issued one verse request — the absent-parameter rule survives the rewrite.
 * - The interlinear control rewrote the query, kept the passage, rendered no
 *   tokens when off, and made no request.
 *
 * So the same-route navigation, Back, Forward and both query-rewriting
 * controls are observed, not only asserted here.
 */
