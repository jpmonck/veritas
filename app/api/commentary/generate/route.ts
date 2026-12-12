import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { createServerSupabaseClient } from '@/lib/supabase/server'
import {
  CommentaryProviderTimeoutError,
  commentaryPipeline,
} from '@/lib/services/commentary-pipeline-service'

/**
 * The commentary call's bounded wall budget is `COMMENTARY_TIMEOUT_MS` (180 s),
 * so the route must be allowed to outlive it: this is the last two minutes for
 * the verifier and the row write after a timed-out provider call, so the reader
 * gets the timeout message instead of a platform kill.
 */
export const maxDuration = 240

const RequestSchema = z.object({
  reference: z.string().min(3),
  scope: z.enum(['verse', 'pericope']).optional(),
  force: z.boolean().optional(),
})

export async function POST(request: NextRequest) {
  try {
    const json = await request.json().catch(() => ({}))
    const parsed = RequestSchema.safeParse(json)

    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: 'Invalid request payload.',
          details: parsed.error.flatten(),
        },
        { status: 400 },
      )
    }

    const supabase = await createServerSupabaseClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    const result = await commentaryPipeline.generate({
      reference: parsed.data.reference,
      scope: parsed.data.scope,
      force: parsed.data.force,
      userId: user?.id ?? null,
    })

    return NextResponse.json({
      success: true,
      cached: result.cached,
      runId: result.runId,
      contextHash: result.contextHash,
      commentary: result.commentary,
      qaReport: result.qaReport,
      // The verifier ran before this payload left the service; the report says
      // what was settled, what was removed, and whether the draft is
      // `unverifiable` because it made no checkable claim (design §4.1).
      verification: result.verification,
      generatedAt: result.generatedAt,
    })
  } catch (error) {
    console.error('Commentary generation error:', error)
    const message = error instanceof Error ? error.message : 'Failed to generate commentary.'
    // A timeout is the provider not answering, so it answers 504 with the
    // timeout message; a completion the reasoning pass consumed answers 500 with
    // the cause named. Both keep the route's existing `{ success, error }` shape,
    // and `code` makes the distinction machine-readable rather than prose-only.
    const timedOut = error instanceof CommentaryProviderTimeoutError
    return NextResponse.json(
      {
        success: false,
        error: message,
        ...(timedOut ? { code: 'timeout' } : {}),
      },
      { status: timedOut ? 504 : 500 },
    )
  }
}

