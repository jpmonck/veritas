export interface TranslationQualityLexemeNote {
  lemma: string
  strongsNumber?: string
  transliteration?: string
  note: string
}

export interface TranslationQualitySummary {
  headline: string
  strengths: string[]
  risks: string[]
  recommendations: string[]
  notableLexemes: TranslationQualityLexemeNote[]
  heuristics?: {
    lexicalCoverage?: number
    readability?: number
    connectorsDensity?: number
    doctrinalSignals?: number
    translationHash?: string
  }
  metadata?: Record<string, any>
}

export interface TranslationQualityReport {
  id?: string
  reference: string
  sourceLanguage: 'greek' | 'hebrew' | 'aramaic'
  uiLanguage: string
  translationStyle: string
  generationMode: string
  overallScore: number
  lexicalScore: number
  discourseScore: number
  doctrinalScore: number
  readabilityScore: number
  qaSummary: TranslationQualitySummary
  lexicalIssues: string[]
  discourseIssues: string[]
  doctrinalIssues: string[]
  readabilityNotes: string[]
  status: 'pending' | 'completed' | 'failed'
  reviewer?: string | null
  reviewerNotes?: string | null
  createdAt?: string
  updatedAt?: string
  cachedTranslationId?: string | null
  translationHash?: string
  cached?: boolean
}

