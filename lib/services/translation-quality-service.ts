import { createClient, SupabaseClient } from '@supabase/supabase-js'
import { createHash } from 'crypto'
import { BibleDataService } from './bible-data-service'
import { logger } from '@/lib/logger'
import type { OriginalLanguageWord } from '@/lib/schemas/theological'
import type {
  TranslationQualityReport,
  TranslationQualitySummary,
} from '@/lib/types/translation-quality'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseServiceRoleKey =
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

const DEEPSEEK_API_KEY = process.env.DEEPSEEK_API_KEY || ''

type SourceLanguage = 'greek' | 'hebrew' | 'aramaic'

/**
 * Heuristics every assessment path computes. `TranslationQualitySummary` keeps
 * them optional because rows persisted by older versions may omit a field; the
 * freshly computed values used inside this service are always present, and the
 * score arithmetic below relies on that.
 */
type ComputedHeuristics = Required<
  Pick<
    NonNullable<TranslationQualitySummary['heuristics']>,
    'lexicalCoverage' | 'readability' | 'connectorsDensity' | 'doctrinalSignals'
  >
> & { translationHash: string }

interface CachedTranslationRow {
  id: string
  reference: string
  source_language: string
  ui_language: string
  translation_style: string
  generation_mode: string
  translation: string
  original_text: string | null
  transliteration: string | null
  insights: any[] | null
  word_studies: any[] | null
  metadata: Record<string, any> | null
  updated_at: string | null
}

interface TranslationQualityRow {
  id: string
  cached_translation_id: string | null
  reference: string
  source_language: string
  ui_language: string
  translation_style: string
  generation_mode: string
  overall_score: number | null
  lexical_score: number | null
  discourse_score: number | null
  doctrinal_score: number | null
  readability_score: number | null
  qa_summary: any
  lexical_issues: any
  discourse_issues: any
  doctrinal_issues: any
  readability_notes: any
  status: string | null
  reviewer: string | null
  reviewer_notes: string | null
  created_at: string
  updated_at: string
}

interface EvaluateOptions {
  reference: string
  sourceLanguage: SourceLanguage
  uiLanguage: string
  translationStyle: string
  generationMode: string
  translationText: string
  originalText?: string
  transliteration?: string
  insights?: string[]
  wordStudies?: any[]
  cachedTranslationId?: string | null
  lexicalData?: OriginalLanguageWord[]
  force?: boolean
}

interface ExistingReportLookup {
  reference: string
  sourceLanguage: SourceLanguage
  uiLanguage: string
  translationStyle: string
  generationMode: string
  translationHash: string
  cachedTranslationId?: string | null
}

type QualityCore = Pick<
  TranslationQualityReport,
  | 'overallScore'
  | 'lexicalScore'
  | 'discourseScore'
  | 'doctrinalScore'
  | 'readabilityScore'
  | 'qaSummary'
  | 'lexicalIssues'
  | 'discourseIssues'
  | 'doctrinalIssues'
  | 'readabilityNotes'
  | 'status'
  | 'reviewer'
  | 'reviewerNotes'
>

function clamp(value: number, min: number, max: number): number {
  if (Number.isNaN(value)) {
    return min
  }
  return Math.min(max, Math.max(min, value))
}

function toNumericScore(value: unknown): number | null {
  if (typeof value === 'number' && Number.isFinite(value)) {
    if (value <= 1 && value >= 0) {
      return Math.round(value * 100)
    }
    return Math.round(clamp(value, 0, 100))
  }

  if (typeof value === 'string') {
    const parsed = parseFloat(value)
    if (!Number.isNaN(parsed)) {
      return toNumericScore(parsed)
    }
  }

  return null
}

function countSyllables(word: string): number {
  const sanitized = word.toLowerCase().replace(/[^a-z]/g, '')
  if (!sanitized) return 0

  const specialCases = ['ia', 'io', 'eo', 'ia']
  let processed = sanitized
  if (sanitized.length <= 3) return 1

  processed = processed.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/i, '')
  processed = processed.replace(/^y/, '')

  const vowelGroups = processed.match(/[aeiouy]{1,2}/g)
  const baseCount = vowelGroups ? vowelGroups.length : 1

  // Slight boost for diphthongs or complex endings
  if (specialCases.some((combo) => sanitized.endsWith(combo))) {
    return Math.max(1, baseCount + 1)
  }

  return Math.max(1, baseCount)
}

