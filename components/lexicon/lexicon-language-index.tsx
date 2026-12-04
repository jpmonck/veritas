import Link from 'next/link'

import type { LexiconBrowseSummary } from '@/lib/seo/lexicon-ranges'

/**
 * One language's browse hub: every range page, each with its entry count.
 *
 * This is the crawlable parent between `/lexicon` and the 500-entry range
 * documents, and it is the page an entry's visible breadcrumb points up to.
 */
export function LexiconLanguageIndex({ summary }: { summary: LexiconBrowseSummary }) {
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
            <li aria-current="page" className="text-foreground">
              {summary.label}
            </li>
          </ol>
        </nav>

        <header className="mt-6 border-b border-border/60 pb-6">
          <h1 className="font-serif text-4xl text-foreground">{summary.label} lexicon</h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            {summary.count.toLocaleString('en-US')} entries in {summary.ranges.length} range
            {summary.ranges.length === 1 ? '' : 's'}
            {summary.language === 'latin'
              ? ', in curated order — each is a Clementine headword Veritas has defined. Each range is a'
              : ', in Strong’s-number order. Each range is a'}{' '}
            server-rendered list of links; no entry needs JavaScript to be reached.
          </p>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted-foreground">{summary.note}</p>
        </header>

        <ul className="mt-6 grid gap-x-8 gap-y-2 sm:grid-cols-2 lg:grid-cols-3">
          {summary.ranges.map((range) => (
            <li key={range.key} className="flex items-baseline justify-between gap-3 border-b border-border/40 py-1.5">
              <Link href={range.path} className="text-foreground underline-offset-4 hover:underline">
                {range.label}
              </Link>
              <small className="shrink-0 text-xs tabular-nums text-muted-foreground">
                {range.count.toLocaleString('en-US')}
              </small>
            </li>
          ))}
        </ul>

        <p className="mt-8 text-sm text-muted-foreground">
          Looking for the most frequent words first? The{' '}
          <Link href="/lexicon" className="text-foreground underline-offset-4 hover:underline">
            lexicon home page
          </Link>{' '}
          orders them by occurrence and links each one.
        </p>
      </div>
    </div>
  )
}

/**
 * A browse page whose corpus read failed.
 *
 * It answers 200 with a named state instead of a 404, because the range or the
 * language index may exist; the metadata marks the page `noindex` so a transient
 * outage cannot be read as the section being deleted.
 */
export function LexiconIndexUnavailable({ label }: { label: string }) {
  return (
    <div className="min-h-[calc(100vh-4rem)] bg-background pb-16">
      <div className="mx-auto max-w-5xl px-4 pt-10 sm:px-6">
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
            <li aria-current="page" className="text-foreground">
              {label}
            </li>
          </ol>
        </nav>
        <h1 className="mt-6 font-serif text-3xl text-foreground">{label}</h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          The lexicon index could not be read just now. Nothing is being claimed about these entries
          either way; the&nbsp;
          <Link href="/lexicon" className="text-foreground underline-offset-4 hover:underline">
            lexicon home page
          </Link>{' '}
          still works.
        </p>
      </div>
    </div>
  )
}
