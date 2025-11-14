-- Resize embedding columns from 1536 → 1024 dimensions and rebuild dependent indexes/functions

BEGIN;

-- 1. Drop indexes that depend on the old dimension
DROP INDEX IF EXISTS idx_word_embeddings_vector;
DROP INDEX IF EXISTS idx_passage_embeddings_vector;
DROP INDEX IF EXISTS idx_cosmic_text_embedding;
DROP INDEX IF EXISTS idx_cosmic_theme_embedding;

-- 2. Alter embedding columns
ALTER TABLE word_embeddings
  ALTER COLUMN embedding TYPE vector(1024);

ALTER TABLE passage_embeddings
  ALTER COLUMN embedding TYPE vector(1024);

ALTER TABLE semantic_searches
  ALTER COLUMN query_embedding TYPE vector(1024);

ALTER TABLE scholar_works_embeddings
  ALTER COLUMN embedding TYPE vector(1024);

ALTER TABLE cosmic_text_repository
  ALTER COLUMN embedding TYPE vector(1024);

ALTER TABLE cosmic_thematic_universe
  ALTER COLUMN theme_embedding TYPE vector(1024);

-- 3. Recreate indexes with new dimension
CREATE INDEX idx_word_embeddings_vector
  ON word_embeddings USING ivfflat (embedding vector_cosine_ops)
  WITH (lists = 100);

CREATE INDEX idx_passage_embeddings_vector
  ON passage_embeddings USING ivfflat (embedding vector_cosine_ops)
  WITH (lists = 100);

CREATE INDEX idx_cosmic_text_embedding
  ON cosmic_text_repository USING ivfflat (embedding vector_cosine_ops)
  WITH (lists = 100);

CREATE INDEX idx_cosmic_theme_embedding
  ON cosmic_thematic_universe USING ivfflat (theme_embedding vector_cosine_ops)
  WITH (lists = 100);

-- 4. Recreate helper functions that reference vector dimensions

CREATE OR REPLACE FUNCTION search_similar_passages(
  query_embedding vector(1024),
  match_threshold float DEFAULT 0.7,
  match_count int DEFAULT 10
)
RETURNS TABLE (
  passage text,
  translation text,
  similarity float,
  thematic_tags text[],
  book text,
  chapter integer
)
LANGUAGE sql STABLE AS $$
  SELECT
    pe.passage,
    pe.translation,
    1 - (pe.embedding <=> query_embedding) AS similarity,
    pe.thematic_tags,
    pe.book,
    pe.chapter
  FROM passage_embeddings pe
  WHERE 1 - (pe.embedding <=> query_embedding) > match_threshold
  ORDER BY pe.embedding <=> query_embedding
  LIMIT match_count;
$$;

CREATE OR REPLACE FUNCTION search_similar_greek_words(
  query_embedding vector(1024),
  match_threshold float DEFAULT 0.8,
  match_count int DEFAULT 5
)
RETURNS TABLE (
  lemma text,
  strongs_number text,
  definition text,
  similarity float,
  semantic_domain text[]
)
LANGUAGE sql STABLE AS $$
  SELECT
    gw.lemma,
    gw.strongs_number,
    gw.definition,
    1 - (we.embedding <=> query_embedding) AS similarity,
    gw.semantic_domain
  FROM word_embeddings we
  JOIN greek_words gw ON we.word_id = gw.id
  WHERE we.language = 'greek'
    AND 1 - (we.embedding <=> query_embedding) > match_threshold
  ORDER BY we.embedding <=> query_embedding
  LIMIT match_count;
$$;

CREATE OR REPLACE FUNCTION search_similar_hebrew_words(
  query_embedding vector(1024),
  match_threshold float DEFAULT 0.8,
  match_count int DEFAULT 5
)
RETURNS TABLE (
  lemma text,
  strongs_number text,
  definition text,
  similarity float,
  semantic_domain text[]
)
LANGUAGE sql STABLE AS $$
  SELECT
    hw.lemma,
    hw.strongs_number,
    hw.definition,
    1 - (we.embedding <=> query_embedding) AS similarity,
    hw.semantic_domain
  FROM word_embeddings we
  JOIN hebrew_words hw ON we.word_id = hw.id
  WHERE we.language = 'hebrew'
    AND 1 - (we.embedding <=> query_embedding) > match_threshold
  ORDER BY we.embedding <=> query_embedding
  LIMIT match_count;
$$;

