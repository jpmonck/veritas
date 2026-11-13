import { Suspense } from 'react'
import type { Metadata } from 'next'
import { StudyChat } from '@/components/study-chat'
import { pageMetadata } from '@/lib/seo'

export const metadata: Metadata = pageMetadata({
  title: 'Ask — Veritas ex omnia',
  description: 'Ask a biblical question. Answers draw on the text and the Greek, Hebrew, and Aramaic lexicon.',
  path: '/',
})

export default function Home() {
  return (
    <Suspense fallback={<div className="h-[calc(100vh-4rem)] bg-background" />}>
      <StudyChat />
    </Suspense>
  )
}
