/**
 * The Clementine Vulgate read must ask for the Vulgate's psalm chapter, not the
 * English number. `fetchVulgatePsalmChapter` is the single place the raw
 * provider chapter becomes an English-numbered one.
 */
import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  fetchVulgateChapter,
  fetchVulgatePsalmChapter,
  fetchVulgateVerse,
} from '@/lib/services/vulgate'

function range(chapter: number, from: number, to: number) {
  return Array.from({ length: to - from + 1 }, (_, index) => ({
    verse: from + index,
    text: `VUL ${chapter}:${from + index}`,
  }))
}

function vulgateFetch(chapters: Record<number, Array<{ verse: number; text: string }>>) {
  return vi.fn(async (input: RequestInfo | URL) => {
    const url = String(input)
    const chapter = Number(url.match(/PSA\/(\d+)\.json$/)?.[1])
    const rows = chapters[chapter]
    if (!rows) return new Response('{}', { status: 404 })
    return new Response(
      JSON.stringify({
        chapter: {
          content: rows.map((row) => ({
            type: 'verse',
            number: row.verse,
            content: [row.text],
          })),
        },
      }),
      { status: 200, headers: { 'content-type': 'application/json' } },
    )
  })
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('Clementine Vulgate psalms', () => {
  it('asks for Vulgate 22 for English Psalm 23', async () => {
    const fetchImpl = vulgateFetch({ 22: range(22, 1, 6) })
    vi.stubGlobal('fetch', fetchImpl)

    const verses = await fetchVulgateChapter('Psalms 23')

    expect(String(fetchImpl.mock.calls[0][0])).toContain('/lat_clv/PSA/22.json')
    expect(verses![0]).toEqual({ verse: 1, text: 'VUL 22:1' })
  })

  it('reads the single verse from the same mapped chapter', async () => {
    const fetchImpl = vulgateFetch({ 22: range(22, 1, 6) })
    vi.stubGlobal('fetch', fetchImpl)

    const verse = await fetchVulgateVerse('Psalms 23:1')

    expect(String(fetchImpl.mock.calls[0][0])).toContain('/PSA/22.json')
    expect(verse).toEqual({ reference: 'Psalms 23:1', text: 'VUL 22:1', version: 'VUL' })
  })

  it('reads Vulgate 114 and 115 for English 116', async () => {
    const fetchImpl = vulgateFetch({
      114: range(114, 1, 9),
      115: range(115, 1, 10),
    })
    vi.stubGlobal('fetch', fetchImpl)

    const verses = await fetchVulgateChapter('Psalms 116')

    expect(fetchImpl.mock.calls).toHaveLength(2)
    expect(verses![0]).toEqual({ verse: 1, text: 'VUL 114:1' })
    expect(verses![9]).toEqual({ verse: 10, text: 'VUL 115:1' })
  })

  it('excludes the superscription from the verse flow', async () => {
    vi.stubGlobal('fetch', vulgateFetch({ 3: range(3, 1, 9) }))

    const chapter = await fetchVulgatePsalmChapter(3)

    expect(chapter!.titles).toEqual([{ chapter: 3, verse: 1, text: 'VUL 3:1' }])
    expect(chapter!.verses[0]).toEqual({
      verse: 1,
      text: 'VUL 3:2',
      sources: [{ chapter: 3, verse: 2 }],
    })
  })

  it('leaves non-psalm books on the provider chapter', async () => {
    const fetchImpl = vi.fn(async (_input: RequestInfo | URL) =>
      new Response(
        JSON.stringify({
          chapter: {
            content: [{ type: 'verse', number: 1, content: ['In principio erat Verbum'] }],
          },
        }),
        { status: 200, headers: { 'content-type': 'application/json' } },
      ),
    )
    vi.stubGlobal('fetch', fetchImpl)

    await fetchVulgateChapter('John 1')

    expect(String(fetchImpl.mock.calls[0][0])).toContain('/lat_clv/JHN/1.json')
  })
})
