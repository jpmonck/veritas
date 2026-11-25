import type { Metadata } from 'next'
import { permanentRedirect } from 'next/navigation'

import { isCorpusLanguage } from '@/lib/services/lexicon-reference'
import { pageMetadata } from '@/lib/seo'
import { AnalysisBody, analysisHref, analysisParameters } from './analysis-body'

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

/**
 * The Hebrew analysis view, at the address the site has always advertised.
 *
 * `?language=` used to select the corpus, and every one of those spellings was
 * a second URL for one of three documents that canonicalised to this page.
 * Aramaic and Greek now have paths of their own, so a `?language=` request is
 * permanently redirected to the path, and a `language=hebrew` request is
 * redirected to this page with the parameter removed. Working parameters are
 * carried across so the redirect does not silently change the question.
 */
export default async function LexiconAnalysisPage({ searchParams }: PageProps) {
  const params = await searchParams
  if (isCorpusLanguage(params.language)) permanentRedirect(analysisHref(params.language, params))

  const { k, minTokens } = analysisParameters(params)
  return <AnalysisBody language="hebrew" k={k} minTokens={minTokens} />
}
