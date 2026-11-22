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
 * Pages 2+ of one language's frequency list.
 *
 * `1` is rejected rather than redirected: page 1 is the bare language path, and
 * a second URL for the same document is the duplicate this tree already refuses
 * for range pages (`/lexicon/hebrew/0501`).
 */

type PageProps = { params: Promise<{ language: string; page: string }> }

function parsePage(raw: string): number | null {
  if (!/^[1-9]\d*$/.test(raw)) return null
  const value = Number(raw)
  if (!Number.isSafeInteger(value) || value < 2) return null
  return value
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { language, page: raw } = await params
  const pageNumber = parsePage(raw)
  const resolved = pageNumber === null ? null : await resolveFrequencyPage(language, pageNumber)
  if (!resolved || resolved.kind !== 'ok') {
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
    path: frequencyPagePath(resolved.page.language, resolved.page.page),
  })
}

export default async function LexiconFrequencyPageNumberPage({ params }: PageProps) {
  const { language, page: raw } = await params
  const pageNumber = parsePage(raw)
  if (pageNumber === null) notFound()

  const resolved = await resolveFrequencyPage(language, pageNumber)
  if (resolved.kind === 'invalid') notFound()
  if (resolved.kind === 'unavailable') return <LexiconIndexUnavailable label="Most frequent words" />
  return <LexiconFrequencyPageView page={resolved.page} />
}
