import { NextRequest, NextResponse } from 'next/server'
import { getLexiconCorpusStats } from '@/lib/services/lexicon-reference'
import { normalizeStrongsId } from '@/lib/services/strongs'

export const dynamic = 'force-dynamic'

type RouteContext = { params: Promise<{ strongs: string }> }

/**
 * GET /api/lexicon/G1161/stats
 *
 * The one figure the reader's word card cannot read out of the payloads it
 * already holds: how many stored tokens carry this Strong's number. It is the
 * same arithmetic the lexicon page shows — `lexicon_corpus_summary` over
 * `lexicon_corpus_tokens` — so a card and an entry can never quote two counts
 * for the same word.
 *
 * This exists separately because `/api/lexicon/[strongs]` also hydrates the
 * word's whole occurrence index (tens of thousands of per-verse references for
 * a word like ὁ), which is the wrong payload for a hover. A read that fails is
 * a 503, never a zero: "not measured" and "none" are different answers.
 */
export async function GET(_request: NextRequest, context: RouteContext) {
  const { strongs } = await context.params
  const normalized = normalizeStrongsId(decodeURIComponent(strongs))
  if (!normalized) {
    return NextResponse.json({ success: false, error: 'Name a Strong’s number.' }, { status: 400 })
  }

  const stats = await getLexiconCorpusStats(normalized)
  if (!stats) {
    return NextResponse.json(
      { success: false, error: 'The corpus count could not be read just now.' },
      { status: 503 },
    )
  }

  return NextResponse.json(
    {
      success: true,
      strongs: normalized,
      stats: { totalTokens: stats.totalTokens, totalVerses: stats.totalVerses },
    },
    { headers: { 'Cache-Control': 'public, max-age=600, s-maxage=3600' } },
  )
}
