-- Historical Boundaries Import SQL
-- Run this in Supabase SQL Editor

-- First, ensure the migration with empire/kingdom columns is run:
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
  ST_SetSRID(ST_GeomFromText('POLYGON((35.5 33.2, 35.2 33, 34.5 32.5, 34.3 32, 34.5 31.5, 34.8 31.2, 35.2 31, 35.8 31.5, 36 32, 35.8 32.5, 35.5 33.2))'), 4326)::POLYGON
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
  ST_SetSRID(ST_GeomFromText('POLYGON((35.5 33.2, 35.2 33, 34.5 32.8, 34.5 32, 35 31.8, 35.5 32, 36 32.5, 35.8 33, 35.5 33.2))'), 4326)::POLYGON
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
  ST_SetSRID(ST_GeomFromText('POLYGON((35 31.8, 34.5 32, 34.3 31.5, 34.5 31.2, 34.8 31.2, 35.2 31, 35.5 31.5, 35.5 32, 35 31.8))'), 4326)::POLYGON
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
  'Assyrian Empire',
  'Assyrian Empire at its height, including conquest of Northern Kingdom',
  'divided_kingdom',
  'empire',
  'Assyrian',
  NULL,
  -722,
  -612,
  ST_SetSRID(ST_GeomFromText('POLYGON((43 36.5, 44 36.5, 44.5 36, 36.5 35, 36 33.5, 35.5 33, 35 32.5, 34.5 32, 38 33, 42 35, 43 36.5))'), 4326)::POLYGON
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
  'Babylonian Empire',
  'Neo-Babylonian Empire during the exile',
  'exile',
  'empire',
  'Babylonian',
  NULL,
  -586,
  -538,
  ST_SetSRID(ST_GeomFromText('POLYGON((44 32.5, 45 32.5, 45.5 33, 36.5 35, 35.5 33, 34.5 31.5, 34 31, 32 30, 40 32, 43 32, 44 32.5))'), 4326)::POLYGON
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
  'Persian Empire (Achaemenid)',
  'Persian Empire under Cyrus and successors',
  'post_exilic',
  'empire',
  'Persian',
  NULL,
  -538,
  -332,
  ST_SetSRID(ST_GeomFromText('POLYGON((50 30, 52 30, 54 32, 44 35, 36 35, 35 33, 34 31, 32 30, 30 28, 35 28, 45 30, 50 30))'), 4326)::POLYGON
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
  'Province of Yehud',
  'Small Jewish province under Persian rule',
  'post_exilic',
  'region',
  'Persian',
  NULL,
  -538,
  -332,
  ST_SetSRID(ST_GeomFromText('POLYGON((35 31.8, 35.2 31.8, 35.2 31.6, 35 31.6, 34.8 31.7, 35 31.8))'), 4326)::POLYGON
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
  'Seleucid Empire',
  'Hellenistic empire controlling Syria and Mesopotamia',
  'intertestamental',
  'empire',
  'Greek',
  NULL,
  -312,
  -63,
  ST_SetSRID(ST_GeomFromText('POLYGON((36 36, 37 36, 44 35, 45 34, 36.5 34, 35.5 33, 34.5 32, 35 33, 36 34, 36 36))'), 4326)::POLYGON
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
  'Ptolemaic Kingdom',
  'Hellenistic kingdom controlling Egypt and sometimes Palestine',
  'intertestamental',
  'empire',
  'Greek',
  NULL,
  -305,
  -200,
  ST_SetSRID(ST_GeomFromText('POLYGON((31 30, 32 30, 32.5 31, 35 33, 34 31, 31 29, 30 29, 31 30))'), 4326)::POLYGON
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
  ST_SetSRID(ST_GeomFromText('POLYGON((35 32, 35.5 32, 35.5 31.5, 34.5 31, 34 31.5, 34.5 32, 35 32))'), 4326)::POLYGON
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
  'Roman Empire (Judea)',
  'Roman province of Judea during NT period',
  'nt',
  'empire',
  'Roman',
  NULL,
  6,
  70,
  ST_SetSRID(ST_GeomFromText('POLYGON((34.5 32.5, 35.5 32.5, 35.5 31, 34 31, 34 32, 34.5 32.5))'), 4326)::POLYGON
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
  'Roman Empire (Syria)',
  'Roman province of Syria',
  'nt',
  'empire',
  'Roman',
  NULL,
  -64,
  300,
  ST_SetSRID(ST_GeomFromText('POLYGON((36 36.5, 37 36.5, 37.5 35, 36 34, 35 34.5, 35.5 36, 36 36.5))'), 4326)::POLYGON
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
  'Decapolis',
  'League of 10 Greek cities in NT period',
  'nt',
  'region',
  'Roman',
  NULL,
  -64,
  200,
  ST_SetSRID(ST_GeomFromText('POLYGON((35.5 32.5, 36 32.5, 36 32, 35.5 32, 35.5 32.5))'), 4326)::POLYGON
)
ON CONFLICT DO NOTHING;

-- Verify imports
SELECT biblical_period, COUNT(*) as count 
FROM historical_boundaries 
GROUP BY biblical_period 
ORDER BY biblical_period;
