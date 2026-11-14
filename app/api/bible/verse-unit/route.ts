import { NextRequest, NextResponse } from 'next/server'
import {
  canonicalStudyVersion,
  getVerseUnit,
  resolveBookRecord,
  resolveVerseReference,
} from '@/lib/services/verse-unit'

export const dynamic = 'force-dynamic'

/**
 * GET /api/bible/verse-unit?reference=Exodus%203:14&version=ESV
 *
 * One verse, full gloss, one `VerseUnit`. The source read is shared with the
 * chapter route; only the scope of the payload differs.
 *
 * Malformed references are a 400, an unknown book is a 404, and a verse the
 * stored corpus genuinely does not contain (Nehemiah 7:68) is a 200 with an
 * empty-but-valid unit. Corpus text is not user-specific, so the response may
 * be shared-cached; there is no personal lexicon in this contract.
 */
export async function GET(request: NextRequest) {
  const reference = request.nextUrl.searchParams.get('reference')?.trim() ?? ''
  if (!reference) {
    return NextResponse.json(
      { success: false, error: 'Name a verse, for example "Exodus 3:14".' },
      { status: 400 },
    )
  }

  const shape = reference.match(/^(.+?)\s+(\d+):(\d+)$/)
  if (!shape) {
    return NextResponse.json(
      { success: false, error: 'A verse reference must look like "Exodus 3:14".' },
      { status: 400 },
    )
  }

  const book = resolveBookRecord(shape[1] ?? '')
  if (!book) {
    return NextResponse.json(
      { success: false, error: 'That book is not in the Bible list.' },
      { status: 404 },
    )
  }

  const resolved = resolveVerseReference(reference)
  if (!resolved) {
    return NextResponse.json(
      { success: false, error: `That chapter or verse is outside ${book.name}.` },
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
    const unit = await getVerseUnit(resolved, version)
    const shared = unit.translations.length > 0
      ? 'public, max-age=300, s-maxage=3600, stale-while-revalidate=86400'
      : 'public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800'
    return NextResponse.json(
      { success: true, contractVersion: 1, requestedVersion: version, unit },
      { headers: { 'Cache-Control': shared } },
    )
  } catch (error) {
    console.error('verse-unit read failed:', error)
    return NextResponse.json(
      { success: false, error: 'The source text could not be read right now.' },
      { status: 503 },
    )
  }
}
