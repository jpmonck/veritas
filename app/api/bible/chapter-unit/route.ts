import { NextRequest, NextResponse } from 'next/server'
import {
  canonicalStudyVersion,
  getChapterUnits,
  resolveBookRecord,
  resolveChapterReference,
} from '@/lib/services/verse-unit'

export const dynamic = 'force-dynamic'

/**
 * GET /api/bible/chapter-unit?book=Psalms&chapter=119&version=ESV
 *
 * One chapter, truncated glosses, the same `VerseUnit` contract as the
 * single-verse route. The reader already holds the English chapter; this
 * payload carries the source line only, so `translations` stays empty here
 * instead of doubling the bytes and the provider calls for text on screen.
 *
 * `version` still decides the Greek tradition and the expected verse count.
 */
export async function GET(request: NextRequest) {
  const bookInput = request.nextUrl.searchParams.get('book')?.trim() ?? ''
  const chapterParam = request.nextUrl.searchParams.get('chapter')?.trim() ?? ''
  if (!bookInput || !chapterParam) {
    return NextResponse.json(
      { success: false, error: 'Name a book and chapter.' },
      { status: 400 },
    )
  }

  const book = resolveBookRecord(bookInput)
  if (!book) {
    return NextResponse.json(
      { success: false, error: 'That book is not in the Bible list.' },
      { status: 404 },
    )
  }

  const chapter = Number(chapterParam)
  if (!Number.isInteger(chapter) || chapter < 1) {
    return NextResponse.json(
      { success: false, error: 'A chapter must be a whole number of one or more.' },
      { status: 400 },
    )
  }

  const resolved = resolveChapterReference(bookInput, chapter)
  if (!resolved) {
    return NextResponse.json(
      { success: false, error: `That chapter is outside ${book.name}.` },
      { status: 400 },
    )
  }

  const version = canonicalStudyVersion(request.nextUrl.searchParams.get('version'))
  if (!version) {
    return NextResponse.json(
      { success: false, error: 'That translation code is not one this reader serves.' },
      { status: 400 },
    )
  }

  try {
    const chapterUnits = await getChapterUnits(resolved, version)
    return NextResponse.json(
      {
        success: true,
        contractVersion: 1,
        requestedVersion: version,
        book: chapterUnits.book,
        chapter: chapterUnits.chapter,
        units: chapterUnits.units,
      },
      {
        headers: {
          'Cache-Control': 'public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800',
        },
      },
    )
  } catch (error) {
    console.error('chapter-unit read failed:', error)
    return NextResponse.json(
      { success: false, error: 'The source text could not be read right now.' },
      { status: 503 },
    )
  }
}
