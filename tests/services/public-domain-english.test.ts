/**
 * WEB and KJV must be one provider call for a whole chapter. The old
 * bible-api.com path made one call per verse, and on 2026-11-14 that provider
 * answered 429 to everything, so this module is now the reader's source for
 * both editions.
 *
 * These tests use an injected `fetchImpl`: no network, and the exact URL and
 * call count are observable.
 */
import { describe, expect, it, vi } from 'vitest'
import {
  clearPublicDomainChapterCache,
  fetchPublicDomainChapter,
  fetchPublicDomainPsalmChapter,
  fetchPublicDomainVerse,
  helloaoVerseText,
} from '@/lib/services/public-domain-english'

function payload(verses: Array<{ verse: number; content: unknown[] }>) {
  return {
    translation: { id: 'ENGWEBP' },
    chapter: {
      content: [
        { type: 'heading', content: ['The Word'] },
        ...verses.map((verse) => ({ type: 'verse', number: verse.verse, content: verse.content })),
      ],
    },
  }
}

function fakeFetch(body: unknown, status = 200) {
  return vi.fn(async () =>
    new Response(JSON.stringify(body), {
      status,
      headers: { 'content-type': 'application/json' },
    }),
  ) as unknown as typeof fetch & { mock: { calls: unknown[][] } }
}

describe('helloaoVerseText', () => {
  it('joins text runs, collapses whitespace and drops footnotes', () => {
    expect(
      helloaoVerseText([
        'He was changed',
        { noteId: 50 },
        'before them.',
        { text: '  His face shone  ' },
      ]),
    ).toBe('He was changed before them. His face shone')
  })

  it('returns an empty string for no content', () => {
    expect(helloaoVerseText(undefined)).toBe('')
  })
})

describe('fetchPublicDomainChapter', () => {
  it('uses the WEB document and makes exactly one request for a chapter', async () => {
    const fetchImpl = fakeFetch(
      payload([
        { verse: 2, content: ['Second.'] },
        { verse: 1, content: ['First.'] },
      ]),
    )

    const verses = await fetchPublicDomainChapter('John 1', 'WEB', { fetchImpl })

    expect(fetchImpl.mock.calls).toHaveLength(1)
    expect(String(fetchImpl.mock.calls[0][0])).toBe(
      'https://bible.helloao.org/api/ENGWEBP/JHN/1.json',
    )
    // Sorted, with headings ignored.
    expect(verses).toEqual([
      { verse: 1, text: 'First.' },
      { verse: 2, text: 'Second.' },
    ])
  })

  it('uses the KJV document', async () => {
    const fetchImpl = fakeFetch(payload([{ verse: 1, content: ['In the beginning.'] }]))
    await fetchPublicDomainChapter('Genesis 1', 'KJV', { fetchImpl })
    expect(String(fetchImpl.mock.calls[0][0])).toBe(
      'https://bible.helloao.org/api/eng_kjv/GEN/1.json',
    )
  })

  it('reads a verse reference as one chapter call', async () => {
    const fetchImpl = fakeFetch(payload([{ verse: 1, content: ['Text.'] }]))
    await fetchPublicDomainChapter('John 1:1', 'WEB', { fetchImpl })
    expect(fetchImpl.mock.calls).toHaveLength(1)
    expect(String(fetchImpl.mock.calls[0][0])).toContain('/JHN/1.json')
  })

  it('returns null on a provider error instead of an empty chapter', async () => {
    const fetchImpl = fakeFetch({ error: 'Retry later' }, 429)
    expect(await fetchPublicDomainChapter('John 1', 'WEB', { fetchImpl })).toBeNull()
  })

  it('returns null for an unknown book without calling the provider', async () => {
    const fetchImpl = fakeFetch({})
    expect(await fetchPublicDomainChapter('Hezekiah 1', 'WEB', { fetchImpl })).toBeNull()
    expect(fetchImpl.mock.calls).toHaveLength(0)
  })
})

describe('fetchPublicDomainVerse', () => {
  it('picks the verse out of the same single chapter document', async () => {
    const fetchImpl = fakeFetch(
      payload([
        { verse: 1, content: ['First.'] },
        { verse: 2, content: ['Second.'] },
      ]),
    )
    const verse = await fetchPublicDomainVerse('John 1:2', 'KJV', { fetchImpl })
    expect(fetchImpl.mock.calls).toHaveLength(1)
    expect(verse).toEqual({ reference: 'John 1:2', text: 'Second.', version: 'KJV' })
  })

  it('returns null for a verse the document does not contain', async () => {
    const fetchImpl = fakeFetch(payload([{ verse: 1, content: ['First.'] }]))
    expect(await fetchPublicDomainVerse('John 1:2', 'WEB', { fetchImpl })).toBeNull()
  })
})

/**
 * The memo that makes the ESV-without-a-key fallback affordable.
 *
 * That path asks for a WEB verse once per verse. Without sharing the chapter
 * document, Psalm 119 made 176 identical provider requests and the reader
 * either timed out or waited ~50 s. These tests stub the global fetch (the
 * production path) rather than injecting one, because an injected fetch
 * deliberately bypasses the memo.
 */
