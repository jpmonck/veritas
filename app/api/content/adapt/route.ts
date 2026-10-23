import '@/agents/theologians'
import '@/agents/workflows'
import '@/agents/adaptation'
import { getLegacyWorkflow } from '@/agents/core'
import { NextRequest, NextResponse } from 'next/server'
import type { CommentaryQualityReport } from '@/lib/types/commentary-quality'
import type { ContentAdaptationResult } from '@/lib/types/content-adaptation'

interface AdaptRequestBody {
  passage?: string
  commentary?: string
  traditions?: string[]
  includeQuality?: boolean
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json().catch(() => ({}))) as AdaptRequestBody
    const passage = body.passage?.trim()
    let commentary = body.commentary?.trim()
    const traditions =
      Array.isArray(body.traditions) && body.traditions.length > 0 ? body.traditions : undefined

    if (!passage && !commentary) {
      return NextResponse.json(
        { success: false, error: 'Provide either passage or commentary.' },
        { status: 400 },
      )
    }

    let quality: CommentaryQualityReport | null = null

    if (!commentary && passage) {
      const commentaryWorkflow = getLegacyWorkflow('commentary-generation')
      if (!commentaryWorkflow) {
        return NextResponse.json(
          {
            success: false,
            error: 'Commentary workflow is unavailable, cannot generate base commentary.',
          },
          { status: 503 },
        )
      }

      const result = await commentaryWorkflow.run({
        input: {
          passage,
          traditions,
        },
      })

      if (typeof result?.output === 'string') {
        try {
          const parsed = JSON.parse(result.output) as {
            commentary?: string
            quality?: CommentaryQualityReport
          }
          commentary = parsed.commentary ?? ''
          quality = parsed.quality ?? null
        } catch (error) {
          console.warn('Failed to parse commentary workflow output for adaptation', error)
        }
      }

      if (!commentary) {
        return NextResponse.json(
          { success: false, error: 'Failed to generate commentary for adaptation.' },
          { status: 500 },
        )
      }
    }

    const adaptationWorkflow = getLegacyWorkflow('content-adaptation')
    if (!adaptationWorkflow) {
      return NextResponse.json(
        { success: false, error: 'Content adaptation workflow is unavailable.' },
        { status: 503 },
      )
    }

    const adaptationResult = await adaptationWorkflow.run({
      input: {
        passage,
        commentary,
      },
    })

    let adaptations: ContentAdaptationResult | null = null
    if (typeof adaptationResult?.output === 'string') {
      try {
        adaptations = JSON.parse(adaptationResult.output) as ContentAdaptationResult
      } catch (error) {
        console.warn('Failed to parse adaptation output', error)
      }
    }

    return NextResponse.json({
      success: true,
      passage,
      commentary,
      quality: body.includeQuality ? quality : null,
      adaptations,
    })
  } catch (error) {
    console.error('Content adaptation error:', error)
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to adapt commentary',
      },
      { status: 500 },
    )
  }
}

