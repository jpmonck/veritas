import { Suspense } from 'react'
import type { Metadata } from 'next'
import { LexiconBrowse } from '@/components/lexicon/lexicon-browse'
import { LexiconBrowser } from '@/components/lexicon-browser'
import { pageMetadata } from '@/lib/seo'
import { loadLexiconIndex } from '@/lib/seo/lexicon-index'
import { loadLexiconBrowseSummaries } from '@/lib/seo/lexicon-ranges'
import { LexiconIndex } from './lexicon-index'

/**
 * The index below the browser is read from the corpus through Next's data
 * cache for ten minutes (`lib/seo/lexicon-index.ts`). Entry ids and frequency
 * counts only change when a lexicon import runs, and the read is three small
 * indexed queries.
 */

export const metadata: Metadata = pageMetadata({
  // "Lexicon — Veritas ex omnia" is the page's internal name. The words people
  // search for are the languages and the works, so those are the title. The
  // Strong's clause is scoped to the three languages it actually describes:
  // Latin is served from the Clementine Vulgate and has no Strong's number or
  // morphology, so it is named separately rather than folded into that list.
  title: 'Hebrew, Aramaic and Greek Strong\'s lexicon, plus Latin from the Vulgate | Veritas',
  description:
    '14,462 biblical-word entries in Hebrew, Aramaic, Greek and Latin: lemma, transliteration, sound and gloss. Strong\'s, BDB, TBESH, Gesenius and TBESG for the original languages; Latin words from the Clementine Vulgate, which has no Strong\'s numbers or morphology.',
  path: '/lexicon',
})

export default function LexiconPage() {
  return (
    <>
      <Suspense fallback={<div className="min-h-screen bg-background pt-20" />}>
        <LexiconBrowser />
      </Suspense>
      {/* Server-rendered links to the most frequent entries: the page's crawl
          demand. It renders nothing when the corpus read failed. The boundary
          lets the shell flush before the head of the list is serialised, so the
          index adds bytes to the response without delaying first paint.
          It reads only the head of each language's list — the complete ranking
          is on `/lexicon/frequency/<language>`, which keeps this page small. */}
      <Suspense fallback={null}>
        <LexiconIndexSection />
      </Suspense>
      {/* The complete index: every entry, in 500-number ranges. This is the
          server-rendered path that removes the 12,900-entry orphan tail. */}
      <Suspense fallback={null}>
        <LexiconBrowseSection />
      </Suspense>
    </>
  )
}

async function LexiconIndexSection() {
  // The whole language list is read (one cached entry, shared with the
  // frequency pages so the database sees one read) and only its head is
  // serialised, which is where the page weight came from.
  const groups = await loadLexiconIndex()
  return <LexiconIndex groups={groups} />
}

async function LexiconBrowseSection() {
  const summaries = await loadLexiconBrowseSummaries()
  return <LexiconBrowse summaries={summaries} />
}
