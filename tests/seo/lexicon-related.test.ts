import { describe, expect, it } from 'vitest'

import {
  foldSharedVersePartners,
  storedVerseFor,
} from '@/lib/seo/lexicon-related'

/**
 * The related-entry block may only state relations the stored data supports.
 *
 * The shared-verse read uses the census's stored coordinates, not the English
 * numbers the page prints, so the one conversion that can go wrong (a Psalm
 * whose English 30:10 is stored MT 30:11) is pinned here. The fold is pure:
 * self-exclusion, distinct-verse counting and the ordering are testable without
 * a database.
 */
describe('storedVerseFor', () => {
  it('converts an English Psalm verse to the stored MT coordinate', () => {
    // The chapter-page audit: English Psalms 30:10 prints the stored MT 30:11.
    expect(storedVerseFor('hebrew', 'Psalms', 30, 10)).toEqual({ chapter: 30, verse: 11 })
  })

  it('leaves an unchanged Hebrew verse alone', () => {
    expect(storedVerseFor('hebrew', 'Genesis', 1, 1)).toEqual({ chapter: 1, verse: 1 })
  })

  it('converts a Greek reference with the Greek table', () => {
    // 2 Corinthians 13:12 is the measured English/Greek split the chapter page
    // documents; the stored Greek verse is 12 for English 12.
    expect(storedVerseFor('greek', '2 Corinthians', 13, 12)).toEqual({ chapter: 13, verse: 12 })
  })

  it('returns null for a coordinate the measured table cannot resolve', () => {
    expect(storedVerseFor('hebrew', '', 1, 1)).toBeNull()
    expect(storedVerseFor('hebrew', 'Genesis', 0, 1)).toBeNull()
    expect(storedVerseFor('hebrew', 'Genesis', 1, 0)).toBeNull()
  })
})

describe('foldSharedVersePartners', () => {
  it('counts distinct sampled verses and excludes the entry itself', () => {
    const partners = foldSharedVersePartners(
      [
        { strongs_number: 'H430', verse: 'Genesis 1:1' },
        { strongs_number: 'H430', verse: 'Genesis 1:2' },
        { strongs_number: 'H853', verse: 'Genesis 1:1' },
        { strongs_number: 'H7225', verse: 'Genesis 1:1' },
      ],
      'H7225',
    )
    expect(partners).toEqual([
      { strongsNumber: 'H430', sharedVerses: 2 },
      { strongsNumber: 'H853', sharedVerses: 1 },
    ])
  })

  it('ranks by shared verses, then by number, and caps the list', () => {
    const rows = [
      { strongs_number: 'H10', verse: 'a' },
      { strongs_number: 'H20', verse: 'a' },
      { strongs_number: 'H20', verse: 'b' },
      { strongs_number: 'H30', verse: 'a' },
      { strongs_number: 'H30', verse: 'b' },
    ]
    const partners = foldSharedVersePartners(rows, 'H1', 2)
    expect(partners).toEqual([
      { strongsNumber: 'H20', sharedVerses: 2 },
      { strongsNumber: 'H30', sharedVerses: 2 },
    ])
  })

  it('drops a non-canonical number rather than linking a 404', () => {
    const partners = foldSharedVersePartners(
      [{ strongs_number: 'H', verse: 'a' }, { strongs_number: 'x', verse: 'a' }],
      'H1',
    )
    expect(partners).toEqual([])
  })
})
