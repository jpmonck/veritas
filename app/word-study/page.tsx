import type { Metadata } from 'next'
import { Lock } from 'lucide-react'

import { WordStudyPanel } from '@/components/word-study/word-study-panel'
import { pageMetadata } from '@/lib/seo'

export const metadata: Metadata = pageMetadata({
  title: 'My word study — Veritas ex omnia',
  description:
    'Your private starred words and study notes across the Greek, Hebrew, Aramaic and Latin lexicons. Exportable at any time.',
  path: '/word-study',
})

export default function WordStudyPage() {
  return (
    <main className="min-h-[calc(100vh-4rem)] bg-background py-12">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <header className="mb-6">
          <p className="flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-muted-foreground">
            <Lock className="h-3.5 w-3.5" aria-hidden="true" />
            Private to your account
          </p>
          <h1 className="mt-2 font-serif text-4xl font-light text-accent">My word study</h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            A place to dwell on particular words: star them across the lexicons, keep your own
            notes beside them, and take the whole record with you. Your notes are stored under your
            user id and enforced by row-level security — they are not part of the lexicon, are not
            shown on any public page, and are not used by the reader or any AI context.
          </p>
        </header>

        <WordStudyPanel />
      </div>
    </main>
  )
}
