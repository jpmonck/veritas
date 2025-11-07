import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export async function GET(req: NextRequest) {
  try {
    const searchParams = req.nextUrl.searchParams
    const period = searchParams.get('period') || 'all'

    const supabase = createClient(supabaseUrl, supabaseKey)

    // Try RPC function first (if migration was run)
    let data: any[] | null = null
    let error: any = null

    try {
      const result = await supabase.rpc('get_boundaries_as_geojson', {
        filter_period: period === 'all' ? null : period
      })
      data = result.data
      error = result.error
    } catch (e) {
      // RPC function doesn't exist yet - fallback to direct query
      console.warn('[Boundaries API] RPC function not found, using direct query fallback')
      
      let query = supabase.from('historical_boundaries').select('*')
      if (period !== 'all') {
        query = query.eq('biblical_period', period)
      }
      
      const result = await query
      data = result.data
      error = result.error
    }
    
    console.log(`[Boundaries API] Fetched ${data?.length || 0} boundaries for period=${period}`)
    if (data && data.length > 0) {
      console.log(`[Boundaries API] Sample boundary:`, JSON.stringify(data[0], null, 2))
    }

    if (error) {
      console.error('Error fetching boundaries:', error)
      return NextResponse.json(
        { error: 'Failed to fetch boundaries', boundaries: [] },
        { status: 500 }
      )
    }

    // Convert PostGIS POLYGON (now as GeoJSON) to coordinate arrays
    const boundaries = (data || []).map((boundary: any) => {
      let coordinates: [number, number][] = []
      
      if (boundary.coordinates) {
        try {
          let geoJson: any = boundary.coordinates
          
          // Handle different formats:
          // 1. Already GeoJSON object (from RPC function)
          // 2. GeoJSON string (needs parsing)
          // 3. PostGIS POLYGON string format "(lng,lat),(lng,lat),..."
          // 4. PostGIS POLYGON object with coordinates property
          
          if (typeof geoJson === 'string') {
            // Try parsing as JSON first
            try {
              geoJson = JSON.parse(geoJson)
            } catch {
              // If not JSON, might be PostGIS string format
              const matches = geoJson.match(/\(([^,]+),([^)]+)\)/g)
              if (matches) {
                coordinates = matches.map((match: string) => {
                  const coords = match.match(/\(([^,]+),([^)]+)\)/)
                  if (coords) {
                    const lng = parseFloat(coords[1])
                    const lat = parseFloat(coords[2])
                    return [lat, lng] as [number, number]
                  }
                  return null
                }).filter((c: any): c is [number, number] => c !== null)
              }
              return // Skip rest if we parsed string format
            }
          }
          
          // GeoJSON Polygon format: { type: "Polygon", coordinates: [[[lng, lat], ...]] }
          if (geoJson && geoJson.type === 'Polygon' && geoJson.coordinates && Array.isArray(geoJson.coordinates[0])) {
            // First ring is the exterior boundary
            const coords = geoJson.coordinates[0]
            coordinates = coords.map(([lng, lat]: [number, number]) => [lat, lng] as [number, number])
            console.log(`[Boundaries API] Parsed ${boundary.name}: ${coordinates.length} points`)
          } else if (geoJson && geoJson.coordinates) {
            // Nested structure
            const coords = geoJson.coordinates[0] || geoJson.coordinates
            if (Array.isArray(coords) && coords[0] && Array.isArray(coords[0])) {
              coordinates = coords.map(([lng, lat]: [number, number]) => [lat, lng] as [number, number])
            }
          } else {
            console.warn(`[Boundaries API] Unexpected format for ${boundary.name}:`, typeof geoJson, geoJson)
          }
        } catch (e) {
          console.warn(`[Boundaries API] Could not parse boundary ${boundary.name || boundary.id}:`, e)
          console.warn('  Raw coordinates:', boundary.coordinates)
        }
      }

      return {
        id: boundary.id,
        name: boundary.name,
        description: boundary.description,
        biblical_period: boundary.biblical_period,
        boundary_type: boundary.boundary_type,
        empire: boundary.empire,
        kingdom: boundary.kingdom,
        period_start: boundary.period_start,
        period_end: boundary.period_end,
        color: boundary.color,
        coordinates,
      }
    }).filter((b: any) => b.coordinates && b.coordinates.length > 0)
    
    console.log(`[Boundaries API] Parsed ${boundaries.length} boundaries from ${data?.length || 0} records`)

    return NextResponse.json({ boundaries })
  } catch (error) {
    console.error('Boundaries API error:', error)
    return NextResponse.json(
      { error: 'Internal server error', boundaries: [] },
      { status: 500 }
    )
  }
}

