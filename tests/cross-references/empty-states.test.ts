/**
 * The two empty states, and the failures that must not look like either.
 *
 * `no_cross_references` means the corpus was searched and there is nothing
 * else. `occurrence_not_linked` means we never had a searchable word at all.
 * Before this feature, both produced an empty array, which is why a reader
 * could not tell "no parallels" from "never linked".
 */
import { describe, expect, it } from 'vitest'
import {
  LexicalCrossReferenceService,
  LexicalCrossReferenceUnavailableError,
} from '@/lib/services/lexical-cross-references'
import { FakeSupabase } from './fake-supabase'
import { hebrewOccurrence, hebrewWord } from './fixtures'

function hebrewClient(occurrences: Record<string, unknown>[]) {
  return new FakeSupabase({
    hebrew_words: [hebrewWord('H7225')],
    hebrew_occurrences: occurrences,
  })
}

describe('lexical empty states', () => {
  it('says no_cross_references when the word is linked but the corpus has no occurrence of it', async () => {
    const service = new LexicalCrossReferenceService({ client: hebrewClient([]) })

    const result = await service.lookup({ strongsNumbers: ['H7225'], language: 'hebrew' })

    expect(result.status).toBe('no_cross_references')
    expect(result.reason).toBe('no_occurrences')
    expect(result.word?.strongsNumber).toBe('H7225')
    expect(result.verses).toEqual([])
    expect(result.cap.totalOccurrences).toBe(0)
    expect(result.cap.message).toBeNull()
    expect(result.message).toContain('The word exists; the evidence does not.')
  })

  it('says no_cross_references when the only occurrence is the anchor verse', async () => {
    const service = new LexicalCrossReferenceService({
      client: hebrewClient([hebrewOccurrence('Genesis', 1, 1, 1, 'h-H7225')]),
    })

    const result = await service.lookup({
      strongsNumbers: ['H7225'],
      language: 'hebrew',
      reference: 'Genesis 1:1',
    })

    expect(result.status).toBe('no_cross_references')
    expect(result.reason).toBe('only_anchor_verse')
    expect(result.verses).toEqual([])
    expect(result.message).toContain('which was excluded')
    expect(result.coverage.anchor).toMatchObject({ reference: 'Genesis 1:1', occurrences: 1 })
  })

  it('says occurrence_not_linked when the Hebrew row has no hebrew_word_id', async () => {
    const service = new LexicalCrossReferenceService({
      client: hebrewClient([
        hebrewOccurrence('Genesis', 1, 1, 1, 'h-H7225'),
        hebrewOccurrence('Genesis', 1, 1, 3, null), // fused preposition + pronominal form
      ]),
    })

    const result = await service.lookup({
      reference: 'Genesis 1:1',
      position: 3,
      language: 'hebrew',
    })

    expect(result.status).toBe('occurrence_not_linked')
    expect(result.reason).toBe('hebrew_occurrence_without_link')
    expect(result.status).not.toBe('no_cross_references')
    expect(result.word).toBeNull()
    expect(result.verses).toEqual([])
    expect(result.message).toContain('no lexicon link')
    expect(result.message).toContain('missing corpus linkage, not an absence of parallels')
    // The linkage block makes the gap visible even though the answer is a miss:
    // one of the two words in the verse cannot be searched.
    expect(result.coverage.anchor).toMatchObject({
      reference: 'Genesis 1:1',
      occurrences: 2,
      linked: 1,
      unlinked: 1,
    })
  })

  it('says occurrence_not_found when nothing is stored at that position', async () => {
    const service = new LexicalCrossReferenceService({
      client: hebrewClient([hebrewOccurrence('Genesis', 1, 1, 1, 'h-H7225')]),
    })

    const result = await service.lookup({
      reference: 'Genesis 1:1',
      position: 9,
      language: 'hebrew',
    })

    expect(result.status).toBe('occurrence_not_found')
    expect(result.reason).toBe('no_occurrence_at_position')
    expect(result.message).toContain('position 9')
  })

  it('says word_not_in_lexicon when the Strong’s number is not in that language’s lexicon', async () => {
    const service = new LexicalCrossReferenceService({
      client: new FakeSupabase({ hebrew_words: [], hebrew_occurrences: [] }),
    })

    const result = await service.lookup({ strongsNumbers: ['H9999'], language: 'hebrew' })

    expect(result.status).toBe('word_not_in_lexicon')
    expect(result.reason).not.toBe('no_occurrences')
    expect(result.words).toEqual([])
    expect(result.word).toBeNull()
    expect(result.message).toContain('not in the hebrew lexicon')
  })

  it('resolves a linked occurrence to its word and cites the other verses', async () => {
    const service = new LexicalCrossReferenceService({
      client: hebrewClient([
        hebrewOccurrence('Genesis', 1, 1, 1, 'h-H7225'),
        hebrewOccurrence('Genesis', 1, 2, 1, 'h-H7225'),
        hebrewOccurrence('Psalms', 111, 10, 1, 'h-H7225'),
      ]),
    })

    const result = await service.lookup({
      reference: 'Genesis 1:1',
      position: 1,
      language: 'hebrew',
    })

    expect(result.status).toBe('ok')
    expect(result.word?.strongsNumber).toBe('H7225')
    expect(result.verses.map((verse) => verse.reference)).toEqual([
      'Genesis 1:2',
      'Psalms 111:10',
    ])
  })

  it('throws instead of returning an empty list when the database fails', async () => {
    const fake = hebrewClient([hebrewOccurrence('Genesis', 1, 1, 1, 'h-H7225')])
    fake.errors.hebrew_occurrences = 'connection reset by peer'
    const service = new LexicalCrossReferenceService({ client: fake })

    await expect(
      service.lookup({ strongsNumbers: ['H7225'], language: 'hebrew' }),
    ).rejects.toBeInstanceOf(LexicalCrossReferenceUnavailableError)
  })

  it('throws when the client is not configured at all', async () => {
    const service = new LexicalCrossReferenceService({ client: null })

    await expect(
      service.lookup({ strongsNumbers: ['H7225'], language: 'hebrew' }),
    ).rejects.toBeInstanceOf(LexicalCrossReferenceUnavailableError)
  })
})
