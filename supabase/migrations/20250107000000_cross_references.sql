-- Cross-References Table
-- Stores cross-references between Bible verses
-- Can be populated from APIs, AI-generated, or user-verified

CREATE TABLE IF NOT EXISTS cross_references (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  source_reference TEXT NOT NULL, -- e.g., "John 1:1"
  target_reference TEXT NOT NULL, -- e.g., "Genesis 1:1"
  connection_type TEXT NOT NULL DEFAULT 'thematic', -- thematic, lexical, parallel, quotation, allusion
  strength TEXT NOT NULL DEFAULT 'moderate', -- weak, moderate, strong
  source TEXT NOT NULL DEFAULT 'api_generated', -- api_generated, ai_generated, user_verified, curated
  source_text TEXT, -- Original text of source verse (for context)
  target_text TEXT, -- Text of target verse
  notes TEXT, -- Optional notes about the connection
  verified BOOLEAN DEFAULT false, -- Whether this has been verified by a user
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  
  -- Indexes for fast lookups
  UNIQUE(source_reference, target_reference, connection_type)
);

-- Index for finding all cross-references for a source verse
CREATE INDEX IF NOT EXISTS idx_cross_refs_source ON cross_references(source_reference);
CREATE INDEX IF NOT EXISTS idx_cross_refs_target ON cross_references(target_reference);
CREATE INDEX IF NOT EXISTS idx_cross_refs_connection_type ON cross_references(connection_type);
CREATE INDEX IF NOT EXISTS idx_cross_refs_verified ON cross_references(verified);

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_cross_references_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to auto-update updated_at
CREATE TRIGGER update_cross_references_updated_at
  BEFORE UPDATE ON cross_references
  FOR EACH ROW
  EXECUTE FUNCTION update_cross_references_updated_at();

-- RLS Policies
ALTER TABLE cross_references ENABLE ROW LEVEL SECURITY;

-- Everyone can read cross-references
CREATE POLICY "Cross-references are viewable by everyone"
  ON cross_references FOR SELECT
  USING (true);

-- Only authenticated users can insert/update/delete
CREATE POLICY "Users can manage cross-references"
  ON cross_references FOR ALL
  USING (auth.role() = 'authenticated');