function estimateReadability(text: string): number {
  const sentences = text.split(/[.!?]+/).map((s) => s.trim()).filter(Boolean)
  const words = text
    .split(/\s+/)
    .map((w) => w.trim())
    .filter(Boolean)

  if (sentences.length === 0 || words.length === 0) {
    return 50
  }

  const syllables = words.reduce((sum, word) => sum + countSyllables(word), 0)
  const averageSentenceLength = words.length / sentences.length
  const averageSyllablesPerWord = syllables / words.length

  const fleschReadingEase =
    206.835 - 1.015 * averageSentenceLength - 84.6 * averageSyllablesPerWord

  return Math.round(clamp(fleschReadingEase, 0, 100))
}

function estimateConnectorDensity(text: string): number {
  const connectors = [
    'and',
    'but',
    'for',
    'because',
    'so',
    'therefore',
    'then',
    'yet',
    'however',
    'thus',
    'if',
    'when',
    'that',
  ]
  const tokens = text
    .toLowerCase()
    .split(/\s+/)
    .map((word) => word.replace(/[^a-z]/g, '').trim())
    .filter(Boolean)

  if (tokens.length === 0) {
    return 0
  }

  const connectorOccurrences = tokens.filter((token) => connectors.includes(token)).length
  const density = connectorOccurrences / tokens.length
  return Math.round(clamp(density * 400, 0, 100))
}

function extractLexicalKeyword(word: OriginalLanguageWord): string | undefined {
  const definition = word.definition || ''
  const transliteration = word.transliteration || ''
  const lemma = (word as any).lemma || word.word || ''

  const candidate =
    definition.split(/[;,)(]/)[0]?.trim() ||
    transliteration.trim() ||
    lemma.toString().trim()

  if (!candidate) return undefined

  const latinCandidate = candidate.match(/[A-Za-z]+/)?.[0]
  return latinCandidate ? latinCandidate.toLowerCase() : undefined
}

function estimateLexicalCoverage(
  translationText: string,
  lexicalData: OriginalLanguageWord[],
): number {
  if (!Array.isArray(lexicalData) || lexicalData.length === 0) {
    return 60
  }

  const translationTokens = new Set(
    translationText
      .toLowerCase()
      .split(/\s+/)
      .map((token) => token.replace(/[^a-z]/g, '').trim())
      .filter((token) => token.length > 2),
  )

  const keywords = lexicalData
    .map((word) => extractLexicalKeyword(word))
    .filter((keyword): keyword is string => Boolean(keyword))

  if (keywords.length === 0 || translationTokens.size === 0) {
    return 55
  }

  let matched = 0
  for (const keyword of keywords) {
    if (translationTokens.has(keyword)) {
      matched += 1
    }
  }

  const significanceWeights = lexicalData.map(
    (word) => (word as any).significanceScore ?? (word as any).significance_score ?? 0.5,
  )
  const avgSignificance =
    significanceWeights.reduce((sum, val) => sum + (Number(val) || 0.5), 0) /
    significanceWeights.length

  const coverageRatio = matched / keywords.length
  const weighted = coverageRatio * (0.6 + Math.min(0.4, avgSignificance))

  return Math.round(clamp(weighted * 100, 0, 100))
}

