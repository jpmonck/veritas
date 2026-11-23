import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { HistoricalSectionView } from '@/components/library/historical-section-view'
import { getSection } from '@/app/scholar/historical-texts/data'
import { sectionMetadata } from '@/lib/historical/metadata'
import { pageMetadata } from '@/lib/seo'
import { workPath } from '@/lib/library/paths'

export const revalidate = 3600

type PageProps = { params: Promise<{ author: string; work: string; book: string; chapter: string }> }

function parseOrdinal(raw: string): number | null {
  if (!/^\d{1,4}$/.test(raw)) return null
  const value = Number(raw)
  return Number.isSafeInteger(value) ? value : null
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { author, work, book: rawBook, chapter: rawChapter } = await params
  const book = parseOrdinal(rawBook)
  const chapter = parseOrdinal(rawChapter)
  // Section 0 is the chapter's (or Question's) own page; its Articles live one
  // segment deeper and carry their own metadata.
  const detail =
    book === null || chapter === null ? null : await getSection(author, work, book, chapter, 0)

  if (!detail) {
    return {
      ...pageMetadata({
        title: 'Historical text not found | Veritas',
        description: 'The requested section is not in the historical-text library.',
        path: workPath(author, work),
      }),
      robots: { index: false, follow: true },
    }
  }

  // The title names the work, the row's real position and the author; the
  // description names the page, not a summary of the argument it contains.
  return sectionMetadata(detail)
}

export default async function HistoricalSectionPage({ params }: PageProps) {
  const { author, work: workSlug, book: rawBook, chapter: rawChapter } = await params
  const book = parseOrdinal(rawBook)
  const chapter = parseOrdinal(rawChapter)
  if (book === null || chapter === null) notFound()

  const detail = await getSection(author, workSlug, book, chapter, 0)
  if (!detail) notFound()

  return <HistoricalSectionView detail={detail} />
}
