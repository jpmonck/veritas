import { describe, expect, it } from 'vitest'

import { isSingleWordQuery } from '@/lib/lexicon/query'
import { WORD_POINTER_LIMIT, buildWordPointer } from '@/lib/services/lexicon-word-pointer'
import type { CrossLanguageSearch } from '@/lib/services/lexicon-cross-language'
import type { LexiconEntry, LexiconLanguage } from '@/lib/services/lexicon-catalog'

/**
 * The pointer on `/search` is a small, honest answer to one typed word.
 *
 * These tests pin the two things that keep it from becoming a catalogue: the
 * gate (only a whitespace-free token is looked up) and the cap (three matches,
 * in the cross-language display order). The Latin case is the reported defect,
 * so its uncurated shape is checked here and its label is checked in the
 * component test.
 */

function word(
  language: LexiconLanguage,
  strongsNumber: string,
  lemma: string,
  extra: Partial<LexiconEntry> = {},
): LexiconEntry {
  return {
    language,
    strongsNumber,
    lemma,
    transliteration: lemma,
    phonetic: '',
    definition: '',
    partOfSpeech: '',
    frequency: 1,
    semanticDomain: [],
    ...extra,
  }
}

function outcome(groups: CrossLanguageSearch['groups'], failed: LexiconLanguage[] = []): CrossLanguageSearch {
  return {
    groups,
    searched: groups.map((group) => group.language),
    failed,
    crossLanguage: groups.some(
      (group, index) => index > 0 && group.words.length > 0,
    ),
    otherLimit: 10,
  }
}

describe('only a single typed word is a lookup', () => {
  it('accepts a whitespace-free token', () => {
    expect(isSingleWordQuery('Laudem')).toBe(true)
    expect(isSingleWordQuery('  love  ')).toBe(true)
    expect(isSingleWordQuery('H7225')).toBe(true)
    expect(isSingleWordQuery('λόγος')).toBe(true)
  })

  it('rejects a passage, a phrase, a question and an empty query', () => {
    expect(isSingleWordQuery('the good shepherd')).toBe(false)
    expect(isSingleWordQuery('John 3:16')).toBe(false)
    expect(isSingleWordQuery('')).toBe(false)
    expect(isSingleWordQuery('   ')).toBe(false)
  })

  it('normalises the way the catalogue does, so a phrase cannot pass as one word', () => {
    // `cleanLexiconQuery` turns the comma into a token boundary; the pointer
    // must not present the two-word result as a single word's entry.
    expect(isSingleWordQuery('love,joy')).toBe(false)
    expect(isSingleWordQuery("b'reshit")).toBe(true)
  })
})

describe('the pointer is a pointer, not a catalogue', () => {
  it('keeps the cross-language display order and stops at three matches', () => {
    const pointer = buildWordPointer(
      outcome([
        {
          language: 'greek',
          words: [
            word('greek', 'G26', 'ἀγάπη', { definition: 'love' }),
            word('greek', 'G25', 'ἀγαπάω', { definition: 'to love' }),
          ],
        },
        { language: 'hebrew', words: [word('hebrew', 'H157', 'אָהֵב', { definition: 'to love' })] },
        {
          language: 'latin',
          words: [word('latin', 'L11326', 'laudem', { curated: false })],
        },
      ]),
    )

    expect(WORD_POINTER_LIMIT).toBe(3)
    expect(pointer.matches.map((match) => match.strongsNumber)).toEqual(['G26', 'G25', 'H157'])
  })

  it('keeps the searched and failed languages so a miss can be stated precisely', () => {
    const pointer = buildWordPointer(outcome([{ language: 'greek', words: [] }], ['hebrew']))
    expect(pointer.matches).toEqual([])
    expect(pointer.searched).toEqual(['greek'])
    expect(pointer.failed).toEqual(['hebrew'])
  })

  it('marks a non-Latin entry as neither curated nor uncurated', () => {
    const pointer = buildWordPointer(
      outcome([{ language: 'greek', words: [word('greek', 'G26', 'ἀγάπη', { definition: 'love' })] }]),
    )
    expect(pointer.matches[0].curated).toBeNull()
    expect(pointer.matches[0].latin).toBeNull()
  })
})

describe('an uncurated Latin form carries the stored analysis, not an invented gloss', () => {
  it('keeps curated false and the Whitaker reading the entry already carries', () => {
    const pointer = buildWordPointer(
      outcome([
        {
          language: 'latin',
          words: [
            word('latin', 'L11326', 'laudem', {
              curated: false,
              definition: '',
              latin: {
                form: 'laudem',
                readings: [
                  {
                    lemma: 'laus',
                    partOfSpeech: 'noun',
                    gloss: 'praise, glory',
                    parse: 'accusative singular feminine',
                    via: 'direct',
                  },
                ],
                source: "Whitaker's Words",
                attribution: 'Public domain',
                licence: 'Public domain',
                sourceUrl: 'https://example.invalid',
              },
            }),
          ],
        },
      ]),
    )

    const [match] = pointer.matches
    expect(match.language).toBe('latin')
    expect(match.curated).toBe(false)
    expect(match.definition).toBe('')
    expect(match.latin).toEqual({
      lemma: 'laus',
      gloss: 'praise, glory',
      parse: 'accusative singular feminine',
    })
  })

  it('leaves a curated Latin entry on its stored Veritas gloss', () => {
    const pointer = buildWordPointer(
      outcome([
        {
          language: 'latin',
          words: [
            word('latin', 'L0001', 'verbum', {
              curated: true,
              definition: 'a word',
            }),
          ],
        },
      ]),
    )
    expect(pointer.matches[0].curated).toBe(true)
    expect(pointer.matches[0].definition).toBe('a word')
    expect(pointer.matches[0].latin).toBeNull()
  })

  it('does not invent a reading when Whitaker could not read the form', () => {
    const pointer = buildWordPointer(
      outcome([
        {
          language: 'latin',
          words: [
            word('latin', 'L99999', 'xyz', {
              curated: false,
              definition: '',
              latin: {
                form: 'xyz',
                readings: [],
                source: "Whitaker's Words",
                attribution: 'Public domain',
                licence: 'Public domain',
                sourceUrl: 'https://example.invalid',
              },
            }),
          ],
        },
      ]),
    )
    expect(pointer.matches[0].latin).toBeNull()
    expect(pointer.matches[0].definition).toBe('')
  })
})
