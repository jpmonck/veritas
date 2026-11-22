import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { OriginalLanguageText } from '@/components/original-language'
import { ReadingProgress } from '@/components/library/reading-progress'
import { SectionNavigator } from '@/components/library/section-navigator'
import { getSection, sectionLabel } from '@/app/scholar/historical-texts/data'
import { pageMetadata } from '@/lib/seo'
import {
  authorCrumb,
  breadcrumbJsonLd,
  libraryCrumbs,
  sectionJsonLd,
  workCrumb,
} from '@/lib/seo/library'
import { eraLabel } from '@/lib/library/eras'
import { authorPath, eraPath, LIBRARY_PATH, sectionPath, workPath } from '@/lib/library/paths'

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

/** A drop cap only where the first glyph is a letter or an opening quote. */
function startsWithLetter(value: string | undefined): boolean {
  if (!value) return false
  return /^[\p{L}“"'‘«]/u.test(value.trimStart())
}

/**
 * A short line with no terminal punctuation is a rubric or a title-page line,
 * not the opening of an argument. The chunked legacy works begin with several
 * of them (`THE CONFESSIONS OF SAINT AUGUSTINE`, `By Saint Augustine`), and the
 * extracted works sometimes carry a volume title in the same place. Setting
 * them as a small display block keeps a giant drop cap off a book title.
 */
function isRubric(value: string): boolean {
  const text = value.trim()
  if (text.length === 0 || text.length > 120) return false
  const words = text.split(/\s+/).length
  // A short line is a heading even when it ends in a full stop ("Preface.").
  if (text.length <= 60 && words <= 6) return true
  if (/[.!?;:,]$/.test(text)) return false
  return words <= 18
}

function splitRubrics(paragraphs: readonly string[]): { rubrics: string[]; body: string[] } {
  let index = 0
  while (index < paragraphs.length && isRubric(paragraphs[index])) index += 1
  return { rubrics: paragraphs.slice(0, index), body: paragraphs.slice(index) }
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
  const description = (detail.lead ?? detail.paragraphs[0])?.slice(0, 155)

  return pageMetadata({
    title: `${shortHeading(label)} — ${detail.work.title}`,
    description:
      description && description.length > 0
        ? description
        : `${detail.work.title} by ${detail.work.author}, ${label}.`,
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

  const crumbs = libraryCrumbs(
    authorCrumb(work.author, work.authorSlug),
    workCrumb(work),
    { name: detail.heading, path: hrefFor(detail.bookNumber, detail.chapterNumber) },
  )

  const { rubrics, body } = splitRubrics(detail.paragraphs)
  const showDropCap = (body[0]?.length ?? 0) >= 120 && startsWithLetter(body[0])

  return (
    <div className="reading-shell min-h-screen bg-background py-12">
      <ReadingProgress />

      <div className="container mx-auto max-w-3xl px-4">
        <nav aria-label="Breadcrumb" className="print-hide mb-6 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted-foreground">
          <Link href="/" className="hover:text-accent">
            Home
          </Link>
          <span aria-hidden="true">/</span>
          <Link href={LIBRARY_PATH} className="hover:text-accent">
            Library
          </Link>
          <span aria-hidden="true">/</span>
          <Link href={authorPath(work.authorSlug)} className="hover:text-accent">
            {work.author}
          </Link>
          <span aria-hidden="true">/</span>
          <Link href={workHref} className="hover:text-accent">
            {work.title}
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-foreground">{detail.heading}</span>
        </nav>

        <header className="mb-6 border-b border-border pb-6">
          <p className="mb-2 text-sm text-muted-foreground">
            <Link href={authorPath(work.authorSlug)} className="hover:text-accent">
              {work.author}
            </Link>
            {detail.authorDates ? ` · ${detail.authorDates}` : ''} ·{' '}
            <Link href={eraPath(work.era)} className="hover:text-accent">
              {eraLabel(work.era)}
            </Link>
          </p>
          <h1 className="font-serif text-3xl leading-tight text-foreground sm:text-4xl">{detail.heading}</h1>
          <p className="mt-3 text-sm text-muted-foreground">
            <Link href={workHref} className="hover:text-accent">
              {work.title}
            </Link>{' '}
            · Section {detail.position} of {detail.total.toLocaleString()}
          </p>
        </header>

        <SectionNavigator
          sections={detail.bookSections}
          work={work.title}
          authorSlug={work.authorSlug}
          workSlug={work.workSlug}
          bookNumber={detail.bookNumber}
          chapterNumber={detail.chapterNumber}
          total={detail.total}
        />

        {/*
          `lang="en"` is explicit: the translation is English even when the UI
          is Spanish, French or Chinese, and the reader should say so. Runs of
          Greek or Hebrew inside a paragraph are tagged by OriginalLanguageText,
          so this attribute never claims the source languages are English.
        */}
        <article lang="en" dir="ltr" className="reading-prose mt-10">
          {detail.lead ? (
            <p className="reading-lead">
              <OriginalLanguageText text={detail.lead} />
            </p>
          ) : null}
          {rubrics.length > 0 ? (
            <div className="reading-rubric-block">
              {rubrics.map((rubric, index) => (
                <p key={index} className="reading-rubric">
                  <OriginalLanguageText text={rubric} />
                </p>
              ))}
            </div>
          ) : null}
          {body.map((paragraph, index) => (
            <p key={index} className={index === 0 && showDropCap ? 'reading-first' : undefined}>
              <OriginalLanguageText text={paragraph} />
            </p>
          ))}
        </article>

        <nav
          aria-label="Section navigation"
          className="print-hide mt-12 grid gap-3 border-t border-border pt-6 sm:grid-cols-2"
        >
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

        <div className="mt-8 border-t border-border pt-6 text-xs text-muted-foreground">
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
        </div>
      </div>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([
            sectionJsonLd({
              author: work.author,
              title: work.title,
              authorSlug: work.authorSlug,
              workSlug: work.workSlug,
              heading: detail.heading,
              position: detail.position,
              bookNumber: detail.bookNumber,
              chapterNumber: detail.chapterNumber,
            }),
            breadcrumbJsonLd(crumbs),
          ]).replace(/</g, '\\u003c'),
        }}
      />
    </div>
  )
}
