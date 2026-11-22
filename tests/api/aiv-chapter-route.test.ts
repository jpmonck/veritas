/**
 * The cache-only AIV chapter read.
 *
 * This route exists so the reader can show a whole chapter from one cached
 * select. The regressions pinned here are the ones that made the old per-verse
 * loop unsafe: completeness must be stated, a cache failure must be named as a
 * failure rather than an empty chapter, and the row's stored render fields
 * must survive the fold.
 *
 * Everything is offline: the cache service is replaced with a recording fake,
 * so no database or model is touched.
 */
import { NextRequest } from 'next/server'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { GET } from '@/app/api/translation/aiv-chapter/route'
import type {
  CachedChapterReadOptions,
  CachedChapterTranslations,
  CachedChapterVerse,
} from '@/lib/services/aiv-cache'

const state = vi.hoisted(() => ({
  result: null as CachedChapterTranslations | null,
  calls: [] as Array<{
    book: string
    chapter: number
    verses: readonly number[]
    options: CachedChapterReadOptions
  }>,
}))

vi.mock('@/lib/services/aiv-cache', () => ({
  loadCachedChapterTranslations: async (
    book: { name: string },
    chapter: number,
    verses: readonly number[],
    options: CachedChapterReadOptions,
  ) => {
    state.calls.push({ book: book.name, chapter, verses, options })
    return state.result
  },
}))

function request(query: string) {
  return new NextRequest(`http://localhost/api/translation/aiv-chapter?${query}`)
}

function verses(from: number, to: number): CachedChapterVerse[] {
  return Array.from({ length: to - from + 1 }, (_, index) => ({
    verse: from + index,
    text: `verse ${from + index}`,
  }))
}

beforeEach(() => {
  state.result = { status: 'ok', verses: [], withheld: [] }
  state.calls.length = 0
})

