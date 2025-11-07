/**
 * Import Historical Boundaries - FIXED VERSION
 * 
 * Accurate boundaries for biblical periods - only covers actual biblical regions
 * (Israel/Palestine, immediate surrounding areas)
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

// Accurate boundaries - only biblical regions
// Coordinates are [lng, lat] - all within reasonable biblical geography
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
    // Tight boundaries: Dan (35.5, 33.2) to Beersheba (34.8, 31.2)
    polygon: [
      [35.5, 33.2], // Dan (north)
      [35.2, 33.0],
      [34.6, 32.8],
      [34.4, 32.5],
      [34.3, 32.0],
      [34.4, 31.5],
      [34.8, 31.2], // Beersheba (south)
      [35.2, 31.0],
      [35.6, 31.3],
      [35.8, 31.8], // Eastern edge
      [35.9, 32.3],
      [35.8, 32.8],
      [35.5, 33.2], // Close back to Dan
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
    period_end: -722,
    // Northern territory: Dan to Bethel area
    polygon: [
      [35.5, 33.2], // Dan (north)
      [35.2, 33.0],
      [34.6, 32.8],
      [34.5, 32.5],
      [34.6, 32.2],
      [35.0, 32.0], // Southern border (approx Bethel)
      [35.4, 32.2],
      [35.7, 32.5],
      [35.8, 32.9],
      [35.5, 33.2], // Close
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
    period_end: -586,
    // Southern territory: Jerusalem to Beersheba
    polygon: [
      [35.0, 32.0], // Northern border (Bethel/Jerusalem area)
      [34.5, 32.0],
      [34.4, 31.8],
      [34.3, 31.5],
      [34.5, 31.3],
      [34.8, 31.2], // Beersheba (south)
      [35.2, 31.0],
      [35.5, 31.3],
      [35.4, 31.8],
      [35.2, 32.0],
      [35.0, 32.0], // Close
    ],
  },
  {
    name: 'Assyrian Control (Northern Israel)',
    description: 'Assyrian-controlled territory after conquest of Northern Kingdom',
    biblical_period: 'divided_kingdom',
    boundary_type: 'empire',
    empire: 'Assyrian',
    kingdom: null,
    period_start: -722,
    period_end: -612,
    // Similar to Northern Israel but under Assyrian control
    polygon: [
      [35.5, 33.5], // Extended north
      [35.0, 33.3],
      [34.6, 33.0],
      [34.5, 32.5],
      [34.6, 32.0],
      [35.0, 31.8],
      [35.5, 32.0],
      [36.0, 32.5],
      [36.0, 33.0],
      [35.5, 33.5], // Close
    ],
  },

  // ===== EXILE PERIOD (586-538 BC) =====
  {
    name: 'Babylonian Province (Judea)',
    description: 'Babylonian-controlled territory including Judea',
    biblical_period: 'exile',
    boundary_type: 'empire',
    empire: 'Babylonian',
    kingdom: null,
    period_start: -586,
    period_end: -538,
    // Babylonian control in the region
    polygon: [
      [35.0, 32.5],
      [34.5, 32.5],
      [34.3, 32.0],
      [34.4, 31.5],
      [34.8, 31.2],
      [35.2, 31.0],
      [35.5, 31.5],
      [35.8, 32.0],
      [35.5, 32.5],
      [35.0, 32.5], // Close
    ],
  },

  // ===== POST-EXILIC PERIOD (538-332 BC) =====
  {
    name: 'Persian Province of Yehud',
    description: 'Small Jewish province under Persian rule',
    biblical_period: 'post_exilic',
    boundary_type: 'region',
    empire: 'Persian',
    kingdom: null,
    period_start: -538,
    period_end: -332,
    // Small area around Jerusalem
    polygon: [
      [35.2, 31.9], // North
      [34.8, 31.9],
      [34.7, 31.7],
      [34.8, 31.5],
      [35.0, 31.5],
      [35.3, 31.7],
      [35.2, 31.9], // Close
    ],
  },
  {
    name: 'Persian Province (Greater Syria)',
    description: 'Persian-controlled Syria and Palestine region',
    biblical_period: 'post_exilic',
    boundary_type: 'empire',
    empire: 'Persian',
    kingdom: null,
    period_start: -538,
    period_end: -332,
    // Broader Persian control
    polygon: [
      [36.0, 33.5], // Northern Syria
      [35.0, 33.5],
      [34.5, 33.0],
      [34.3, 32.5],
      [34.4, 32.0],
      [34.6, 31.5],
      [35.0, 31.2],
      [35.5, 31.5],
      [36.0, 32.0],
      [36.2, 32.5],
      [36.0, 33.5], // Close
    ],
  },

  // ===== INTERTESTAMENTAL PERIOD (332-63 BC) =====
  {
    name: 'Seleucid Control (Syria-Palestine)',
    description: 'Seleucid-controlled territory in Syria and Palestine',
    biblical_period: 'intertestamental',
    boundary_type: 'empire',
    empire: 'Greek',
    kingdom: null,
    period_start: -312,
    period_end: -63,
    polygon: [
      [36.5, 34.0], // Northern Syria
      [35.5, 34.0],
      [35.0, 33.5],
      [34.5, 33.0],
      [34.4, 32.5],
      [34.5, 32.0],
      [35.0, 31.5],
      [35.5, 32.0],
      [36.0, 32.5],
      [36.5, 33.5],
      [36.5, 34.0], // Close
    ],
  },
  {
    name: 'Ptolemaic Control (Palestine)',
    description: 'Ptolemaic-controlled Palestine (early intertestamental)',
    biblical_period: 'intertestamental',
    boundary_type: 'empire',
    empire: 'Greek',
    kingdom: null,
    period_start: -305,
    period_end: -200,
    polygon: [
      [35.5, 32.5],
      [34.5, 32.5],
      [34.3, 32.0],
      [34.4, 31.5],
      [34.8, 31.2],
      [35.2, 31.0],
      [35.5, 31.5],
      [35.8, 32.0],
      [35.5, 32.5], // Close
    ],
  },
  {
    name: 'Hasmonean Kingdom',
    description: 'Independent Jewish kingdom under Maccabees',
    biblical_period: 'intertestamental',
    boundary_type: 'kingdom',
    empire: null,
    kingdom: 'Judah',
    period_start: -140,
    period_end: -63,
    // Expanded Jewish territory
    polygon: [
      [35.5, 33.0], // Extended north
      [35.0, 33.0],
      [34.5, 32.5],
      [34.4, 32.0],
      [34.5, 31.5],
      [34.8, 31.2],
      [35.2, 31.0],
      [35.5, 31.5],
      [35.8, 32.0],
      [35.8, 32.5],
      [35.5, 33.0], // Close
    ],
  },

  // ===== NEW TESTAMENT PERIOD (1-100 AD) =====
  {
    name: 'Roman Province of Judea',
    description: 'Roman province during NT period',
    biblical_period: 'nt',
    boundary_type: 'empire',
    empire: 'Roman',
    kingdom: null,
    period_start: 6,
    period_end: 70,
    // Roman province boundaries
    polygon: [
      [35.5, 32.5], // Northern border
      [34.5, 32.5],
      [34.3, 32.0],
      [34.4, 31.5],
      [34.8, 31.2],
      [35.2, 31.0],
      [35.5, 31.5],
      [35.8, 32.0],
      [35.5, 32.5], // Close
    ],
  },
  {
    name: 'Roman Province of Syria',
    description: 'Roman province of Syria',
    biblical_period: 'nt',
    boundary_type: 'empire',
    empire: 'Roman',
    kingdom: null,
    period_start: -64,
    period_end: 300,
    polygon: [
      [36.5, 34.5], // Northern Syria
      [35.5, 34.5],
      [35.0, 34.0],
      [35.0, 33.5],
      [35.5, 33.0],
      [36.0, 33.5],
      [36.5, 34.0],
      [36.5, 34.5], // Close
    ],
  },
  {
    name: 'Decapolis Region',
    description: 'League of 10 Greek cities in NT period',
    biblical_period: 'nt',
    boundary_type: 'region',
    empire: 'Roman',
    kingdom: null,
    period_start: -64,
    period_end: 200,
    // Region around Sea of Galilee and east
    polygon: [
      [35.8, 32.8], // Northern area
      [36.2, 32.8],
      [36.3, 32.5],
      [36.0, 32.3],
      [35.7, 32.3],
      [35.5, 32.5],
      [35.8, 32.8], // Close
    ],
  },
]

async function importBoundaries() {
  console.log('Importing FIXED historical boundaries...\n')
  console.log(`Total boundaries: ${HISTORICAL_BOUNDARIES.length}\n`)

  const sqlStatements: string[] = []

  for (const boundary of HISTORICAL_BOUNDARIES) {
    // Convert polygon array to PostGIS POLYGON WKT format
    // Format: POLYGON((lng lat, lng lat, ...))
    const polygonCoords = boundary.polygon
      .map(([lng, lat]) => `${lng} ${lat}`)
      .join(', ')
    
    const polygonWKT = `POLYGON((${polygonCoords}))`

    // Escape single quotes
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
  }

  // Write SQL file
  const sqlFile = `-- Historical Boundaries Import SQL - FIXED VERSION
-- Run this in Supabase SQL Editor

-- First, delete old incorrect boundaries (optional - comment out if you want to keep them)
-- DELETE FROM historical_boundaries;

-- Ensure the migration with empire/kingdom columns is run:
-- supabase/migrations/20250107000006_add_empire_kingdom_to_boundaries.sql

${sqlStatements.join('\n\n')}

-- Verify imports
SELECT 
  biblical_period, 
  COUNT(*) as count,
  STRING_AGG(name, ', ') as boundaries
FROM historical_boundaries 
GROUP BY biblical_period 
ORDER BY biblical_period;
`

  require('fs').writeFileSync(
    'scripts/import-boundaries-fixed.sql',
    sqlFile
  )

  console.log(`✅ SQL file created: scripts/import-boundaries-fixed.sql`)
  console.log(`\n📝 All boundaries are now confined to biblical regions:`)
  console.log(`   - Latitude: 31° to 34° (Israel/Palestine region)`)
  console.log(`   - Longitude: 34° to 37° (biblical lands)`)
  console.log(`   - No weird stretching to Africa or distant regions!`)
  console.log(`\n🚀 Run scripts/import-boundaries-fixed.sql in Supabase SQL Editor`)
}

importBoundaries().catch(console.error)

