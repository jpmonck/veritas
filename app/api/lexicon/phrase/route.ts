import { NextRequest, NextResponse } from 'next/server'
import { PHRASE_PAGE_SIZE, searchPhrase } from '@/lib/services/phrase-search'

export const dynamic = 'force-dynamic'

/**
 * Multi-word phrase search.
 *
 * Separate from `/api/lexicon` because the answer is a different kind of thing:
 * that route returns lexicon ENTRIES, this one returns VERSES in which the typed
 * words are consecutive tokens. Keeping them apart means the single-word result
 * list — pinned by `tests/services/lexicon-search-regression.test.ts` — cannot be
 * disturbed by a phrase query, and a phrase query cannot be answered with an
 * entry that merely mentions the words.
 */
export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get('q') || ''
  if (!q.trim()) {
    return NextResponse.json({ success: false, error: 'Type a phrase of two or more words.' }, { status: 400 })
  }

  const requestedLimit = Number(req.nextUrl.searchParams.get('limit') || String(PHRASE_PAGE_SIZE))
  const requestedOffset = Number(req.nextUrl.searchParams.get('offset') || '0')

  try {
    const result = await searchPhrase(q, {
      limit: Number.isFinite(requestedLimit) ? requestedLimit : PHRASE_PAGE_SIZE,
      offset: Number.isFinite(requestedOffset) ? requestedOffset : 0,
    })
    return NextResponse.json({ success: true, ...result })
  } catch (error) {
    console.error('Phrase search failed:', error instanceof Error ? error.message : error)
    return NextResponse.json(
      { success: false, error: 'The phrase could not be searched. Try again.' },
      { status: 500 },
    )
  }
}
