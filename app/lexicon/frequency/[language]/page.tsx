import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { LexiconFrequencyPageView } from '@/components/lexicon/lexicon-frequency'
import { LexiconIndexUnavailable } from '@/components/lexicon/lexicon-language-index'
import { pageMetadata } from '@/lib/seo'
import {
  LEXICON_FREQUENCY_PATH,
  frequencyPageDescription,
  frequencyPagePath,
  frequencyPageTitle,
  frequencyPath,
  isFrequencyLanguage,
  resolveFrequencyPage,
} from '@/lib/seo/lexicon-index'

/**
 * Page 1 of one language's frequency list.
 *
 * The bare language path is page 1 and the only URL for it: `/…/hebrew/1` is
 * not a route, so one page cannot be reached under two spellings.
 */

type PageProps = { params: Promise<{ language: string }> }

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { language } = await params
  const resolved = await resolveFrequencyPage(language, 1)
  if (resolved.kind !== 'ok') {
    return {
      ...pageMetadata({
        title: 'The most frequent words in the lexicon | Veritas',
        description: 'The most frequent words in the Veritas lexicon, ranked by occurrence.',
        path: isFrequencyLanguage(language) ? frequencyPath(language) : LEXICON_FREQUENCY_PATH,
      }),
      robots: { index: false, follow: true },
    }
  }
  return pageMetadata({
    title: frequencyPageTitle(resolved.page),
    description: frequencyPageDescription(resolved.page),
    path: frequencyPagePath(resolved.page.language, 1),
  })
}

export default async function LexiconFrequencyLanguagePage({ params }: PageProps) {
  const { language } = await params
  const resolved = await resolveFrequencyPage(language, 1)
  if (resolved.kind === 'invalid') notFound()
  if (resolved.kind === 'unavailable') return <LexiconIndexUnavailable label="Most frequent words" />
  return <LexiconFrequencyPageView page={resolved.page} />
}
