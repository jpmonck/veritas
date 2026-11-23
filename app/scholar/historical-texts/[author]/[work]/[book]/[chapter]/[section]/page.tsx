import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { HistoricalSectionView, shortHeading } from '@/components/library/historical-section-view'
import { getSection, sectionLabel } from '@/app/scholar/historical-texts/data'
import { pageMetadata } from '@/lib/seo'
import { sectionPath, workPath } from '@/lib/library/paths'

export const revalidate = 3600

type PageProps = {
  params: Promise<{ author: string; work: string; book: string; chapter: string; section: string }>
}

function parseOrdinal(raw: string): number | null {
  if (!/^\d{1,4}$/.test(raw)) return null
  const value = Number(raw)
  return Number.isSafeInteger(value) ? value : null
}

/**
 * The third ordinal only exists for a work whose source prints articles under a
 * chapter. `section: 0` is the chapter itself and already has a URL one segment
 * up, so it is not duplicated here.
 */
export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { author, work, book: rawBook, chapter: rawChapter, section: rawSection } = await params
  const book = parseOrdinal(rawBook)
  const chapter = parseOrdinal(rawChapter)
  const section = parseOrdinal(rawSection)
  const detail =
    book === null || chapter === null || section === null || section < 1
      ? null
      : await getSection(author, work, book, chapter, section)

  if (!detail) {
    return {
      ...pageMetadata({
        title: 'Historical text not found | Veritas',
        description: 'The requested article is not in the historical-text library.',
        path: workPath(author, work),
      }),
      robots: { index: false, follow: true },
    }
  }

  const question = sectionLabel(
    detail.work.title,
    detail.bookNumber,
    detail.chapterNumber,
    detail.isSectioned,
    detail.hasArticles,
  )
  const label = `Article ${detail.sectionNumber} — ${detail.heading}`
  const description = (detail.lead ?? detail.paragraphs[0])?.slice(0, 155)

  return pageMetadata({
    title: `${shortHeading(`Article ${detail.sectionNumber}: ${detail.heading}`)} — ${detail.work.title}`,
    description:
      description && description.length > 0
        ? description
        : `${detail.work.title} by ${detail.work.author}, ${question}, Article ${detail.sectionNumber}.`,
    path: sectionPath(
      detail.work.authorSlug,
      detail.work.workSlug,
      detail.bookNumber,
      detail.chapterNumber,
      detail.sectionNumber,
    ),
    type: 'article',
  })
}

export default async function HistoricalArticlePage({ params }: PageProps) {
  const { author, work: workSlug, book: rawBook, chapter: rawChapter, section: rawSection } = await params
  const book = parseOrdinal(rawBook)
  const chapter = parseOrdinal(rawChapter)
  const section = parseOrdinal(rawSection)
  if (book === null || chapter === null || section === null || section < 1) notFound()

  const detail = await getSection(author, workSlug, book, chapter, section)
  if (!detail) notFound()

  return <HistoricalSectionView detail={detail} />
}
