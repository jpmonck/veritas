import { BibleReader } from '@/components/bible-reader'
import { Breadcrumbs } from '@/components/breadcrumbs'
import { editionUnavailabilityForEnv } from '@/lib/bible/edition-availability'

/**
 * Server-rendered shell for the reader.
 *
 * Availability is decided here, from the deployment's environment, and passed
 * to the client reader. Doing it on the server means the picker's first paint
 * is already honest: a hard-gated edition with no provider key (NIV, NLT, AIV
 * on a deployment without one) is never offered as a normal option, not even
 * for the moment before a client fetch resolves.
 */
type PageProps = {
  searchParams: Promise<{
    translation?: string
    book?: string
    chapter?: string
    interlinear?: string
  }>
}

function positiveInteger(raw: string | undefined): number | undefined {
  if (!raw) return undefined
  const parsed = Number.parseInt(raw, 10)
  return Number.isFinite(parsed) && parsed > 0 ? parsed : undefined
}

export default async function BibleReadPage({ searchParams }: PageProps) {
  const params = await searchParams
  // `AISRC` is the pre-rename code for the machine-generated edition.
  const requested = (params.translation || 'ESV').trim() || 'ESV'
  const translation = requested === 'AISRC' ? 'AIV' : requested
  const unserved = editionUnavailabilityForEnv(process.env)

  return (
    <div className="min-h-screen bg-background pt-20 pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Breadcrumbs />
        <BibleReader
          translation={translation}
          initialBook={params.book || undefined}
          initialChapter={positiveInteger(params.chapter)}
          initialInterlinear={params.interlinear ?? null}
          unservedEditions={unserved}
        />
      </div>
    </div>
  )
}

export const dynamic = 'force-dynamic'
