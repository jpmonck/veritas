import '@/agents/theologians'
import '@/agents/workflows'
import { mastra } from '@/agents'
import { NextRequest, NextResponse } from 'next/server'
import type { CommentaryDraft } from '@/lib/types/commentary'
import type { CommentaryQualityReport } from '@/lib/types/commentary-quality'

interface CommentaryRequestBody {
  traditions?: string[]
}

type RouteContext =
  | { params: { passage: string } }
  | { params: Promise<{ passage: string }> }

export async function POST(
  request: NextRequest,
  context: RouteContext,
) {
  try {
    const params = await context.params
    const passage = decodeURIComponent(params.passage)
    const body = (await request.json().catch(() => ({}))) as CommentaryRequestBody

    const workflow = mastra.getWorkflow?.('commentary-generation')
    if (!workflow) {
      return NextResponse.json(
        { success: false, error: 'Commentary workflow is not available.' },
        { status: 503 },
      )
    }

    const traditions =
      Array.isArray(body.traditions) && body.traditions.length > 0 ? body.traditions : undefined

    const result = await workflow.run({
      input: {
        passage,
        traditions,
      },
    })

    const synthOutput = result?.stages?.synthesize?.output ?? result?.output ?? ''
    const qualityOutput = result?.stages?.quality?.output ?? ''

    let commentary: CommentaryDraft | null = null
    if (typeof synthOutput === 'string' && synthOutput.trim().length > 0) {
      try {
        commentary = JSON.parse(synthOutput) as CommentaryDraft
      } catch (err) {
        console.warn('Failed to parse commentary workflow output', err)
      }
    }

    let quality: CommentaryQualityReport | null = null
    if (typeof qualityOutput === 'string' && qualityOutput.trim().length > 0) {
      try {
        quality = JSON.parse(qualityOutput) as CommentaryQualityReport
      } catch (err) {
        console.warn('Failed to parse quality report', err)
      }
    }

    return NextResponse.json({
      success: true,
      passage,
      commentary,
      quality,
    })
  } catch (error) {
    console.error('Commentary generation error:', error)
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to generate commentary',
      },
      { status: 500 },
    )
  }
}

