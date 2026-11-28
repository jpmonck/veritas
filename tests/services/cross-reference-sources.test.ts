/**
 * The live sources behind one comprehensive cross-reference lookup.
 *
 * `api.openbible.info` is a dead host (`NXDOMAIN`, measured 2026-11-28), so
 * the HTTP source and its `Promise.all` member were removed. The published
 * dataset now lives in `cross_references` (see
 * `scripts/import-openbible-crossrefs.ts`) and is read before this method
 * runs. These tests pin the remaining per-source list — AI, word-based,
 * parallel — and that the curated block is the last resort rather than a
 * fourth source that always fires.
 *
 * The three live generators are stubbed, so nothing leaves the process.
 */
import { afterEach, describe, expect, it, vi } from 'vitest'
import { BibleDataService } from '@/lib/services/bible-data-service'
import { CrossReferenceSchema } from '@/lib/schemas/theological'

type AnyService = BibleDataService

function patch(service: BibleDataService, name: string, value: unknown): void {
  ;(service as unknown as Record<string, unknown>)[name] = value
}

/** Borrow the prototype: the constructor starts a cache-cleanup interval. */
function offlineService(): AnyService {
  const service = Object.create(BibleDataService.prototype) as AnyService
  patch(service, 'findAICrossReferences', async () => ({ refs: [], loss: null }))
  patch(service, 'findWordBasedCrossReferences', async () => [])
  patch(service, 'findParallelPassages', async () => [])
  return service
}

function ref(reference: string): {
  reference: string
  text: string
  connectionType: 'thematic'
  strength: 'moderate'
} {
  return { reference, text: '', connectionType: 'thematic', strength: 'moderate' }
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

describe('the dead Open Bible host is never called', () => {
  it('issues no network request and falls through to the curated block', async () => {
    const fetchMock = vi.fn(() => {
      throw new Error('network is not expected')
    })
    vi.stubGlobal('fetch', fetchMock)

    const refs = await offlineService().findComprehensiveCrossReferences('John 1:1')

    expect(fetchMock).not.toHaveBeenCalled()
    expect(refs.map((row) => row.reference)).toEqual(['Genesis 1:1', 'Hebrews 1:1-3'])
  })
})

describe('the curated block is a fallback, not another source', () => {
  it('fires when every remaining live source returns nothing', async () => {
    const refs = await offlineService().findComprehensiveCrossReferences('John 1:1')
    expect(refs.map((row) => row.reference)).toEqual(['Genesis 1:1', 'Hebrews 1:1-3'])
  })

  it('does not fire when the AI source returns rows', async () => {
    const service = offlineService()
    patch(service, 'findAICrossReferences', async () => ({
      refs: [ref('John 1:18'), ref('1 John 5:20')],
      loss: null,
    }))

    const refs = await service.findComprehensiveCrossReferences('John 1:1')

    expect(refs.map((row) => row.reference)).toEqual(['John 1:18', '1 John 5:20'])
    expect(refs.map((row) => row.reference)).not.toContain('Genesis 1:1')
  })

  it('does not fire when a word-based connection returns a row', async () => {
    const service = offlineService()
    patch(service, 'findWordBasedCrossReferences', async () => [ref('John 1:2')])

    const refs = await service.findComprehensiveCrossReferences('John 1:1')

    expect(refs.map((row) => row.reference)).toEqual(['John 1:2'])
  })

  it('contributes nothing to a verse with no curated block when all sources are empty', async () => {
    const refs = await offlineService().findComprehensiveCrossReferences('Obadiah 1:1')
    expect(refs).toEqual([])
  })
})

describe('the curated block matches the verse it names', () => {
  it('serves John 1:14 its own rows, not John 1:1', async () => {
    const refs = await offlineService().findComprehensiveCrossReferences('John 1:14')

    expect(refs.map((row) => row.reference)).toEqual([
      'Genesis 1:1',
      'Colossians 1:15',
      'Philippians 2:5-11',
    ])
  })

  it('does not let `john 1:1` swallow `1 john 1:1` or `john 1:19`', async () => {
    await expect(
      offlineService().findComprehensiveCrossReferences('1 John 1:1'),
    ).resolves.toEqual([])
    await expect(
      offlineService().findComprehensiveCrossReferences('John 1:19'),
    ).resolves.toEqual([])
  })

  it('still matches a verse that extends the curated one with a range', async () => {
    const refs = await offlineService().findComprehensiveCrossReferences('Proverbs 3:6')

    expect(refs.map((row) => row.reference)).toEqual([
      'Psalm 37:5',
      'Isaiah 26:4',
      'Proverbs 16:3',
    ])
  })
})

describe('the verses around the source are not cross-references', () => {
  it('does not synthesise nearby verses for a verse with no curated block', async () => {
    await expect(
      offlineService().findComprehensiveCrossReferences('Micah 6:8'),
    ).resolves.toEqual([])
  })

  it('keeps a same-chapter target a real source actually named', async () => {
    const service = offlineService()
    patch(service, 'findWordBasedCrossReferences', async () => [
      ref('John 1:2'),
      ref('Genesis 1:1'),
    ])

    const refs = await service.findComprehensiveCrossReferences('John 1:1')

    expect(refs.map((row) => row.reference)).toEqual(['John 1:2', 'Genesis 1:1'])
  })
})

describe('every curated row is schema-valid static data', () => {
  it.each(CURATED_VERSES)('%s yields rows the caller can parse', async (verse) => {
    const refs = await offlineService().findComprehensiveCrossReferences(verse)

    expect(refs.length).toBeGreaterThan(0)
    for (const row of refs) {
      expect(() => CrossReferenceSchema.parse(row)).not.toThrow()
    }
  })
})
