import type { Metadata } from 'next'
import { notFound, permanentRedirect } from 'next/navigation'

import { LexiconEntryView } from '@/app/lexicon/entry-view'
import { normalizeStrongsId } from '@/lib/services/strongs'
import { pageMetadata } from '@/lib/seo'
import { aramaicHintRedirect, entryCanonical } from '@/lib/seo/lexicon-entry-route'
import {
  lexiconDescription,
  lexiconPageData,
  lexiconRobots,
  lexiconTitle,
} from '@/lib/seo/lexicon'

type PageProps = { params: Promise<{ strongs: string }>; searchParams: Promise<{ language?: string }> }

const LANGUAGES = /^(greek|hebrew|aramaic|latin)$/

/**
 * The `?language=` hint, or nothing.
 *
 * `/lexicon/H####` resolves Hebrew and Aramaic from the same pathname, so the
 * query used to select which entry was shown. Every other value is ignored:
 * `?language=<anything>` is not a distinct URL, an unknown value collapses to
 * the default entry exactly as the reader would show it, and the known values
 * either name the row the plain URL already opens (Greek, Hebrew, Latin) or
 * have a real path of their own (Aramaic).
 */
function languageHint(raw: string | undefined): string | undefined {
  return typeof raw === 'string' && LANGUAGES.test(raw) ? raw : undefined
}

/**
 * The canonical is always the plain entry, whatever the hint.
 *
 * Measured 2026-11-25: of the 641 Aramaic rows, 639 carry a lemma and
 * definition identical to the Hebrew row filed under the same Strong's number,
 * and the two differ only in pointing; occurrence counts match row for row.
 * The Aramaic reading is the same word, so it must not become a second
 * indexable URL. `/lexicon/aramaic/H####` declares this path as its canonical,
 * and a `?language=aramaic` request is permanently redirected to that page
 * below. A Greek, Hebrew or Latin hint never selected a different row in the
 * first place, so it canonicalises away.
 */
export async function generateMetadata({ params, searchParams }: PageProps): Promise<Metadata> {
  const { strongs } = await params
  const { language } = await searchParams
  const id = normalizeStrongsId(decodeURIComponent(strongs))
  const hint = languageHint(language)

  // The entry itself supplies the title and description. A read that finds
  // nothing keeps a truthful generic answer; the page below is what turns it
  // into a 404, and a 404's metadata is never indexed.
  const data = await lexiconPageData(id, hint)
  const path = entryCanonical(id)
  if (!data) {
    return pageMetadata({
      title: `${id} — Lexicon`,
      description: `${id} in the Veritas lexicon: definition, grammar, occurrences, and cognates.`,
      path,
      type: 'article',
    })
  }

  const metadata = pageMetadata({
    title: lexiconTitle(data.entry),
    description: lexiconDescription(data.entry),
    path,
    type: 'article',
  })
  // The 40 curated Latin entries are in the sitemap and stay indexable. An
  // uncurated Clementine form is reachable by typing it, but 46k of them are
  // not pages to advertise; `follow` keeps the entry's own links useful.
  const robots = lexiconRobots(data.entry)
  return robots ? { ...metadata, robots } : metadata
}

export default async function LexiconEntryPage({ params, searchParams }: PageProps) {
  const { strongs } = await params
  const { language } = await searchParams
  const id = normalizeStrongsId(decodeURIComponent(strongs))
  const hint = languageHint(language)
  const data = await lexiconPageData(id, hint)

  // A number with no entry is not a page. Before this, the route answered 200
  // with "That word is not in the lexicon." in the client bundle — a soft 404
  // that a crawler learns to distrust. `getLexiconEntrySummary` reads the same
  // table with the same key as the reader's own fetch, so this cannot turn a
  // served entry into a 404 on its own; the 14,362 sitemap URLs are those rows.
  if (!data) notFound()

  /*
    The Aramaic hint's real address is the language path. It only redirects
    when the read actually selected the Aramaic row: `?language=aramaic` on a
    Hebrew number did nothing (the plain URL already serves that entry) and
    must keep answering 200 rather than bounce through a page that would send
    it straight back.
  */
  const redirect = aramaicHintRedirect(id, hint, data.entry.language)
  if (redirect) permanentRedirect(redirect)

  return <LexiconEntryView id={id} hint={hint} canonical={entryCanonical(id)} data={data} />
}
