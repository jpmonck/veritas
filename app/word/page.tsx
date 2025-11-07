'use client'

import { Suspense } from 'react'
import { TranslationSelector } from '@/components/translation-selector'
import { Breadcrumbs } from '@/components/breadcrumbs'

export default function WordPage() {
  return (
    <div className="min-h-screen bg-background pt-20 pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Suspense fallback={null}>
          <Breadcrumbs />
        </Suspense>
        <TranslationSelector />
      </div>
    </div>
  )
}

export const dynamic = 'force-dynamic'

