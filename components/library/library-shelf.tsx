import Link from 'next/link'

import { FEATURED } from '@/lib/library/catalog'
import { LIBRARY_PATH, workPath } from '@/lib/library/paths'

/**
 * A small shelf under the ask box on the home page.
 *
 * Static on purpose: the home page is the site's most performance-sensitive
 * surface, so it must not take a database round trip to show a doorway. The
 * four featured works are presentation metadata in `lib/library/catalog.ts`,
 * and the "Browse the library" link is the authoritative inventory, which is
 * read from the database when it is opened.
 */
export function LibraryShelf() {
  return (
    <section aria-labelledby="home-library" className="border-t border-border bg-card/40">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-accent">From the library</p>
            <h2 id="home-library" className="mt-2 font-serif text-3xl text-foreground">
              The old books, on a shelf
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
              Public-domain editions of Augustine, Aquinas, Chrysostom, Anselm and more — complete, with the
              edition and source named on every page, and the translator wherever the edition states one.
            </p>
          </div>
          <Link
            href={LIBRARY_PATH}
            className="inline-flex items-center gap-2 rounded-md border border-accent/40 px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent/10"
          >
            Browse the library
            <span aria-hidden="true">→</span>
          </Link>
        </div>

        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURED.map((work) => (
            <li key={`${work.authorSlug}/${work.workSlug}`}>
              <Link
                href={workPath(work.authorSlug, work.workSlug)}
                className="group flex h-full flex-col rounded-lg border border-border bg-background p-5 transition-colors hover:border-accent/50 hover:bg-accent/[0.04]"
              >
                <span className="font-serif text-lg leading-snug text-foreground group-hover:text-accent">
                  {work.title}
                </span>
                <span className="mt-1 text-xs text-muted-foreground">{work.author}</span>
                <span className="mt-3 text-sm leading-relaxed text-muted-foreground">{work.blurb}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
