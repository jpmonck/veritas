import type { Metadata } from 'next'
import Link from 'next/link'

import { pageMetadata } from '@/lib/seo'
import { workBlurb } from '@/lib/library/catalog'

import { ERA_LABELS, ERA_ORDER, listWorks } from './data'
import { workPath } from './slug'

export const revalidate = 3600

export const metadata: Metadata = pageMetadata({
  title: 'Historical Theology Texts: A Public-Domain Reader',
  description:
    'Read public-domain patristic, medieval, Reformation and modern theology texts: Augustine, Chrysostom, Anselm, Edwards, Calvin, Luther, Aquinas and more.',
  path: '/scholar/historical-texts',
  type: 'website',
})

export default async function HistoricalTextsIndexPage() {
  const { works, error } = await listWorks()

  const groups = ERA_ORDER.map((era) => ({
    era,
    label: ERA_LABELS[era],
    works: works.filter((work) => work.era === era),
  })).filter((group) => group.works.length > 0)

  return (
    <div className="min-h-screen bg-background py-12">
      <div className="container mx-auto max-w-5xl px-4">
        <header className="mb-10">
          <p className="mb-2 text-sm font-medium uppercase tracking-wide text-accent">Scholar</p>
          <h1 className="mb-4 font-serif text-4xl text-foreground">Historical Theology Texts</h1>
          <p className="max-w-3xl text-muted-foreground">
            Public-domain primary sources, sectioned from the public-domain editions the library imports
            (Christian Classics Ethereal Library and Project Gutenberg). Every page names its edition and
            source URL, and its translator where the edition states one; nothing here is generated or
            paraphrased.
          </p>
          <p className="mt-4 max-w-3xl text-sm text-muted-foreground">
            {works.length} works, {works.reduce((total, work) => total + work.sections, 0).toLocaleString('en-US')} sections.
            Text is English; the source edition is public domain.
          </p>
          <p className="mt-2 text-sm">
            <Link href="/explore" className="text-accent underline underline-offset-2">
              Browse the same works as a library, shelf by shelf
            </Link>
          </p>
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

        <div className="space-y-12">
          {groups.map((group) => (
            <section key={group.era}>
              <h2 className="mb-4 border-b border-border pb-2 font-serif text-2xl text-foreground">
                {group.label}
              </h2>
              <ul className="grid gap-3 sm:grid-cols-2">
                {group.works.map((work) => (
                  <li key={`${work.author}\u001f${work.title}`}>
                    <Link
                      href={workPath(work.authorSlug, work.workSlug)}
                      className="block h-full rounded-lg border border-border bg-card p-4 transition-colors hover:border-accent/50 hover:bg-accent/5"
                    >
                      <div className="font-serif text-lg text-foreground">{work.title}</div>
                      <div className="mt-1 text-sm text-muted-foreground">
                        {work.author}
                        {work.authorDates ? ` · ${work.authorDates}` : ''}
                      </div>
                      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                        {workBlurb(work.author, work.title)}
                      </p>
                      <div className="mt-3 text-xs text-muted-foreground">
                        {work.sections.toLocaleString('en-US')} {work.sections === 1 ? 'section' : 'sections'}
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </div>
  )
}
