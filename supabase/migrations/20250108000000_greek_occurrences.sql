-- Enhance greek_occurrences table with MorphGNT data structure
-- This is the BEATING HEART of contextual translation
-- Adds missing columns needed for comprehensive occurrence data

-- Add strongs_number column if it doesn't exist (for direct lookup)
ALTER TABLE greek_occurrences
  ADD COLUMN IF NOT EXISTS strongs_number TEXT,
  ADD COLUMN IF NOT EXISTS verse_text TEXT,
  ADD COLUMN IF NOT EXISTS morphological_code TEXT,
  ADD COLUMN IF NOT EXISTS context_tags JSONB DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS semantic_domain_weight JSONB DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS significance_score FLOAT DEFAULT 0.5;

-- Populate strongs_number from greek_words if greek_word_id exists
UPDATE greek_occurrences go
SET strongs_number = gw.strongs_number
FROM greek_words gw
WHERE go.greek_word_id = gw.id
  AND go.strongs_number IS NULL;

-- Update verse_text from form if it exists
UPDATE greek_occurrences
SET verse_text = form
WHERE verse_text IS NULL AND form IS NOT NULL;

-- Remove duplicates before creating unique constraint
-- Keep the first occurrence (lowest id) for each (strongs_number, book, chapter, verse) combination
DELETE FROM greek_occurrences go1
USING greek_occurrences go2
WHERE go1.id > go2.id
  AND go1.strongs_number = go2.strongs_number
  AND go1.book = go2.book
  AND go1.chapter = go2.chapter
  AND go1.verse = go2.verse
  AND go1.strongs_number IS NOT NULL;

-- Create unique constraint if it doesn't exist (for strongs_number + book + chapter + verse)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint 
    WHERE conname = 'greek_occurrences_strongs_book_chapter_verse_key'
  ) THEN
    ALTER TABLE greek_occurrences
    ADD CONSTRAINT greek_occurrences_strongs_book_chapter_verse_key
    UNIQUE(strongs_number, book, chapter, verse);
  END IF;
END $$;

-- Create indexes for lightning-fast queries
CREATE INDEX IF NOT EXISTS idx_occurrences_strongs ON greek_occurrences(strongs_number);
CREATE INDEX IF NOT EXISTS idx_occurrences_book_chapter_verse ON greek_occurrences(book, chapter, verse);
CREATE INDEX IF NOT EXISTS idx_occurrences_context_tags ON greek_occurrences USING gin(context_tags);
CREATE INDEX IF NOT EXISTS idx_occurrences_semantic_domain ON greek_occurrences USING gin(semantic_domain_weight);
CREATE INDEX IF NOT EXISTS idx_occurrences_significance ON greek_occurrences(significance_score DESC);

-- Add foreign key relationship to greek_words (optional, but good for data integrity)
-- Note: We use TEXT for strongs_number, so we can't use a traditional FK
-- But we'll ensure referential integrity through application logic

COMMENT ON TABLE greek_occurrences IS 'Every Greek word occurrence in the NT with full contextual and morphological data. This enables contextual translation intelligence.';
COMMENT ON COLUMN greek_occurrences.verse_text IS 'The actual Greek word form as it appears in the verse';
COMMENT ON COLUMN greek_occurrences.morphological_code IS 'Morphological parsing code (e.g., V-PAI-3S = Verb, Present Active Indicative, 3rd Person Singular)';
COMMENT ON COLUMN greek_occurrences.context_tags IS 'JSON array of context tags (e.g., ["parable", "kingdom", "eschatology"])';
COMMENT ON COLUMN greek_occurrences.semantic_domain_weight IS 'JSON object mapping semantic domains to their weight in this occurrence';
COMMENT ON COLUMN greek_occurrences.significance_score IS 'Theological significance score (0.0-1.0) for translation prioritization';

