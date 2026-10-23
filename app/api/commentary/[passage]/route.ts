import '@/agents/theologians'
import '@/agents/workflows'
import { getLegacyWorkflow } from '@/agents/core'
import { NextRequest, NextResponse } from 'next/server'
import type { CommentaryDraft } from '@/lib/types/commentary'
import type { CommentaryQualityReport } from '@/lib/types/commentary-quality'

interface CommentaryRequestBody {
  traditions?: string[]
}

type RouteContext =
  | { params: { passage: string } }
  | { params: Promise<{ passage: string }> }

function readJson<T>(value: unknown): T | null {
  if (value && typeof value === 'object') return value as T
  if (typeof value !== 'string' || value.trim().length === 0) return null
  try {
    return JSON.parse(value) as T
  } catch (err) {
    console.warn('Failed to parse commentary workflow output', err)
    return null
  }
}

export async function POST(
  request: NextRequest,
  context: RouteContext,
) {
  try {
    const params = await context.params
    const passage = decodeURIComponent(params.passage)
    const body = (await request.json().catch(() => ({}))) as CommentaryRequestBody

    const workflow = getLegacyWorkflow('commentary-generation')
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

    const commentary = readJson<CommentaryDraft>(result?.stages?.synthesize?.output)
    const quality = readJson<CommentaryQualityReport>(result?.stages?.quality?.output)

    if (!commentary?.pastoralCommentary) {
      return NextResponse.json(
        { success: false, error: 'The commentary workflow did not return a commentary.' },
        { status: 502 },
      )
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

