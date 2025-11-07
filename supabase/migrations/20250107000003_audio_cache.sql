-- Audio Cache Table
-- Stores generated audio files to prevent regenerating the same content
-- Saves ElevenLabs API credits

CREATE TABLE IF NOT EXISTS audio_cache (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  content_hash TEXT NOT NULL UNIQUE, -- SHA-256 hash of the text content
  text_content TEXT NOT NULL, -- Original text (for reference)
  audio_data_base64 TEXT NOT NULL, -- Base64 encoded MP3 audio
  audio_size INTEGER NOT NULL, -- Size in bytes
  content_type TEXT DEFAULT 'podcast', -- podcast, devotional, sermon, default
  voice_id TEXT, -- ElevenLabs voice ID used
  model_id TEXT DEFAULT 'eleven_multilingual_v2', -- Model used
  duration_seconds INTEGER, -- Estimated audio duration
  created_at TIMESTAMPTZ DEFAULT NOW(),
  last_accessed_at TIMESTAMPTZ DEFAULT NOW(),
  
  -- Index for fast lookups
  CONSTRAINT unique_content_hash UNIQUE(content_hash)
);

-- Index for fast hash lookups
CREATE INDEX IF NOT EXISTS idx_audio_cache_hash ON audio_cache(content_hash);
CREATE INDEX IF NOT EXISTS idx_audio_cache_content_type ON audio_cache(content_type);
CREATE INDEX IF NOT EXISTS idx_audio_cache_last_accessed ON audio_cache(last_accessed_at);

-- Function to update last_accessed_at timestamp
CREATE OR REPLACE FUNCTION update_audio_cache_accessed_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.last_accessed_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to auto-update last_accessed_at
CREATE TRIGGER update_audio_cache_accessed_at
  BEFORE UPDATE ON audio_cache
  FOR EACH ROW
  EXECUTE FUNCTION update_audio_cache_accessed_at();

-- RLS Policies
ALTER TABLE audio_cache ENABLE ROW LEVEL SECURITY;

-- Everyone can read audio cache
CREATE POLICY "Audio cache is viewable by everyone"
  ON audio_cache FOR SELECT
  USING (true);

-- Only authenticated users can insert/update/delete
CREATE POLICY "Users can manage audio cache"
  ON audio_cache FOR ALL
  USING (auth.role() = 'authenticated');

-- Optional: Cleanup old/unused cache entries (older than 90 days)
-- Run periodically to free up storage
CREATE OR REPLACE FUNCTION cleanup_old_audio_cache()
RETURNS INTEGER AS $$
DECLARE
  deleted_count INTEGER;
BEGIN
  DELETE FROM audio_cache
  WHERE last_accessed_at < NOW() - INTERVAL '90 days';
  
  GET DIAGNOSTICS deleted_count = ROW_COUNT;
  RETURN deleted_count;
END;
$$ LANGUAGE plpgsql;

