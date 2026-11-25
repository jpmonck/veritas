import { LexiconCorpusAnalysis } from '@/components/lexicon-corpus-analysis'
import { LexiconUntranslatedNote } from '@/components/lexicon-untranslated-note'
import { DEFAULT_CLUSTER_PARAMETERS, type CorpusLanguage } from '@/lib/services/lexicon-reference'
import {
  getCachedLexiconAramaicSummary,
  getCachedLexiconBoundary,
  getCachedLexiconClusterAnalysis,
  getCachedLexiconConcentrationOutliers,
} from '@/lib/services/lexicon-analysis-cache'
import { analysisPath } from '@/lib/seo/lexicon-href'

/**
 * One renderer for both analysis addresses.
 *
 * `/lexicon/analysis` is the Hebrew view and `/lexicon/analysis/[language]`
 * serves the Aramaic and Greek documents. They read the same cached queries,
 * print the same audit blocks and differ only in the selected corpus, so they
 * share this component rather than a second copy of the read logic that could
 * drift from it. The queries are identical to the ones the page ran when the
 * language was a query parameter; only the address changed.
 */
function integerParam(raw: string | undefined, fallback: number, min: number, max: number): number {
  if (!raw) return fallback
  const parsed = Number.parseInt(raw, 10)
  if (!Number.isFinite(parsed)) return fallback
  return Math.min(max, Math.max(min, parsed))
}

/**
 * The path form of an analysis view, keeping the tuning parameters.
 *
 * `k` and `min_tokens` change the cluster figures, so a redirect that dropped
 * them would answer a different question from the one asked. No page links
 * them, so they cannot become crawl demand; they are only carried across a
 * permanent redirect.
 */
export function analysisHref(
  language: CorpusLanguage,
  raw: { k?: string; min_tokens?: string },
): string {
  const query = new URLSearchParams()
  if (raw.k) query.set('k', raw.k)
  if (raw.min_tokens) query.set('min_tokens', raw.min_tokens)
  const suffix = query.toString()
  return suffix ? `${analysisPath(language)}?${suffix}` : analysisPath(language)
}

export type AnalysisSearchParams = { k?: string; min_tokens?: string }

export function analysisParameters(raw: AnalysisSearchParams): { k: number; minTokens: number } {
  return {
    k: integerParam(raw.k, DEFAULT_CLUSTER_PARAMETERS.k, 2, 10),
    minTokens: integerParam(raw.min_tokens, DEFAULT_CLUSTER_PARAMETERS.minTokens, 10, 200),
  }
}

export async function AnalysisBody({
  language,
  k,
  minTokens,
}: {
  language: CorpusLanguage
  k: number
  minTokens: number
}) {
  const [clusters, outliers, aramaic, boundary] = await Promise.all([
    getCachedLexiconClusterAnalysis({
      language,
      k,
      minTokens,
      top: DEFAULT_CLUSTER_PARAMETERS.top,
      minJoint: DEFAULT_CLUSTER_PARAMETERS.minJoint,
      maxIterations: DEFAULT_CLUSTER_PARAMETERS.maxIterations,
    }),
    getCachedLexiconConcentrationOutliers(language, 30, 3, 15),
    getCachedLexiconAramaicSummary(),
    getCachedLexiconBoundary(8),
  ])

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-background pb-16">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <LexiconUntranslatedNote />
        <LexiconCorpusAnalysis
          language={language}
          clusters={clusters}
          outliers={outliers}
          aramaic={aramaic}
          boundary={boundary}
        />
      </div>
    </div>
  )
}
