import type { Metadata } from 'next'
import { LexiconEntry } from '@/components/lexicon-entry'

type PageProps = { params: Promise<{ strongs: string }>; searchParams: Promise<{ language?: string }> }

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { strongs } = await params
  return {
    title: `${decodeURIComponent(strongs)} — Lexicon`,
  }
}

export default async function LexiconEntryPage({ params, searchParams }: PageProps) {
  const { strongs } = await params
  const { language } = await searchParams
  return (
    <div className="min-h-[calc(100vh-4rem)] bg-background pb-16">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <LexiconEntry strongs={decodeURIComponent(strongs)} language={language} />
      </div>
    </div>
  )
}