function estimateDoctrinalSignals(
  translationText: string,
  lexicalData: OriginalLanguageWord[],
): number {
  const translationLower = translationText.toLowerCase()
  const doctrinalIndicators = [
    'god',
    'christ',
    'lord',
    'spirit',
    'faith',
    'love',
    'grace',
    'sin',
    'salvation',
    'covenant',
    'kingdom',
    'holy',
    'justice',
    'mercy',
    'repent',
    'believe',
    'eternal',
  ]

  const lexicalHints = new Set<string>()
  lexicalData.forEach((word) => {
    if (Array.isArray(word.semanticDomains)) {
      word.semanticDomains.forEach((domain) => lexicalHints.add(domain.toLowerCase()))
    }
    if ((word as any).semantic_domain && Array.isArray((word as any).semantic_domain)) {
      ;(word as any).semantic_domain.forEach((domain: string) =>
        lexicalHints.add(domain.toLowerCase()),
      )
    }
  })

  let signalScore = 0
  doctrinalIndicators.forEach((indicator) => {
    if (translationLower.includes(indicator)) {
      signalScore += 1
    }
  })

  const doctrinalDensity = signalScore / doctrinalIndicators.length
  const lexicalBoost = lexicalHints.size > 0 ? Math.min(0.25, lexicalHints.size / 20) : 0

  return Math.round(clamp((doctrinalDensity + lexicalBoost) * 100, 30, 95))
}

function buildSummaryHeadline(overall: number): string {
  if (overall >= 90) return 'Exemplar translation fidelity'
  if (overall >= 80) return 'Strong translation with minor refinements suggested'
  if (overall >= 70) return 'Solid translation requiring attention to select areas'
  if (overall >= 60) return 'Moderate quality translation needing review'
  return 'Translation requires substantive revision'
}

export class TranslationQualityService {
  private supabase: SupabaseClient
  private bibleService: BibleDataService

  constructor() {
    if (!supabaseUrl || !supabaseServiceRoleKey) {
      throw new Error('Supabase environment variables are not configured for quality service.')
    }

    this.supabase = createClient(supabaseUrl, supabaseServiceRoleKey)
    this.bibleService = new BibleDataService()
  }

  async fetchCachedTranslation(
    reference: string,
    sourceLanguage: SourceLanguage,
    uiLanguage: string,
    translationStyle: string,
    generationMode: string,
  ): Promise<CachedTranslationRow | null> {
    const { data, error } = await this.supabase
      .from('cached_translations')
      .select('*')
      .eq('reference', reference)
      .eq('source_language', sourceLanguage)
      .eq('ui_language', uiLanguage)
      .eq('translation_style', translationStyle)
      .eq('generation_mode', generationMode)
      .limit(1)
      // The client is untyped (no generated `Database` schema), so state the row
      // shape at the query instead of the removed one-argument `from<T>()` form.
      .returns<CachedTranslationRow[]>()
      .maybeSingle()

    if (error) {
      logger.warn('Quality service: cached translation lookup failed', error)
      return null
    }

    return data ?? null
  }

  async getExistingReport(lookup: ExistingReportLookup): Promise<TranslationQualityReport | null> {
    const { data, error } = await this.supabase
      .from('translation_quality_reports')
      .select('*')
      .eq('reference', lookup.reference)
      .eq('source_language', lookup.sourceLanguage)
      .eq('ui_language', lookup.uiLanguage)
      .eq('translation_style', lookup.translationStyle)
      .eq('generation_mode', lookup.generationMode)
      .order('created_at', { ascending: false })
      .limit(5)
      .returns<TranslationQualityRow[]>()

    if (error) {
      logger.warn('Quality service: existing report lookup failed', error)
      return null
    }

    if (!data || data.length === 0) {
      return null
    }

    for (const row of data) {
      const summary = (row.qa_summary || {}) as TranslationQualitySummary & {
        hash?: string
      }
      if (summary?.heuristics?.translationHash === lookup.translationHash || summary?.hash === lookup.translationHash) {
        return this.mapRowToReport(row, true)
      }
      if (
        lookup.cachedTranslationId &&
        row.cached_translation_id === lookup.cachedTranslationId &&
        row.status === 'completed'
      ) {
        return this.mapRowToReport(row, true)
      }
    }

    return null
  }

