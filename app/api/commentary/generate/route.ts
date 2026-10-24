import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { createServerSupabaseClient } from '@/lib/supabase/server'
import { commentaryPipeline } from '@/lib/services/commentary-pipeline-service'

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
    return NextResponse.json(
      {
        success: false,
        error: message,
      },
      { status: 500 },
    )
  }
}

