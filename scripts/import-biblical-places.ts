/**
 * Import Biblical Places into Supabase
 * 
 * This script imports biblical places with coordinates, book references, and historical context.
 * Uses multiple data sources to build a comprehensive database.
 */

import * as dotenv from 'dotenv'
import { createClient } from '@supabase/supabase-js'

// Load environment variables from .env.local
dotenv.config({ path: '.env.local' })
dotenv.config({ path: '.env' }) // Fallback to .env

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

if (!supabaseUrl || !supabaseKey) {
  throw new Error('Missing Supabase credentials. Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY')
}

const supabase = createClient(supabaseUrl, supabaseKey)

// Major biblical places with coordinates and metadata
const BIBLICAL_PLACES = [
  // Major Cities
  {
    name: 'Jerusalem',
    alternate_names: ['City of David', 'Zion', 'Ariel', 'Jebus'],
    coordinates: { lat: 31.7683, lng: 35.2137 },
    place_type: 'city',
    country: 'Israel',
    historical_periods: ['patriarchal', 'judges', 'united_kingdom', 'divided_kingdom', 'exile', 'post_exilic', 'intertestamental', 'nt'],
    first_mentioned: 'Genesis 14:18',
    ot_mentions: 811,
    nt_mentions: 144,
    significance: 'Capital of Israel and Judah, site of the Temple, where Jesus was crucified and resurrected',
    kingdom: 'Judah',
    empire: 'Various (Assyrian, Babylonian, Persian, Greek, Roman)',
    periods: [
      { period: 'united_kingdom', kingdom: 'Israel', empire: null, start_year: -1000, end_year: -930 },
      { period: 'divided_kingdom', kingdom: 'Judah', empire: null, start_year: -930, end_year: -586 },
      { period: 'exile', kingdom: null, empire: 'Babylonian', start_year: -586, end_year: -538 },
      { period: 'post_exilic', kingdom: null, empire: 'Persian', start_year: -538, end_year: -332 },
      { period: 'intertestamental', kingdom: null, empire: 'Roman', start_year: -63, end_year: 70 },
      { period: 'nt', kingdom: null, empire: 'Roman', start_year: 1, end_year: 100 },
    ],
    book_references: [
      { book: 'genesis', chapters: [14] },
      { book: '2 samuel', chapters: [5, 6, 7, 8, 11, 12, 15, 19, 24] },
      { book: '1 kings', chapters: [1, 2, 3, 6, 8, 9, 10, 11, 12, 14, 15, 22] },
      { book: '2 kings', chapters: [14, 15, 16, 18, 19, 20, 21, 22, 23, 24, 25] },
      { book: 'psalms', chapters: [48, 51, 68, 76, 87, 102, 122, 125, 128, 137, 147] },
      { book: 'isaiah', chapters: [1, 2, 3, 4, 5, 8, 10, 22, 24, 28, 29, 30, 31, 33, 36, 37, 40, 44, 52, 62, 64, 65, 66] },
      { book: 'jeremiah', chapters: [3, 4, 5, 6, 7, 8, 9, 11, 13, 15, 17, 19, 21, 22, 23, 24, 26, 27, 29, 32, 33, 34, 36, 37, 38, 39, 44, 52] },
      { book: 'matthew', chapters: [2, 3, 4, 5, 16, 20, 21, 23, 24, 26, 27, 28] },
      { book: 'mark', chapters: [3, 7, 10, 11, 13, 14, 15, 16] },
      { book: 'luke', chapters: [2, 4, 9, 13, 17, 18, 19, 21, 22, 23, 24] },
      { book: 'john', chapters: [2, 4, 5, 7, 10, 11, 12, 13, 18, 19, 20] },
      { book: 'acts', chapters: [1, 2, 3, 4, 5, 6, 8, 9, 11, 12, 15, 21, 22, 23, 24, 25, 26] },
    ],
  },
  {
    name: 'Bethlehem',
    alternate_names: ['Ephrathah', 'Bethlehem Ephrathah'],
    coordinates: { lat: 31.7054, lng: 35.2024 },
    place_type: 'city',
    country: 'West Bank',
    historical_periods: ['patriarchal', 'judges', 'united_kingdom', 'nt'],
    first_mentioned: 'Genesis 35:19',
    ot_mentions: 44,
    nt_mentions: 8,
    significance: 'Birthplace of David and Jesus, the Messiah',
    kingdom: 'Judah',
    book_references: [
      { book: 'genesis', chapters: [35, 48] },
      { book: 'ruth', chapters: [1, 2, 4] },
      { book: '1 samuel', chapters: [16, 17, 20] },
      { book: 'micah', chapters: [5] },
      { book: 'matthew', chapters: [2] },
      { book: 'luke', chapters: [2] },
      { book: 'john', chapters: [7] },
    ],
  },
  {
    name: 'Nazareth',
    alternate_names: [],
    coordinates: { lat: 32.6996, lng: 35.3035 },
    place_type: 'city',
    country: 'Israel',
    historical_periods: ['nt'],
    first_mentioned: 'Matthew 2:23',
    ot_mentions: 0,
    nt_mentions: 29,
    significance: 'Hometown of Jesus, where he grew up',
    kingdom: null,
    empire: 'Roman',
    book_references: [
      { book: 'matthew', chapters: [2, 4, 13, 21, 26] },
      { book: 'mark', chapters: [1, 6, 14, 16] },
      { book: 'luke', chapters: [1, 2, 4, 18, 24] },
      { book: 'john', chapters: [1, 7, 18, 19] },
      { book: 'acts', chapters: [2, 4, 6, 10, 22, 24, 26] },
    ],
  },
  {
    name: 'Capernaum',
    alternate_names: ['Capharnaum'],
    coordinates: { lat: 32.8803, lng: 35.5753 },
    place_type: 'city',
    country: 'Israel',
    historical_periods: ['nt'],
    first_mentioned: 'Matthew 4:13',
    ot_mentions: 0,
    nt_mentions: 16,
    significance: 'Base of Jesus\' ministry in Galilee, "his own city"',
    kingdom: null,
    empire: 'Roman',
    book_references: [
      { book: 'matthew', chapters: [4, 8, 9, 11, 17] },
      { book: 'mark', chapters: [1, 2, 3, 9] },
      { book: 'luke', chapters: [4, 7, 10] },
      { book: 'john', chapters: [2, 4, 6] },
    ],
  },
  {
    name: 'Jericho',
    alternate_names: ['City of Palms'],
    coordinates: { lat: 31.8707, lng: 35.4437 },
    place_type: 'city',
    country: 'West Bank',
    historical_periods: ['exodus', 'judges', 'united_kingdom', 'divided_kingdom', 'nt'],
    first_mentioned: 'Numbers 22:1',
    ot_mentions: 57,
    nt_mentions: 7,
    significance: 'First city conquered in the Promised Land, site of famous walls falling',
    kingdom: 'Judah',
    book_references: [
      { book: 'numbers', chapters: [22, 26, 31, 33, 34, 35, 36] },
      { book: 'deuteronomy', chapters: [32, 34] },
      { book: 'joshua', chapters: [2, 3, 4, 5, 6, 7, 8, 10, 12, 13, 16, 18, 20] },
      { book: 'judges', chapters: [1, 3] },
      { book: '2 kings', chapters: [2, 25] },
      { book: 'luke', chapters: [10, 18, 19] },
    ],
  },
  {
    name: 'Sea of Galilee',
    alternate_names: ['Lake Gennesaret', 'Sea of Tiberias', 'Lake Kinneret'],
    coordinates: { lat: 32.8333, lng: 35.5833 },
    place_type: 'sea',
    country: 'Israel',
    historical_periods: ['ot', 'nt'],
    first_mentioned: 'Numbers 34:11',
    ot_mentions: 12,
    nt_mentions: 16,
    significance: 'Center of Jesus\' ministry, location of many miracles',
    kingdom: null,
    empire: null,
    book_references: [
      { book: 'numbers', chapters: [34] },
      { book: 'joshua', chapters: [12, 13] },
      { book: 'matthew', chapters: [4, 8, 13, 14, 15, 17] },
      { book: 'mark', chapters: [1, 3, 4, 5, 6, 7] },
      { book: 'luke', chapters: [5, 8] },
      { book: 'john', chapters: [6, 21] },
    ],
  },
  {
    name: 'Mount Sinai',
    alternate_names: ['Horeb', 'Mount Horeb'],
    coordinates: { lat: 28.5392, lng: 33.9753 },
    place_type: 'mountain',
    country: 'Egypt',
    historical_periods: ['exodus'],
    first_mentioned: 'Exodus 3:1',
    ot_mentions: 35,
    nt_mentions: 1,
    significance: 'Where God gave the Ten Commandments to Moses',
    kingdom: null,
    empire: null,
    book_references: [
      { book: 'exodus', chapters: [3, 4, 19, 24, 31, 34] },
      { book: 'leviticus', chapters: [7, 25, 26, 27] },
      { book: 'numbers', chapters: [3, 10, 28] },
      { book: 'deuteronomy', chapters: [1, 4, 5, 9, 18, 33] },
      { book: '1 kings', chapters: [19] },
      { book: 'malachi', chapters: [4] },
      { book: 'acts', chapters: [7] },
    ],
  },
  {
    name: 'Babylon',
    alternate_names: ['Babel'],
    coordinates: { lat: 32.5417, lng: 44.4208 },
    place_type: 'city',
    country: 'Iraq',
    historical_periods: ['patriarchal', 'exile', 'nt'],
    first_mentioned: 'Genesis 10:10',
    ot_mentions: 287,
    nt_mentions: 12,
    significance: 'Capital of Babylonian Empire, where Jews were exiled',
    kingdom: null,
    empire: 'Babylonian',
    book_references: [
      { book: 'genesis', chapters: [10, 11] },
      { book: '2 kings', chapters: [17, 20, 24, 25] },
      { book: '2 chronicles', chapters: [32, 33, 36] },
      { book: 'ezra', chapters: [1, 2, 5, 6, 7, 8] },
      { book: 'nehemiah', chapters: [1, 2, 13] },
      { book: 'isaiah', chapters: [13, 14, 21, 39, 43, 47, 48] },
      { book: 'jeremiah', chapters: [20, 21, 25, 27, 28, 29, 32, 34, 39, 50, 51, 52] },
      { book: 'ezekiel', chapters: [1, 12, 17, 19, 21, 24, 26, 29, 30, 32, 33, 34, 36, 39, 43, 44, 45] },
      { book: 'daniel', chapters: [1, 2, 3, 4, 5, 7, 8, 9] },
      { book: 'revelation', chapters: [14, 16, 17, 18] },
    ],
  },
  {
    name: 'Nineveh',
    alternate_names: [],
    coordinates: { lat: 36.3667, lng: 43.1500 },
    place_type: 'city',
    country: 'Iraq',
    historical_periods: ['divided_kingdom'],
    first_mentioned: 'Genesis 10:11',
    ot_mentions: 17,
    nt_mentions: 3,
    significance: 'Capital of Assyrian Empire, subject of Jonah\'s prophecy',
    kingdom: null,
    empire: 'Assyrian',
    book_references: [
      { book: 'genesis', chapters: [10] },
      { book: '2 kings', chapters: [19] },
      { book: 'isaiah', chapters: [37] },
      { book: 'jonah', chapters: [1, 2, 3, 4] },
      { book: 'nahum', chapters: [1, 2, 3] },
      { book: 'zephaniah', chapters: [2] },
      { book: 'matthew', chapters: [12] },
      { book: 'luke', chapters: [11] },
    ],
  },
  {
    name: 'Rome',
    alternate_names: [],
    coordinates: { lat: 41.9028, lng: 12.4964 },
    place_type: 'city',
    country: 'Italy',
    historical_periods: ['nt'],
    first_mentioned: 'Acts 2:10',
    ot_mentions: 0,
    nt_mentions: 13,
    significance: 'Capital of Roman Empire, where Paul wrote several letters and was martyred',
    kingdom: null,
    empire: 'Roman',
    book_references: [
      { book: 'acts', chapters: [2, 18, 19, 23, 25, 28] },
      { book: 'romans', chapters: [1, 15, 16] },
      { book: '2 timothy', chapters: [1, 4] },
    ],
  },
  {
    name: 'Corinth',
    alternate_names: [],
    coordinates: { lat: 37.9383, lng: 22.9311 },
    place_type: 'city',
    country: 'Greece',
    historical_periods: ['nt'],
    first_mentioned: 'Acts 18:1',
    ot_mentions: 0,
    nt_mentions: 22,
    significance: 'Important Greek city where Paul established a church',
    kingdom: null,
    empire: 'Roman',
    book_references: [
      { book: 'acts', chapters: [18, 19] },
      { book: '1 corinthians', chapters: [1, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16] },
      { book: '2 corinthians', chapters: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13] },
    ],
  },
  {
    name: 'Ephesus',
    alternate_names: [],
    coordinates: { lat: 37.9397, lng: 27.3406 },
    place_type: 'city',
    country: 'Turkey',
    historical_periods: ['nt'],
    first_mentioned: 'Acts 18:19',
    ot_mentions: 0,
    nt_mentions: 17,
    significance: 'Major city in Asia Minor, site of Artemis temple, where Paul ministered',
    kingdom: null,
    empire: 'Roman',
    book_references: [
      { book: 'acts', chapters: [18, 19, 20] },
      { book: '1 corinthians', chapters: [15, 16] },
      { book: 'ephesians', chapters: [1, 2, 3, 4, 5, 6] },
      { book: '1 timothy', chapters: [1] },
      { book: '2 timothy', chapters: [1, 4] },
      { book: 'revelation', chapters: [1, 2] },
    ],
  },
  {
    name: 'Damascus',
    alternate_names: [],
    coordinates: { lat: 33.5138, lng: 36.2765 },
    place_type: 'city',
    country: 'Syria',
    historical_periods: ['patriarchal', 'united_kingdom', 'divided_kingdom', 'nt'],
    first_mentioned: 'Genesis 14:15',
    ot_mentions: 59,
    nt_mentions: 13,
    significance: 'Where Paul was converted on the road to Damascus',
    kingdom: 'Aram',
    empire: 'Various',
    book_references: [
      { book: 'genesis', chapters: [14, 15] },
      { book: '2 samuel', chapters: [8] },
      { book: '1 kings', chapters: [11, 15, 19, 20, 22] },
      { book: '2 kings', chapters: [5, 6, 8, 9, 12, 13, 14, 15, 16] },
      { book: 'isaiah', chapters: [7, 8, 10, 17] },
      { book: 'jeremiah', chapters: [49] },
      { book: 'ezekiel', chapters: [27, 47] },
      { book: 'amos', chapters: [1, 5] },
      { book: 'acts', chapters: [9, 22, 26] },
      { book: '2 corinthians', chapters: [11] },
      { book: 'galatians', chapters: [1] },
    ],
  },
  {
    name: 'Samaria',
    alternate_names: ['Sebaste'],
    coordinates: { lat: 32.2769, lng: 35.1933 },
    place_type: 'city',
    country: 'West Bank',
    historical_periods: ['divided_kingdom', 'nt'],
    first_mentioned: '1 Kings 16:24',
    ot_mentions: 109,
    nt_mentions: 9,
    significance: 'Capital of Northern Kingdom of Israel',
    kingdom: 'Israel',
    empire: 'Assyrian',
    book_references: [
      { book: '1 kings', chapters: [16, 18, 20, 21, 22] },
      { book: '2 kings', chapters: [1, 2, 3, 5, 6, 7, 10, 13, 14, 15, 17, 18, 23] },
      { book: '2 chronicles', chapters: [18, 22, 25, 28] },
      { book: 'isaiah', chapters: [7, 8, 9, 10, 36] },
      { book: 'jeremiah', chapters: [23, 31, 41] },
      { book: 'ezekiel', chapters: [16, 23] },
      { book: 'hosea', chapters: [7, 8, 13, 14] },
      { book: 'amos', chapters: [3, 4, 6, 8] },
      { book: 'micah', chapters: [1] },
      { book: 'obadiah', chapters: [1] },
      { book: 'john', chapters: [4] },
      { book: 'acts', chapters: [1, 8, 9, 15] },
    ],
  },
  {
    name: 'Mount of Olives',
    alternate_names: ['Mount Olivet'],
    coordinates: { lat: 31.7789, lng: 35.2436 },
    place_type: 'mountain',
    country: 'Israel',
    historical_periods: ['ot', 'nt'],
    first_mentioned: '2 Samuel 15:30',
    ot_mentions: 12,
    nt_mentions: 12,
    significance: 'Where Jesus prayed before his arrest, site of ascension',
    kingdom: 'Judah',
    empire: null,
    book_references: [
      { book: '2 samuel', chapters: [15] },
      { book: '1 kings', chapters: [11] },
      { book: '2 kings', chapters: [23] },
      { book: 'nehemiah', chapters: [8] },
      { book: 'ezekiel', chapters: [11] },
      { book: 'zechariah', chapters: [14] },
      { book: 'matthew', chapters: [21, 24, 26] },
      { book: 'mark', chapters: [11, 13, 14] },
      { book: 'luke', chapters: [19, 21, 22] },
      { book: 'john', chapters: [8] },
      { book: 'acts', chapters: [1] },
    ],
  },
]

