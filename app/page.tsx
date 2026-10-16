import { Suspense } from 'react'
import type { Metadata } from 'next'
import { StudyChat } from '@/components/study-chat'

export const metadata: Metadata = {
  title: 'Ask — Veritas ex omnia',
  description: 'Ask a biblical question. Answers draw on the text and the Greek, Hebrew, and Aramaic lexicon.',
}

export default function Home() {
  return (
    <Suspense fallback={<div className="h-[calc(100vh-4rem)] bg-background" />}>
      <StudyChat />
    </Suspense>
  )
}
