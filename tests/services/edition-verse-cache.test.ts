/**
 * The edition verse cache: a repeat of a topic packet's edition read is free,
 * and a cache hit can never relabel another edition's text.
 *
 * `getVerses` is the only caller today (the topic path's `readTopicHitsInEdition`).
 * The real `BibleDataService` is used with a stubbed `fetch`, so the cache is
 * exercised where it lives rather than through a mock that would bypass it.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { BibleDataService } from '@/lib/services/bible-data-service'
import {
  EDITION_CACHE_PER_BOOK_CAP,
  EDITION_CACHE_TTL_MS,
  cachedEditionVerses,
  clearEditionVerseCache,
  editionVerseCacheSize,
  namesRequestedEdition,
  rememberEditionVerses,
} from '@/lib/services/edition-verse-cache'

const ESV_REFS = [
  'James 5:10',
  'Hebrews 2:9',
  'Philippians 3:10',
  'Job 2:13',
  '1 Peter 4:13',
  '2 Corinthians 1:5',
  '2 Peter 2:13',
  '2 Timothy 3:11',
]

function esvResponse(refs: readonly string[], version = 'ESV') {
  return {
    ok: true,
    status: 200,
    json: async () => ({
      passages: refs.map((reference) => ` [9] Text of ${reference}.`),
      canonical: refs.join('; '),
    }),
    // The cache is keyed on references, not on this flag, but keep the shape.
    version,
  }
}

const fetchMock = vi.fn()

beforeEach(() => {
  clearEditionVerseCache()
  fetchMock.mockReset()
  vi.stubEnv('ESV_API_KEY', 'test-key')
  vi.stubGlobal('fetch', fetchMock)
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
  clearEditionVerseCache()
})

describe('the edition verse cache', () => {
  it('answers a repeat of the same references with no provider read', async () => {
    fetchMock.mockImplementation(async (url: string) => {
      const q = new URL(url).searchParams.get('q') ?? ''
      return esvResponse(q.split(';'))
    })

    const first = await new BibleDataService().getVerses(ESV_REFS, 'ESV')
    expect(first.filter(Boolean)).toHaveLength(8)
    expect(fetchMock).toHaveBeenCalledTimes(1)

    // A new service per packet is what the topic path does; the cache is
    // process-wide, so the second packet costs no read.
    const second = await new BibleDataService().getVerses(ESV_REFS, 'ESV')
    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(second).toEqual(first)
  })

  it('reads only the references that are not cached, in the same order', async () => {
    fetchMock.mockImplementation(async (url: string) => {
      const q = new URL(url).searchParams.get('q') ?? ''
      return esvResponse(q.split(';'))
    })
    const service = new BibleDataService()
    await service.getVerses(ESV_REFS.slice(0, 3), 'ESV')
    fetchMock.mockClear()

    const answer = await service.getVerses(ESV_REFS, 'ESV')
    expect(fetchMock).toHaveBeenCalledTimes(1)
    const requested = new URL(fetchMock.mock.calls[0][0]).searchParams.get('q') ?? ''
    expect(requested.split(';')).toEqual(ESV_REFS.slice(3))
    expect(answer.map((verse) => verse?.reference)).toEqual(ESV_REFS)
  })

  it('expires an ESV entry after an hour and reads it again', async () => {
    fetchMock.mockImplementation(async (url: string) => {
      const q = new URL(url).searchParams.get('q') ?? ''
      return esvResponse(q.split(';'))
    })
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-12-03T00:00:00Z'))
    const service = new BibleDataService()
    await service.getVerses(ESV_REFS, 'ESV')
    expect(fetchMock).toHaveBeenCalledTimes(1)

    vi.setSystemTime(new Date(Date.now() + EDITION_CACHE_TTL_MS - 1))
    await service.getVerses(ESV_REFS, 'ESV')
    expect(fetchMock).toHaveBeenCalledTimes(1)

    vi.setSystemTime(new Date(Date.now() + 2))
    await service.getVerses(ESV_REFS, 'ESV')
    expect(fetchMock).toHaveBeenCalledTimes(2)
  })

  it('never caches text another edition answered for the requested version', () => {
    rememberEditionVerses('ESV', [
      { reference: 'James 5:10', text: 'WEB wording', version: 'WEB' },
      { reference: 'Hebrews 2:9', text: 'AIV wording', version: 'AIV' },
      { reference: 'Philippians 3:10', text: 'real ESV wording', version: 'ESV' },
      { reference: 'Job 2:13', text: 'marked stand-in', version: 'KJV*' },
    ])
    const cached = cachedEditionVerses('ESV', [
      'James 5:10',
      'Hebrews 2:9',
      'Philippians 3:10',
      'Job 2:13',
    ])
    expect(cached.map((verse) => verse?.version ?? null)).toEqual([null, null, 'ESV', null])
    expect(editionVerseCacheSize()).toBe(1)
  })

  it('reads edition codes through a documented stand-in marker, never a swap', () => {
    expect(namesRequestedEdition('KJV*', 'KJV')).toBe(true)
    expect(namesRequestedEdition('ESV', 'ESV')).toBe(true)
    expect(namesRequestedEdition('WEB', 'ESV')).toBe(false)
    expect(namesRequestedEdition('AIV', 'ESV')).toBe(false)
  })

  it('holds at most half a short book of ESV text', () => {
    const verses = Array.from({ length: 10 }, (_, index) => ({
      reference: `2 John 1:${index + 1}`,
      text: `verse ${index + 1}`,
      version: 'ESV',
    }))
    rememberEditionVerses('ESV', verses)
    expect(editionVerseCacheSize()).toBe(EDITION_CACHE_PER_BOOK_CAP)
  })
})