describe('AIV chapter route', () => {
  it('serves a complete chapter as one response with every verse', async () => {
    state.result = { status: 'ok', verses: verses(1, 75), withheld: [] }

    const response = await GET(request('book=Matthew&chapter=26&uiLanguage=en'))
    const body = await response.json()

    expect(response.status).toBe(200)
    expect(body.success).toBe(true)
    expect(body.complete).toBe(true)
    expect(body.expected).toBe(75)
    expect(body.missing).toEqual([])
    expect(body.verses).toHaveLength(75)
    expect(body.verses.at(-1)).toMatchObject({ verse: 75, text: 'verse 75' })
  })

  it('names the verses the cache did not serve instead of calling the chapter complete', async () => {
    state.result = { status: 'ok', verses: verses(1, 74), withheld: [] }

    const body = await (await GET(request('book=Matthew&chapter=26'))).json()

    expect(body.complete).toBe(false)
    expect(body.missing).toEqual([75])
    expect(body.verses).toHaveLength(74)
  })

  it('reports quarantined or withheld rows through the missing list', async () => {
    state.result = { status: 'ok', verses: verses(1, 73), withheld: [74, 75] }

    const body = await (await GET(request('book=Matthew&chapter=26'))).json()

    expect(body.complete).toBe(false)
    expect(body.missing).toEqual([74, 75])
    expect(body.withheld).toEqual([74, 75])
  })

  it('does not claim an empty cache is an empty chapter without saying so', async () => {
    state.result = { status: 'ok', verses: [], withheld: [] }

    const body = await (await GET(request('book=Matthew&chapter=26'))).json()

    expect(body.success).toBe(true)
    expect(body.complete).toBe(false)
    expect(body.missing).toHaveLength(75)
    expect(body.verses).toEqual([])
  })

  it('distinguishes a cache read failure from a missing verse', async () => {
    state.result = { status: 'read-failed', verses: [], withheld: [] }

    const response = await GET(request('book=Matthew&chapter=26'))
    const body = await response.json()

    expect(response.status).toBe(503)
    expect(body.success).toBe(false)
    expect(body.status).toBe('read-failed')
    expect(body.error).toMatch(/could not be read/i)
  })

  it('distinguishes an unconfigured cache from a missing verse', async () => {
    state.result = { status: 'unconfigured', verses: [], withheld: [] }

    const response = await GET(request('book=Matthew&chapter=26'))
    const body = await response.json()

    expect(response.status).toBe(503)
    expect(body.status).toBe('unconfigured')
  })

  it('passes the UI language and AIV mode to the cache read', async () => {
    state.result = { status: 'ok', verses: verses(1, 31), withheld: [] }

    await GET(request('book=Isaiah&chapter=40&uiLanguage=fr&mode=lexicon'))

    expect(state.calls).toHaveLength(1)
    expect(state.calls[0]).toMatchObject({
      book: 'Isaiah',
      chapter: 40,
      options: { uiLanguage: 'fr', generationMode: 'lexicon', includeRender: true },
    })
    // English numbering for AIV: the WEB slot count.
    expect(state.calls[0]?.verses).toHaveLength(31)
  })

  it('tags stored word studies with the verse’s own corpus language', async () => {
    state.result = {
      status: 'ok',
      verses: [
        {
          verse: 1,
          text: 'A Greek verse',
          wordStudies: [{ word: 'λόγος', definition: 'word' }],
        },
      ],
      withheld: [],
    }

    const body = await (await GET(request('book=Matthew&chapter=26'))).json()

    expect(body.verses[0].wordStudies[0]).toMatchObject({
      word: 'λόγος',
      language: 'greek',
    })
  })

  it('rejects a chapter that is not in the canon', async () => {
    const response = await GET(request('book=Matthew&chapter=999'))
    expect(response.status).toBe(404)
    expect(state.calls).toHaveLength(0)
  })

  it('accepts a passage slug as well as a canonical book name', async () => {
    state.result = { status: 'ok', verses: verses(1, 176), withheld: [] }

    const body = await (await GET(request('book=psalms&chapter=119'))).json()

    expect(body.book).toBe('Psalms')
    expect(body.expected).toBe(176)
    expect(state.calls[0]?.book).toBe('Psalms')
  })

  it('states the measured count for every chapter of the canon', async () => {
    // The reader bounds a rendered chapter by `expected`, so a wrong or
    // missing count here is exactly how a short chapter is presented as whole.
    // Derived from the same table the server-rendered page uses, not a list
    // that can drift away from it.
    const { BIBLE_BOOKS } = await import('@/lib/constants/books')
    const { expectedVerseCount, omittedVerseNumbers } = await import(
      '@/lib/bible/chapter-verse-counts'
    )
    const { canonicalBookKey } = await import('@/lib/bible/verse-text')

    const failures: string[] = []
    for (const book of BIBLE_BOOKS) {
      for (let chapter = 1; chapter <= book.chapters; chapter += 1) {
        const key = canonicalBookKey(book.name)
        const expected = expectedVerseCount(key, chapter, 'WEB')
        const omitted = omittedVerseNumbers(key, chapter, 'WEB')
        state.result = { status: 'ok', verses: [], withheld: [] }
        const body = await (
          await GET(request(`book=${encodeURIComponent(book.name)}&chapter=${chapter}`))
        ).json()
        if (expected === null) {
          failures.push(`${book.name} ${chapter}: no measured count`)
        } else if (body.expected !== expected) {
          failures.push(`${book.name} ${chapter}: expected ${body.expected}, table ${expected}`)
        } else if (body.missing.length !== expected - omitted.size) {
          // An empty cache is not an empty chapter: every requested slot must
          // be named, and only the edition's own empty slots may be skipped.
          failures.push(
            `${book.name} ${chapter}: ${body.missing.length} missing of ${expected - omitted.size}`,
          )
        }
        if (body.complete !== false) {
          failures.push(`${book.name} ${chapter}: empty cache reported complete`)
        }
      }
    }
    expect(failures).toEqual([])
  })
})
