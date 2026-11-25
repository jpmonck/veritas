import type { Metadata } from 'next'
import { notFound, permanentRedirect } from 'next/navigation'

import { LexiconEntryView } from '@/app/lexicon/entry-view'
import { normalizeStrongsId } from '@/lib/services/strongs'
import { pageMetadata } from '@/lib/seo'
import { aramaicPathFallback, entryCanonical } from '@/lib/seo/lexicon-entry-route'
import {
  lexiconDescription,
  lexiconPageData,
  lexiconTitle,
} from '@/lib/seo/lexicon'

type PageProps = { params: Promise<{ strongs: string }> }

/**
 * The Aramaic reading of a Strong's number.
 *
 * Aramaic rows are filed under the Hebrew numbering, so `/lexicon/H1005` opens
 * the Hebrew row and the Aramaic one used to be reachable only as
 * `?language=aramaic` — 641 query-string URLs, the largest class left after
 * the 2026-11-24 pass (measured 2026-11-24). This route is their real address:
 * no query string, no near-duplicate canonical, and every link that used the
 * hint now points here.
 *
 * It declares the plain entry as its canonical. Measured 2026-11-25: 639 of
 * the 641 Aramaic rows carry a lemma and definition identical to the Hebrew
 * row under the same number, the two that differ differ only in pointing, and
 * the occurrence counts match row for row. One word should have one indexable
 * address; this page is the Aramaic presentation of it, and the sitemap
 * advertises the canonical entry only.
 */
const ARAMAIC_NUMBER = /^[AH]\d+$/

/** The normalized id, or `null` for a segment that cannot name an Aramaic row. */
function aramaicId(raw: string): string | null {
  const id = normalizeStrongsId(decodeURIComponent(raw))
  return ARAMAIC_NUMBER.test(id) ? id : null
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { strongs } = await params
  const id = aramaicId(strongs)
  const canonical = entryCanonical(id ?? normalizeStrongsId(decodeURIComponent(strongs)))
  const data = id ? await lexiconPageData(id, 'aramaic') : null

  if (!data) {
    return pageMetadata({
      title: `${id ?? normalizeStrongsId(decodeURIComponent(strongs))} — Aramaic Lexicon`,
      description: 'An Aramaic entry in the Veritas lexicon: definition, grammar, occurrences, and cognates.',
      path: canonical,
      type: 'article',
    })
  }

  return pageMetadata({
    title: lexiconTitle(data.entry),
    description: lexiconDescription(data.entry),
    path: canonical,
    type: 'article',
  })
}

export default async function AramaicLexiconEntryPage({ params }: PageProps) {
  const { strongs } = await params
  const id = aramaicId(strongs)
  // A number this route cannot read is not a page: `/lexicon/aramaic/G2316`
  // names no Aramaic word, and answering 200 for it would mint an address with
  // nothing behind it.
  if (!id) notFound()

  const data = await lexiconPageData(id, 'aramaic')
  if (!data) notFound()

  /*
    A number with no Aramaic row still has a real entry. Sending the reader to
    it is the honest answer to "the Aramaic reading of H430": there is none,
    and here is the word. The destination carries no `?language=aramaic`, so it
    cannot bounce back here.
  */
  const fallback = aramaicPathFallback(data.entry.language, data.entry.strongsNumber)
  if (fallback) permanentRedirect(fallback)

  return (
    <LexiconEntryView
      id={data.entry.strongsNumber}
      hint="aramaic"
      canonical={entryCanonical(data.entry.strongsNumber)}
      data={data}
    />
  )
}
