import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { pageMetadata } from '@/lib/seo'
import { OriginalLanguageText } from '@/components/original-language'
import { workTitle } from '@/lib/historical/metadata'
import { authorCrumb, breadcrumbJsonLd, libraryCrumbs, workCrumb, workJsonLd } from '@/lib/seo/library'
import { eraLabel } from '@/lib/library/eras'
import { authorPath, eraPath, LIBRARY_PATH, sectionPath, workPath } from '@/lib/library/paths'

import { getWorkIndex, structureNames, type SectionSummary } from '@/app/scholar/historical-texts/data'

export const revalidate = 3600

type PageProps = { params: Promise<{ author: string; work: string }> }

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { author, work: workSlug } = await params
  const index = await getWorkIndex(author, workSlug)
  if (!index) {
    return {
      ...pageMetadata({
        title: 'Historical text not found | Veritas',
        description: 'The requested historical text is not in the library.',
        path: workPath(author, workSlug),
      }),
      robots: { index: false, follow: true },
    }
  }
  // `index.sections` holds the section-0 rows: a part's opening plus its
  // questions. Counting them all as "questions" (the old copy did) overstates
  // the Summa by its five part openings.
  const parts = new Set(index.sections.map((section) => section.bookNumber)).size
  const questions = index.sections.filter((section) => section.chapterNumber > 0).length
  const shape = index.hasArticles
    ? `${parts} parts, ${questions.toLocaleString()} questions and ${index.articleSections.toLocaleString()} articles`
    : `${index.totalSections.toLocaleString()} sections`
  const dates = index.work.authorDates ? ` (${index.work.authorDates})` : ''
  const description =
    `Read ${index.work.title} by ${index.work.author}${dates}, ${eraLabel(index.work.era)}: ` +
    `${shape}, with the edition and source named, and the translator where the edition states one.`
  return pageMetadata({
    title: workTitle(index.work),
    description,
    path: workPath(index.work.authorSlug, index.work.workSlug),
    type: 'article',
  })
}

