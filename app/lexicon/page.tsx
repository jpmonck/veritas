import { Suspense } from 'react'
import type { Metadata } from 'next'
import { LexiconBrowser } from '@/components/lexicon-browser'
import { pageMetadata } from '@/lib/seo'

export const metadata: Metadata = pageMetadata({
  // "Lexicon — Veritas ex omnia" is the page's internal name. The words people
  // search for are the languages and the works, so those are the title.
  title: 'Hebrew, Aramaic and Greek lexicon — Strong\'s, BDB, TBESH | Veritas',
  description:
    'Every biblical word by Strong\'s number, with lemma, transliteration, sound and gloss: 41,678 entries from BDB, TBESH, Gesenius, TBESG and Strong\'s, plus the passages where each word occurs.',
  path: '/lexicon',
})

export default function LexiconPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-background pt-20" />}>
      <LexiconBrowser />
    </Suspense>
  )
}
