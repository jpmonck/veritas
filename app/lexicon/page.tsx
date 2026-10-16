import { Suspense } from 'react'
import type { Metadata } from 'next'
import { LexiconBrowser } from '@/components/lexicon-browser'

export const metadata: Metadata = {
  title: 'Lexicon — Veritas ex omnia',
  description: 'Greek, Hebrew, and Aramaic words, transliterations, sounds, and glosses.',
}

export default function LexiconPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-background pt-20" />}>
      <LexiconBrowser />
    </Suspense>
  )
}
