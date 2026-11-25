import type { ReactNode } from 'react'

type SearchControlProps = {
  /** The `/search` category (`study`, `explore`, `create`, or an alias). */
  category?: string
  /** The tab within that category. */
  tab?: string
  /** A query to run immediately. Pass decoded text; the form encodes it. */
  q?: string
  /** Classes for the form itself. `contents` keeps the parent layout intact. */
  className?: string
  children: ReactNode
}

/**
 * Opens `/search` at one of its views without minting a crawlable URL.
 *
 * `/search` is one indexable, sitemapped page and `category`/`tab` select a
 * view of it; the canonical is `/search` for every view. Emitting those states
 * as anchor hrefs therefore advertised 33 (and previously thousands of) query
 * duplicates of a single document. `/search/semantic` and `/search/cosmic` are
 * the only search sub-pages, and they are separate documents with their own
 * metadata, not tab views.
 *
 * A GET form is the fix rather than a family of new `/search/<category>`
 * paths: the latter would trade duplicate URLs for thin single-purpose pages.
 * It also performs the same navigation with no JavaScript, which keeps these
 * guide pages (mostly server components) free of client-only controls.
 */
export function SearchControl({
  category,
  tab,
  q,
  className = 'contents',
  children,
}: SearchControlProps) {
  return (
    <form action="/search" method="get" className={className}>
      {category ? <input type="hidden" name="category" value={category} /> : null}
      {tab ? <input type="hidden" name="tab" value={tab} /> : null}
      {q ? <input type="hidden" name="q" value={q} /> : null}
      {children}
    </form>
  )
}
