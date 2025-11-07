-- AIV Translation System: Context-Aware Dynamic Translation
-- Foundation for learning, context-aware translation system

-- Translation memory: Stores preferred translations in different contexts
CREATE TABLE IF NOT EXISTS translation_memory (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  greek_word_id UUID REFERENCES greek_words(id) ON DELETE CASCADE,
  strongs_number TEXT, -- Denormalized for fast lookup
  lemma TEXT, -- Denormalized for fast lookup
  
  -- Context parameters (JSONB for flexible querying)
  context_parameters JSONB NOT NULL DEFAULT '{}', -- {book, author, date, audience, genre, purpose, etc.}
  
  -- Translation data
  preferred_translation TEXT NOT NULL,
  alternative_translations TEXT[], -- Other valid translations in this context
  confidence_score FLOAT DEFAULT 0.5, -- 0.0 to 1.0
  
  -- Learning data
  usage_count INTEGER DEFAULT 0,
  scholar_ratings JSONB DEFAULT '[]', -- [{rating: 1-5, feedback: "text", scholar_id: "uuid"}]
  average_rating FLOAT,
  
  -- Semantic analysis
  semantic_domains_used TEXT[], -- Which semantic domains influenced this translation
  grammatical_features JSONB, -- Tense, voice, mood, case, etc. that influenced translation
  
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_translation_memory_word ON translation_memory(greek_word_id);
CREATE INDEX idx_translation_memory_strongs ON translation_memory(strongs_number);
CREATE INDEX idx_translation_memory_lemma ON translation_memory(lemma);
CREATE INDEX idx_translation_memory_context ON translation_memory USING gin(context_parameters);
CREATE INDEX idx_translation_memory_confidence ON translation_memory(confidence_score DESC);
CREATE INDEX idx_translation_memory_rating ON translation_memory(average_rating DESC NULLS LAST);

-- Semantic evolution tracking: How word meanings change over time
CREATE TABLE IF NOT EXISTS semantic_evolution (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  greek_word_id UUID REFERENCES greek_words(id) ON DELETE CASCADE,
  strongs_number TEXT,
  lemma TEXT,
  
  -- Time period
  time_period TEXT NOT NULL, -- 'lxx', 'nt', 'patristic', 'medieval', 'reformation', 'modern'
  period_start INTEGER, -- Approximate year (BCE/CE)
  period_end INTEGER,
  
  -- Meaning data
  dominant_meaning TEXT NOT NULL,
  semantic_domains TEXT[], -- Which domains were primary in this period
  supporting_evidence JSONB, -- Citations, examples, scholarly sources
  
  -- Usage patterns
  frequency_in_period INTEGER,
  primary_contexts TEXT[], -- Where this meaning appears most
  
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_semantic_evolution_word ON semantic_evolution(greek_word_id);
CREATE INDEX idx_semantic_evolution_strongs ON semantic_evolution(strongs_number);
CREATE INDEX idx_semantic_evolution_period ON semantic_evolution(time_period);
CREATE INDEX idx_semantic_evolution_domains ON semantic_evolution USING gin(semantic_domains);

-- Translation context profiles: Pre-defined context templates
CREATE TABLE IF NOT EXISTS translation_context_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE, -- e.g., "Pauline Epistles", "Johannine Literature", "Synoptic Gospels"
  description TEXT,
  
  -- Context parameters
  context_parameters JSONB NOT NULL DEFAULT '{}', -- {author, date_range, audience, genre, etc.}
  
  -- Translation preferences
  translation_style TEXT, -- 'literal', 'dynamic', 'theological', 'literary'
  priority_domains TEXT[], -- Which semantic domains to prioritize
  
  -- Usage stats
  usage_count INTEGER DEFAULT 0,
  
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_context_profiles_name ON translation_context_profiles(name);
CREATE INDEX idx_context_profiles_context ON translation_context_profiles USING gin(context_parameters);

-- Translation feedback: Scholar/user feedback for learning
CREATE TABLE IF NOT EXISTS translation_feedback (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  translation_memory_id UUID REFERENCES translation_memory(id) ON DELETE CASCADE,
  passage TEXT NOT NULL, -- e.g., "John 1:1"
  
  -- Feedback data
  rating INTEGER CHECK (rating >= 1 AND rating <= 5),
  feedback_text TEXT,
  suggested_translation TEXT,
  
  -- Context
  user_id UUID, -- Optional: track which scholar/user provided feedback
  feedback_type TEXT, -- 'correction', 'improvement', 'clarification', 'preference'
  
  -- Status
  reviewed BOOLEAN DEFAULT FALSE,
  applied BOOLEAN DEFAULT FALSE, -- Whether feedback was incorporated
  
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_translation_feedback_memory ON translation_feedback(translation_memory_id);
CREATE INDEX idx_translation_feedback_passage ON translation_feedback(passage);
CREATE INDEX idx_translation_feedback_rating ON translation_feedback(rating);
CREATE INDEX idx_translation_feedback_reviewed ON translation_feedback(reviewed, applied);

-- Word sense disambiguation: Tracks which sense of a word is used in different contexts
CREATE TABLE IF NOT EXISTS word_sense_disambiguation (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  greek_word_id UUID REFERENCES greek_words(id) ON DELETE CASCADE,
  strongs_number TEXT,
  lemma TEXT,
  
  -- Context that determines sense
  context_signals JSONB NOT NULL, -- {surrounding_words, grammatical_features, semantic_domain, etc.}
  
  -- Determined sense
  sense TEXT NOT NULL, -- Which meaning/sense is used
  confidence FLOAT DEFAULT 0.5,
  
  -- Examples
  example_passages TEXT[], -- Passages where this sense appears
  example_translations TEXT[], -- How it's translated in these contexts
  
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_word_sense_word ON word_sense_disambiguation(greek_word_id);
CREATE INDEX idx_word_sense_strongs ON word_sense_disambiguation(strongs_number);
CREATE INDEX idx_word_sense_context ON word_sense_disambiguation USING gin(context_signals);

-- Update triggers
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS update_translation_memory_updated_at ON translation_memory;
CREATE TRIGGER update_translation_memory_updated_at
  BEFORE UPDATE ON translation_memory
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_semantic_evolution_updated_at ON semantic_evolution;
CREATE TRIGGER update_semantic_evolution_updated_at
  BEFORE UPDATE ON semantic_evolution
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_translation_context_profiles_updated_at ON translation_context_profiles;
CREATE TRIGGER update_translation_context_profiles_updated_at
  BEFORE UPDATE ON translation_context_profiles
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_translation_feedback_updated_at ON translation_feedback;
CREATE TRIGGER update_translation_feedback_updated_at
  BEFORE UPDATE ON translation_feedback
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_word_sense_disambiguation_updated_at ON word_sense_disambiguation;
CREATE TRIGGER update_word_sense_disambiguation_updated_at
  BEFORE UPDATE ON word_sense_disambiguation
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- RLS Policies (public read, authenticated write)
ALTER TABLE translation_memory ENABLE ROW LEVEL SECURITY;
ALTER TABLE semantic_evolution ENABLE ROW LEVEL SECURITY;
ALTER TABLE translation_context_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE translation_feedback ENABLE ROW LEVEL SECURITY;
ALTER TABLE word_sense_disambiguation ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read access to translation_memory"
  ON translation_memory FOR SELECT USING (true);

CREATE POLICY "Public read access to semantic_evolution"
  ON semantic_evolution FOR SELECT USING (true);

CREATE POLICY "Public read access to translation_context_profiles"
  ON translation_context_profiles FOR SELECT USING (true);

CREATE POLICY "Public read access to translation_feedback"
  ON translation_feedback FOR SELECT USING (true);

CREATE POLICY "Public read access to word_sense_disambiguation"
  ON word_sense_disambiguation FOR SELECT USING (true);

-- Helper function: Get best translation for word in context
CREATE OR REPLACE FUNCTION get_contextual_translation(
  word_strongs TEXT,
  context_params JSONB
) RETURNS TABLE (
  translation TEXT,
  confidence FLOAT,
  alternative_translations TEXT[]
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    tm.preferred_translation,
    tm.confidence_score,
    tm.alternative_translations
  FROM translation_memory tm
  WHERE tm.strongs_number = word_strongs
    AND tm.context_parameters @> context_params -- JSONB contains operator
  ORDER BY tm.confidence_score DESC, tm.average_rating DESC NULLS LAST
  LIMIT 1;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION get_contextual_translation TO authenticated;
GRANT EXECUTE ON FUNCTION get_contextual_translation TO anon;
GRANT EXECUTE ON FUNCTION get_contextual_translation TO service_role;

