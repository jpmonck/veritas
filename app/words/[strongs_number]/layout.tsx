import type { Metadata } from 'next'
import { normalizeStrongsId } from '@/lib/services/strongs'
import { pageMetadata } from '@/lib/seo'

type LayoutProps = { params: Promise<{ strongs_number: string }> }

/**
 * `/words/[strongs_number]` is the older, Greek-only word profile. The lexicon
 * entry renders the same word with every language and richer detail, so the
 * profile's canonical target is the lexicon URL and the pair is not listed in
 * the sitemap twice.
 */
export async function generateMetadata({ params }: LayoutProps): Promise<Metadata> {
  const { strongs_number } = await params
  const id = normalizeStrongsId(decodeURIComponent(strongs_number))
  return pageMetadata({
    title: `${id} — Greek word profile`,
    description: `${id} in the Greek lexicon: occurrences, usage by book, semantic domains, and cognates.`,
    path: `/lexicon/${encodeURIComponent(id)}`,
    type: 'article',
  })
}

export default function WordsEntryLayout({ children }: { children: React.ReactNode }) {
  return children
}
