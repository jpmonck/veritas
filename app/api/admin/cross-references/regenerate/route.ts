/**
 * Regenerate and persist the AI cross-references for one verse. Operator only.
 *
 * Every other caller of `BibleDataService.getCrossReferences` is a read: the
 * public `POST /api/research/crossrefs`, the research orchestrator's
 * `get_cross_references` tool, the commentary context builder, the exegesis
 * path, sermon generation and the theologian prompt factory. A read must never
 * write. Measured 2026-12-06: five page views of `/search?tab=crossrefs` wrote
 * 50 unverified `source = 'api_generated'` rows, and a crawl did the same on
 * every cold instance because the 24-hour cache is per process.
 *
 * This route is the one deliberate write. It reuses the operator secret and
 * header the batch scripts already send to `/api/translation/ai`
 * (`x-aiv-regenerate: $AIV_REGENERATE_SECRET`), so there is one operator
 * credential and one spelling. Unlike that route — where a missing or wrong
 * header degrades to an ordinary read — this endpoint has no read to fall back
 * to, so it fails closed: 503 when the secret is unset, 401 otherwise.
 *
 * Only the secret justifies the write. A signed-in reader action does not: the
 * row is model output, it is `verified = false`, and it is written into the
 * shared corpus where a later reader cannot tell it from curated text. There is
 * no UI that reviews what would be written, so the operator who holds the
 * secret is the only caller that can make that decision deliberately.
 */
import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { BibleDataService } from '@/lib/services/bible-data-service'
import { safeCompare } from '@/lib/security/timing-safe'
import { logger } from '@/lib/logger'

const RequestSchema = z.object({
  reference: z.string().min(1),
})

/** The header `/api/translation/ai` already reads for this secret. */
const WRITE_HEADER = 'x-aiv-regenerate'

type Authorization = 'ok' | 'not-configured' | 'unauthorized'

function authorize(request: NextRequest): Authorization {
  const expected = process.env.AIV_REGENERATE_SECRET
  // Fail closed: an unset secret means nobody may write, not everybody.
  if (!expected) return 'not-configured'
  const supplied = request.headers.get(WRITE_HEADER)
  if (!supplied || !safeCompare(supplied, expected)) return 'unauthorized'
  return 'ok'
}

export async function POST(request: NextRequest) {
  const authorization = authorize(request)

  if (authorization === 'not-configured') {
    logger.error(
      'AIV_REGENERATE_SECRET is not configured; refusing to persist cross-references.',
    )
    return NextResponse.json(
      {
        success: false,
        error: 'Cross-reference writes are not configured: AIV_REGENERATE_SECRET is unset.',
      },
      { status: 503 },
    )
  }

  if (authorization === 'unauthorized') {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const body = await request.json()
    const { reference } = RequestSchema.parse(body)

    const service = new BibleDataService()
    const { crossReferences, save } = await service.persistGeneratedCrossReferences(reference)

    logger.info(
      `Cross-reference regeneration for ${reference}: ${save?.status ?? 'no-database'} ` +
        `(${save?.saved ?? 0} row(s) written).`,
    )

    return NextResponse.json({ success: true, reference, crossReferences, save })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: 'Invalid request', details: error.errors },
        { status: 400 },
      )
    }
    logger.error('Cross-reference regeneration failed', error)
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to regenerate cross references',
      },
      { status: 500 },
    )
  }
}
