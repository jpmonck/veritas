import { Suspense } from 'react'
import type { Metadata } from 'next'
import { StudyChat } from '@/components/study-chat'
import { LibraryShelf } from '@/components/library/library-shelf'
import { pageMetadata, websiteJsonLd } from '@/lib/seo'

export const metadata: Metadata = pageMetadata({
  // The homepage is the ask box, but the title has to answer "what is this
  // site" for every query that lands on it. "Ask — Veritas ex omnia" spent the
  // one title a site is given on a word that describes the widget, not the
  // property, and matched no search anyone types.
  title: 'Veritas ex omnia — interlinear Bible, Hebrew and Greek lexicon',
  description:
    'Read Scripture with the Hebrew, Aramaic and Greek text behind every word, look up 41,678 entries from BDB, TBESH, Gesenius, TBESG and Strong\'s, and ask questions answered from the text.',
  path: '/',
})

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          // The search action is real: `/search?q=` is the same query the
          // search page reads. Nothing else is claimed about the site here.
          // Outside the Suspense boundary so the markup is in the first flush
          // of the document, not in a streamed fragment a non-JS reader has to
          // reassemble.
          __html: JSON.stringify(websiteJsonLd()).replace(/</g, '\\u003c'),
        }}
      />
      <Suspense fallback={<div className="h-[calc(100vh-4rem)] bg-background" />}>
        <StudyChat />
      </Suspense>
      {/*
        A static doorway to the library. It deliberately takes no database
        round trip: the home page is the most performance-sensitive surface,
        and the inventory itself lives at /explore, which reads the corpus.
      */}
      <LibraryShelf />
    </>
  )
}
