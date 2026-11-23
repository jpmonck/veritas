/**
 * Cached entry points for `/lexicon/analysis`.
 *
 * The analysis page is `force-dynamic` because it reads `searchParams`, and
 * each view recomputes the same deterministic SQL: the k-medoids input matrix,
 * the concentration outliers, the Aramaic boundary and one token query per
 * mixed verse. Measured against production-shaped data on 2026-11-24 that was
 * 3.57 s TTFB (2.77 s for the Greek view) while every other audited route was
 * under 0.2 s. None of those results depend on the request: they are arithmetic
 * over `lexicon_word_verses`, and the view is refreshed by hand after an
 * import, not per request.
 *
 * So the results are cached by argument under one tag. The lifetime is ten
 * minutes rather than an hour: that bounds how long a stale denominator can
 * survive an out-of-band corpus refresh, while still removing the recompute
 * from ordinary navigation. A deploy that follows an import starts with an
 * empty data cache; an import without a deploy must call
 * `revalidateTag('lexicon-analysis')`.
 *
 * This module is server-only: `unstable_cache` must not enter a client bundle,
 * which is why the wrappers live here rather than in `lexicon-reference.ts`
 * (that module is imported by client components for types and constants).
 */
import { unstable_cache } from 'next/cache'
import {
  getLexiconAramaicSummary,
  getLexiconBoundary,
  getLexiconClusterAnalysis,
  getLexiconConcentrationOutliers,
  type ClusterParameters,
  type CorpusLanguage,
} from './lexicon-reference'

export const LEXICON_ANALYSIS_TAG = 'lexicon-analysis'
export const LEXICON_ANALYSIS_REVALIDATE_SECONDS = 600

const cacheOptions: { tags: string[]; revalidate: number } = {
  tags: [LEXICON_ANALYSIS_TAG],
  revalidate: LEXICON_ANALYSIS_REVALIDATE_SECONDS,
}

export const getCachedLexiconClusterAnalysis = unstable_cache(
  async (parameters: ClusterParameters) => getLexiconClusterAnalysis(parameters),
  ['lexicon-analysis-cluster'],
  cacheOptions,
)

export const getCachedLexiconConcentrationOutliers = unstable_cache(
  async (language: CorpusLanguage, minTokens: number, maxBooks: number, limit: number) =>
    getLexiconConcentrationOutliers(language, minTokens, maxBooks, limit),
  ['lexicon-analysis-outliers'],
  cacheOptions,
)

export const getCachedLexiconAramaicSummary = unstable_cache(
  async () => getLexiconAramaicSummary(),
  ['lexicon-analysis-aramaic'],
  cacheOptions,
)

export const getCachedLexiconBoundary = unstable_cache(
  async (limit: number) => getLexiconBoundary(limit),
  ['lexicon-analysis-boundary'],
  cacheOptions,
)
