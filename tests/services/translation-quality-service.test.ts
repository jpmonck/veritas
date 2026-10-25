import { describe, expect, it } from 'vitest'
import { TranslationQualityService } from '@/lib/services/translation-quality-service'
import type { OriginalLanguageWord } from '@/lib/schemas/theological'
import type { TranslationQualitySummary } from '@/lib/types/translation-quality'

/**
 * The service's constructor throws without Supabase credentials and every
 * public method persists or fetches. The scoring pipeline itself is pure, so
 * borrow the prototype and exercise it directly.
 */
type Signals = {
  translationHash: string
  readability: number | null
  lexicalCoverage: number | null
  connectorsDensity: number | null
  doctrinalSignals: number | null
}

type QualityInternals = {
  computeSignals(text: string, lexical: OriginalLanguageWord[]): Signals
  buildReportCore(
    assessment: { report: Record<string, any>; modelUsed: boolean },
    computed: Signals,
    fromCache: boolean,
  ): Record<string, any>
  enrichSummary(
    summary: Partial<TranslationQualitySummary>,
    computed: Signals,
    fromCache: boolean,
    modelUsed: boolean,
  ): TranslationQualitySummary
  parseAiJson(content: string): Record<string, any> | null
  mapRowToReport(row: Record<string, any>, cached: boolean): Record<string, any>
  buildPersistPayload(
    target: Record<string, any>,
    core: Record<string, any>,
    summary: TranslationQualitySummary,
    translationHash: string,
  ): Record<string, any>
}

const internals = Object.create(TranslationQualityService.prototype) as QualityInternals

