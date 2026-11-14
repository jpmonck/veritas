'use client'

import { Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import { BibleReader } from '@/components/bible-reader'
import { Breadcrumbs } from '@/components/breadcrumbs'

function BibleReaderWrapper() {
  const searchParams = useSearchParams()
  const translation = searchParams.get('translation') || 'ESV'
  // Handle legacy AISRC code
  const normalizedTranslation = translation === 'AISRC' ? 'AIV' : translation
  const book = searchParams.get('book') || undefined
  const chapter = searchParams.get('chapter') ? parseInt(searchParams.get('chapter')!) : undefined
  // `null` when the deep link says nothing, so the reader can fall back to the
  // reader's stored preference and then to ON.
  const interlinear = searchParams.get('interlinear')

  return (
    <div className="min-h-screen bg-background pt-20 pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Breadcrumbs />
        <BibleReader 
          translation={normalizedTranslation}
          initialBook={book}
          initialChapter={chapter}
          initialInterlinear={interlinear}
        />
      </div>
    </div>
  )
}

export default function BibleReadPage() {
  return (
    <Suspense fallback={<div className="min-h-screen pt-20">Loading...</div>}>
      <BibleReaderWrapper />
    </Suspense>
  )
}

export const dynamic = 'force-dynamic'

