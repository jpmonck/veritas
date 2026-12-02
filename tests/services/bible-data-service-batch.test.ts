import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { BibleDataService } from '@/lib/services/bible-data-service'
import { clearEditionVerseCache } from '@/lib/services/edition-verse-cache'

/**
 * The topic path reads its eight chosen references in one ESV request. These
 * tests pin the pairing rules: the response must carry one passage per
 * reference in order, and a clamped canonical must fail only its own slot.
 */
const originalKey = process.env.ESV_API_KEY

function service(): BibleDataService {
  // `getVerses` only talks to the provider; borrowing the prototype keeps the
  // constructor's cache-cleanup interval out of the test process.
  return Object.create(BibleDataService.prototype) as BibleDataService
}

function respond(body: unknown, ok = true, status = 200) {
  const fetchMock = vi.fn<
    (input: string | URL | Request) => Promise<{ ok: boolean; status: number; json: () => Promise<unknown> }>
  >(async () => ({
    ok,
    status,
    json: async () => body,
  }))
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

beforeEach(() => {
  process.env.ESV_API_KEY = 'test-key'
  // The verse cache is process-wide: a case must not read the previous case's
  // answer instead of the provider response it stubs.
  clearEditionVerseCache()
})

afterEach(() => {
  vi.unstubAllGlobals()
  if (originalKey === undefined) delete process.env.ESV_API_KEY
  else process.env.ESV_API_KEY = originalKey
})

describe('getVerses (ESV batch)', () => {
  it('reads every reference in one request and keeps the requested order', async () => {
    const fetchMock = respond({
      canonical: 'Matthew 6:9; Philippians 4:6; John 1:1',
      passages: ['  [9] Pray then like this.  ', '  [6] Do not be anxious.  ', '  [1] In the beginning.  '],
    })
    const references = ['Matthew 6:9', 'Philippians 4:6', 'John 1:1']

    const verses = await service().getVerses(references, 'ESV')

    expect(fetchMock).toHaveBeenCalledTimes(1)
    const url = String(fetchMock.mock.calls[0]?.[0])
    expect(url).toContain('Matthew%206%3A9;Philippians%204%3A6;John%201%3A1')
    expect(verses).toEqual([
      { reference: 'Matthew 6:9', text: '[9] Pray then like this.', version: 'ESV' },
      { reference: 'Philippians 4:6', text: '[6] Do not be anxious.', version: 'ESV' },
      { reference: 'John 1:1', text: '[1] In the beginning.', version: 'ESV' },
    ])
  })

  it('drops the slot the API clamped to a different verse, not its neighbours', async () => {
    respond({
      canonical: 'John 19:42; Matthew 6:9',
      passages: ['  [42] They laid Jesus there.  ', '  [9] Pray then like this.  '],
    })

    const verses = await service().getVerses(['John 19:999', 'Matthew 6:9'], 'ESV')

    expect(verses[0]).toBeNull()
    expect(verses[1]).toMatchObject({ reference: 'Matthew 6:9', version: 'ESV' })
  })

  it('refuses every slot when the passage count does not match the references', async () => {
    respond({
      canonical: 'Matthew 6:9',
      passages: ['  [9] Pray then like this.  '],
    })

    const verses = await service().getVerses(['Matthew 6:9', 'Philippians 4:6'], 'ESV')

    expect(verses).toEqual([null, null])
  })

  it('returns null for every slot when the provider answers with an error', async () => {
    respond({}, false, 429)

    const verses = await service().getVerses(['Matthew 6:9', 'Philippians 4:6'], 'ESV')

    expect(verses).toEqual([null, null])
  })
})
