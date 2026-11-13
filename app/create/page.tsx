import { Suspense } from 'react'
import type { Metadata } from 'next'
import { CreateStudio } from '@/components/create-studio'
import { pageMetadata } from '@/lib/seo'

export const metadata: Metadata = pageMetadata({
  title: 'Create — Veritas ex omnia',
  description: 'Sermons, devotionals, and other writing drawn from a passage.',
  path: '/create',
})

export default function CreatePage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-background" />}>
      <CreateStudio />
    </Suspense>
  )
}
