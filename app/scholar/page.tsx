import type { Metadata } from 'next'
import Link from 'next/link'

import { pageMetadata } from '@/lib/seo'

export const metadata: Metadata = pageMetadata({
  title: 'Scholar: Primary Sources and Research Tools',
  description:
    'Read public-domain historical theology texts and use the Veritas primary-source library for research in patristic, medieval, Reformation and modern theology.',
  path: '/scholar',
})

export default function ScholarPage() {
  return (
    <div className="min-h-screen bg-background py-12">
      <div className="container mx-auto max-w-4xl px-4">
        <header className="mb-10">
          <p className="mb-2 text-sm font-medium uppercase tracking-wide text-accent">Scholar</p>
          <h1 className="font-serif text-4xl text-foreground">Primary sources for theological research</h1>
          <p className="mt-4 max-w-3xl text-muted-foreground">
            The scholar shelf holds complete public-domain editions, addressed section by section, with the source
            edition named on every page and the translator wherever the edition states one.
          </p>
        </header>

        <div className="grid gap-4 sm:grid-cols-2">
          <Link
            href="/scholar/historical-texts"
            className="block rounded-lg border border-border bg-card p-6 transition-colors hover:border-accent/50 hover:bg-accent/5"
          >
            <h2 className="font-serif text-2xl text-foreground">Historical Theology Texts</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Augustine, Chrysostom, Anselm, Edwards, Aquinas, Calvin, Luther and more — read by book, chapter or
              homily, with next/previous navigation.
            </p>
          </Link>

          <Link
            href="/explore"
            className="block rounded-lg border border-border bg-card p-6 transition-colors hover:border-accent/50 hover:bg-accent/5"
          >
            <h2 className="font-serif text-2xl text-foreground">The Library</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              The same works as a shelf: grouped by era, browsable by author, with a one-line reason to read
              each one and a reading page built for long prose.
            </p>
          </Link>
        </div>
      </div>
    </div>
  )
}
