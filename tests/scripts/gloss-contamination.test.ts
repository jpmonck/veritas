import { describe, expect, it } from 'vitest'

import {
  classifyGloss,
  glossTokens,
  inflectedLikeAVerb,
  placeNameHead,
  readerHeadGloss,
  runPattern,
  significantTokens,
  type ReferenceSource,
} from '../../scripts/lib/gloss-contamination'
import { fullGloss } from '../../lib/services/chapter-lexicon'

/**
 * The contamination this suite pins is the 2025-11-07 overwrite of H7462 with
 * H1044's entry, repaired on 2026-11-17/18. `readerHeadGloss` is a copy of the
 * reader's head-gloss rule, so the first block pins it against the real
 * function rather than a literal transcript of it.
 */

/** The stored H7462 definition before the 2026-11-18 repair. */
const H7462_BEFORE =
  'House of Shepherds; to pasture; to accompany; to befriend\n\nRa\'ah = "pasturing" perh. "binding-house of the shepherds" 1) to pasture, tend, graze, feed'

const H1044_WORKS =
  'beth eked § beth eged house of binding i.e. shearing house a place in the northern kingdom binding house of the shepherds shearing house'

function source(strongsNumber: string, text: string, works = ['bdb']): ReferenceSource {
  return { strongsNumber, text: glossTokens(text).join(' '), works }
}

describe('readerHeadGloss matches the reader-facing fullGloss', () => {
  const definitions = [
    H7462_BEFORE,
    'to pasture, tend, graze, feed; to accompany, befriend',
    'beard, chin, old age',
    'cord, territory, band',
    'Beth-eked\n\n§ Beth-eged = "house of binding" i.e. "shearing house" a place in the northern kingdom',
    '[?]\n\nto pasture',
    'a neighbour (as adjoining one\'s ground); friend',
  ]

  for (const definition of definitions) {
    it(`agrees on ${JSON.stringify(definition.slice(0, 40))}`, () => {
      expect(readerHeadGloss(definition)).toBe(fullGloss(definition))
    })
  }

  it('reads the place name out of the corrupted H7462 head', () => {
    expect(readerHeadGloss(H7462_BEFORE)).toBe('House of Shepherds')
  })

  it('reads the repaired H7462 head', () => {
    expect(readerHeadGloss('to pasture, tend, graze, feed; to accompany, befriend')).toBe(
      'to pasture, tend, graze, feed',
    )
  })

  it('has no head for a missing definition', () => {
    expect(readerHeadGloss(null)).toBe('')
    expect(readerHeadGloss(undefined)).toBe('')
  })
})

describe('glossTokens', () => {
  it('folds case, accents and punctuation', () => {
    expect(glossTokens('Bêt-’Eqed, of the Shepherds')).toEqual([
      'bet',
      'eqed',
      'of',
      'the',
      'shepherds',
    ])
  })
})

describe('significantTokens', () => {
  it('drops grammatical glue and short words', () => {
    expect(significantTokens('House of the Shepherds')).toEqual(['house', 'shepherds'])
  })

  it('keeps the one word that names a place', () => {
    expect(significantTokens('Mahalab')).toEqual(['mahalab'])
  })
})

describe('placeNameHead', () => {
  it('recognises a place construction', () => {
    for (const head of [
      'House of Shepherds',
      'City of David',
      'Mount of Olives',
      'Valley of Achor',
      'well of the oath',
    ]) {
      expect(placeNameHead(head)).toBe(true)
    }
  })

  it('leaves a common-noun gloss alone', () => {
    for (const head of [
      'shepherd',
      'beard, chin, old age',
      'cord, territory, band',
      'to pasture, tend, graze, feed',
      'house; household',
    ]) {
      expect(placeNameHead(head)).toBe(false)
    }
  })
})

describe('inflectedLikeAVerb', () => {
  it('separates the verb from the place name', () => {
    expect(inflectedLikeAVerb(164, 119)).toBe(true) // H7462
    expect(inflectedLikeAVerb(4, 3)).toBe(false) // H1044
  })

  it('is conservative at the boundary', () => {
    expect(inflectedLikeAVerb(9, 9)).toBe(false)
    expect(inflectedLikeAVerb(10, 4)).toBe(false)
    expect(inflectedLikeAVerb(10, 5)).toBe(true)
  })
})

describe('runPattern', () => {
  it('allows up to MAX_GAP words between significant tokens', () => {
    const pattern = runPattern(['house', 'shepherds'])
    expect(pattern.test('binding house of the shepherds')).toBe(true)
    expect(pattern.test('house in that far distant land of the shepherds')).toBe(false)
  })
})

describe('classifyGloss', () => {
  it('calls the pre-repair H7462 head borrowed from H1044', () => {
    const verdict = classifyGloss(
      'H7462',
      H7462_BEFORE,
      source('H7462', 'raah to pasture tend graze feed shepherd companion'),
      [source('H1044', H1044_WORKS, ['bdb', 'strongs-h'])],
    )
    expect(verdict.verdict).toBe('borrowed')
    expect(verdict.borrowedFrom).toEqual(['H1044'])
    expect(verdict.head).toBe('House of Shepherds')
    expect(verdict.borrowedFromWorks).toEqual(['bdb', 'strongs-h'])
  })

  it('calls the repaired H7462 head supported by its own works', () => {
    const verdict = classifyGloss(
      'H7462',
      'to pasture, tend, graze, feed; to accompany, befriend',
      source('H7462', 'raah to pasture tend graze feed to shepherd'),
      [source('H1044', H1044_WORKS)],
    )
    expect(verdict.verdict).toBe('supported')
  })

  it('calls a head present in two foreign works ambiguous, never borrowed', () => {
    const verdict = classifyGloss('H1', 'House of Shepherds', source('H1', 'nothing useful here'), [
      source('H2', H1044_WORKS),
      source('H3', H1044_WORKS),
    ])
    expect(verdict.verdict).toBe('ambiguous')
    expect(verdict.borrowedFrom).toEqual(['H2', 'H3'])
  })

  it('falls back to unsupported when no work carries the run', () => {
    const verdict = classifyGloss('H1', 'House of Shepherds', source('H1', 'nothing useful here'), [
      source('H2', 'a completely different entry'),
    ])
    expect(verdict.verdict).toBe('unsupported')
  })

  it('does not judge a head with no significant token', () => {
    const verdict = classifyGloss('H1', 'to be', source('H1', 'anything'), [])
    expect(verdict.verdict).toBe('single-word')
  })

  it('does not judge a number with no reference works', () => {
    const verdict = classifyGloss('H1', 'House of Shepherds', null, [source('H2', H1044_WORKS)])
    expect(verdict.verdict).toBe('no-reference-works')
  })
})
