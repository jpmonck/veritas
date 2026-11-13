-- Lock six user-data tables to the service role.
--
-- WHY THIS MIGRATION EXISTS
--
-- `public.commentary_feedback`, `public.commentary_runs`,
-- `public.user_breakthroughs`, `public.user_learning_patterns`,
-- `public.live_engagement` and `public.community_insights` are per-user or
-- user-generated rows. Measured live 2026-11-13: every one had
-- `relrowsecurity = false` and the Supabase default grant
-- `anon=arwdDxtm/postgres`, `authenticated=arwdDxtm/postgres`, so any anonymous
-- PostgREST/GraphQL caller could read, insert, update and delete them.
--
-- Verified callers on 2026-11-13:
--   * `app/api/commentary/feedback/route.ts` reads/writes `commentary_feedback`
--     with a `SUPABASE_SERVICE_ROLE_KEY || ''` client that throws at module load
--     when the key is absent.
--   * `lib/services/commentary-pipeline-service.ts` (used by
--     `app/api/commentary/generate/route.ts`) reads/writes `commentary_runs` with
--     `SUPABASE_SERVICE_ROLE_KEY || NEXT_PUBLIC_SUPABASE_ANON_KEY`; the service
--     key is set in `.env` and `.env.local`, so the anon fallback is only a
--     misconfiguration path, not a session-less read. It is recorded as a
--     follow-up to tighten, not a reason to leave the table open.
--   * `user_breakthroughs`, `user_learning_patterns`, `live_engagement` and
--     `community_insights` have no application reader or writer at all; they are
--     only named in the migration that created them.
--
-- WHAT THIS MIGRATION DOES
--
--   1. Enables RLS on all six tables.
--   2. Creates NO policies at all. This is deliberate: with RLS on and zero
--      policies, only `service_role` (which bypasses RLS) can reach the rows.
--      That is the same model as `api_rate_limits` and `audio_cache`.
--      Publishing these rows would *create* a privacy leak, not fix one.
--      Any future feature that needs session-scoped reads must add an explicit
--      `using (user_id = (select auth.uid()))` policy. Never a blanket
--      `using (true)`: these are not corpus tables.
--   3. Revokes every table privilege (SELECT/INSERT/UPDATE/DELETE/TRUNCATE plus
--      REFERENCES/TRIGGER/MAINTAIN) from `anon` and `authenticated` as defence
--      in depth, so a mistaken future policy is not sufficient on its own to
--      re-open a table. Revoking only the five DML privileges is not enough:
--      the Supabase default grant is `arwdDxtm`, which also carries REFERENCES
--      and TRIGGER.
--
-- WHAT THIS MIGRATION DOES NOT DO
--
-- It does not touch the occurrence tables, the corpus tables, the caches or
-- `spatial_ref_sys`. Those are separate batches with their own read-path review.
--
-- Re-runnable: `enable row level security` and the revokes are idempotent, and
-- the verification block raises (rolling the whole transaction back) rather than
-- committing a half-applied state.

begin;

alter table public.commentary_feedback enable row level security;
alter table public.commentary_runs enable row level security;
alter table public.user_breakthroughs enable row level security;
alter table public.user_learning_patterns enable row level security;
alter table public.live_engagement enable row level security;
alter table public.community_insights enable row level security;

-- `anon` and `authenticated` exist in every Supabase database. A throwaway
-- Postgres built only from this repo's files may not have them, so only revoke
-- where the role exists.
do $$
declare
  role_name text;
  table_name text;
begin
  foreach table_name in array array[
    'commentary_feedback',
    'commentary_runs',
    'user_breakthroughs',
    'user_learning_patterns',
    'live_engagement',
    'community_insights'
  ] loop
    foreach role_name in array array['anon', 'authenticated'] loop
      if exists (select 1 from pg_roles where rolname = role_name) then
        execute format(
          'revoke all privileges on table public.%I from %I',
          table_name,
          role_name
        );
      end if;
    end loop;
  end loop;
end $$;

-- VERIFICATION. A failure raises and the enclosing transaction rolls back, so a
-- table that is still readable by a client role is never committed.
do $$
declare
  problems text[] := array[]::text[];
  tables text[] := array[
    'commentary_feedback',
    'commentary_runs',
    'user_breakthroughs',
    'user_learning_patterns',
    'live_engagement',
    'community_insights'
  ];
  table_name text;
  rls_enabled boolean;
  policy_count integer;
  role_name text;
begin
  foreach table_name in array tables loop
    select c.relrowsecurity
      into rls_enabled
      from pg_class c
      join pg_namespace n on n.oid = c.relnamespace
     where n.nspname = 'public'
       and c.relname = table_name;

    if rls_enabled is distinct from true then
      problems := problems || format('row level security is not enabled on %s', table_name);
    end if;

    -- Zero, not "no write policy". These tables are service-role only.
    select count(*)
      into policy_count
      from pg_policies
     where schemaname = 'public'
       and tablename = table_name;

    if policy_count <> 0 then
      problems := problems || format(
        '%s has %s policy/policies; it must have none',
        table_name,
        policy_count
      );
    end if;

    foreach role_name in array array['anon', 'authenticated'] loop
      if exists (select 1 from pg_roles where rolname = role_name) then
        if has_table_privilege(
             role_name,
             format('public.%I', table_name),
             'SELECT, INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER'
           ) then
          problems := problems || format('%s still holds a privilege on %s', role_name, table_name);
        end if;
      end if;
    end loop;
  end loop;

  if cardinality(problems) > 0 then
    raise exception 'user-data RLS verification failed: %', array_to_string(problems, '; ')
      using hint = 'Nothing was committed. Fix the RLS switch or the grants and re-run the migration.';
  end if;

  raise notice 'verified: 6 user-data tables have RLS on, zero policies, and no anon/authenticated privilege';
end $$;

commit;
