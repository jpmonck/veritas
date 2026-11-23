-- Privilege hardening, phases A and C.
--
-- Measured before this file (2026-11-23, `pg_default_acl` for `public`, grantor
-- `postgres` and grantor `supabase_admin`):
--
--   r (tables)     anon=arwdDxtm, authenticated=arwdDxtm   -- ALL
--   S (sequences)  anon=rwU,      authenticated=rwU
--   f (functions)  anon=X,        authenticated=X          -- plus PUBLIC =X
--
-- Every new table was born writable by anonymous users, with RLS the only
-- barrier. This file removes the default and tightens the existing tables to
-- the privileges their RLS policies can actually exercise.
--
-- Three parts:
--   1. default privileges (future objects) -- the class cannot recur;
--   2. existing tables/views (this schema)  -- revoke what no policy permits;
--   3. search_path pinning for four legacy SECURITY DEFINER RPCs.
--
-- Idempotent: `revoke` of a privilege that is not held is a no-op, and the
-- default-privilege statements converge on the same ACL on re-run.
begin;

-- 1. Stop the class recurring ------------------------------------------------
--
-- `service_role` is deliberately left in place: it is the trusted server role
-- (bypasses RLS) and every server route that writes uses it. A migration that
-- needs anon/authenticated access must now `grant` it explicitly, which is
-- what `docs/guides/MIGRATION_TEMPLATE.md` shows.

alter default privileges in schema public
  revoke all on tables from anon, authenticated;

alter default privileges in schema public
  revoke all on sequences from anon, authenticated;

-- Functions: PostgREST answers `/rest/v1/rpc/<name>` only for a caller that
-- holds EXECUTE, so an RPC the app serves must be granted. These two statements
-- stop a new function inheriting `anon=X` / `authenticated=X`.
--
-- They cannot remove the built-in PUBLIC grant. PostgreSQL's hard-wired default
-- for functions is EXECUTE to PUBLIC, and `ALTER DEFAULT PRIVILEGES ... REVOKE`
-- merges with that default rather than replacing it: measured 2026-11-23, a
-- function created after this file still carried `{=X/postgres,...}`. Since
-- `anon` and `authenticated` inherit PUBLIC, a new function remains callable by
-- them until the migration revokes it. That is why
-- `docs/guides/MIGRATION_TEMPLATE.md` ends every function with
-- `revoke all on function ... from public;` followed by an explicit grant --
-- including SECURITY DEFINER functions, whose body then runs as its owner.
alter default privileges in schema public
  revoke all on functions from anon, authenticated;

alter default privileges in schema public
  revoke execute on functions from public;

-- The second grantor, `supabase_admin`, owns only the PostGIS objects in
-- `public` (spatial_ref_sys and the two extension views). `postgres` is not a
-- member of that superuser role, so this block applies where it can and says
-- so otherwise -- never silent. Re-run the statements by hand as a superuser to
-- close the `supabase_admin` half; see the audit doc for the measured state.
do $$
begin
  execute 'alter default privileges for role supabase_admin in schema public
             revoke all on tables from anon, authenticated';
  execute 'alter default privileges for role supabase_admin in schema public
             revoke all on sequences from anon, authenticated';
  execute 'alter default privileges for role supabase_admin in schema public
             revoke all on functions from anon, authenticated';
  execute 'alter default privileges for role supabase_admin in schema public
             revoke execute on functions from public';
  raise notice 'privilege hardening: supabase_admin default privileges tightened';
exception
  when insufficient_privilege then
    raise notice 'privilege hardening: skipped supabase_admin defaults (current role is not a member of supabase_admin); run this block as a superuser';
end
$$;

-- 2. Existing tables ---------------------------------------------------------
--
-- A table whose policies permit only SELECT cannot be written through
-- PostgREST even while the client role holds INSERT/UPDATE/DELETE: RLS rejects
-- the statement before it runs (the roles are NOLOGIN, so there is no direct
-- SQL path either). These revokes change no working path; they remove the
-- second, silent grant that a later dropped or narrowed policy would promote
-- into real write access.

revoke insert, update, delete on table
  public.aramaic_words,
  public.author_profiles,
  public.community_forums,
  public.confidence_factors,
  public.cosmic_cross_references,
  public.cosmic_temporal_development,
  public.cosmic_thematic_universe,
  public.cultural_concept_mappings,
  public.greek_words,
  public.hebrew_words,
  public.historical_contexts,
  public.passage_embeddings,
  public.political_contexts,
  public.political_semantics,
  public.semantic_evolution,
  public.translation_context_profiles,
  public.translation_feedback,
  public.translation_memory,
  public.word_embeddings,
  public.word_sense_disambiguation
from anon, authenticated;

-- Tables that keep some writes but were granted commands no policy allows.
-- Each list is the difference between the grant and the policy set, measured
-- 2026-11-23.

-- Annotations can be inserted and edited, never deleted by the client.
revoke delete on table public.community_annotations from anon, authenticated;
-- RSVPs are inserted and cancelled, never updated.
revoke update on table public.community_event_rsvps from anon, authenticated;
-- Membership is joined and left, never updated in place.
revoke update on table public.community_group_members from anon, authenticated;
-- A community profile is inserted/updated by its owner, not deleted.
revoke delete on table public.community_profiles from anon, authenticated;
-- Votes are added/removed, never updated.
revoke update on table public.community_votes from anon, authenticated;

