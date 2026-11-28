import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { EraFilter } from '@/components/library/era-filter'
import { LibraryWorkCard } from '@/components/library/work-card'
import { authorsFromWorks } from '@/lib/library/catalog'
import { ERA_BLURBS, ERA_LABELS, isEra } from '@/lib/library/eras'
import { authorPath, eraPath, LIBRARY_PATH } from '@/lib/library/paths'
import { pageMetadata } from '@/lib/seo'
import { breadcrumbJsonLd, eraCrumb, libraryCrumbs } from '@/lib/seo/library'
import { listWorks } from '@/app/scholar/historical-texts/data'

export const revalidate = 3600

type PageProps = { params: Promise<{ era: string }> }

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { era } = await params
  if (!isEra(era)) {
    return {
      ...pageMetadata({
        title: 'Library shelf not found | Veritas',
        description: 'The requested library shelf does not exist.',
        path: LIBRARY_PATH,
      }),
      robots: { index: false, follow: true },
    }
  }

  return pageMetadata({
    title: `${ERA_LABELS[era]} — The Library`,
    description: `${ERA_BLURBS[era]} Browse the public-domain ${ERA_LABELS[era].toLowerCase()} works in the Veritas library.`,
    path: eraPath(era),
    type: 'website',
  })
}

export default async function LibraryEraPage({ params }: PageProps) {
  const { era } = await params
  if (!isEra(era)) notFound()

  const { works, error } = await listWorks()
  const onShelf = works.filter((work) => work.era === era)
  const authors = authorsFromWorks(onShelf)
  const sectionCount = onShelf.reduce((total, work) => total + work.sections, 0)

  const crumbs = libraryCrumbs(eraCrumb(era, ERA_LABELS[era]))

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
          <span className="text-foreground">{ERA_LABELS[era]}</span>
        </nav>

        <header className="mb-8">
          <p className="mb-2 text-sm font-medium uppercase tracking-wide text-accent">The Library</p>
          <h1 className="font-serif text-4xl leading-tight text-foreground sm:text-5xl">{ERA_LABELS[era]}</h1>
          <p className="mt-4 max-w-3xl text-muted-foreground">{ERA_BLURBS[era]}</p>
          {!error && onShelf.length > 0 ? (
            <p className="mt-3 text-sm text-muted-foreground">
              {onShelf.length} {onShelf.length === 1 ? 'work' : 'works'} · {sectionCount.toLocaleString('en-US')}{' '}
              {sectionCount === 1 ? 'section' : 'sections'} · {authors.length}{' '}
              {authors.length === 1 ? 'author' : 'authors'}
            </p>
          ) : null}
        </header>

        {error ? (
          <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-6 text-sm text-muted-foreground">
            The library is temporarily unavailable. {error}
          </div>
        ) : null}

        {!error && onShelf.length === 0 ? (
          <div className="rounded-lg border border-border bg-muted/30 p-6 text-sm text-muted-foreground">
            No works are shelved in this era yet. <Link href={LIBRARY_PATH} className="text-accent underline underline-offset-2">Browse the whole library</Link>.
          </div>
        ) : null}

        <EraFilter works={works} current={era} />

        {onShelf.length > 0 ? (
          <ul className="mt-8 grid gap-4 lg:grid-cols-2">
            {onShelf.map((work) => (
              <li key={`${work.author}\u001f${work.title}`}>
                <LibraryWorkCard work={work} />
              </li>
            ))}
          </ul>
        ) : null}

        {authors.length > 0 ? (
          <section aria-labelledby="era-authors" className="mt-12 border-t border-border pt-8">
            <h2 id="era-authors" className="font-serif text-2xl text-foreground">
              Authors on this shelf
            </h2>
            <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm">
              {authors.map((author) => (
                <li key={author.authorSlug}>
                  <Link href={authorPath(author.authorSlug)} className="text-muted-foreground hover:text-accent">
                    {author.author}
                    <span className="ml-1 text-xs tabular-nums">({author.works})</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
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
