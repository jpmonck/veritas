import Link from 'next/link'

import { LexiconWordList } from '@/components/lexicon/lexicon-word-list'
import {
  LEXICON_FREQUENCY_PAGE_SIZE,
  LEXICON_FREQUENCY_PATH,
  frequencyPagePath,
  type LexiconFrequencyPage,
  type LexiconFrequencySummary,
} from '@/lib/seo/lexicon-index'

/**
 * The frequency index, in two shapes.
 *
 * `/lexicon` used to carry all 1,540 rows of this list. It now carries a head of
 * twelve per language and links here, so the index page stays a light hub while
 * the whole ranking is still server-rendered, still plain `<a href>`, and still
 * reachable without JavaScript. 250 links a page keeps one document at a
 * quarter of the old index's weight.
 */
function Breadcrumb({ trail }: { trail: { name: string; path?: string; current?: boolean }[] }) {
  return (
    <nav aria-label="Breadcrumb">
      <ol className="flex flex-wrap items-center gap-1 text-xs text-muted-foreground">
        {trail.map((crumb, index) => (
          <li key={`${crumb.name}-${index}`} className="flex items-center gap-1">
            {index > 0 ? <span aria-hidden="true">/</span> : null}
            {crumb.current ? (
              <span aria-current="page" className="text-foreground">
                {crumb.name}
              </span>
            ) : (
              <Link href={crumb.path ?? '/'} className="underline-offset-4 hover:underline">
                {crumb.name}
              </Link>
            )}
          </li>
        ))}
      </ol>
    </nav>
  )
}

/** `/lexicon/frequency`: one card per language, no rows. */
export function LexiconFrequencyHub({ summaries }: { summaries: LexiconFrequencySummary[] }) {
  if (summaries.length === 0) return null
  const total = summaries.reduce((sum, summary) => sum + summary.count, 0)
  const pages = summaries.reduce((sum, summary) => sum + summary.pages, 0)

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-background pb-16">
      <div className="mx-auto max-w-5xl px-4 pt-8 sm:px-6">
        <Breadcrumb
          trail={[
            { name: 'Home', path: '/' },
            { name: 'Lexicon', path: '/lexicon' },
            { name: 'Most frequent words', current: true },
          ]}
        />

        <header className="mt-6 border-b border-border/60 pb-6">
          <h1 className="font-serif text-4xl text-foreground">Most frequent words</h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            The {total.toLocaleString('en-US')} most frequent entries in the corpus, ranked by the
            occurrence count recorded with each one, across {pages} pages of 250 links. Each row is a
            real HTML link to the word&rsquo;s page and needs no JavaScript.
          </p>
        </header>

        <ul className="mt-6 grid gap-8 sm:grid-cols-2">
          {summaries.map((summary) => (
            <li key={summary.language}>
              <Link
                href={summary.path}
                className="font-serif text-2xl text-foreground underline-offset-4 hover:underline"
              >
                {summary.label}
              </Link>
              <p className="mt-1 text-xs tabular-nums text-muted-foreground">
                {summary.count.toLocaleString('en-US')} words · {summary.pages} page
                {summary.pages === 1 ? '' : 's'}
              </p>
              <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{summary.note}</p>
            </li>
          ))}
        </ul>

        <p className="mt-8 text-sm text-muted-foreground">
          Every entry in Strong&rsquo;s-number order is on the{' '}
          <Link href="/lexicon#browse-all" className="text-foreground underline-offset-4 hover:underline">
            lexicon home page
          </Link>
          , in 500-number ranges.
        </p>
      </div>
    </div>
  )
}

/** One page of one language's frequency ranking. */
export function LexiconFrequencyPageView({ page }: { page: LexiconFrequencyPage }) {
  const previous = page.page > 1 ? frequencyPagePath(page.language, page.page - 1) : null
  const next = page.page < page.pages ? frequencyPagePath(page.language, page.page + 1) : null
  const previousFrom = Math.max(1, page.from - LEXICON_FREQUENCY_PAGE_SIZE)
  const nextTo = Math.min(page.total, page.to + LEXICON_FREQUENCY_PAGE_SIZE)

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-background pb-16">
      <div className="mx-auto max-w-5xl px-4 pt-8 sm:px-6">
        <Breadcrumb
          trail={[
            { name: 'Home', path: '/' },
            { name: 'Lexicon', path: '/lexicon' },
            { name: 'Most frequent words', path: LEXICON_FREQUENCY_PATH },
            page.page === 1
              ? { name: page.label, current: true }
              : { name: page.label, path: frequencyPagePath(page.language, 1) },
            ...(page.page === 1
              ? []
              : [{ name: `Words ${page.from}\u2013${page.to}`, current: true }]),
          ]}
        />

        <header className="mt-6 border-b border-border/60 pb-6">
          <h1 className="font-serif text-4xl text-foreground">
            {`${page.label} words by frequency`}
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            Words {page.from.toLocaleString('en-US')} to {page.to.toLocaleString('en-US')} of the{' '}
            {page.total.toLocaleString('en-US')} most frequent {page.label.toLowerCase()} entries,
            highest first. Each row links to its full entry with definition, reference works and
            occurrence verses.
          </p>
          <p className="mt-2 max-w-3xl text-xs leading-relaxed text-muted-foreground">{page.note}</p>
        </header>

        <LexiconWordList entries={page.entries} />

        <nav
          aria-label="Adjacent pages"
          className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-border/60 pt-4 text-sm"
        >
          <div>
            {previous ? (
              <Link href={previous} className="text-foreground underline-offset-4 hover:underline">
                ← Words {previousFrom.toLocaleString('en-US')}–{(page.from - 1).toLocaleString('en-US')}
              </Link>
            ) : null}
          </div>
          <Link href={LEXICON_FREQUENCY_PATH} className="text-muted-foreground underline-offset-4 hover:underline">
            All languages
          </Link>
          <div>
            {next ? (
              <Link href={next} className="text-foreground underline-offset-4 hover:underline">
                Words {(page.to + 1).toLocaleString('en-US')}–{nextTo.toLocaleString('en-US')} →
              </Link>
            ) : null}
          </div>
        </nav>
        <p className="mt-3 text-xs tabular-nums text-muted-foreground">
          Page {page.page} of {page.pages}
        </p>
      </div>
    </div>
  )
}