  async evaluateAndPersist(options: EvaluateOptions): Promise<TranslationQualityReport> {
    const lexicalData =
      options.lexicalData ??
      (await this.loadLexicalData(options.reference, options.sourceLanguage)).slice(0, 20)

    const heuristics = this.computeHeuristics(options.translationText, lexicalData)

    const aiAssessment = await this.requestAiAssessment({
      reference: options.reference,
      sourceLanguage: options.sourceLanguage,
      uiLanguage: options.uiLanguage,
      translationStyle: options.translationStyle,
      translationText: options.translationText,
      originalText: options.originalText,
      transliteration: options.transliteration,
      lexicalData,
      insights: options.insights,
      wordStudies: options.wordStudies,
      heuristics,
    })

    const merged = this.mergeAssessmentWithHeuristics(aiAssessment, heuristics)
    const summary = this.enrichSummary(merged.qaSummary, heuristics, aiAssessment.fromCache)

    const translationHash = heuristics.translationHash

    const payload = {
      cached_translation_id: options.cachedTranslationId ?? null,
      reference: options.reference,
      source_language: options.sourceLanguage,
      ui_language: options.uiLanguage,
      translation_style: options.translationStyle,
      generation_mode: options.generationMode,
      overall_score: merged.overallScore,
      lexical_score: merged.lexicalScore,
      discourse_score: merged.discourseScore,
      doctrinal_score: merged.doctrinalScore,
      readability_score: merged.readabilityScore,
      qa_summary: {
        ...summary,
        heuristics,
        hash: translationHash,
      },
      lexical_issues: merged.lexicalIssues,
      discourse_issues: merged.discourseIssues,
      doctrinal_issues: merged.doctrinalIssues,
      readability_notes: merged.readabilityNotes,
      status: merged.status,
      reviewer: merged.reviewer ?? 'automated-evaluator',
      reviewer_notes: merged.reviewerNotes ?? aiAssessment.reviewerNotes ?? null,
    }

    const { data, error } = await this.supabase
      .from('translation_quality_reports')
      .insert(payload)
      .select('*')
      .returns<TranslationQualityRow[]>()
      .single()

    if (error) {
      logger.warn('Quality service: failed to persist report', error)
      throw new Error('Failed to persist translation quality report')
    }

    return this.mapRowToReport(data, false)
  }

  private async loadLexicalData(
    reference: string,
    sourceLanguage: SourceLanguage,
  ): Promise<OriginalLanguageWord[]> {
    try {
      const words = await this.bibleService.getOriginalLanguageData(reference)
      if (Array.isArray(words) && words.length > 0) {
        return words as OriginalLanguageWord[]
      }
    } catch (error) {
      logger.warn(`Quality service: failed to load lexical data for ${reference}`, error)
    }

    // Fallback: empty list so heuristics still function
    return []
  }

  private computeHeuristics(
    translationText: string,
    lexicalData: OriginalLanguageWord[],
  ): ComputedHeuristics {
    const translationHash = createHash('sha256').update(translationText).digest('hex')
    const readability = estimateReadability(translationText)
    const lexicalCoverage = estimateLexicalCoverage(translationText, lexicalData)
    const connectorsDensity = estimateConnectorDensity(translationText)
    const doctrinalSignals = estimateDoctrinalSignals(translationText, lexicalData)

    return {
      translationHash,
      readability,
      lexicalCoverage,
      connectorsDensity,
      doctrinalSignals,
    }
  }

