import type { Metadata } from 'next'
import Link from 'next/link'

import { passagePath } from '@/lib/bible/passage-route'
import { BIBLE_BOOKS } from '@/lib/constants/books'
import { chapterRoutes } from '@/lib/seo/chapter-sitemap'
import { pageMetadata } from '@/lib/seo'
import { siteUrl } from '@/lib/site'

/**
 * The index of the 1,189 chapter pages.
 *
 * Every chapter has had its own address since 2026-11-21, but nothing listed
 * them: the only inbound links to a chapter page were the previous/next pair
 * inside the class and the occurrence lists of a few lexicon entries. A
 * breadth-first crawl from `/` on 2026-11-24 first reached one at depth 5,
 * against depth 2 for the historical units, whose listing does exist.
 *
 * This page is that listing, and nothing more: it prints every chapter the
 * sitemap advertises, grouped by the canon's own book order, so the count here
 * and the count in `chapterRoutes()` cannot disagree. It invents no summary and
 * carries no text of its own beyond the labels.
 */
export const metadata: Metadata = pageMetadata({
  title: `Bible: all ${chapterRoutes().length.toLocaleString('en-US')} chapter pages | Veritas`,
  description:
    'Every chapter of the Hebrew, Aramaic and Greek text with a gloss for each word and the cached AIV English rendering, listed book by book and linked chapter by chapter.',
  path: '/read',
  type: 'article',
})

export default function ChapterIndexPage() {
  const advertised = new Set(chapterRoutes().map((route) => route.path))
  const books = BIBLE_BOOKS.map((book) => ({
    book,
    chapters: Array.from({ length: book.chapters }, (_, index) => index + 1).filter((chapter) =>
      advertised.has(passagePath(book, chapter)),
    ),
  })).filter((entry) => entry.chapters.length > 0)

  const oldTestament = books.filter((entry) => entry.book.testament === 'old')
  const newTestament = books.filter((entry) => entry.book.testament === 'new')
  const total = books.reduce((sum, entry) => sum + entry.chapters.length, 0)

  return (
    <div className="min-h-screen bg-background pb-16 pt-20">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'CollectionPage',
            '@id': siteUrl('/read#chapters'),
            name: 'Bible chapter pages',
            url: siteUrl('/read'),
            description: `All ${total} chapter pages on Veritas, listed by book.`,
            // The list itself is the 1,189 anchors below. Repeating every one
            // of them inside `itemListElement` doubled the document to ~1 MB
            // for no crawl benefit, so the markup states the count and lets
            // the links do the enumerating.
            mainEntity: {
              '@type': 'ItemList',
              numberOfItems: total,
              itemListOrder: 'https://schema.org/ItemListOrderAscending',
            },
          }).replace(/</g, '\\u003c'),
        }}
      />
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        <nav aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-1 text-xs text-muted-foreground">
            <li>
              <Link href="/" className="underline-offset-4 hover:underline">
                Home
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="text-foreground">
              Bible
            </li>
          </ol>
        </nav>

        <header className="mt-5 border-b border-border/60 pb-6">
          <h1 className="font-serif text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            Bible chapter pages
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            All {total.toLocaleString('en-US')} chapters, each with the stored source text, a gloss
            for every word, and the cached AIV English rendering where the cache holds one. Verse
            numbers follow the English editions this reader serves; a verse an edition does not
            print is skipped rather than shown empty.
          </p>
          <p className="mt-2 text-xs text-muted-foreground">
            Looking for the interactive reader instead?{' '}
            <Link href="/word/read" className="underline underline-offset-4">
              Open it here
            </Link>
            .
          </p>
        </header>

        {[
          { label: 'Old Testament', entries: oldTestament },
          { label: 'New Testament', entries: newTestament },
        ].map((section) => (
          <section key={section.label} className="mt-10">
            <h2 className="font-serif text-2xl text-foreground">{section.label}</h2>
            <div className="mt-4 space-y-5">
              {section.entries.map(({ book, chapters }) => (
                <div key={book.name} className="border-b border-border/40 pb-4">
                  <h3 className="text-sm font-medium text-foreground">{book.name}</h3>
                  <ul className="mt-2 flex flex-wrap gap-x-2 gap-y-1 text-sm">
                    {chapters.map((chapter) => (
                      <li key={chapter}>
                        <Link
                          href={passagePath(book, chapter)}
                          className="inline-flex min-w-8 justify-center rounded-sm px-1.5 py-1 tabular-nums text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                        >
                          {chapter}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  )
}
