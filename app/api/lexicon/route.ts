import { NextRequest, NextResponse } from 'next/server'
import { LEXICON_LANGUAGES, searchLexiconCatalog, type LexiconLanguage } from '@/lib/services/lexicon-catalog'
import { searchLexiconAcrossLanguages } from '@/lib/services/lexicon-cross-language'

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
  const q = req.nextUrl.searchParams.get('q') || ''
  const letter = req.nextUrl.searchParams.get('letter') || ''

  // A typed word searches across languages; a letter window is per-language
  // and never fanned out (a browse window has no cross-language meaning). Only
  // the first page of a query fans out: "More entries" pages the selected
  // language, which is the only group that has a continuation.
  if (q.trim() && offset === 0) {
    const outcome = await searchLexiconAcrossLanguages({
      preferred: language as LexiconLanguage,
      q,
      limit: 40,
    })
    const selected = outcome.groups.find((group) => group.language === language)
    if (outcome.error) {
      return NextResponse.json(
        { success: false, error: outcome.error, words: [] },
        { status: 500 },
      )
    }
    return NextResponse.json({
      success: true,
      language,
      // Kept for callers that read one language's page: it is the selected
      // group, never a mixed list. Every result carries its own `language` and
      // the client groups it under a heading.
      words: selected?.words ?? [],
      groups: outcome.groups,
      searched: outcome.searched,
      failed: outcome.failed,
      otherLimit: outcome.otherLimit,
      crossLanguage: outcome.crossLanguage,
    })
  }

  const result = await searchLexiconCatalog({
    language: language as LexiconLanguage,
    q,
    letter,
    offset: Number.isFinite(offset) ? offset : 0,
  })

  if (result.error) {
    return NextResponse.json({ success: false, error: result.error, words: [] }, { status: 500 })
  }

  return NextResponse.json({ success: true, language, words: result.words })
}
