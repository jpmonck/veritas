import { NextRequest, NextResponse } from 'next/server'
import { LEXICON_LANGUAGES, searchLexiconCatalog, type LexiconLanguage } from '@/lib/services/lexicon-catalog'

export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest) {
  const language = req.nextUrl.searchParams.get('language') || 'greek'
  if (!LEXICON_LANGUAGES.includes(language as LexiconLanguage)) {
    return NextResponse.json(
      { success: false, error: 'Choose Greek, Hebrew, Aramaic, or Latin.' },
      { status: 400 },
    )
  }

  const offset = Number(req.nextUrl.searchParams.get('offset') || '0')
  const result = await searchLexiconCatalog({
    language: language as LexiconLanguage,
    q: req.nextUrl.searchParams.get('q') || '',
    letter: req.nextUrl.searchParams.get('letter') || '',
    offset: Number.isFinite(offset) ? offset : 0,
  })

  if (result.error) {
    return NextResponse.json({ success: false, error: result.error, words: [] }, { status: 500 })
  }

  return NextResponse.json({ success: true, language, words: result.words })
}
