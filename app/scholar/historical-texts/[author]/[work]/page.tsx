import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { pageMetadata } from '@/lib/seo'
import { OriginalLanguageText } from '@/components/original-language'
import { workDescription, workTitle } from '@/lib/historical/metadata'
import { authorCrumb, breadcrumbJsonLd, libraryCrumbs, workCrumb, workJsonLd } from '@/lib/seo/library'
import { eraLabel } from '@/lib/library/eras'
import { authorPath, eraPath, LIBRARY_PATH, sectionPath, workPath } from '@/lib/library/paths'

import { getWorkIndex, partLabel, structureNames, type SectionSummary } from '@/app/scholar/historical-texts/data'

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
    ? `${parts} parts, ${questions.toLocaleString('en-US')} questions and ${index.articleSections.toLocaleString('en-US')} articles`
    : `${index.totalSections.toLocaleString('en-US')} sections`
  const description = workDescription({
    title: index.work.title,
    author: index.work.author,
    authorDates: index.work.authorDates,
    era: index.work.era,
    shape,
  })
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
  // "Read from the beginning" opens the work's first stored row, which is the
  // printed front matter when the edition carries it, not chapter 1.
  const first = sections[0] ?? listable[0]

  const books = new Map<number, SectionSummary[]>()
  for (const section of listable) {
    const list = books.get(section.bookNumber) ?? []
    list.push(section)
    books.set(section.bookNumber, list)
  }
  // A book whose only stored row is its opening (Edwards' Part I is a title
  // page and an introduction, with no chapters of its own) still needs its
  // group, or the row is dropped from the index altogether.
  for (const bookNumber of openings.keys()) {
    if (!books.has(bookNumber)) books.set(bookNumber, [])
  }
  const bookEntries = [...books.entries()].sort(([a], [b]) => a - b)
  const showBookHeadings = isSectioned && books.size > 1

  // A single-book work has no group heading for its opening row to sit under,
  // and the old page dropped the row entirely: Calvin's prefaces, Chrysostom's
  // preface and à Kempis's title page were unreachable from the index.
  const soloBook = isSectioned && books.size === 1 ? [...books.keys()][0] : null
  const soloOpening = soloBook === null ? null : openings.get(soloBook) ?? null
  const flat: SectionSummary[] = soloOpening ? [soloOpening, ...listable] : listable

  const rangeFor = (list: readonly SectionSummary[]) => {
    const numbers = list.map((section) => section.chapterNumber).filter((value) => value > 0)
    return numbers.length > 0
      ? { from: Math.min(...numbers), to: Math.max(...numbers) }
      : undefined
  }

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
                {totalSections.toLocaleString('en-US')}
                {hasArticles
                  ? ` (${books.size} ${books.size === 1 ? 'part' : 'parts'}, ${chapters.length.toLocaleString('en-US')} ${names.part.toLowerCase()}s, ${index.articleSections.toLocaleString('en-US')} articles)`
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
            {bookEntries.map(([bookNumber, bookSections]) => {
              const opening = openings.get(bookNumber)
              const groupHeading = partLabel(work.title, bookNumber, rangeFor(bookSections))
              // A work whose parts are named sections (Pascal) prints a title
              // for each one; the ordinal alone is a poor table of contents.
              const printedTitle =
                opening?.title && groupHeading.startsWith('Section ') ? opening.title : null
              return (
                <section key={bookNumber}>
                  <h2 className="mb-3 font-serif text-2xl text-foreground">
                    {groupHeading}
                    {printedTitle ? (
                      <span className="text-muted-foreground"> — {printedTitle}</span>
                    ) : null}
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
                  {bookSections.length > 0 ? (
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
                  ) : null}
                </section>
              )
            })}
          </div>
        ) : (
          <ol className="divide-y divide-border rounded-lg border border-border bg-card">
            {flat.map((section) => (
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