  private async requestAiAssessment(input: {
    reference: string
    sourceLanguage: SourceLanguage
    uiLanguage: string
    translationStyle: string
    translationText: string
    originalText?: string
    transliteration?: string
    lexicalData: OriginalLanguageWord[]
    insights?: string[]
    wordStudies?: any[]
    heuristics: ComputedHeuristics
  }): Promise<{
    report: Partial<TranslationQualityReport>
    reviewerNotes?: string
    fromCache: boolean
  }> {
    if (!DEEPSEEK_API_KEY) {
      logger.warn('DeepSeek API key missing; using heuristic-only quality assessment.')
      const fallbackSummary: TranslationQualitySummary = {
        headline: buildSummaryHeadline(input.heuristics.lexicalCoverage ?? 60),
        strengths: [],
        risks: ['DeepSeek API unavailable. Assessment derived from heuristics only.'],
        recommendations: ['Optional: configure DEEPSEEK_API_KEY to enable full QA engine.'],
        notableLexemes: [],
        heuristics: input.heuristics,
      }

      return {
        report: {
          overallScore: Math.round(
            (input.heuristics.lexicalCoverage +
              input.heuristics.connectorsDensity +
              input.heuristics.doctrinalSignals +
              input.heuristics.readability) /
              4,
          ),
          lexicalScore: input.heuristics.lexicalCoverage,
          discourseScore: input.heuristics.connectorsDensity,
          doctrinalScore: input.heuristics.doctrinalSignals,
          readabilityScore: input.heuristics.readability,
          qaSummary: fallbackSummary,
          lexicalIssues: [],
          discourseIssues: [],
          doctrinalIssues: [],
          readabilityNotes: [],
        } as Partial<TranslationQualityReport>,
        fromCache: false,
      }
    }

    const lexicalDigest = input.lexicalData.slice(0, 16).map((word) => ({
      lemma: (word as any).lemma || word.word || '',
      transliteration: word.transliteration || '',
      strongsNumber: word.strongsNumber || (word as any).strongs_number || '',
      definition: word.definition,
      semanticDomains: word.semanticDomains || (word as any).semantic_domain || [],
      significanceScore:
        (word as any).significanceScore ?? (word as any).significance_score ?? null,
      clauseFunctions:
        (word as any).bhsaClauseFunctions ||
        (word as any).bhsa_phrase_functions ||
        (word as any).syntaxRole ||
        null,
    }))

    const summaryPayload = {
      reference: input.reference,
      translationStyle: input.translationStyle,
      uiLanguage: input.uiLanguage,
      heuristics: input.heuristics,
      lexicalDigest,
      sampleInsights: (input.insights || []).slice(0, 5),
      wordStudies: (input.wordStudies || []).slice(0, 5),
    }

    const systemPrompt = `You are an expert biblical translation auditor. Evaluate AI-generated translations for lexical fidelity, discourse coherence, theological doctrinal alignment, and readability. Provide specific, actionable observations. Always return JSON exactly matching the schema.`

    const userPrompt = `
TRANSLATION QUALITY REVIEW REQUEST
Reference: ${input.reference}
Source Language: ${input.sourceLanguage.toUpperCase()}
Target/UI Language: ${input.uiLanguage}
Translation Style: ${input.translationStyle}

Original Text (if available):
${input.originalText || '(not provided)'}

Transliteration (if available):
${input.transliteration || '(not provided)'}

AI Translation:
${input.translationText}

LEXICAL DIGEST (first ${lexicalDigest.length} tokens):
${JSON.stringify(lexicalDigest, null, 2)}

HEURISTIC SIGNALS:
${JSON.stringify(input.heuristics, null, 2)}

ADDITIONAL CONTEXT:
${JSON.stringify(summaryPayload, null, 2)}

REQUIREMENTS:
1. Rate each dimension from 0-100 (0 = unusable, 100 = publication-ready).
2. Provide concise bullet insights for each category highlighting concrete issues or validations.
3. Consider semantic domains, clause functions, and lexical significance when judging fidelity.
4. Note doctrinal risks only when translation meaning materially shifts theology.
5. Suggest targeted improvements.

Respond ONLY with valid JSON matching this TypeScript type:
{
  "overallScore": number,
  "lexicalScore": number,
  "discourseScore": number,
  "doctrinalScore": number,
  "readabilityScore": number,
  "qaSummary": {
    "headline": string,
    "strengths": string[],
    "risks": string[],
    "recommendations": string[],
    "notableLexemes": Array<{
      "lemma": string,
      "strongsNumber"?: string,
      "note": string,
      "transliteration"?: string
    }>
  },
  "lexicalIssues": string[],
  "discourseIssues": string[],
  "doctrinalIssues": string[],
  "readabilityNotes": string[],
  "reviewerNotes"?: string
}`

    try {
      const response = await fetch('https://api.deepseek.com/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${DEEPSEEK_API_KEY}`,
        },
        body: JSON.stringify({
          model: 'deepseek-chat',
          temperature: 0.2,
          max_tokens: 1200,
          messages: [
            {
              role: 'system',
              content: systemPrompt,
            },
            {
              role: 'user',
              content: userPrompt,
            },
          ],
        }),
      })