describe('chapter memo', () => {
  const chapter = payload([
    { verse: 1, content: ['First.'] },
    { verse: 2, content: ['Second.'] },
  ])

  it('serves every verse of a chapter from one provider request', async () => {
    clearPublicDomainChapterCache()
    const fetchImpl = fakeFetch(chapter)
    vi.stubGlobal('fetch', fetchImpl)

    const first = await fetchPublicDomainVerse('Psalms 119:1', 'WEB')
    const second = await fetchPublicDomainVerse('Psalms 119:2', 'WEB')

    expect(first?.text).toBe('First.')
    expect(second?.text).toBe('Second.')
    expect(fetchImpl.mock.calls).toHaveLength(1)
    vi.unstubAllGlobals()
  })

  it('shares one in-flight request between concurrent reads', async () => {
    clearPublicDomainChapterCache()
    const fetchImpl = fakeFetch(chapter)
    vi.stubGlobal('fetch', fetchImpl)

    await Promise.all([
      fetchPublicDomainChapter('Psalms 119', 'WEB'),
      fetchPublicDomainChapter('Psalms 119', 'WEB'),
    ])

    expect(fetchImpl.mock.calls).toHaveLength(1)
    vi.unstubAllGlobals()
  })

  it('remembers a provider failure briefly instead of fanning it out', async () => {
    clearPublicDomainChapterCache()
    const fetchImpl = fakeFetch({ error: 'Retry later' }, 429)
    vi.stubGlobal('fetch', fetchImpl)

    expect(await fetchPublicDomainChapter('Psalms 119', 'WEB')).toBeNull()
    expect(await fetchPublicDomainChapter('Psalms 119', 'WEB')).toBeNull()

    // The second read is the failure memo, not a second provider request.
    expect(fetchImpl.mock.calls).toHaveLength(1)
    vi.unstubAllGlobals()
  })

  it('retries once the failure memo expires', async () => {
    clearPublicDomainChapterCache()
    let calls = 0
    const fetchImpl = vi.fn(async () => {
      calls += 1
      if (calls === 1) return new Response('{"error":"Retry later"}', { status: 429 })
      return new Response(JSON.stringify(chapter), {
        status: 200,
        headers: { 'content-type': 'application/json' },
      })
    })
    vi.stubGlobal('fetch', fetchImpl)
    const now = vi.spyOn(Date, 'now').mockReturnValue(1_000)

    expect(await fetchPublicDomainChapter('Psalms 119', 'WEB')).toBeNull()
    now.mockReturnValue(1_000 + 6_000)
    const retried = await fetchPublicDomainChapter('Psalms 119', 'WEB')

    expect(retried).not.toBeNull()
    expect(fetchImpl.mock.calls).toHaveLength(2)
    now.mockRestore()
    vi.unstubAllGlobals()
  })

  it('keeps editions in separate cache entries', async () => {
    clearPublicDomainChapterCache()
    const fetchImpl = fakeFetch(chapter)
    vi.stubGlobal('fetch', fetchImpl)

    await fetchPublicDomainChapter('Psalms 119', 'WEB')
    await fetchPublicDomainChapter('Psalms 119', 'KJV')

    expect(fetchImpl.mock.calls).toHaveLength(2)
    vi.unstubAllGlobals()
  })
})

/** One payload per chapter, selected by the URL's last path segment. */
function psalmFetch(chapters: Record<number, Array<{ verse: number; text: string }>>) {
  return vi.fn(async (input: RequestInfo | URL) => {
    const url = String(input)
    const chapter = Number(url.match(/PSA\/(\d+)\.json$/)?.[1])
    const rows = chapters[chapter]
    if (!rows) return new Response('{}', { status: 404 })
    return new Response(
      JSON.stringify(payload(rows.map((row) => ({ verse: row.verse, content: [row.text] })))),
      { status: 200, headers: { 'content-type': 'application/json' } },
    )
  }) as unknown as typeof fetch & { mock: { calls: unknown[][] }; mockClear: () => void }
}

function range(chapter: number, from: number, to: number) {
  return Array.from({ length: to - from + 1 }, (_, index) => ({
    verse: from + index,
    text: `DRA ${chapter}:${from + index}`,
  }))
}

