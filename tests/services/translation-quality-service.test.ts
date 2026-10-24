import { describe, expect, it } from 'vitest'
import { TranslationQualityService } from '@/lib/services/translation-quality-service'
import type { OriginalLanguageWord } from '@/lib/schemas/theological'
import type { TranslationQualitySummary } from '@/lib/types/translation-quality'

/**
 * The service's constructor throws without Supabase credentials and every
 * public method persists or fetches. The scoring pipeline itself is pure, so
 * borrow the prototype and exercise it directly.
 */
type Heuristics = {
  translationHash: string
  readability: number
  lexicalCoverage: number
  connectorsDensity: number
  doctrinalSignals: number
}

type QualityInternals = {
  computeHeuristics(text: string, lexical: OriginalLanguageWord[]): Heuristics
  mergeAssessmentWithHeuristics(
    assessment: { report: Record<string, any> },
    heuristics: Heuristics,
  ): Record<string, any>
  enrichSummary(
    summary: Partial<TranslationQualitySummary>,
    heuristics: Heuristics,
    fromCache: boolean,
  ): TranslationQualitySummary
  parseAiJson(content: string): Record<string, any> | null
  mapRowToReport(row: Record<string, any>, cached: boolean): Record<string, any>
}

const internals = Object.create(TranslationQualityService.prototype) as QualityInternals

function heuristics(overrides: Partial<Heuristics> = {}): Heuristics {
  return {
    translationHash: 'f'.repeat(64),
    readability: 60,
    lexicalCoverage: 70,
    connectorsDensity: 65,
    doctrinalSignals: 80,
    ...overrides,
  }
}

function lexicalWord(overrides: Partial<OriginalLanguageWord> = {}): OriginalLanguageWord {
  return {
    word: 'λόγος',
    originalLanguage: 'greek',
    transliteration: 'logos',
    definition: 'word, speech, reason',
    ...overrides,
  }
}

describe('computeHeuristics', () => {
  const text =
    'In the beginning was the Word, and the Word was with God, and the Word was God.'

  it('hashes the translated text deterministically', () => {
    const first = internals.computeHeuristics(text, [])
    const second = internals.computeHeuristics(text, [])

    expect(first.translationHash).toBe(second.translationHash)
    expect(first.translationHash).toMatch(/^[0-9a-f]{64}$/)
    expect(internals.computeHeuristics(`${text} Amen.`, []).translationHash).not.toBe(
      first.translationHash,
    )
  })

  it('returns every signal inside its advertised range', () => {
    const result = internals.computeHeuristics(text, [lexicalWord()])

    expect(result.readability).toBeGreaterThanOrEqual(0)
    expect(result.readability).toBeLessThanOrEqual(100)
    expect(result.lexicalCoverage).toBeGreaterThanOrEqual(0)
    expect(result.lexicalCoverage).toBeLessThanOrEqual(100)
    expect(result.connectorsDensity).toBeGreaterThanOrEqual(0)
    expect(result.connectorsDensity).toBeLessThanOrEqual(100)
    expect(result.doctrinalSignals).toBeGreaterThanOrEqual(30)
    expect(result.doctrinalSignals).toBeLessThanOrEqual(95)
  })

  it('scores lexical coverage above the no-lexicon default when the keyword appears', () => {
    const withLexicon = internals.computeHeuristics(text, [lexicalWord()])
    const withoutLexicon = internals.computeHeuristics(text, [])

    expect(withoutLexicon.lexicalCoverage).toBe(60)
    expect(withLexicon.lexicalCoverage).toBeGreaterThan(withoutLexicon.lexicalCoverage)
  })

  it('caps doctrinal signals at 95 rather than 100', () => {
    const saturated =
      'God Christ Lord Spirit faith love grace sin salvation covenant kingdom holy justice mercy repent believe eternal.'
    expect(internals.computeHeuristics(saturated, [lexicalWord()]).doctrinalSignals).toBe(95)
  })

  it('handles empty text without NaN', () => {
    const result = internals.computeHeuristics('', [])
    expect(Number.isFinite(result.readability)).toBe(true)
    expect(Number.isFinite(result.lexicalCoverage)).toBe(true)
    expect(Number.isFinite(result.connectorsDensity)).toBe(true)
    expect(Number.isFinite(result.doctrinalSignals)).toBe(true)
  })
})

describe('mergeAssessmentWithHeuristics', () => {
  it('uses the heuristics when the AI response omits every score', () => {
    const merged = internals.mergeAssessmentWithHeuristics({ report: {} }, heuristics())

    expect(merged).toMatchObject({
      overallScore: 69, // (70 + 65 + 80 + 60) / 4
      lexicalScore: 70,
      discourseScore: 65,
      doctrinalScore: 80,
      readabilityScore: 60,
      status: 'completed',
      reviewer: 'automated-evaluator',
    })
  })

  it('blends an AI readability score 70/30 with the heuristic', () => {
    const merged = internals.mergeAssessmentWithHeuristics(
      { report: { readabilityScore: 0.9 } },
      heuristics({ readability: 60 }),
    )

    expect(merged.readabilityScore).toBe(81) // 90*0.7 + 60*0.3
  })

  it('accepts ratio scores from 0 to 1 and clamps percentages to 0..100', () => {
    expect(
      internals.mergeAssessmentWithHeuristics({ report: { lexicalScore: 0.42 } }, heuristics())
        .lexicalScore,
    ).toBe(42)
    expect(
      internals.mergeAssessmentWithHeuristics({ report: { lexicalScore: 250 } }, heuristics())
        .lexicalScore,
    ).toBe(100)
    expect(
      internals.mergeAssessmentWithHeuristics({ report: { discourseScore: -10 } }, heuristics())
        .discourseScore,
    ).toBe(0)
  })

  it('builds a headline when the AI summary is missing', () => {
    const merged = internals.mergeAssessmentWithHeuristics(
      { report: {} },
      heuristics({ lexicalCoverage: 70, connectorsDensity: 70, doctrinalSignals: 70, readability: 70 }),
    )

    expect(merged.qaSummary.headline).toBe('Solid translation requiring attention to select areas')
  })

  it('normalizes absent issue arrays to empty arrays', () => {
    const merged = internals.mergeAssessmentWithHeuristics(
      { report: { lexicalIssues: 'not an array' } },
      heuristics(),
    )

    expect(merged.lexicalIssues).toEqual([])
    expect(merged.discourseIssues).toEqual([])
    expect(merged.doctrinalIssues).toEqual([])
    expect(merged.readabilityNotes).toEqual([])
  })
})

