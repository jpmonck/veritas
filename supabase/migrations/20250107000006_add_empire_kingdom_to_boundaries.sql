-- Add empire and kingdom columns to historical_boundaries
-- These are needed for color coding and filtering

ALTER TABLE historical_boundaries
ADD COLUMN IF NOT EXISTS empire TEXT,
ADD COLUMN IF NOT EXISTS kingdom TEXT;

-- Add index for empire/kingdom filtering
CREATE INDEX IF NOT EXISTS idx_historical_boundaries_empire ON historical_boundaries(empire);
CREATE INDEX IF NOT EXISTS idx_historical_boundaries_kingdom ON historical_boundaries(kingdom);

