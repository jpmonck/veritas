import { NextRequest, NextResponse } from 'next/server'

import { isSingleWordQuery } from '@/lib/lexicon/query'
import { searchLexiconAcrossLanguages } from '@/lib/services/lexicon-cross-language'
import { WORD_POINTER_LIMIT, buildWordPointer } from '@/lib/services/lexicon-word-pointer'

/**
 * The lexicon pointer under `/search`.
 *
 * `/search` is a client surface, so the word lookup is one small request made
 * only when the URL carries a single whitespace-free token. It reuses
 * `searchLexiconAcrossLanguages`, the same read the browser's search box uses,
 * and returns at most three reduced matches rather than a catalogue page.
 *
 * The preferred language is Greek because that is the browser's default; the
 * service still searches the other languages the script can reach, and defers
 * the 46k-form Latin scan until the three Strong's lexica have missed. Nothing
 * here runs on a multi-word query or on page load for a passage.
 */
export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest) {
  const q = (req.nextUrl.searchParams.get('q') || '').trim()

  // A passage, a phrase or a question is not a word lookup. Answering without
  // a read keeps the caller honest and makes the "untouched" promise a branch
  // rather than a comment.
  if (!isSingleWordQuery(q)) {
    return NextResponse.json({
      success: true,
      singleToken: false,
      query: q,
      matches: [],
      searched: [],
      failed: [],
    })
  }

  const outcome = await searchLexiconAcrossLanguages({
    preferred: 'greek',
    q,
    limit: WORD_POINTER_LIMIT,
  })

  if (outcome.error) {
    return NextResponse.json(
      {
        success: false,
        singleToken: true,
        query: q,
        matches: [],
        searched: outcome.searched,
        failed: outcome.failed,
        error: outcome.error,
      },
      { status: 500 },
    )
  }

  return NextResponse.json({
    success: true,
    singleToken: true,
    query: q,
    ...buildWordPointer(outcome),
  })
}
