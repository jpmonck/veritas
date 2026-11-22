import Link from 'next/link'

import { ERA_LABELS } from '@/lib/library/eras'
import type { LibraryAuthor } from '@/lib/library/catalog'
import { authorPath } from '@/lib/library/paths'

/**
 * The author rail: a plain list of links, one per writer.
 *
 * It is the second browse axis (the first is the era shelf above it) and it is
 * the only inbound link to `/explore/authors/<author>`, which in turn links
 * every work that author wrote. Nothing here is client-rendered.
 */
export function AuthorIndex({ authors }: { authors: readonly LibraryAuthor[] }) {
  if (authors.length === 0) return null

  return (
    <section aria-labelledby="library-authors" className="mt-16 border-t border-border pt-10">
      <h2 id="library-authors" className="font-serif text-2xl text-foreground">
        Browse by author
      </h2>
      <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
        {authors.length} writers across the four shelves, from the fourth century to the eighteenth.
      </p>
      <ul className="mt-6 grid gap-x-8 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
        {authors.map((author) => (
          <li key={author.authorSlug}>
            <Link
              href={authorPath(author.authorSlug)}
              className="group flex items-baseline justify-between gap-3 border-b border-border/60 py-2 hover:border-accent/50"
            >
              <span className="min-w-0">
                <span className="block truncate text-sm font-medium text-foreground group-hover:text-accent">
                  {author.author}
                </span>
                <span className="block truncate text-xs text-muted-foreground">
                  {author.authorDates ?? author.eras.map((era) => ERA_LABELS[era]).join(', ')}
                </span>
              </span>
              <span className="shrink-0 text-xs tabular-nums text-muted-foreground">
                {author.works} {author.works === 1 ? 'work' : 'works'}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
