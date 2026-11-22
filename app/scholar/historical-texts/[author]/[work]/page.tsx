import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { pageMetadata } from '@/lib/seo'
import { authorCrumb, breadcrumbJsonLd, libraryCrumbs, workCrumb, workJsonLd } from '@/lib/seo/library'
import { eraLabel } from '@/lib/library/eras'
import { authorPath, eraPath, LIBRARY_PATH, sectionPath, workPath } from '@/lib/library/paths'

import { getWorkIndex, type SectionSummary } from '@/app/scholar/historical-texts/data'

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
  return pageMetadata({
    title: `${index.work.title} — ${index.work.author}`,
    description: `Read ${index.work.title} by ${index.work.author} in ${index.sections.length} sections, with edition, translator and source attribution.`,
    path: workPath(index.work.authorSlug, index.work.workSlug),
    type: 'article',
  })
}

export default async function HistoricalWorkPage({ params }: PageProps) {
  const { author, work: workSlug } = await params
  const index = await getWorkIndex(author, workSlug)
  if (!index) notFound()

  const { work, sections, isSectioned } = index
  const first = sections[0]

  const books = new Map<number, SectionSummary[]>()
  for (const section of sections) {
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
          <span className="text-foreground">{work.title}</span>
        </nav>

        <header className="mb-8">
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-accent">
            {eraLabel(work.era)}
            {work.authorDates ? ` · ${work.authorDates}` : ''}
          </p>
          <h1 className="mt-2 font-serif text-4xl leading-tight text-foreground sm:text-5xl">{work.title}</h1>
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
              <dt className="inline font-medium text-foreground">Translator: </dt>
              <dd className="inline">{index.translator}</dd>
            </div>
            <div>
              <dt className="inline font-medium text-foreground">Sections: </dt>
              <dd className="inline">{sections.length.toLocaleString()}</dd>
            </div>
          </dl>
          <p className="mt-3 text-sm text-muted-foreground">
            {index.sourceEdition}
            {index.sourceUrl ? (
              <>
                {' · '}
                <a
                  className="text-accent underline underline-offset-2"
                  href={index.sourceUrl}
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  View the source edition
                </a>
              </>
            ) : null}
            {index.publicDomain ? ' · Public domain' : ''}
          </p>
        </header>

        {first ? (
          <div className="mb-8 flex flex-wrap items-center gap-4">
            <Link
              href={hrefFor(first)}
              className="inline-flex rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90"
            >
              Read from the beginning
            </Link>
            <Link href={LIBRARY_PATH} className="text-sm text-muted-foreground underline underline-offset-2 hover:text-accent">
              Back to the library
            </Link>
          </div>
        ) : null}

        {sections.length === 0 ? (
          <div className="rounded-lg border border-border bg-muted/30 p-6 text-sm text-muted-foreground">
            This work has no stored sections.
          </div>
        ) : showBookHeadings ? (
          <div className="space-y-10">
            {[...books.entries()].map(([bookNumber, bookSections]) => (
              <section key={bookNumber}>
                <h2 className="mb-3 font-serif text-2xl text-foreground">Book {bookNumber}</h2>
                <ol className="divide-y divide-border rounded-lg border border-border bg-card">
                  {bookSections.map((section) => (
                    <li key={`${section.bookNumber}-${section.chapterNumber}-${section.sectionNumber}`}>
                      <Link href={hrefFor(section)} className="block px-4 py-3 hover:bg-accent/5">
                        <div className="font-medium text-foreground">{section.label}</div>
                        {section.excerpt ? (
                          <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{section.excerpt}</p>
                        ) : null}
                      </Link>
                    </li>
                  ))}
                </ol>
              </section>
            ))}
          </div>
        ) : (
          <ol className="divide-y divide-border rounded-lg border border-border bg-card">
            {sections.map((section) => (
              <li key={`${section.bookNumber}-${section.chapterNumber}-${section.sectionNumber}`}>
                <Link href={hrefFor(section)} className="block px-4 py-3 hover:bg-accent/5">
                  <div className="font-medium text-foreground">{section.label}</div>
                  {section.excerpt ? (
                    <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{section.excerpt}</p>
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
