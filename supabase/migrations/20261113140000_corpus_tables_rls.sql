-- Lock the remaining public corpus and geography tables to read-only for
-- client roles. Batch 2b of the RLS hardening pass.
--
-- WHY THIS MIGRATION EXISTS
--
-- Measured live 2026-11-13: all seven tables below had `relrowsecurity = false`
-- and the Supabase default grant `anon=arwdDxtm/postgres`,
-- `authenticated=arwdDxtm/postgres`, so any anonymous PostgREST/GraphQL caller
-- could insert, update, delete or truncate the stored corpus. The tables are:
--
--   biblical_texts           118 rows
--   enhanced_biblical_texts  118 rows
--   thematic_dictionary       26 rows
--   thematic_relationships    14 rows
--   biblical_places           59 rows
--   biblical_events            0 rows
--   historical_boundaries     13 rows
--
-- WHAT THIS MIGRATION DOES
--
--   1. Enables row level security on all seven tables.
--   2. Adds exactly one permissive SELECT policy per table, `using (true)`,
--      granted to `anon` and `authenticated`. These are public corpus and
--      reference tables, so a blanket read policy is correct here — unlike the
--      per-user tables locked by 20261113100000_user_data_rls.sql, which get no
--      policy at all.
--   3. Adds NO insert/update/delete policy of any kind. With RLS on and no write
--      policy, a client-role write is denied even if a table grant survived.
--      Only `service_role` (which bypasses RLS) writes: every import script
--      builds its client from `SUPABASE_SERVICE_ROLE_KEY`.
--   4. Revokes ALL table privileges from `anon` and `authenticated`, then
--      re-grants SELECT. Revoking only INSERT/UPDATE/DELETE/TRUNCATE is
--      insufficient: the default grant `arwdDxtm` also carries REFERENCES,
--      TRIGGER and (PostgreSQL 17) MAINTAIN, and a verification that ignores
--      them fails to notice. There are no column-level ACLs on these tables, so
--      the table revoke is complete.
--
-- WHY `veritas_audit_ro` IS NOT IN THESE POLICIES
--
-- `20261113120000_occurrence_tables_rls.sql` had to name that role explicitly
-- because the nightly audit reads the three occurrence tables and the role has
-- `rolbypassrls = false`. Checked live before writing this file:
-- `has_table_privilege('veritas_audit_ro', 'public.<table>', 'SELECT')` is
-- **false for all seven tables here**, and
-- `.github/workflows/database-integrity.yml` +
-- `scripts/audit-occurrence-counts.ts` read only `greek_occurrences`,
-- `hebrew_occurrences` and `aramaic_occurrences`. Naming the role in a policy
-- whose table grant it does not hold would be a no-op with no reader to serve,
-- so it is omitted. If the audit later grows to read one of these tables, add
-- the role to the policy and the SELECT grant together.
--
-- READ PATHS REVIEWED (2026-11-13)
--
--   * `public.semantic_bible_search`, `public.contextual_bible_search`,
--     `public.cross_reference_semantic_search` and
--     `public.get_recommended_content` are **SECURITY INVOKER**
--     (`prosecdef = false`, verified live). They read
--     `enhanced_biblical_texts` and `thematic_dictionary` directly, so the
--     SELECT policy below is the only thing keeping browser-side semantic
--     search from silently returning an empty set. Removing it would not error;
--     it would return zero rows. That is the failure mode this file avoids.
--     `get_recommended_content` also reads `user_learning_patterns`, which is
--     service-role-only since 20261113100000; its anon path already falls back
--     to general recommendations, and this migration does not change that.
--   * `biblical_places` is written only by three SECURITY DEFINER functions
--     whose EXECUTE was revoked from `public`, `anon` and `authenticated` by
--     20261113090000. The verification below re-asserts that, because a client
--     that can execute a definer writer is not stopped by RLS at all. The app
--     reader is `app/api/geography/places/route.ts` (service role, anon
--     fallback).
--   * `biblical_events` is read by `app/api/geography/events/route.ts` (service
--     role, anon fallback).
--   * `historical_boundaries` is read by `app/api/geography/boundaries/route.ts`
--     through `get_boundaries_as_geojson`, a SECURITY DEFINER function owned by
--     `postgres` (which has `rolbypassrls = true`), so enabling RLS cannot
--     change its rows; the direct-query fallback also works through the SELECT
--     policy.
--   * `biblical_texts`, `thematic_relationships`, `biblical_events` and
--     `historical_boundaries` have no browser reader outside those routes.
--
-- WHAT THIS MIGRATION DOES NOT DO
--
-- It does not touch `scholar_works`, the caches, the occurrence tables or
-- `spatial_ref_sys`. It adds no index, no column and no trigger, and writes no
-- row.
--
-- Re-runnable: `enable row level security` is idempotent, `drop policy if
-- exists` precedes every `create policy`, the revoke/grant converges, and the
-- verification block raises (rolling the whole transaction back) rather than
-- committing a half-applied or still-writable state.

begin;

alter table public.biblical_texts enable row level security;
alter table public.enhanced_biblical_texts enable row level security;
alter table public.thematic_dictionary enable row level security;
alter table public.thematic_relationships enable row level security;
alter table public.biblical_places enable row level security;
alter table public.biblical_events enable row level security;
alter table public.historical_boundaries enable row level security;

