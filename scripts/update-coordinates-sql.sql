-- Run this SQL in Supabase SQL Editor to update all coordinates

-- First, create the helper function if it doesn't exist
CREATE OR REPLACE FUNCTION update_biblical_place_coordinates(
  place_id UUID,
  lat FLOAT,
  lng FLOAT
) RETURNS VOID AS $$
BEGIN
  UPDATE biblical_places 
  SET 
    coordinates = ST_SetSRID(ST_MakePoint(lng, lat), 4326),
    updated_at = NOW()
  WHERE biblical_places.id = place_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION update_biblical_place_coordinates TO authenticated;
GRANT EXECUTE ON FUNCTION update_biblical_place_coordinates TO anon;
GRANT EXECUTE ON FUNCTION update_biblical_place_coordinates TO service_role;

-- Now update all coordinates (cast to point type)
UPDATE biblical_places SET coordinates = ST_SetSRID(ST_MakePoint(35.2137, 31.7683), 4326)::point WHERE name = 'Jerusalem' AND coordinates IS NULL;
UPDATE biblical_places SET coordinates = ST_SetSRID(ST_MakePoint(35.2024, 31.7054), 4326)::point WHERE name = 'Bethlehem' AND coordinates IS NULL;
UPDATE biblical_places SET coordinates = ST_SetSRID(ST_MakePoint(35.3035, 32.6996), 4326)::point WHERE name = 'Nazareth' AND coordinates IS NULL;
UPDATE biblical_places SET coordinates = ST_SetSRID(ST_MakePoint(35.5753, 32.8803), 4326)::point WHERE name = 'Capernaum' AND coordinates IS NULL;
UPDATE biblical_places SET coordinates = ST_SetSRID(ST_MakePoint(35.4437, 31.8707), 4326)::point WHERE name = 'Jericho' AND coordinates IS NULL;
UPDATE biblical_places SET coordinates = ST_SetSRID(ST_MakePoint(35.5833, 32.8333), 4326)::point WHERE name = 'Sea of Galilee' AND coordinates IS NULL;
UPDATE biblical_places SET coordinates = ST_SetSRID(ST_MakePoint(33.9753, 28.5392), 4326)::point WHERE name = 'Mount Sinai' AND coordinates IS NULL;
UPDATE biblical_places SET coordinates = ST_SetSRID(ST_MakePoint(44.4208, 32.5417), 4326)::point WHERE name = 'Babylon' AND coordinates IS NULL;
UPDATE biblical_places SET coordinates = ST_SetSRID(ST_MakePoint(43.1500, 36.3667), 4326)::point WHERE name = 'Nineveh' AND coordinates IS NULL;
UPDATE biblical_places SET coordinates = ST_SetSRID(ST_MakePoint(12.4964, 41.9028), 4326)::point WHERE name = 'Rome' AND coordinates IS NULL;
UPDATE biblical_places SET coordinates = ST_SetSRID(ST_MakePoint(22.9311, 37.9383), 4326)::point WHERE name = 'Corinth' AND coordinates IS NULL;
UPDATE biblical_places SET coordinates = ST_SetSRID(ST_MakePoint(27.3406, 37.9397), 4326)::point WHERE name = 'Ephesus' AND coordinates IS NULL;
UPDATE biblical_places SET coordinates = ST_SetSRID(ST_MakePoint(36.2765, 33.5138), 4326)::point WHERE name = 'Damascus' AND coordinates IS NULL;
UPDATE biblical_places SET coordinates = ST_SetSRID(ST_MakePoint(35.1933, 32.2769), 4326)::point WHERE name = 'Samaria' AND coordinates IS NULL;
UPDATE biblical_places SET coordinates = ST_SetSRID(ST_MakePoint(35.2436, 31.7789), 4326)::point WHERE name = 'Mount of Olives' AND coordinates IS NULL;

-- Verify updates
SELECT name, coordinates IS NOT NULL as has_coordinates FROM biblical_places ORDER BY name;

