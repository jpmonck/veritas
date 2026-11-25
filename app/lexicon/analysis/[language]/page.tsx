import type { Metadata } from 'next'
import { notFound, permanentRedirect } from 'next/navigation'

import { isCorpusLanguage, type CorpusLanguage } from '@/lib/services/lexicon-reference'
import { pageMetadata } from '@/lib/seo'
import { analysisPath } from '@/lib/seo/lexicon-href'
import { AnalysisBody, analysisHref, analysisParameters } from '../analysis-body'

export const dynamic = 'force-dynamic'

const LANGUAGE_LABEL: Record<CorpusLanguage, string> = {
  hebrew: 'Hebrew',
  aramaic: 'Aramaic',
  greek: 'Greek',
}

type PageProps = {
  params: Promise<{ language: string }>
  searchParams: Promise<{ k?: string; min_tokens?: string }>
}

/**
 * The Aramaic and Greek analysis documents.
 *
 * The corpus analysis covers three corpora and used to select between them with
 * `?language=`. That made each view a query-string URL that canonicalised to
 * the Hebrew page, so the Aramaic figures could be discovered but never
 * indexed as themselves. These are the real addresses: a path segment, a
 * canonical pointing at itself, and an entry in the sitemap. Hebrew keeps the
 * bare `/lexicon/analysis` address (the one already advertised and linked), so
 * `/lexicon/analysis/hebrew` is permanently redirected there rather than
 * becoming a near-duplicate of it.
 */
function analysisLanguage(raw: string): CorpusLanguage | null {
  return isCorpusLanguage(raw) ? raw : null
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const language = analysisLanguage((await params).language)

  if (!language) {
    // A 404's metadata is never indexed, but the title should still be true.
    return { title: 'Corpus analysis not found | Veritas', robots: { index: false, follow: true } }
  }

  const label = LANGUAGE_LABEL[language]
  return pageMetadata({
    title: `${label} corpus analysis: collocation and distribution | Veritas`,
    description: `Deterministic collocation, concentration and distributional clustering over the Veritas ${label} corpus, with published parameters and minimum-support thresholds.`,
    path: analysisPath(language),
    type: 'article',
  })
}

export default async function LexiconAnalysisLanguagePage({ params, searchParams }: PageProps) {
  const language = analysisLanguage((await params).language)
  if (!language) notFound()

  const query = await searchParams
  // Hebrew's address is the bare page. Sending it there keeps one document on
  // one URL instead of two that differ only in a redundant segment.
  if (language === 'hebrew') permanentRedirect(analysisHref('hebrew', query))

  const { k, minTokens } = analysisParameters(query)
  return <AnalysisBody language={language} k={k} minTokens={minTokens} />
}
