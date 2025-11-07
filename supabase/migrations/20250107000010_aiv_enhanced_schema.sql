-- AIV Enhanced Schema: Complete Context-Aware Translation System
-- Extends the foundation with historical, cultural, and political intelligence

-- ============================================
-- ENHANCED GREEK WORDS SCHEMA
-- ============================================

ALTER TABLE greek_words 
ADD COLUMN IF NOT EXISTS semantic_evolution JSONB DEFAULT '{}',
ADD COLUMN IF NOT EXISTS contextual_variants JSONB DEFAULT '[]',
ADD COLUMN IF NOT EXISTS translation_memory JSONB DEFAULT '[]',
ADD COLUMN IF NOT EXISTS scholar_confidence FLOAT DEFAULT 0.5,
ADD COLUMN IF NOT EXISTS temporal_anchors JSONB DEFAULT '{}';

CREATE INDEX IF NOT EXISTS idx_greek_words_semantic_evolution ON greek_words USING gin(semantic_evolution);
CREATE INDEX IF NOT EXISTS idx_greek_words_contextual_variants ON greek_words USING gin(contextual_variants);
CREATE INDEX IF NOT EXISTS idx_greek_words_scholar_confidence ON greek_words(scholar_confidence DESC);

-- ============================================
-- HISTORICAL CONTEXTS
-- ============================================

CREATE TABLE IF NOT EXISTS historical_contexts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  time_period TEXT NOT NULL UNIQUE, -- '1st Century Palestine', 'Exilic Period', 'Hellenistic Judaism'
  geographic_region TEXT,
  date_range_start INTEGER, -- BCE/CE year
  date_range_end INTEGER,
  
  -- Contextual data
  political_context JSONB DEFAULT '{}', -- Roman occupation, Jewish revolts, etc.
  cultural_norms JSONB DEFAULT '{}', -- Honor-shame, patronage, purity laws
  economic_factors JSONB DEFAULT '{}',
  religious_background JSONB DEFAULT '{}', -- Temple practices, sectarian movements
  
  -- Additional context
  social_structure JSONB DEFAULT '{}',
  linguistic_environment TEXT, -- Koine Greek, Aramaic, Hebrew dominance
  educational_systems JSONB DEFAULT '{}',
  
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_historical_contexts_time_period ON historical_contexts(time_period);
CREATE INDEX idx_historical_contexts_geographic ON historical_contexts(geographic_region);
CREATE INDEX idx_historical_contexts_date_range ON historical_contexts(date_range_start, date_range_end);
CREATE INDEX idx_historical_contexts_political ON historical_contexts USING gin(political_context);
CREATE INDEX idx_historical_contexts_cultural ON historical_contexts USING gin(cultural_norms);

-- ============================================
-- AUTHOR PROFILES
-- ============================================

CREATE TABLE IF NOT EXISTS author_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  author_name TEXT NOT NULL, -- 'Paul', 'John', 'Luke', 'Matthew', etc.
  
  -- Background
  education_background TEXT, -- 'Pharisaic training', 'Greek education', 'Medical training'
  cultural_background TEXT, -- 'Hellenistic Jew', 'Gentile', 'Roman citizen'
  occupation TEXT, -- 'Tentmaker', 'Physician', 'Fisherman', 'Tax collector'
  
  -- Contextual
  temporal_context TEXT REFERENCES historical_contexts(time_period),
  geographic_origins TEXT,
  known_languages TEXT[], -- ['Greek', 'Aramaic', 'Hebrew', 'Latin']
  
  -- Stylistic
  target_audience TEXT, -- 'Mixed Jewish/Gentile', 'Gentile converts', 'Jewish Christians'
  theological_emphasis JSONB DEFAULT '{}', -- ['justification', 'unity', 'eschatology']
  linguistic_style JSONB DEFAULT '{}', -- 'Diatribe', 'Pastoral', 'Narrative', 'Apocalyptic'
  rhetorical_techniques TEXT[], -- ['chiasm', 'inclusio', 'allusion']
  
  -- Usage patterns
  preferred_vocabulary JSONB DEFAULT '{}', -- Words this author uses distinctively
  characteristic_phrases TEXT[],
  theological_concerns TEXT[],
  
  -- Metadata
  confidence_level FLOAT DEFAULT 0.7, -- How certain we are about this profile
  scholarly_support JSONB DEFAULT '[]', -- Citations supporting this profile
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_author_profiles_name ON author_profiles(author_name);
CREATE INDEX idx_author_profiles_temporal ON author_profiles(temporal_context);
CREATE INDEX idx_author_profiles_theological ON author_profiles USING gin(theological_emphasis);

