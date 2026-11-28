/**
 * The Open Bible request budget for one comprehensive lookup.
 *
 * `findComprehensiveCrossReferences` used to run six sources, two of which
 * fetched `https://api.openbible.info/crossref` for the same reference: one
 * kept every row, the other cut the same reply to 20 and carried the curated
 * fallback. The duplicate is gone, so these tests count fetches — the network
 * call is the thing under test, not an implementation detail.
 *
 * The other four sources are stubbed so the only live call is the Open Bible
 * one; `fetch` itself is stubbed, so nothing leaves the process.
 */
import { afterEach, describe, expect, it, vi } from 'vitest'
import { BibleDataService } from '@/lib/services/bible-data-service'
import { CrossReferenceSchema } from '@/lib/schemas/theological'

type AnyService = BibleDataService

function patch(service: BibleDataService, name: string, value: unknown): void {
  ;(service as unknown as Record<string, unknown>)[name] = value
}

/**
 * Borrow the prototype: the constructor starts a cache-cleanup interval, and
 * every source except Open Bible is replaced with an empty, offline one.
 */
function offlineService(): AnyService {
  const service = Object.create(BibleDataService.prototype) as AnyService
  patch(service, 'findAICrossReferences', async () => ({ refs: [], loss: null }))
  patch(service, 'findWordBasedCrossReferences', async () => [])
  patch(service, 'findParallelPassages', async () => [])
  return service
}

function jsonResponse(payload: unknown): Response {
  return { ok: true, json: async () => payload } as unknown as Response
}

function openBibleRows(...references: string[]) {
  return references.map((reference) => ({
    reference,
    type: 'thematic',
    strength: 'strong',
  }))
}

