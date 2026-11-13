-- Allow browser-side telemetry INSERTs into `public.performance_metrics`, and
-- nothing more. Re-opens exactly one write path that the RLS hardening pass
-- closed by omission.

-- WHY THIS MIGRATION EXISTS
--
-- Measured live 2026-11-14: `public.performance_metrics` had `relrowsecurity =
-- true` and exactly one policy, `"Public read access to performance metrics"`
-- (cmd SELECT, applied to PUBLIC). There was NO INSERT policy. Meanwhile `anon`
-- and `authenticated` still held the Supabase default grant `arwdDxtm`, i.e.
-- SELECT, INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER (and MAINTAIN on
-- PostgreSQL 17).
--
-- So every anonymous `supabase.from('performance_metrics').insert([...])` failed
-- with SQLSTATE 42501, "new row violates row-level security policy". This was
-- never a missing table grant: the grant was there, the permissive policy was
-- not. The writers are `lib/services/performance-monitor.ts` and
-- `lib/services/nuclear-performance-monitor.ts`, both browser-side and both
-- using the anon/authenticated client. Their payloads already use the snake_case
-- `result_count` column and an ISO-8601 `timestamp` string.
--
-- Table shape checked live before writing this file (0 rows at the time):
--
--   id          uuid        NOT NULL  default gen_random_uuid()
--   query       text        NULL
--   duration    double prec NULL
--   result_count integer    NULL
--   success     boolean     NULL
--   error       text        NULL
--   timestamp   timestamptz NULL      default now()
--
-- No `user_id` column and no CHECK constraints. It does have a PRIMARY KEY on
-- `id` (`performance_metrics_pkey`) and indexes on `timestamp` and `query`
-- (verified live: only constraint is the pkey; `idx_performance_metrics_timestamp`,
-- `idx_performance_metrics_query`).

-- WHAT THIS MIGRATION DOES
--
--   1. Adds one permissive INSERT policy, `performance_metrics_telemetry_insert`,
--      scoped `to anon, authenticated`, `with check (true)`.
--   2. Revokes ALL table privileges from `anon` and `authenticated`, then
--      re-grants SELECT and INSERT only. `revoke all` matters: a partial revoke
--      leaves REFERENCES and TRIGGER behind, and a mistaken future policy would
--      then be enough to re-open more than intended. There are no column-level
--      ACLs on this table, so the table revoke is complete.
--   3. Leaves the existing SELECT policy untouched. Public read is pre-existing
--      intended behaviour, and no read path needs to change for telemetry.
--
-- WHY `WITH CHECK (true)`
--
-- The table has no `user_id` (or any other ownership) column, so there is
-- nothing to validate against `auth.uid()`. It is append-only analytics written
-- straight from the browser with no server round-trip, so there is no trusted
-- party to validate the payload either. This policy therefore accepts any row
-- any anonymous caller cares to send — junk rows, absurd durations, arbitrary
-- `query` text — and that is explicitly accepted for this table. It is NOT a
-- pattern to copy onto user-owned tables: if this table ever grows a `user_id`,
-- tighten the check to `user_id is null or user_id = auth.uid()` and keep the
-- NULL allowance for anonymous visitors.
--
-- Because rows are unvalidated, the compensating controls live elsewhere: no
-- UPDATE or DELETE grant (so injected rows cannot be edited or cleaned up by the
-- same caller), and INSERT is the only client write privilege.
--
-- WHY `veritas_audit_ro` IS NOT IN EITHER POLICY
--
-- Checked live before writing this file: the role exists with
-- `rolbypassrls = false`, but `has_table_privilege('veritas_audit_ro',
-- 'public.performance_metrics', 'SELECT')` is **false**, and it holds no grant
-- on this table. Naming it in a policy whose table grant it does not hold would
-- be a no-op with no reader to serve, so it is omitted. If the nightly audit
-- later reads this table, grant it SELECT and add it to the read policy.
--
-- WHAT THIS MIGRATION DOES NOT DO
--
-- It adds no column, index, constraint or trigger, and writes no row. It does
-- not touch `service_role` (which bypasses RLS and keeps its existing grants),
-- and it does not widen SELECT.
--
-- Re-runnable: `drop policy if exists` precedes the `create policy`, the
-- revoke/grant converges, and the verification block raises (rolling the whole
-- transaction back) rather than committing a half-applied or still-writable
-- state.

begin;

drop policy if exists performance_metrics_telemetry_insert
  on public.performance_metrics;

-- `anon` and `authenticated` exist in every Supabase database, but a throwaway
-- Postgres built only from this repo's files may not have them. Bind the policy
-- to the roles that exist instead of failing on a missing role.
do $$
declare
  writer_roles text := '';
  role_name text;
