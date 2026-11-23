/**
 * A chapter view renders every verse it was given, and never a bare gap.
 *
 * Defect class: content silently absent from a reading surface (`aa2a706`,
 * `9146e20`). The existing guards for those two commits are source-level: they
 * assert the request shape and the failure branch exist. This file closes the
 * other half of the gap by rendering the real chapter component and counting
 * the verse articles in its output.
 *
 * Why the leaves are mocked and the component is not:
 *
 * `ChapterPassageView` is the thing that decides *which verses appear and what
 * a missing one says*. SourceLanguageLine/WordMeaningPopover are leaf widgets
 * that need an i18n/auth context and a DOM; they are replaced with inert
 * markers so the rendered article count is still produced by the real mapping,
 * the real notices and the real markup. The mocked children cannot hide a
 * dropped verse, because the verse article is emitted by this component.
 *
 * The suite runs offline in the `node` environment (vitest.config.mts) with
 * `react-dom/server`; no database, network or model call is involved.
 */
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'

// Leaf widgets: context-dependent, and not where verse presence is decided.
vi.mock('@/components/source-language-line', () => ({
  SourceLanguageLine: () => createElement('span', { 'data-mock': 'source-line' }),
}))

vi.mock('@/components/word-meaning-popover', () => ({
  WORD_MEANING_POPOVER_ID: 'word-meaning-card',
  WordMeaningPopover: () => createElement('span', { 'data-mock': 'word-meaning' }),
}))

import { ChapterPassageView } from '@/components/chapter-passage'
import { expectedVerseCount } from '@/lib/bible/chapter-verse-counts'
import { printedVerseCount } from '@/lib/bible/passage-verses'
import type { PassageVerse } from '@/lib/bible/passage-verses'
import { canonicalBookKey } from '@/lib/bible/verse-text'
import { emptyVerseUnit } from '@/lib/bible/verse-unit'

function chapterVerses(
  book: string,
  chapter: number,
  count: number,
  corpus: 'greek' | 'hebrew' = 'hebrew',
): PassageVerse[] {
  return Array.from({ length: count }, (_, index) => {
    const verse = index + 1
    return {
      verse,
      unit: emptyVerseUnit({ reference: `${book} ${chapter}:${verse}`, corpus }),
    }
  })
}

function render(
  props: Partial<Parameters<typeof ChapterPassageView>[0]> & {
    bookName: string
    chapter: number
    verses: PassageVerse[]
  },
): string {
  return renderToStaticMarkup(
    createElement(ChapterPassageView, {
      aiv: [],
      verification: [],
      aivStatus: 'ok',
      aivWithheld: [],
      aivDuplicates: [],
      keyWords: [],
      previous: null,
      next: null,
      version: 'ESV',
      ...props,
    }),
  )
}

function renderedVerseNumbers(html: string): number[] {
  return [...html.matchAll(/<article[^>]*\bid="v(\d+)"/g)]
    .map((match) => Number(match[1]))
    .sort((left, right) => left - right)
}

