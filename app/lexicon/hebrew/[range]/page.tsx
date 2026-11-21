import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { LexiconIndexUnavailable } from '@/components/lexicon/lexicon-language-index'
import { LexiconRangePage } from '@/components/lexicon/lexicon-range-page'
import { pageMetadata } from '@/lib/seo'
import {
  browseLanguagePath,
  browseRangeDescription,
  browseRangeTitle,
  resolveBrowseRange,
} from '@/lib/seo/lexicon-ranges'

const LANGUAGE = 'hebrew' as const
const LABEL = 'Hebrew and Aramaic'

type PageProps = { params: Promise<{ range: string }> }

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { range } = await params
  const resolved = await resolveBrowseRange(LANGUAGE, range)
  if (resolved.kind !== 'ok') {
    return {
      ...pageMetadata({
        title: `${LABEL} lexicon | Veritas`,
        description: `${LABEL} entries in the Veritas lexicon, by Strong\u2019s number.`,
        path:
          resolved.kind === 'unavailable'
            ? `${browseLanguagePath(LANGUAGE)}/${range}`
            : browseLanguagePath(LANGUAGE),
      }),
      robots: { index: false, follow: true },
    }
  }
  return pageMetadata({
    title: browseRangeTitle(resolved.summary, resolved.range),
    description: browseRangeDescription(resolved.summary, resolved.range),
    path: resolved.range.path,
  })
}

export default async function HebrewLexiconRangePage({ params }: PageProps) {
  const { range } = await params
  const resolved = await resolveBrowseRange(LANGUAGE, range)
  if (resolved.kind === 'invalid') notFound()
  if (resolved.kind === 'unavailable') return <LexiconIndexUnavailable label={LABEL} />
  return <LexiconRangePage summary={resolved.summary} range={resolved.range} entries={resolved.entries} />
}
