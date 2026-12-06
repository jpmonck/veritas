/**
 * Read cross-references. Read-only by design.
 *
 * `getCrossReferences` generates on a cache miss but never persists: a page
 * view (`/search?q=<verse>&tab=crossrefs`) or a crawl must not mutate the
 * corpus with unverified `source = 'api_generated'` rows. Persisting is the
 * separate, secret-gated operation in
 * `app/api/admin/cross-references/regenerate`. Do not add a write here.
 */
import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { BibleDataService } from '@/lib/services/bible-data-service'

const RequestSchema = z.object({
  reference: z.string().min(1),
})

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { reference } = RequestSchema.parse(body)

    const service = new BibleDataService()
    const crossRefs = await service.getCrossReferences(reference)

    return NextResponse.json({ success: true, reference, crossReferences: crossRefs })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: 'Invalid request', details: error.errors },
        { status: 400 }
      )
    }
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : 'Failed to get cross references' },
      { status: 500 }
    )
  }
}
