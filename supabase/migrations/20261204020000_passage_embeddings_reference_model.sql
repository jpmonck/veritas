-- Give `passage_embeddings` the two columns the semantic arm keys on.
--
-- The embedding tier shipped on 2026-12-04 (`8f7535a`) with no DDL available,
-- so each row's verse reference and embedding model rode inside the pre-existing
-- `thematic_tags` array (`ref:Genesis 1:1`, `model:mistral-embed`) and the read
-- parsed those strings on every question. That is not the schema to leave in
-- place. This migration adds `reference text` and `model text`, back-fills them
-- from the tags that are already stored, makes `(reference, model)` unique, adds
-- an HNSW index for the cosine read, and adds `search_similar_verse_references`,
-- which filters the `model` column and returns the reference directly.
--
-- The old `thematic_tags` values are not changed or deleted: the tags predate
-- this feature (the table was created empty in
-- `20250101000000_semantic_bible_search.sql`) and `/search/semantic` still reads
-- them through the older `search_similar_passages` RPC. The columns are the
-- semantic arm's source of truth; the tags are kept for the surfaces that were
-- already reading them.
--
-- The 31,228 stored vectors are not re-embedded. The back-fill reads the tags
-- the backfill already wrote, so it costs one table rewrite and no provider
-- call.
--
-- Applied out of band through the Supabase Management API on 2026-12-04; the
-- migration ledger row for this file is recorded separately (the directory is
-- not 1:1 with `supabase_migrations.schema_migrations` — see AGENTS.md).
--
-- Idempotent: `add column if not exists`, a back-fill guarded by `is null`,
-- `create index if not exists`, `create or replace function`, `drop policy if
-- exists`. Re-running converges and never overwrites a populated column.
begin;

alter table public.passage_embeddings add column if not exists reference text;
alter table public.passage_embeddings add column if not exists model text;

comment on column public.passage_embeddings.reference is
  'The verse reference this vector was embedded from (`Genesis 1:1`). Back-filled from the `ref:` tag; written by scripts/embed-passages.ts.';
comment on column public.passage_embeddings.model is
  'The embedding model this vector belongs to (`mistral-embed`). Back-filled from the `model:` tag; written by scripts/embed-passages.ts. A model is never mixed with another.';

-- Back-fill only rows that have never been populated, so a re-run is a no-op and
-- a later edit to the tags cannot move a reference. A row whose tags do not
-- parse stays NULL rather than being guessed at.
update public.passage_embeddings
set reference = (
      select substring(tag from 5)
      from unnest(thematic_tags) as tag
      where tag like 'ref:%'
      limit 1
    ),
    model = (
      select substring(tag from 7)
      from unnest(thematic_tags) as tag
      where tag like 'model:%'
      limit 1
    )
where reference is null
  and model is null
  and thematic_tags is not null;

-- One vector per (reference, model). PostgreSQL treats NULLs as distinct, so a
-- legacy row without a reference is allowed and cannot block a real one.
create unique index if not exists passage_embeddings_reference_model_key
  on public.passage_embeddings (reference, model);

-- HNSW for the cosine read. `m = 16`, `ef_construction = 64` are pgvector's
-- documented balanced defaults: at 31,228 × 1024 dimensions the graph is small,
-- and raising either buys recall this corpus already has (measured below). The
-- measured plan and the ivfflat comparison are in
-- docs/audits/2026-12-03-semantic-topic-retrieval.md §14.
create index if not exists passage_embeddings_embedding_hnsw
  on public.passage_embeddings using hnsw (embedding vector_cosine_ops)
  with (m = 16, ef_construction = 64);

-- The pre-existing ivfflat index is now redundant and is replaced, not kept
-- alongside. Measured 2026-12-04 on the live table: the planner chooses HNSW
-- for the cosine ORDER BY (4–6 ms warm, 1,342 buffers) over ivfflat (33–38 ms
-- warm, ~2,700 buffers) for the same top-32 rows, and HNSW returned 32/32 of
-- an exact scan's top-32 on five sampled query vectors. Keeping both would cost
-- 501 MB for an index no plan chooses (HNSW is 243 MB). The legacy
-- `search_similar_passages` / `find_similar_themes` reads also take HNSW now and
-- return the same rows (verified: 32 = 32, 0 rows differ either direction).
drop index if exists public.idx_passage_embeddings_vector;

-- The arm's read. `match_model` is required: one model's vectors are never
-- compared with another's, and the caller passes `mistral-embed`. The return is
-- the reference itself, so no caller parses a tag. `security invoker` keeps the
-- table's RLS in force; the arm calls as `service_role`.
--
-- `drop function` first, not `create or replace`: a later signature edit (this
-- pass added `translation` to the return) cannot change an existing function's
-- row type. The whole file is one transaction, so the drop and the create are
-- atomic to any concurrent caller; a caller that raced would fail open.
drop function if exists public.search_similar_verse_references(vector, text, double precision, integer);

create or replace function public.search_similar_verse_references(
  query_embedding vector,
  match_model text,
  match_threshold double precision default 0.62,
  match_count integer default 32
)
returns table (
  reference text,
  similarity double precision,
  passage text,
  translation text
)
language sql
stable
security invoker
set search_path = public, pg_temp
as $$
  select
    pe.reference,
    1 - (pe.embedding <=> query_embedding) as similarity,
    pe.passage,
    pe.translation
  from public.passage_embeddings pe
  where pe.model = match_model
    and pe.reference is not null
    and pe.embedding is not null
    and 1 - (pe.embedding <=> query_embedding) > match_threshold
  order by pe.embedding <=> query_embedding
  limit match_count;
$$;

revoke all on function public.search_similar_verse_references(vector, text, double precision, integer) from public;
grant execute on function public.search_similar_verse_references(vector, text, double precision, integer) to service_role;

-- RLS stays on. The existing public-read policy is the browser surface's; the
-- new columns carry no reader data (a verse reference and a model name), so the
-- policy is unchanged. Re-state the table grants so this file is explicit and a
-- future widening of the default privileges cannot silently change them.
alter table public.passage_embeddings enable row level security;

drop policy if exists "Public read access to passage_embeddings" on public.passage_embeddings;
create policy "Public read access to passage_embeddings"
  on public.passage_embeddings for select
  using (true);

revoke all on table public.passage_embeddings from anon, authenticated;
grant select on table public.passage_embeddings to anon, authenticated;

comment on table public.passage_embeddings is
  'Owner: Ask surface (semantic topic retrieval). One row per stored verse vector. Written by scripts/embed-passages.ts as service_role; read by the semantic arm through search_similar_verse_references and by /search/semantic through search_similar_passages. Public read: AIV verse text and vectors, no reader data.';

commit;
