/**
 * Import Historical Boundaries for Biblical Periods
 * 
 * This script imports historical boundary polygons for major biblical periods.
 * Boundaries are based on historical geography and can be refined with more
 * precise data from historical atlases.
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

// Historical boundaries based on historical geography
// Coordinates are [lng, lat] for PostGIS
const HISTORICAL_BOUNDARIES = [
  // ===== UNITED KINGDOM PERIOD (1000-930 BC) =====
  {
    name: 'United Kingdom of Israel',
    description: 'Kingdom under David and Solomon, from Dan to Beersheba',
    biblical_period: 'united_kingdom',
    boundary_type: 'kingdom',
    empire: null,
    kingdom: 'Israel',
    period_start: -1000,
    period_end: -930,
    // Approximate boundaries: Dan (35.5, 33.2) to Beersheba (34.8, 31.2)
    // Includes most of modern Israel/Palestine, excluding Philistine coast
    polygon: [
      [35.5, 33.2], // Dan area (north)
      [35.2, 33.0],
      [34.5, 32.5], // Western edge (avoiding Philistine coast)
      [34.3, 32.0],
      [34.5, 31.5],
      [34.8, 31.2], // Beersheba area (south)
      [35.2, 31.0],
      [35.8, 31.5], // Eastern edge (Jordan Valley)
      [36.0, 32.0],
      [35.8, 32.5],
      [35.5, 33.2], // Close polygon
    ],
  },

  // ===== DIVIDED KINGDOM PERIOD (930-586 BC) =====
  {
    name: 'Kingdom of Israel (Northern)',
    description: 'Northern Kingdom after division, 10 tribes',
    biblical_period: 'divided_kingdom',
    boundary_type: 'kingdom',
    empire: null,
    kingdom: 'Israel',
    period_start: -930,
    period_end: -722, // Fall to Assyria
    // Northern territory: Dan to Bethel area
    polygon: [
      [35.5, 33.2], // Dan (north)
      [35.2, 33.0],
      [34.5, 32.8],
      [34.5, 32.0], // Border with Judah (approx Bethel)
      [35.0, 31.8],
      [35.5, 32.0],
      [36.0, 32.5],
      [35.8, 33.0],
      [35.5, 33.2],
    ],
  },
  {
    name: 'Kingdom of Judah',
    description: 'Southern Kingdom after division, 2 tribes',
    biblical_period: 'divided_kingdom',
    boundary_type: 'kingdom',
    empire: null,
    kingdom: 'Judah',
    period_start: -930,
    period_end: -586, // Fall to Babylon
    // Southern territory: Jerusalem to Beersheba
    polygon: [
      [35.0, 31.8], // Jerusalem area (north border)
      [34.5, 32.0],
      [34.3, 31.5],
      [34.5, 31.2],
      [34.8, 31.2], // Beersheba (south)
      [35.2, 31.0],
      [35.5, 31.5],
      [35.5, 32.0],
      [35.0, 31.8],
    ],
  },
  {
    name: 'Assyrian Empire',
    description: 'Assyrian Empire at its height, including conquest of Northern Kingdom',
    biblical_period: 'divided_kingdom',
    boundary_type: 'empire',
    empire: 'Assyrian',
    kingdom: null,
    period_start: -722, // After conquest of Israel
    period_end: -612, // Fall of Nineveh
    // Large empire covering Mesopotamia, Syria, parts of Israel
    polygon: [
      [43.0, 36.5], // Nineveh area
      [44.0, 36.5],
      [44.5, 36.0],
      [36.5, 35.0], // Syria region
      [36.0, 33.5], // Northern Israel
      [35.5, 33.0],
      [35.0, 32.5],
      [34.5, 32.0],
      [38.0, 33.0], // Eastern expansion
      [42.0, 35.0],
      [43.0, 36.5],
    ],
  },

  // ===== EXILE PERIOD (586-538 BC) =====
  {
    name: 'Babylonian Empire',
    description: 'Neo-Babylonian Empire during the exile',
    biblical_period: 'exile',
    boundary_type: 'empire',
    empire: 'Babylonian',
    kingdom: null,
    period_start: -586,
    period_end: -538, // Fall to Persia
    // Empire covering Mesopotamia, Syria, Palestine, parts of Egypt
    polygon: [
      [44.0, 32.5], // Babylon
      [45.0, 32.5],
      [45.5, 33.0],
      [36.5, 35.0], // Syria
      [35.5, 33.0], // Palestine
      [34.5, 31.5],
      [34.0, 31.0],
      [32.0, 30.0], // Egypt border
      [40.0, 32.0], // Eastern expansion
      [43.0, 32.0],
      [44.0, 32.5],
    ],
  },

  // ===== POST-EXILIC PERIOD (538-332 BC) =====
  {
    name: 'Persian Empire (Achaemenid)',
    description: 'Persian Empire under Cyrus and successors',
    biblical_period: 'post_exilic',
    boundary_type: 'empire',
    empire: 'Persian',
    kingdom: null,
    period_start: -538,
    period_end: -332, // Fall to Alexander
    // Massive empire from Indus to Egypt
    polygon: [
      [50.0, 30.0], // Persian heartland
      [52.0, 30.0],
      [54.0, 32.0],
      [44.0, 35.0], // Mesopotamia
      [36.0, 35.0], // Syria
      [35.0, 33.0], // Palestine
      [34.0, 31.0],
      [32.0, 30.0], // Egypt
      [30.0, 28.0],
      [35.0, 28.0], // Eastern border
      [45.0, 30.0],
      [50.0, 30.0],
    ],
  },
  {
    name: 'Province of Yehud',
    description: 'Small Jewish province under Persian rule',
    biblical_period: 'post_exilic',
    boundary_type: 'region',
    empire: 'Persian',
    kingdom: null,
    period_start: -538,
    period_end: -332,
    // Small area around Jerusalem
    polygon: [
      [35.0, 31.8], // Jerusalem
      [35.2, 31.8],
      [35.2, 31.6],
      [35.0, 31.6],
      [34.8, 31.7],
      [35.0, 31.8],
    ],
  },

  // ===== INTERTESTAMENTAL PERIOD (332-63 BC) =====
  {
    name: 'Seleucid Empire',
    description: 'Hellenistic empire controlling Syria and Mesopotamia',
    biblical_period: 'intertestamental',
    boundary_type: 'empire',
    empire: 'Greek',
    kingdom: null,
    period_start: -312, // After division of Alexander's empire
    period_end: -63, // Roman conquest
    // Empire covering Syria, Mesopotamia, parts of Asia Minor
    polygon: [
      [36.0, 36.0], // Antioch (capital)
      [37.0, 36.0],
      [44.0, 35.0], // Mesopotamia
      [45.0, 34.0],
      [36.5, 34.0], // Syria
      [35.5, 33.0], // Palestine
      [34.5, 32.0],
      [35.0, 33.0],
      [36.0, 34.0],
      [36.0, 36.0],
    ],
  },
  {
    name: 'Ptolemaic Kingdom',
    description: 'Hellenistic kingdom controlling Egypt and sometimes Palestine',
    biblical_period: 'intertestamental',
    boundary_type: 'empire',
    empire: 'Greek',
    kingdom: null,
    period_start: -305,
    period_end: -200, // Loses Palestine to Seleucids
    // Egypt and sometimes Palestine
    polygon: [
      [31.0, 30.0], // Cairo area
      [32.0, 30.0],
      [32.5, 31.0],
      [35.0, 33.0], // Palestine (when controlled)
      [34.0, 31.0],
      [31.0, 29.0],
      [30.0, 29.0],
      [31.0, 30.0],
    ],
  },
  {
    name: 'Hasmonean Kingdom',
    description: 'Independent Jewish kingdom under Maccabees',
    biblical_period: 'intertestamental',
    boundary_type: 'kingdom',
    empire: null,
    kingdom: 'Judah',
    period_start: -140, // Independence from Seleucids
    period_end: -63, // Roman conquest
    // Expanded territory around Jerusalem
    polygon: [
      [35.0, 32.0], // North
      [35.5, 32.0],
      [35.5, 31.5],
      [34.5, 31.0], // South
      [34.0, 31.5],
      [34.5, 32.0],
      [35.0, 32.0],
    ],
  },

  // ===== NEW TESTAMENT PERIOD (1-100 AD) =====
  {
    name: 'Roman Empire (Judea)',
    description: 'Roman province of Judea during NT period',
    biblical_period: 'nt',
    boundary_type: 'empire',
    empire: 'Roman',
    kingdom: null,
    period_start: 6, // Direct Roman rule
    period_end: 70, // Destruction of Temple
    // Roman province boundaries
    polygon: [
      [34.5, 32.5], // Northern border
      [35.5, 32.5],
      [35.5, 31.0], // Southern border
      [34.0, 31.0],
      [34.0, 32.0],
      [34.5, 32.5],
    ],
  },
  {
    name: 'Roman Empire (Syria)',
    description: 'Roman province of Syria',
    biblical_period: 'nt',
    boundary_type: 'empire',
    empire: 'Roman',
    kingdom: null,
    period_start: -64, // Roman conquest
    period_end: 300,
    polygon: [
      [36.0, 36.5], // Northern Syria
      [37.0, 36.5],
      [37.5, 35.0],
      [36.0, 34.0], // Southern border
      [35.0, 34.5],
      [35.5, 36.0],
      [36.0, 36.5],
    ],
  },
  {
    name: 'Decapolis',
    description: 'League of 10 Greek cities in NT period',
    biblical_period: 'nt',
    boundary_type: 'region',
    empire: 'Roman',
    kingdom: null,
    period_start: -64,
    period_end: 200,
    // Scattered cities in modern Jordan/Israel
    polygon: [
      [35.5, 32.5], // Damascus area
      [36.0, 32.5],
      [36.0, 32.0],
      [35.5, 32.0],
      [35.5, 32.5],
    ],
  },
]

async function importBoundaries() {
  console.log('Importing historical boundaries...\n')
  console.log(`Total boundaries to import: ${HISTORICAL_BOUNDARIES.length}\n`)

  let imported = 0
  let errors = 0
  const sqlStatements: string[] = []

  for (const boundary of HISTORICAL_BOUNDARIES) {
    try {
      // Convert polygon array to PostGIS POLYGON WKT format
      // Format: POLYGON((lng lat, lng lat, ...))
      const polygonCoords = boundary.polygon
        .map(([lng, lat]) => `${lng} ${lat}`)
        .join(', ')
      
      const polygonWKT = `POLYGON((${polygonCoords}))`

      // Escape single quotes in text fields
      const name = boundary.name.replace(/'/g, "''")
      const description = (boundary.description || '').replace(/'/g, "''")

      const sql = `
INSERT INTO historical_boundaries (
  name,
  description,
  biblical_period,
  boundary_type,
  empire,
  kingdom,
  period_start,
  period_end,
  coordinates
) VALUES (
  '${name}',
  '${description}',
  '${boundary.biblical_period}',
  '${boundary.boundary_type}',
  ${boundary.empire ? `'${boundary.empire}'` : 'NULL'},
  ${boundary.kingdom ? `'${boundary.kingdom}'` : 'NULL'},
  ${boundary.period_start},
  ${boundary.period_end},
  ST_SetSRID(ST_GeomFromText('${polygonWKT}'), 4326)::POLYGON
)
ON CONFLICT DO NOTHING;`

      sqlStatements.push(sql)

      // Try to insert via Supabase (may need service role key)
      const { error } = await supabase
        .from('historical_boundaries')
        .insert({
          name: boundary.name,
          description: boundary.description,
          biblical_period: boundary.biblical_period,
          boundary_type: boundary.boundary_type,
          empire: boundary.empire,
          kingdom: boundary.kingdom,
          period_start: boundary.period_start,
          period_end: boundary.period_end,
          // Note: Supabase client doesn't support PostGIS directly
          // We'll need to use SQL
        } as any)

      if (error) {
        // Expected - Supabase client doesn't handle PostGIS
        console.log(`⚠ ${boundary.name}: Requires SQL import (PostGIS not supported via client)`)
        errors++
      } else {
        console.log(`✓ Imported: ${boundary.name}`)
        imported++
      }
    } catch (error) {
      console.error(`✗ Error processing ${boundary.name}:`, error)
      errors++
    }
  }

  // Write SQL file for manual import
  const sqlFile = `-- Historical Boundaries Import SQL
-- Run this in Supabase SQL Editor

-- First, ensure the migration with empire/kingdom columns is run:
-- supabase/migrations/20250107000006_add_empire_kingdom_to_boundaries.sql

${sqlStatements.join('\n\n')}

-- Verify imports
SELECT biblical_period, COUNT(*) as count 
FROM historical_boundaries 
GROUP BY biblical_period 
ORDER BY biblical_period;
`

  require('fs').writeFileSync(
    'scripts/import-boundaries.sql',
    sqlFile
  )

  console.log(`\n${'='.repeat(60)}`)
  console.log(`Import Summary:`)
  console.log(`✓ Processed: ${HISTORICAL_BOUNDARIES.length}`)
  console.log(`✓ Direct imports: ${imported}`)
  console.log(`⚠ SQL required: ${errors}`)
  console.log(`\n📝 SQL file created: scripts/import-boundaries.sql`)
  console.log(`   Run this SQL in Supabase SQL Editor to complete the import.`)
  console.log(`\n🗺️  After import, boundaries will appear on the map when you select`)
  console.log(`   the corresponding biblical period!`)
}

importBoundaries().catch(console.error)

