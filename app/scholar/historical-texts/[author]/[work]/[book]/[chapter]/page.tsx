import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { pageMetadata } from '@/lib/seo'

import { ERA_LABELS, getSection, sectionLabel } from '@/app/scholar/historical-texts/data'
import { sectionPath, workPath } from '@/app/scholar/historical-texts/slug'

export const revalidate = 3600

type PageProps = { params: Promise<{ author: string; work: string; book: string; chapter: string }> }

function parseOrdinal(raw: string): number | null {
  if (!/^\d{1,4}$/.test(raw)) return null
  const value = Number(raw)
  return Number.isSafeInteger(value) ? value : null
}

function shortHeading(value: string, max = 90): string {
  const firstSentence = value.split(/\.\s/)[0] ?? value
  const text = firstSentence.length > max ? `${firstSentence.slice(0, max - 1).trimEnd()}…` : firstSentence
  return text
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { author, work, book: rawBook, chapter: rawChapter } = await params
  const book = parseOrdinal(rawBook)
  const chapter = parseOrdinal(rawChapter)
  const detail =
    book === null || chapter === null ? null : await getSection(author, work, book, chapter)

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

  const label = sectionLabel(detail.work.title, detail.bookNumber, detail.chapterNumber, detail.isSectioned)
  const description = detail.paragraphs[0]
    ? detail.paragraphs[0].slice(0, 155)
    : `${detail.work.title} by ${detail.work.author}, ${label}.`

  return pageMetadata({
    title: `${shortHeading(label)} — ${detail.work.title}`,
    description,
    path: sectionPath(detail.work.authorSlug, detail.work.workSlug, detail.bookNumber, detail.chapterNumber),
    type: 'article',
  })
}

export default async function HistoricalSectionPage({ params }: PageProps) {
  const { author, work: workSlug, book: rawBook, chapter: rawChapter } = await params
  const book = parseOrdinal(rawBook)
  const chapter = parseOrdinal(rawChapter)
  if (book === null || chapter === null) notFound()

  const detail = await getSection(author, workSlug, book, chapter)
  if (!detail) notFound()

  const { work } = detail
  const workHref = workPath(work.authorSlug, work.workSlug)
  const hrefFor = (bookNumber: number, chapterNumber: number) =>
    sectionPath(work.authorSlug, work.workSlug, bookNumber, chapterNumber)

  return (
    <div className="min-h-screen bg-background py-12">
      <div className="container mx-auto max-w-3xl px-4">
        <nav className="mb-6 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted-foreground">
          <Link href="/scholar/historical-texts" className="hover:text-accent">
            Historical Texts
          </Link>
          <span>/</span>
          <Link href={workHref} className="hover:text-accent">
            {work.title}
          </Link>
          <span>/</span>
          <span>{detail.heading}</span>
        </nav>

        <header className="mb-8 border-b border-border pb-6">
          <p className="mb-2 text-sm text-muted-foreground">
            {work.author}
            {detail.authorDates ? ` · ${detail.authorDates}` : ''} · {ERA_LABELS[work.era] ?? work.era}
          </p>
          <h1 className="font-serif text-3xl leading-tight text-foreground sm:text-4xl">{detail.heading}</h1>
          <p className="mt-3 text-sm text-muted-foreground">
            {work.title} · Section {detail.position} of {detail.total.toLocaleString()}
          </p>
        </header>

        <article className="space-y-5 font-serif text-lg leading-relaxed text-foreground">
          {detail.paragraphs.map((paragraph, index) => (
            <p key={index}>{paragraph}</p>
          ))}
        </article>

        <nav className="mt-12 grid gap-3 border-t border-border pt-6 sm:grid-cols-2" aria-label="Section navigation">
          {detail.previous ? (
            <Link
              href={hrefFor(detail.previous.bookNumber, detail.previous.chapterNumber)}
              className="rounded-lg border border-border p-4 text-sm hover:border-accent/50 hover:bg-accent/5"
            >
              <span className="block text-xs uppercase tracking-wide text-muted-foreground">Previous</span>
              <span className="mt-1 block text-foreground">{detail.previous.label}</span>
            </Link>
          ) : (
            <div />
          )}
          {detail.next ? (
            <Link
              href={hrefFor(detail.next.bookNumber, detail.next.chapterNumber)}
              className="rounded-lg border border-border p-4 text-sm hover:border-accent/50 hover:bg-accent/5 sm:text-right"
            >
              <span className="block text-xs uppercase tracking-wide text-muted-foreground">Next</span>
              <span className="mt-1 block text-foreground">{detail.next.label}</span>
            </Link>
          ) : (
            <div />
          )}
        </nav>

        <footer className="mt-8 border-t border-border pt-6 text-xs text-muted-foreground">
          <p>
            {detail.sourceEdition} · Translator: {detail.translator}
            {detail.publicDomain ? ' · Public domain' : ''}
          </p>
          {detail.sourceUrl ? (
            <p className="mt-1">
              <a
                className="text-accent underline underline-offset-2"
                href={detail.sourceUrl}
                rel="noopener noreferrer"
                target="_blank"
              >
                View this text at the source
              </a>
            </p>
          ) : null}
        </footer>
      </div>
    </div>
  )
}
