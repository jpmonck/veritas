/**
 * Translation quality report types.
 *
 * There is no oracle for translation fidelity (`docs/runtime-ai-verification.md`
 * §7), so this report deliberately has no quality score. It separates the two
 * kinds of output that used to be summed into one persisted number:
 *
 * - `signals` are computed from the translation text (and, for coverage, the
 *   verse lexicon) by deterministic functions. Each one publishes its basis and
 *   what it cannot establish, because a keyword count is not fidelity.
 * - `opinion` is prose from an LLM. It is labelled as opinion and carries no
 *   numeric rating; no score is accepted from the model at all.
 *
 * The categorical disclosure (`grade`, `machineChecked`, `unverifiable`) follows
 * `lib/verification/ledger.ts`: it states what was actually settled rather than
 * dressing judgement as measurement. `machineChecked` is typed as literal zero
 * because no fidelity assertion is checked against an oracle.
 */

export const QUALITY_REPORT_VERSION = 2 as const

export interface TranslationQualityLexemeNote {
  lemma: string
  strongsNumber?: string
  transliteration?: string
  note: string
}

/** The computed diagnostics. Ids are retained from the old heuristic names. */
export type TranslationQualitySignalId =
  | 'lexicalCoverage'
  | 'readability'
  | 'connectorsDensity'
  | 'doctrinalSignals'

export interface TranslationQualitySignal {
  id: TranslationQualitySignalId
  /** Reader-facing label, e.g. "English keyword coverage". */
  label: string
  /** Computed value, 0..100. Never model output. */
  value: number
  /** How the value is computed, in reader-facing words. */
  basis: string
  /** What this value does not establish. Always present. */
  limitation: string
  provenance: 'computed'
}

/**
 * Translation fidelity has no oracle, so `verified` is not an available grade.
 * The single value is intentional: callers cannot construct a stronger claim.
 */
export type TranslationQualityGrade = 'not-machine-checked'

export interface TranslationQualityOpinion {
  provenance: 'model-opinion'
  /** Which model produced it; `unrecorded` for rows written before version 2. */
  source: string
  headline: string
  strengths: string[]
  risks: string[]
  recommendations: string[]
  notableLexemes: TranslationQualityLexemeNote[]
}

/**
 * The stored 0..100 columns of a pre-version-2 report. Kept for audit only and
 * never merged into the new signal/opinion shape. Consumers must not display
 * `overallScore` as a quality verdict.
 */
export interface TranslationQualityLegacyScores {
  /** The `qa_summary.reportVersion` the row carried, or null if it predates it. */
  reportVersion: number | null
  overallScore: number | null
  lexicalScore: number | null
  discourseScore: number | null
  doctrinalScore: number | null
  readabilityScore: number | null
}

export interface TranslationQualitySummary {
  /** Present on rows written by report version 2 and later. */
  reportVersion?: number
  headline: string
  strengths: string[]
  risks: string[]
  recommendations: string[]
  notableLexemes: TranslationQualityLexemeNote[]
  /**
   * Raw computed values. `null` means the signal could not be computed for this
   * input (for example, no lexicon rows were available); it is never replaced
   * by a default that would look like a measurement.
   */
  heuristics?: {
    lexicalCoverage?: number | null
    readability?: number | null
    connectorsDensity?: number | null
    doctrinalSignals?: number | null
    translationHash?: string
  }
  /** The same values with reader-facing labels and limits. */
  signals?: TranslationQualitySignal[]
  metadata?: Record<string, any>
}

export interface TranslationQualityReport {
  id?: string
  reference: string
  sourceLanguage: 'greek' | 'hebrew' | 'aramaic'
  uiLanguage: string
  translationStyle: string
  generationMode: string
  /** The shape of this response. Rows below it are reported as `legacyScores`. */
  version: typeof QUALITY_REPORT_VERSION
  grade: TranslationQualityGrade
  /** Fidelity assertions settled against an oracle. There is no oracle: zero. */
  machineChecked: { checked: 0; matched: 0 }
  signals: TranslationQualitySignal[]
  /** Model prose. `null` when no model assessment ran or it failed. */
  opinion: TranslationQualityOpinion | null
  /** What the report does not establish. Counts, not a score. */
  unverifiable: { rendering: 1; observations: number; total: number }
  /** Retained for consumers that read the prose fields directly. */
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
  /** Present only when the stored row predates report version 2. */
  legacyScores?: TranslationQualityLegacyScores
  /** Explains why a legacy row has no signals. Absent for version-2 rows. */
  notice?: string
  /**
   * @deprecated Never populated by report version 2. Kept only because
   * `components/bible-reader.tsx` (read-only for this change) still references
   * the field. A number here is a blended quality verdict the data cannot
   * support; render `signals` and `opinion` instead.
   */
  overallScore?: number
  /** @deprecated See `overallScore`. */
  lexicalScore?: number
  /** @deprecated See `overallScore`. */
  discourseScore?: number
  /** @deprecated See `overallScore`. */
  doctrinalScore?: number
  /** @deprecated See `overallScore`. */
  readabilityScore?: number
}
