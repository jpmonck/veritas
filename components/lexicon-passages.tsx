/**
 * Server-rendered verse links for a lexicon entry.
 *
 * The entry's own occurrence index is a client read: it hydrates from
 * `/api/lexicon/[strongs]` and a crawler that does not run JavaScript sees
 * none of it. This block is the indexable half — a bounded list of the verses
 * where the number is attested, each linking to the chapter page at the verse
 * anchor (`/read/psalms/30#v10`).
 *
 * The cap is stated, not hidden: a word with thousands of tokens says how many
 * it is not listing. Nothing here claims to be the complete index.
 */
import Link from 'next/link'

import { passagePath, resolvePassageBook } from '@/lib/bible/passage-route'
import type { LexiconPassageIndex } from '@/lib/services/lexicon-catalog'

export function LexiconPassages({ index }: { index: LexiconPassageIndex | null }) {
  if (!index) return null

  const shownTokens = index.verses.reduce((total, verse) => total + verse.count, 0)
  const remaining =
    index.totalTokens === null ? null : Math.max(0, index.totalTokens - shownTokens)

  if (index.verses.length === 0) {
    return (
      <section aria-labelledby="lexicon-passages" className="mt-10 border-t border-border/60 pt-6">
        <h2 id="lexicon-passages" className="text-lg font-semibold text-foreground">
          Verses where this word occurs
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          {index.status === 'read-failed'
            ? 'The verse index could not be read just now. No occurrence is being claimed either way.'
            : 'No linked occurrence is stored for this entry, so no verse link is offered.'}
        </p>
      </section>
    )
  }

  return (
    <section aria-labelledby="lexicon-passages" className="mt-10 border-t border-border/60 pt-6">
      <h2 id="lexicon-passages" className="text-lg font-semibold text-foreground">
        Verses where this word occurs
      </h2>
      <p className="mt-2 max-w-3xl text-sm text-muted-foreground">
        Each reference opens the chapter page at that verse, with the stored source text and the
        cached AIV rendering. Numbers are English verse numbers.
      </p>
      <ul className="mt-4 grid gap-x-6 gap-y-1.5 text-sm sm:grid-cols-2 lg:grid-cols-3">
        {index.verses.map((verse) => {
          const book = resolvePassageBook(verse.book)
          const label = `${book?.name ?? verse.book} ${verse.chapter}:${verse.verse}`
          return (
            <li key={`${verse.book}-${verse.chapter}-${verse.verse}`} className="min-w-0">
              {book ? (
                <Link
                  href={`${passagePath(book, verse.chapter)}#v${verse.verse}`}
                  className="text-foreground underline-offset-4 hover:underline"
                >
                  {label}
                </Link>
              ) : (
                <span className="text-foreground">{label}</span>
              )}
              {verse.count > 1 ? (
                <span className="ml-1 text-xs tabular-nums text-muted-foreground">
                  {verse.count}×
                </span>
              ) : null}
            </li>
          )
        })}
      </ul>
      <p className="mt-4 text-xs text-muted-foreground">
        Showing {index.verses.length}
        {index.totalVerses !== null ? ` of ${index.totalVerses.toLocaleString('en-US')}` : ''} linked{' '}
        {index.verses.length === 1 ? 'verse' : 'verses'}, in canon order.
        {remaining !== null && remaining > 0
          ? ` ${remaining.toLocaleString('en-US')} more token occurrences are not listed here.`
          : ''}
        {index.complete
          ? ''
          : ` The read stopped after ${index.scannedTokens.toLocaleString('en-US')} token rows, so the count above is the corpus total rather than this list's extent.`}
      </p>
    </section>
  )
}
