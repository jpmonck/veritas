-- Simple function to update coordinates only
CREATE OR REPLACE FUNCTION update_biblical_place_coordinates(
  place_id UUID,
  lat FLOAT,
  lng FLOAT
) RETURNS VOID AS $$
BEGIN
  UPDATE biblical_places 
  SET 
    coordinates = ST_SetSRID(ST_MakePoint(lng, lat), 4326)::point,
    updated_at = NOW()
  WHERE biblical_places.id = place_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant execute permissions
GRANT EXECUTE ON FUNCTION update_biblical_place_coordinates TO authenticated;
GRANT EXECUTE ON FUNCTION update_biblical_place_coordinates TO anon;
GRANT EXECUTE ON FUNCTION update_biblical_place_coordinates TO service_role;