-- ============================================
-- POLITICAL CONTEXTS
-- ============================================

CREATE TABLE IF NOT EXISTS political_contexts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  period TEXT NOT NULL,
  date_range_start INTEGER,
  date_range_end INTEGER,
  
  -- Political structure
  ruling_power TEXT, -- 'Roman Empire', 'Ptolemaic Egypt', 'Seleucid Empire'
  local_governance JSONB DEFAULT '{}', -- Provincial administration, local rulers
  tax_systems JSONB DEFAULT '{}',
  military_presence BOOLEAN DEFAULT FALSE,
  military_structure JSONB DEFAULT '{}',
  
  -- Social dynamics
  religious_tensions JSONB DEFAULT '{}', -- Jewish-Roman, Jewish-Christian, etc.
  economic_conditions TEXT, -- 'Prosperity', 'Poverty', 'Trade hub', 'Agricultural'
  social_classes JSONB DEFAULT '{}',
  
  -- Geographic scope
  regions_affected TEXT[],
  
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_political_contexts_period ON political_contexts(period);
CREATE INDEX idx_political_contexts_ruling_power ON political_contexts(ruling_power);
CREATE INDEX idx_political_contexts_date_range ON political_contexts(date_range_start, date_range_end);

-- ============================================
-- POLITICAL SEMANTICS
-- ============================================

CREATE TABLE IF NOT EXISTS political_semantics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  greek_word_id UUID REFERENCES greek_words(id) ON DELETE CASCADE,
  strongs_number TEXT,
  lemma TEXT,
  
  political_context_id UUID REFERENCES political_contexts(id) ON DELETE CASCADE,
  
  -- Semantic impact
  affected_meaning TEXT NOT NULL,
  semantic_shift_description TEXT,
  examples JSONB DEFAULT '[]', -- Passage examples showing this semantic shift
  
  -- Contextual triggers
  contextual_triggers JSONB DEFAULT '{}', -- What situations trigger this meaning
  
  -- Evidence
  scholarly_support JSONB DEFAULT '[]',
  confidence_score FLOAT DEFAULT 0.5,
  
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_political_semantics_word ON political_semantics(greek_word_id);
CREATE INDEX idx_political_semantics_strongs ON political_semantics(strongs_number);
CREATE INDEX idx_political_semantics_context ON political_semantics(political_context_id);
CREATE INDEX idx_political_semantics_confidence ON political_semantics(confidence_score DESC);

-- ============================================
-- CULTURAL CONCEPT MAPPINGS
-- ============================================

CREATE TABLE IF NOT EXISTS cultural_concept_mappings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ancient_concept TEXT NOT NULL, -- 'honor_shame', 'patronage', 'purity_holiness'
  
  -- Ancient understanding
  ancient_definition TEXT NOT NULL,
  ancient_context JSONB DEFAULT '{}',
  
  -- Modern bridge
  modern_bridge TEXT, -- How to help modern readers understand
  modern_analogies TEXT[],
  
  -- Translation guidance
  translation_note TEXT, -- How to render this in translation
  key_indicators TEXT[], -- Words/phrases that signal this concept
  
  -- Examples
  biblical_examples JSONB DEFAULT '[]',
  translation_examples JSONB DEFAULT '[]',
  
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_cultural_concepts_ancient ON cultural_concept_mappings(ancient_concept);
CREATE INDEX idx_cultural_concepts_indicators ON cultural_concept_mappings USING gin(key_indicators);

-- ============================================
-- ENHANCED TRANSLATION FEEDBACK
-- ============================================

ALTER TABLE translation_feedback
ADD COLUMN IF NOT EXISTS confidence_impact FLOAT DEFAULT 0.0, -- How this affects confidence scoring
ADD COLUMN IF NOT EXISTS applied_to_model BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS feedback_category TEXT, -- 'correction', 'improvement', 'clarification', 'preference', 'theological'
ADD COLUMN IF NOT EXISTS contextual_notes JSONB DEFAULT '{}';

CREATE INDEX idx_translation_feedback_category ON translation_feedback(feedback_category);
CREATE INDEX idx_translation_feedback_applied ON translation_feedback(applied_to_model);

-- ============================================
-- CONFIDENCE SCORING FACTORS
-- ============================================

