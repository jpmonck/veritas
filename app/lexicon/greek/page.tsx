import type { Metadata } from 'next'

import { LexiconIndexUnavailable, LexiconLanguageIndex } from '@/components/lexicon/lexicon-language-index'
import { pageMetadata } from '@/lib/seo'
import {
  browseHubDescription,
  browseHubTitle,
  browseLanguagePath,
  loadLexiconBrowseSummary,
} from '@/lib/seo/lexicon-ranges'

const LANGUAGE = 'greek' as const
const LABEL = 'Greek'

export async function generateMetadata(): Promise<Metadata> {
  const summary = await loadLexiconBrowseSummary(LANGUAGE)
  if (!summary) {
    return {
      ...pageMetadata({
        title: `${LABEL} lexicon | Veritas`,
        description: `${LABEL} entries in the Veritas lexicon, by Strong\u2019s number.`,
        path: browseLanguagePath(LANGUAGE),
      }),
      robots: { index: false, follow: true },
    }
  }
  return pageMetadata({
    title: browseHubTitle(summary),
    description: browseHubDescription(summary),
    path: browseLanguagePath(LANGUAGE),
  })
}

export default async function GreekLexiconBrowsePage() {
  const summary = await loadLexiconBrowseSummary(LANGUAGE)
  if (!summary) return <LexiconIndexUnavailable label={LABEL} />
  return <LexiconLanguageIndex summary={summary} />
}
