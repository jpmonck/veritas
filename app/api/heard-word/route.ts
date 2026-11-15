import { NextRequest, NextResponse } from 'next/server'
import { lookupHeardWord } from '@/lib/services/heard-word-search'

export const dynamic = 'force-dynamic'

/**
 * `GET /api/heard-word?q=haris&language=auto`
 *
 * The heard-word lookup. There is no POST: the query is a short string and the
 * answer is cacheable by nothing, so a plain read is the honest shape. The
 * response keeps the sound group and the meaning group in separate fields; a
 * client that merges them would undo the whole point of the surface.
 */
export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get('q') || ''
  if (!q.trim()) {
    return NextResponse.json(
      { success: false, error: 'Type what you think you heard.' },
      { status: 400 },
    )
  }

  const language = req.nextUrl.searchParams.get('language') || 'auto'
  const limit = Number(req.nextUrl.searchParams.get('limit') || '')
  const payload = await lookupHeardWord({
    q,
    language,
    ...(Number.isFinite(limit) && limit > 0 ? { limit } : {}),
  })

  return NextResponse.json({ success: true, ...payload })
}
