create table if not exists sermon_runs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id),
  passage text not null,
  duration text not null,
  style text not null,
  audience text not null,
  include_illustrations boolean default true,
  include_application boolean default true,
  personal_anecdotes text,
  main_point text,
  manuscript jsonb,
  outline jsonb,
  congregational_handout jsonb,
  discussion_guide jsonb,
  lexical_highlights jsonb,
  lexical_integrations jsonb,
  concept_focus jsonb,
  target_word_count integer,
  actual_word_count integer,
  audio_content_hash text,
  audio_size integer,
  audio_format text,
  audio_url text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create index if not exists idx_sermon_runs_user_created
  on sermon_runs (user_id, created_at desc);

create index if not exists idx_sermon_runs_passage
  on sermon_runs (passage, created_at desc);

