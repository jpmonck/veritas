import { NextRequest, NextResponse } from 'next/server'
import { getLexiconOccurrenceVerse } from '@/lib/services/lexicon-catalog'

export const dynamic = 'force-dynamic'

type RouteContext = { params: Promise<{ strongs: string }> }

export async function GET(req: NextRequest, context: RouteContext) {
  const { strongs } = await context.params
  const book = req.nextUrl.searchParams.get('book') || ''
  const chapter = Number(req.nextUrl.searchParams.get('chapter'))
  const verse = Number(req.nextUrl.searchParams.get('verse'))
  if (!book.trim() || !Number.isInteger(chapter) || !Number.isInteger(verse) || chapter < 1 || verse < 1) {
    return NextResponse.json({ success: false, error: 'Choose a verse to read.' }, { status: 400 })
  }

  const occurrence = await getLexiconOccurrenceVerse(
    decodeURIComponent(strongs),
    req.nextUrl.searchParams.get('language'),
    book,
    chapter,
    verse,
  )
  if (!occurrence) {
    return NextResponse.json({ success: false, error: 'That verse is not in this entry.' }, { status: 404 })
  }
  return NextResponse.json({ success: true, occurrence })
}