describe('enrichSummary', () => {
  it('adds a risk when lexical coverage is low and the AI found none', () => {
    const summary = internals.enrichSummary({}, heuristics({ lexicalCoverage: 50 }), false)

    expect(summary.risks).toContain('Lexical coverage signal indicates potential gloss omission.')
    expect(summary.heuristics?.lexicalCoverage).toBe(50)
    expect(summary.metadata).toEqual({ cachedResponse: false })
  })

  it('adds a recommendation when doctrinal signals are low', () => {
    const summary = internals.enrichSummary({}, heuristics({ doctrinalSignals: 40 }), false)
    expect(summary.recommendations).toContain(
      'Review doctrinal terminology to ensure theological clarity.',
    )
  })

  it('keeps the AI headline and lists, and marks a cached response', () => {
    const summary = internals.enrichSummary(
      {
        headline: 'Custom headline',
        strengths: ['clear'],
        risks: ['already noted'],
        recommendations: ['already recommended'],
        notableLexemes: [{ lemma: 'λόγος', note: 'Logos' }],
      },
      heuristics({ lexicalCoverage: 20, doctrinalSignals: 20 }),
      true,
    )

    expect(summary.headline).toBe('Custom headline')
    expect(summary.strengths).toEqual(['clear'])
    expect(summary.risks).toEqual(['already noted'])
    expect(summary.recommendations).toEqual(['already recommended'])
    expect(summary.metadata).toEqual({ cachedResponse: true })
  })

  it('falls back to the headline for the coverage band', () => {
    const summary = internals.enrichSummary({}, heuristics({ lexicalCoverage: 80 }), false)
    expect(summary.headline).toBe('Strong translation with minor refinements suggested')
  })
})

describe('parseAiJson', () => {
  it('parses a bare JSON object', () => {
    expect(internals.parseAiJson('{"score": 80}')).toEqual({ score: 80 })
  })

  it('parses a fenced JSON block', () => {
    expect(internals.parseAiJson('```json\n{"score": 81}\n```')).toEqual({ score: 81 })
  })

  it('finds JSON embedded in prose', () => {
    expect(internals.parseAiJson('Here is the assessment: {"score": 82} — hope it helps')).toEqual({
      score: 82,
    })
  })

  it('returns null for empty or unparseable content', () => {
    expect(internals.parseAiJson('')).toBeNull()
    expect(internals.parseAiJson('no json here')).toBeNull()
  })
})

describe('mapRowToReport', () => {
  const row = {
    id: 'report-1',
    cached_translation_id: 'cache-1',
    reference: 'John 1:1',
    source_language: 'greek',
    ui_language: 'en',
    translation_style: 'literary',
    generation_mode: 'ai',
    overall_score: 82.6,
    lexical_score: 80.2,
    discourse_score: 70.5,
    doctrinal_score: 90.4,
    readability_score: 60.1,
    qa_summary: {
      headline: 'Strong',
      strengths: ['clear'],
      heuristics: {
        lexicalCoverage: 80,
        readability: 60,
        connectorsDensity: 70,
        doctrinalSignals: 90,
        translationHash: 'a'.repeat(64),
      },
    },
    lexical_issues: ['minor'],
    discourse_issues: [],
    doctrinal_issues: [],
    readability_notes: [],
    status: 'completed',
    reviewer: 'human',
    reviewer_notes: 'checked',
    created_at: '2026-01-01T00:00:00.000Z',
    updated_at: '2026-01-02T00:00:00.000Z',
  }

  it('maps snake_case rows to the camelCase report and keeps the heuristics hash', () => {
    const report = internals.mapRowToReport(row, false)

    expect(report).toMatchObject({
      id: 'report-1',
      cachedTranslationId: 'cache-1',
      reference: 'John 1:1',
      sourceLanguage: 'greek',
      overallScore: 83,
      lexicalScore: 80,
      translationHash: 'a'.repeat(64),
      cached: false,
    })
    expect(report.qaSummary.metadata).toEqual({ cachedResponse: false })
  })

  it('falls back to the legacy summary.hash key when heuristics have no hash', () => {
    const report = internals.mapRowToReport(
      { ...row, qa_summary: { headline: 'Strong', hash: 'legacy-hash' } },
      true,
    )

    expect(report.translationHash).toBe('legacy-hash')
    expect(report.cached).toBe(true)
  })

  it('never reads the snake_case translation_hash key nothing writes', () => {
    const report = internals.mapRowToReport(
      {
        ...row,
        qa_summary: { headline: 'Strong', translation_hash: 'dead-key' },
      },
      false,
    )

    expect(report.translationHash).toBeUndefined()
  })
})
