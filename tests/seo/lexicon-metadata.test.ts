import { describe, expect, it } from 'vitest'

import type { LexiconEntryDetail } from '@/lib/services/lexicon-catalog'
import {
  headGloss,
  lexiconBreadcrumbJsonLd,
  lexiconDescription,
  lexiconJsonLd,
  lexiconPath,
  lexiconRobots,
  lexiconTitle,
} from '@/lib/seo/lexicon'
import { siteUrl } from '@/lib/site'
import { websiteJsonLd } from '@/lib/seo'

/**
 * The lexicon detail page is 14,362 of the site's URLs, and until this change
 * every one of them was titled "H430 — Lexicon", described by the same
 * sentence with the number swapped, and rendered no entry text at all without
 * JavaScript. These tests pin the three things that fix: the title names the
 * word, the description carries the count, and the markup is `DefinedTerm`
 * with a real `termCode`.
 *
 * They are pure: no database, no request. The values asserted are the stored
 * columns, not rendered prose.
 */
function entry(overrides: Partial<LexiconEntryDetail> = {}): LexiconEntryDetail {
  return {
    language: 'hebrew',
    strongsNumber: 'H430',
    lemma: 'אֱלֹהִים',
    transliteration: 'elohim',
    phonetic: 'eh-lo-HEEM',
    definition: 'God, gods, divine beings, judges, mighty ones',
    partOfSpeech: 'noun',
    frequency: 2600,
    semanticDomain: [],
    grammar: [],
    cognates: [],
    occurrences: [],
    occurrenceBooks: [],
    ...overrides,
  }
}

describe('headGloss', () => {
  it('keeps whole senses inside the budget', () => {
    expect(headGloss('God, gods, divine beings, judges, mighty ones', 30)).toBe(
      'God, gods, divine beings',
    )
  })

  it('does not invent text when the definition is empty', () => {
    expect(headGloss('')).toBe('')
  })

  it('does not cut a single sense mid-word', () => {
    const gloss = headGloss('a definition longer than the budget allows', 20)
    expect(gloss.endsWith('…')).toBe(true)
    expect(gloss).not.toContain('  ')
  })

  it('drops the Strong tail sections rather than truncating them', () => {
    expect(
      headGloss(
        'something said (including the thought); by implication, a topic | KJV: account, cause | Derivation: from G3004',
        34,
      ),
    ).toBe('something said')
  })

  it('takes the first sentence of a prose gloss', () => {
    expect(headGloss('Flesh. John 1:14 The Word became flesh.', 60)).toBe('Flesh')
  })

  it('does not join a later sentence of a prose definition', () => {
    expect(
      headGloss(
        'Word. In John 1:1 the Clementine text reads Verbum for λόγος. Erasmus later preferred sermo; the Clementine keeps Verbum.',
        60,
      ),
    ).toBe('Word')
    expect(headGloss('Grace, favor. The usual Clementine rendering of χάρις.', 60)).toBe(
      'Grace, favor',
    )
  })

  it('does not split on an abbreviation', () => {
    expect(headGloss('love, i.e. affection or benevolence', 60)).toBe(
      'love, i.e. affection or benevolence',
    )
  })

  it('removes sense enumerators from the stored apparatus', () => {
    expect(headGloss('instruction 1) law, direction', 60)).toBe('instruction law, direction')
  })

  it('stops at the editorial apparatus', () => {
    expect(headGloss('king Aramaic of melekh § 1) king Variants: - H4430', 60)).toBe(
      'king Aramaic of melekh',
    )
  })
})

describe('lexiconTitle', () => {
  it('names the number, the headword, the transliteration and the leading sense', () => {
    expect(lexiconTitle(entry())).toBe(
      'H430 אֱלֹהִים (elohim) — God, gods, divine beings, judges | Veritas Hebrew Lexicon',
    )
  })

  it('is unique per entry', () => {
    const other = entry({ strongsNumber: 'G26', lemma: 'ἀγάπη', transliteration: 'agapē', definition: 'love, benevolence', language: 'greek' })
    expect(lexiconTitle(other)).not.toBe(lexiconTitle(entry()))
    expect(lexiconTitle(other)).toContain('Greek Lexicon')
  })

  it('omits the parenthesis rather than printing an empty one', () => {
    expect(lexiconTitle(entry({ transliteration: '' }))).not.toContain('()')
  })

  it('stays under 90 characters so a result list can show it', () => {
    expect(lexiconTitle(entry()).length).toBeLessThan(90)
  })

  it('names an uncurated form a Clementine form without repeating its spelling', () => {
    const title = lexiconTitle(
      entry({
        language: 'latin',
        strongsNumber: 'L11326',
        lemma: 'laudem',
        transliteration: 'laudem',
        definition: '',
        curated: false,
      }),
    )
    expect(title).toBe('L11326 laudem — Clementine Vulgate form | Veritas Latin Lexicon')
    expect(title).not.toContain('(laudem)')
  })
})

