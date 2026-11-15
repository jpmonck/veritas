/**
 * The edition table is the only list of translations this app serves. These
 * tests pin the two things that went wrong when three lists disagreed:
 *
 * 1. A substitution (NASB/CSB -> WEB) must carry the disclosure and the WEB
 *    attribution, not the unserved edition's own licence.
 * 2. A code the deployment cannot serve (NRSVue) must not be selectable and
 *    must not reach the study-chat schema.
 *
 * They also pin the source-line decision: the original-language read does not
 * change with the English edition, except that KJV may read Textus Receptus.
 */
import { describe, expect, it } from 'vitest'
import {
  BIBLE_EDITIONS,
  LICENSED_VERSIONS,
  STUDY_VERSIONS,
  editionForCode,
  editionGroups,
  editionTextLanguage,
  isPerVerseEdition,
  sourceLineVersionFor,
  unavailableEditions,
  type BibleEdition,
} from '@/lib/bible/versions'

const editions = BIBLE_EDITIONS as readonly BibleEdition[]

describe('the reconciled edition list', () => {
  it('has one entry per code', () => {
    const codes = editions.map((edition) => edition.code)
    expect(new Set(codes).size).toBe(codes.length)
    expect(codes).toEqual(
      expect.arrayContaining(['ESV', 'WEB', 'KJV', 'NIV', 'NLT', 'NASB', 'CSB', 'VUL', 'AIV']),
    )
  })

  it('derives the study codes from the table and omits unservable editions', () => {
    expect(STUDY_VERSIONS).toEqual(
      editions.filter((edition) => !edition.unavailable).map((edition) => edition.code),
    )
    expect(STUDY_VERSIONS).not.toContain('NRSVue')
    // NRSVue is documented rather than silently dropped.
    expect(unavailableEditions().map((edition) => edition.code)).toEqual(['NRSVue'])
  })

  it('never claims a substitution is the requested edition', () => {
    for (const edition of editions) {
      if (edition.served || edition.unavailable) continue
      expect(edition.servedFrom, edition.code).toBeTruthy()
      expect(edition.disclosure, edition.code).toBeTruthy()
      // The stand-in's attribution is what may be printed, because the
      // stand-in is what is actually on screen.
      const substitute = editionForCode(edition.servedFrom)
      expect(substitute?.served, edition.code).toBe(true)
      expect(edition.attribution).toBe(substitute?.attribution)
    }
  })

  it('marks AIV as machine-generated, not as a published edition', () => {
    const aiv = editionForCode('AIV')
    expect(aiv?.aiGenerated).toBe(true)
    expect(aiv?.attribution).toMatch(/not a published edition/i)
  })

  it('is case-insensitive and rejects unknown codes', () => {
    expect(editionForCode('nrsvue')?.code).toBe('NRSVue')
    expect(editionForCode(' vul ')?.code).toBe('VUL')
    expect(editionForCode('VULGATE')?.code).toBe('VUL')
    expect(editionForCode('CLEMENTINE')?.code).toBe('VUL')
    expect(editionForCode('AISRC')?.code).toBe('AIV')
    expect(editionForCode('KJ')).toBeNull()
    expect(editionForCode(null)).toBeNull()
  })

  it('has the attribution each served text requires', () => {
    expect(editionForCode('ESV')?.attribution).toMatch(/Crossway/)
    expect(editionForCode('WEB')?.attribution).toMatch(/public domain/i)
    expect(editionForCode('NASB')?.attribution).toBe(editionForCode('WEB')?.attribution)
    for (const edition of editions) {
      expect(edition.attribution.length, edition.code).toBeGreaterThan(10)
    }
  })

  it('knows which codes still fan out one upstream call per verse', () => {
    // WEB/KJV/NASB/CSB used to fan out; their chapter reads are one helloao
    // document now. AIV still costs one model call per verse on a cache miss.
    expect(isPerVerseEdition('AIV')).toBe(true)
    expect(isPerVerseEdition('WEB')).toBe(false)
    expect(isPerVerseEdition('KJV')).toBe(false)
    expect(isPerVerseEdition('NASB')).toBe(false)
    expect(isPerVerseEdition('CSB')).toBe(false)
    expect(isPerVerseEdition('ESV')).toBe(false)
    expect(isPerVerseEdition('VUL')).toBe(false)
    expect(isPerVerseEdition('NIV')).toBe(false)
  })

  it('offers every servable edition in exactly one picker group', () => {
    const grouped = editionGroups().flatMap((group) => group.editions.map((e) => e.code))
    const servable = editions.filter((edition) => !edition.unavailable).map((e) => e.code)
    expect(grouped.sort()).toEqual(servable.sort())
  })
})

describe('non-English editions', () => {
  it('serves a real edition for every user language', () => {
    const nonEnglish = editions.filter((edition) => edition.language !== 'en')
    // Latin was the only non-English edition before the translate feature. The
    // Chinese Union Version (both scripts), Segond 1910 and Reina Valera 1909
    // are now real, served public-domain editions — this list is the guard
    // against one of them being dropped or quietly replaced.
    expect(nonEnglish.map((edition) => edition.code)).toEqual([
      'VUL',
      'CUVT',
      'CUVS',
      'LSG',
      'RV1909',
    ])
    for (const edition of nonEnglish) {
      expect(edition.served, edition.code).toBe(true)
      expect(edition.attribution.length, edition.code).toBeGreaterThan(0)
    }
    expect(editionForCode('VUL')?.languageLabel).toBe('Latin')
    expect(editionForCode('CUVT')?.languageLabel).toBe('繁體中文')
    expect(editionForCode('CUVS')?.languageLabel).toBe('简体中文')
  })

  it('tags the Latin verse line with lang="la" and leaves English as "en"', () => {
    expect(editionTextLanguage('VUL')).toBe('la')
    expect(editionTextLanguage('CSB')).toBe('en')
    expect(editionTextLanguage('not-a-code')).toBe('en')
  })

  it('tags each Chinese edition with its own script, never bare zh', () => {
    expect(editionTextLanguage('CUVT')).toBe('zh-Hant')
    expect(editionTextLanguage('CUVS')).toBe('zh-Hans')
  })
})

describe('source-language line independence', () => {
  it('reads the same critical text for every English edition and the Latin one', () => {
    for (const code of ['ESV', 'WEB', 'NASB', 'CSB', 'NIV', 'NLT', 'VUL', 'AIV']) {
      expect(sourceLineVersionFor(code), code).toBe('ESV')
    }
  })

  it('keeps KJV on the Textus Receptus path it alone opts into', () => {
    expect(sourceLineVersionFor('KJV')).toBe('KJV')
  })

  it('never returns a code the chapter-unit route would reject', () => {
    for (const edition of editions) {
      expect(STUDY_VERSIONS).toContain(sourceLineVersionFor(edition.code))
    }
  })
})

describe('licensed editions', () => {
  it('keeps the licence list and the served table consistent', () => {
    for (const code of LICENSED_VERSIONS) {
      // NRSVue is licensed in principle but not available on this key; the
      // table must say so rather than pretend it is served.
      const edition = editionForCode(code)
      expect(edition, code).not.toBeNull()
      if (code !== 'NRSVue') expect(edition?.served).toBe(true)
    }
  })
})
