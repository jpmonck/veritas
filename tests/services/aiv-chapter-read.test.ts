/**
 * A whole AIV chapter has one assembler: the reader page's
 * `buildChapterPassage`.
 *
 * Defect (measured 2026-12-07): `getChapter('Genesis 1', 'AIV')` returned null
 * because AIV has no public-domain document, and `fetchAivVerse` refuses a
 * reference without a `:`. So `buildStudyPacket('What does Genesis 1 say?',
 * 'AIV')` returned no passage and general mode's `read_passage` answered an
 * error, although the corpus holds every verse.
 *
 * These tests pin the delegation: `getChapter` answers only a chapter it can
 * serve whole and without a repeated rendering (its callers print a bare verse
 * list), while `getChapterRead` carries the reader's own `missing` and
 * `duplicates` so the Ask packet can name a gap instead of printing a shorter
 * chapter.
 */
import { afterEach, describe, expect, it, vi } from 'vitest'

const passageReads: Array<{ book: string; chapter: number }> = []
let nextPassage: (book: string, chapter: number) => unknown = () => {
  throw new Error('the reader service was called without a stubbed passage')
}

vi.mock('@/lib/services/chapter-passage', () => ({
  loadChapterPassageUncached: async (book: string, chapter: number) => {
    passageReads.push({ book, chapter })
    return nextPassage(book, chapter)
  },
}))

import { BibleDataService } from '@/lib/services/bible-data-service'

interface FakePassage {
  verses: Array<{ verse: number; unit: unknown }>
  aiv: Array<{ verse: number; text: string }>
  aivStatus: 'ok' | 'unconfigured' | 'read-failed'
  aivWithheld: number[]
  aivDuplicates: Array<{ verse: number; sameAs: number }>
}

function passage(options: {
  display: number[]
  served: Array<{ verse: number; text: string }>
  duplicates?: Array<{ verse: number; sameAs: number }>
  withheld?: number[]
  status?: FakePassage['aivStatus']
}): FakePassage {
  return {
    verses: options.display.map((verse) => ({ verse, unit: {} })),
    aiv: options.served,
    aivStatus: options.status ?? 'ok',
    aivWithheld: options.withheld ?? [],
    aivDuplicates: options.duplicates ?? [],
  }
}

function texts(...verses: number[]) {
  return verses.map((verse) => ({ verse, text: `Verse ${verse} of the stored text.` }))
}

const services: BibleDataService[] = []

function service(): BibleDataService {
  const created = new BibleDataService()
  services.push(created)
  return created
}

afterEach(() => {
  passageReads.length = 0
  vi.unstubAllGlobals()
  for (const created of services.splice(0)) {
    clearInterval((created as unknown as { cleanupInterval?: NodeJS.Timeout }).cleanupInterval)
  }
})

describe('getChapter serves a whole AIV chapter from the reader service', () => {
  it('answers every display verse, in the reader service order', async () => {
    nextPassage = () =>
      passage({ display: [1, 2, 3], served: texts(1, 2, 3) })
    const chapter = await service().getChapter('Genesis 1', 'AIV')

    expect(passageReads).toEqual([{ book: 'Genesis', chapter: 1 }])
    expect(chapter).toEqual([
      { verse: 1, text: 'Verse 1 of the stored text.' },
      { verse: 2, text: 'Verse 2 of the stored text.' },
      { verse: 3, text: 'Verse 3 of the stored text.' },
    ])
  })

  it('refuses a chapter whose stored text has a gap instead of printing it short', async () => {
    nextPassage = () => passage({ display: [1, 2, 3], served: texts(1, 3), withheld: [2] })

    const bible = service()
    expect(await bible.getChapter('Romans 16', 'AIV')).toBeNull()
    const read = await bible.getChapterRead('Romans 16', 'AIV')
    expect(read?.verses.map((entry) => entry.verse)).toEqual([1, 3])
    expect(read?.missing).toEqual([2])
    expect(read?.duplicates).toEqual([])
  })

  it('refuses a chapter whose only defect is a repeated rendering', async () => {
    // 2 Corinthians 13:13's stored row repeats 13:12's. The text is stored
    // once for the pair, and a bare array has no way to say the verse is not
    // the whole chapter's, so it is refused there and named in `getChapterRead`.
    nextPassage = () =>
      passage({
        display: [12, 13, 14],
        served: [...texts(12, 14)],
        duplicates: [{ verse: 13, sameAs: 12 }],
      })

    const bible = service()
    expect(await bible.getChapter('2 Corinthians 13', 'AIV')).toBeNull()
    const read = await bible.getChapterRead('2 Corinthians 13', 'AIV')
    expect(read?.verses.map((entry) => entry.verse)).toEqual([12, 14])
    expect(read?.duplicates).toEqual([{ verse: 13, sameAs: 12 }])
    expect(read?.missing).toEqual([])
  })

  it('treats a duplicate as a named gap rather than a missing verse', async () => {
    nextPassage = () =>
      passage({
        display: [1, 2, 3],
        served: texts(1, 3),
        duplicates: [{ verse: 2, sameAs: 1 }],
      })

    const read = await service().getChapterRead('2 Corinthians 13', 'AIV')
    expect(read?.missing).toEqual([])
  })

  it('reports a cache that could not be read as a miss, never as a missing verse', async () => {
    for (const status of ['read-failed', 'unconfigured'] as const) {
      nextPassage = () => passage({ display: [1, 2], served: [], status })
      const bible = service()
      expect(await bible.getChapter('John 14', 'AIV')).toBeNull()
      expect(await bible.getChapterRead('John 14', 'AIV')).toBeNull()
    }
  })

  it('reports a chapter the reader cannot versify as a miss, not a throw', async () => {
    nextPassage = () => {
      throw new Error('John 1 is missing display verse 4')
    }
    expect(await service().getChapter('John 1', 'AIV')).toBeNull()
  })

  it('never asks the reader service for a reference outside the canon', async () => {
    const bible = service()
    expect(await bible.getChapter('Genesis 51', 'AIV')).toBeNull()
    expect(await bible.getChapter('Hezekiah 1', 'AIV')).toBeNull()
    expect(await bible.getChapter('Genesis 1:1', 'AIV')).toBeNull()
    expect(passageReads).toEqual([])
  })

  it('resolves the book through the canon spelling the reader service uses', async () => {
    // `cacheBookName('Song of Songs')` is 'Song Of Songs'; the reader service
    // is keyed by the display name, so the lookup must not depend on which
    // spelling the caller used.
    nextPassage = () => passage({ display: [1], served: texts(1) })
    const chapter = await service().getChapter('song of songs 1', 'AIV')

    expect(passageReads).toEqual([{ book: 'Song of Songs', chapter: 1 }])
    expect(chapter?.length).toBe(1)
  })

  it('leaves a non-AIV edition on its own provider path', async () => {
    nextPassage = () => {
      throw new Error('the AIV reader must not be reached for another edition')
    }
    vi.stubGlobal(
      'fetch',
      vi.fn(async () =>
        new Response(JSON.stringify({ chapter: { content: [] } }), {
          status: 200,
          headers: { 'content-type': 'application/json' },
        }),
      ),
    )

    const bible = service()
    // ESV has no helloao document, so it stays a miss; the point is that the
    // AIV assembler was not consulted.
    expect(await bible.getChapterRead('John 1', 'ESV')).toBeNull()
    expect(passageReads).toEqual([])
  })
})
