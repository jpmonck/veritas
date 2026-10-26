import { NextRequest, NextResponse } from 'next/server'
import { getChapterLexicon } from '@/lib/services/chapter-lexicon'
import { resolvePersonalLexiconViewer } from '@/lib/services/personal-lexicon-viewer'

export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest) {
  const book = req.nextUrl.searchParams.get('book')?.trim() || ''
  const chapter = Number(req.nextUrl.searchParams.get('chapter') || '')
  if (!book || !Number.isInteger(chapter)) {
    return NextResponse.json({ success: false, error: 'Name a book and chapter.' }, { status: 400 })
  }

  // Null for anonymous readers, so this route answers exactly as before for
  // them; the overlay is per-request, never cached across users.
  const viewer = await resolvePersonalLexiconViewer()
  const chapterLexicon = await getChapterLexicon(book, chapter, viewer)
  if (!chapterLexicon) {
    return NextResponse.json({ success: false, error: 'That chapter is not in the Bible list.' }, { status: 404 })
  }

  return NextResponse.json({ success: true, chapter: chapterLexicon })
}