begin
  foreach role_name in array array['anon', 'authenticated'] loop
    if exists (select 1 from pg_roles where rolname = role_name) then
      if writer_roles <> '' then
        writer_roles := writer_roles || ', ';
      end if;
      writer_roles := writer_roles || quote_ident(role_name);
    end if;
  end loop;

  if writer_roles = '' then
    raise exception 'neither anon nor authenticated exists; cannot grant telemetry inserts'
      using hint = 'This migration targets a Supabase database. Create the writer roles or run it there.';
  end if;

  execute format($sql$
    create policy %I
        on public.performance_metrics for insert to %s
        with check (true)
  $sql$, 'performance_metrics_telemetry_insert', writer_roles);
end $$;

comment on policy performance_metrics_telemetry_insert
  on public.performance_metrics is
  'Append-only browser telemetry: anon/authenticated may INSERT, nothing else. WITH CHECK (true) is deliberate — there is no user_id column and no server round-trip validates the payload, so callers can write junk rows. Accepted for this analytics table; do not copy to user-owned tables.';

-- Defence in depth and least privilege. RLS alone would deny UPDATE/DELETE
-- (there is no policy for them), but the default grant also carries TRUNCATE,
-- REFERENCES, TRIGGER and MAINTAIN, which RLS does not gate at all. SELECT is
-- re-granted to preserve the pre-existing public read, INSERT is the one new
-- privilege, and every other write privilege is removed.
do $$
declare
  role_name text;
begin
  foreach role_name in array array['anon', 'authenticated'] loop
    if exists (select 1 from pg_roles where rolname = role_name) then
      execute format(
        'revoke all privileges on table public.performance_metrics from %I',
        role_name
      );
      execute format(
        'grant select, insert on table public.performance_metrics to %I',
        role_name
      );
    end if;
  end loop;
end $$;

-- VERIFICATION. A failure raises and the enclosing transaction rolls back, so a
-- table that is unreadable, still deletable by a client role, or left without
-- the telemetry insert path is never committed.
do $$
declare
  problems text[] := array[]::text[];
  insert_policies integer;
  select_policies integer;
  select_roles oid[];
  forbidden_privileges text[] := array[
    'UPDATE', 'DELETE', 'TRUNCATE', 'REFERENCES', 'TRIGGER', 'MAINTAIN'
  ];
  role_name text;
  privilege text;
begin
  select count(*)
    into insert_policies
    from pg_policies
   where schemaname = 'public'
     and tablename = 'performance_metrics'
     and cmd = 'INSERT';

  if insert_policies <> 1 then
    problems := problems || format(
      'expected exactly 1 INSERT policy on performance_metrics, found %s',
      insert_policies
    );
  end if;

  select count(*)
    into select_policies
    from pg_policies
   where schemaname = 'public'
     and tablename = 'performance_metrics'
     and cmd = 'SELECT';

  if select_policies <> 1 then
    problems := problems || format(
      'expected exactly 1 SELECT policy on performance_metrics, found %s',
      select_policies
    );
  end if;

  -- The pre-existing read policy applies to PUBLIC (oid 0). If that changed, the
  -- migration altered public read, which it must not.
  select p.polroles
    into select_roles
    from pg_policy p
   where p.polrelid = 'public.performance_metrics'::regclass
     and p.polcmd = 'r';

  if select_roles is null or not (0 = any (select_roles)) then
    problems := problems || 'the SELECT policy no longer applies to PUBLIC; public read changed';
  end if;

  foreach role_name in array array['anon', 'authenticated'] loop
    if exists (select 1 from pg_roles where rolname = role_name) then
      if not has_table_privilege(
           role_name,
           'public.performance_metrics',
           'SELECT'
         ) then
        problems := problems || format('%s lost SELECT on performance_metrics', role_name);
      end if;

      if not has_table_privilege(
           role_name,
           'public.performance_metrics',
           'INSERT'
         ) then
        problems := problems || format('%s cannot INSERT on performance_metrics', role_name);
      end if;

      foreach privilege in array forbidden_privileges loop
        if has_table_privilege(
             role_name,
             'public.performance_metrics',
             privilege
           ) then
          problems := problems || format(
            '%s still holds %s on performance_metrics',
            role_name,
            privilege
          );
        end if;
      end loop;
    end if;
  end loop;

  -- `service_role` bypasses RLS and is untouched; re-assert its read/write path
  -- so a future edit to this file cannot quietly strand trusted writers.
  if exists (select 1 from pg_roles where rolname = 'service_role') then
    if not has_table_privilege('service_role', 'public.performance_metrics', 'SELECT')
       or not has_table_privilege('service_role', 'public.performance_metrics', 'INSERT') then
      problems := problems || 'service_role lost its read/write path on performance_metrics';
    end if;
  end if;

  if cardinality(problems) > 0 then
    raise exception 'performance_metrics insert policy verification failed: %',
      array_to_string(problems, '; ')
      using hint = 'Nothing was committed. Fix the policy/privilege problem and re-run the migration.';
  end if;

  raise notice
    'verified: performance_metrics has exactly 1 SELECT and 1 INSERT policy, anon/authenticated can SELECT+INSERT, no other client privilege remains';
end $$;

commit;