      if (!response.ok) {
        const errorBody = await response.text()
        throw new Error(`DeepSeek API error: ${response.status} ${errorBody}`)
      }

      const payload = (await response.json()) as any
      const rawContent = payload?.choices?.[0]?.message?.content ?? ''
      const parsed = this.parseAiJson(rawContent)

      if (!parsed) {
        throw new Error('DeepSeek returned invalid response')
      }

      const {
        reviewerNotes,
        ...rest
      } = parsed as Partial<TranslationQualityReport> & { reviewerNotes?: string }

      return {
        report: rest,
        reviewerNotes,
        fromCache: payload?.usage?.cached ?? false,
      }
    } catch (error) {
      logger.warn('Quality service: DeepSeek evaluation failed, using heuristics fallback', error)
      const fallbackSummary: TranslationQualitySummary = {
        headline: buildSummaryHeadline(input.heuristics.lexicalCoverage ?? 60),
        strengths: [],
        risks: ['DeepSeek evaluation failed. Report derived from heuristic signals.'],
        recommendations: ['Retry assessment later or verify translation manually.'],
        notableLexemes: [],
        heuristics: input.heuristics,
      }

      return {
        report: {
          qaSummary: fallbackSummary,
          lexicalIssues: [],
          discourseIssues: [],
          doctrinalIssues: [],
          readabilityNotes: [],
        },
        fromCache: false,
      }
    }
  }

  private parseAiJson(content: string): Record<string, any> | null {
    if (!content) return null
    let trimmed = content.trim()

    if (trimmed.startsWith('```')) {
      const fenceMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i)
      if (fenceMatch && fenceMatch[1]) {
        trimmed = fenceMatch[1].trim()
      }
    }

    try {
      return JSON.parse(trimmed)
    } catch {
      const start = trimmed.indexOf('{')
      const end = trimmed.lastIndexOf('}')
      if (start >= 0 && end >= start) {
        const candidate = trimmed.slice(start, end + 1)
        try {
          return JSON.parse(candidate)
        } catch {
          return null
        }
      }
    }

    return null
  }

  private mergeAssessmentWithHeuristics(
    assessment: { report: Partial<TranslationQualityReport> },
    heuristics: ComputedHeuristics,
  ): QualityCore {
    const lexicalScore =
      toNumericScore(assessment.report.lexicalScore) ?? heuristics.lexicalCoverage ?? 65
    const discourseScore =
      toNumericScore(assessment.report.discourseScore) ?? heuristics.connectorsDensity ?? 62
    const doctrinalScore =
      toNumericScore(assessment.report.doctrinalScore) ?? heuristics.doctrinalSignals ?? 68
    const readabilityHeuristic = heuristics.readability ?? 60
    const readabilityScore = toNumericScore(assessment.report.readabilityScore)
      ? Math.round(
          (toNumericScore(assessment.report.readabilityScore)! * 0.7 +
            readabilityHeuristic * 0.3),
        )
      : readabilityHeuristic

    const overallScore =
      toNumericScore(assessment.report.overallScore) ??
      Math.round((lexicalScore + discourseScore + doctrinalScore + readabilityScore) / 4)

    const qaSummary =
      assessment.report.qaSummary ??
      ({
        headline: buildSummaryHeadline(overallScore),
        strengths: [],
        risks: [],
        recommendations: [],
        notableLexemes: [],
      } satisfies TranslationQualitySummary)

    return {
      overallScore: clamp(overallScore, 0, 100),
      lexicalScore: clamp(lexicalScore, 0, 100),
      discourseScore: clamp(discourseScore, 0, 100),
      doctrinalScore: clamp(doctrinalScore, 0, 100),
      readabilityScore: clamp(readabilityScore, 0, 100),
      qaSummary,
      lexicalIssues: Array.isArray(assessment.report.lexicalIssues)
        ? assessment.report.lexicalIssues
        : [],
      discourseIssues: Array.isArray(assessment.report.discourseIssues)
        ? assessment.report.discourseIssues
        : [],
      doctrinalIssues: Array.isArray(assessment.report.doctrinalIssues)
        ? assessment.report.doctrinalIssues
        : [],
      readabilityNotes: Array.isArray(assessment.report.readabilityNotes)
        ? assessment.report.readabilityNotes
        : [],
      status: (assessment.report.status as QualityCore['status']) ?? 'completed',
      reviewer: assessment.report.reviewer || 'automated-evaluator',
      reviewerNotes: assessment.report.reviewerNotes || null,
    }
  }

  private enrichSummary(
    summary: TranslationQualitySummary,
    heuristics: ComputedHeuristics,
    fromCache: boolean,
  ): TranslationQualitySummary {
    const headline = summary?.headline || buildSummaryHeadline(heuristics.lexicalCoverage ?? 65)

    const augmentedSummary: TranslationQualitySummary = {
      headline,
      strengths: Array.isArray(summary?.strengths) ? summary.strengths : [],
      risks: Array.isArray(summary?.risks) ? summary.risks : [],
      recommendations: Array.isArray(summary?.recommendations) ? summary.recommendations : [],
      notableLexemes: Array.isArray(summary?.notableLexemes) ? summary.notableLexemes : [],
      heuristics,
      metadata: {
        cachedResponse: fromCache,
      },
    }

    if (augmentedSummary.risks.length === 0 && heuristics.lexicalCoverage < 65) {
      augmentedSummary.risks.push('Lexical coverage signal indicates potential gloss omission.')
    }

    if (
      augmentedSummary.recommendations.length === 0 &&
      heuristics.doctrinalSignals < 55
    ) {
      augmentedSummary.recommendations.push(
        'Review doctrinal terminology to ensure theological clarity.',
      )
    }

    return augmentedSummary
  }

  private mapRowToReport(row: TranslationQualityRow, cached: boolean): TranslationQualityReport {
    const summary = (row.qa_summary || {}) as TranslationQualitySummary & {
      hash?: string
      heuristics?: TranslationQualitySummary['heuristics'] & { translationHash?: string }
    }

    const heuristicsWithHash = summary.heuristics ?? {}

    return {
      id: row.id,
      cachedTranslationId: row.cached_translation_id,
      reference: row.reference,
      sourceLanguage: row.source_language as SourceLanguage,
      uiLanguage: row.ui_language,
      translationStyle: row.translation_style,
      generationMode: row.generation_mode,
      overallScore: Math.round(row.overall_score ?? 0),
      lexicalScore: Math.round(row.lexical_score ?? 0),
      discourseScore: Math.round(row.discourse_score ?? 0),
      doctrinalScore: Math.round(row.doctrinal_score ?? 0),
      readabilityScore: Math.round(row.readability_score ?? 0),
      qaSummary: {
        headline: summary.headline || buildSummaryHeadline(row.overall_score ?? 60),
        strengths: Array.isArray(summary.strengths) ? summary.strengths : [],
        risks: Array.isArray(summary.risks) ? summary.risks : [],
        recommendations: Array.isArray(summary.recommendations) ? summary.recommendations : [],
        notableLexemes: Array.isArray(summary.notableLexemes) ? summary.notableLexemes : [],
        heuristics: summary.heuristics,
        metadata: {
          ...summary.metadata,
          cachedResponse: cached,
        },
      },
      lexicalIssues: Array.isArray(row.lexical_issues) ? row.lexical_issues : [],
      discourseIssues: Array.isArray(row.discourse_issues) ? row.discourse_issues : [],
      doctrinalIssues: Array.isArray(row.doctrinal_issues) ? row.doctrinal_issues : [],
      readabilityNotes: Array.isArray(row.readability_notes) ? row.readability_notes : [],
      status: (row.status as 'pending' | 'completed' | 'failed') ?? 'completed',
      reviewer: row.reviewer,
      reviewerNotes: row.reviewer_notes,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      // `translation_hash` was never written: `enrichSummary` persists the
      // heuristics object with the camelCase `translationHash` key, so that
      // snake_case fallback could never resolve. `summary.hash` is the legacy
      // key kept for rows written before the heuristics payload existed.
      translationHash: heuristicsWithHash.translationHash || summary.hash || undefined,
      cached,
    }
  }
}