describe('the rendered chapter view', () => {
  // The fixed sample from the production smoke check: the chapters that broke,
  // plus one for each textual world the page serves.
  const sample: Array<{ book: string; chapter: number; corpus: 'greek' | 'hebrew' }> = [
    { book: 'Matthew', chapter: 26, corpus: 'greek' },
    { book: 'Psalms', chapter: 119, corpus: 'hebrew' },
    { book: 'Isaiah', chapter: 40, corpus: 'hebrew' },
    { book: 'Song of Songs', chapter: 1, corpus: 'hebrew' },
    { book: 'Genesis', chapter: 1, corpus: 'hebrew' },
    { book: 'Daniel', chapter: 2, corpus: 'hebrew' },
    { book: 'Romans', chapter: 14, corpus: 'greek' },
    { book: 'Revelation', chapter: 22, corpus: 'greek' },
    { book: 'John', chapter: 1, corpus: 'greek' },
  ]

  it.each(sample)(
    'renders every printed verse of $book $chapter as its own article',
    ({ book, chapter, corpus }) => {
      const expected = printedVerseCount({ name: book }, chapter, 'ESV')
      expect(expected).not.toBeNull()

      const verses = chapterVerses(book, chapter, expected!, corpus)
      const html = render({ bookName: book, chapter, verses })

      expect(renderedVerseNumbers(html)).toEqual(
        Array.from({ length: expected! }, (_, index) => index + 1),
      )
    },
  )

  it('does not render a verse whose English row is absent as a blank paragraph', () => {
    // The cache is readable but holds no row for verse 3. The page must say so
    // in words rather than leaving the reader with an empty line under "3".
    const verses = chapterVerses('Matthew', 26, 75, 'greek')
    const html = render({
      bookName: 'Matthew',
      chapter: 26,
      verses,
      aiv: [{ verse: 1, text: 'Now it came to pass, when Jesus had finished' }],
      aivStatus: 'ok',
    })

    // Verse 2 has no row, and the page names that absence.
    expect(html).toContain('No cached AIV rendering is stored for this verse')
    // The verse that does have a row still renders it.
    expect(html).toContain('Now it came to pass, when Jesus had finished')
    // Still one article per verse, so the gap is a statement, not a deletion.
    expect(renderedVerseNumbers(html)).toHaveLength(75)
  })

  it('names a cache read failure instead of rendering an unexplained pane', () => {
    const verses = chapterVerses('Psalms', 119, 176)
    const html = render({
      bookName: 'Psalms',
      chapter: 119,
      verses,
      aiv: [],
      aivStatus: 'read-failed',
    })

    expect(html).toContain('The cached English rendering could not be read just now')
    expect(html).toContain('Nothing was generated to fill the gap')
    expect(renderedVerseNumbers(html)).toHaveLength(176)
  })

  it('marks a quarantined row as withheld rather than silently omitting it', () => {
    const verses = chapterVerses('Isaiah', 40, 31)
    const html = render({
      bookName: 'Isaiah',
      chapter: 40,
      verses,
      aiv: [],
      aivWithheld: [4],
      aivStatus: 'ok',
    })

    expect(html).toContain('stored but withheld')
    expect(renderedVerseNumbers(html)).toHaveLength(31)
  })

  it('renders a duplicate rendering as a pointer, not as a missing verse', () => {
    const verses = chapterVerses('Song of Songs', 1, 17)
    const html = render({
      bookName: 'Song of Songs',
      chapter: 1,
      verses,
      aiv: [{ verse: 2, text: 'Let him kiss me with the kisses of his mouth' }],
      aivDuplicates: [{ verse: 3, sameAs: 2 }],
      aivStatus: 'ok',
    })

    expect(html).toContain('identical to verse')
    expect(renderedVerseNumbers(html)).toHaveLength(17)
  })
})

describe('the displayed-number guard the view depends on', () => {
  // Every chapter of the canon, assembled the way the page assembles it: a
  // complete unit list must yield exactly the edition's printed count, with
  // contiguous numbers. A regression here reaches the view as a short page.
  it('yields exactly the printed count for every chapter of every book', async () => {
    const { BIBLE_BOOKS } = await import('@/lib/constants/books')
    const { passageVerses } = await import('@/lib/bible/passage-verses')

    const failures: string[] = []
    for (const book of BIBLE_BOOKS) {
      for (let chapter = 1; chapter <= book.chapters; chapter += 1) {
        // The count table is keyed by the canonical slug (Song of Songs is
        // stored as `song of solomon`), which the page itself applies.
        const expected = expectedVerseCount(canonicalBookKey(book.name), chapter, 'ESV')
        const printed = printedVerseCount({ name: book.name }, chapter, 'ESV')
        if (expected === null || printed === null) {
          failures.push(`${book.name} ${chapter}: no count`)
          continue
        }
        const units = Array.from({ length: expected }, (_, index) =>
          emptyVerseUnit({
            reference: `${book.name} ${chapter}:${index + 1}`,
            corpus: book.testament === 'new' ? 'greek' : 'hebrew',
          }),
        )
        try {
          const result = passageVerses({ name: book.name }, chapter, units, 'ESV')
          if (result.length !== printed) {
            failures.push(`${book.name} ${chapter}: ${result.length} of ${printed}`)
          }
        } catch (error) {
          failures.push(
            `${book.name} ${chapter}: ${error instanceof Error ? error.message : String(error)}`,
          )
        }
      }
    }
    expect(failures).toEqual([])
  })
})
