import { createClient, SupabaseClient } from '@supabase/supabase-js'
import { createHash } from 'crypto'
import { BibleDataService } from './bible-data-service'
import { logger } from '@/lib/logger'
import type { OriginalLanguageWord } from '@/lib/schemas/theological'
import { QUALITY_REPORT_VERSION } from '@/lib/types/translation-quality'
import type {
  TranslationQualityGrade,
  TranslationQualityLegacyScores,
  TranslationQualityOpinion,
  TranslationQualityReport,
  TranslationQualitySignal,
  TranslationQualitySignalId,
  TranslationQualitySummary,
} from '@/lib/types/translation-quality'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseServiceRoleKey =
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
// Reads may use the anon fallback above. The insert must not: it has to fail
// closed rather than succeed because anon can write the reports table.
const supabaseWriteServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || ''

const DEEPSEEK_API_KEY = process.env.DEEPSEEK_API_KEY || ''

const DISCLOSURE_HEADLINE =
  'Computed signals only; translation fidelity is not machine-checked.'

const MODEL_NAME = 'deepseek-chat'

type SourceLanguage = 'greek' | 'hebrew' | 'aramaic'

/**
 * Everything this service derives from data rather than from a model.
 *
 * `null` means the signal could not be computed for this input. It is never
 * replaced by a plausible default: a default would be indistinguishable from a
 * measurement and would make the signal unfalsifiable.
 */
type ComputedSignals = {
  translationHash: string
  readability: number | null
  lexicalCoverage: number | null
  connectorsDensity: number | null
  doctrinalSignals: number | null
}

type SignalCopy = Pick<TranslationQualitySignal, 'label' | 'basis' | 'limitation'>

/**
 * The basis and the limit are part of the signal, not documentation. A reader
 * who sees the number must see what it counts and what it cannot conclude.
 */
const SIGNAL_COPY: Record<TranslationQualitySignalId, SignalCopy> = {
  lexicalCoverage: {
    label: 'English keyword coverage',
    basis:
      'Share of keyword candidates derived from the verse lexicon that appear as tokens in the translation.',
    limitation:
      'String matching only. A faithful paraphrase, a reordered clause or a changed theological term can score low; a literal but wrong rendering can score high.',
  },
  readability: {
    label: 'Flesch reading ease',
    basis:
      'Flesch reading ease from sentence length and estimated syllables, clamped to 0-100.',
    limitation:
      'A readability index, not fidelity. Short verses make the sentence estimate unstable.',
  },
  connectorsDensity: {
    label: 'Connector token share',
    basis:
      'Share of tokens that are one of 13 English connectors (and, but, for, because, so, therefore, then, yet, however, thus, if, when, that).',
    limitation:
      'Genre and translation style change connector use. A low share is not an error and a high share is not coherence.',
  },
  doctrinalSignals: {
    label: 'Theological term presence',
    basis:
      'Share of 17 English theological terms (God, Christ, grace, sin, salvation, ...) found as substrings anywhere in the translation.',
    limitation:
      'Substring matching can fire on unrelated words (for example "sin" inside "since"). Presence of a word says nothing about whether the doctrine is right, and absence can be a faithful translation choice.',
  },
}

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
  | 'version'
  | 'grade'
  | 'machineChecked'
  | 'signals'
  | 'opinion'
  | 'unverifiable'
  | 'qaSummary'
  | 'lexicalIssues'
  | 'discourseIssues'
  | 'doctrinalIssues'
  | 'readabilityNotes'
  | 'status'
  | 'reviewer'
  | 'reviewerNotes'
>

type PersistTarget = Pick<
  EvaluateOptions,
  | 'reference'
  | 'sourceLanguage'
  | 'uiLanguage'
  | 'translationStyle'
  | 'generationMode'
  | 'cachedTranslationId'
>