export default async function HistoricalWorkPage({ params }: PageProps) {
  const { author, work: workSlug } = await params
  const index = await getWorkIndex(author, workSlug)
  if (!index) notFound()

  const { work, sections, isSectioned, hasArticles, totalSections } = index
  const names = structureNames(hasArticles)

  // Chapter 0 is the part's or book's own opening page, not a readable chapter:
  // keep it as a link inside its group rather than a row competing with the
  // list. Everything the reader navigates by is a chapter (question) row.
  const openings = new Map<number, SectionSummary>()
  const chapters: SectionSummary[] = []
  for (const section of sections) {
    if (section.chapterNumber > 0) chapters.push(section)
    else openings.set(section.bookNumber, section)
  }
  // A work with no chapter rows (a flat, one-row-per-book text) falls back to
  // listing every row exactly as before.
  const listable = chapters.length > 0 ? chapters : sections
  const first = listable[0]

  const books = new Map<number, SectionSummary[]>()
  for (const section of listable) {
    const list = books.get(section.bookNumber) ?? []
    list.push(section)
    books.set(section.bookNumber, list)
  }
  const showBookHeadings = isSectioned && books.size > 1

  const hrefFor = (section: SectionSummary) =>
    sectionPath(work.authorSlug, work.workSlug, section.bookNumber, section.chapterNumber)

  const crumbs = libraryCrumbs(authorCrumb(work.author, work.authorSlug), workCrumb(work))

  return (
    <div className="reading-shell min-h-screen bg-background py-12">
      <div className="container mx-auto max-w-4xl px-4">
        <nav aria-label="Breadcrumb" className="print-hide mb-6 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted-foreground">
          <Link
            href="/"
            className="rounded-sm py-3 hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            Home
          </Link>
          <span aria-hidden="true">/</span>
          <Link
            href={LIBRARY_PATH}
            className="rounded-sm py-3 hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            Library
          </Link>
          <span aria-hidden="true">/</span>
          <Link
            href={authorPath(work.authorSlug)}
            className="rounded-sm py-3 hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            {work.author}
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-foreground">{work.title}</span>
        </nav>

        <header className="mb-8">
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-accent">
            {eraLabel(work.era)}
            {work.authorDates ? ` · ${work.authorDates}` : ''}
          </p>
          <h1 className="mt-2 break-words font-serif text-4xl leading-tight text-foreground sm:text-5xl">
            <OriginalLanguageText text={work.title} />
          </h1>
          <p className="mt-2 text-lg text-muted-foreground">
            <Link href={authorPath(work.authorSlug)} className="hover:text-accent">
              {work.author}
            </Link>
          </p>
          <dl className="mt-5 grid gap-2 text-sm text-muted-foreground sm:grid-cols-2">
            <div>
              <dt className="inline font-medium text-foreground">Era: </dt>
              <dd className="inline">
                <Link href={eraPath(work.era)} className="hover:text-accent">
                  {eraLabel(work.era)}
                </Link>
              </dd>
            </div>
            <div>
              <dt className="inline font-medium text-foreground">Century: </dt>
              <dd className="inline">{work.century}</dd>
            </div>
            <div>
              <dt className="inline font-medium text-foreground">
                {index.translatorKind === 'original' ? 'Language: ' : 'Translator: '}
              </dt>
              <dd className="inline">{index.translator}</dd>
            </div>
            <div>
              <dt className="inline font-medium text-foreground">Sections: </dt>
              <dd className="inline">
                {totalSections.toLocaleString()}
                {hasArticles
                  ? ` (${books.size} ${books.size === 1 ? 'part' : 'parts'}, ${chapters.length.toLocaleString()} ${names.part.toLowerCase()}s, ${index.articleSections.toLocaleString()} articles)`
                  : ''}
              </dd>
            </div>
          </dl>
          <p className="mt-3 text-sm text-muted-foreground">
            {index.editions.length > 0 ? (
              <span className="block">
                {index.editions.map((entry, position) => (
                  <span className="block" key={entry.edition}>
                    {position > 0 ? <span aria-hidden="true">· </span> : null}
                    {entry.edition}
                    {entry.url ? (
                      <>
                        {' · '}
                        <a
                          className="text-accent underline underline-offset-2"
                          href={entry.url}
                          rel="noopener noreferrer"
                          target="_blank"
                        >
                          View the source edition
                        </a>
                      </>
                    ) : null}
                  </span>
                ))}
              </span>
            ) : (
              index.sourceEdition
            )}
            {index.publicDomain ? ' · Public domain' : ''}
          </p>
        </header>

        {first ? (
          <div className="mb-8 flex flex-wrap items-center gap-4">
            <Link
              href={hrefFor(first)}
              className="inline-flex min-h-11 items-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              Read from the beginning
            </Link>
            <Link
              href={LIBRARY_PATH}
              className="inline-flex min-h-11 items-center text-sm text-muted-foreground underline underline-offset-2 hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              Back to the library
            </Link>
          </div>
        ) : null}

        {listable.length === 0 ? (
          <div className="rounded-lg border border-border bg-muted/30 p-6 text-sm text-muted-foreground">
            This work has no stored sections.
          </div>
        ) : showBookHeadings ? (
          <div className="space-y-10">
            {[...books.entries()].map(([bookNumber, bookSections]) => {
              const opening = openings.get(bookNumber)
              return (
                <section key={bookNumber}>
                  <h2 className="mb-3 font-serif text-2xl text-foreground">
                    {names.part} {bookNumber}
                  </h2>
                  {opening ? (
                    <p className="mb-3 text-sm text-muted-foreground">
                        <Link
                          href={sectionPath(work.authorSlug, work.workSlug, opening.bookNumber, opening.chapterNumber)}
                          className="text-accent underline underline-offset-2 hover:opacity-80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                        >
                        {opening.label}
                      </Link>
                    </p>
                  ) : null}
                  <ol className="divide-y divide-border rounded-lg border border-border bg-card">
                    {bookSections.map((section) => (
                      <li key={`${section.bookNumber}-${section.chapterNumber}-${section.sectionNumber}`}>
                        <Link
                          href={hrefFor(section)}
                          className="block px-4 py-3 hover:bg-accent/5 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent"
                        >
                          <div className="break-words font-medium text-foreground">{section.label}</div>
                          {hasArticles && section.title ? (
                            <p className="mt-1 break-words font-serif text-sm text-muted-foreground">
                              <OriginalLanguageText text={section.title} />
                            </p>
                          ) : section.excerpt ? (
                            <p className="mt-1 line-clamp-2 break-words text-sm text-muted-foreground">
                              <OriginalLanguageText text={section.excerpt} />
                            </p>
                          ) : null}
                        </Link>
                      </li>
                    ))}
                  </ol>
                </section>
              )
            })}
          </div>
        ) : (
          <ol className="divide-y divide-border rounded-lg border border-border bg-card">
            {listable.map((section) => (
              <li key={`${section.bookNumber}-${section.chapterNumber}-${section.sectionNumber}`}>
                <Link
                  href={hrefFor(section)}
                  className="block px-4 py-3 hover:bg-accent/5 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent"
                >
                  <div className="break-words font-medium text-foreground">{section.label}</div>
                  {section.excerpt ? (
                    <p className="mt-1 line-clamp-2 break-words text-sm text-muted-foreground">
                      <OriginalLanguageText text={section.excerpt} />
                    </p>
                  ) : null}
                </Link>
              </li>
            ))}
          </ol>
        )}
      </div>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([
            workJsonLd({
              author: work.author,
              title: work.title,
              authorSlug: work.authorSlug,
              workSlug: work.workSlug,
            }),
            breadcrumbJsonLd(crumbs),
          ]).replace(/</g, '\\u003c'),
        }}
      />
    </div>
  )
}
