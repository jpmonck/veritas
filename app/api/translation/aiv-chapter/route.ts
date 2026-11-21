/**
 * One cache-only read for a whole AIV chapter.
 *
 * The reader used to assemble an AIV chapter by calling the per-verse
 * translation route once for every verse. That is both wasteful and unsafe: an
 * anonymous caller is limited to sixty translation requests a minute, and a
 * long chapter (Matthew 26 has 75 verses, Psalm 119 has 176) ran out of quota
 * mid-chapter while the page showed no notice at all. Scripture would simply
 * stop.
 *
 * This route does what the server-rendered chapter page does: one select from
 * `cached_translations`, folded to one row per verse. It contains no
 * generation code and no model import, so reading a chapter cannot spend
 * money, and it is a cheap public read rather than a per-verse quota.
 *
 * The response states its own completeness. `complete: false` with a `missing`
 * list is the honest answer for a chapter the cache does not fully hold; the
 * reader must show that list rather than present a short chapter as whole.
 */
import { NextRequest, NextResponse } from 'next/server'

import { expectedVerseCount, omittedVerseNumbers } from '@/lib/bible/chapter-verse-counts'
import { resolvePassageBook } from '@/lib/bible/passage-route'
import { verseLanguage, withStudyLanguage } from '@/lib/bible/verse-language'
import { canonicalBookKey } from '@/lib/bible/verse-text'
import { BIBLE_BOOKS } from '@/lib/constants/books'
import { loadCachedChapterTranslations } from '@/lib/services/aiv-cache'

export const dynamic = 'force-dynamic'

/** AIV's verse numbers are the English ones, so the WEB map describes them. */
const COUNT_VERSION = 'WEB'

function failure(error: string, status: number, extra: Record<string, unknown> = {}) {
  return NextResponse.json({ success: false, error, ...extra }, { status })
}

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams
  const rawBook = (params.get('book') ?? '').trim()
  const rawChapter = (params.get('chapter') ?? '').trim()

  if (!rawBook) return failure('A book parameter is required.', 400)
  if (!/^\d+$/.test(rawChapter)) return failure('A chapter parameter is required.', 400)

  const chapter = Number(rawChapter)
  const book =
    BIBLE_BOOKS.find((entry) => entry.name.toLowerCase() === rawBook.toLowerCase()) ??
    resolvePassageBook(rawBook)

  if (!book || !Number.isInteger(chapter) || chapter < 1 || chapter > book.chapters) {
    return failure(`“${rawBook} ${rawChapter}” is not a chapter this reader serves.`, 404)
  }

  const canonicalBook = canonicalBookKey(book.name)
  const expected = expectedVerseCount(canonicalBook, chapter, COUNT_VERSION)
  if (expected === null) {
    return failure(`No measured verse count is stored for ${book.name} ${chapter}.`, 500)
  }

  // Slots the English edition intentionally leaves empty are not requested and
  // are never reported missing, exactly as on the server-rendered page.
  const omitted = omittedVerseNumbers(canonicalBook, chapter, COUNT_VERSION)
  const requestedVerses: number[] = []
  for (let verse = 1; verse <= expected; verse++) {
    if (!omitted.has(verse)) requestedVerses.push(verse)
  }

  const requestedMode = params.get('mode') === 'lexicon' ? 'lexicon' : 'auto'
  const uiLanguage = params.get('uiLanguage') ?? params.get('locale') ?? undefined

  const cached = await loadCachedChapterTranslations(book, chapter, requestedVerses, {
    uiLanguage,
    generationMode: requestedMode,
    includeRender: true,
  })

  if (cached.status === 'unconfigured') {
    return failure(
      'The translation cache is not configured on this deployment, so no stored AIV text can be read.',
      503,
      { status: 'unconfigured' },
    )
  }
  if (cached.status === 'read-failed') {
    return failure(
      `The stored AIV text for ${book.name} ${chapter} could not be read just now. Nothing is being shown in its place.`,
      503,
      { status: 'read-failed' },
    )
  }

  const verses = cached.verses.map((entry) => {
    const language = verseLanguage(`${book.name} ${chapter}:${entry.verse}`)
    return {
      verse: entry.verse,
      text: entry.text,
      ...(entry.insights ? { insights: entry.insights } : {}),
      ...(entry.wordStudies
        ? { wordStudies: withStudyLanguage(entry.wordStudies, language) }
        : {}),
      ...(entry.verification ? { verification: entry.verification } : {}),
    }
  })

  const served = new Set(verses.map((entry) => entry.verse))
  const missing = requestedVerses.filter((verse) => !served.has(verse))

  return NextResponse.json({
    success: true,
    status: 'ok',
    book: book.name,
    chapter,
    version: 'AIV',
    cached: true,
    mode: requestedMode,
    uiLanguage: uiLanguage ?? null,
    expected,
    complete: missing.length === 0,
    missing,
    withheld: cached.withheld,
    verses,
  })
}
