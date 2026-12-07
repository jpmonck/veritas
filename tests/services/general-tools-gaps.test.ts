/**
 * A chapter with a gap is read, not refused.
 *
 * Defect (measured 2026-12-07): `readPassage` asked `getChapter` for a whole
 * chapter, and that method deliberately answers whole-or-null. Romans 16 has no
 * stored row for verses 26-27 and 2 Corinthians 13:13 repeats verse 12's text,
 * so `getChapter` returned null, the chapter reference fell through to
 * `getVerse` (which has no verse number to read), and the model was told the
 * text was unavailable for a chapter that is almost entirely present.
 *
 * `getChapterRead` carries the reader's own `missing` and `duplicates`, so the
 * tool now serves the verses it has and names the gap in the model-facing
 * payload `note`. A tool payload is never rendered to the reader; the reader
 * page keeps its own note path.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest'

const getChapterRead = vi.hoisted(() => vi.fn())
const getChapter = vi.hoisted(() => vi.fn())
const getVerse = vi.hoisted(() => vi.fn())

vi.mock('@/lib/services/bible-data-service', () => ({
  BibleDataService: class {
    getChapterRead = getChapterRead
    getChapter = getChapter
    getVerse = getVerse
  },
}))

import { readPassage } from '@/lib/services/general-tools'

interface Payload {
  reference?: string
  version?: string
  text?: string
  note?: string
  error?: string
}

function texts(...verses: number[]) {
  return verses.map((verse) => ({ verse, text: `Verse ${verse} of the stored text.` }))
}

function expectedText(...verses: number[]) {
  return verses.map((verse) => `[${verse}] Verse ${verse} of the stored text.`).join(' ')
}

describe('general-mode read_passage serves a chapter that has a gap', () => {
  beforeEach(() => {
    getChapterRead.mockReset()
    getChapter.mockReset()
    getVerse.mockReset()
  })

  it('serves a chapter with missing verses and names them', async () => {
    getChapterRead.mockResolvedValue({
      verses: texts(24, 25),
      missing: [26, 27],
      duplicates: [],
    })

    const outcome = await readPassage('Romans 16', 'AIV')
    const payload = outcome.payload as Payload

    expect(getChapterRead).toHaveBeenCalledWith('Romans 16', 'AIV')
    expect(getVerse).not.toHaveBeenCalled()
    expect(payload.reference).toBe('Romans 16')
    expect(payload.version).toBe('AIV')
    expect(payload.text).toBe(expectedText(24, 25))
    expect(payload.note).toBe(
      'Verses 26 and 27 are not in the stored text, so the chapter is printed without them.',
    )
    expect(payload).not.toHaveProperty('error')
    // The evidence shape is unchanged from the whole-chapter read: the served
    // text is what the verifier may match a quotation against.
    expect(outcome.evidence).toEqual([
      {
        kind: 'passage',
        reference: 'Romans 16',
        source: 'AIV',
        text: expectedText(24, 25),
        chapters: ['Romans 16'],
      },
    ])
  })

  it('names a single missing verse in the singular', async () => {
    getChapterRead.mockResolvedValue({ verses: texts(1, 3), missing: [2], duplicates: [] })

    const payload = (await readPassage('Nehemiah 7', 'AIV')).payload as Payload

    expect(payload.text).toBe(expectedText(1, 3))
    expect(payload.note).toBe(
      'Verse 2 is not in the stored text, so the chapter is printed without it.',
    )
  })

  it('serves a chapter with a duplicated verse and names the repeat', async () => {
    getChapterRead.mockResolvedValue({
      verses: texts(12, 14),
      missing: [],
      duplicates: [{ verse: 13, sameAs: 12 }],
    })

    const outcome = await readPassage('2 Corinthians 13', 'AIV')
    const payload = outcome.payload as Payload

    expect(payload.text).toBe(expectedText(12, 14))
    expect(payload.note).toBe('Verse 13 repeats verse 12 in the stored text.')
    expect(payload).not.toHaveProperty('error')
    expect((outcome.evidence[0] as { text: string }).text).toBe(expectedText(12, 14))
  })

  it('leaves a chapter with no gaps untouched', async () => {
    getChapterRead.mockResolvedValue({
      verses: texts(1, 2, 3),
      missing: [],
      duplicates: [],
    })

    const outcome = await readPassage('Genesis 1', 'AIV')
    const payload = outcome.payload as Payload

    expect(payload).toEqual({
      reference: 'Genesis 1',
      version: 'AIV',
      text: expectedText(1, 2, 3),
    })
    expect(payload).not.toHaveProperty('note')
    expect(outcome.evidence).toEqual([
      {
        kind: 'passage',
        reference: 'Genesis 1',
        source: 'AIV',
        text: expectedText(1, 2, 3),
        chapters: ['Genesis 1'],
      },
    ])
  })

  it('keeps the same no-note payload for a non-AIV edition', async () => {
    getChapterRead.mockResolvedValue({ verses: texts(1, 2), missing: [], duplicates: [] })

    const outcome = await readPassage('Genesis 1', 'ESV')
    const payload = outcome.payload as Payload

    expect(getChapterRead).toHaveBeenCalledWith('Genesis 1', 'ESV')
    expect(payload).toEqual({ reference: 'Genesis 1', version: 'ESV', text: expectedText(1, 2) })
    expect(payload).not.toHaveProperty('note')
  })

  it('keeps the verse path for a chapter an edition serves only through getVerse', async () => {
    getChapterRead.mockResolvedValue(null)
    getVerse.mockResolvedValue({ text: '[1] First [2] Second', version: 'KJV' })

    const outcome = await readPassage('Genesis 1', 'KJV')
    const payload = outcome.payload as Payload

    expect(getVerse).toHaveBeenCalledWith('Genesis 1', 'KJV')
    expect(payload).toEqual({ reference: 'Genesis 1', version: 'KJV', text: '[1] First [2] Second' })
    expect(payload).not.toHaveProperty('note')
    expect(outcome.evidence).toEqual([
      {
        kind: 'passage',
        reference: 'Genesis 1',
        source: 'KJV',
        text: '[1] First [2] Second',
        chapters: ['Genesis 1'],
      },
    ])
  })

  it('still reports a chapter with nothing stored as an honest error', async () => {
    getChapterRead.mockResolvedValue(null)
    getVerse.mockResolvedValue(null)

    const outcome = await readPassage('John 14', 'AIV')

    expect(outcome.payload).toEqual({
      error:
        'No text is available for John 14 in AIV. Try another edition, or search for the passage by topic.',
    })
    expect(outcome.evidence).toEqual([])
  })

  it('treats an empty verse list as a miss, not a chapter', async () => {
    getChapterRead.mockResolvedValue({ verses: [], missing: [1, 2], duplicates: [] })
    getVerse.mockResolvedValue(null)

    const payload = (await readPassage('Jude 1', 'AIV')).payload as Payload

    expect(payload.error).toBe(
      'No text is available for Jude 1 in AIV. Try another edition, or search for the passage by topic.',
    )
    expect(payload).not.toHaveProperty('note')
  })

  it('leaves the verse-reference branch byte-identical', async () => {
    getVerse.mockResolvedValue({
      text: 'And the Word became flesh and dwelt among us.',
      version: 'ESV',
    })

    const outcome = await readPassage('John 1:14', 'ESV')

    expect(getChapterRead).not.toHaveBeenCalled()
    expect(getChapter).not.toHaveBeenCalled()
    expect(getVerse).toHaveBeenCalledWith('John 1:14', 'ESV')
    expect(outcome.payload).toEqual({
      reference: 'John 1:14',
      version: 'ESV',
      text: 'And the Word became flesh and dwelt among us.',
    })
    expect(outcome.evidence).toEqual([
      {
        kind: 'passage',
        reference: 'John 1:14',
        source: 'ESV',
        text: 'And the Word became flesh and dwelt among us.',
        verses: ['John 1:14'],
      },
    ])
  })
})