CREATE OR REPLACE FUNCTION cross_linguistic_semantic_search(
  query_embedding vector(1024),
  target_language text,
  match_threshold float DEFAULT 0.7,
  match_count int DEFAULT 10
)
RETURNS TABLE (
  word text,
  language text,
  strongs_number text,
  definition text,
  similarity float,
  cross_linguistic_matches jsonb
)
LANGUAGE plpgsql STABLE AS $$
DECLARE
  target_word_record RECORD;
BEGIN
  RETURN QUERY
  WITH target_words AS (
    SELECT
      we.word_id,
      we.embedding,
      we.language,
      CASE
        WHEN we.language = 'greek' THEN gw.lemma
        WHEN we.language = 'hebrew' THEN hw.lemma
        WHEN we.language = 'aramaic' THEN aw.lemma
      END AS word,
      CASE
        WHEN we.language = 'greek' THEN gw.strongs_number
        WHEN we.language = 'hebrew' THEN hw.strongs_number
        WHEN we.language = 'aramaic' THEN aw.strongs_number
      END AS strongs_number,
      CASE
        WHEN we.language = 'greek' THEN gw.definition
        WHEN we.language = 'hebrew' THEN hw.definition
        WHEN we.language = 'aramaic' THEN aw.definition
      END AS definition
    FROM word_embeddings we
    LEFT JOIN greek_words gw ON we.word_id = gw.id AND we.language = 'greek'
    LEFT JOIN hebrew_words hw ON we.word_id = hw.id AND we.language = 'hebrew'
    LEFT JOIN aramaic_words aw ON we.word_id = aw.id AND we.language = 'aramaic'
    WHERE we.language = target_language
  )
  SELECT
    tw.word,
    tw.language,
    tw.strongs_number,
    tw.definition,
    1 - (tw.embedding <=> query_embedding)::float AS similarity,
    (
      SELECT jsonb_agg(
        jsonb_build_object(
          'language', we2.language,
          'word', CASE
            WHEN we2.language = 'greek' THEN gw2.lemma
            WHEN we2.language = 'hebrew' THEN hw2.lemma
            WHEN we2.language = 'aramaic' THEN aw2.lemma
          END,
          'strongs_number', CASE
            WHEN we2.language = 'greek' THEN gw2.strongs_number
            WHEN we2.language = 'hebrew' THEN hw2.strongs_number
            WHEN we2.language = 'aramaic' THEN aw2.strongs_number
          END,
          'similarity', (1 - (we2.embedding <=> tw.embedding))::float
        )
      )
      FROM word_embeddings we2
      LEFT JOIN greek_words gw2 ON we2.word_id = gw2.id AND we2.language = 'greek'
      LEFT JOIN hebrew_words hw2 ON we2.word_id = hw2.id AND we2.language = 'hebrew'
      LEFT JOIN aramaic_words aw2 ON we2.word_id = aw2.id AND we2.language = 'aramaic'
      WHERE we2.language != target_language
        AND (1 - (we2.embedding <=> tw.embedding))::float > 0.7
      LIMIT 5
    ) AS cross_linguistic_matches
  FROM target_words tw
  WHERE (1 - (tw.embedding <=> query_embedding))::float > match_threshold
  ORDER BY tw.embedding <=> query_embedding
  LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION find_similar_themes(
  query_embedding vector(1024),
  match_threshold float DEFAULT 0.75
)
RETURNS TABLE (
  theme text,
  passages text[],
  similarity float
)
LANGUAGE sql STABLE AS $$
  SELECT
    unnest(pe.thematic_tags) AS theme,
    array_agg(DISTINCT pe.passage) AS passages,
    avg(1 - (pe.embedding <=> query_embedding)) AS similarity
  FROM passage_embeddings pe
  WHERE 1 - (pe.embedding <=> query_embedding) > match_threshold
  GROUP BY theme
  ORDER BY similarity DESC;
$$;

CREATE OR REPLACE FUNCTION search_cosmic_texts(
  query_embedding vector(1024),
  source_types text[],
  source_languages text[],
  match_threshold float DEFAULT 0.7,
  match_count int DEFAULT 20
)
RETURNS TABLE (
  id uuid,
  source_name text,
  source_type text,
  source_language text,
  text_content text,
  passage_reference text,
  theological_tags text[],
  similarity float,
  time_period jsonb
)
LANGUAGE sql AS $$
  SELECT
    t.id,
    t.source_name,
    t.source_type,
    t.source_language,
    t.text_content,
    t.passage_reference,
    t.theological_tags,
    1 - (t.embedding <=> query_embedding) AS similarity,
    t.time_period
  FROM cosmic_text_repository t
  WHERE
    t.embedding IS NOT NULL
    AND (array_length(source_types, 1) IS NULL OR t.source_type = ANY(source_types))
    AND (array_length(source_languages, 1) IS NULL OR t.source_language = ANY(source_languages))
    AND 1 - (t.embedding <=> query_embedding) > match_threshold
  ORDER BY t.embedding <=> query_embedding
  LIMIT match_count;
