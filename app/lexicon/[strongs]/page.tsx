import type { Metadata } from 'next'
import { LexiconEntry } from '@/components/lexicon-entry'
import { normalizeStrongsId } from '@/lib/services/strongs'
import { pageMetadata } from '@/lib/seo'

type PageProps = { params: Promise<{ strongs: string }>; searchParams: Promise<{ language?: string }> }

export async function generateMetadata({ params, searchParams }: PageProps): Promise<Metadata> {
  const { strongs } = await params
  const { language } = await searchParams
  const id = normalizeStrongsId(decodeURIComponent(strongs))

  // `/lexicon/H####` resolves Hebrew and Aramaic from the same pathname; the
  // `language` query selects the displayed entry, so keep it in the canonical
  // rather than collapsing two different entries onto one URL.
  const hint =
    typeof language === 'string' && /^(greek|hebrew|aramaic|latin)$/.test(language)
      ? `?language=${language}`
      : ''

  return pageMetadata({
    title: `${id} — Lexicon`,
    description: `${id} in the Veritas lexicon: definition, grammar, occurrences, and cognates.`,
    path: `/lexicon/${encodeURIComponent(id)}${hint}`,
    type: 'article',
  })
}

export default async function LexiconEntryPage({ params, searchParams }: PageProps) {
  const { strongs } = await params
  const { language } = await searchParams
  const id = normalizeStrongsId(decodeURIComponent(strongs))
  return (
    <div className="min-h-[calc(100vh-4rem)] bg-background pb-16">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <LexiconEntry strongs={id} language={language} />
      </div>
    </div>
  )
}
