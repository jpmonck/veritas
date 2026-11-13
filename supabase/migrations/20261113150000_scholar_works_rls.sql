-- Lock the scholar-works tables to read-only for client roles. Batch 2c of the
-- RLS hardening pass.
--
-- WHY THIS MIGRATION EXISTS
--
-- Measured live 2026-11-13: `public.scholar_works` and
-- `public.scholar_works_embeddings` both had `relrowsecurity = false` and the
-- Supabase default grant `anon=arwdDxtm/postgres`,
-- `authenticated=arwdDxtm/postgres`, so any anonymous PostgREST/GraphQL caller
-- could insert, update, delete or truncate them. Both tables hold 0 rows today;
-- this is closed before they fill, not after.
--
-- WHAT THIS MIGRATION DOES
--
--   1. Enables row level security on both tables.
--   2. Adds exactly one permissive SELECT policy per table, `using (true)`,
--      granted to `anon` and `authenticated`. The rows are public scholarly
--      reference data, so a blanket read policy is correct — unlike the
--      per-user tables locked by 20261113100000_user_data_rls.sql, which get no
--      policy at all.
--   3. Adds NO insert/update/delete policy. Only `service_role` (which bypasses
--      RLS) writes: `scripts/embed-scholar-works.ts` builds its client from
--      `SUPABASE_SERVICE_ROLE_KEY`.
--   4. Revokes ALL table privileges from `anon` and `authenticated`, then
--      re-grants SELECT. `revoke all` matters: the default `arwdDxtm` grant also
--      carries REFERENCES, TRIGGER and MAINTAIN. There are no column-level ACLs
--      on either table, so the table revoke is complete.
--
-- WHY `veritas_audit_ro` IS NOT IN THESE POLICIES
--
-- Verified live before writing this file:
-- `has_table_privilege('veritas_audit_ro', 'public.scholar_works', 'SELECT')`
-- and the same for `scholar_works_embeddings` are **false**, and nothing in
-- `.github/workflows/database-integrity.yml` or `scripts/` reads these tables as
-- that role. Naming it in the policy would be a no-op with no reader to serve.
--
-- READ PATHS REVIEWED (2026-11-13)
--
-- Neither table has an application reader: a repo search outside `scripts/`,
-- `tests/` and `supabase/` finds no `from('scholar_works')` or
-- `from('scholar_works_embeddings')`. The only reader is the embed script, which
-- uses the service role. The SELECT policy keeps a future browser reader
-- working without a second migration.
--
-- WHAT THIS MIGRATION DOES NOT DO
--
-- It does not touch the corpus tables (Batch 2b), the caches (Batch 3), the
-- occurrence tables or `spatial_ref_sys`. It adds no index, no column and no
-- trigger, and writes no row.
--
-- Re-runnable: `enable row level security` is idempotent, `drop policy if
-- exists` precedes every `create policy`, the revoke/grant converges, and the
-- verification block raises (rolling the whole transaction back) rather than
-- committing a half-applied or still-writable state.

begin;

alter table public.scholar_works enable row level security;
alter table public.scholar_works_embeddings enable row level security;

drop policy if exists "Public read access to scholar_works"
  on public.scholar_works;
drop policy if exists "Public read access to scholar_works_embeddings"
  on public.scholar_works_embeddings;

-- `anon` and `authenticated` exist in every Supabase database, but a throwaway
-- Postgres built only from this repo's files may not have them. Bind the policy
-- to the roles that exist instead of failing on a missing role.
do $$
declare
  tables text[] := array['scholar_works', 'scholar_works_embeddings'];
  table_name text;
  reader_roles text := '';
  role_name text;
  policy_comment text :=
    'Public scholarly reference data is readable. There is deliberately no insert, update or delete policy: only service_role (which bypasses RLS) writes it, via the trusted embed script.';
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
    raise exception 'neither anon nor authenticated exists; cannot grant public scholar reads'
      using hint = 'This migration targets a Supabase database. Create the read roles or run it there.';
  end if;

  foreach table_name in array tables loop
    execute format($sql$
      create policy %I
          on public.%I for select to %s
          using (true)
    $sql$, 'Public read access to ' || table_name, table_name, reader_roles);

    execute format(
      'comment on policy %I on public.%I is %L',
      'Public read access to ' || table_name,
      table_name,
      policy_comment
    );
  end loop;
