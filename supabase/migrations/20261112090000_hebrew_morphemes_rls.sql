-- Read-only access for the derived Hebrew morpheme table.
--
-- WHY THIS MIGRATION EXISTS
--
-- `public.hebrew_occurrence_morphemes` was created by
-- 20261027100000_hebrew_lexicon_state_and_aramaic_union.sql without
-- `enable row level security`. Supabase grants the `public` schema's tables to
-- `anon` by default, so the table was fully writable from PostgREST/GraphQL.
-- Measured live 2026-11-12: `relrowsecurity = false`, and `anon` held INSERT,
-- UPDATE, DELETE and TRUNCATE on it. An anonymous client could therefore add or
-- delete corpus rows. This table is new, introduced by our own migration, so
-- this is our regression to close rather than inherited exposure.
--
-- WHAT THIS MIGRATION DOES
--
--   1. Enables row level security on `public.hebrew_occurrence_morphemes`.
--   2. Adds one permissive SELECT policy for `anon` and `authenticated`, so the
--      public corpus stays readable through PostgREST/GraphQL. This mirrors
--      `hebrew_words`, the existing precedent for a protected read-only corpus
--      table: RLS on, public SELECT, writes gated by policy.
--   3. Adds NO insert/update/delete policy. With RLS enabled and no write
--      policy, every write through a client role is denied. Only
--      `service_role` can write, because it bypasses RLS; that is the role
--      `scripts/backfill-hebrew-morphemes.ts` uses
--      (`SUPABASE_SERVICE_ROLE_KEY`), so the backfill is unaffected.
--   4. Revokes INSERT, UPDATE, DELETE and TRUNCATE from `anon` and
--      `authenticated` as defence in depth, keeping SELECT. RLS already blocks
--      the writes; dropping the table privilege too means a future policy added
--      by mistake is not sufficient on its own to re-open the table.
--
-- The table is derived corpus data: the source's own morpheme split for an
-- occurrence, written only by trusted import/backfill scripts from stored forms
-- and morphology. Nothing in the application writes it.
--
-- WHAT THIS MIGRATION DOES NOT DO
--
-- `hebrew_occurrences`, `greek_occurrences` and `aramaic_occurrences` have the
-- same exposure today (`relrowsecurity = false`, anon INSERT/DELETE). That is
-- pre-existing and deliberately not changed here: locking the occurrence tables
-- is a separate decision with its own read-path review. Only
-- `hebrew_occurrence_morphemes` is in scope.
--
-- The views `public.hebrew_occurrence_lexicon_states` and
-- `public.aramaic_occurrence_union` are `security_invoker = true` and therefore
-- evaluate RLS as the invoking role. The SELECT policy below keeps anon reads of
-- `hebrew_occurrence_lexicon_states` working, and neither view writes to this
-- table, so enabling RLS cannot change either view's rows for SQL run as the
-- owner/`postgres`.
--
-- Re-runnable: `drop policy if exists` precedes `create policy`, the revoke and
-- grant are idempotent, and the verification block raises (rolling the whole
-- transaction back) rather than committing a half-applied state.

begin;

alter table public.hebrew_occurrence_morphemes enable row level security;

drop policy if exists "Public read access to hebrew_occurrence_morphemes"
  on public.hebrew_occurrence_morphemes;

-- `anon` and `authenticated` exist in every Supabase database. A throwaway
-- Postgres built only from this repo's files may not have them, so bind the
-- policy to the roles that exist instead of failing on a missing role. At least
-- one reader role must exist; otherwise there is nothing to protect access for
-- and the migration should stop rather than silently leave the table unreadable.
do $$
declare
  reader_roles text := '';
  role_name text;
begin
  foreach role_name in array array['anon', 'authenticated'] loop
    if exists (select 1 from pg_roles where rolname = role_name) then
      if reader_roles <> '' then
        reader_roles := reader_roles || ', ';
      end if;
      reader_roles := reader_roles || quote_ident(role_name);
    end if;
  end loop;

  if reader_roles = '' then
    raise exception 'neither anon nor authenticated exists; cannot grant public corpus reads'
      using hint = 'This migration targets a Supabase database. Create the read roles or run it there.';
  end if;

  execute format($sql$
    create policy "Public read access to hebrew_occurrence_morphemes"
      on public.hebrew_occurrence_morphemes for select to %s
      using (true)
  $sql$, reader_roles);
end $$;

comment on policy "Public read access to hebrew_occurrence_morphemes"
  on public.hebrew_occurrence_morphemes is
  'Derived corpus data is publicly readable. There is deliberately no insert, update or delete policy: only service_role (which bypasses RLS) writes this table, via the trusted import/backfill scripts.';

-- Defence in depth. RLS with no write policy already denies these, but the
-- table-level grant should not be there either: a mistaken future policy should
-- not be enough to re-open writes. SELECT is kept so public corpus reads and the
-- security_invoker view keep working.
do $$
declare
  role_name text;
