import type { Metadata } from 'next'

import { LexiconFrequencyHub } from '@/components/lexicon/lexicon-frequency'
import { LexiconIndexUnavailable } from '@/components/lexicon/lexicon-language-index'
import { pageMetadata } from '@/lib/seo'
import {
  LEXICON_FREQUENCY_PATH,
  LEXICON_INDEX_LIMIT,
  frequencySummaries,
  loadLexiconIndex,
} from '@/lib/seo/lexicon-index'

/**
 * The complete frequency ranking, moved off `/lexicon`.
 *
 * `/lexicon` keeps a head of twelve rows per language; the 1,540-row list that
 * made it the heaviest page on the site lives here, one page per language at
 * 250 links. Nothing about reachability moves: the 500-number windows still put
 * every entry two clicks from `/lexicon`, and this hub is linked from there.
 *
 * Deliberately not added to the sitemap: every URL it lists is already
 * advertised as an entry, and the advertised surface is held stable at 18,837
 * URLs (see `docs/audits/2026-11-22-lexicon-weight.md`).
 */

export async function generateMetadata(): Promise<Metadata> {
  const groups = await loadLexiconIndex(LEXICON_INDEX_LIMIT)
  if (groups.length === 0) {
    return {
      ...pageMetadata({
        title: 'The most frequent words in the lexicon | Veritas',
        description: 'The most frequent Hebrew, Aramaic, Greek and Latin words in the corpus.',
        path: LEXICON_FREQUENCY_PATH,
      }),
      robots: { index: false, follow: true },
    }
  }
  const summaries = frequencySummaries(groups)
  const total = summaries.reduce((sum, summary) => sum + summary.count, 0)
  const pages = summaries.reduce((sum, summary) => sum + summary.pages, 0)
  return pageMetadata({
    title: `The ${total.toLocaleString('en-US')} most frequent words in the lexicon | Veritas`,
    description: `The ${total.toLocaleString('en-US')} most frequent Hebrew, Aramaic, Greek and Latin entries, ranked by recorded occurrence count across ${pages} pages of 250 links. Every row is a plain HTML link to the entry.`,
    path: LEXICON_FREQUENCY_PATH,
  })
}

export default async function LexiconFrequencyIndexPage() {
  const groups = await loadLexiconIndex(LEXICON_INDEX_LIMIT)
  if (groups.length === 0) return <LexiconIndexUnavailable label="Most frequent words" />
  return <LexiconFrequencyHub summaries={frequencySummaries(groups)} />
}
