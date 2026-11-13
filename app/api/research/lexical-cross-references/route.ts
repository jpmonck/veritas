import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { logger } from '@/lib/logger'
import {
  LexicalCrossReferenceInputError,
  LexicalCrossReferenceUnavailableError,
  lexicalCrossReferenceService,
} from '@/lib/services/lexical-cross-references'

/**
 * GET /api/research/lexical-cross-references
 *
 * Word-based cross-references: verses that use a Strong's number (or a lemma in
 * a named language). Public corpus data, no auth. The durable quota is applied
 * in `proxy.ts` from `./policy.ts`.
 *
 * Examples
 *   ?strongs=G3056                         verses using logos
 *   ?strongs=G3056,G2316&limit=25          verses sharing either word, rarest first
 *   ?lemma=%E1%BD%81%CE%BB%CE%BF%CF%82&language=greek
 *   ?strongs=H7225&book=Genesis            complete ranking inside Genesis
 *   ?reference=Genesis%201:1&language=hebrew&position=1
 *                                          what the first word of Gen 1:1 points to
 *
 * `status` is part of the payload, not just the HTTP code:
 *   ok, no_cross_references, occurrence_not_linked, occurrence_not_found,
 *   word_not_in_lexicon.
 *
 * HTTP mapping: ok / no_cross_references / occurrence_not_linked -> 200 (the
 * search was answered, even when the answer is "nothing"); occurrence_not_found
 * and word_not_in_lexicon -> 404; bad input -> 400; database unavailable -> 503.
 */

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const QuerySchema = z.object({
  strongs: z.string().trim().max(64).optional(),
  lemma: z.string().trim().max(128).optional(),
  language: z.enum(['greek', 'hebrew', 'aramaic']).optional(),
  reference: z.string().trim().max(64).optional(),
  position: z.coerce.number().int().min(1).max(500).optional(),
  book: z.string().trim().max(40).optional(),
  limit: z.coerce.number().int().min(1).max(100).default(50),
})

function json(body: unknown, status: number, cache: 'public' | 'none'): NextResponse {
  return NextResponse.json(body, {
    status,
    headers: {
      'Cache-Control':
        cache === 'public'
          ? // Corpus data changes only on import; letting the CDN hold a
            // result keeps a popular word from re-running the query per reader.
            'public, s-maxage=3600, stale-while-revalidate=300'
          : 'no-store',
    },
  })
}

function badRequest(error: string): NextResponse {
  return json({ success: false, error }, 400, 'none')
}

export async function GET(request: NextRequest): Promise<NextResponse> {
  const params = Object.fromEntries(request.nextUrl.searchParams)
  const parsed = QuerySchema.safeParse(params)

  if (!parsed.success) {
    const detail = parsed.error.issues
      .map((issue) => `${issue.path.join('.') || 'query'}: ${issue.message}`)
      .join('; ')
    return badRequest(`Invalid query parameters (${detail}).`)
  }

  const { strongs, lemma, language, reference, position, book, limit } = parsed.data

  let strongsNumbers: string[] | undefined
  if (strongs !== undefined) {
    strongsNumbers = strongs
      .split(',')
      .map((value) => value.trim())
      .filter(Boolean)
    if (strongsNumbers.length === 0) {
      return badRequest('strongs was supplied but contained no numbers.')
    }
  }

  try {
    const result = await lexicalCrossReferenceService.lookup({
      strongsNumbers,
      lemma,
      language,
      reference,
      position,
      book,
      limit,
    })

    const status =
      result.status === 'occurrence_not_found' || result.status === 'word_not_in_lexicon'
        ? 404
        : 200

    return json({ success: true, ...result }, status, status === 200 ? 'public' : 'none')
  } catch (error) {
    if (error instanceof LexicalCrossReferenceInputError) {
      return badRequest(error.message)
    }
    if (error instanceof LexicalCrossReferenceUnavailableError) {
      // Explicitly not an empty 200. An outage must be distinguishable from
      // "this word has no cross-references".
      return json(
        {
          success: false,
          error: 'The lexical corpus is temporarily unavailable.',
          detail: error.message,
        },
        503,
        'none',
      )
    }

    logger.warn(`[lexical-cross-references] unexpected failure: ${String(error)}`)
    return json({ success: false, error: 'Failed to look up lexical cross-references.' }, 500, 'none')
  }
}
