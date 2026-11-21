import Link from 'next/link'

import { LEXICON_RANGE_SIZE, type LexiconBrowseSummary } from '@/lib/seo/lexicon-ranges'

/**
 * The complete browse index served on `/lexicon`.
 *
 * Every entry the site can serve is two clicks from here: `/lexicon` → this
 * range list → the entry. Before it existed, `/lexicon` linked the 1,551 most
 * frequent words and the other ~12,900 entries were reachable only from the
 * sitemap, which is the orphan shape the crawl-demand audit found in education.
 *
 * Plain `<a href>` on purpose: 34 anchors need no router, no prefetch and no
 * hydration, and a crawler sees exactly what a reader does.
 */
export function LexiconBrowse({ summaries }: { summaries: LexiconBrowseSummary[] }) {
  if (summaries.length === 0) return null
  const total = summaries.reduce((sum, summary) => sum + summary.count, 0)

  return (
    <section id="browse-all" className="border-t border-border/60 bg-background pb-16">
      <div className="mx-auto max-w-5xl px-4 pt-10 sm:px-6">
        <h2 className="font-serif text-3xl">Browse every entry</h2>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted-foreground">
          All {total.toLocaleString('en-US')} entries, by language and Strong&rsquo;s-number range. Each
          range page lists at most {LEXICON_RANGE_SIZE} entries as real HTML links, so
          every word in the lexicon is reachable from this page without JavaScript and without relying on
          the sitemap alone.
        </p>

        <div className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {summaries.map((summary) => (
            <div key={summary.language}>
              <Link
                href={summary.path}
                className="font-serif text-2xl text-foreground underline-offset-4 hover:underline"
              >
                {summary.label}
              </Link>
              <p className="mt-1 text-xs tabular-nums text-muted-foreground">
                {summary.count.toLocaleString('en-US')} entries · {summary.ranges.length} range
                {summary.ranges.length === 1 ? '' : 's'}
              </p>
              <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{summary.note}</p>
              <ul className="mt-3 grid gap-x-4 gap-y-1 sm:grid-cols-2 lg:grid-cols-1 [&>li]:text-sm">
                {summary.ranges.map((range) => (
                  <li key={range.key} className="flex items-baseline justify-between gap-3 border-b border-border/40 py-1">
                    <a href={range.path} className="text-foreground underline-offset-4 hover:underline">
                      {range.label}
                    </a>
                    <small className="shrink-0 text-xs tabular-nums text-muted-foreground">
                      {range.count.toLocaleString('en-US')}
                    </small>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
