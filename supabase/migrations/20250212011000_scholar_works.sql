create extension if not exists vector;

create table if not exists public.scholar_works (
  id uuid primary key default gen_random_uuid(),
  scholar_id text not null,
  work_id text not null,
  work_title text,
  chunk_index int not null,
  content text not null,
  approx_word_count int,
  metadata jsonb default '{}'::jsonb,
  created_at timestamptz not null default timezone('utc'::text, now()),
  updated_at timestamptz not null default timezone('utc'::text, now()),
  constraint scholar_works_unique_chunk unique (scholar_id, work_id, chunk_index)
);

create index if not exists scholar_works_scholar_idx
  on public.scholar_works (scholar_id);

create table if not exists public.scholar_works_embeddings (
  scholar_work_id uuid primary key references public.scholar_works(id) on delete cascade,
  embedding vector(1024)
);

comment on table public.scholar_works is 'Chunked scholar works prepared for embeddings';
comment on table public.scholar_works_embeddings is 'Vector embeddings for scholar work chunks';

