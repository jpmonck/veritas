/**
 * Greek, Hebrew and Aramaic are three tables with three numbering conventions.
 *
 * Greek G-numbers and Hebrew H-numbers are unrelated namespaces: G3588 is the
 * Greek article, H3588 is a Hebrew particle. A request therefore has exactly
 * one language and must touch exactly one pair of tables. Aramaic reuses the
 * Hebrew H-numbering, which is precisely why it can never be merged into a
 * Hebrew answer implicitly - H4430 ("king") is an Aramaic word that a Hebrew
 * lookup would report as absent.
 */
import { describe, expect, it } from 'vitest'
import {
  LexicalCrossReferenceInputError,
  LexicalCrossReferenceService,
} from '@/lib/services/lexical-cross-references'
import { FakeSupabase, tablesTouched } from './fake-supabase'
import {
  aramaicOccurrence,
  aramaicWord,
  greekOccurrence,
  greekWord,
  hebrewOccurrence,
  hebrewWord,
} from './fixtures'

function allTables() {
  return {
    greek_words: [greekWord('G3056')],
    greek_occurrences: [greekOccurrence('John', 1, 1, 1, 'G3056')],
    hebrew_words: [hebrewWord('H7225')],
    hebrew_occurrences: [
      hebrewOccurrence('Genesis', 1, 1, 1, 'h-H7225'),
      hebrewOccurrence('Genesis', 1, 2, 1, 'h-H7225'),
    ],
    aramaic_words: [aramaicWord('H4430')],
    aramaic_occurrences: [aramaicOccurrence('Daniel', 2, 4, 1, 'H4430')],
  }
}

describe('language separation', () => {
  it('rejects a G-number asked for as Hebrew', async () => {
    const service = new LexicalCrossReferenceService({ client: new FakeSupabase(allTables()) })

    await expect(
      service.lookup({ strongsNumbers: ['G3056'], language: 'hebrew' }),
    ).rejects.toBeInstanceOf(LexicalCrossReferenceInputError)
  })

  it('rejects a mixed G/H request rather than querying two corpora', async () => {
    const service = new LexicalCrossReferenceService({ client: new FakeSupabase(allTables()) })

    await expect(
      service.lookup({ strongsNumbers: ['G3056', 'H7225'] }),
    ).rejects.toBeInstanceOf(LexicalCrossReferenceInputError)
  })

  it('touches only the Hebrew tables for a Hebrew request', async () => {
    const fake = new FakeSupabase(allTables())
    const service = new LexicalCrossReferenceService({ client: fake })

    const result = await service.lookup({ strongsNumbers: ['H7225'], language: 'hebrew' })

    expect(result.language).toBe('hebrew')
    expect(result.coverage.lexiconTable).toBe('hebrew_words')
    expect(result.coverage.occurrenceTable).toBe('hebrew_occurrences')
    expect(tablesTouched(fake).sort()).toEqual(['hebrew_occurrences', 'hebrew_words'])
  })

  it('labels Aramaic as thin evidence instead of presenting it as a full corpus', async () => {
    const fake = new FakeSupabase(allTables())
    const service = new LexicalCrossReferenceService({ client: fake })

    const result = await service.lookup({ strongsNumbers: ['H4430'], language: 'aramaic' })

    expect(result.status).toBe('ok')
    expect(result.coverage.confidence).toBe('thin')
    expect(result.coverage.warning).toContain('thin corpus')
    expect(result.coverage.warning).toContain('weak evidence')
    expect(tablesTouched(fake).sort()).toEqual(['aramaic_occurrences', 'aramaic_words'])
  })

  it('does not fall back from a missing Hebrew word to Aramaic, but says where it lives', async () => {
    const service = new LexicalCrossReferenceService({
      client: new FakeSupabase({
        hebrew_words: [hebrewWord('H7225')],
        hebrew_occurrences: [],
        aramaic_words: [aramaicWord('H4430')],
        aramaic_occurrences: [],
      }),
    })

    const result = await service.lookup({ strongsNumbers: ['H4430'], language: 'hebrew' })

    expect(result.status).toBe('word_not_in_lexicon')
    expect(result.hint?.detectedIn).toBe('aramaic')
    expect(result.hint?.message).toContain('Re-run with language=aramaic')
    // The answer is "not in Hebrew", not "here are its Aramaic verses".
    expect(result.verses).toEqual([])
  })

  it('accepts the A-prefix alias for Aramaic and reports the stored H-number', async () => {
    const fake = new FakeSupabase(allTables())
    const service = new LexicalCrossReferenceService({ client: fake })

    const result = await service.lookup({ strongsNumbers: ['A4430'], language: 'aramaic' })

    expect(result.status).toBe('ok')
    expect(result.word?.strongsNumber).toBe('H4430')
    expect(tablesTouched(fake)).toContain('aramaic_words')
  })

  it('rejects a Hebrew book filter on a Greek request', async () => {
    const service = new LexicalCrossReferenceService({ client: new FakeSupabase(allTables()) })

    await expect(
      service.lookup({ strongsNumbers: ['G3056'], language: 'greek', book: 'Genesis' }),
    ).rejects.toBeInstanceOf(LexicalCrossReferenceInputError)
  })

  it('rejects an Aramaic request scoped to a book with no Aramaic portion', async () => {
    const service = new LexicalCrossReferenceService({ client: new FakeSupabase(allTables()) })

    await expect(
      service.lookup({ strongsNumbers: ['H4430'], language: 'aramaic', book: 'Psalms' }),
    ).rejects.toBeInstanceOf(LexicalCrossReferenceInputError)
  })

  it('requires an explicit language for the reference+position axis', async () => {
    const service = new LexicalCrossReferenceService({ client: new FakeSupabase(allTables()) })

    await expect(
      service.lookup({ reference: 'Daniel 2:4', position: 1 }),
    ).rejects.toBeInstanceOf(LexicalCrossReferenceInputError)
  })

  it('chooses the most frequent homograph for a lemma and lists the others', async () => {
    const service = new LexicalCrossReferenceService({
      client: new FakeSupabase({
        greek_words: [
          greekWord('G3056', { lemma: 'λόγος', frequency: 330 }),
          greekWord('G3057', { lemma: 'λόγος', frequency: 5 }),
        ],
        greek_occurrences: [greekOccurrence('John', 1, 1, 1, 'G3056')],
      }),
    })

    const result = await service.lookup({ lemma: 'λόγος', language: 'greek' })

    expect(result.word?.strongsNumber).toBe('G3056')
    expect(result.word?.alternatives).toEqual([
      { strongsNumber: 'G3057', lemma: 'λόγος', frequency: 5 },
    ])
  })
})
