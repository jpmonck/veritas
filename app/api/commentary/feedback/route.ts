import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || ''
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || ''

if (!supabaseUrl || !supabaseKey) {
  throw new Error('Supabase credentials are not configured for commentary feedback endpoint.')
}

const supabase = createClient(supabaseUrl, supabaseKey)

interface FeedbackBody {
  commentaryId?: string
  passage?: string
  rating?: number
  notes?: string
  generationDate?: string
  userContext?: Record<string, unknown>
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as FeedbackBody

    const commentaryId = body.commentaryId?.trim()
    const passage = body.passage?.trim()
    const rating =
      typeof body.rating === 'number' && Number.isFinite(body.rating) ? Math.round(body.rating) : null
    const notes = body.notes?.trim()
    const generationDate =
      body.generationDate && !Number.isNaN(Date.parse(body.generationDate))
        ? body.generationDate
        : null
    const userContext = body.userContext || null

    if (!commentaryId || !passage) {
      return NextResponse.json(
        { success: false, error: 'commentaryId and passage are required.' },
        { status: 400 },
      )
    }

    if (rating !== null && (rating < 1 || rating > 5)) {
      return NextResponse.json(
        { success: false, error: 'rating must be between 1 and 5 when provided.' },
        { status: 400 },
      )
    }

    const { error } = await supabase.from('commentary_feedback').insert({
      commentary_id: commentaryId,
      passage,
      rating,
      generation_date: generationDate ? generationDate.slice(0, 10) : null,
      notes: notes || null,
      user_context: userContext,
    })

    if (error) {
      console.error('Failed to store commentary feedback:', error)
      return NextResponse.json(
        { success: false, error: 'Failed to record feedback.' },
        { status: 500 },
      )
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Commentary feedback error:', error)
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Unexpected error',
      },
      { status: 500 },
    )
  }
}

export async function GET(req: NextRequest) {
  try {
    const passage = req.nextUrl.searchParams.get('passage')?.trim()
    if (!passage) {
      return NextResponse.json(
        { success: false, error: 'Passage query parameter is required.' },
        { status: 400 },
      )
    }

    const { data, error } = await supabase
      .from('commentary_feedback')
      .select('rating', { count: 'exact' })
      .eq('passage', passage)

    if (error) {
      console.error('Failed to load feedback summary:', error)
      return NextResponse.json(
        { success: false, error: 'Failed to load feedback summary.' },
        { status: 500 },
      )
    }

    const count = data?.length ?? 0
    const avg =
      count > 0
        ? data!.reduce((sum, row) => sum + (row.rating ?? 0), 0) / count
        : 0

    return NextResponse.json({
      success: true,
      passage,
      averageRating: avg,
      ratingCount: count,
    })
  } catch (error) {
    console.error('Feedback summary error:', error)
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Unexpected error',
      },
      { status: 500 },
    )
  }
}

