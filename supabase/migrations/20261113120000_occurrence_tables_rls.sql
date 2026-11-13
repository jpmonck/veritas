-- Lock the three occurrence tables to read-only for client roles.
--
-- WHY THIS MIGRATION EXISTS
--
-- `public.hebrew_occurrences` (305,507 rows), `public.greek_occurrences`
-- (142,096) and `public.aramaic_occurrences` (4,305) are the stored corpus the
-- reader and every research feature are built on. Measured live 2026-11-13:
-- all three had `relrowsecurity = false` and the Supabase default grant
-- `anon=arwdDxtm/postgres`, `authenticated=arwdDxtm/postgres`, so any anonymous
-- PostgREST/GraphQL caller could insert, update, delete or truncate the corpus.
-- `20261112090000_hebrew_morphemes_rls.sql` deliberately left them alone; this
-- is that separate decision, with the read paths reviewed below.
--
-- WHAT THIS MIGRATION DOES
--
--   1. Enables row level security on all three tables.
--   2. Adds exactly one permissive SELECT policy per table, `using (true)`,
--      granted to `anon`, `authenticated` AND `veritas_audit_ro`. These are
--      public corpus tables, so a blanket read policy is correct here — unlike
--      the per-user tables locked by 20261113100000_user_data_rls.sql, which
--      get no policy at all.
--   3. Adds NO insert/update/delete policy of any kind. With RLS on and no
--      write policy, a client-role write is denied even if a table grant
--      survived. Only `service_role` (which bypasses RLS) writes: every import
--      script builds its client from `SUPABASE_SERVICE_ROLE_KEY`.
--   4. Revokes ALL table privileges from `anon`, `authenticated` and
--      `veritas_audit_ro`, then re-grants SELECT. Revoking only
--      INSERT/UPDATE/DELETE/TRUNCATE is insufficient: the default grant
--      `arwdDxtm` also carries REFERENCES and TRIGGER, and a verification that
--      ignores them fails to notice. `veritas_audit_ro` is revoked and re-granted
--      explicitly so its posture is stated here rather than inherited from
--      20261025150000_readonly_audit_role.sql.
--
-- WHY `veritas_audit_ro` IS IN THE POLICY
--
-- That role is the credential behind `.github/workflows/database-integrity.yml`
-- -> `npm run audit:occurrences -- --scope=database`, and it has
-- `rolbypassrls = false`. A policy written `to anon, authenticated` only makes
-- it read ZERO rows, which would fail the nightly gate or, worse, report
-- phantom drift. It must be named explicitly in the policy, not merely hold the
-- table grant. This is the bug that is still live on
-- `hebrew_occurrence_morphemes` and is fixed by
-- 20261113130000_hebrew_morphemes_audit_role_policy.sql.
--
-- READ PATHS REVIEWED
--
--   * `public.aramaic_occurrence_union` and
--     `public.hebrew_occurrence_lexicon_states` are `security_invoker = true`,
--     so once RLS is enabled they evaluate it as the *invoking* role. The
--     SELECT policy keeps anon reads working; the views also join
--     `aramaic_words` / `hebrew_words`, which already have a PUBLIC read
--     policy. The anon canary in this batch proves both views still return
--     rows.
--   * `public.hebrew_unpositioned_occurrences` and
--     `public.hebrew_verse_word_gaps` are also `security_invoker` and read
--     `hebrew_occurrences`; the same policy covers them.
--   * `scripts/audit-occurrence-counts.ts` reads the tables over REST with
--     `SUPABASE_SERVICE_ROLE_KEY` (bypasses RLS) or over Postgres as
--     `veritas_audit_ro` (covered by the explicit policy role).
--
-- WHAT THIS MIGRATION DOES NOT DO
--
-- It does not touch `biblical_places` (Batch 2b, RLS stays off), the other
-- corpus tables, the caches or `spatial_ref_sys`. It adds no index, no column
-- and no trigger, and writes no row.
--
-- Re-runnable: `enable row level security` is idempotent, `drop policy if
-- exists` precedes every `create policy`, the revoke/grant converges, and the
-- verification block raises (rolling the whole transaction back) rather than
-- committing a half-applied state.

begin;

alter table public.hebrew_occurrences enable row level security;
alter table public.greek_occurrences enable row level security;
alter table public.aramaic_occurrences enable row level security;

drop policy if exists "Public read access to hebrew_occurrences"
  on public.hebrew_occurrences;
drop policy if exists "Public read access to greek_occurrences"
  on public.greek_occurrences;
