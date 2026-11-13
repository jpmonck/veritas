import { Suspense } from 'react'
import type { Metadata } from 'next'
import { StudyChat } from '@/components/study-chat'

// The same chat as the home page, reachable from older links. The home page is
// the canonical one; keeping both indexable would split the same signals.
export const metadata: Metadata = {
  title: 'Ask — Veritas ex omnia',
  description: 'Biblical questions answered from the text and the lexicon, saved to your account.',
  alternates: { canonical: '/' },
}

export default function StudyPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-background pt-20" />}>
      <StudyChat />
    </Suspense>
  )
}