describe('Douay-Rheims psalm numbering', () => {
  it('asks for Vulgate Psalm 22 when the reader asks for Psalms 23', async () => {
    const fetchImpl = psalmFetch({ 22: range(22, 1, 6) })
    const chapter = await fetchPublicDomainPsalmChapter(23, 'DRA', { fetchImpl })

    expect(fetchImpl.mock.calls).toHaveLength(1)
    expect(String(fetchImpl.mock.calls[0][0])).toBe(
      'https://bible.helloao.org/api/eng_dra/PSA/22.json',
    )
    expect(chapter!.verses[0]).toEqual({
      verse: 1,
      text: 'DRA 22:1',
      sources: [{ chapter: 22, verse: 1 }],
    })
  })

  it('never asks for the English chapter number', async () => {
    const fetchImpl = psalmFetch({ 23: range(23, 1, 10) })
    await fetchPublicDomainChapter('Psalms 24', 'DRA', { fetchImpl })
    expect(String(fetchImpl.mock.calls[0][0])).toContain('/PSA/23.json')
  })

  it('keeps the 9/10 split on one Vulgate chapter', async () => {
    const psalmFetchImpl = psalmFetch({ 9: range(9, 1, 39) })

    const psalm9 = await fetchPublicDomainPsalmChapter(9, 'DRA', { fetchImpl: psalmFetchImpl })
    expect(psalm9!.verses[0]).toEqual({
      verse: 1,
      text: 'DRA 9:2',
      sources: [{ chapter: 9, verse: 2 }],
    })
    expect(psalm9!.titles).toEqual([{ chapter: 9, verse: 1, text: 'DRA 9:1' }])

    psalmFetchImpl.mockClear()
    const psalm10 = await fetchPublicDomainPsalmChapter(10, 'DRA', { fetchImpl: psalmFetchImpl })
    expect(String(psalmFetchImpl.mock.calls[0][0])).toContain('/PSA/9.json')
    expect(psalm10!.verses[0]).toEqual({
      verse: 1,
      text: 'DRA 9:22',
      sources: [{ chapter: 9, verse: 22 }],
    })
    expect(psalm10!.verses[17]).toEqual({
      verse: 18,
      text: 'DRA 9:39',
      sources: [{ chapter: 9, verse: 39 }],
    })
  })

  it('takes English 114 and 115 from the two halves of Vulgate 113', async () => {
    const fetchImpl = psalmFetch({ 113: range(113, 1, 26) })

    const psalm114 = await fetchPublicDomainPsalmChapter(114, 'DRA', { fetchImpl })
    expect(psalm114!.verses[0].text).toBe('DRA 113:1')
    expect(psalm114!.verses[7].text).toBe('DRA 113:8')

    const psalm115 = await fetchPublicDomainPsalmChapter(115, 'DRA', { fetchImpl })
    expect(psalm115!.verses[0].text).toBe('DRA 113:9')
    expect(psalm115!.verses[17].text).toBe('DRA 113:26')
  })

  it('reads both Vulgate chapters for English 116', async () => {
    const fetchImpl = psalmFetch({
      114: range(114, 1, 9),
      115: range(115, 1, 10),
    })
    const chapter = await fetchPublicDomainPsalmChapter(116, 'DRA', { fetchImpl })

    expect(fetchImpl.mock.calls).toHaveLength(2)
    expect(String(fetchImpl.mock.calls[0][0])).toContain('/PSA/114.json')
    expect(String(fetchImpl.mock.calls[1][0])).toContain('/PSA/115.json')
    expect(chapter!.verses[0].text).toBe('DRA 114:1')
    expect(chapter!.verses[9].text).toBe('DRA 115:1')
    expect(chapter!.verses[18].text).toBe('DRA 115:10')
  })

  it('reads both Vulgate chapters for English 147', async () => {
    const fetchImpl = psalmFetch({
      146: range(146, 1, 11),
      147: range(147, 1, 9),
    })
    const chapter = await fetchPublicDomainPsalmChapter(147, 'DRA', { fetchImpl })

    expect(fetchImpl.mock.calls).toHaveLength(2)
    expect(chapter!.verses[10].text).toBe('DRA 146:11')
    expect(chapter!.verses[11].text).toBe('DRA 147:1')
    expect(chapter!.verses[19].text).toBe('DRA 147:9')
  })

  it('reports an unavailable source verse instead of substituting a neighbour', async () => {
    const fetchImpl = psalmFetch({
      22: range(22, 1, 6).filter((row) => row.verse !== 2),
    })
    const chapter = await fetchPublicDomainPsalmChapter(23, 'DRA', { fetchImpl })
    expect(chapter!.missing).toEqual([2])
    expect(chapter!.complete).toBe(false)
    expect(chapter!.verses.map((row) => row.verse)).toEqual([1, 3, 4, 5, 6])
  })

  it('leaves non-psalm DRA chapters on the provider number', async () => {
    const fetchImpl = fakeFetch(payload([{ verse: 1, content: ['In the beginning.'] }]))
    await fetchPublicDomainChapter('Genesis 1', 'DRA', { fetchImpl })
    expect(String(fetchImpl.mock.calls[0][0])).toBe(
      'https://bible.helloao.org/api/eng_dra/GEN/1.json',
    )
  })

  it('leaves Protestant editions on English psalm numbers', async () => {
    for (const code of ['CUVT', 'CUVS', 'LSG', 'RV1909'] as const) {
      const fetchImpl = fakeFetch(payload([{ verse: 1, content: ['Text.'] }]))
      await fetchPublicDomainChapter('Psalms 23', code, { fetchImpl })
      expect(String(fetchImpl.mock.calls[0][0])).toContain('/PSA/23.json')
    }
  })
})
