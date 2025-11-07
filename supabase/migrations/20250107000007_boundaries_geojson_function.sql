-- Create function to get boundaries as GeoJSON
-- This makes it easier to parse PostGIS POLYGON in the API
-- Cast POLYGON to geometry for ST_AsGeoJSON

CREATE OR REPLACE FUNCTION get_boundaries_as_geojson(
  filter_period TEXT DEFAULT NULL
) RETURNS TABLE (
  id UUID,
  name TEXT,
  description TEXT,
  biblical_period TEXT,
  boundary_type TEXT,
  empire TEXT,
  kingdom TEXT,
  period_start INTEGER,
  period_end INTEGER,
  color TEXT,
  coordinates JSONB
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    hb.id,
    hb.name,
    hb.description,
    hb.biblical_period,
    hb.boundary_type,
    hb.empire,
    hb.kingdom,
    hb.period_start,
    hb.period_end,
    hb.color,
    ST_AsGeoJSON(hb.coordinates::geometry)::JSONB as coordinates
  FROM historical_boundaries hb
  WHERE (filter_period IS NULL OR hb.biblical_period = filter_period);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION get_boundaries_as_geojson TO authenticated;
GRANT EXECUTE ON FUNCTION get_boundaries_as_geojson TO anon;
GRANT EXECUTE ON FUNCTION get_boundaries_as_geojson TO service_role;