async function importPlaces() {
  console.log('Starting biblical places import...')
  let imported = 0
  let errors = 0

  for (const place of BIBLICAL_PLACES) {
    try {
      // Use the RPC function directly - it handles insert/update with coordinates
      const { data, error } = await supabase.rpc('insert_biblical_place', {
        place_name: place.name,
        lat: place.coordinates.lat,
        lng: place.coordinates.lng,
        alternate_names: place.alternate_names || [],
        place_type: place.place_type,
        country: place.country || null,
        historical_periods: place.historical_periods,
        first_mentioned: place.first_mentioned || null,
        ot_mentions: place.ot_mentions,
        nt_mentions: place.nt_mentions,
        book_references: place.book_references || [],
        significance: place.significance || null,
        kingdom: place.kingdom || null,
        empire: place.empire || null,
        periods: place.periods || [],
      })

      if (error) {
        // RPC function doesn't exist or isn't accessible
        // Use a two-step process: insert without coordinates, then update with coordinates
        console.warn(`RPC failed for ${place.name}, using two-step import:`, error.message)
        
        // Step 1: Insert/update without coordinates (coordinates is now nullable)
        const { data: inserted, error: insertError } = await supabase
          .from('biblical_places')
          .upsert(
            {
              name: place.name,
              alternate_names: place.alternate_names || [],
              place_type: place.place_type,
              country: place.country,
              historical_periods: place.historical_periods,
              first_mentioned: place.first_mentioned,
              ot_mentions: place.ot_mentions,
              nt_mentions: place.nt_mentions,
              book_references: place.book_references || [],
              significance: place.significance,
              kingdom: place.kingdom,
              empire: place.empire,
              periods: place.periods || [],
            },
            {
              onConflict: 'name',
            }
          )
          .select()

        if (insertError) {
          console.error(`Error importing ${place.name}:`, insertError)
          errors++
          continue
        }

        const placeId = inserted?.[0]?.id
        if (!placeId) {
          console.error(`No ID returned for ${place.name}`)
          errors++
          continue
        }

        // Step 2: Update coordinates using the update function
        const { error: updateError } = await supabase.rpc('update_biblical_place', {
          place_id: placeId,
          place_name: place.name,
          lat: place.coordinates.lat,
          lng: place.coordinates.lng,
          alternate_names: place.alternate_names || [],
          place_type: place.place_type,
          country: place.country || null,
          historical_periods: place.historical_periods,
          first_mentioned: place.first_mentioned || null,
          ot_mentions: place.ot_mentions,
          nt_mentions: place.nt_mentions,
          book_references: place.book_references || [],
          significance: place.significance || null,
          kingdom: place.kingdom || null,
          empire: place.empire || null,
          periods: place.periods || [],
        })

        if (updateError) {
          console.warn(`⚠ ${place.name}: Imported but coordinates need manual update`)
          console.log(`   Run: UPDATE biblical_places SET coordinates = ST_SetSRID(ST_MakePoint(${place.coordinates.lng}, ${place.coordinates.lat}), 4326) WHERE id = '${placeId}';`)
        } else {
          console.log(`✓ Imported: ${place.name} with coordinates`)
        }
        
        imported++
      } else {
        console.log(`✓ Imported: ${place.name} with coordinates (ID: ${data})`)
        imported++
      }
    } catch (error) {
      console.error(`Error importing ${place.name}:`, error)
      errors++
    }
  }

  console.log(`\nImport complete!`)
  console.log(`✓ Imported: ${imported}`)
  console.log(`✗ Errors: ${errors}`)
  
  if (errors > 0) {
    console.log(`\n⚠️  Some places failed to import.`)
    console.log(`If you see "function not found" errors:`)
    console.log(`1. Make sure the migration was run: supabase/migrations/20250107000004_biblical_places.sql`)
    console.log(`2. Check Supabase Dashboard → Database → Functions to verify insert_biblical_place exists`)
    console.log(`3. If function exists but still fails, check function permissions in Supabase`)
  }
}

// Run the import
importPlaces()
  .then(() => {
    console.log('Done!')
    process.exit(0)
  })
  .catch((error) => {
    console.error('Fatal error:', error)
    process.exit(1)
  })

