import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { parseDbPoint } from '@/lib/geo/point'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export async function GET(req: NextRequest) {
  try {
    const searchParams = req.nextUrl.searchParams
    const period = searchParams.get('period') || 'all'
    const book = searchParams.get('book') || 'all'

    const supabase = createClient(supabaseUrl, supabaseKey)

    let query = supabase.from('biblical_events').select('*')

    // Filter by period
    if (period !== 'all') {
      query = query.eq('biblical_period', period)
    }

    // Filter by book - skip for now, filter client-side
    // JSONB filtering is complex and causes syntax errors

    const { data, error } = await query

    if (error) {
      console.error('Error fetching events:', error)
      return NextResponse.json(
        { error: 'Failed to fetch events', events: [] },
        { status: 500 }
      )
    }

    // Convert the Postgres `point` to Leaflet's [lat, lng]. PostgREST returns
    // the point as the string "(lng,lat)", not as an { x, y } object, so
    // reading `.y`/`.x` here produced [undefined, undefined] for every row.
    const events = (data || []).map((event: any) => ({
      ...event,
      coordinates: parseDbPoint(event.coordinates),
    })).filter((event: any) => event.coordinates)

    return NextResponse.json({ events })
  } catch (error) {
    console.error('Events API error:', error)
    return NextResponse.json(
      { error: 'Internal server error', events: [] },
      { status: 500 }
    )
  }
}

