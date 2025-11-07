/**
 * Update coordinates for biblical places after initial import
 * Run this AFTER running the migration and initial import
 */

import * as dotenv from 'dotenv'
import { createClient } from '@supabase/supabase-js'

dotenv.config({ path: '.env.local' })
dotenv.config({ path: '.env' })

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

if (!supabaseUrl || !supabaseKey) {
  throw new Error('Missing Supabase credentials')
}

const supabase = createClient(supabaseUrl, supabaseKey)

const PLACE_COORDINATES: Record<string, { lat: number; lng: number }> = {
  'Jerusalem': { lat: 31.7683, lng: 35.2137 },
  'Bethlehem': { lat: 31.7054, lng: 35.2024 },
  'Nazareth': { lat: 32.6996, lng: 35.3035 },
  'Capernaum': { lat: 32.8803, lng: 35.5753 },
  'Jericho': { lat: 31.8707, lng: 35.4437 },
  'Sea of Galilee': { lat: 32.8333, lng: 35.5833 },
  'Mount Sinai': { lat: 28.5392, lng: 33.9753 },
  'Babylon': { lat: 32.5417, lng: 44.4208 },
  'Nineveh': { lat: 36.3667, lng: 43.1500 },
  'Rome': { lat: 41.9028, lng: 12.4964 },
  'Corinth': { lat: 37.9383, lng: 22.9311 },
  'Ephesus': { lat: 37.9397, lng: 27.3406 },
  'Damascus': { lat: 33.5138, lng: 36.2765 },
  'Samaria': { lat: 32.2769, lng: 35.1933 },
  'Mount of Olives': { lat: 31.7789, lng: 35.2436 },
}

async function updateCoordinates() {
  console.log('Updating coordinates for biblical places...')
  
  for (const [name, coords] of Object.entries(PLACE_COORDINATES)) {
    try {
      // Try using the RPC function if it exists
      const { error: rpcError } = await supabase.rpc('update_biblical_place', {
        place_id: null, // Will be looked up by name
        place_name: name,
        lat: coords.lat,
        lng: coords.lng,
      })

      if (rpcError) {
        // Fallback: direct SQL update
        const { data: place } = await supabase
          .from('biblical_places')
          .select('id')
          .eq('name', name)
          .single()

        if (place) {
          // Use raw SQL via a simple update (coordinates as text won't work)
          // Need to use PostGIS function
          console.log(`⚠ ${name}: Coordinates need manual update via SQL`)
          console.log(`   Run: UPDATE biblical_places SET coordinates = ST_SetSRID(ST_MakePoint(${coords.lng}, ${coords.lat}), 4326) WHERE name = '${name}';`)
        } else {
          console.error(`Place not found: ${name}`)
        }
      } else {
        console.log(`✓ Updated coordinates: ${name}`)
      }
    } catch (error) {
      console.error(`Error updating ${name}:`, error)
    }
  }
}

updateCoordinates()
  .then(() => {
    console.log('\nDone! If coordinates weren\'t updated, run the migration first, then run the SQL commands shown above.')
    process.exit(0)
  })
  .catch((error) => {
    console.error('Fatal error:', error)
    process.exit(1)
  })

