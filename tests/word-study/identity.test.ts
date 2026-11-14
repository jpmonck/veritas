import { describe, expect, it } from 'vitest'

import {
  normalizeWordForm,
  resolveWordStudyIdentity,
  WordStudyIdentityError,
  wordStudySortKey,
} from '@/lib/word-study/identity'
import { wordStudyInputFromEntry, type WordStudyEntry } from '@/lib/word-study/entry'

function storedEntry(overrides: Partial<WordStudyEntry>): WordStudyEntry {
  return {
    wordKey: 'lex:hebrew:H2617',
    kind: 'strongs',
    language: 'hebrew',
    strongsNumber: 'H2617',
    surfaceForm: 'חֶסֶד',
    lemma: 'חֶסֶד',
    transliteration: 'ḥesed',
    glossSnapshot: null,
    components: [],
    sortKey: 'hesed',
    favouritedAt: null,
    note: null,
    createdAt: '2026-11-14T00:00:00.000Z',
    updatedAt: '2026-11-14T00:00:00.000Z',
    ...overrides,
  }
}

describe('word study identity', () => {
  it('keys a Strong’s word by language and normalized number', () => {
    const identity = resolveWordStudyIdentity({
      language: 'hebrew',
      strongsNumber: 'h02617',
      surfaceForm: 'חֶסֶד',
      lemma: 'חֶסֶד',
      transliteration: 'ḥesed',
    })

    expect(identity.kind).toBe('strongs')
    expect(identity.strongsNumber).toBe('H2617')
    expect(identity.wordKey).toBe('lex:hebrew:H2617')
    expect(identity.sortKey).toBe('hesed')
  })

  it('keeps Hebrew H4430 and Aramaic H4430 apart', () => {
    const hebrew = resolveWordStudyIdentity({ language: 'hebrew', strongsNumber: 'H4430' })
    const aramaic = resolveWordStudyIdentity({ language: 'aramaic', strongsNumber: 'H4430' })
    expect(hebrew.wordKey).not.toBe(aramaic.wordKey)
    expect(hebrew.wordKey).toBe('lex:hebrew:H4430')
    expect(aramaic.wordKey).toBe('lex:aramaic:H4430')
  })

  it('gives a word with no Strong’s number a stable form identity', () => {
    const first = resolveWordStudyIdentity({
      language: 'hebrew',
      surfaceForm: '  עַל־פְּנֵי ',
      transliteration: 'al-pene',
    })
    const second = resolveWordStudyIdentity({
      language: 'hebrew',
      surfaceForm: 'עַל־פְּנֵי',
    })

    expect(first.strongsNumber).toBeNull()
    expect(first.kind).toBe('form')
    expect(first.wordKey).toBe(second.wordKey)
    expect(first.wordKey).toMatch(/^form:hebrew:/)
  })

  it('makes a strongs identity, a form identity and a fused identity all distinct', () => {
    const strongs = resolveWordStudyIdentity({
      language: 'hebrew',
      strongsNumber: 'H6440',
      surfaceForm: 'פָּנִים',
    })
    const form = resolveWordStudyIdentity({
      language: 'hebrew',
      surfaceForm: 'פָּנִים',
    })
    const fused = resolveWordStudyIdentity({
      language: 'hebrew',
      surfaceForm: 'עַל־פְּנֵי',
      components: [
        { strongsNumber: 'H5921' },
        { form: 'פְּנֵי' },
      ],
    })

    expect(new Set([strongs.wordKey, form.wordKey, fused.wordKey]).size).toBe(3)
    expect(fused.wordKey).toMatch(/^fused:hebrew:/)
    // Fusion order is written order, and it is part of the identity.
    const reversed = resolveWordStudyIdentity({
      language: 'hebrew',
      surfaceForm: 'עַל־פְּנֵי',
      components: [{ form: 'פְּנֵי' }, { strongsNumber: 'H5921' }],
    })
    expect(reversed.wordKey).not.toBe(fused.wordKey)
  })

  it('folds case, final sigma and presentation noise without stripping points', () => {
    expect(normalizeWordForm('  ΛΌΓΟΣ  ')).toBe('λόγοσ')
    expect(normalizeWordForm('λόγος,')).toBe('λόγοσ')
    expect(normalizeWordForm('λόγο\u200Bς')).toBe('λόγοσ')
    expect(normalizeWordForm('λόγος')).toBe('λόγοσ')
    // A pointed Hebrew form keeps its points: they can distinguish words.
    expect(normalizeWordForm('חֶסֶד')).toContain('ֶ')
  })

  it('sorts by transliteration, not native codepoints or Strong’s numbers', () => {
    expect(wordStudySortKey('ḥesed', 'חֶסֶד', 'H2617')).toBe('hesed')
    expect(wordStudySortKey('', 'חֶסֶד', 'H2617')).toBe('חֶסֶד')
    expect(wordStudySortKey('', '', 'H2617')).toBe('h2617')
  })

  it('refuses a malformed Strong’s number and an empty no-Strong’s form', () => {
    expect(() => resolveWordStudyIdentity({ language: 'greek', strongsNumber: '26' })).toThrow(
      WordStudyIdentityError,
    )
    expect(() => resolveWordStudyIdentity({ language: 'hebrew', surfaceForm: '   ' })).toThrow(
      WordStudyIdentityError,
    )
  })

  it('round-trips a stored entry back to the same key', () => {
    const entries: WordStudyEntry[] = [
      storedEntry({}),
      storedEntry({
        wordKey: 'form:hebrew:חֶסֶד',
        kind: 'form',
        strongsNumber: null,
      }),
      storedEntry({
        wordKey: 'fused:hebrew:עַל־פְּנֵי:h5921+פְּנֵי',
        kind: 'fused',
        strongsNumber: null,
        surfaceForm: 'עַל־פְּנֵי',
        components: [
          { form: '', strongsNumber: 'H5921' },
          { form: 'פְּנֵי', strongsNumber: null },
        ],
      }),
    ]

    for (const entry of entries) {
      const identity = resolveWordStudyIdentity(wordStudyInputFromEntry(entry))
      expect(identity.wordKey).toBe(entry.wordKey)
    }
  })
})
