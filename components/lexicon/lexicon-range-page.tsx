import Link from 'next/link'

import { OriginalLanguageText } from '@/components/original-language'
import type {
  LexiconBrowseEntry,
  LexiconBrowseSummary,
  LexiconRange,
} from '@/lib/seo/lexicon-ranges'
import { hasOriginalScript } from '@/lib/script-language'

/**
 * One Strong's-number range: up to 500 entries, each a real link.
 *
 * The class strings live on the `<ul>` as descendant variants rather than on
 * every row, because the page ships the same markup twice (HTML and RSC
 * payload) and 500 copies of a class list is dead weight.
 */
export function LexiconRangePage({
  summary,
  range,
  entries,
}: {
  summary: LexiconBrowseSummary
  range: LexiconRange
  entries: readonly LexiconBrowseEntry[]
}) {
  const index = summary.ranges.findIndex((item) => item.key === range.key)
  const previous = index > 0 ? summary.ranges[index - 1] : null
  const next = index >= 0 && index < summary.ranges.length - 1 ? summary.ranges[index + 1] : null

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-background pb-16">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <nav aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-1 text-xs text-muted-foreground">
            <li>
              <Link href="/" className="underline-offset-4 hover:underline">
                Home
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <Link href="/lexicon" className="underline-offset-4 hover:underline">
                Lexicon
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <Link href={summary.path} className="underline-offset-4 hover:underline">
                {summary.label}
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="text-foreground">
              {range.label}
            </li>
          </ol>
        </nav>

        <header className="mt-6 border-b border-border/60 pb-6">
          <h1 className="font-serif text-4xl text-foreground">
            {summary.label} {range.label}
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            {range.count.toLocaleString('en-US')} {range.count === 1 ? 'entry' : 'entries'} in
            Strong&rsquo;s-number order, each linking to its full entry with definition, reference works
            and occurrence verses.
          </p>
        </header>

        <ul className="mt-6 grid gap-x-8 sm:grid-cols-2 [&>li]:border-b [&>li]:border-border/40 [&>li]:py-1 [&>li]:text-sm sm:[&>li]:truncate [&_a:hover]:underline [&_small]:ml-2 [&_small]:whitespace-nowrap [&_small]:text-xs [&_small]:tabular-nums [&_small]:text-muted-foreground">
          {entries.map((entry) => (
            <li key={entry.strongsNumber}>
              <a href={entry.href}>
                <span className="font-serif" lang={entry.lang} dir={entry.dir}>
                  {entry.lemma || entry.strongsNumber}
                </span>
                {entry.transliteration ? ` ${entry.transliteration}` : ''}
                {entry.gloss ? (
                  hasOriginalScript(entry.gloss) ? (
                    <span className="text-muted-foreground">
                      {' — '}
                      <OriginalLanguageText text={entry.gloss} />
                    </span>
                  ) : (
                    <span className="text-muted-foreground">{` — ${entry.gloss}`}</span>
                  )
                ) : null}
                <small>
                  {entry.strongsNumber}
                  {entry.frequency > 0 ? ` · ${entry.frequency.toLocaleString('en-US')}×` : ''}
                </small>
              </a>
            </li>
          ))}
        </ul>

        <nav aria-label="Adjacent ranges" className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-border/60 pt-4 text-sm">
          <div>
            {previous ? (
              <Link href={previous.path} className="text-foreground underline-offset-4 hover:underline">
                ← {previous.label}
              </Link>
            ) : null}
          </div>
          <Link href={summary.path} className="text-muted-foreground underline-offset-4 hover:underline">
            All {summary.label} ranges
          </Link>
          <div>
            {next ? (
              <Link href={next.path} className="text-foreground underline-offset-4 hover:underline">
                {next.label} →
              </Link>
            ) : null}
          </div>
        </nav>
      </div>
    </div>
  )
}
