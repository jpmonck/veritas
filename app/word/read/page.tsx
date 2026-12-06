import { notFound } from 'next/navigation'
import { BibleReader } from '@/components/bible-reader'
import { Breadcrumbs } from '@/components/breadcrumbs'
import { editionUnavailabilityForEnv } from '@/lib/bible/edition-availability'
import { resolveReaderEdition } from '@/lib/bible/edition-for-locale'
import { readerRequest } from '@/lib/bible/url-passage'
import { getServerPreferredUiLanguage } from '@/lib/preferences/get-ui-language'

/**
 * Server-rendered shell for the reader.
 *
 * Availability is decided here, from the deployment's environment, and passed
 * to the client reader. Doing it on the server means the picker's first paint
 * is already honest: a hard-gated edition with no provider key (NIV, NLT, AIV
 * on a deployment without one) is never offered as a normal option, not even
 * for the moment before a client fetch resolves.
 *
 * The default edition is decided here too, for the same reason: the first paint
 * of a French reader must already be the French edition. `resolveReaderEdition`
 * holds the precedence (explicit URL, then locale, then ESV). The locale is
 * `getServerPreferredUiLanguage`, the same answer the layout hands the i18n
 * provider for `<html lang>` — one source for "what language is this reader
 * reading in", so the chrome and the scripture cannot disagree. `LanguageSwitcher`
 * refreshes this page after a change, so a reader who has not chosen an edition
 * follows their new language.
 */
type PageProps = {
  searchParams: Promise<{
    translation?: string
    /** The edition API's spelling of the same choice; accepted as an alias. */
    version?: string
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
  const unserved = editionUnavailabilityForEnv(process.env)
  const locale = await getServerPreferredUiLanguage()
  // `AISRC` (the pre-rename code for the machine-generated edition) is folded
  // into `AIV` by `explicitEditionCode`, not by a second alias table here.
  const choice = resolveReaderEdition({ params, locale, unserved })
  /*
   * A URL that names a book or chapter the canon cannot serve is a 404, not a
   * reader shell with an empty source line. `/read/genesis/51` already answered
   * that way; `/word/read?book=Genesis&chapter=51` answered 200 with a page
   * headed "Genesis 51" and a spinner that never resolved.
   */
  const request = readerRequest(params.book, positiveInteger(params.chapter))
  if (request.kind === 'unknown-book' || request.kind === 'out-of-range') notFound()
  const requested = request.kind === 'ok' ? request : null

  return (
    <div className="min-h-screen bg-background pt-20 pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Breadcrumbs />
        {/*
          The reader's visual hierarchy is its own toolbar and text column, so
          the page heading is screen-reader only: the document needs exactly one
          `h1` naming the page, and this surface had none. It is not hidden
          copy — the same words are in the page title and the nav.
        */}
        <h1 className="sr-only">Bible reader</h1>
        <BibleReader
          translation={choice.code}
          initialEditionSource={choice.source}
          initialBook={requested?.book.name ?? (params.book || undefined)}
          initialChapter={requested?.chapter ?? positiveInteger(params.chapter)}
          initialInterlinear={params.interlinear ?? null}
          unservedEditions={unserved}
        />
      </div>
    </div>
  )
}

export const dynamic = 'force-dynamic'