function clamp(value: number, min: number, max: number): number {
  if (Number.isNaN(value)) {
    return min
  }
  return Math.min(max, Math.max(min, value))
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

/** Flesch reading ease, or `null` when there is no text to measure. */
function estimateReadability(text: string): number | null {
  const sentences = text.split(/[.!?]+/).map((s) => s.trim()).filter(Boolean)
  const words = text
    .split(/\s+/)
    .map((w) => w.trim())
    .filter(Boolean)

  if (sentences.length === 0 || words.length === 0) {
    return null
  }

  const syllables = words.reduce((sum, word) => sum + countSyllables(word), 0)
  const averageSentenceLength = words.length / sentences.length
  const averageSyllablesPerWord = syllables / words.length

  const fleschReadingEase =
    206.835 - 1.015 * averageSentenceLength - 84.6 * averageSyllablesPerWord

  return Math.round(clamp(fleschReadingEase, 0, 100))
}

/**
 * Percentage of tokens that are connectors. The previous implementation scaled
 * the density by 400, which made an arbitrary multiplier look like a percentage.
 */
function estimateConnectorDensity(text: string): number | null {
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
    return null
  }

  const connectorOccurrences = tokens.filter((token) => connectors.includes(token)).length
  const density = connectorOccurrences / tokens.length
  return Math.round(clamp(density * 100, 0, 100))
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

/**
 * Fraction of lexicon-derived English keywords that occur as tokens.
 *
 * Returns `null` when there is nothing to measure. The old version returned 60
 * with no lexicon and 55 with no keywords, which presented an absent
 * measurement as a result. The significance weighting was also removed: it
 * multiplied a coverage ratio by an invented constant and was not a ratio.
 */
function estimateLexicalCoverage(
  translationText: string,
  lexicalData: OriginalLanguageWord[],
): number | null {
  if (!Array.isArray(lexicalData) || lexicalData.length === 0) {
    return null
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
    return null
  }

  let matched = 0
  for (const keyword of keywords) {
    if (translationTokens.has(keyword)) {
      matched += 1
    }
  }

  return Math.round(clamp((matched / keywords.length) * 100, 0, 100))
}

/**
 * Percentage of a fixed 17-term list present in the translation.
 *
 * This counts words, not doctrine. The old version floored the result at 30,
 * capped it at 95, and added a boost from lexicon semantic-domain metadata, so
 * its number could not reach 0 or 100 and depended on data the translation did
 * not contain.
 */
function estimateDoctrinalSignals(translationText: string): number | null {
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

  if (!translationLower.trim()) {
    return null
  }

  const signalScore = doctrinalIndicators.filter((indicator) =>
    translationLower.includes(indicator),
  ).length

  return Math.round(clamp((signalScore / doctrinalIndicators.length) * 100, 0, 100))
}

function signalsFromComputed(computed: ComputedSignals): TranslationQualitySignal[] {
  const values: Array<[TranslationQualitySignalId, number | null]> = [
    ['lexicalCoverage', computed.lexicalCoverage],
    ['connectorsDensity', computed.connectorsDensity],
    ['doctrinalSignals', computed.doctrinalSignals],
    ['readability', computed.readability],
  ]

  return values
    .filter((entry): entry is [TranslationQualitySignalId, number] => entry[1] !== null)
    .map(([id, value]) => ({
      id,
      value,
      provenance: 'computed' as const,
      ...SIGNAL_COPY[id],
    }))
}

/** Signals from the stored `qa_summary.heuristics` of a version-2 row. */
function signalsFromHeuristics(
  heuristics: TranslationQualitySummary['heuristics'] | undefined,
): TranslationQualitySignal[] {
  if (!heuristics) return []

  const values: Array<[TranslationQualitySignalId, number | null | undefined]> = [
    ['lexicalCoverage', heuristics.lexicalCoverage],
    ['connectorsDensity', heuristics.connectorsDensity],
    ['doctrinalSignals', heuristics.doctrinalSignals],
    ['readability', heuristics.readability],
  ]

  return values
    .filter(
      (entry): entry is [TranslationQualitySignalId, number] =>
        typeof entry[1] === 'number' && Number.isFinite(entry[1]),
    )
    .map(([id, value]) => ({
      id,
      value,
      provenance: 'computed' as const,
      ...SIGNAL_COPY[id],
    }))
}

function asStringArray(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : []
}

function asLexemeNotes(value: unknown): TranslationQualitySummary['notableLexemes'] {
  return Array.isArray(value)
    ? value.filter(
        (item): item is TranslationQualitySummary['notableLexemes'][number] =>
          !!item && typeof item === 'object' && typeof item.lemma === 'string',
      )
    : []
}

function emptySummary(): TranslationQualitySummary {
  return {
    headline: '',
    strengths: [],
    risks: [],
    recommendations: [],
    notableLexemes: [],
  }
}

function legacyScoresFromRow(row: TranslationQualityRow): TranslationQualityLegacyScores {
  const round = (value: number | null): number | null =>
    typeof value === 'number' && Number.isFinite(value) ? Math.round(value) : null

  return {
    reportVersion: null,
    overallScore: round(row.overall_score),
    lexicalScore: round(row.lexical_score),
    discourseScore: round(row.discourse_score),
    doctrinalScore: round(row.doctrinal_score),
    readabilityScore: round(row.readability_score),
  }
}

export class TranslationQualityService {
  private supabase: SupabaseClient
  private writeSupabase: SupabaseClient | null
  private bibleService: BibleDataService

  constructor() {
    if (!supabaseUrl || !supabaseServiceRoleKey) {
      throw new Error('Supabase environment variables are not configured for quality service.')
    }

    this.supabase = createClient(supabaseUrl, supabaseServiceRoleKey)
    // Separate client so the read paths keep their existing anon fallback while
    // the report insert requires the service-role key. `null` here makes the
    // insert fail closed instead of silently writing as anon.
    this.writeSupabase = supabaseWriteServiceRoleKey
      ? createClient(supabaseUrl, supabaseWriteServiceRoleKey)
      : null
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

    const computed = this.computeSignals(options.translationText, lexicalData)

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
      heuristics: computed,
    })

    const core = this.buildReportCore(aiAssessment, computed, aiAssessment.fromCache)

    const payload = this.buildPersistPayload(
      {
        reference: options.reference,
        sourceLanguage: options.sourceLanguage,
        uiLanguage: options.uiLanguage,
        translationStyle: options.translationStyle,
        generationMode: options.generationMode,
        cachedTranslationId: options.cachedTranslationId,
      },
      core,
      core.qaSummary,
      computed.translationHash,
    )

    const writeClient = this.writeSupabase
    if (!writeClient) {
      throw new Error(
        'SUPABASE_SERVICE_ROLE_KEY is required to persist translation quality reports.',
      )
    }

    const { data, error } = await writeClient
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

  /**
   * The insert payload. Exercised through the prototype by the unit tests so the
   * "no blended score is persisted" invariant has a failing test if it regresses.
   *
   * The five numeric score columns are written as explicit NULL. They default to
   * 0, so omitting them would store a zero that looks like a verdict.
   */
  private buildPersistPayload(
    target: PersistTarget,
    core: QualityCore,
    summary: TranslationQualitySummary,
    translationHash: string,
  ): Record<string, unknown> {
    return {
      cached_translation_id: target.cachedTranslationId ?? null,
      reference: target.reference,
      source_language: target.sourceLanguage,
      ui_language: target.uiLanguage,
      translation_style: target.translationStyle,
      generation_mode: target.generationMode,
      // Deliberately NULL. See supabase/migrations/20261025120000_*.
      overall_score: null,
      lexical_score: null,
      discourse_score: null,
      doctrinal_score: null,
      readability_score: null,
      qa_summary: {
        ...summary,
        reportVersion: QUALITY_REPORT_VERSION,
        hash: translationHash,
      },
      lexical_issues: core.lexicalIssues,
      discourse_issues: core.discourseIssues,
      doctrinal_issues: core.doctrinalIssues,
      readability_notes: core.readabilityNotes,
      status: core.status,
      reviewer: core.reviewer ?? 'automated-evaluator',
      reviewer_notes: core.reviewerNotes ?? null,
    }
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

    // Fallback: empty list so the coverage signal reports "not computed".
    return []
  }

  private computeSignals(
    translationText: string,
    lexicalData: OriginalLanguageWord[],
  ): ComputedSignals {
    const translationHash = createHash('sha256').update(translationText).digest('hex')
    return {
      translationHash,
      readability: estimateReadability(translationText),
      lexicalCoverage: estimateLexicalCoverage(translationText, lexicalData),
      connectorsDensity: estimateConnectorDensity(translationText),
      doctrinalSignals: estimateDoctrinalSignals(translationText),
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
    heuristics: ComputedSignals
  }): Promise<{
    report: Partial<TranslationQualityReport>
    reviewerNotes?: string
    fromCache: boolean
    modelUsed: boolean
  }> {
    if (!DEEPSEEK_API_KEY) {
      logger.warn('DeepSeek API key missing; returning computed signals without model opinion.')
      return {
        report: {
          qaSummary: {
            headline: DISCLOSURE_HEADLINE,
            strengths: [],
            risks: ['No model assessment was run. The report contains computed signals only.'],
            recommendations: ['Optional: configure DEEPSEEK_API_KEY to collect model observations.'],
            notableLexemes: [],
          },
          lexicalIssues: [],
          discourseIssues: [],
          doctrinalIssues: [],
          readabilityNotes: [],
        },
        fromCache: false,
        modelUsed: false,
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
      computedSignals: input.heuristics,
      lexicalDigest,
      sampleInsights: (input.insights || []).slice(0, 5),
      wordStudies: (input.wordStudies || []).slice(0, 5),
    }

    const systemPrompt = `You are an expert biblical translation reviewer. Describe concrete observations about lexical choices, discourse, theological terminology and readability. You are not scoring the translation: no numeric rating, percentage, grade or ranking is accepted, because there is no oracle for translation fidelity. Always return JSON exactly matching the schema.`

    const userPrompt = `
TRANSLATION REVIEW REQUEST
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

COMPUTED SIGNALS:
${JSON.stringify(input.heuristics, null, 2)}

ADDITIONAL CONTEXT:
${JSON.stringify(summaryPayload, null, 2)}

REQUIREMENTS:
1. Provide qualitative observations only. Do NOT return a score for any dimension and do NOT rank the translation.
2. Provide concise bullet observations for each category highlighting concrete issues or validations.
3. Consider semantic domains and clause functions when describing lexical choices.
4. Note doctrinal risks only when translation meaning materially shifts theology.
5. Suggest targeted improvements.

Respond ONLY with valid JSON matching this TypeScript type:
{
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
          model: MODEL_NAME,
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

      if (
        ['overallScore', 'lexicalScore', 'discourseScore', 'doctrinalScore', 'readabilityScore'].some(
          (key) => key in parsed,
        )
      ) {
        logger.warn('Quality service: ignored numeric scores returned by the model')
      }

      const {
        reviewerNotes,
        ...rest
      } = parsed as Partial<TranslationQualityReport> & { reviewerNotes?: string }

      return {
        report: rest,
        reviewerNotes,
        fromCache: payload?.usage?.cached ?? false,
        modelUsed: true,
      }
    } catch (error) {
      logger.warn('Quality service: DeepSeek evaluation failed; returning computed signals', error)
      return {
        report: {
          qaSummary: {
            headline: DISCLOSURE_HEADLINE,
            strengths: [],
            risks: ['The model assessment failed. The report contains computed signals only.'],
            recommendations: ['Retry the assessment later or verify the translation manually.'],
            notableLexemes: [],
          },
          lexicalIssues: [],
          discourseIssues: [],
          doctrinalIssues: [],
          readabilityNotes: [],
        },
        fromCache: false,
        modelUsed: false,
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

  /**
   * Build the categorical report. Numeric model output is ignored even when a
   * model returns it: only `qaSummary` prose and the issue arrays are read.
   */
  private buildReportCore(
    assessment: { report: Partial<TranslationQualityReport>; modelUsed: boolean },
    computed: ComputedSignals,
    fromCache: boolean,
  ): QualityCore {
    const qaSummary = this.enrichSummary(
      assessment.report.qaSummary ?? emptySummary(),
      computed,
      fromCache,
      assessment.modelUsed,
    )

    const observations =
      qaSummary.strengths.length +
      qaSummary.risks.length +
      qaSummary.recommendations.length +
      qaSummary.notableLexemes.length

    const opinion: TranslationQualityOpinion | null = assessment.modelUsed
      ? {
          provenance: 'model-opinion',
          source: MODEL_NAME,
          headline: qaSummary.headline,
          strengths: qaSummary.strengths,
          risks: qaSummary.risks,
          recommendations: qaSummary.recommendations,
          notableLexemes: qaSummary.notableLexemes,
        }
      : null

    const grade: TranslationQualityGrade = 'not-machine-checked'

    return {
      version: QUALITY_REPORT_VERSION,
      grade,
      machineChecked: { checked: 0, matched: 0 },
      signals: signalsFromComputed(computed),
      opinion,
      unverifiable: { rendering: 1, observations, total: 1 + observations },
      qaSummary,
      lexicalIssues: asStringArray(assessment.report.lexicalIssues),
      discourseIssues: asStringArray(assessment.report.discourseIssues),
      doctrinalIssues: asStringArray(assessment.report.doctrinalIssues),
      readabilityNotes: asStringArray(assessment.report.readabilityNotes),
      status: 'completed',
      reviewer: assessment.modelUsed ? 'automated-evaluator' : 'computed-signals-only',
      reviewerNotes: assessment.report.reviewerNotes || null,
    }
  }

  private enrichSummary(
    summary: TranslationQualitySummary,
    computed: ComputedSignals,
    fromCache: boolean,
    modelUsed: boolean,
  ): TranslationQualitySummary {
    const headline =
      typeof summary?.headline === 'string' && summary.headline.trim()
        ? summary.headline
        : DISCLOSURE_HEADLINE

    const augmentedSummary: TranslationQualitySummary = {
      headline,
      strengths: asStringArray(summary?.strengths),
      risks: asStringArray(summary?.risks),
      recommendations: asStringArray(summary?.recommendations),
      notableLexemes: asLexemeNotes(summary?.notableLexemes),
      heuristics: computed,
      signals: signalsFromComputed(computed),
      metadata: {
        cachedResponse: fromCache,
        provenance: modelUsed ? 'model-opinion' : 'system-disclosure',
      },
    }

    if (
      augmentedSummary.risks.length === 0 &&
      computed.lexicalCoverage !== null &&
      computed.lexicalCoverage < 65
    ) {
      augmentedSummary.risks.push('Lexical coverage signal indicates potential gloss omission.')
    }

    if (
      augmentedSummary.recommendations.length === 0 &&
      computed.doctrinalSignals !== null &&
      computed.doctrinalSignals < 55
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
    }

    const storedVersion =
      typeof summary.reportVersion === 'number' ? summary.reportVersion : null
    const isCurrent = storedVersion !== null && storedVersion >= QUALITY_REPORT_VERSION
    const heuristicsWithHash = summary.heuristics ?? {}

    // Legacy rows keep their stored components in `qa_summary` for audit, but
    // the formulas changed for coverage, connectors and doctrinal terms, so
    // presenting them under the new labels would be a silent reinterpretation.
    const signals = isCurrent
      ? Array.isArray(summary.signals)
        ? summary.signals
        : signalsFromHeuristics(summary.heuristics)
      : []

    const hasProse =
      !!summary.headline ||
      (Array.isArray(summary.strengths) && summary.strengths.length > 0) ||
      (Array.isArray(summary.risks) && summary.risks.length > 0) ||
      (Array.isArray(summary.recommendations) && summary.recommendations.length > 0)

    const opinion: TranslationQualityOpinion | null =
      isCurrent && summary.metadata?.provenance !== 'model-opinion'
        ? null
        : hasProse
          ? {
              provenance: 'model-opinion',
              source: isCurrent ? MODEL_NAME : 'unrecorded (pre-version-2 report)',
              headline: typeof summary.headline === 'string' ? summary.headline : '',
              strengths: asStringArray(summary.strengths),
              risks: asStringArray(summary.risks),
              recommendations: asStringArray(summary.recommendations),
              notableLexemes: asLexemeNotes(summary.notableLexemes),
            }
          : null

    const legacyScores = isCurrent
      ? undefined
      : { ...legacyScoresFromRow(row), reportVersion: storedVersion }

    const notice = isCurrent
      ? undefined
      : 'This report predates report version 2. Its blended scores are not displayed; re-run the assessment for computed signals and labelled observations.'

    // The read-only reader renders `qaSummary.risks[0]`, so a legacy row must put
    // the disclosure there. It is not a model observation and is excluded from
    // `opinion` and from the observation count below.
    const storedRisks = asStringArray(summary.risks)
    const displayedRisks = notice ? [notice, ...storedRisks] : storedRisks

    const observations = opinion
      ? opinion.strengths.length +
        opinion.risks.length +
        opinion.recommendations.length +
        opinion.notableLexemes.length
      : 0

    return {
      id: row.id,
      cachedTranslationId: row.cached_translation_id,
      reference: row.reference,
      sourceLanguage: row.source_language as SourceLanguage,
      uiLanguage: row.ui_language,
      translationStyle: row.translation_style,
      generationMode: row.generation_mode,
      version: QUALITY_REPORT_VERSION,
      grade: 'not-machine-checked' as const,
      machineChecked: { checked: 0, matched: 0 },
      signals,
      opinion,
      unverifiable: { rendering: 1, observations, total: 1 + observations },
      qaSummary: {
        headline: summary.headline || DISCLOSURE_HEADLINE,
        strengths: asStringArray(summary.strengths),
        risks: displayedRisks,
        recommendations: asStringArray(summary.recommendations),
        notableLexemes: asLexemeNotes(summary.notableLexemes),
        heuristics: summary.heuristics,
        signals,
        metadata: {
          ...summary.metadata,
          cachedResponse: cached,
        },
      },
      lexicalIssues: asStringArray(row.lexical_issues),
      discourseIssues: asStringArray(row.discourse_issues),
      doctrinalIssues: asStringArray(row.doctrinal_issues),
      readabilityNotes: asStringArray(row.readability_notes),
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
      legacyScores,
      notice,
    }
  }
}