drop policy if exists "Public read access to biblical_texts"
  on public.biblical_texts;
drop policy if exists "Public read access to enhanced_biblical_texts"
  on public.enhanced_biblical_texts;
drop policy if exists "Public read access to thematic_dictionary"
  on public.thematic_dictionary;
drop policy if exists "Public read access to thematic_relationships"
  on public.thematic_relationships;
drop policy if exists "Public read access to biblical_places"
  on public.biblical_places;
drop policy if exists "Public read access to biblical_events"
  on public.biblical_events;
drop policy if exists "Public read access to historical_boundaries"
  on public.historical_boundaries;

-- `anon` and `authenticated` exist in every Supabase database, but a throwaway
-- Postgres built only from this repo's files may not have them. Bind the policy
-- to the roles that exist instead of failing on a missing role. At least one
-- reader role must exist; otherwise there is nothing to protect access for and
-- the migration stops rather than committing an unreadable corpus.
do $$
declare
  tables text[] := array[
    'biblical_texts',
    'enhanced_biblical_texts',
    'thematic_dictionary',
    'thematic_relationships',
    'biblical_places',
    'biblical_events',
    'historical_boundaries'
  ];
  table_name text;
  reader_roles text := '';
  role_name text;
  policy_comment text :=
    'Public corpus/reference data is readable. There is deliberately no insert, update or delete policy: only service_role (which bypasses RLS) writes it, via the trusted import scripts.';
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
-- not be enough to re-open writes. `revoke all` matters — the default
-- `arwdDxtm` grant also carries REFERENCES, TRIGGER and MAINTAIN. SELECT is
-- re-granted so public corpus reads and the browser-side SECURITY INVOKER RPCs
-- keep working.
do $$
declare
  tables text[] := array[
    'biblical_texts',
    'enhanced_biblical_texts',
    'thematic_dictionary',
    'thematic_relationships',
    'biblical_places',
    'biblical_events',
    'historical_boundaries'
  ];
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

-- VERIFICATION. Nothing below is advisory: a failure raises and the enclosing
-- transaction rolls back, so a corpus table that is still writable by a client
-- role, or unreadable by the browser, is never committed.
do $$
declare
  problems text[] := array[]::text[];
  tables text[] := array[
    'biblical_texts',
    'enhanced_biblical_texts',
    'thematic_dictionary',
    'thematic_relationships',
    'biblical_places',
    'biblical_events',
    'historical_boundaries'
  ];
  write_privileges text[] := array[
    'INSERT', 'UPDATE', 'DELETE', 'TRUNCATE', 'REFERENCES', 'TRIGGER', 'MAINTAIN'
  ];
  place_writers text[] := array[
    'public.insert_biblical_place(text,double precision,double precision,text[],text,text,text[],text,integer,integer,jsonb,text,text,text,jsonb)',
    'public.update_biblical_place(uuid,text,double precision,double precision,text[],text,text,text[],text,integer,integer,jsonb,text,text,text,jsonb)',
    'public.update_biblical_place_coordinates(uuid,double precision,double precision)'
  ];
  table_name text;
  role_name text;
  privilege text;
  writer text;
  writer_proc oid;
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

    -- Exactly one read policy. Not two, not zero: zero would make the corpus
    -- invisible to the reader and to the SECURITY INVOKER search RPCs; two
    -- would leave an unexplained duplicate.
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

    -- A single write-capable policy is enough to re-open the table. Refuse it.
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

    -- The policy must name every reader role that exists. The browser search
    -- RPCs run as the caller, so a policy that omits a client role makes that
    -- caller read zero rows without raising.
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

  -- RLS on `biblical_places` is only the gate if no client role can call the
  -- SECURITY DEFINER writers that run as their owner. 20261113090000 closed
  -- them; assert it here so granting one back fails this migration rather than
  -- silently re-opening the table.
  foreach writer in array place_writers loop
    writer_proc := to_regprocedure(writer);
    if writer_proc is null then
      problems := problems || format('%s does not exist', writer);
      continue;
    end if;

    foreach role_name in array array['anon', 'authenticated'] loop
      if exists (select 1 from pg_roles where rolname = role_name)
         and has_function_privilege(role_name, writer_proc, 'EXECUTE') then
        problems := problems || format('%s still holds EXECUTE on %s', role_name, writer);
      end if;
    end loop;
  end loop;

  -- `service_role` bypasses RLS, so re-assert that the import scripts keep a
  -- usable read/write path.
  if exists (select 1 from pg_roles where rolname = 'service_role') then
    foreach table_name in array tables loop
      if not has_table_privilege('service_role', format('public.%I', table_name), 'SELECT')
         or not has_table_privilege('service_role', format('public.%I', table_name), 'INSERT') then
        problems := problems || format('service_role lost its read/write path on %s', table_name);
      end if;
    end loop;
  end if;

  if cardinality(problems) > 0 then
    raise exception 'corpus table RLS verification failed: %', array_to_string(problems, '; ')
      using hint = 'Nothing was committed. Fix the policy/privilege problem and re-run the migration.';
  end if;

  raise notice
    'verified: 7 corpus/geography tables have RLS on, exactly 1 SELECT policy each naming every existing client reader, no client write privilege, and no client EXECUTE on the place writers';
end $$;

commit;
