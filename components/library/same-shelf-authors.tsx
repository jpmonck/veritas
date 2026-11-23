import Link from 'next/link'

import type { LibraryAuthor } from '@/lib/library/catalog'
import { ERA_LABELS, isEra } from '@/lib/library/eras'
import { authorPath } from '@/lib/library/paths'

/**
 * Authors who share a shelf with the one being read.
 *
 * This is the only cross-link the data supports without speculation: the
 * corpus records an era, not a teacher–student or polemical relationship. The
 * heading says "on this shelf" rather than "related to", so the page never
 * asserts a connection the database cannot show.
 */
export function SameShelfAuthors({
  authors,
  era,
}: {
  authors: readonly LibraryAuthor[]
  era: string
}) {
  if (authors.length === 0) return null

  const label = isEra(era) ? ERA_LABELS[era] : era

  return (
    <section aria-labelledby="same-shelf-authors" className="mt-12 border-t border-border pt-8">
      <h2 id="same-shelf-authors" className="font-serif text-2xl text-foreground">
        Other authors on the {label} shelf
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
  )
}
