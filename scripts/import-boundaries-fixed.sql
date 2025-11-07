-- Historical Boundaries Import SQL - FIXED VERSION
-- Run this in Supabase SQL Editor

-- First, delete old incorrect boundaries (optional - comment out if you want to keep them)
-- DELETE FROM historical_boundaries;

-- Ensure the migration with empire/kingdom columns is run:
-- supabase/migrations/20250107000006_add_empire_kingdom_to_boundaries.sql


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
  'United Kingdom of Israel',
  'Kingdom under David and Solomon, from Dan to Beersheba',
  'united_kingdom',
  'kingdom',
  NULL,
  'Israel',
  -1000,
  -930,
  ST_SetSRID(ST_GeomFromText('POLYGON((35.5 33.2, 35.2 33, 34.6 32.8, 34.4 32.5, 34.3 32, 34.4 31.5, 34.8 31.2, 35.2 31, 35.6 31.3, 35.8 31.8, 35.9 32.3, 35.8 32.8, 35.5 33.2))'), 4326)::POLYGON
)
ON CONFLICT DO NOTHING;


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
  'Kingdom of Israel (Northern)',
  'Northern Kingdom after division, 10 tribes',
  'divided_kingdom',
  'kingdom',
  NULL,
  'Israel',
  -930,
  -722,
  ST_SetSRID(ST_GeomFromText('POLYGON((35.5 33.2, 35.2 33, 34.6 32.8, 34.5 32.5, 34.6 32.2, 35 32, 35.4 32.2, 35.7 32.5, 35.8 32.9, 35.5 33.2))'), 4326)::POLYGON
)
ON CONFLICT DO NOTHING;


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
  'Kingdom of Judah',
  'Southern Kingdom after division, 2 tribes',
  'divided_kingdom',
  'kingdom',
  NULL,
  'Judah',
  -930,
  -586,
  ST_SetSRID(ST_GeomFromText('POLYGON((35 32, 34.5 32, 34.4 31.8, 34.3 31.5, 34.5 31.3, 34.8 31.2, 35.2 31, 35.5 31.3, 35.4 31.8, 35.2 32, 35 32))'), 4326)::POLYGON
)
ON CONFLICT DO NOTHING;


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
  'Assyrian Control (Northern Israel)',
  'Assyrian-controlled territory after conquest of Northern Kingdom',
  'divided_kingdom',
  'empire',
  'Assyrian',
  NULL,
  -722,
  -612,
  ST_SetSRID(ST_GeomFromText('POLYGON((35.5 33.5, 35 33.3, 34.6 33, 34.5 32.5, 34.6 32, 35 31.8, 35.5 32, 36 32.5, 36 33, 35.5 33.5))'), 4326)::POLYGON
)
ON CONFLICT DO NOTHING;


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
  'Babylonian Province (Judea)',
  'Babylonian-controlled territory including Judea',
  'exile',
  'empire',
  'Babylonian',
  NULL,
  -586,
  -538,
  ST_SetSRID(ST_GeomFromText('POLYGON((35 32.5, 34.5 32.5, 34.3 32, 34.4 31.5, 34.8 31.2, 35.2 31, 35.5 31.5, 35.8 32, 35.5 32.5, 35 32.5))'), 4326)::POLYGON
)
ON CONFLICT DO NOTHING;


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
  'Persian Province of Yehud',
  'Small Jewish province under Persian rule',
  'post_exilic',
  'region',
  'Persian',
  NULL,
  -538,
  -332,
  ST_SetSRID(ST_GeomFromText('POLYGON((35.2 31.9, 34.8 31.9, 34.7 31.7, 34.8 31.5, 35 31.5, 35.3 31.7, 35.2 31.9))'), 4326)::POLYGON
)
ON CONFLICT DO NOTHING;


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
  'Persian Province (Greater Syria)',
  'Persian-controlled Syria and Palestine region',
  'post_exilic',
  'empire',
  'Persian',
  NULL,
  -538,
  -332,
  ST_SetSRID(ST_GeomFromText('POLYGON((36 33.5, 35 33.5, 34.5 33, 34.3 32.5, 34.4 32, 34.6 31.5, 35 31.2, 35.5 31.5, 36 32, 36.2 32.5, 36 33.5))'), 4326)::POLYGON
)
ON CONFLICT DO NOTHING;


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
  'Seleucid Control (Syria-Palestine)',
  'Seleucid-controlled territory in Syria and Palestine',
  'intertestamental',
  'empire',
  'Greek',
  NULL,
  -312,
  -63,
  ST_SetSRID(ST_GeomFromText('POLYGON((36.5 34, 35.5 34, 35 33.5, 34.5 33, 34.4 32.5, 34.5 32, 35 31.5, 35.5 32, 36 32.5, 36.5 33.5, 36.5 34))'), 4326)::POLYGON
)
ON CONFLICT DO NOTHING;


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
  'Ptolemaic Control (Palestine)',
  'Ptolemaic-controlled Palestine (early intertestamental)',
  'intertestamental',
  'empire',
  'Greek',
  NULL,
  -305,
  -200,
  ST_SetSRID(ST_GeomFromText('POLYGON((35.5 32.5, 34.5 32.5, 34.3 32, 34.4 31.5, 34.8 31.2, 35.2 31, 35.5 31.5, 35.8 32, 35.5 32.5))'), 4326)::POLYGON
)
ON CONFLICT DO NOTHING;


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
  'Hasmonean Kingdom',
  'Independent Jewish kingdom under Maccabees',
  'intertestamental',
  'kingdom',
  NULL,
  'Judah',
  -140,
  -63,
  ST_SetSRID(ST_GeomFromText('POLYGON((35.5 33, 35 33, 34.5 32.5, 34.4 32, 34.5 31.5, 34.8 31.2, 35.2 31, 35.5 31.5, 35.8 32, 35.8 32.5, 35.5 33))'), 4326)::POLYGON
)
ON CONFLICT DO NOTHING;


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
  'Roman Province of Judea',
  'Roman province during NT period',
  'nt',
  'empire',
  'Roman',
  NULL,
  6,
  70,
  ST_SetSRID(ST_GeomFromText('POLYGON((35.5 32.5, 34.5 32.5, 34.3 32, 34.4 31.5, 34.8 31.2, 35.2 31, 35.5 31.5, 35.8 32, 35.5 32.5))'), 4326)::POLYGON
)
ON CONFLICT DO NOTHING;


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
  'Roman Province of Syria',
  'Roman province of Syria',
  'nt',
  'empire',
  'Roman',
  NULL,
  -64,
  300,
  ST_SetSRID(ST_GeomFromText('POLYGON((36.5 34.5, 35.5 34.5, 35 34, 35 33.5, 35.5 33, 36 33.5, 36.5 34, 36.5 34.5))'), 4326)::POLYGON
)
ON CONFLICT DO NOTHING;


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
  'Decapolis Region',
  'League of 10 Greek cities in NT period',
  'nt',
  'region',
  'Roman',
  NULL,
  -64,
  200,
  ST_SetSRID(ST_GeomFromText('POLYGON((35.8 32.8, 36.2 32.8, 36.3 32.5, 36 32.3, 35.7 32.3, 35.5 32.5, 35.8 32.8))'), 4326)::POLYGON
)
ON CONFLICT DO NOTHING;

-- Verify imports
SELECT 
  biblical_period, 
  COUNT(*) as count,
  STRING_AGG(name, ', ') as boundaries
FROM historical_boundaries 
GROUP BY biblical_period 
ORDER BY biblical_period;
