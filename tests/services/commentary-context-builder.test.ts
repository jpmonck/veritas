import { describe, expect, it } from 'vitest'
import { CommentaryContextBuilder } from '@/lib/services/commentary-context-builder'
import { parseVerseReference } from '@/lib/utils/verse-parser'
import type { OriginalLanguageWord, PredictiveExegesisResult } from '@/lib/schemas/theological'
import type { LexicalHighlight } from '@/lib/types/commentary'

/**
 * `build()` needs a database and provider APIs, so it is not tested here. The
 * pure mappers that feed it are: they are where the `lemma` field was dropped
 * and where lexical entries are merged.
 *
 * The builder's constructor creates provider clients; the prototype is enough
 * for these methods.
 */
type BuilderInternals = {
  buildLexicalHighlights(words: OriginalLanguageWord[]): LexicalHighlight[]
  deriveConceptTerm(
    predictive: PredictiveExegesisResult | null,
    highlights: LexicalHighlight[],
  ): string | null
  expandReferences(parsed: ReturnType<typeof parseVerseReference>): string[]
  normalizeFingerprintRows(rows: any[]): any[]
  aggregateRows(rows: any[]): any
  buildLanguageSummaries(rows: any[]): Record<string, any>
}

const internals = Object.create(CommentaryContextBuilder.prototype) as BuilderInternals

function originalWord(overrides: Partial<OriginalLanguageWord> = {}): OriginalLanguageWord {
  return {
    word: 'λόγος',
    originalLanguage: 'greek',
    transliteration: 'logos',
    definition: 'word, speech, reason',
    ...overrides,
  }
}

describe('buildLexicalHighlights', () => {
  it('keeps the dictionary lemma when the inflected form differs', () => {
    // Regression: the database mappers wrote `word: item.form || item.lemma`
    // and dropped the lemma, so every caller reading `word.lemma` got
    // undefined. The lexical highlight is one of those callers.
    const [highlight] = internals.buildLexicalHighlights([
      originalWord({
        word: 'λόγον',
        lemma: 'λόγος',
        transliteration: 'logon',
        strongsNumber: 'G3056',
      }),
    ])

    expect(highlight).toMatchObject({
      word: 'λόγον',
      lemma: 'λόγος',
      strongsNumber: 'G3056',
      language: 'greek',
    })
  })

  it('falls back to the form when no lemma was supplied', () => {
    const [highlight] = internals.buildLexicalHighlights([
      originalWord({ word: 'λόγος', lemma: undefined }),
    ])

    expect(highlight?.lemma).toBe('λόγος')
  })

  it('merges duplicate Strong\'s entries without losing domains or frequency', () => {
    const highlights = internals.buildLexicalHighlights([
      originalWord({
        word: 'λόγον',
        lemma: 'λόγος',
        strongsNumber: 'G3056',
        definition: 'word, speech',
        semanticDomains: ['speech'],
        bhsaClauseDomains: ['Predicate'],
        frequency: 330,
      }),
      originalWord({
        word: 'λόγος',
        lemma: 'λόγος',
        strongsNumber: 'G3056',
        definition: '',
        semanticDomains: ['reason', 'speech'],
        bhsaClauseDomains: ['Subject'],
        frequency: 10,
      }),
    ])

    expect(highlights).toHaveLength(1)
    expect(highlights[0]).toMatchObject({
      key: 'G3056',
      semanticDomains: ['speech', 'reason'],
      clauseDomains: ['Predicate', 'Subject'],
      frequency: 330,
      definition: 'word, speech',
    })
  })

  it('keys entries without a Strong\'s number by language, form and transliteration', () => {
    const [highlight] = internals.buildLexicalHighlights([
      originalWord({ word: 'ἀγάπη', lemma: 'ἀγάπη', strongsNumber: undefined, transliteration: 'agapē' }),
    ])

    expect(highlight?.key).toBe('greek:ἀγάπη:agapē')
    expect(highlight?.strongsNumber).toBeNull()
  })

  it('caps the list at twelve highlights', () => {
    const words = Array.from({ length: 13 }, (_, index) =>
      originalWord({ strongsNumber: `G${index}`, word: `word-${index}` }),
    )

    expect(internals.buildLexicalHighlights(words)).toHaveLength(12)
  })

  it('returns an empty list for empty or non-array input', () => {
    expect(internals.buildLexicalHighlights([])).toEqual([])
    expect(
      internals.buildLexicalHighlights(null as unknown as OriginalLanguageWord[]),
    ).toEqual([])
  })
})

