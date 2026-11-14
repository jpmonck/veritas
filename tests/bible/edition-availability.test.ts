/**
 * The picker may not advertise an edition this deployment cannot serve.
 *
 * These tests pin both states of the environment. NIV and NLT need an
 * API.Bible key; without one the chapter route answers 503 with
 * "NIV needs an API.Bible key", which is a hard failure, not a substitute. The
 * edition table alone cannot tell, so `editionUnavailabilityForEnv` reads the
 * environment and the picker treats the result exactly like NRSVue: named below
 * the control, never offered as a normal option.
 */
import { describe, expect, it } from 'vitest'
import {
  editionKeyNames,
  editionOptionLabel,
  editionSelectionProblem,
  editionUnavailabilityForEnv,
} from '@/lib/bible/edition-availability'
import { BIBLE_EDITIONS, editionForCode, editionGroups, type BibleEdition } from '@/lib/bible/versions'

const editions = BIBLE_EDITIONS as readonly BibleEdition[]

describe('edition availability in both key states', () => {
  it('hard-gates NIV and NLT on either API.Bible variable name', () => {
    for (const code of ['NIV', 'NLT']) {
      const edition = editionForCode(code)!
      expect(editionKeyNames(edition)).toEqual(['API_BIBLE_API_KEY', 'SCRIPTURE_API_KEY'])
    }
  })

  it('reports NIV and NLT unserved when no API.Bible key is present', () => {
    const unserved = editionUnavailabilityForEnv({})
    expect(Object.keys(unserved)).toEqual(expect.arrayContaining(['NIV', 'NLT']))
    expect(unserved.NIV).toMatch(/API_BIBLE_API_KEY/)
    expect(unserved.NIV).toMatch(/SCRIPTURE_API_KEY/)
    expect(unserved.NLT).toMatch(/API_BIBLE_API_KEY/)
  })

  it('accepts either API.Bible variable as configuration', () => {
    for (const env of [
      { API_BIBLE_API_KEY: 'configured' },
      { SCRIPTURE_API_KEY: 'configured' },
    ]) {
      const unserved = editionUnavailabilityForEnv(env)
      expect(unserved.NIV, JSON.stringify(Object.keys(env))).toBeUndefined()
      expect(unserved.NLT, JSON.stringify(Object.keys(env))).toBeUndefined()
    }
  })

  it('treats an empty variable as absent, which is what a blank deployment value is', () => {
    const unserved = editionUnavailabilityForEnv({ API_BIBLE_API_KEY: '  ' })
    expect(unserved.NIV).toBeTruthy()
    expect(unserved.NLT).toBeTruthy()
  })

  it('keeps the static NRSVue reason in the same map', () => {
    const unserved = editionUnavailabilityForEnv({ API_BIBLE_API_KEY: 'configured' })
    expect(unserved.NRSVue).toMatch(/licence/i)
  })

  it('does not hard-gate ESV, whose missing key falls back to WEB with a notice', () => {
    const unserved = editionUnavailabilityForEnv({})
    expect(unserved.ESV).toBeUndefined()
  })
})

describe('the picker never offers a key-less edition as normal', () => {
  const withoutKey = editionUnavailabilityForEnv({})

  it('removes NIV and NLT from every group when the key is absent', () => {
    const grouped = editionGroups(withoutKey).flatMap((group) => group.editions.map((e) => e.code))
    expect(grouped).not.toContain('NIV')
    expect(grouped).not.toContain('NLT')
    // Everything the table can serve without a key is still offered.
    expect(grouped).toEqual(expect.arrayContaining(['ESV', 'WEB', 'KJV', 'NASB', 'CSB']))
  })

  it('offers them again when the key is present, unchanged', () => {
    const grouped = editionGroups(
      editionUnavailabilityForEnv({ API_BIBLE_API_KEY: 'configured' }),
    ).flatMap((group) => group.editions.map((e) => e.code))
    expect(grouped).toContain('NIV')
    expect(grouped).toContain('NLT')
  })

  it('labels a key-less edition as unavailable, not as a published edition', () => {
    const label = editionOptionLabel(editionForCode('NIV')!, withoutKey)
    expect(label).toMatch(/unavailable here/)
    expect(label).toMatch(/no provider key/)
  })

  it('leaves the label untouched when the key is present', () => {
    const label = editionOptionLabel(editionForCode('NIV')!, {})
    expect(label).toBe('NIV — New International Version')
  })

  it('keeps NASB and CSB labelled as reading WEB', () => {
    expect(editionOptionLabel(editionForCode('NASB')!, withoutKey)).toMatch(/reads WEB/)
    expect(editionOptionLabel(editionForCode('CSB')!, withoutKey)).toMatch(/reads WEB/)
  })
})

describe('the reader gets a refusal, never a silent substitution', () => {
  const withoutKey = editionUnavailabilityForEnv({})

  it('explains a key-less selection before any request is made', () => {
    const problem = editionSelectionProblem('NIV', withoutKey)
    expect(problem).toMatch(/NIV/)
    expect(problem).toMatch(/API_BIBLE_API_KEY/)
    expect(problem).toMatch(/Choose another edition/)
  })

  it('returns null for a key-less code once the key is configured', () => {
    const withKey = editionUnavailabilityForEnv({ API_BIBLE_API_KEY: 'configured' })
    expect(editionSelectionProblem('NIV', withKey)).toBeNull()
    expect(editionSelectionProblem('NLT', withKey)).toBeNull()
  })

  it('still refuses an unknown code and a permanently unavailable one', () => {
    expect(editionSelectionProblem('KJ', withKeyForTest())).toMatch(/not a translation/)
    expect(editionSelectionProblem('NRSVue', withKeyForTest())).toMatch(/cannot be served/)
  })
})

function withKeyForTest() {
  return editionUnavailabilityForEnv({ API_BIBLE_API_KEY: 'configured' })
}

describe('edition table integrity for the key gate', () => {
  it('only marks NIV, NLT and AIV hard-gated', () => {
    const gated = editions.filter((edition) => edition.hardRequiresKey).map((e) => e.code)
    expect(gated.sort()).toEqual(['AIV', 'NIV', 'NLT'])
  })
})