end $$;

-- Defence in depth. RLS with no write policy already denies these, but the
-- table-level grant should not be there either: a mistaken future policy should
-- not be enough to re-open writes. SELECT is re-granted so public reads keep
-- working.
do $$
declare
  tables text[] := array['scholar_works', 'scholar_works_embeddings'];
  table_name text;
  role_name text;
begin
  foreach table_name in array tables loop
    foreach role_name in array array['anon', 'authenticated'] loop
      if exists (select 1 from pg_roles where rolname = role_name) then
        execute format(
          'revoke all privileges on table public.%I from %I',
          table_name,
          role_name
        );
        execute format(
          'grant select on table public.%I to %I',
          table_name,
          role_name
        );
      end if;
    end loop;
  end loop;
end $$;

-- VERIFICATION. A failure raises and the enclosing transaction rolls back, so a
-- table that is still writable by a client role is never committed.
do $$
declare
  problems text[] := array[]::text[];
  tables text[] := array['scholar_works', 'scholar_works_embeddings'];
  write_privileges text[] := array[
    'INSERT', 'UPDATE', 'DELETE', 'TRUNCATE', 'REFERENCES', 'TRIGGER', 'MAINTAIN'
  ];
  table_name text;
  role_name text;
  privilege text;
  rls_enabled boolean;
  select_policies integer;
  write_policies integer;
  policy_roles name[];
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

    select count(*)
      into select_policies
      from pg_policies
     where schemaname = 'public'
       and tablename = table_name
       and cmd = 'SELECT';

    if select_policies <> 1 then
      problems := problems || format(
        'expected exactly 1 SELECT policy on %s, found %s',
        table_name,
        select_policies
      );
    end if;

    select count(*)
      into write_policies
      from pg_policies
     where schemaname = 'public'
       and tablename = table_name
       and cmd in ('INSERT', 'UPDATE', 'DELETE', 'ALL');

    if write_policies <> 0 then
      problems := problems || format(
        '%s has %s write policy/policies; it must have none',
        table_name,
        write_policies
      );
    end if;

    if select_policies = 1 then
      select p.roles
        into policy_roles
        from pg_policies p
       where p.schemaname = 'public'
         and p.tablename = table_name
         and p.cmd = 'SELECT';

      foreach role_name in array array['anon', 'authenticated'] loop
        if exists (select 1 from pg_roles where rolname = role_name) then
          if not (role_name = any (policy_roles)) then
            problems := problems || format(
              'the SELECT policy on %s does not include %s',
              table_name,
              role_name
            );
          end if;
        end if;
      end loop;
    end if;

    foreach role_name in array array['anon', 'authenticated'] loop
      if exists (select 1 from pg_roles where rolname = role_name) then
        if not has_table_privilege(
             role_name,
             format('public.%I', table_name),
             'SELECT'
           ) then
          problems := problems || format('%s lost SELECT on %s', role_name, table_name);
        end if;

        foreach privilege in array write_privileges loop
          if has_table_privilege(
               role_name,
               format('public.%I', table_name),
               privilege
             ) then
            problems := problems || format(
              '%s still holds %s on %s',
              role_name,
              privilege,
              table_name
            );
          end if;
        end loop;
      end if;
    end loop;
  end loop;

  if exists (select 1 from pg_roles where rolname = 'service_role') then
    foreach table_name in array tables loop
      if not has_table_privilege('service_role', format('public.%I', table_name), 'SELECT')
         or not has_table_privilege('service_role', format('public.%I', table_name), 'INSERT') then
        problems := problems || format('service_role lost its read/write path on %s', table_name);
      end if;
    end loop;
  end if;

  if cardinality(problems) > 0 then
    raise exception 'scholar-works RLS verification failed: %', array_to_string(problems, '; ')
      using hint = 'Nothing was committed. Fix the policy/privilege problem and re-run the migration.';
  end if;

  raise notice
    'verified: 2 scholar-works tables have RLS on, exactly 1 SELECT policy each naming every existing client reader, and no client write privilege';
end $$;

commit;