describe('lexiconDescription', () => {
  it('states the count and where the count comes from', () => {
    const description = lexiconDescription(entry())
    expect(description).toContain('2,600 occurrences in the source lexicon')
    expect(description).toContain('BDB, TBESH, Gesenius, TBESG')
  })

  it('does not claim an occurrence count when the row has none', () => {
    const description = lexiconDescription(entry({ frequency: 0 }))
    expect(description).not.toContain('0 occurrences')
    expect(description).toContain('every occurrence in the biblical text')
  })

  it('describes differently-numbered entries differently', () => {
    expect(lexiconDescription(entry())).not.toBe(
      lexiconDescription(entry({ strongsNumber: 'G26', lemma: 'ἀγάπη', definition: 'love' })),
    )
  })

  it('does not claim imported reference works for a curated Latin entry', () => {
    const description = lexiconDescription(
      entry({
        language: 'latin',
        strongsNumber: 'L0001',
        lemma: 'verbum',
        transliteration: 'verbum',
        definition: 'Word. The Clementine rendering of λόγος in John 1:1.',
      }),
    )
    expect(description).not.toContain('BDB')
    expect(description).not.toContain('TBESG')
    expect(description).toContain('curated Veritas definition')
  })

  it('does not call an uncurated Clementine form curated, and names Whitaker', () => {
    const description = lexiconDescription(
      entry({
        language: 'latin',
        strongsNumber: 'L11326',
        lemma: 'laudem',
        transliteration: 'laudem',
        definition: '',
        frequency: 45,
        curated: false,
      }),
    )
    expect(description).not.toContain('curated Veritas definition')
    expect(description).toContain("Whitaker's Words")
    expect(description).toContain('45 occurrences in the Clementine Vulgate')
    expect(description).not.toContain('(laudem)')
  })
})

describe('lexiconRobots', () => {
  it('keeps an uncurated Clementine form out of the index but lets its links be followed', () => {
    expect(lexiconRobots(entry({ language: 'latin', curated: false }))).toEqual({
      index: false,
      follow: true,
    })
  })

  it('leaves a curated Latin entry and every Strong-numbered entry indexable', () => {
    expect(lexiconRobots(entry({ language: 'latin', curated: true }))).toBeUndefined()
    expect(lexiconRobots(entry())).toBeUndefined()
  })
})

describe('lexiconPath', () => {
  it('uses the Aramaic path and never a query string', () => {
    expect(lexiconPath('H430')).toBe('/lexicon/H430')
    expect(lexiconPath('H430', 'aramaic')).toBe('/lexicon/aramaic/H430')
    expect(lexiconPath('H430', 'klingon')).toBe('/lexicon/H430')
    expect(lexiconPath('H430', '')).toBe('/lexicon/H430')
  })
})

describe('lexiconJsonLd', () => {
  it('is a DefinedTerm whose termCode is the Strong number', () => {
    const jsonLd = lexiconJsonLd(entry(), '/lexicon/H430')
    expect(jsonLd['@type']).toBe('DefinedTerm')
    expect(jsonLd.termCode).toBe('H430')
    expect(jsonLd.name).toBe('אֱלֹהִים')
    expect(jsonLd.url).toBe(siteUrl('/lexicon/H430'))
    expect((jsonLd.inDefinedTermSet as Record<string, unknown>).url).toBe(siteUrl('/lexicon'))
  })

  it('omits an empty description rather than publishing a blank one', () => {
    const jsonLd = lexiconJsonLd(entry({ definition: '' }), '/lexicon/H430')
    expect(jsonLd).not.toHaveProperty('description')
  })

  it('names the transliteration and the number as alternates', () => {
    const jsonLd = lexiconJsonLd(entry(), '/lexicon/H430')
    expect(jsonLd.alternateName).toEqual(['elohim', 'H430'])
  })
})

describe('lexiconBreadcrumbJsonLd', () => {
  it('walks Home to Lexicon to the entry, with absolute URLs', () => {
    const jsonLd = lexiconBreadcrumbJsonLd(entry(), '/lexicon/H430')
    expect(jsonLd['@type']).toBe('BreadcrumbList')
    const items = jsonLd.itemListElement as Array<Record<string, unknown>>
    expect(items.map((item) => item.position)).toEqual([1, 2, 3])
    expect(items.map((item) => item.item)).toEqual([
      siteUrl('/'),
      siteUrl('/lexicon'),
      siteUrl('/lexicon/H430'),
    ])
    expect(items[2].name).toBe('H430 אֱלֹהִים')
  })

  it('inserts the visible hub and range crumbs before the word', () => {
    const jsonLd = lexiconBreadcrumbJsonLd(entry(), '/lexicon/H430', [
      { name: 'Hebrew', path: '/lexicon/hebrew' },
      { name: 'H1–H500', path: '/lexicon/hebrew/1' },
    ])
    const items = jsonLd.itemListElement as Array<Record<string, unknown>>
    expect(items.map((item) => item.position)).toEqual([1, 2, 3, 4, 5])
    expect(items.map((item) => item.item)).toEqual([
      siteUrl('/'),
      siteUrl('/lexicon'),
      siteUrl('/lexicon/hebrew'),
      siteUrl('/lexicon/hebrew/1'),
      siteUrl('/lexicon/H430'),
    ])
    expect(items[4].name).toBe('H430 אֱלֹהִים')
  })
})

describe('websiteJsonLd', () => {
  it('advertises the search endpoint the app actually serves', () => {
    const jsonLd = websiteJsonLd()
    expect(jsonLd['@type']).toBe('WebSite')
    const action = jsonLd.potentialAction as Record<string, unknown>
    const target = action.target as Record<string, unknown>
    expect(target.urlTemplate).toBe(`${siteUrl('/search')}?q={search_term_string}`)
    expect(action['query-input']).toBe('required name=search_term_string')
  })
})
