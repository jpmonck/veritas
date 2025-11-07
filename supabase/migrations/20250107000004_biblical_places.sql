-- Biblical Places and Geography
-- Stores locations mentioned in the Bible with coordinates, historical periods, and book references

CREATE TABLE IF NOT EXISTS biblical_places (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  alternate_names TEXT[], -- Array of alternate names (e.g., "Jerusalem", "City of David", "Zion")
  coordinates POINT, -- PostGIS point (latitude, longitude) - temporarily nullable for import
  place_type TEXT NOT NULL, -- city, region, mountain, river, sea, desert, etc.
  country TEXT, -- Modern country name
  historical_periods TEXT[], -- Array of periods when this place was significant (e.g., ['patriarchal', 'exodus', 'judges', 'united_kingdom', 'divided_kingdom', 'exile', 'post_exilic', 'nt'])
  
  -- Biblical references
  first_mentioned TEXT, -- First book/chapter where mentioned
  ot_mentions INTEGER DEFAULT 0, -- Count of OT mentions
  nt_mentions INTEGER DEFAULT 0, -- Count of NT mentions
  book_references JSONB, -- Array of {book: string, chapters: number[]} objects
  
  -- Historical context
  significance TEXT, -- Why this place is important
  historical_notes TEXT, -- Additional historical context
  
  -- Geographic features
  elevation INTEGER, -- Elevation in meters
  nearby_features TEXT[], -- Rivers, mountains, etc. nearby
  
  -- Administrative/political
  kingdom TEXT, -- Which kingdom it belonged to (Israel, Judah, Assyria, Babylon, etc.)
  empire TEXT, -- Which empire controlled it (Assyrian, Babylonian, Persian, Greek, Roman, etc.)
  
  -- Time periods for boundaries
  periods JSONB, -- Array of {period: string, kingdom: string, empire: string, start_year: integer, end_year: integer}
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  UNIQUE(name)
);

-- Indexes for fast queries
CREATE INDEX IF NOT EXISTS idx_biblical_places_coordinates ON biblical_places USING GIST(coordinates);
CREATE INDEX IF NOT EXISTS idx_biblical_places_book_references ON biblical_places USING GIN(book_references);
CREATE INDEX IF NOT EXISTS idx_biblical_places_periods ON biblical_places USING GIN(periods);
CREATE INDEX IF NOT EXISTS idx_biblical_places_place_type ON biblical_places(place_type);
CREATE INDEX IF NOT EXISTS idx_biblical_places_kingdom ON biblical_places(kingdom);
CREATE INDEX IF NOT EXISTS idx_biblical_places_empire ON biblical_places(empire);

-- Historical boundaries table (for drawing kingdom/empire boundaries on maps)
CREATE TABLE IF NOT EXISTS historical_boundaries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL, -- e.g., "Kingdom of Israel", "Assyrian Empire"
  boundary_type TEXT NOT NULL, -- kingdom, empire, region, tribal_territory
  period_start INTEGER, -- Start year (BCE/BC, negative for BC)
  period_end INTEGER, -- End year (BCE/BC, negative for BC)
  coordinates POLYGON NOT NULL, -- PostGIS polygon defining the boundary
  color TEXT, -- Hex color for display
  description TEXT,
  biblical_period TEXT, -- patriarchal, exodus, judges, united_kingdom, divided_kingdom, exile, post_exilic, intertestamental, nt
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Index for boundary queries
CREATE INDEX IF NOT EXISTS idx_historical_boundaries_period ON historical_boundaries(period_start, period_end);
CREATE INDEX IF NOT EXISTS idx_historical_boundaries_coordinates ON historical_boundaries USING GIST(coordinates);
CREATE INDEX IF NOT EXISTS idx_historical_boundaries_biblical_period ON historical_boundaries(biblical_period);

-- Events table (for timeline markers on the map)
CREATE TABLE IF NOT EXISTS biblical_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_name TEXT NOT NULL,
  description TEXT,
  place_id UUID REFERENCES biblical_places(id),
  coordinates POINT, -- Can override place coordinates
  
  -- Timing
  approximate_year INTEGER, -- Approximate year (BCE/BC, negative for BC)
  year_range_start INTEGER, -- If uncertain, range
  year_range_end INTEGER,
  biblical_period TEXT,
  
  -- Biblical references
  book_references JSONB, -- Array of {book: string, chapter: number, verse: number} objects
  
  -- Event details
  event_type TEXT, -- battle, journey, miracle, sermon, etc.
  participants TEXT[], -- People or groups involved
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_biblical_events_place ON biblical_events(place_id);
CREATE INDEX IF NOT EXISTS idx_biblical_events_year ON biblical_events(approximate_year);
CREATE INDEX IF NOT EXISTS idx_biblical_events_coordinates ON biblical_events USING GIST(coordinates);
CREATE INDEX IF NOT EXISTS idx_biblical_events_biblical_period ON biblical_events(biblical_period);

-- Enable PostGIS if not already enabled
CREATE EXTENSION IF NOT EXISTS postgis;

