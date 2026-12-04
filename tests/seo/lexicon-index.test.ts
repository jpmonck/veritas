import { describe, expect, it } from 'vitest'

import { LEXICON_INDEX_LIMIT, strongsIndexEntries } from '@/lib/seo/lexicon-index'
import { curatedLatinIds, getLatinLexiconEntry, searchLatinLexicon } from '@/lib/services/latin-lexicon'

/**
 * The index on `/lexicon` is the only internal link most of the 14,362
 * Strong's-keyed entries will ever receive, so a link it emits pointing at an
 * entry the detail page cannot resolve is worse than no link: a crawled 404 is
 * a quality signal against the whole section.
 *
 * The detail page resolves `/lexicon/<id>` with `normalizeStrongsId`, so these
 * tests pin the exact ids the loader may hand it. They are pure: no database,
 * no request. The live link sweep is what confirms the rows themselves; this
 * pins the rule that makes the sweep possible.
 */
function row(overrides: Partial<{
  strongs_number: string | null
  lemma: string | null
  transliteration: string | null
  definition: string | null
  frequency: number | null
}> = {}) {
  return {
    strongs_number: 'H430',
    lemma: 'אֱלֹהִים',
    transliteration: 'elohim',
    definition: 'God, gods, divine beings',
    frequency: 2600,
    ...overrides,
  }
}

describe('strongsIndexEntries', () => {
  it('links an entry by the canonical id the detail page resolves', () => {
    const [entry] = strongsIndexEntries('hebrew', [row()])
    expect(entry.href).toBe('/lexicon/H430')
    expect(entry.strongsNumber).toBe('H430')
    expect(entry.gloss).toBe('God, gods, divine beings')
    expect(entry.frequency).toBe(2600)
  })

  it('drops the bare "H" row that no canonical URL can reach', () => {
    expect(strongsIndexEntries('hebrew', [row({ strongs_number: 'H' })])).toHaveLength(0)
  })

  it('drops an id stored with a leading zero, because the lookup key differs', () => {
    const entries = strongsIndexEntries('greek', [row({ strongs_number: 'G0863' })])
    // `normalizeStrongsId('G0863')` is `G863`, so `/lexicon/G0863` would read a
    // key the row is not stored under.
    expect(entries).toHaveLength(0)
  })

  it('drops a zero or missing frequency, because the list claims an order', () => {
    expect(strongsIndexEntries('hebrew', [row({ frequency: 0 })])).toHaveLength(0)
    expect(strongsIndexEntries('hebrew', [row({ frequency: null })])).toHaveLength(0)
  })

  it('keeps one link per number', () => {
    expect(strongsIndexEntries('hebrew', [row(), row()])).toHaveLength(1)
  })

  it('links the Aramaic reading by its own path, because every Aramaic number is also a Hebrew one', () => {
    const [entry] = strongsIndexEntries('aramaic', [row({ strongs_number: 'H4430' })])
    expect(entry.href).toBe('/lexicon/aramaic/H4430')
    expect(entry.dir).toBe('rtl')
    expect(entry.lang).toBe('arc')
  })

  it('links Greek without a hint and with the Greek script tag', () => {
    const [entry] = strongsIndexEntries('greek', [row({ strongs_number: 'G26' })])
    expect(entry.href).toBe('/lexicon/G26')
    expect(entry.lang).toBe('grc')
  })
})

describe('the curated Latin set', () => {
  it('is a bounded list of real entries, each addressable by its curated id', () => {
    const ids = curatedLatinIds()
    expect(ids.length).toBe(40)
    expect(ids.length).toBeLessThanOrEqual(LEXICON_INDEX_LIMIT)
    for (const id of ids) {
      expect(id).toMatch(/^L\d{4}$/)
      expect(getLatinLexiconEntry(id)).not.toBeNull()
    }
  })

  it('never serves an uncurated Clementine form as an entry', () => {
    // The 46k-form vocabulary has no definition and no Strong's number; it is
    // attested-form data for the heard-word surface, not a lexicon entry.
    expect(getLatinLexiconEntry('L10001')).toBeNull()
    expect(getLatinLexiconEntry('L56215')).toBeNull()
    for (const letter of ['a', 'e', 'v']) {
      for (const word of searchLatinLexicon({ letter }).words) {
        expect(word.definition.trim()).not.toBe('')
        expect(Number(word.strongsNumber.slice(1))).toBeLessThanOrEqual(40)
      }
    }
  })
})
