import Link from 'next/link'

import type { SectionLink } from '@/app/scholar/historical-texts/data'
import { workPath } from '@/lib/library/paths'

/**
 * The long-work affordance.
 *
 * Augustine's Trinity is 237 sections and the Summa Theologica is 819 parts; a
 * reader who lands in Book 7 from a search result needs a way to see where they
 * are without pressing Previous thirty times. A native `<details>` gives that
 * with zero JavaScript and no client bundle, and it collapses to one line for
 * the common case of a short work.
 *
 * The list is scoped to the current book. That keeps the Trinity's Book 1 at 29
 * links instead of 237, and still gives the Summa's one-section books a useful
 * "elsewhere in this work" link.
 */
export function SectionNavigator({
  sections,
  work,
  authorSlug,
  workSlug,
  bookNumber,
  chapterNumber,
  total,
}: {
  sections: readonly SectionLink[]
  work: string
  authorSlug: string
  workSlug: string
  bookNumber: number
  chapterNumber: number
  total: number
}) {
  if (sections.length <= 1) return null

  const hrefFor = (section: SectionLink) =>
    `${workPath(authorSlug, workSlug)}/${section.bookNumber}/${section.chapterNumber}`

  return (
    <details className="print-hide group mt-6 rounded-lg border border-border bg-card/60">
      <summary
        aria-label={`Sections in Book ${bookNumber}: ${sections.length} of ${total.toLocaleString()} in this work`}
        className="flex cursor-pointer list-none items-center justify-between gap-3 rounded-lg px-4 py-3 text-sm font-medium text-foreground marker:content-none hover:bg-accent/[0.04]"
      >
        <span>
          Sections in Book {bookNumber}
          <span className="ml-2 font-normal text-muted-foreground">· {sections.length}</span>
        </span>
        <span className="flex items-center gap-2 text-xs text-muted-foreground">
          {total.toLocaleString()} in this work
          <span aria-hidden="true" className="transition-transform group-open:rotate-180">
            ▾
          </span>
        </span>
      </summary>
      <ol className="max-h-80 overflow-y-auto border-t border-border px-2 py-2">
        {sections.map((section) => {
          const current =
            section.bookNumber === bookNumber && section.chapterNumber === chapterNumber
          return (
            <li key={`${section.bookNumber}-${section.chapterNumber}`}>
              <Link
                href={hrefFor(section)}
                aria-current={current ? 'page' : undefined}
                className={`flex items-baseline justify-between gap-3 rounded-md px-2 py-1.5 text-sm ${
                  current
                    ? 'bg-accent/10 font-medium text-foreground'
                    : 'text-muted-foreground hover:bg-accent/[0.05] hover:text-foreground'
                }`}
              >
                <span>{section.label}</span>
                <span className="shrink-0 text-xs tabular-nums text-muted-foreground">
                  {section.sectionNumber > 0 ? `§${section.sectionNumber}` : ''}
                </span>
              </Link>
            </li>
          )
        })}
      </ol>
      <p className="border-t border-border px-4 py-2 text-xs text-muted-foreground">
        <Link href={workPath(authorSlug, workSlug)} className="text-accent underline underline-offset-2">
          Every section of {work}
        </Link>
      </p>
    </details>
  )
}
