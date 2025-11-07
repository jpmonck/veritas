-- Historical Theology Texts Table
-- Stores full texts from CCEL and other free historical theology sources
-- Designed to support full-text search and AI analysis

CREATE TABLE IF NOT EXISTS historical_texts (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  author TEXT NOT NULL, -- e.g., "Augustine of Hippo"
  author_dates TEXT, -- e.g., "354-430 AD"
  work_title TEXT NOT NULL, -- e.g., "Confessions"
  work_abbreviation TEXT, -- e.g., "Conf."
  book_number INTEGER, -- For multi-volume works
  chapter_number INTEGER, -- Chapter number if applicable
  section_number INTEGER, -- Section number if applicable
  century INTEGER NOT NULL, -- e.g., 4 (for 300s AD), 16 (for 1500s AD)
  era TEXT NOT NULL, -- early-church, medieval, reformation, modern
  language TEXT DEFAULT 'latin', -- latin, greek, english, etc.
  full_text TEXT NOT NULL, -- The complete text
  excerpt TEXT, -- A shorter excerpt for previews
  source TEXT DEFAULT 'ccel', -- ccel, public_domain, user_uploaded
  source_url TEXT, -- URL to original source
  ccel_id TEXT, -- CCEL identifier if applicable
  tags TEXT[], -- Array of tags for categorization
  topics TEXT[], -- Array of theological topics covered
  passage_references TEXT[], -- Bible passages referenced in this text
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  
  -- Indexes for fast lookups
  CONSTRAINT unique_historical_text UNIQUE(author, work_title, book_number, chapter_number, section_number)
);

-- Indexes for common queries
CREATE INDEX IF NOT EXISTS idx_historical_texts_author ON historical_texts(author);
CREATE INDEX IF NOT EXISTS idx_historical_texts_work ON historical_texts(work_title);
CREATE INDEX IF NOT EXISTS idx_historical_texts_century ON historical_texts(century);
CREATE INDEX IF NOT EXISTS idx_historical_texts_era ON historical_texts(era);
CREATE INDEX IF NOT EXISTS idx_historical_texts_topics ON historical_texts USING GIN(topics);
CREATE INDEX IF NOT EXISTS idx_historical_texts_tags ON historical_texts USING GIN(tags);
CREATE INDEX IF NOT EXISTS idx_historical_texts_passage_refs ON historical_texts USING GIN(passage_references);

-- Full-text search index (PostgreSQL)
CREATE INDEX IF NOT EXISTS idx_historical_texts_fulltext ON historical_texts USING GIN(to_tsvector('english', full_text || ' ' || COALESCE(excerpt, '')));

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_historical_texts_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to auto-update updated_at
CREATE TRIGGER update_historical_texts_updated_at
  BEFORE UPDATE ON historical_texts
  FOR EACH ROW
  EXECUTE FUNCTION update_historical_texts_updated_at();

-- RLS Policies
ALTER TABLE historical_texts ENABLE ROW LEVEL SECURITY;

-- Everyone can read historical texts
CREATE POLICY "Historical texts are viewable by everyone"
  ON historical_texts FOR SELECT
  USING (true);

-- Only authenticated users can insert/update/delete
CREATE POLICY "Users can manage historical texts"
  ON historical_texts FOR ALL
  USING (auth.role() = 'authenticated');

