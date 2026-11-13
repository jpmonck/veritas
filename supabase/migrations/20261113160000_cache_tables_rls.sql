-- Lock the cache and config tables to read-only for client roles. Batch 3, the
-- last one of the RLS hardening pass.
--
-- WHY THIS MIGRATION EXISTS
--
-- Measured live 2026-11-13: `cached_translations` (29,459 rows),
-- `content_templates` (18), `translation_quality_reports` (4) and
-- `instant_answers` (0) all had `relrowsecurity = false` and the Supabase
-- default grant `anon=arwdDxtm/postgres`, `authenticated=arwdDxtm/postgres`, so
-- any anonymous PostgREST/GraphQL caller could insert, update, delete or
-- truncate them. `cached_translations` is the expensive one: it is served before
-- any model call, so a poisoned or deleted row would be a paid regeneration or
-- a wrong answer.
--
-- WHAT THIS MIGRATION DOES
--
--   1. Enables row level security on all four tables.
--   2. Adds exactly one permissive SELECT policy per table, `using (true)`,
--      granted to `anon` and `authenticated`. These are shared caches and
--      configuration, not user rows, so public read is correct — unlike the
--      per-user tables locked by 20261113100000_user_data_rls.sql, which get no
--      policy at all.
--   3. Adds NO insert/update/delete policy. Only `service_role` (which bypasses
--      RLS) writes.
--   4. Revokes ALL table privileges from `anon` and `authenticated`, then
--      re-grants SELECT. `revoke all` matters: the default `arwdDxtm` grant also
--      carries REFERENCES, TRIGGER and MAINTAIN. There are no column-level ACLs
--      on these tables, so the table revoke is complete.
--
-- WHY `veritas_audit_ro` IS NOT IN THESE POLICIES
--
-- Verified live before writing this file:
-- `has_table_privilege('veritas_audit_ro', 'public.<table>', 'SELECT')` is
-- **false for all four tables**, and the nightly integrity audit reads only the
-- three occurrence tables. Naming the role in a policy whose table grant it does
-- not hold would be a no-op with no reader to serve.
--
-- READ PATHS REVIEWED (2026-11-13)
--
--   * `/admin/cached-translations` (`app/admin/cached-translations/page.tsx`)
--     reads `cached_translations` through `createServerSupabaseClient()`, which
--     uses `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and the page has no auth gate. The
--     SELECT policy is what keeps it working; without it the page renders
--     "Failed to load cached translations" instead of a permission error.
--   * `lib/services/hot-passages-manager.ts` reads `cached_translations` with a
--     `SUPABASE_SERVICE_ROLE_KEY || NEXT_PUBLIC_SUPABASE_ANON_KEY` client, and
--     `lib/services/translation-quality-service.ts` reads both
--     `cached_translations` and `translation_quality_reports` the same way. The
--     public read policy covers the anon fallback.
--   * `instant_answers` and `content_templates` have no application reader or
--     writer at all: a repo search outside migrations finds neither name. They
--     are seeded out of band.
--
-- WRITE PATHS REVIEWED (2026-11-13)
--
-- The three admin/service writers now fail closed rather than falling back to
-- anon:
--   * `app/api/admin/translation-cache/purge/route.ts` builds its client from
--     `SUPABASE_SERVICE_ROLE_KEY || ''` and throws at module load when the key
--     is absent.
--   * `app/api/admin/translation-cache/regenerate/route.ts` keeps the anon
--     fallback for its read client but uses a separate `adminWriteClient` built
--     from `SUPABASE_SERVICE_ROLE_KEY || ''`; when that is null the delete is
--     refused with a 500 instead of running as anon.
--   * `lib/services/translation-quality-service.ts` keeps the anon fallback for
--     reads and inserts reports through a separate `writeSupabase` client that
--     is null without the service key, in which case it throws.
--
-- Known residual, reported rather than changed here (application code is out of
-- scope for this migration): `app/api/translation/ai/route.ts` still builds one
-- module-level client as `SUPABASE_SERVICE_ROLE_KEY || NEXT_PUBLIC_SUPABASE_ANON_KEY`
-- and uses it for `cached_translations` updates and upserts
-- (`persistSourceTextAudit`, `persistVerifiedCache`, `touchCachedTranslation`,
-- `saveCachedTranslation`). With the service key set — as it is in `.env` and
-- `.env.local` — those writes run as `service_role`. If the key were missing,
-- they would now be denied by the database (the failures are already only
-- logged), which is the intended direction, but the code should be split into
-- read and write clients like the three paths above.
-- `lib/services/hot-passages-manager.ts` is the same pattern but only reads.
--
-- WHAT THIS MIGRATION DOES NOT DO
--
-- It does not touch `spatial_ref_sys` — PostGIS-owned (`relowner =
-- supabase_admin`), impossible to lock as `postgres`, and it must NOT get RLS
-- because `ST_Transform` reads it as the invoking role. After this file it is
-- the only `rls_disabled_in_public` finding left.
--
-- Re-runnable: `enable row level security` is idempotent, `drop policy if
-- exists` precedes every `create policy`, the revoke/grant converges, and the
-- verification block raises (rolling the whole transaction back) rather than
-- committing a half-applied or still-writable state.

begin;

alter table public.cached_translations enable row level security;
alter table public.instant_answers enable row level security;
alter table public.content_templates enable row level security;
alter table public.translation_quality_reports enable row level security;

drop policy if exists "Public read access to cached_translations"
  on public.cached_translations;
drop policy if exists "Public read access to instant_answers"
  on public.instant_answers;
drop policy if exists "Public read access to content_templates"
  on public.content_templates;
drop policy if exists "Public read access to translation_quality_reports"
  on public.translation_quality_reports;

-- `anon` and `authenticated` exist in every Supabase database, but a throwaway
-- Postgres built only from this repo's files may not have them. Bind the policy
-- to the roles that exist instead of failing on a missing role.
do $$
declare
  tables text[] := array[
    'cached_translations',
    'instant_answers',
    'content_templates',
    'translation_quality_reports'
  ];
  table_name text;
  reader_roles text := '';
  role_name text;
  policy_comment text :=
    'Shared cache/config data is publicly readable. There is deliberately no insert, update or delete policy: only service_role (which bypasses RLS) writes it, through the admin routes and trusted scripts.';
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
    raise exception 'neither anon nor authenticated exists; cannot grant public cache reads'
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
-- not be enough to re-open writes. SELECT is re-granted so `/admin/cached-translations`,
-- the quality service's read path and the anon fallbacks keep working.
do $$
declare
  tables text[] := array[
    'cached_translations',
    'instant_answers',
    'content_templates',
    'translation_quality_reports'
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

-- VERIFICATION. A failure raises and the enclosing transaction rolls back, so a
-- cache table that is still writable by a client role is never committed.
do $$
declare
  problems text[] := array[]::text[];
  tables text[] := array[
    'cached_translations',
    'instant_answers',
    'content_templates',
    'translation_quality_reports'
  ];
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
    raise exception 'cache table RLS verification failed: %', array_to_string(problems, '; ')
      using hint = 'Nothing was committed. Fix the policy/privilege problem and re-run the migration.';
  end if;

  raise notice
    'verified: 4 cache/config tables have RLS on, exactly 1 SELECT policy each naming every existing client reader, and no client write privilege';
end $$;

commit;
