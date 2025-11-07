/**
 * Import Sample Historical Boundaries
 * 
 * This script imports sample boundary polygons for demonstration.
 * In production, you'll need actual historical boundary data from
 * historical atlases or geographic datasets.
 * 
 * NOTE: These are simplified examples. Real boundaries need precise
 * polygon coordinates from historical sources.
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

// Sample boundaries - these are simplified examples
// Real boundaries need precise polygon coordinates from historical sources
const SAMPLE_BOUNDARIES = [
  {
    name: 'Kingdom of Israel (United)',
    description: 'United Kingdom under David and Solomon',
    biblical_period: 'united_kingdom',
    empire: null,
    kingdom: 'Israel',
    period_start: -1000,
    period_end: -930,
    // Simplified polygon - approximate boundaries "Dan to Beersheba"
    // Real data needs precise coordinates from historical maps
    polygon: [
      [35.5, 33.0], // Northern point (Dan area)
      [35.3, 32.5],
      [34.8, 31.5], // Western edge
      [35.2, 31.0], // Southern point (Beersheba area)
      [35.8, 31.2],
      [36.0, 32.0], // Eastern edge
      [35.5, 33.0], // Close polygon
    ],
  },
  {
    name: 'Kingdom of Judah',
    description: 'Southern Kingdom after division',
    biblical_period: 'divided_kingdom',
    empire: null,
    kingdom: 'Judah',
    period_start: -930,
    period_end: -586,
    polygon: [
      [35.0, 31.8], // Jerusalem area
      [34.8, 31.5],
      [35.0, 31.0], // Beersheba area
      [35.5, 31.2],
      [35.7, 31.8],
      [35.0, 31.8],
    ],
  },
  {
    name: 'Kingdom of Israel (Northern)',
    description: 'Northern Kingdom after division',
    biblical_period: 'divided_kingdom',
    empire: null,
    kingdom: 'Israel',
    period_start: -930,
    period_end: -722,
    polygon: [
      [35.5, 33.0], // Dan area
      [35.3, 32.5],
      [34.8, 32.0],
      [35.0, 31.8], // Border with Judah
      [35.5, 32.0],
      [36.0, 32.5],
      [35.5, 33.0],
    ],
  },
  {
    name: 'Babylonian Empire',
    description: 'Empire during the exile period',
    biblical_period: 'exile',
    empire: 'Babylonian',
    kingdom: null,
    period_start: -586,
    period_end: -538,
    // Very simplified - real data needs full empire boundaries
    polygon: [
      [44.0, 32.0], // Babylon area
      [45.0, 32.0],
      [45.0, 33.0],
      [44.0, 33.0],
      [44.0, 32.0],
    ],
  },
  {
    name: 'Roman Empire (Judea)',
    description: 'Roman province during NT period',
    biblical_period: 'nt',
    empire: 'Roman',
    kingdom: null,
    period_start: 1,
    period_end: 100,
    polygon: [
      [34.5, 31.0],
      [35.5, 31.0],
      [35.5, 33.0],
      [34.5, 33.0],
      [34.5, 31.0],
    ],
  },
]

async function importBoundaries() {
  console.log('Importing sample historical boundaries...\n')
  console.log('⚠️  NOTE: These are simplified examples. Real boundaries need precise')
  console.log('   polygon coordinates from historical atlases or geographic datasets.\n')

  let imported = 0
  let errors = 0

  for (const boundary of SAMPLE_BOUNDARIES) {
    try {
      // Convert polygon array to PostGIS POLYGON format
      // Format: POLYGON((lng lat, lng lat, ...))
      const polygonCoords = boundary.polygon
        .map(([lng, lat]) => `${lng} ${lat}`)
        .join(', ')
      
      const polygonWKT = `POLYGON((${polygonCoords}))`

      // Insert using raw SQL via RPC or direct insert
      // Since Supabase client doesn't support PostGIS directly, we'll use SQL
      const { error } = await supabase.rpc('exec_sql', {
        sql: `
          INSERT INTO historical_boundaries (
            name,
            description,
            biblical_period,
            empire,
            kingdom,
            period_start,
            period_end,
            coordinates
          ) VALUES (
            '${boundary.name}',
            '${boundary.description || ''}',
            '${boundary.biblical_period}',
            ${boundary.empire ? `'${boundary.empire}'` : 'NULL'},
            ${boundary.kingdom ? `'${boundary.kingdom}'` : 'NULL'},
            ${boundary.period_start},
            ${boundary.period_end},
            ST_SetSRID(ST_GeomFromText('${polygonWKT}'), 4326)::POLYGON
          )
          ON CONFLICT DO NOTHING;
        `
      })

      if (error) {
        // Fallback: try direct insert (may need to use service role)
        console.warn(`RPC failed for ${boundary.name}, trying direct insert...`)
        console.log(`\nRun this SQL in Supabase SQL Editor:`)
        console.log(`INSERT INTO historical_boundaries (`)
        console.log(`  name, description, biblical_period, empire, kingdom, period_start, period_end, coordinates`)
        console.log(`) VALUES (`)
        console.log(`  '${boundary.name}',`)
        console.log(`  '${boundary.description || ''}',`)
        console.log(`  '${boundary.biblical_period}',`)
        console.log(`  ${boundary.empire ? `'${boundary.empire}'` : 'NULL'},`)
        console.log(`  ${boundary.kingdom ? `'${boundary.kingdom}'` : 'NULL'},`)
        console.log(`  ${boundary.period_start},`)
        console.log(`  ${boundary.period_end},`)
        console.log(`  ST_SetSRID(ST_GeomFromText('${polygonWKT}'), 4326)::POLYGON`)
        console.log(`);`)
        errors++
      } else {
        console.log(`✓ Imported: ${boundary.name} (${boundary.biblical_period})`)
        imported++
      }
    } catch (error) {
      console.error(`✗ Error importing ${boundary.name}:`, error)
      errors++
    }
  }

  console.log(`\nImport complete!`)
  console.log(`✓ Imported: ${imported}`)
  console.log(`✗ Errors: ${errors}`)
  
  if (errors > 0) {
    console.log(`\n⚠️  Some boundaries failed to import via script.`)
    console.log(`   Copy the SQL statements above and run them in Supabase SQL Editor.`)
  }
  
  console.log(`\n📚 Next Steps:`)
  console.log(`   1. Source accurate boundary data from historical atlases`)
  console.log(`   2. Convert to PostGIS POLYGON format`)
  console.log(`   3. Import precise boundaries for each period`)
  console.log(`   4. Map will automatically display them based on selected period!`)
}

importBoundaries().catch(console.error)