-- Make coordinates nullable if table already exists with NOT NULL constraint
DO $$ 
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'biblical_places' 
    AND column_name = 'coordinates' 
    AND is_nullable = 'NO'
  ) THEN
    ALTER TABLE biblical_places ALTER COLUMN coordinates DROP NOT NULL;
  END IF;
END $$;

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS update_biblical_places_updated_at ON biblical_places;
CREATE TRIGGER update_biblical_places_updated_at
  BEFORE UPDATE ON biblical_places
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_historical_boundaries_updated_at ON historical_boundaries;
CREATE TRIGGER update_historical_boundaries_updated_at
  BEFORE UPDATE ON historical_boundaries
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_biblical_events_updated_at ON biblical_events;
CREATE TRIGGER update_biblical_events_updated_at
  BEFORE UPDATE ON biblical_events
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Helper functions for inserting/updating places with PostGIS coordinates
CREATE OR REPLACE FUNCTION insert_biblical_place(
  place_name TEXT,
  lat FLOAT,
  lng FLOAT,
  alternate_names TEXT[] DEFAULT ARRAY[]::TEXT[],
  place_type TEXT DEFAULT 'city',
  country TEXT DEFAULT NULL,
  historical_periods TEXT[] DEFAULT ARRAY[]::TEXT[],
  first_mentioned TEXT DEFAULT NULL,
  ot_mentions INTEGER DEFAULT 0,
  nt_mentions INTEGER DEFAULT 0,
  book_references JSONB DEFAULT '[]'::JSONB,
  significance TEXT DEFAULT NULL,
  kingdom TEXT DEFAULT NULL,
  empire TEXT DEFAULT NULL,
  periods JSONB DEFAULT '[]'::JSONB
) RETURNS UUID AS $$
DECLARE
  place_id UUID;
BEGIN
  INSERT INTO biblical_places (
    name,
    alternate_names,
    coordinates,
    place_type,
    country,
    historical_periods,
    first_mentioned,
    ot_mentions,
    nt_mentions,
    book_references,
    significance,
    kingdom,
    empire,
    periods
  ) VALUES (
    place_name,
    alternate_names,
    ST_SetSRID(ST_MakePoint(lng, lat), 4326)::point,
    place_type,
    country,
    historical_periods,
    first_mentioned,
    ot_mentions,
    nt_mentions,
    book_references,
    significance,
    kingdom,
    empire,
    periods
  ) ON CONFLICT (name) DO UPDATE SET
    alternate_names = EXCLUDED.alternate_names,
    coordinates = EXCLUDED.coordinates,
    place_type = EXCLUDED.place_type,
    country = EXCLUDED.country,
    historical_periods = EXCLUDED.historical_periods,
    first_mentioned = EXCLUDED.first_mentioned,
    ot_mentions = EXCLUDED.ot_mentions,
    nt_mentions = EXCLUDED.nt_mentions,
    book_references = EXCLUDED.book_references,
    significance = EXCLUDED.significance,
    kingdom = EXCLUDED.kingdom,
    empire = EXCLUDED.empire,
    periods = EXCLUDED.periods,
    updated_at = NOW()
  RETURNING id INTO place_id;
  
  RETURN place_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant execute permissions
GRANT EXECUTE ON FUNCTION insert_biblical_place TO authenticated;
GRANT EXECUTE ON FUNCTION insert_biblical_place TO anon;
GRANT EXECUTE ON FUNCTION insert_biblical_place TO service_role;

CREATE OR REPLACE FUNCTION update_biblical_place(
  place_id UUID,
  place_name TEXT,
  lat FLOAT,
  lng FLOAT,
  alternate_names TEXT[] DEFAULT ARRAY[]::TEXT[],
  place_type TEXT DEFAULT 'city',
  country TEXT DEFAULT NULL,
  historical_periods TEXT[] DEFAULT ARRAY[]::TEXT[],
  first_mentioned TEXT DEFAULT NULL,
  ot_mentions INTEGER DEFAULT 0,
  nt_mentions INTEGER DEFAULT 0,
  book_references JSONB DEFAULT '[]'::JSONB,
  significance TEXT DEFAULT NULL,
  kingdom TEXT DEFAULT NULL,
  empire TEXT DEFAULT NULL,
  periods JSONB DEFAULT '[]'::JSONB
) RETURNS VOID AS $$
BEGIN
  UPDATE biblical_places SET
    name = place_name,
    alternate_names = alternate_names,
    coordinates = ST_SetSRID(ST_MakePoint(lng, lat), 4326)::point,
    place_type = place_type,
    country = country,
    historical_periods = historical_periods,
    first_mentioned = first_mentioned,
    ot_mentions = ot_mentions,
    nt_mentions = nt_mentions,
    book_references = book_references,
    significance = significance,
    kingdom = kingdom,
    empire = empire,
    periods = periods,
    updated_at = NOW()
  WHERE id = place_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant execute permissions
GRANT EXECUTE ON FUNCTION update_biblical_place TO authenticated;
GRANT EXECUTE ON FUNCTION update_biblical_place TO anon;
GRANT EXECUTE ON FUNCTION update_biblical_place TO service_role;

