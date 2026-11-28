import Link from 'next/link'

import { ERA_LABELS, isEra } from '@/lib/library/eras'
import { ordinal, workBlurb, type LibraryWork } from '@/lib/library/catalog'
import { workPath } from '@/lib/library/paths'

/**
 * One book on the shelf.
 *
 * A card, not a row: the spine carries the century, the title is set in the
 * display serif the rest of the site uses for headings, and the blurb is the
 * only sentence on the page that is the library's own copy. Everything a
 * reader can check — author, dates, section count, edition — stays in the
 * reader where it already renders.
 *
 * A server component. It is a plain `<a>` under the hood, so it is crawlable
 * and works before hydration. No hover-only information: the blurb and count
 * are always visible.
 */
export function LibraryWorkCard({ work }: { work: LibraryWork }) {
  const eraLabel = isEra(work.era) ? ERA_LABELS[work.era] : work.era

  return (
    <Link
      href={workPath(work.authorSlug, work.workSlug)}
      className="group flex h-full overflow-hidden rounded-lg border border-border bg-card transition-colors hover:border-accent/50 hover:bg-accent/[0.035] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <div
        aria-hidden="true"
        className="flex w-14 shrink-0 flex-col items-center justify-between border-r border-border/70 bg-accent/[0.06] px-2 py-4"
      >
        <span className="font-serif text-2xl leading-none text-accent">{work.century}</span>
        <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground [writing-mode:vertical-rl]">
          {eraLabel}
        </span>
      </div>

      <div className="flex min-w-0 flex-1 flex-col p-5">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="font-serif text-xl leading-tight text-foreground transition-colors group-hover:text-accent">
            {work.title}
          </h3>
          <span className="shrink-0 text-xs tabular-nums text-muted-foreground">
            {work.sections.toLocaleString('en-US')} {work.sections === 1 ? 'part' : 'parts'}
          </span>
        </div>
        <p className="mt-1.5 text-sm text-muted-foreground">
          {work.author}
          {work.authorDates ? ` · ${work.authorDates}` : ''}
        </p>
        <p className="mt-3 flex-1 text-sm leading-relaxed text-muted-foreground">
          {workBlurb(work.author, work.title)}
        </p>
        <p className="mt-4 text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
          {ordinal(work.century)} century · {eraLabel}
        </p>
      </div>
    </Link>
  )
}
