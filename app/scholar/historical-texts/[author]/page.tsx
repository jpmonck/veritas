import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { AuthorWorkList } from '@/components/library/author-work-list'
import { SameShelfAuthors } from '@/components/library/same-shelf-authors'
import { authorsFromWorks } from '@/lib/library/catalog'
import { authorSummary } from '@/lib/library/authors'
import { ERA_LABELS } from '@/lib/library/eras'
import { authorPath, eraPath, LIBRARY_PATH } from '@/lib/library/paths'
import { pageMetadata } from '@/lib/seo'
import { authorCrumb, authorJsonLd, breadcrumbJsonLd, libraryCrumbs } from '@/lib/seo/library'
import { listWorks } from '@/app/scholar/historical-texts/data'

export const revalidate = 3600

type PageProps = { params: Promise<{ author: string }> }

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { author: authorSlug } = await params
  const { works } = await listWorks()
  const author = authorsFromWorks(works).find((entry) => entry.authorSlug === authorSlug)

  if (!author) {
    return {
      ...pageMetadata({
        title: 'Author not found | Veritas',
        description: 'The requested author is not in the historical library.',
        path: `/scholar/historical-texts/${authorSlug}`,
      }),
      robots: { index: false, follow: true },
    }
  }

  const summary = authorSummary(author)
  return pageMetadata({
    title: `${author.author} — Historical Theology`,
    description: `${summary} ${author.works} ${
      author.works === 1 ? 'work' : 'works'
    }, ${author.sections.toLocaleString()} readable sections, with edition and source named on every page, and the translator where the edition states one.`,
    path: authorPath(author.authorSlug),
    type: 'website',
  })
}

export default async function HistoricalAuthorPage({ params }: PageProps) {
  const { author: authorSlug } = await params
  const { works, error } = await listWorks()

  const authors = authorsFromWorks(works)
  const author = authors.find((entry) => entry.authorSlug === authorSlug)

  if (!author) {
    if (error) {
      return (
        <div className="min-h-screen bg-background py-12">
          <div className="container mx-auto max-w-4xl px-4">
            <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-6 text-sm text-muted-foreground">
              The library is temporarily unavailable. {error}
            </div>
          </div>
        </div>
      )
    }
    notFound()
  }

  const byAuthor = works.filter((work) => work.authorSlug === author.authorSlug)
  const era = author.eras[0] ?? null
  const onSameShelf = era
    ? authors.filter((entry) => entry.authorSlug !== author.authorSlug && entry.eras.includes(era))
    : []
  const summary = authorSummary(author)
  const crumbs = libraryCrumbs(authorCrumb(author.author, author.authorSlug))

  return (
    <div className="min-h-screen bg-background py-12">
      <div className="container mx-auto max-w-4xl px-4">
        <nav
          aria-label="Breadcrumb"
          className="mb-6 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted-foreground"
        >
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
          <span className="text-foreground">{author.author}</span>
        </nav>

        <header className="mb-8">
          <p className="mb-2 text-xs font-medium uppercase tracking-[0.18em] text-accent">
            Author
            {era ? (
              <>
                {' · '}
                <Link href={eraPath(era)} className="hover:underline">
                  {ERA_LABELS[era]}
                </Link>
              </>
            ) : null}
          </p>
          <h1 className="break-words font-serif text-4xl leading-tight text-foreground sm:text-5xl">{author.author}</h1>
          {author.authorDates ? (
            <p className="mt-2 text-lg text-muted-foreground">{author.authorDates}</p>
          ) : null}
          <p className="mt-3 max-w-3xl text-muted-foreground">{summary}</p>
          <p className="mt-3 text-sm text-muted-foreground">
            {author.works} {author.works === 1 ? 'work' : 'works'} ·{' '}
            {author.sections.toLocaleString()} {author.sections === 1 ? 'section' : 'sections'}
          </p>
        </header>

        <section aria-labelledby="author-works">
          <h2 id="author-works" className="font-serif text-2xl text-foreground">
            Works by {author.author}
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Every section is readable online; each page names its edition and source, and its translator
            where the edition states one.
          </p>
          <AuthorWorkList works={byAuthor} />
        </section>

        <nav aria-label="Continue browsing" className="mt-10 flex flex-wrap gap-x-6 gap-y-2 text-sm">
          {era ? (
            <Link
              href={eraPath(era)}
              className="inline-flex min-h-11 items-center text-accent underline underline-offset-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              All authors and works on the {ERA_LABELS[era]} shelf
            </Link>
          ) : null}
          <Link
            href={LIBRARY_PATH}
            className="inline-flex min-h-11 items-center text-accent underline underline-offset-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            Back to the library
          </Link>
        </nav>

        {era ? <SameShelfAuthors authors={onSameShelf} era={era} /> : null}
      </div>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([
            authorJsonLd({ author: author.author, authorSlug: author.authorSlug, description: summary }),
            breadcrumbJsonLd(crumbs),
          ]).replace(/</g, '\\u003c'),
        }}
      />
    </div>
  )
}
