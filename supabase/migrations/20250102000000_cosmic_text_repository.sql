-- =======================
-- 🌌 COSMIC TEXT REPOSITORY
-- Universal ingestion of all sacred texts
-- =======================

-- Enable additional extensions if needed
create extension if not exists "pg_trgm";

-- =======================
-- COSMIC TEXT REPOSITORY
-- =======================

create table cosmic_text_repository (
  id uuid default gen_random_uuid() primary key,
  source_name text not null,
  source_language text not null check (source_language in ('greek', 'hebrew', 'aramaic', 'latin', 'coptic', 'syriac', 'geez', 'english')),
  source_type text not null check (source_type in ('biblical', 'apocryphal', 'dead-sea-scrolls', 'church-fathers', 'historical', 'ancient-versions')),
  text_content text not null,
  original_language_text text,
  translation_text text,
  passage_reference text, -- e.g., "Isaiah 40:1-3", "Gospel of Thomas 1"
  manuscript_variants jsonb default '{}',
  manuscript_names text[] default array[]::text[],
  linguistic_analysis jsonb default '{}',
  theological_tags text[] default array[]::text[],
  historical_context jsonb default '{}',
  time_period jsonb, -- { "start": -750, "end": -700, "era": "BC" }
  author text,
  cross_references jsonb default '[]',
  embedding vector(1024),
  confidence_score float default 1.0,
  critical_edition boolean default false,
  translation_available boolean default false,
  source_url text,
  ingested_at timestamptz default now(),
  updated_at timestamptz default now()
);

create index idx_cosmic_text_source on cosmic_text_repository(source_name, source_type);
create index idx_cosmic_text_language on cosmic_text_repository(source_language);
create index idx_cosmic_text_type on cosmic_text_repository(source_type);
create index idx_cosmic_text_tags on cosmic_text_repository using gin(theological_tags);
create index idx_cosmic_text_embedding on cosmic_text_repository using ivfflat (embedding vector_cosine_ops) with (lists = 100);
create index idx_cosmic_text_reference on cosmic_text_repository(passage_reference);
create index idx_cosmic_text_time_period on cosmic_text_repository using gin(time_period);

-- =======================
-- INTER-TEXTUAL CONNECTIONS
-- =======================

create table cosmic_cross_references (
  id uuid default gen_random_uuid() primary key,
  source_text_id uuid references cosmic_text_repository(id) on delete cascade,
  target_text_id uuid references cosmic_text_repository(id) on delete cascade,
  reference_type text not null check (reference_type in ('quotation', 'allusion', 'thematic', 'linguistic', 'structural', 'doctrinal')),
  similarity_score float not null,
  contextual_relationship text,
  ai_insights text,
  source_passage text,
  target_passage text,
  confidence float default 0.8,
  created_at timestamptz default now(),
  unique(source_text_id, target_text_id, reference_type, source_passage, target_passage)
);

create index idx_cosmic_cross_ref_source on cosmic_cross_references(source_text_id);
create index idx_cosmic_cross_ref_target on cosmic_cross_references(target_text_id);
create index idx_cosmic_cross_ref_type on cosmic_cross_references(reference_type);
create index idx_cosmic_cross_ref_similarity on cosmic_cross_references(similarity_score desc);

-- =======================
-- THEMATIC UNIVERSE
-- =======================

