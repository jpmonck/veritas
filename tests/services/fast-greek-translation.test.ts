import { describe, expect, it } from 'vitest'
import { FastGreekTranslationService } from '@/lib/services/fast-greek-translation'

/**
 * The service's constructor builds a Supabase client and every fetch method
 * queries it (or a provider). The book-name mapping and option merging are
 * pure and easy to get wrong at the boundary between the UI's names and the
 * STEPBible codes.
 */
type GreekInternals = {
  normalizeBook(book: string): string
  mapBookToSTEP(book: string): string
  buildOptions(options?: Record<string, unknown>): Record<string, unknown>
  defaultLexiconOptions: Record<string, unknown>
}

const internals = Object.create(FastGreekTranslationService.prototype) as GreekInternals
internals.defaultLexiconOptions = { skipBibleService: true }

describe('normalizeBook', () => {
  it.each([
    ['John', 'jhn'],
    ['john', 'jhn'],
    ['Matthew', 'mat'],
    ['Mark', 'mrk'],
    ['Luke', 'luk'],
    ['Acts', 'act'],
    ['Romans', 'rom'],
    ['1 Corinthians', '1co'],
    ['2 Thessalonians', '2th'],
    ['1 John', '1jn'],
    ['Revelation', 'rev'],
  ])('maps %s to %s', (book, expected) => {
    expect(internals.normalizeBook(book)).toBe(expected)
  })

  it('trims and lowercases before lookup', () => {
    expect(internals.normalizeBook('  ROMANS  ')).toBe('rom')
  })

  it('falls back to the first three letters for an unmapped book', () => {
    expect(internals.normalizeBook('Genesis')).toBe('gen')
  })
})

describe('mapBookToSTEP', () => {
  it.each([
    ['John', 'John'],
    ['Matthew', 'Matt'],
    ['Romans', 'Rom'],
    ['1 Corinthians', '1Cor'],
    ['2 John', '2John'],
    ['Revelation', 'Rev'],
  ])('maps %s to %s', (book, expected) => {
    expect(internals.mapBookToSTEP(book)).toBe(expected)
  })

  it('returns the original spelling when a book is not mapped', () => {
    expect(internals.mapBookToSTEP('Genesis')).toBe('Genesis')
  })
})

describe('buildOptions', () => {
  it('merges request options over the defaults without mutating them', () => {
    expect(internals.buildOptions({ skipBibleService: false })).toEqual({
      skipBibleService: false,
    })
    expect(internals.defaultLexiconOptions).toEqual({ skipBibleService: true })
  })

  it('returns the defaults when no options are supplied', () => {
    expect(internals.buildOptions()).toEqual({ skipBibleService: true })
  })
})
