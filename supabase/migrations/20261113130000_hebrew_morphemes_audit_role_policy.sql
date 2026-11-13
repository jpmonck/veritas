-- Let the read-only audit role through the hebrew_occurrence_morphemes policy.
--
-- WHY THIS MIGRATION EXISTS
--
-- 20261112090000_hebrew_morphemes_rls.sql enabled RLS on
-- `public.hebrew_occurrence_morphemes` and added one permissive SELECT policy
-- (`using (true)`) for `anon` and `authenticated`. That was correct for the
-- browser path, but incomplete: `veritas_audit_ro` — the credential used by
-- `.github/workflows/database-integrity.yml` — has `rolbypassrls = false`, so a
-- policy that does not name it makes the role read ZERO rows. Measured live
-- 2026-11-13: the policy's `roles` array was `{anon,authenticated}` even though
-- `veritas_audit_ro` held the table-level SELECT grant. The grant is necessary
-- but not sufficient; only the policy decides which rows RLS exposes.
--
-- WHAT THIS MIGRATION DOES
--
-- Drops that policy and recreates it unchanged except for the role list:
-- same policy name, same `for select`, same `using (true)`, now
-- `to anon, authenticated, veritas_audit_ro`. It does not add, remove or alter
-- any other policy, grant, trigger or row. The historical migration is left
-- exactly as it was applied; this file is the correction.
--
-- The verification block asserts that every existing reader role can SELECT
-- and that none holds a row-write privilege. It also asserts the policy names
-- each of them, because `has_table_privilege` alone would pass on the broken
-- state this migration exists to fix.
--
-- Re-runnable: the drop precedes the create, and the verification raises
-- (rolling the whole transaction back) rather than committing a half-applied
-- state.

begin;

drop policy if exists "Public read access to hebrew_occurrence_morphemes"
  on public.hebrew_occurrence_morphemes;

-- `anon`, `authenticated` and `veritas_audit_ro` exist in every Supabase
-- database. A throwaway Postgres built only from this repo's files may not have
-- them, so bind the policy to the roles that exist instead of failing on a
-- missing role. At least one of the two client reader roles must exist;
-- otherwise there is nothing to protect access for and the migration stops
-- rather than committing an unreadable table.
do $$
declare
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

  execute format($sql$
    create policy "Public read access to hebrew_occurrence_morphemes"
      on public.hebrew_occurrence_morphemes for select to %s
      using (true)
  $sql$, reader_roles);
end $$;

comment on policy "Public read access to hebrew_occurrence_morphemes"
  on public.hebrew_occurrence_morphemes is
  'Derived corpus data is publicly readable. There is deliberately no insert, update or delete policy: only service_role (which bypasses RLS) writes this table, via the trusted import/backfill scripts. The policy names veritas_audit_ro because that role has no BYPASSRLS and the nightly audit must be able to read it.';

-- VERIFICATION. Nothing below is advisory: a failure raises and the enclosing
-- transaction rolls back.
--
-- The write check is the four row-write/destructive privileges, not
-- REFERENCES/TRIGGER/MAINTAIN. 20261112090000 revoked only those four, so
-- `anon` and `authenticated` still hold REFERENCES and TRIGGER on this table;
-- that is the original migration's posture, not a property this policy-only
-- correction changes. Neither privilege can write a row, and a client role has
-- no CREATE on the schema to exploit them. This block must not claim to have
-- verified a posture it did not set.
do $$
declare
  problems text[] := array[]::text[];
  write_privileges text[] := array[
    'INSERT', 'UPDATE', 'DELETE', 'TRUNCATE'
  ];
  role_name text;
  privilege text;
  select_policies integer;
  write_policies integer;
  policy_roles name[];
begin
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

  if select_policies = 1 then
    select p.roles
      into policy_roles
      from pg_policies p
     where p.schemaname = 'public'
       and p.tablename = 'hebrew_occurrence_morphemes'
       and p.cmd = 'SELECT';
  end if;

  foreach role_name in array array['anon', 'authenticated', 'veritas_audit_ro'] loop
    if exists (select 1 from pg_roles where rolname = role_name) then
      if not (role_name = any (policy_roles)) then
        problems := problems || format(
          'the SELECT policy on hebrew_occurrence_morphemes does not include %s',
          role_name
        );
      end if;

      if not has_table_privilege(
           role_name,
           'public.hebrew_occurrence_morphemes',
           'SELECT'
         ) then
        problems := problems || format(
          '%s lost SELECT on hebrew_occurrence_morphemes',
          role_name
        );
      end if;

      foreach privilege in array write_privileges loop
        if has_table_privilege(
             role_name,
             'public.hebrew_occurrence_morphemes',
             privilege
           ) then
          problems := problems || format(
            '%s still holds %s on hebrew_occurrence_morphemes',
            role_name,
            privilege
          );
        end if;
      end loop;
    end if;
  end loop;

  if cardinality(problems) > 0 then
    raise exception 'hebrew morpheme audit-role verification failed: %', array_to_string(problems, '; ')
      using hint = 'Nothing was committed. Fix the policy role list and re-run the migration.';
  end if;

  raise notice
    'verified: the hebrew_occurrence_morphemes SELECT policy names every existing reader role and no client write privilege survived';
end $$;

commit;
