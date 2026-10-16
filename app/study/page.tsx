import { Suspense } from 'react'
import type { Metadata } from 'next'
import { StudyChat } from '@/components/study-chat'

export const metadata: Metadata = {
  title: 'Ask — Veritas ex omnia',
  description: 'Biblical questions answered from the text and the lexicon, saved to your account.',
}

export default function StudyPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-background pt-20" />}>
      <StudyChat />
    </Suspense>
  )
}
