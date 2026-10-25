import { describe, expect, it } from 'vitest'

import {
  availableTextBases,
  blockedTextBaseNotice,
  selectTextBase,
  textBaseNotice,
  textBaseRequestForTranslation,
} from '@/lib/bible/text-base'

describe('availableTextBases', () => {
  it('orders the bases na before tr', () => {
    expect(availableTextBases(['tr', 'na'])).toEqual(['na', 'tr'])
  })

  it('reads a NULL as the pre-migration default na', () => {
    expect(availableTextBases([null])).toEqual(['na'])
  })

  it('drops values it does not know rather than guessing', () => {
    expect(availableTextBases(['byz', 'tr', undefined])).toEqual(['na', 'tr'])
  })
})

describe('selectTextBase', () => {
  it('never serves TR to a strict critical-text request', () => {
    expect(selectTextBase(['tr'], 'na')).toBeNull()
    expect(selectTextBase(['tr'], 'na')).not.toBe('tr')
  })

  it('prefers the critical text when both are present', () => {
    expect(selectTextBase(['na', 'tr'], 'na')).toBe('na')
    expect(selectTextBase(['na', 'tr'], 'na-or-tr')).toBe('na')
  })

  it('falls back to TR only where the critical text omits the verse', () => {
    expect(selectTextBase(['tr'], 'na-or-tr')).toBe('tr')
  })

  it('serves nothing when the verse has no rows', () => {
    expect(selectTextBase([], 'na')).toBeNull()
    expect(selectTextBase([], 'na-or-tr')).toBeNull()
  })
})

describe('translation opt-in', () => {
  it('lets only the KJV ask for a TR fallback', () => {
    expect(textBaseRequestForTranslation('KJV')).toBe('na-or-tr')
    expect(textBaseRequestForTranslation('kjv')).toBe('na-or-tr')
    expect(textBaseRequestForTranslation('ESV')).toBe('na')
    expect(textBaseRequestForTranslation('NASB')).toBe('na')
    expect(textBaseRequestForTranslation(undefined)).toBe('na')
  })
})

describe('reader-facing provenance', () => {
  it('names the TR and the reason for the verse', () => {
    expect(textBaseNotice('tr')).toMatch(/Textus Receptus \(Scrivener 1894\)/)
    expect(textBaseNotice('tr')).toMatch(/not in the critical text/)
    expect(textBaseNotice('na')).toBeNull()
  })

  it('explains a refused critical-text read instead of serving nothing silently', () => {
    expect(blockedTextBaseNotice('Matthew 17:21', ['tr'], 'na')).toMatch(
      /Matthew 17:21 is not in the critical text/,
    )
    expect(blockedTextBaseNotice('Matthew 17:21', ['na', 'tr'], 'na')).toBeNull()
    expect(blockedTextBaseNotice('Matthew 17:21', ['tr'], 'na-or-tr')).toBeNull()
  })
})
