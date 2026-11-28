import Link from 'next/link'

import { ERA_LABELS, ERA_ORDER } from '@/lib/library/eras'
import type { LibraryWork } from '@/lib/library/catalog'
import { eraPath, LIBRARY_PATH } from '@/lib/library/paths'

/**
 * Era filter with server-rendered links.
 *
 * Every filter is a real URL (`/explore` and `/explore/era/<era>`), not a query
 * the client rewrites, so a crawled or shared link opens the same shelf. The
 * current shelf is `aria-current="page"`, which is the same state the visual
 * treatment shows.
 */
export function EraFilter({
  works,
  current,
}: {
  works: readonly LibraryWork[]
  current: string | null
}) {
  const total = works.reduce((sum, work) => sum + work.sections, 0)

  const itemClass = (active: boolean) =>
    [
      // `min-h-11` is the 44 px touch target; `items-center` (rather than the
      // baseline pair the pill used at its old height) keeps the label and its
      // count on the pill's centre line.
      'inline-flex min-h-11 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
      active
        ? 'border-accent/60 bg-accent/10 text-foreground'
        : 'border-border text-muted-foreground hover:border-accent/40 hover:text-foreground',
    ].join(' ')

  return (
    <nav aria-label="Filter the library by era" className="flex flex-wrap gap-2">
      <Link href={LIBRARY_PATH} aria-current={current === null ? 'page' : undefined} className={itemClass(current === null)}>
        All eras
        <span className="text-xs tabular-nums text-muted-foreground">
          {works.length} works · {total.toLocaleString('en-US')} parts
        </span>
      </Link>
      {ERA_ORDER.map((era) => {
        const inEra = works.filter((work) => work.era === era)
        if (inEra.length === 0) return null
        return (
          <Link
            key={era}
            href={eraPath(era)}
            aria-current={current === era ? 'page' : undefined}
            className={itemClass(current === era)}
          >
            {ERA_LABELS[era]}
            <span className="text-xs tabular-nums text-muted-foreground">{inEra.length}</span>
          </Link>
        )
      })}
    </nav>
  )
}
