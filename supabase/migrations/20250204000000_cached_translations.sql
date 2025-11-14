create table if not exists cached_translations (
  id uuid primary key default gen_random_uuid(),
  reference text not null,
  source_language text not null,
  ui_language text not null,
  translation_style text not null,
  generation_mode text not null default 'auto',
  original_text text,
  transliteration text,
  translation text not null,
  insights jsonb default '[]'::jsonb,
  word_studies jsonb default '[]'::jsonb,
  confidence numeric,
  confidence_breakdown jsonb default '{}'::jsonb,
  metadata jsonb default '{}'::jsonb,
  usage_count integer default 0,
  last_accessed timestamptz default now(),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table if exists user_profiles
  add column if not exists preferred_ui_language text default 'en';

create unique index if not exists idx_cached_translations_unique
  on cached_translations (reference, source_language, ui_language, translation_style, generation_mode);

create index if not exists idx_cached_translations_last_accessed
  on cached_translations (last_accessed desc);

create table if not exists translation_quality_reports (
  id uuid primary key default gen_random_uuid(),
  cached_translation_id uuid references cached_translations(id) on delete cascade,
  reference text not null,
  source_language text not null,
  ui_language text not null,
  translation_style text not null,
  generation_mode text not null,
  overall_score numeric default 0,
  lexical_score numeric default 0,
  discourse_score numeric default 0,
  doctrinal_score numeric default 0,
  readability_score numeric default 0,
  qa_summary jsonb default '{}'::jsonb,
  lexical_issues jsonb default '[]'::jsonb,
  discourse_issues jsonb default '[]'::jsonb,
  doctrinal_issues jsonb default '[]'::jsonb,
  readability_notes jsonb default '[]'::jsonb,
  status text default 'pending',
  reviewer text,
  reviewer_notes text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create index if not exists idx_translation_quality_cached
  on translation_quality_reports (cached_translation_id, created_at desc);

create index if not exists idx_translation_quality_reference
  on translation_quality_reports (reference, created_at desc);