function signals(overrides: Partial<Signals> = {}): Signals {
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

const SAMPLE =
  'In the beginning was the Word, and the Word was with God, and the Word was God.'

const V2_ROW = {
  id: 'report-2',
  cached_translation_id: null,
  reference: 'John 1:1',
  source_language: 'greek',
  ui_language: 'en',
  translation_style: 'literary',
  generation_mode: 'ai',
  overall_score: null,
  lexical_score: null,
  discourse_score: null,
  doctrinal_score: null,
  readability_score: null,
  qa_summary: {
    reportVersion: 2,
    headline: 'Observations from the model',
    strengths: ['clear'],
    risks: ['risk'],
    recommendations: ['rec'],
    notableLexemes: [],
    heuristics: {
      lexicalCoverage: 70,
      connectorsDensity: 65,
      doctrinalSignals: 80,
      readability: 60,
      translationHash: 'a'.repeat(64),
    },
    metadata: { cachedResponse: false, provenance: 'model-opinion' },
  },
  lexical_issues: ['minor'],
  discourse_issues: [],
  doctrinal_issues: [],
  readability_notes: [],
  status: 'completed',
  reviewer: 'automated-evaluator',
  reviewer_notes: 'checked',
  created_at: '2026-01-01T00:00:00.000Z',
  updated_at: '2026-01-02T00:00:00.000Z',
}

describe('computeSignals', () => {
  it('hashes the translated text deterministically', () => {
    const first = internals.computeSignals(SAMPLE, [])
    const second = internals.computeSignals(SAMPLE, [])

    expect(first.translationHash).toBe(second.translationHash)
    expect(first.translationHash).toMatch(/^[0-9a-f]{64}$/)
    expect(internals.computeSignals(`${SAMPLE} Amen.`, []).translationHash).not.toBe(
      first.translationHash,
    )
  })

  it('returns every computed signal inside 0..100 and never a defaults-only result', () => {
    const result = internals.computeSignals(SAMPLE, [lexicalWord()])

    for (const value of [
      result.readability,
      result.lexicalCoverage,
      result.connectorsDensity,
      result.doctrinalSignals,
    ]) {
      expect(value).not.toBeNull()
      expect(value).toBeGreaterThanOrEqual(0)
      expect(value).toBeLessThanOrEqual(100)
    }
  })

  it('reports lexical coverage as absent when there is no lexicon, instead of inventing 60', () => {
    expect(internals.computeSignals(SAMPLE, []).lexicalCoverage).toBeNull()
  })

  it('reports lexical coverage as absent when no keyword can be extracted', () => {
    const noLatin = lexicalWord({ definition: 'λόγος', transliteration: '', word: 'λόγος' })
    expect(internals.computeSignals(SAMPLE, [noLatin]).lexicalCoverage).toBeNull()
  })

  it('fails when the keyword is not in the translation (real coverage, not a constant)', () => {
    expect(internals.computeSignals(SAMPLE, [lexicalWord()]).lexicalCoverage).toBe(100)
    expect(
      internals.computeSignals(SAMPLE, [lexicalWord({ definition: 'fish' })]).lexicalCoverage,
    ).toBe(0)
  })

  it('computes connector share as a real percentage of tokens', () => {
    expect(internals.computeSignals('and and cat', []).connectorsDensity).toBe(67)
    expect(internals.computeSignals('The cat sat.', []).connectorsDensity).toBe(0)
    expect(internals.computeSignals('', []).connectorsDensity).toBeNull()
  })

  it('computes theological term presence with reachable 0 and 100 bounds', () => {
    const saturated =
      'God Christ Lord Spirit faith love grace sin salvation covenant kingdom holy justice mercy repent believe eternal.'
    expect(internals.computeSignals(saturated, []).doctrinalSignals).toBe(100)
    expect(internals.computeSignals('The cat sat.', []).doctrinalSignals).toBe(0)
    expect(internals.computeSignals('', []).doctrinalSignals).toBeNull()
  })

  it('reports readability as absent for empty text and varies with the text', () => {
    expect(internals.computeSignals('', []).readability).toBeNull()
    const simple = internals.computeSignals('The cat sat.', []).readability
    const hard = internals.computeSignals(
      'Extraordinarily complicated theological terminology characteristically necessitates comprehensive reconsideration.',
      [],
    ).readability

    expect(simple).toBe(100)
    expect(hard).not.toBeNull()
    expect(hard!).toBeLessThan(simple!)
  })
})

describe('buildReportCore', () => {
  it('is categorically not machine-checked and carries no blended score', () => {
    const core = internals.buildReportCore({ report: {}, modelUsed: false }, signals(), false)

    expect(core.version).toBe(2)
    expect(core.grade).toBe('not-machine-checked')
    expect(core.machineChecked).toEqual({ checked: 0, matched: 0 })
    expect(core.opinion).toBeNull()
    expect(core.reviewer).toBe('computed-signals-only')
    expect(core.signals).toHaveLength(4)
    expect(core).not.toHaveProperty('overallScore')
    expect(core).not.toHaveProperty('lexicalScore')
    expect(core).not.toHaveProperty('discourseScore')
    expect(core).not.toHaveProperty('doctrinalScore')
    expect(core).not.toHaveProperty('readabilityScore')
  })

  it('ignores numeric scores even when the model returns them', () => {
    const core = internals.buildReportCore(
      {
        report: {
          overallScore: 97,
          lexicalScore: 96,
          discourseScore: 95,
          doctrinalScore: 94,
          readabilityScore: 93,
          qaSummary: {
            headline: 'Custom headline',
            strengths: ['clear'],
            risks: ['one risk'],
            recommendations: ['one recommendation'],
            notableLexemes: [{ lemma: 'λόγος', note: 'Logos' }],
          },
        },
        modelUsed: true,
      },
      signals(),
      true,
    )

    expect(core).not.toHaveProperty('overallScore')
    expect(core).not.toHaveProperty('lexicalScore')
    expect(core.opinion).toMatchObject({
      provenance: 'model-opinion',
      source: 'deepseek-chat',
      headline: 'Custom headline',
    })
    expect(core.opinion).not.toHaveProperty('ratings')
    expect(core.unverifiable).toEqual({ rendering: 1, observations: 4, total: 5 })
    expect(core.qaSummary.metadata).toEqual({
      cachedResponse: true,
      provenance: 'model-opinion',
    })
  })

  it('marks a report with no model as a system disclosure, not an opinion', () => {
    const core = internals.buildReportCore(
      {
        report: {
          qaSummary: {
            headline: 'Computed signals only',
            strengths: [],
            risks: ['No model assessment was run.'],
            recommendations: [],
            notableLexemes: [],
          },
        },
        modelUsed: false,
      },
      signals(),
      false,
    )

    expect(core.opinion).toBeNull()
    expect(core.qaSummary.metadata).toEqual({
      cachedResponse: false,
      provenance: 'system-disclosure',
    })
    expect(core.unverifiable).toEqual({ rendering: 1, observations: 1, total: 2 })
  })
})

describe('enrichSummary', () => {
  it('adds a risk when lexical coverage is low and the model found none', () => {
    const summary = internals.enrichSummary(
      {},
      signals({ lexicalCoverage: 50 }),
      false,
      false,
    )

    expect(summary.risks).toContain('Lexical coverage signal indicates potential gloss omission.')
    expect(summary.heuristics?.lexicalCoverage).toBe(50)
    expect(summary.signals).toHaveLength(4)
    expect(summary.metadata).toEqual({
      cachedResponse: false,
      provenance: 'system-disclosure',
    })
  })

  it('does not invent a risk when coverage could not be computed', () => {
    const summary = internals.enrichSummary(
      {},
      signals({ lexicalCoverage: null }),
      false,
      false,
    )

    expect(summary.risks).toEqual([])
    expect(summary.signals?.some((signal) => signal.id === 'lexicalCoverage')).toBe(false)
  })

  it('adds a recommendation when doctrinal term presence is low', () => {
    const summary = internals.enrichSummary({}, signals({ doctrinalSignals: 40 }), false, false)
    expect(summary.recommendations).toContain(
      'Review doctrinal terminology to ensure theological clarity.',
    )
  })

  it('keeps the model headline and lists, and marks a cached response', () => {
    const summary = internals.enrichSummary(
      {
        headline: 'Custom headline',
        strengths: ['clear'],
        risks: ['already noted'],
        recommendations: ['already recommended'],
        notableLexemes: [{ lemma: 'λόγος', note: 'Logos' }],
      },
      signals({ lexicalCoverage: 20, doctrinalSignals: 20 }),
      true,
      true,
    )

    expect(summary.headline).toBe('Custom headline')
    expect(summary.strengths).toEqual(['clear'])
    expect(summary.risks).toEqual(['already noted'])
    expect(summary.recommendations).toEqual(['already recommended'])
    expect(summary.metadata).toEqual({
      cachedResponse: true,
      provenance: 'model-opinion',
    })
  })

  it('uses the disclosure headline instead of a quality verdict when the model is silent', () => {
    const summary = internals.enrichSummary({}, signals(), false, false)
    expect(summary.headline).toBe(
      'Computed signals only; translation fidelity is not machine-checked.',
    )
  })
})

describe('buildPersistPayload', () => {
  it('writes NULL to every blended score column and records report version 2', () => {
    const core = internals.buildReportCore({ report: {}, modelUsed: false }, signals(), false)
    const payload = internals.buildPersistPayload(
      {
        reference: 'John 1:1',
        sourceLanguage: 'greek',
        uiLanguage: 'en',
        translationStyle: 'literary',
        generationMode: 'ai',
        cachedTranslationId: 'cache-1',
      },
      core,
      core.qaSummary,
      'a'.repeat(64),
    )

    expect(payload.overall_score).toBeNull()
    expect(payload.lexical_score).toBeNull()
    expect(payload.discourse_score).toBeNull()
    expect(payload.doctrinal_score).toBeNull()
    expect(payload.readability_score).toBeNull()
    expect(payload.cached_translation_id).toBe('cache-1')
    expect(payload.qa_summary).toMatchObject({
      reportVersion: 2,
      hash: 'a'.repeat(64),
    })
  })
})

describe('mapRowToReport', () => {
  it('maps a version-2 row without exposing a blended score', () => {
    const report = internals.mapRowToReport(V2_ROW, false)

    expect(report.version).toBe(2)
    expect(report.grade).toBe('not-machine-checked')
    expect(report.machineChecked).toEqual({ checked: 0, matched: 0 })
    expect(report.signals).toHaveLength(4)
    expect(report.opinion?.source).toBe('deepseek-chat')
    expect(report.overallScore).toBeUndefined()
    expect(report.lexicalScore).toBeUndefined()
    expect(report.legacyScores).toBeUndefined()
    expect(report.notice).toBeUndefined()
    expect(report.qaSummary.risks).toEqual(['risk'])
    expect(report.translationHash).toBe('a'.repeat(64))
    expect(report.cached).toBe(false)
  })

  it('does not present a stored score as the new shape, and keeps it only as legacy', () => {
    const legacyRow = {
      ...V2_ROW,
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
          translationHash: 'b'.repeat(64),
        },
      },
    }

    const report = internals.mapRowToReport(legacyRow, true)

    expect(report.grade).toBe('not-machine-checked')
    expect(report.overallScore).toBeUndefined()
    expect(report.signals).toEqual([])
    expect(report.legacyScores).toEqual({
      reportVersion: null,
      overallScore: 83,
      lexicalScore: 80,
      discourseScore: 71,
      doctrinalScore: 90,
      readabilityScore: 60,
    })
    expect(report.notice).toContain('predates report version 2')
    expect(report.qaSummary.risks[0]).toContain('predates report version 2')
    expect(report.opinion?.risks).toEqual([])
    expect(report.unverifiable).toEqual({ rendering: 1, observations: 1, total: 2 })
    expect(report.opinion?.source).toBe('unrecorded (pre-version-2 report)')
    expect(report.translationHash).toBe('b'.repeat(64))
  })

  it('keeps a version-2 row with no model assessment at null opinion', () => {
    const row = {
      ...V2_ROW,
      qa_summary: {
        ...V2_ROW.qa_summary,
        metadata: { cachedResponse: false, provenance: 'system-disclosure' },
      },
    }

    const report = internals.mapRowToReport(row, false)
    expect(report.opinion).toBeNull()
  })

  it('falls back to the legacy summary.hash key when heuristics have no hash', () => {
    const report = internals.mapRowToReport(
      {
        ...V2_ROW,
        qa_summary: {
          ...V2_ROW.qa_summary,
          heuristics: { ...V2_ROW.qa_summary.heuristics, translationHash: undefined },
          hash: 'legacy-hash',
        },
      },
      true,
    )

    expect(report.translationHash).toBe('legacy-hash')
    expect(report.cached).toBe(true)
  })

  it('never reads the snake_case translation_hash key nothing writes', () => {
    const report = internals.mapRowToReport(
      { ...V2_ROW, qa_summary: { ...V2_ROW.qa_summary, translation_hash: 'dead-key' } },
      false,
    )

    expect(report.translationHash).toBe('a'.repeat(64))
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
