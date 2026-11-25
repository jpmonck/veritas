import { describe, expect, it } from 'vitest'

import {
  authorsFromWorks,
  CATALOG,
  catalogKey,
  FEATURED,
  groupWorksByEra,
  ordinal,
  workBlurb,
  type LibraryWork,
} from '@/lib/library/catalog'
import { ERA_LABELS, ERA_ORDER, isEra } from '@/lib/library/eras'
import { authorPath, eraPath, LIBRARY_PATH, sectionPath, slugify, workPath } from '@/lib/library/paths'

const work = (overrides: Partial<LibraryWork> = {}): LibraryWork => ({
  author: 'Augustine of Hippo',
  title: 'On the Trinity',
  authorSlug: 'augustine-of-hippo',
  workSlug: 'on-the-trinity',
  era: 'early-church',
  century: 4,
  authorDates: '354-430 AD',
  sections: 237,
  ...overrides,
})

describe('library catalogue: coverage and copy', () => {
  it('carries the 79 curated works in the corpus', () => {
    // 78 after the early-modern demonology import (2026-11-25); +1 for Gregory
    // the Great's Dialogues, a second work under an author already curated, so
    // the author count is unchanged at 42.
    expect(CATALOG).toHaveLength(79)
  })

  it('keys every entry by author and title, with no duplicate', () => {
    const keys = CATALOG.map((entry) => catalogKey(entry.author, entry.title))
    expect(new Set(keys).size).toBe(keys.length)
  })

  it('gives every entry a non-empty one-line blurb', () => {
    for (const entry of CATALOG) {
      expect(entry.blurb.trim(), `${entry.author} / ${entry.title}`).not.toBe('')
      expect(entry.blurb.length, `${entry.author} / ${entry.title}`).toBeLessThan(200)
    }
  })

  it('returns the catalogue blurb for a known work', () => {
    expect(workBlurb('Anselm of Canterbury', 'Proslogion')).toContain('ontological argument')
  })

  it('matches a stored title whose apostrophe differs from the printed one', () => {
    // The corpus stores a straight apostrophe; the catalogue prints a curly one.
    expect(workBlurb('John Bunyan', "The Pilgrim's Progress")).toContain('Protestant allegory')
  })

  it('falls back honestly for a work the catalogue has not seen', () => {
    const blurb = workBlurb('Some New Author', 'A Work Imported Tomorrow')
    expect(blurb).toContain('public-domain edition')
    expect(blurb).toContain('translator')
  })
})

describe('library catalogue: the home shelf', () => {
  it('is a non-empty subset of the catalogue', () => {
    expect(FEATURED.length).toBeGreaterThan(0)
    for (const featured of FEATURED) {
      expect(CATALOG.some((entry) => entry.author === featured.author && entry.title === featured.title)).toBe(
        true,
      )
    }
  })

  it('derives reader slugs with the same rule as the reader', () => {
    expect(FEATURED[0]).toMatchObject({
      authorSlug: slugify(FEATURED[0].author),
      workSlug: slugify(FEATURED[0].title),
    })
  })
})

describe('library eras', () => {
  it('orders the four shelves as the reader always has', () => {
    expect(ERA_ORDER).toEqual(['early-church', 'medieval', 'reformation', 'modern'])
  })

  it('labels every era', () => {
    for (const era of ERA_ORDER) expect(ERA_LABELS[era]).toBeTruthy()
  })

  it('narrows only the four known era strings', () => {
    expect(isEra('medieval')).toBe(true)
    expect(isEra('byzantine')).toBe(false)
    expect(isEra('')).toBe(false)
  })

  it('groups works in era order and drops empty shelves', () => {
    const groups = groupWorksByEra([
      work({ era: 'modern', title: 'A' }),
      work({ era: 'early-church', title: 'B' }),
      work({ era: 'modern', title: 'C' }),
    ])
    expect(groups.map((group) => group.era)).toEqual(['early-church', 'modern'])
    expect(groups[1].works.map((entry) => entry.title)).toEqual(['A', 'C'])
  })
})

describe('library authors', () => {
  it('counts works and sections per author, and keeps the dates', () => {
    const authors = authorsFromWorks([
      work(),
      work({ title: 'Confessions', workSlug: 'confessions', sections: 32 }),
      work({ author: 'Anselm of Canterbury', authorSlug: 'anselm-of-canterbury', title: 'Proslogion', era: 'medieval', authorDates: '1033-1109 AD', sections: 27 }),
    ])

    expect(authors.map((author) => author.author)).toEqual(['Anselm of Canterbury', 'Augustine of Hippo'])
    const augustine = authors.find((author) => author.authorSlug === 'augustine-of-hippo')
    expect(augustine).toMatchObject({ works: 2, sections: 269, authorDates: '354-430 AD' })
    expect(augustine?.eras).toEqual(['early-church'])
  })

  it('ignores an unknown era string rather than inventing a shelf', () => {
    const [author] = authorsFromWorks([work({ era: 'byzantine' })])
    expect(author.eras).toEqual([])
  })
})

describe('library paths', () => {
  it('keeps the canonical reader paths and adds library-only paths', () => {
    expect(LIBRARY_PATH).toBe('/explore')
    expect(workPath('augustine-of-hippo', 'on-the-trinity')).toBe(
      '/scholar/historical-texts/augustine-of-hippo/on-the-trinity',
    )
    expect(sectionPath('augustine-of-hippo', 'on-the-trinity', 1, 2)).toBe(
      '/scholar/historical-texts/augustine-of-hippo/on-the-trinity/1/2',
    )
    expect(authorPath('augustine-of-hippo')).toBe('/scholar/historical-texts/augustine-of-hippo')
    expect(eraPath('medieval')).toBe('/explore/era/medieval')
  })

  it('slugs the titles the corpus actually stores', () => {
    expect(slugify('On the Trinity')).toBe('on-the-trinity')
    expect(slugify('The Pilgrim’s Progress')).toBe('the-pilgrims-progress')
    expect(slugify('Sinners in the Hands of an Angry God')).toBe(
      'sinners-in-the-hands-of-an-angry-god',
    )
    expect(slugify('  ')).toBe('')
  })
})

describe('ordinal', () => {
  it('renders a century as an ordinal, including the teens', () => {
    expect(ordinal(4)).toBe('4th')
    expect(ordinal(11)).toBe('11th')
    expect(ordinal(13)).toBe('13th')
    expect(ordinal(21)).toBe('21st')
    expect(ordinal(22)).toBe('22nd')
    expect(ordinal(23)).toBe('23rd')
  })
})
