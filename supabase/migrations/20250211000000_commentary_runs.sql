create table if not exists commentary_runs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id),
  reference text not null,
  scope text not null default 'verse',
  context_hash text not null,
  context jsonb default '{}'::jsonb,
  output jsonb default '{}'::jsonb,
  qa_report jsonb default '{}'::jsonb,
  model_metadata jsonb default '{}'::jsonb,
  status text not null default 'completed',
  notes text,
  cached_translation_id uuid references cached_translations(id),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create unique index if not exists idx_commentary_runs_unique
  on commentary_runs (reference, scope, context_hash);

create index if not exists idx_commentary_runs_user_created
  on commentary_runs (user_id, created_at desc);

create index if not exists idx_commentary_runs_reference
  on commentary_runs (reference, created_at desc);