describe('deriveConceptTerm', () => {
  const highlight = (overrides: Partial<LexicalHighlight> = {}): LexicalHighlight => ({
    key: 'G3056',
    word: 'λόγος',
    lemma: 'λόγος',
    language: 'greek',
    semanticDomains: [],
    clauseDomains: [],
    ...overrides,
  })

  it('prefers a predictive focus label of at least three characters', () => {
    const predictive = {
      focusAreas: [{ label: 'Covenant' }],
    } as unknown as PredictiveExegesisResult

    expect(internals.deriveConceptTerm(predictive, [highlight()])).toBe('Covenant')
  })

  it('ignores a focus label too short to be a concept', () => {
    const predictive = {
      focusAreas: [{ label: 'ab' }],
    } as unknown as PredictiveExegesisResult

    expect(
      internals.deriveConceptTerm(predictive, [highlight({ semanticDomains: ['speech'] })]),
    ).toBe('speech')
  })

  it('falls back to the first semantic domain, then the first lemma, then null', () => {
    expect(
      internals.deriveConceptTerm(null, [highlight({ semanticDomains: ['speech'] })]),
    ).toBe('speech')
    expect(internals.deriveConceptTerm(null, [highlight({ semanticDomains: [], lemma: 'λόγος' })])).toBe(
      'λόγος',
    )
    expect(internals.deriveConceptTerm(null, [])).toBeNull()
  })
})

describe('expandReferences', () => {
  it('keeps a single verse as one reference', () => {
    expect(internals.expandReferences(parseVerseReference('John 1:1'))).toEqual(['John 1:1'])
  })

  it('expands a verse range into one reference per verse', () => {
    expect(internals.expandReferences(parseVerseReference('John 1:1-3'))).toEqual([
      'John 1:1',
      'John 1:2',
      'John 1:3',
    ])
  })

  it('does not expand a one-verse range into two references', () => {
    expect(internals.expandReferences(parseVerseReference('John 1:1-1'))).toEqual(['John 1:1-1'])
  })

  it('returns nothing for an unparseable reference', () => {
    expect(internals.expandReferences(null)).toEqual([])
  })
})

describe('fingerprint normalization and aggregation', () => {
  it('coerces absent metric fields to zero/defaults', () => {
    const [row] = internals.normalizeFingerprintRows([
      { book: 'John', language: 'greek', metrics: { tokenCount: '12' } },
    ])

    expect(row).toEqual({
      book: 'John',
      language: 'greek',
      metrics: {
        tokenCount: 12,
        uniqueLemmas: 0,
        hapaxCount: 0,
        lexicalDensity: 0,
        averageSignificance: 0,
        clauseDomainDistribution: {},
        phraseFunctions: [],
        contextTags: [],
        morphCodes: [],
      },
    })
  })

  it('sums counts, averages densities and ranks the top domains', () => {
    const rows = internals.normalizeFingerprintRows([
      {
        book: 'John',
        language: 'greek',
        metrics: {
          tokenCount: 10,
          uniqueLemmas: 5,
          hapaxCount: 1,
          lexicalDensity: 0.5,
          averageSignificance: 0.4,
          clauseDomainDistribution: { Predicate: 2, Subject: 1 },
          phraseFunctions: ['Predicate'],
          contextTags: ['narrative'],
          morphCodes: ['V-3AAI-S'],
        },
      },
      {
        book: '1 John',
        language: 'greek',
        metrics: {
          tokenCount: 20,
          uniqueLemmas: 8,
          hapaxCount: 2,
          lexicalDensity: 0.7,
          averageSignificance: 0.6,
          clauseDomainDistribution: { Predicate: 1, Object: 3 },
          phraseFunctions: ['Predicate', 'Complement'],
          contextTags: ['narrative', 'epistle'],
          morphCodes: ['N-NSM'],
        },
      },
    ])

    expect(internals.aggregateRows(rows)).toEqual({
      tokenCount: 30,
      uniqueLemmas: 13,
      hapaxCount: 3,
      lexicalDensity: 0.6,
      averageSignificance: 0.5,
      topClauseDomains: ['Predicate', 'Object', 'Subject'],
      topPhraseFunctions: ['Predicate', 'Complement'],
      topContextTags: ['narrative', 'epistle'],
      topMorphCodes: ['V-3AAI-S', 'N-NSM'],
    })
  })

  it('returns an empty summary for no rows', () => {
    expect(internals.aggregateRows([])).toEqual({})
  })

  it('groups language summaries by language', () => {
    const rows = internals.normalizeFingerprintRows([
      { book: 'John', language: 'greek', metrics: { tokenCount: 10 } },
      { book: '1 John', language: 'greek', metrics: { tokenCount: 20 } },
      { book: 'Genesis', language: 'hebrew', metrics: { tokenCount: 7 } },
    ])

    const summaries = internals.buildLanguageSummaries(rows)
    expect(Object.keys(summaries).sort()).toEqual(['greek', 'hebrew'])
    expect(summaries.greek.tokenCount).toBe(30)
    expect(summaries.hebrew.tokenCount).toBe(7)
  })
})
