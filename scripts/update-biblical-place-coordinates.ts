/**
 * Update Biblical Places Coordinates
 * 
 * This script updates coordinates for places that have NULL coordinates.
 */

import * as dotenv from 'dotenv'
import { createClient } from '@supabase/supabase-js'

// Load environment variables
dotenv.config({ path: '.env.local' })
dotenv.config({ path: '.env' })

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

if (!supabaseUrl || !supabaseKey) {
  throw new Error('Missing Supabase credentials. Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY')
}

const supabase = createClient(supabaseUrl, supabaseKey)

// Coordinates map for places that need updating
const COORDINATES_MAP: Record<string, { lat: number; lng: number }> = {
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
  console.log('Updating biblical place coordinates...\n')

  // First, get all places with NULL coordinates
  const { data: placesWithNullCoords, error: fetchError } = await supabase
    .from('biblical_places')
    .select('id, name')
    .is('coordinates', null)

  if (fetchError) {
    console.error('Error fetching places:', fetchError)
    return
  }

  if (!placesWithNullCoords || placesWithNullCoords.length === 0) {
    console.log('✓ No places with NULL coordinates found.')
    return
  }

  console.log(`Found ${placesWithNullCoords.length} places with NULL coordinates:\n`)

  let updated = 0
  let notFound = 0

  for (const place of placesWithNullCoords) {
    const coords = COORDINATES_MAP[place.name]
    
    if (!coords) {
      console.log(`⚠ ${place.name}: No coordinates in map`)
      notFound++
      continue
    }

    // Update coordinates using the simple RPC function
    const { error: updateError } = await supabase.rpc('update_biblical_place_coordinates', {
      place_id: place.id,
      lat: coords.lat,
      lng: coords.lng,
    })

    if (updateError) {
      console.error(`✗ ${place.name}: Failed to update`)
      console.error(`  Error: ${updateError.message}`)
      console.error(`  Manual SQL: UPDATE biblical_places SET coordinates = ST_SetSRID(ST_MakePoint(${coords.lng}, ${coords.lat}), 4326) WHERE id = '${place.id}';`)
    } else {
      console.log(`✓ ${place.name}: Updated coordinates (${coords.lat}, ${coords.lng})`)
      updated++
    }
  }

  console.log(`\nUpdate complete!`)
  console.log(`✓ Updated: ${updated}`)
  console.log(`⚠ Not found in map: ${notFound}`)

  if (notFound > 0) {
    console.log(`\nPlaces not found in coordinates map:`)
    placesWithNullCoords.forEach(p => {
      if (!COORDINATES_MAP[p.name]) {
        console.log(`  - ${p.name}`)
      }
    })
  }
}

updateCoordinates().catch(console.error)