drop policy if exists "Public read access to aramaic_occurrences"
  on public.aramaic_occurrences;

-- `anon`, `authenticated` and `veritas_audit_ro` exist in every Supabase
-- database, but a throwaway Postgres built only from this repo's files may not
-- have them. Bind the policy to the roles that exist instead of failing on a
-- missing role. At least one of the two client reader roles must exist;
-- otherwise there is nothing to protect access for and the migration stops
-- rather than committing an unreadable corpus.
do $$
declare
  tables text[] := array[
    'hebrew_occurrences',
    'greek_occurrences',
    'aramaic_occurrences'
  ];
  table_name text;
  reader_roles text := '';
  role_name text;
begin
  foreach role_name in array array['anon', 'authenticated', 'veritas_audit_ro'] loop
    if exists (select 1 from pg_roles where rolname = role_name) then
      if reader_roles <> '' then
        reader_roles := reader_roles || ', ';
      end if;
      reader_roles := reader_roles || quote_ident(role_name);
    end if;
  end loop;

  if not exists (select 1 from pg_roles where rolname = 'anon')
     and not exists (select 1 from pg_roles where rolname = 'authenticated') then
    raise exception 'neither anon nor authenticated exists; cannot grant public corpus reads'
      using hint = 'This migration targets a Supabase database. Create the read roles or run it there.';
  end if;

  foreach table_name in array tables loop
    execute format($sql$
      create policy %I
        on public.%I for select to %s
        using (true)
    $sql$, 'Public read access to ' || table_name, table_name, reader_roles);
  end loop;
end $$;

comment on policy "Public read access to hebrew_occurrences"
  on public.hebrew_occurrences is
  'The stored Hebrew corpus is publicly readable. There is deliberately no insert, update or delete policy: only service_role (which bypasses RLS) writes it, via the trusted import scripts.';
comment on policy "Public read access to greek_occurrences"
  on public.greek_occurrences is
  'The stored Greek corpus is publicly readable. There is deliberately no insert, update or delete policy: only service_role (which bypasses RLS) writes it, via the trusted import scripts.';
comment on policy "Public read access to aramaic_occurrences"
  on public.aramaic_occurrences is
  'The stored Aramaic corpus is publicly readable. There is deliberately no insert, update or delete policy: only service_role (which bypasses RLS) writes it, via the trusted import scripts.';

-- Defence in depth. RLS with no write policy already denies these, but the
-- table-level grant should not be there either: a mistaken future policy
-- should not be enough to re-open writes. `revoke all` matters — the default
-- `arwdDxtm` grant also carries REFERENCES and TRIGGER. SELECT is re-granted so
-- public corpus reads, the security_invoker views and the audit role keep
-- working.
do $$
declare
  tables text[] := array[
    'hebrew_occurrences',
    'greek_occurrences',
    'aramaic_occurrences'
  ];
  table_name text;
  role_name text;
begin
  foreach table_name in array tables loop
    foreach role_name in array array['anon', 'authenticated', 'veritas_audit_ro'] loop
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
-- role, or unreadable by the audit role, is never committed.
do $$
declare
  problems text[] := array[]::text[];
  tables text[] := array[
    'hebrew_occurrences',
    'greek_occurrences',
    'aramaic_occurrences'
  ];
  write_privileges text[] := array[
    'INSERT', 'UPDATE', 'DELETE', 'TRUNCATE', 'REFERENCES', 'TRIGGER'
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

    -- Exactly one read policy. Not two, not zero: zero would make the corpus
    -- invisible to the reader, two would leave an unexplained duplicate.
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

    -- The policy itself must name every reader role that exists. Holding the
    -- table grant is not enough when `rolbypassrls = false`: a policy that
    -- omits `veritas_audit_ro` makes the nightly audit read zero rows.
    if select_policies = 1 then
      select p.roles
        into policy_roles
        from pg_policies p
       where p.schemaname = 'public'
         and p.tablename = table_name
         and p.cmd = 'SELECT';

      foreach role_name in array array['anon', 'authenticated', 'veritas_audit_ro'] loop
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

    foreach role_name in array array['anon', 'authenticated', 'veritas_audit_ro'] loop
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

  if cardinality(problems) > 0 then
    raise exception 'occurrence table RLS verification failed: %', array_to_string(problems, '; ')
      using hint = 'Nothing was committed. Fix the policy/privilege problem and re-run the migration.';
  end if;

  raise notice
    'verified: 3 occurrence tables have RLS on, exactly 1 SELECT policy each naming every existing reader role, and no client write privilege';
end $$;

commit;