-- The manifest is read by everyone and updated by authenticated/service_role;
-- the insert policy names only those roles, so anon's insert is inert.
revoke insert, delete on table public.cosmic_source_manifest from anon, authenticated;
revoke update on table public.cosmic_source_manifest from anon;

-- Cosmic texts are read and inserted by authenticated/service_role; no policy
-- permits update or delete, and anon is excluded from the insert policy.
revoke update, delete on table public.cosmic_text_repository from anon, authenticated;
revoke insert on table public.cosmic_text_repository from anon;

-- The sent log is written by the cron job as service_role (its insert policy
-- checks auth.role() = 'service_role'), and read row-scoped by its owner.
revoke insert, update, delete on table public.devotional_sent_log from anon, authenticated;

-- Subscribers insert and update their own row; deletion is a service-role
-- operation (`devotional_subscriptions` has no client DELETE policy).
revoke delete on table public.devotional_subscriptions from anon, authenticated;

-- Browser telemetry is append-only: insert and read, never update or delete.
revoke update, delete on table public.performance_metrics from anon, authenticated;

-- Revisions are append-only by design (a trigger enforces it).
revoke update, delete on table public.personal_lexicon_revisions from anon, authenticated;

-- Search history is appended and read, never edited or deleted.
revoke update, delete on table public.semantic_searches from anon, authenticated;

-- Message bodies are immutable after send: insert/read/delete only.
revoke update on table public.study_messages from anon, authenticated;

-- A profile is inserted and updated by its owner, not deleted.
revoke delete on table public.user_profiles from anon, authenticated;

-- These three carry an ALL policy whose USING clause is
-- `auth.role() = 'authenticated'`. Anonymous callers fail that check, so their
-- write grants were inert. Authenticated keeps the grant the policy describes.
revoke insert, update, delete on table public.cross_references from anon;
revoke insert, update, delete on table public.historical_texts from anon;
revoke insert, update, delete on table public.thematic_connections from anon;

-- Sermon runs has four policies, all `to authenticated`; anon has no policy at
-- all, so every anon privilege was inert. Private rows stay authenticated-only.
revoke select, insert, update, delete on table public.sermon_runs from anon;

-- A private server-side audio cache: RLS is enabled with zero policies, and the
-- service reads/writes it with the service-role key only
-- (`lib/services/elevenlabs-service.ts`). No client role has a path to it.
revoke all on table public.audio_cache from anon, authenticated;

-- TRUNCATE, REFERENCES, TRIGGER and MAINTAIN bypass RLS entirely (RLS has no
-- TRUNCATE branch), so they cannot be justified by a policy. PostgREST never
-- issues TRUNCATE, and REFERENCES/TRIGGER require schema CREATE, which neither
-- client role holds on `public`. They are the residue of the `arwdDxtm`
-- default. Sweep every relation this role owns; `spatial_ref_sys` and the two
-- PostGIS views are owned by `supabase_admin` and are skipped by the ownership
-- predicate (the repo's migration guards forbid altering them).
do $$
declare
  rel record;
begin
  for rel in
    select c.relname
    from pg_class c
    join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'public'
      and c.relkind in ('r', 'p', 'v', 'm')
      and pg_get_userbyid(c.relowner) = 'postgres'
  loop
    execute format(
      'revoke truncate, references, trigger, maintain on table public.%I from anon, authenticated',
      rel.relname
    );
  end loop;
end
$$;

-- Views and materialised views are read surfaces. Their grants carried the
-- same `arwdDxtm`; `aramaic_occurrence_union`, `hebrew_unpositioned_occurrences`
-- and `lexicon_corpus_tokens` are auto-updatable, so the write privileges were
-- not merely decorative. No app path writes through a view -- every writer in
-- `lib/` and `app/` names a table -- so the writes go with the tables'.
do $$
declare
  rel record;
begin
  for rel in
    select c.relname
    from pg_class c
    join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'public'
      and c.relkind in ('v', 'm')
      and pg_get_userbyid(c.relowner) = 'postgres'
  loop
    execute format(
      'revoke insert, update, delete on table public.%I from anon, authenticated',
      rel.relname
    );
  end loop;
end
$$;

-- 3. SECURITY DEFINER search_path pinning ------------------------------------
--
-- Four pre-2026 RPCs run as their owner (postgres) without a pinned search
-- path. Each body names exactly one public table unqualified; `public` is now
-- first on the search path, so a caller cannot shadow the table through a
-- schema it controls, and `pg_temp` stays last. `get_boundaries_as_geojson`
-- also calls `ST_AsGeoJSON`, which lives in `public`.
--
-- Their EXECUTE grants are left intact: they read only publicly-readable rows,
-- and the server paths that call them may fall back to the anon key
-- (`SUPABASE_SERVICE_ROLE_KEY || NEXT_PUBLIC_SUPABASE_ANON_KEY`).

alter function public.get_author_profile(text) set search_path = public, pg_temp;
alter function public.get_boundaries_as_geojson(text) set search_path = public, pg_temp;
alter function public.get_contextual_translation(text, jsonb) set search_path = public, pg_temp;
alter function public.get_historical_context(text) set search_path = public, pg_temp;

commit;
