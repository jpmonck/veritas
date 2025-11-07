-- Thematic Connections Table
-- Stores AI-generated and curated thematic connections between passages
-- Supports systematic theology analysis

CREATE TABLE IF NOT EXISTS thematic_connections (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  theme TEXT NOT NULL, -- e.g., "grace", "covenant", "salvation"
  source_passage TEXT NOT NULL, -- Starting passage
  connected_passage TEXT NOT NULL, -- Connected passage
  connection_type TEXT NOT NULL DEFAULT 'thematic', -- thematic, systematic_category, doctrinal, lexical
  systematic_category TEXT, -- theology_proper, christology, pneumatology, etc.
  strength TEXT NOT NULL DEFAULT 'moderate', -- weak, moderate, strong
  explanation TEXT, -- AI-generated or manual explanation of the connection
  source TEXT NOT NULL DEFAULT 'ai_generated', -- ai_generated, curated, user_verified
  verified BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  
  -- Indexes
  UNIQUE(theme, source_passage, connected_passage)
);

-- Indexes for fast lookups
CREATE INDEX IF NOT EXISTS idx_thematic_connections_theme ON thematic_connections(theme);
CREATE INDEX IF NOT EXISTS idx_thematic_connections_source ON thematic_connections(source_passage);
CREATE INDEX IF NOT EXISTS idx_thematic_connections_connected ON thematic_connections(connected_passage);
CREATE INDEX IF NOT EXISTS idx_thematic_connections_category ON thematic_connections(systematic_category);
CREATE INDEX IF NOT EXISTS idx_thematic_connections_verified ON thematic_connections(verified);

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_thematic_connections_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to auto-update updated_at
CREATE TRIGGER update_thematic_connections_updated_at
  BEFORE UPDATE ON thematic_connections
  FOR EACH ROW
  EXECUTE FUNCTION update_thematic_connections_updated_at();

-- RLS Policies
ALTER TABLE thematic_connections ENABLE ROW LEVEL SECURITY;

-- Everyone can read thematic connections
CREATE POLICY "Thematic connections are viewable by everyone"
  ON thematic_connections FOR SELECT
  USING (true);

-- Only authenticated users can insert/update/delete
CREATE POLICY "Users can manage thematic connections"
  ON thematic_connections FOR ALL
  USING (auth.role() = 'authenticated');

