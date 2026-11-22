import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { LibraryWorkCard } from '@/components/library/work-card'
import { authorsFromWorks } from '@/lib/library/catalog'
import { ERA_LABELS } from '@/lib/library/eras'
import { authorPath, eraPath, LIBRARY_PATH } from '@/lib/library/paths'
import { pageMetadata } from '@/lib/seo'
import { authorCrumb, breadcrumbJsonLd, libraryCrumbs } from '@/lib/seo/library'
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
        description: 'The requested author is not in the library.',
        path: LIBRARY_PATH,
      }),
      robots: { index: false, follow: true },
    }
  }

  return pageMetadata({
    title: `${author.author} — The Library`,
    description: `Read ${author.author}${author.authorDates ? ` (${author.authorDates})` : ''} in the Veritas library: ${author.works} ${
      author.works === 1 ? 'work' : 'works'
    }, ${author.sections.toLocaleString()} sections, with edition, translator and source named on every page.`,
    path: authorPath(author.authorSlug),
    type: 'website',
  })
}

export default async function LibraryAuthorPage({ params }: PageProps) {
  const { author: authorSlug } = await params
  const { works, error } = await listWorks()
  const author = authorsFromWorks(works).find((entry) => entry.authorSlug === authorSlug)
  if (!author) notFound()

  const byAuthor = works.filter((work) => work.authorSlug === author.authorSlug)
  const crumbs = libraryCrumbs(authorCrumb(author.author, author.authorSlug))

  return (
    <div className="min-h-screen bg-background py-12">
      <div className="container mx-auto max-w-6xl px-4">
        <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted-foreground">
          <Link href="/" className="hover:text-accent">
            Home
          </Link>
          <span aria-hidden="true">/</span>
          <Link href={LIBRARY_PATH} className="hover:text-accent">
            Library
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-foreground">{author.author}</span>
        </nav>

        <header className="mb-8">
          <p className="mb-2 text-sm font-medium uppercase tracking-wide text-accent">Author</p>
          <h1 className="font-serif text-4xl leading-tight text-foreground sm:text-5xl">{author.author}</h1>
          <p className="mt-3 text-lg text-muted-foreground">
            {author.authorDates ?? author.eras.map((era) => ERA_LABELS[era]).join(', ')}
          </p>
          {!error ? (
            <p className="mt-3 text-sm text-muted-foreground">
              {author.works} {author.works === 1 ? 'work' : 'works'} · {author.sections.toLocaleString()}{' '}
              {author.sections === 1 ? 'section' : 'sections'}
              {author.eras.length > 0 ? ' · ' : ''}
              {author.eras.map((era, index) => (
                <span key={era}>
                  {index > 0 ? ', ' : ''}
                  <Link href={eraPath(era)} className="hover:text-accent">
                    {ERA_LABELS[era]}
                  </Link>
                </span>
              ))}
            </p>
          ) : null}
        </header>

        {error ? (
          <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-6 text-sm text-muted-foreground">
            The library is temporarily unavailable. {error}
          </div>
        ) : null}

        <ul className="grid gap-4 lg:grid-cols-2">
          {byAuthor.map((work) => (
            <li key={`${work.author}\u001f${work.title}`}>
              <LibraryWorkCard work={work} />
            </li>
          ))}
        </ul>

        <p className="mt-10 text-sm text-muted-foreground">
          <Link href={LIBRARY_PATH} className="text-accent underline underline-offset-2">
            Every author and shelf in the library
          </Link>
        </p>
      </div>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbJsonLd(crumbs)).replace(/</g, '\\u003c'),
        }}
      />
    </div>
  )
}
