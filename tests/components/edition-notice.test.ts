/**
 * The reader must never show one edition's text under another edition's label
 * without saying so. `lib/services/bible-data-service.ts` marks the WEB
 * stand-in as `NASB*`, `KJV*` or `CSB*`; these tests pin the translation of
 * that marker into reader-facing words, and pin the "same edition => null"
 * case that lets callers clear a stale notice.
 */
import { describe, expect, it } from 'vitest'
import {
  WEB_EDITION_NAME,
  servedEditionName,
  servedEditionNotice,
} from '@/components/edition-notice'

describe('servedEditionName', () => {
  it('spells out the asterisk marker as WEB instead of echoing it', () => {
    expect(servedEditionName('CSB*')).toBe(WEB_EDITION_NAME)
    expect(servedEditionName('NASB*')).toBe(WEB_EDITION_NAME)
    expect(servedEditionName('KJV*')).toBe(WEB_EDITION_NAME)
  })

  it('leaves genuine editions alone', () => {
    expect(servedEditionName('ESV')).toBe('ESV')
    expect(servedEditionName('nrsvue')).toBe('NRSVUE')
    expect(servedEditionName('VUL')).toBe('VUL')
  })

  it('describes a per-verse mixed chapter as a mixture', () => {
    expect(servedEditionName('ESV+WEB')).toBe('a mixture of editions (ESV, WEB)')
    expect(servedEditionName('ESV+ESV')).toBe('ESV')
  })

  it('returns an empty string when the API omitted the served edition', () => {
    expect(servedEditionName(undefined)).toBe('')
    expect(servedEditionName(null)).toBe('')
    expect(servedEditionName('')).toBe('')
  })
})

describe('servedEditionNotice', () => {
  it('is silent when the requested edition was actually served', () => {
    expect(servedEditionNotice('ESV', 'ESV')).toBeNull()
    expect(servedEditionNotice('NRSVue', 'nrsvue')).toBeNull()
  })

  it('discloses a CSB read that was served from WEB', () => {
    const notice = servedEditionNotice('CSB*', 'CSB')
    expect(notice).toContain('CSB provider did not serve this chapter')
    expect(notice).toContain('World English Bible')
    expect(notice).toContain('genuine Scripture, but not CSB')
    // The raw marker is a wire detail, not reader-facing copy.
    expect(notice).not.toContain('CSB*')
  })

  it('discloses a NASB read that was served from WEB', () => {
    const notice = servedEditionNotice('NASB*', 'NASB')
    expect(notice).toContain('World English Bible')
    expect(notice).toContain('not NASB')
  })

  it('discloses an ESV chapter that fell back to WEB', () => {
    const notice = servedEditionNotice('WEB', 'ESV')
    expect(notice).toContain('The ESV provider did not serve this chapter')
    expect(notice).toContain('from WEB')
  })

  it('uses verse wording for the single-verse path', () => {
    const notice = servedEditionNotice('CSB*', 'CSB', 'verse')
    expect(notice).toContain('did not serve this verse')
    expect(notice).toContain('The verse shown is from')
    expect(notice).toContain('it is genuine Scripture, but not CSB')
  })

  it('calls out a mixed chapter rather than naming one edition', () => {
    const notice = servedEditionNotice('ESV+WEB', 'ESV')
    expect(notice).toContain('a mixture of editions (ESV, WEB)')
  })

  it('returns null when there is nothing to compare', () => {
    expect(servedEditionNotice(undefined, 'ESV')).toBeNull()
    expect(servedEditionNotice('ESV*', undefined)).toBeNull()
    expect(servedEditionNotice('ESV', '')).toBeNull()
  })
})
