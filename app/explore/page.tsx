import type { Metadata } from 'next'
import Link from 'next/link'
import { SearchControl } from '@/components/search-control'

import { AuthorIndex } from '@/components/library/author-index'
import { EraFilter } from '@/components/library/era-filter'
import { LibraryWorkCard } from '@/components/library/work-card'
import { authorsFromWorks, groupWorksByEra } from '@/lib/library/catalog'
import { ERA_BLURBS, ERA_LABELS } from '@/lib/library/eras'
import { eraPath, LIBRARY_PATH } from '@/lib/library/paths'
import { pageMetadata } from '@/lib/seo'
import { breadcrumbJsonLd, libraryCrumbs } from '@/lib/seo/library'
import { listWorks } from '@/app/scholar/historical-texts/data'

export const revalidate = 3600

export const metadata: Metadata = pageMetadata({
  title: 'The Library: Public-Domain Theology, Shelf by Shelf',
  description:
    'Browse a shelf of public-domain theology: Augustine, Chrysostom, Anselm, Aquinas, Calvin, Luther, Bunyan and Edwards, grouped by era and author, with every section readable online.',
  path: LIBRARY_PATH,
  type: 'website',
})

const EXPLORE_TOOLS = [
  { href: '/search', category: 'explore', tab: 'systematic', name: 'Systematic Theology', description: 'How a doctrine is taught across Scripture' },
  { href: '/search', category: 'explore', tab: 'concept', name: 'Concept Tracer', description: 'Follow a theme through the canon' },
  { href: '/search', category: 'explore', tab: 'geography', name: 'Geography', description: 'Places, journeys, and events' },
  { href: '/scholar', name: 'Scholar', description: 'Primary sources addressed section by section' },
] as const

export default async function LibraryIndexPage() {
  const { works, error } = await listWorks()
  const groups = groupWorksByEra(works)
  const authors = authorsFromWorks(works)
  const sectionCount = works.reduce((total, work) => total + work.sections, 0)

  const crumbs = libraryCrumbs()

  return (
    <div className="min-h-screen bg-background py-12">
      <div className="container mx-auto max-w-6xl px-4">
        <header className="mb-10">
          <p className="mb-2 text-sm font-medium uppercase tracking-wide text-accent">Explore</p>
          <h1 className="font-serif text-4xl leading-tight text-foreground sm:text-5xl">The Library</h1>
          <p className="mt-4 max-w-3xl text-muted-foreground">
            Public-domain editions of the theologians who shaped the church — complete, sectioned from the
            editions that Christian Classics Ethereal Library publishes. Every work names its edition and
            source, and its translator where the edition states one; nothing here is generated or paraphrased.
          </p>
          {!error && works.length > 0 ? (
            <dl className="mt-6 flex flex-wrap gap-x-10 gap-y-3 text-sm">
              <div>
                <dt className="text-xs uppercase tracking-[0.14em] text-muted-foreground">Works</dt>
                <dd className="font-serif text-2xl text-foreground">{works.length}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-[0.14em] text-muted-foreground">Sections</dt>
                <dd className="font-serif text-2xl text-foreground">{sectionCount.toLocaleString('en-US')}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-[0.14em] text-muted-foreground">Authors</dt>
                <dd className="font-serif text-2xl text-foreground">{authors.length}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-[0.14em] text-muted-foreground">Shelves</dt>
                <dd className="font-serif text-2xl text-foreground">{groups.length}</dd>
              </div>
            </dl>
          ) : null}
        </header>

        {error ? (
          <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-6 text-sm text-muted-foreground">
            The library is temporarily unavailable. {error}
          </div>
        ) : null}

        {!error && works.length === 0 ? (
          <div className="rounded-lg border border-border bg-muted/30 p-6 text-sm text-muted-foreground">
            No historical texts are available yet.
          </div>
        ) : null}

        {works.length > 0 ? (
          <>
            <EraFilter works={works} current={null} />

            <div className="mt-12 space-y-16">
              {groups.map((group) => (
                <section key={group.era} aria-labelledby={`shelf-${group.era}`}>
                  <div className="flex flex-wrap items-end justify-between gap-3 border-b border-border pb-3">
                    <div>
                      <h2 id={`shelf-${group.era}`} className="font-serif text-3xl text-foreground">
                        {ERA_LABELS[group.era]}
                      </h2>
                      <p className="mt-1 max-w-2xl text-sm text-muted-foreground">{ERA_BLURBS[group.era]}</p>
                    </div>
                    <Link
                      href={eraPath(group.era)}
                      className="text-sm text-muted-foreground underline underline-offset-2 hover:text-accent"
                    >
                      {group.works.length} {group.works.length === 1 ? 'work' : 'works'} on this shelf
                    </Link>
                  </div>

                  <ul className="mt-6 grid gap-4 lg:grid-cols-2">
                    {group.works.map((work) => (
                      <li key={`${work.author}\u001f${work.title}`}>
                        <LibraryWorkCard work={work} />
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>

            <AuthorIndex authors={authors} />
          </>
        ) : null}

        <section aria-labelledby="more-to-explore" className="mt-16 border-t border-border pt-10">
          <h2 id="more-to-explore" className="font-serif text-2xl text-foreground">
            More ways to explore
          </h2>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {EXPLORE_TOOLS.map((tool) => (
              <li key={tool.name}>
                {'tab' in tool ? (
                  <SearchControl category={tool.category} tab={tool.tab}>
                    <button
                      type="submit"
                      className="block w-full rounded-lg border border-border bg-card px-4 py-3 text-left transition-colors hover:border-accent/50 hover:bg-accent/5"
                    >
                      <span className="block text-sm font-medium text-foreground">{tool.name}</span>
                      <span className="mt-0.5 block text-xs text-muted-foreground">{tool.description}</span>
                    </button>
                  </SearchControl>
                ) : (
                  <Link
                    href={tool.href}
                    className="block rounded-lg border border-border bg-card px-4 py-3 transition-colors hover:border-accent/50 hover:bg-accent/5"
                  >
                    <span className="block text-sm font-medium text-foreground">{tool.name}</span>
                    <span className="mt-0.5 block text-xs text-muted-foreground">{tool.description}</span>
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </section>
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