create table cosmic_thematic_universe (
  id uuid default gen_random_uuid() primary key,
  theme_name text not null unique,
  theme_embedding vector(1024),
  theme_description text,
  related_themes text[] default array[]::text[],
  key_passages text[] default array[]::text[],
  historical_development jsonb default '{}', -- { "BC": {...}, "AD": {...} }
  denominational_views jsonb default '{}',
  biblical_occurrences integer default 0,
  cross_references text[] default array[]::text[],
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create index idx_cosmic_theme_embedding on cosmic_thematic_universe using ivfflat (theme_embedding vector_cosine_ops) with (lists = 100);
create index idx_cosmic_theme_name on cosmic_thematic_universe(theme_name);
create index idx_cosmic_theme_related on cosmic_thematic_universe using gin(related_themes);

-- =======================
-- TEMPORAL DEVELOPMENT TRACKING
-- =======================

create table cosmic_temporal_development (
  id uuid default gen_random_uuid() primary key,
  theme_id uuid references cosmic_thematic_universe(id) on delete cascade,
  time_period jsonb not null, -- { "start": -1000, "end": -500, "era": "BC" }
  key_texts text[] default array[]::text[],
  development_notes text,
  theological_evolution jsonb default '{}',
  key_figures text[] default array[]::text[],
  created_at timestamptz default now()
);

create index idx_cosmic_temporal_theme on cosmic_temporal_development(theme_id);
create index idx_cosmic_temporal_period on cosmic_temporal_development using gin(time_period);

-- =======================
-- SOURCE MANIFEST
-- Track all ingested sources
-- =======================

create table cosmic_source_manifest (
  id uuid default gen_random_uuid() primary key,
  source_name text not null unique,
  source_language text not null,
  source_type text not null,
  manuscripts text[] default array[]::text[],
  critical_edition boolean default false,
  translation_available boolean default false,
  total_texts integer default 0,
  ingestion_status text default 'pending' check (ingestion_status in ('pending', 'in-progress', 'completed', 'failed')),
  ingestion_progress jsonb default '{}',
  source_urls text[] default array[]::text[],
  license_info jsonb default '{}',
  ingested_at timestamptz,
  completed_at timestamptz,
  error_log jsonb default '[]',
  created_at timestamptz default now()
);

create index idx_cosmic_manifest_status on cosmic_source_manifest(ingestion_status);
create index idx_cosmic_manifest_type on cosmic_source_manifest(source_type);

-- =======================
-- COSMIC SEARCH FUNCTIONS
-- =======================

-- Search across all cosmic texts
create or replace function search_cosmic_texts(
  query_embedding vector(1024),
  source_types text[],
  source_languages text[],
  match_threshold float default 0.7,
  match_count int default 20
)
returns table (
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
language sql
as $$
  select 
    t.id,
    t.source_name,
    t.source_type,
    t.source_language,
    t.text_content,
    t.passage_reference,
    t.theological_tags,
    1 - (t.embedding <=> query_embedding) as similarity,
    t.time_period
  from cosmic_text_repository t
  where 
    t.embedding is not null
    and (array_length(source_types, 1) is null or t.source_type = any(source_types))
    and (array_length(source_languages, 1) is null or t.source_language = any(source_languages))
    and 1 - (t.embedding <=> query_embedding) > match_threshold
  order by t.embedding <=> query_embedding
  limit match_count;
$$;

-- Temporal search across time periods
create or replace function search_temporal_cosmic(
  query_embedding vector(1024),
  start_year int,
  end_year int,
  match_threshold float default 0.6,
  match_count int default 30
)
returns table (
  id uuid,
  source_name text,
  source_type text,
  passage_reference text,
  text_content text,
  time_period jsonb,
  similarity float
)
language sql
as $$
  select 
    t.id,
    t.source_name,
    t.source_type,
    t.passage_reference,
    t.text_content,
    t.time_period,
    1 - (t.embedding <=> query_embedding) as similarity
  from cosmic_text_repository t
  where 
    t.embedding is not null
    and t.time_period is not null
    and (
      (t.time_period->>'era')::text = 'BC' and 
      -(t.time_period->>'start')::int >= start_year and 
      -(t.time_period->>'end')::int <= end_year
    ) or (
      (t.time_period->>'era')::text = 'AD' and 
      (t.time_period->>'start')::int >= start_year and 
      (t.time_period->>'end')::int <= end_year
    )
    and 1 - (t.embedding <=> query_embedding) > match_threshold
  order by t.embedding <=> query_embedding
  limit match_count;
$$;

-- Find inter-textual connections
create or replace function find_cosmic_connections(
  text_id uuid,
  connection_types text[],
  min_similarity float default 0.6
)
returns table (
  target_id uuid,
  target_source text,
  target_passage text,
  connection_type text,
  similarity float,
  ai_insights text
)
language sql
as $$
  select 
    c.target_text_id,
    t.source_name,
    c.target_passage,
    c.reference_type,
    c.similarity_score,
    c.ai_insights
  from cosmic_cross_references c
  join cosmic_text_repository t on t.id = c.target_text_id
  where 
    c.source_text_id = text_id
    and (array_length(connection_types, 1) is null or c.reference_type = any(connection_types))
    and c.similarity_score >= min_similarity
  order by c.similarity_score desc;
$$;

-- =======================
-- RLS POLICIES
-- =======================

-- All cosmic texts are publicly readable
alter table cosmic_text_repository enable row level security;
alter table cosmic_cross_references enable row level security;
alter table cosmic_thematic_universe enable row level security;
alter table cosmic_temporal_development enable row level security;
alter table cosmic_source_manifest enable row level security;

create policy "Public read access to cosmic texts"
  on cosmic_text_repository for select
  using (true);

create policy "Public read access to cross references"
  on cosmic_cross_references for select
  using (true);

create policy "Public read access to themes"
  on cosmic_thematic_universe for select
  using (true);

create policy "Public read access to temporal development"
  on cosmic_temporal_development for select
  using (true);

create policy "Public read access to source manifest"
  on cosmic_source_manifest for select
  using (true);

-- Only authenticated users can insert (for data ingestion)
create policy "Authenticated users can insert cosmic texts"
  on cosmic_text_repository for insert
  with check (auth.role() = 'authenticated' or auth.role() = 'service_role');

create policy "Authenticated users can update manifest"
  on cosmic_source_manifest for update
  using (auth.role() = 'authenticated' or auth.role() = 'service_role');

