import { NextRequest, NextResponse } from 'next/server'
import { getLexiconEntry } from '@/lib/services/lexicon-catalog'
import { resolvePersonalLexiconViewer } from '@/lib/services/personal-lexicon-viewer'
import { normalizeStrongsId } from '@/lib/services/strongs'

export const dynamic = 'force-dynamic'

type RouteContext = { params: Promise<{ strongs: string }> }

export async function GET(req: NextRequest, context: RouteContext) {
  const { strongs } = await context.params
  const viewer = await resolvePersonalLexiconViewer()
  const entry = await getLexiconEntry(
    normalizeStrongsId(decodeURIComponent(strongs)),
    req.nextUrl.searchParams.get('language'),
    viewer,
  )
  if (!entry) {
    return NextResponse.json({ success: false, error: 'That word is not in the lexicon.' }, { status: 404 })
  }
  return NextResponse.json({ success: true, entry })
}
