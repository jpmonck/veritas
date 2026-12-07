/**
 * The chapter packet's shared deadline.
 *
 * Measured 2026-11-28: the chapter path runs four sequential stages and each
 * keeps the ceiling it was given against provider behaviour (8 s passage, 12 s
 * vocabulary, 8 s named words, 4 s cross-references). Their sum is a slow tail
 * a reader can be made to wait, so the build now carries one budget
 * (`PACKET_BUDGET_MS`). These tests force the expiry and pin the two things
 * that must survive it: the passage still arrives, and the note names exactly
 * what did not. A genuinely empty answer is not a failure and carries no note.
 *
 * `@supabase/supabase-js` is stubbed so the cross-reference read can be made to
 * hang or answer without a network: `limit()` returns the rows for the test, or
 * a promise that never settles when the test wants the deadline to fire.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  getVerse: vi.fn(),
  getOriginalLanguageData: vi.fn(),
  getChapter: vi.fn(),
  getChapterRead: vi.fn(),
  getChapterLexicon: vi.fn(),
}))

const state = vi.hoisted(() => ({
  crossReferenceRows: [] as Array<Record<string, unknown>> | null,
}))

vi.mock('@/lib/services/bible-data-service', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/services/bible-data-service')>()
  return {
    ...actual,
    BibleDataService: class {
      getVerse = (...args: unknown[]) => mocks.getVerse(...args)
      getOriginalLanguageData = (...args: unknown[]) => mocks.getOriginalLanguageData(...args)
      getChapter = (...args: unknown[]) => mocks.getChapter(...args)
      // The packet asks for a chapter with the reader service's gap record.
      getChapterRead = (...args: unknown[]) => mocks.getChapterRead(...args)
    },
  }
})

vi.mock('@/lib/services/chapter-lexicon', () => ({
  getChapterLexicon: (...args: unknown[]) => mocks.getChapterLexicon(...args),
}))

vi.mock('@supabase/supabase-js', () => ({
  createClient: () => ({
    from: () => {
      const builder = {
        select: () => builder,
        like: () => builder,
        eq: () => builder,
        or: () => builder,
        ilike: () => builder,
        in: () => builder,
        order: () => builder,
        limit: () =>
          state.crossReferenceRows === null
            ? new Promise(() => {})
            : Promise.resolve({ data: state.crossReferenceRows, error: null }),
      }
      return builder
    },
  }),
}))

import {
  buildStudyPacket,
  chapterNote,
  packetDirections,
  type NamedLoad,
  type StudyPacket,
} from '@/lib/services/study-context'
import { interpretStudyPacket, interpretationStrings } from '@/lib/services/study-interpretation'

const JOHN_ONE_TEXT =
  '[1] In the beginning was the Word, and the Word was with God. [2] The same was in the beginning with God.'

const CHAPTER_LEXICON = {
  book: 'John',
  chapter: 1,
  verses: [
    {
      verse: 1,
      language: 'greek' as const,
      ordered: true,
      textBase: null,
      words: [
        {
          form: 'Ἐν',
          phonetic: 'en',
          strongsNumber: 'G1722',
          lemma: 'ἐν',
          gloss: 'in',
          language: 'greek' as const,
          origin: 'primary' as const,
          textBase: null,
        },
      ],
    },
  ],
}

const FULL_LOAD: NamedLoad = {
  hits: [{ reference: 'John 1:1', text: 'In the beginning was the Word…' }],
  reference: 'John 1',
  included: [{ book: 'John', chapter: 1 }],
  failed: [],
  omitted: [],
  shortened: null,
  gaps: [],
}

beforeEach(() => {
  mocks.getVerse.mockReset()
  mocks.getOriginalLanguageData.mockReset()
  mocks.getChapter.mockReset()
  mocks.getChapterRead.mockReset()
  mocks.getChapterLexicon.mockReset()
  state.crossReferenceRows = []
  // Default: the memoised chapter document did not answer, so the packet keeps
  // the verse-by-verse chain these tests were written against.
  mocks.getChapter.mockResolvedValue(null)
  // The gap record follows the same document unless a test overrides it.
  mocks.getChapterRead.mockImplementation(
    async (reference: string, version?: string) => {
      const verses = (await mocks.getChapter(reference, version)) as
        | Array<{ verse: number; text: string }>
        | null
      return verses && verses.length > 0 ? { verses, missing: [], duplicates: [] } : null
    },
  )
  mocks.getOriginalLanguageData.mockResolvedValue([])
  mocks.getVerse.mockResolvedValue({
    reference: 'John 1',
    text: JOHN_ONE_TEXT,
    version: 'KJV',
  })
})

afterEach(() => {
  vi.useRealTimers()
})

describe('the chapter packet degrades and says so', () => {
  it('returns the passage and names the word and cross-reference reads that expired', async () => {
    vi.useFakeTimers()
    // The chapter vocabulary never answers, and the cross-reference query never
    // settles: only the shared deadline can end either stage.
    mocks.getChapterLexicon.mockReturnValue(new Promise(() => {}))
    state.crossReferenceRows = null

    const pending = buildStudyPacket('John 1', 'KJV')
    await vi.advanceTimersByTimeAsync(20_000)
    const packet = await pending

    expect(packet.passage?.reference).toBe('John 1')
    expect(packet.passage?.text).toContain('In the beginning was the Word')
    expect(packet.lexicon).toEqual([])
    expect(packet.crossReferences).toEqual([])
    expect(packet.note).toContain('The passage is the full text of John 1.')
    expect(packet.note).toContain(
      'The Hebrew and Greek words in these chapters are not included in this reply.',
    )
    expect(packet.note).toContain('The cross-references for this chapter could not be loaded.')
  })

  it('does not call an answered empty cross-reference list a failure', async () => {
    mocks.getChapterLexicon.mockResolvedValue(CHAPTER_LEXICON)
    state.crossReferenceRows = []

    const packet = await buildStudyPacket('John 1', 'KJV')

    expect(packet.passage?.reference).toBe('John 1')
    expect(packet.lexicon.length).toBe(1)
    expect(packet.crossReferences).toEqual([])
    // Nothing was cut, so the note keeps its plain wording.
    expect(packet.note).toBe('The passage is the full text of John 1.')
  })
})

describe('a named chapter is read once through the memoised document', () => {
  it('builds the passage from the document rows without asking for the chapter as a verse', async () => {
    mocks.getChapter.mockResolvedValue([
      { verse: 1, text: 'In the beginning was the Word.' },
      { verse: 2, text: 'The same was in the beginning with God.' },
    ])
    mocks.getChapterLexicon.mockResolvedValue(CHAPTER_LEXICON)

    const packet = await buildStudyPacket('John 1', 'KJV')

    expect(mocks.getChapter).toHaveBeenCalledWith('John 1', 'KJV')
    expect(packet.passage?.reference).toBe('John 1')
    expect(packet.passage?.text).toBe(
      'John 1:1 In the beginning was the Word.\nJohn 1:2 The same was in the beginning with God.',
    )
    // The whole-chapter verse call is what reached bible-api.com, which has no
    // memo; the document read replaces it.
    expect(mocks.getVerse).not.toHaveBeenCalledWith('John 1', expect.anything())
  })

  it('still serves the chapter from the verse chain when the document read fails', async () => {
    mocks.getChapter.mockResolvedValue(null)
    mocks.getChapterLexicon.mockResolvedValue(CHAPTER_LEXICON)

    const packet = await buildStudyPacket('John 1', 'KJV')

    expect(packet.passage?.reference).toBe('John 1')
    expect(packet.passage?.text).toContain('In the beginning was the Word')
    expect(mocks.getVerse).toHaveBeenCalledWith('John 1', 'KJV')
    // A chapter that arrived by the fallback is not a missing chapter.
    expect(packet.note).not.toContain('could not be loaded')
  })

  it('names a verse the reader service could not supply instead of printing the chapter short', async () => {
    mocks.getChapterRead.mockResolvedValue({
      verses: [
        { verse: 1, text: 'I commend to you our sister Phoebe.' },
        { verse: 25, text: 'Now to him who is able to establish you.' },
      ],
      missing: [26, 27],
      duplicates: [],
    })
    mocks.getChapterLexicon.mockResolvedValue(CHAPTER_LEXICON)

    const packet = await buildStudyPacket('Romans 16', 'AIV')

    expect(packet.passage?.reference).toBe('Romans 16')
    expect(packet.passage?.text).toContain('Romans 16:1 I commend')
    expect(packet.passage?.text).not.toContain('Romans 16:26')
    // The packet stops claiming the chapter is whole and names what is absent.
    expect(packet.note).toContain('The passage is the stored text of Romans 16.')
    expect(packet.note).not.toContain('full text')
    expect(packet.note).toContain(
      'The stored AIV text does not include Romans 16:26 and Romans 16:27, so those verses are not printed here.',
    )
  })

  it('stops a hung chapter document at the passage ceiling and says the chapter is missing', async () => {
    vi.useFakeTimers()
    mocks.getChapter.mockReturnValue(new Promise(() => {}))
    mocks.getChapterLexicon.mockResolvedValue(CHAPTER_LEXICON)

    const pending = buildStudyPacket('John 1', 'KJV')
    await vi.advanceTimersByTimeAsync(20_000)
    const packet = await pending

    expect(packet.passage).toBeNull()
    expect(packet.note).toContain('John 1 is not included in this reply.')
    expect(packet.note).toContain('No chapter text is included in this reply.')
    // The expired document read does not hand the verse chain a second ceiling.
    expect(mocks.getVerse).not.toHaveBeenCalled()
  })
})

describe('the specific-verse packet overlaps its two independent reads', () => {
  it('starts the original-language read before the verse read has settled', async () => {
    const started: string[] = []
    let releaseVerse: (value: unknown) => void = () => {}
    let releaseOriginal: (value: unknown[]) => void = () => {}
    mocks.getVerse.mockImplementation(() => {
      started.push('verse')
      return new Promise((resolve) => {
        releaseVerse = resolve
      })
    })
    mocks.getOriginalLanguageData.mockImplementation(() => {
      started.push('original')
      return new Promise((resolve) => {
        releaseOriginal = resolve
      })
    })

    mocks.getChapterLexicon.mockResolvedValue(CHAPTER_LEXICON)
    const pending = buildStudyPacket('What does John 1:14 say?', 'KJV')

    // The two reads take the same coordinates and neither consumes the other,
    // so both are in flight before either can answer. Serially this is
    // `['verse']` until the verse settles.
    expect(started).toEqual(['verse', 'original'])

    releaseVerse({ reference: 'John 1:14', text: 'And the Word was made flesh.', version: 'KJV' })
    releaseOriginal([])
    const packet = await pending
    expect(packet.passage?.reference).toBe('John 1:14')
    expect(packet.passage?.text).toContain('the Word was made flesh')
    expect(packet.lexicon.length).toBeGreaterThan(0)
  })
})

describe('the chapter note states what a degraded packet is missing', () => {
  it('names the cross-references for one chapter', () => {
    expect(chapterNote(FULL_LOAD, true, { crossReferencesUnavailable: true })).toBe(
      'The passage is the full text of John 1. The cross-references for this chapter could not be loaded.',
    )
  })

  it('uses the plural when several chapters were loaded', () => {
    const two: NamedLoad = {
      ...FULL_LOAD,
      reference: 'John 1–2',
      included: [
        { book: 'John', chapter: 1 },
        { book: 'John', chapter: 2 },
      ],
    }
    expect(chapterNote(two, true, { crossReferencesUnavailable: true })).toContain(
      'The cross-references for these chapters could not be loaded.',
    )
  })

  it('names a word lookup and a partly read vocabulary', () => {
    expect(chapterNote(FULL_LOAD, true, { namedWordsUnavailable: true })).toBe(
      'The passage is the full text of John 1. The word entries the question names are not included in this reply.',
    )
    expect(chapterNote(FULL_LOAD, true, { lexiconPartial: true })).toBe(
      'The passage is the full text of John 1. The Hebrew and Greek words in some of these chapters are not included in this reply.',
    )
  })

  it('adds nothing when no stage was cut', () => {
    expect(chapterNote(FULL_LOAD, true, {})).toBe('The passage is the full text of John 1.')
  })
})

describe('the banner and chips survive a degraded packet', () => {
  const degraded: StudyPacket = {
    version: 'KJV',
    passage: {
      reference: 'John 1',
      text: 'John 1:1 In the beginning was the Word…',
      version: 'KJV',
    },
    lexicon: [
      {
        language: 'greek',
        strongsNumber: 'G1722',
        lemma: 'ἐν',
        transliteration: 'en',
        gloss: 'in',
        inChapter: true,
      },
    ],
    crossReferences: [],
    note: 'The passage is the full text of John 1. The cross-references for this chapter could not be loaded.',
  }

  it('reads the packet as its passage and offers no cross-reference chip', () => {
    const interpretation = interpretStudyPacket(degraded)

    expect(interpretation.shape).toBe('passage')
    expect(interpretation.statement).toBe('John 1')
    expect(interpretation.parts[0]).toMatchObject({
      kind: 'passage',
      label: 'John 1',
      href: '/read/john/1',
    })
    expect(interpretation.chips.length).toBeGreaterThan(0)
    expect(
      interpretation.chips.some((chip) => chip.direction.kind === 'cross-reference'),
    ).toBe(false)
    for (const chip of interpretation.chips) {
      expect(chip.label).toBeTruthy()
      expect(chip.direction.kind).toMatch(/^(passage|word|lexicon|cross-reference)$/)
    }
  })

  it('publishes no undefined or null text anywhere in the banner or chips', () => {
    const strings = interpretationStrings(interpretStudyPacket(degraded))
    expect(strings.length).toBeGreaterThan(1)
    for (const text of strings) {
      expect(text).not.toMatch(/\bundefined\b|\bnull\b/)
    }
  })

  it('keeps every direction addressable', () => {
    const directions = packetDirections(degraded)
    expect(directions.length).toBeGreaterThan(0)
    for (const direction of directions) {
      expect(direction.kind).toMatch(/^(passage|cross-reference|lexicon)$/)
      if (direction.kind === 'lexicon') {
        expect(Boolean(direction.strongs || direction.lemma)).toBe(true)
      } else {
        expect(String(direction.reference || '').trim().length).toBeGreaterThan(0)
      }
    }
  })
})
