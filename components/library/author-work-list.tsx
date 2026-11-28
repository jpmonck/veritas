import Link from 'next/link'

import { ordinal, workBlurb, type LibraryWork } from '@/lib/library/catalog'
import { eraLabel } from '@/lib/library/eras'
import { workPath } from '@/lib/library/paths'

/**
 * Every work by one author, as a plain link with the two facts a reader needs
 * before choosing: how long it is, and why they might read it.
 *
 * No client state, no disclosure: the whole list is in the server-rendered
 * HTML, so it works before (and without) JavaScript and is the author page's
 * one path into each work index.
 */
export function AuthorWorkList({ works }: { works: readonly LibraryWork[] }) {
  if (works.length === 0) {
    return (
      <p className="mt-6 rounded-lg border border-border bg-muted/30 p-6 text-sm text-muted-foreground">
        No readable work by this author is on the shelf yet.
      </p>
    )
  }

  return (
    <ul className="mt-6 divide-y divide-border rounded-lg border border-border bg-card">
      {works.map((work) => (
        <li key={`${work.author}\u001f${work.title}`}>
          <Link
            href={workPath(work.authorSlug, work.workSlug)}
            className="group block px-5 py-4 hover:bg-accent/[0.035] focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <h3 className="break-words font-serif text-xl leading-tight text-foreground transition-colors group-hover:text-accent">
                {work.title}
              </h3>
              <span className="shrink-0 text-xs tabular-nums text-muted-foreground">
                {work.sections.toLocaleString('en-US')} {work.sections === 1 ? 'section' : 'sections'}
              </span>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              {workBlurb(work.author, work.title)}
            </p>
            <p className="mt-2 text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
              {ordinal(work.century)} century · {eraLabel(work.era)}
            </p>
          </Link>
        </li>
      ))}
    </ul>
  )
}
