import type {
  CrossReference,
  OriginalLanguageWord,
  PredictiveExegesisResult,
} from '@/lib/schemas/theological'
import type { ConceptMapResult } from '@/lib/services/concept-mapper-service'

export type CommentaryScope = 'verse' | 'pericope'

export interface LexicalHighlight {
  key: string
  word: string
  lemma?: string | null
  transliteration?: string | null
  strongsNumber?: string | null
  language: 'greek' | 'hebrew' | 'aramaic'
  definition?: string | null
  semanticDomains: string[]
  clauseDomains: string[]
  frequency?: number
  contextWindow?: string | null
}

export interface CulturalConceptHit {
  concept: string
  indicators: string[]
  mapping?: Record<string, any> | null
}

export interface CommentaryApplication {
  audience: string
  focus: string
  guidance: string
}

export interface CommentaryCitation {
  reference: string
  category?: string
  note?: string
}

export interface ScholarlyNoteSections {
  lexical: string[]
  discourse: string[]
  theological: string[]
  historical: string[]
}

export interface CommentaryDraft {
  pastoralCommentary: string
  scholarlyNotes: ScholarlyNoteSections
  applications: CommentaryApplication[]
  citations: CommentaryCitation[]
  risks?: string[]
}

export interface CommentaryQaReport {
  lexicalCoverage: number
  crossReferenceCoverage: number
  wordCount: number
  warnings: string[]
  notes: string[]
}

export interface CommentaryAuthorProfile {
  author: string
  displayName: string
  books: string[]
  era?: string
  tradition?: string
  summary?: {
    tokenCount?: number
    uniqueLemmas?: number
    hapaxCount?: number
    lexicalDensity?: number
    averageSignificance?: number
    topClauseDomains?: string[]
    topPhraseFunctions?: string[]
    topContextTags?: string[]
    topMorphCodes?: string[]
  }
  byLanguage?: Record<string, CommentaryAuthorProfile['summary']>
}

export interface CommentaryContext {
  reference: string
  scope: CommentaryScope
  passageText: string
  verses: Array<{ reference: string; text: string }>
  originalLanguage: OriginalLanguageWord[]
  lexicalHighlights: LexicalHighlight[]
  predictiveInsights?: PredictiveExegesisResult | null
  conceptFocus?: {
    term: string
    map?: ConceptMapResult | null
  }
  crossReferences: CrossReference[]
  authorProfile?: CommentaryAuthorProfile | null
  culturalInsights: CulturalConceptHit[]
  historicalContext?: Record<string, any> | null
  politicalContext?: Record<string, any> | null
  metadata: Record<string, any>
}

export interface CommentaryContextSources {
  originalLanguage?: OriginalLanguageWord[]
  predictiveInsights?: PredictiveExegesisResult | null
  conceptMap?: ConceptMapResult | null
  authorProfile?: CommentaryAuthorProfile | null
  culturalConcepts?: CulturalConceptHit[]
  crossReferences?: CrossReference[]
  lexicalHighlights?: LexicalHighlight[]
}

export interface CommentaryContextEnvelope {
  hash: string
  generatedAt: string
  context: CommentaryContext
  sources: CommentaryContextSources
}

export interface CommentaryRunRecord {
  id: string
  contextHash: string
  reference: string
  scope: CommentaryScope
  output: CommentaryDraft
  qaReport: CommentaryQaReport | null
  cached: boolean
  createdAt: string
  updatedAt: string
}