CREATE TABLE IF NOT EXISTS confidence_factors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  translation_id UUID, -- Reference to translation_memory or other source
  factor_type TEXT NOT NULL, -- 'lexical_clarity', 'contextual_alignment', 'scholarly_consensus', etc.
  
  -- Scoring
  factor_score FLOAT NOT NULL, -- 0.0 to 1.0
  weight FLOAT DEFAULT 0.0, -- Weight in overall confidence calculation
  
  -- Evidence
  supporting_evidence JSONB DEFAULT '[]',
  notes TEXT,
  
  calculated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_confidence_factors_translation ON confidence_factors(translation_id);
CREATE INDEX idx_confidence_factors_type ON confidence_factors(factor_type);

-- ============================================
-- UPDATE TRIGGERS
-- ============================================

DROP TRIGGER IF EXISTS update_historical_contexts_updated_at ON historical_contexts;
CREATE TRIGGER update_historical_contexts_updated_at
  BEFORE UPDATE ON historical_contexts
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_author_profiles_updated_at ON author_profiles;
CREATE TRIGGER update_author_profiles_updated_at
  BEFORE UPDATE ON author_profiles
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_political_contexts_updated_at ON political_contexts;
CREATE TRIGGER update_political_contexts_updated_at
  BEFORE UPDATE ON political_contexts
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_political_semantics_updated_at ON political_semantics;
CREATE TRIGGER update_political_semantics_updated_at
  BEFORE UPDATE ON political_semantics
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_cultural_concept_mappings_updated_at ON cultural_concept_mappings;
CREATE TRIGGER update_cultural_concept_mappings_updated_at
  BEFORE UPDATE ON cultural_concept_mappings
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- RLS POLICIES
-- ============================================

ALTER TABLE historical_contexts ENABLE ROW LEVEL SECURITY;
ALTER TABLE author_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE political_contexts ENABLE ROW LEVEL SECURITY;
ALTER TABLE political_semantics ENABLE ROW LEVEL SECURITY;
ALTER TABLE cultural_concept_mappings ENABLE ROW LEVEL SECURITY;
ALTER TABLE confidence_factors ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read access to historical_contexts"
  ON historical_contexts FOR SELECT USING (true);

CREATE POLICY "Public read access to author_profiles"
  ON author_profiles FOR SELECT USING (true);

CREATE POLICY "Public read access to political_contexts"
  ON political_contexts FOR SELECT USING (true);

CREATE POLICY "Public read access to political_semantics"
  ON political_semantics FOR SELECT USING (true);

CREATE POLICY "Public read access to cultural_concept_mappings"
  ON cultural_concept_mappings FOR SELECT USING (true);

CREATE POLICY "Public read access to confidence_factors"
  ON confidence_factors FOR SELECT USING (true);

-- ============================================
-- HELPER FUNCTIONS
-- ============================================

-- Get historical context for a time period
CREATE OR REPLACE FUNCTION get_historical_context(
  period TEXT
) RETURNS TABLE (
  id UUID,
  time_period TEXT,
  geographic_region TEXT,
  political_context JSONB,
  cultural_norms JSONB,
  economic_factors JSONB,
  religious_background JSONB
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    hc.id,
    hc.time_period,
    hc.geographic_region,
    hc.political_context,
    hc.cultural_norms,
    hc.economic_factors,
    hc.religious_background
  FROM historical_contexts hc
  WHERE hc.time_period = period
  LIMIT 1;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION get_historical_context TO authenticated;
GRANT EXECUTE ON FUNCTION get_historical_context TO anon;
GRANT EXECUTE ON FUNCTION get_historical_context TO service_role;

-- Get author profile
CREATE OR REPLACE FUNCTION get_author_profile(
  p_author_name TEXT
) RETURNS TABLE (
  id UUID,
  author_name TEXT,
  education_background TEXT,
  temporal_context TEXT,
  target_audience TEXT,
  theological_emphasis JSONB,
  linguistic_style JSONB
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    ap.id,
    ap.author_name,
    ap.education_background,
    ap.temporal_context,
    ap.target_audience,
    ap.theological_emphasis,
    ap.linguistic_style
  FROM author_profiles ap
  WHERE ap.author_name = p_author_name
  LIMIT 1;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION get_author_profile TO authenticated;
GRANT EXECUTE ON FUNCTION get_author_profile TO anon;
GRANT EXECUTE ON FUNCTION get_author_profile TO service_role;

