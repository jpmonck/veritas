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

  it('serves an uncurated Clementine form as a truthful page, never a 404', () => {
    // The 46k-form vocabulary has no curated definition and no Strong's
    // number, but it is attested text: the entry may claim only that the
    // Clementine prints the form, where, and how often (and may quote
    // Whitaker's Words). It must not be refused merely for lacking a gloss.
    const first = getLatinLexiconEntry('L10001')
    const last = getLatinLexiconEntry('L56215')
    for (const entry of [first, last]) {
      expect(entry).not.toBeNull()
      expect(entry?.curated).toBe(false)
      expect(entry?.definition).toBe('')
      expect(entry?.phonetic).toBe('')
      expect((entry?.frequency ?? 0) + (entry?.occurrences.length ?? 0)).toBeGreaterThan(0)
      expect(entry?.latin?.attribution).toContain('Whitaker')
      expect(entry?.latin?.attribution).toContain('WORDS')
    }
  })

  it('still refuses a record that has no attestation at all', () => {
    // The gate is "can this render a truthful page?", not "is this curated?":
    // a record with no frequency, no occurrences and no authored definition
    // has nothing truthful to show, so it stays a miss.
    for (const word of searchLatinLexicon({ q: 'laudem', limit: 40 }).words) {
      expect(word.frequency > 0 || word.occurrences.length > 0 || word.definition.trim() !== '').toBe(true)
    }
  })

  it(
    'resolves Laudem in any case and keeps the curated verbum entry first',
    () => {
      for (const query of ['Laudem', 'laudem', 'LAUDEM']) {
        const words = searchLatinLexicon({ q: query, limit: 8 }).words
        expect(words[0]?.strongsNumber).toBe('L11326')
        expect(words[0]?.curated).toBe(false)
      }
      const verbum = searchLatinLexicon({ q: 'verbum', limit: 8 }).words
      expect(verbum[0]?.strongsNumber).toBe('L0001')
      expect(verbum[0]?.curated).toBe(true)
      expect(verbum[0]?.definition.trim()).not.toBe('')
    },
    // Ranking scans all 46,255 forms; three queries is ~5 s on this machine.
    20_000,
  )
})