begin
  foreach role_name in array array['anon', 'authenticated'] loop
    if exists (select 1 from pg_roles where rolname = role_name) then
      execute format(
        'revoke insert, update, delete, truncate on table public.hebrew_occurrence_morphemes from %I',
        role_name
      );
      execute format(
        'grant select on table public.hebrew_occurrence_morphemes to %I',
        role_name
      );
    end if;
  end loop;
end $$;

-- VERIFICATION. Nothing below is advisory: a failure raises and the enclosing
-- transaction rolls back, so a table that is still writable by a client role is
-- never committed.
do $$
declare
  problems text[] := array[]::text[];
  rls_enabled boolean;
  select_policies integer;
  write_policies integer;
begin
  select c.relrowsecurity
    into rls_enabled
    from pg_class c
    join pg_namespace n on n.oid = c.relnamespace
   where n.nspname = 'public'
     and c.relname = 'hebrew_occurrence_morphemes';

  if rls_enabled is distinct from true then
    problems := problems || 'row level security is not enabled on hebrew_occurrence_morphemes';
  end if;

  select count(*)
    into select_policies
    from pg_policies
   where schemaname = 'public'
     and tablename = 'hebrew_occurrence_morphemes'
     and cmd = 'SELECT';

  if select_policies <> 1 then
    problems := problems || format(
      'expected exactly 1 SELECT policy on hebrew_occurrence_morphemes, found %s',
      select_policies
    );
  end if;

  -- A single write-capable policy is enough to re-open the table. Refuse it.
  select count(*)
    into write_policies
    from pg_policies
   where schemaname = 'public'
     and tablename = 'hebrew_occurrence_morphemes'
     and cmd in ('INSERT', 'UPDATE', 'DELETE', 'ALL');

  if write_policies <> 0 then
    problems := problems || format(
      'hebrew_occurrence_morphemes has %s write policy/policies; it must have none',
      write_policies
    );
  end if;

  if exists (select 1 from pg_roles where rolname = 'anon') then
    if not has_table_privilege('anon', 'public.hebrew_occurrence_morphemes', 'SELECT') then
      problems := problems || 'anon lost SELECT on hebrew_occurrence_morphemes';
    end if;
    if has_table_privilege('anon', 'public.hebrew_occurrence_morphemes', 'INSERT') then
      problems := problems || 'anon still holds INSERT on hebrew_occurrence_morphemes';
    end if;
    if has_table_privilege('anon', 'public.hebrew_occurrence_morphemes', 'UPDATE') then
      problems := problems || 'anon still holds UPDATE on hebrew_occurrence_morphemes';
    end if;
    if has_table_privilege('anon', 'public.hebrew_occurrence_morphemes', 'DELETE') then
      problems := problems || 'anon still holds DELETE on hebrew_occurrence_morphemes';
    end if;
    if has_table_privilege('anon', 'public.hebrew_occurrence_morphemes', 'TRUNCATE') then
      problems := problems || 'anon still holds TRUNCATE on hebrew_occurrence_morphemes';
    end if;
  end if;

  if exists (select 1 from pg_roles where rolname = 'authenticated') then
    if not has_table_privilege('authenticated', 'public.hebrew_occurrence_morphemes', 'SELECT') then
      problems := problems || 'authenticated lost SELECT on hebrew_occurrence_morphemes';
    end if;
    if has_table_privilege('authenticated', 'public.hebrew_occurrence_morphemes', 'INSERT') then
      problems := problems || 'authenticated still holds INSERT on hebrew_occurrence_morphemes';
    end if;
    if has_table_privilege('authenticated', 'public.hebrew_occurrence_morphemes', 'UPDATE') then
      problems := problems || 'authenticated still holds UPDATE on hebrew_occurrence_morphemes';
    end if;
    if has_table_privilege('authenticated', 'public.hebrew_occurrence_morphemes', 'DELETE') then
      problems := problems || 'authenticated still holds DELETE on hebrew_occurrence_morphemes';
    end if;
    if has_table_privilege('authenticated', 'public.hebrew_occurrence_morphemes', 'TRUNCATE') then
      problems := problems || 'authenticated still holds TRUNCATE on hebrew_occurrence_morphemes';
    end if;
  end if;

  if cardinality(problems) > 0 then
    raise exception 'hebrew morpheme RLS verification failed: %', array_to_string(problems, '; ')
      using hint = 'Nothing was committed. Fix the policy/privilege problem and re-run the migration.';
  end if;

  raise notice
    'verified: rls=%, % select policy, % write policies, rows=%',
    rls_enabled,
    select_policies,
    write_policies,
    (select count(*) from public.hebrew_occurrence_morphemes);
end $$;

commit;