function stubFetch(handler: () => Promise<Response>) {
  const fetchMock = vi.fn((input: unknown, init?: unknown) => {
    void input
    void init
    return handler()
  })
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

afterEach(() => {
  vi.unstubAllGlobals()
})

const CURATED_VERSES = [
  'John 1:1',
  'John 1:14',
  'Romans 8:28',
  'John 3:16',
  'Ephesians 2:8',
  'Genesis 1:1',
  'Matthew 28:19',
  '1 Corinthians 13:4',
  'Philippians 4:13',
  'Jeremiah 29:11',
  'Proverbs 3:5',
  'Isaiah 53:5',
  'Psalm 23:1',
  'Romans 3:23',
  'Hebrews 11:1',
  '2 Timothy 3:16',
  'Revelation 21:4',
  '1 John 1:9',
  'Galatians 2:20',
  '1 Peter 5:7',
  'Joshua 1:9',
]

describe('one Open Bible request per comprehensive lookup', () => {
  it('issues exactly one api.openbible.info request and keeps every row', async () => {
    const references = Array.from({ length: 30 }, (_, index) => `John 3:${index + 1}`)
    const fetchMock = stubFetch(async () => jsonResponse(openBibleRows(...references)))

    const refs = await offlineService().findComprehensiveCrossReferences('John 1:1')

    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(String(fetchMock.mock.calls[0]?.[0])).toBe(
      'https://api.openbible.info/crossref?ref=John1%3A1',
    )
    // The removed source cut the reply to `slice(0, 20)`; this one does not.
    expect(refs).toHaveLength(30)
  })

  it('still makes only one request when the API fails', async () => {
    const fetchMock = stubFetch(async () => {
      throw new Error('offline')
    })

    const refs = await offlineService().findComprehensiveCrossReferences('John 1:1')

    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(refs.map((ref) => ref.reference)).toEqual(['Genesis 1:1', 'Hebrews 1:1-3'])
  })
})

describe('the curated block is a fallback, not another source', () => {
  it('fires with the curated rows when the API returns nothing', async () => {
    stubFetch(async () => jsonResponse([]))

    const refs = await offlineService().findComprehensiveCrossReferences('John 1:1')

    expect(refs.map((ref) => ref.reference)).toEqual(['Genesis 1:1', 'Hebrews 1:1-3'])
  })

  it('fires when a malformed reply is not an array', async () => {
    stubFetch(async () => jsonResponse({ error: 'quota' }))

    const refs = await offlineService().findComprehensiveCrossReferences('John 1:1')

    expect(refs.map((ref) => ref.reference)).toEqual(['Genesis 1:1', 'Hebrews 1:1-3'])
  })

  it('does not fire when the API returns rows', async () => {
    stubFetch(async () => jsonResponse(openBibleRows('John 1:18', '1 John 5:20')))

    const refs = await offlineService().findComprehensiveCrossReferences('John 1:1')

    expect(refs.map((ref) => ref.reference)).toEqual(['John 1:18', '1 John 5:20'])
    expect(refs.map((ref) => ref.reference)).not.toContain('Genesis 1:1')
  })

  it('contributes nothing to a verse with no curated block when the API is empty', async () => {
    stubFetch(async () => jsonResponse([]))

    const refs = await offlineService().findComprehensiveCrossReferences('Obadiah 1:1')

    expect(refs).toEqual([])
  })
})

describe('the curated block matches the verse it names', () => {
  it('serves John 1:14 its own rows, not John 1:1', async () => {
    stubFetch(async () => jsonResponse([]))

    const refs = await offlineService().findComprehensiveCrossReferences('John 1:14')

    expect(refs.map((ref) => ref.reference)).toEqual([
      'Genesis 1:1',
      'Colossians 1:15',
      'Philippians 2:5-11',
    ])
  })

  it('does not let `john 1:1` swallow `1 john 1:1` or `john 1:19`', async () => {
    stubFetch(async () => jsonResponse([]))

    await expect(
      offlineService().findComprehensiveCrossReferences('1 John 1:1'),
    ).resolves.toEqual([])
    await expect(
      offlineService().findComprehensiveCrossReferences('John 1:19'),
    ).resolves.toEqual([])
  })

  it('still matches a verse that extends the curated one with a range', async () => {
    stubFetch(async () => jsonResponse([]))

    const refs = await offlineService().findComprehensiveCrossReferences('Proverbs 3:6')

    expect(refs.map((ref) => ref.reference)).toEqual([
      'Psalm 37:5',
      'Isaiah 26:4',
      'Proverbs 16:3',
    ])
  })
})

describe('the verses around the source are not cross-references', () => {
  it('contributes nothing for a verse with no real source, not even nearby verses', async () => {
    stubFetch(async () => jsonResponse([]))

    // Micah 6:8 has no curated block, so an empty Open Bible reply leaves no
    // genuine source. The old contextual source would still have returned the
    // verses at ±5 and every fifth verse of Micah 6.
    await expect(
      offlineService().findComprehensiveCrossReferences('Micah 6:8'),
    ).resolves.toEqual([])
  })

  it('still keeps a same-chapter target that a real source actually named', async () => {
    stubFetch(async () => jsonResponse(openBibleRows('John 1:2', 'Genesis 1:1')))

    const refs = await offlineService().findComprehensiveCrossReferences('John 1:1')

    // Only the generated offset ladder is gone. A published cross-reference
    // set may name a same-chapter verse, and that row is kept.
    expect(refs.map((ref) => ref.reference)).toEqual(['John 1:2', 'Genesis 1:1'])
  })

  it('does not synthesise the John 1:14 offset ladder when only the curated block answers', async () => {
    stubFetch(async () => jsonResponse([]))

    const refs = await offlineService().findComprehensiveCrossReferences('John 1:14')

    expect(refs.map((ref) => ref.reference)).toEqual([
      'Genesis 1:1',
      'Colossians 1:15',
      'Philippians 2:5-11',
    ])
  })
})

describe('every curated row is schema-valid static data', () => {
  it.each(CURATED_VERSES)('%s yields rows the caller can parse', async (verse) => {
    stubFetch(async () => jsonResponse([]))

    const refs = await offlineService().findComprehensiveCrossReferences(verse)

    expect(refs.length).toBeGreaterThan(0)
    for (const ref of refs) {
      // `getCrossReferences` parses each row before it merges or saves it, so
      // one invalid connection type would throw away the whole lookup.
      expect(() => CrossReferenceSchema.parse(ref)).not.toThrow()
    }
  })
})