$$;

CREATE OR REPLACE FUNCTION search_temporal_cosmic(
  query_embedding vector(1024),
  start_year int,
  end_year int,
  match_threshold float DEFAULT 0.6,
  match_count int DEFAULT 30
)
RETURNS TABLE (
  id uuid,
  source_name text,
  source_type text,
  passage_reference text,
  text_content text,
  time_period jsonb,
  similarity float
)
LANGUAGE sql AS $$
  SELECT
    t.id,
    t.source_name,
    t.source_type,
    t.passage_reference,
    t.text_content,
    t.time_period,
    1 - (t.embedding <=> query_embedding) AS similarity
  FROM cosmic_text_repository t
  WHERE
    t.embedding IS NOT NULL
    AND 1 - (t.embedding <=> query_embedding) > match_threshold
    AND (
      (t.time_period ->> 'start')::int BETWEEN start_year AND end_year
      OR (t.time_period ->> 'end')::int BETWEEN start_year AND end_year
    )
  ORDER BY t.embedding <=> query_embedding
  LIMIT match_count;
$$;

-- Updated analyze_thematic_trajectory using lateral unnest
CREATE OR REPLACE FUNCTION analyze_thematic_trajectory(
  theme_embedding vector(1024),
  scope text DEFAULT 'testament'
)
RETURNS TABLE (
  period text,
  passages text[],
  key_themes text[],
  development_notes text
)
LANGUAGE sql STABLE AS $$
  WITH periodized_passages AS (
    SELECT
      pe.*,
      CASE
        WHEN pe.book IN ('Genesis','Exodus','Leviticus','Numbers','Deuteronomy') THEN 'Pentateuch'
        WHEN pe.book IN ('Joshua','Judges','Ruth','1 Samuel','2 Samuel','1 Kings','2 Kings',
                         '1 Chronicles','2 Chronicles','Ezra','Nehemiah','Esther') THEN 'Historical Books'
        WHEN pe.book LIKE 'Psalm%' OR pe.book IN ('Job','Proverbs','Ecclesiastes','Song of Songs') THEN 'Wisdom Literature'
        WHEN pe.book IN ('Isaiah','Jeremiah','Lamentations','Ezekiel','Daniel',
                         'Hosea','Joel','Amos','Obadiah','Jonah','Micah','Nahum',
                         'Habakkuk','Zephaniah','Haggai','Zechariah','Malachi') THEN 'Prophetic Books'
        WHEN pe.book IN ('Matthew','Mark','Luke','John') THEN 'Gospels'
        WHEN pe.book = 'Acts' THEN 'Acts'
        WHEN pe.book IN ('Romans','1 Corinthians','2 Corinthians','Galatians','Ephesians',
                         'Philippians','Colossians','1 Thessalonians','2 Thessalonians',
                         '1 Timothy','2 Timothy','Titus','Philemon') THEN 'Pauline Epistles'
        WHEN pe.book IN ('Hebrews','James','1 Peter','2 Peter','1 John','2 John','3 John','Jude') THEN 'General Epistles'
        WHEN pe.book = 'Revelation' THEN 'Revelation'
        ELSE 'Other'
      END AS period
    FROM passage_embeddings pe
  ),
  filtered AS (
    SELECT
      pp.period,
      pp.passage,
      pp.thematic_tags,
      pp.embedding
    FROM periodized_passages pp
    WHERE 1 - (pp.embedding <=> theme_embedding) > 0.7
  ),
  unnested AS (
    SELECT
      f.period,
      f.passage,
      tag.theme
    FROM filtered f
    LEFT JOIN LATERAL unnest(f.thematic_tags) AS tag(theme) ON TRUE
  )
  SELECT
    period,
    array_agg(DISTINCT passage) AS passages,
    array_remove(array_agg(DISTINCT theme), NULL) AS key_themes,
    NULL::text AS development_notes
  FROM unnested
  GROUP BY period;
$$;

COMMIT;

