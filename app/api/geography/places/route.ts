import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { transliterate as greekTransliterate } from 'greek-transliteration'
import { transliterate as hebrewTransliterate } from 'hebrew-transliteration'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

// Map of common biblical place names to their original language forms
const PLACE_NAME_ORIGINALS: Record<string, { greek?: string; hebrew?: string }> = {
  'Jerusalem': { hebrew: 'יְרוּשָׁלַיִם', greek: 'Ἱερουσαλήμ' },
  'Bethlehem': { hebrew: 'בֵּית לֶחֶם', greek: 'Βηθλεέμ' },
  'Nazareth': { hebrew: 'נָצְרַת', greek: 'Ναζαρέτ' },
  'Capernaum': { hebrew: 'כְּפַר נַחוּם', greek: 'Καπερναούμ' },
  'Jericho': { hebrew: 'יְרִיחוֹ', greek: 'Ἰεριχώ' },
  'Sea of Galilee': { hebrew: 'יָם כִּנֶּרֶת', greek: 'θάλασσα τῆς Γαλιλαίας' },
  'Mount Sinai': { hebrew: 'הַר סִינַי', greek: 'ὄρος Σινά' },
  'Babylon': { hebrew: 'בָּבֶל', greek: 'Βαβυλών' },
  'Nineveh': { hebrew: 'נִינְוֵה', greek: 'Νινευή' },
  'Rome': { greek: 'Ρώμη' },
  'Corinth': { greek: 'Κόρινθος' },
  'Ephesus': { greek: 'Ἔφεσος' },
  'Damascus': { hebrew: 'דַּמֶּשֶׂק', greek: 'Δαμασκός' },
  'Samaria': { hebrew: 'שֹׁמְרוֹן', greek: 'Σαμάρεια' },
  'Mount of Olives': { hebrew: 'הַר הַזֵּיתִים', greek: 'ὄρος τῶν ἐλαιῶν' },
}

export async function GET(req: NextRequest) {
  try {
    const searchParams = req.nextUrl.searchParams
    const period = searchParams.get('period') || 'all'
    const book = searchParams.get('book') || 'all'
    const passage = searchParams.get('passage') || ''

    const supabase = createClient(supabaseUrl, supabaseKey)

    // First, get all places to debug
    let query = supabase.from('biblical_places').select('*')

    // Filter by period (historical_periods is a TEXT[] array)
    if (period !== 'all') {
      query = query.contains('historical_periods', [period])
    }

    // Filter by book (book_references is a JSONB array of objects)
    // Note: We'll filter client-side for now as JSONB filtering is complex
    // The API returns all places, and the component can filter if needed

    const { data, error } = await query
    
    if (error) {
      console.error('[Geography API] Query error:', error)
    }
    
    console.log('[Geography API] Raw data from DB:', data?.length || 0, 'records')
    if (data && data.length > 0) {
      console.log('[Geography API] First place sample:', JSON.stringify(data[0], null, 2))
    }

    if (error) {
      console.error('Error fetching places:', error)
      return NextResponse.json(
        { error: 'Failed to fetch places', places: [] },
        { status: 500 }
      )
    }

    console.log(`[Geography API] Fetched ${data?.length || 0} places for period=${period}, book=${book}`)

    // Convert PostGIS POINT to [lat, lng] array and add transliterated names
    const places = (data || []).map((place: any) => {
      let coordinates: [number, number] | null = null
      
      // Handle PostGIS POINT format
      if (place.coordinates) {
        if (typeof place.coordinates === 'string') {
          // PostGIS POINT returns as string "(lng,lat)" or "(x,y)"
          const match = place.coordinates.match(/\(([^,]+),([^)]+)\)/)
          if (match) {
            const lng = parseFloat(match[1])
            const lat = parseFloat(match[2])
            if (!isNaN(lng) && !isNaN(lat)) {
              coordinates = [lat, lng] // [lat, lng] for Leaflet
            }
          }
        } else if (typeof place.coordinates === 'object') {
          // PostGIS returns { x: lng, y: lat }
          if ('x' in place.coordinates && 'y' in place.coordinates) {
            coordinates = [place.coordinates.y, place.coordinates.x] // [lat, lng]
          } else if ('lng' in place.coordinates && 'lat' in place.coordinates) {
            coordinates = [place.coordinates.lat, place.coordinates.lng]
          }
        } else if (Array.isArray(place.coordinates)) {
          // Already an array [lng, lat] or [lat, lng]
          if (place.coordinates.length === 2) {
            // Assume PostGIS format is [lng, lat], convert to [lat, lng]
            const [first, second] = place.coordinates
            // If first is > second and both are reasonable, assume [lng, lat]
            if (Math.abs(first) > Math.abs(second) && Math.abs(first) <= 180) {
              coordinates = [second, first] // [lat, lng]
            } else {
              coordinates = [first, second] // Assume already [lat, lng]
            }
          }
        }
      }

      if (!coordinates || coordinates.length !== 2) {
        console.warn(`[Geography API] Invalid coordinates for place ${place.name}:`, place.coordinates)
        return null
      }
      
      // Validate coordinates are valid numbers
      if (typeof coordinates[0] !== 'number' || typeof coordinates[1] !== 'number' || 
          isNaN(coordinates[0]) || isNaN(coordinates[1])) {
        console.warn(`[Geography API] Invalid coordinate values for place ${place.name}:`, coordinates)
        return null
      }

      // Determine source language based on OT/NT mentions
      const isOT = (place.ot_mentions || 0) > 0
      const isNT = (place.nt_mentions || 0) > 0
      const sourceLang = isNT && !isOT ? 'greek' : isOT ? 'hebrew' : 'greek'

      // Get original language name
      const originalName = PLACE_NAME_ORIGINALS[place.name]
      let transliteratedName: string | undefined

      if (originalName) {
        if (sourceLang === 'hebrew' && originalName.hebrew) {
          try {
            transliteratedName = hebrewTransliterate(originalName.hebrew)
          } catch (e) {
            // Fallback to manual transliteration
            transliteratedName = originalName.hebrew
          }
        } else if (sourceLang === 'greek' && originalName.greek) {
          try {
            transliteratedName = greekTransliterate(originalName.greek)
          } catch (e) {
            transliteratedName = originalName.greek
          }
        }
      }

      return {
        ...place,
        coordinates,
        source_language_name: transliteratedName,
        source_language: sourceLang,
      }
    }).filter((place: any) => place && place.coordinates)

    return NextResponse.json({ places })
  } catch (error) {
    console.error('Geography API error:', error)
    return NextResponse.json(
      { error: 'Internal server error', places: [] },
      { status: 500 }
    )
  }
}

