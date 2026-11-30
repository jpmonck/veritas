import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { transliterate as greekTransliterate } from 'greek-transliteration'
import { transliterate as hebrewTransliterate } from 'hebrew-transliteration'
import { parseDbPoint } from '@/lib/geo/point'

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

    // Convert the Postgres `point` to Leaflet's [lat, lng] and add
    // transliterated names. `biblical_places.coordinates` is the built-in
    // `point` type, which PostgREST serialises as the string "(lng,lat)"
    // (measured over all 59 rows) — parseDbPoint owns the one flip.
    const places = (data || []).map((place: any) => {
      const coordinates = parseDbPoint(place.coordinates)

      if (!coordinates) {
        console.warn(`[Geography API] Invalid coordinates for place ${place.name}:`, place.coordinates)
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

