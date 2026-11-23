import type { Metadata } from 'next'
import { LexiconCorpusAnalysis } from '@/components/lexicon-corpus-analysis'
import { LexiconUntranslatedNote } from '@/components/lexicon-untranslated-note'
import { DEFAULT_CLUSTER_PARAMETERS, isCorpusLanguage } from '@/lib/services/lexicon-reference'
import {
  getCachedLexiconAramaicSummary,
  getCachedLexiconBoundary,
  getCachedLexiconClusterAnalysis,
  getCachedLexiconConcentrationOutliers,
} from '@/lib/services/lexicon-analysis-cache'
import { pageMetadata } from '@/lib/seo'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = pageMetadata({
  title: 'Collocation and distribution across the Hebrew, Aramaic and Greek corpus | Veritas',
  description:
    'Deterministic collocation, concentration and distributional clustering over the Veritas Hebrew, Aramaic and Greek corpus, with published parameters and minimum-support thresholds.',
  path: '/lexicon/analysis',
  type: 'article',
})

type PageProps = {
  searchParams: Promise<{ language?: string; k?: string; min_tokens?: string }>
}

function integerParam(raw: string | undefined, fallback: number, min: number, max: number): number {
  if (!raw) return fallback
  const parsed = Number.parseInt(raw, 10)
  if (!Number.isFinite(parsed)) return fallback
  return Math.min(max, Math.max(min, parsed))
}

export default async function LexiconAnalysisPage({ searchParams }: PageProps) {
  const params = await searchParams
  const language = isCorpusLanguage(params.language) ? params.language : 'hebrew'
  const k = integerParam(params.k, DEFAULT_CLUSTER_PARAMETERS.k, 2, 10)
  const minTokens = integerParam(
    params.min_tokens,
    DEFAULT_CLUSTER_PARAMETERS.minTokens,
    10,
    200,
  )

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
