import { NextRequest, NextResponse } from 'next/server'
import { buildConceptMap } from '@/lib/services/concept-mapper-service'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => ({}))
    const concept = typeof body?.concept === 'string' ? body.concept.trim() : ''

    if (!concept) {
      return NextResponse.json(
        { success: false, error: 'Concept term is required' },
        { status: 400 },
      )
    }

    const conceptMap = await buildConceptMap(concept)

    return NextResponse.json({
      success: true,
      conceptMap,
    })
  } catch (error) {
    console.error('Concept map error:', error)
    const message =
      error instanceof Error ? error.message : 'Failed to build concept map'
    return NextResponse.json(
      {
        success: false,
        error: message,
      },
      { status: 500 },
    )
  }
}


