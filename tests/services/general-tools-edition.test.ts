/**
 * The general-mode display edition.
 *
 * `search_scripture` ranks over `cached_translations`, which holds the AIV
 * renderings. At `AIV` that is also the display; at any other edition the
 * selected verses are re-read in the reader's edition and labelled with the
 * version that actually served them. A verse the edition cannot supply keeps
 * its AIV text and is named as an AIV fallback, never relabelled.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest'

const getVerses = vi.hoisted(() => vi.fn())

vi.mock('@/lib/services/bible-data-service', () => ({
  BibleDataService: class {
    getVerses = getVerses
  },
}))

import { searchOutcome, type StoredVerseHit } from '@/lib/services/general-tools'

const HITS: StoredVerseHit[] = [
  { reference: 'Genesis 23:2', text: 'And Sarah died at Kiriath-arba (that is, Hebron).' },
  { reference: 'Romans 12:15', text: 'Rejoice with those who rejoice, weep with those who weep.' },
]

describe('general-mode search display', () => {
  beforeEach(() => {
    getVerses.mockReset()
  })

  it('keeps the AIV path unchanged and issues no second read', async () => {
    const outcome = await searchOutcome(HITS, 'grief', 8, 'AIV')
    expect(getVerses).not.toHaveBeenCalled()
    const payload = outcome.payload as { results: Array<{ text: string; version: string }> }
    expect(payload.results.map((row) => row.version)).toEqual(['AIV', 'AIV'])
    expect(payload.results[0]?.text).toBe(HITS[0]?.text)
    expect(outcome.evidence.map((item) => item.source)).toEqual(['AIV', 'AIV'])
    expect(payload).not.toHaveProperty('requestedVersion')
    expect(payload).not.toHaveProperty('aivFallbackVerses')
  })

  it('re-reads in the requested edition and labels each verse with it', async () => {
    getVerses.mockResolvedValue([
      { text: '[2] And Sarah died at Kiriath-arba (that is, Hebron).', version: 'ESV' },
      { text: '[15] Rejoice with those who rejoice, weep with those who weep.', version: 'ESV' },
    ])
    const outcome = await searchOutcome(HITS, 'grief', 8, 'ESV')
    expect(getVerses).toHaveBeenCalledWith(['Genesis 23:2', 'Romans 12:15'], 'ESV')
    const payload = outcome.payload as {
      results: Array<{ text: string; version: string }>
      requestedVersion?: string
      aivFallbackVerses?: string[]
      mixedVersion?: boolean
    }
    expect(payload.requestedVersion).toBe('ESV')
    expect(payload.results.map((row) => row.version)).toEqual(['ESV', 'ESV'])
    expect(payload.results[0]?.text).toBe('And Sarah died at Kiriath-arba (that is, Hebron).')
    expect(payload).not.toHaveProperty('aivFallbackVerses')
    expect(payload).not.toHaveProperty('mixedVersion')
    // The verifier's haystack is the displayed text, in the displayed edition.
    expect(outcome.evidence.map((item) => item.source)).toEqual(['ESV', 'ESV'])
    expect(outcome.evidence[0]?.text).toBe('And Sarah died at Kiriath-arba (that is, Hebron).')
  })

  it('keeps AIV text and names it when the edition cannot supply a verse', async () => {
    getVerses.mockResolvedValue([
      { text: 'And Sarah died at Kiriath-arba (that is, Hebron).', version: 'ESV' },
      null,
    ])
    const outcome = await searchOutcome(HITS, 'grief', 8, 'ESV')
    const payload = outcome.payload as {
      results: Array<{ reference: string; text: string; version: string }>
      aivFallbackVerses?: string[]
      mixedVersion?: boolean
    }
    expect(payload.results[1]).toEqual({
      reference: 'Romans 12:15',
      text: HITS[1]?.text,
      version: 'AIV',
    })
    expect(payload.aivFallbackVerses).toEqual(['Romans 12:15'])
    expect(payload.mixedVersion).toBe(true)
    expect(outcome.evidence[1]?.source).toBe('AIV')
    expect(outcome.evidence[1]?.text).toBe(HITS[1]?.text)
  })

  it('refuses a silent edition swap instead of relabelling it', async () => {
    getVerses.mockResolvedValue([
      { text: 'And Sarah died at Kiriath-arba.', version: 'WEB' },
      { text: 'Rejoice with those who rejoice.', version: 'WEB' },
    ])
    const outcome = await searchOutcome(HITS, 'grief', 8, 'ESV')
    const payload = outcome.payload as { results: Array<{ version: string }> }
    expect(payload.results.map((row) => row.version)).toEqual(['AIV', 'AIV'])
    expect(outcome.evidence.map((item) => item.source)).toEqual(['AIV', 'AIV'])
  })
})
