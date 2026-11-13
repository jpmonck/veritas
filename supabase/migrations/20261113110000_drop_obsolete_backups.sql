-- DESTRUCTIVE: drops three obsolete 2025 backup tables; locks one annotation
-- snapshot that is still in use.
--
-- WHY THIS MIGRATION EXISTS
--
-- These tables are 2025 one-off snapshots that are still exposed through
-- PostgREST with RLS disabled and the full `anon`/`authenticated` grant:
--
--   public.gre_wd_backup_20250212           5,624 rows
--   public.heb_wd_backup_20250212           8,724 rows
--   public.word_embeddings_backup_20250212  1,052 rows
--
-- Counts captured live 2026-11-13, immediately before writing this file, so the
-- loss is recorded here. Nothing depends on them: checked live and in the repo
-- on 2026-11-13 with no result for
--   * dependent views (`pg_depend` via `pg_rewrite`),
--   * foreign keys (`pg_constraint` with `confrelid` on the backup),
--   * triggers, or functions whose body names the table (`pg_proc.prosrc`),
--   * any reference in `app/`, `lib/`, `components/`, `scripts/` or `tests/`.
-- `drop table if exists` is used so a re-run on a fresh environment is safe.
--
-- `public.hebrew_occurrences_annotation_backup_20261021` is NOT dropped: it is a
-- 45-row annotation snapshot still read by `scripts/snapshot-hebrew-annotation.ts`
-- (and `scripts/apply-drift-fix.sql`) with the service-role key, so it gets RLS
-- with zero policies and no client grant instead of deletion.
--
-- WHAT THIS MIGRATION DOES
--
--   1. Drops the three 2025 backup tables.
--   2. Enables RLS on the annotation snapshot, creates no policies, and revokes
--      every table privilege from `anon` and `authenticated` (the Supabase
--      default grant also carries REFERENCES and TRIGGER).
--
-- WHAT THIS MIGRATION DOES NOT DO
--
-- It does not drop anything else, and it does not touch the live occurrence
-- tables.
--
-- Re-runnable: `drop table if exists` is a no-op after the first run, and the
-- RLS/revoke statements are idempotent. The verification block raises (rolling
-- the whole transaction back) rather than committing a half-applied state.

begin;

drop table if exists public.gre_wd_backup_20250212;
drop table if exists public.heb_wd_backup_20250212;
drop table if exists public.word_embeddings_backup_20250212;

alter table public.hebrew_occurrences_annotation_backup_20261021
  enable row level security;

do $$
declare
  role_name text;
begin
  foreach role_name in array array['anon', 'authenticated'] loop
    if exists (select 1 from pg_roles where rolname = role_name) then
      execute format(
        'revoke all privileges on table public.hebrew_occurrences_annotation_backup_20261021 from %I',
        role_name
      );
    end if;
  end loop;
end $$;

-- VERIFICATION. A failure raises and the enclosing transaction rolls back, so a
-- backup that was not dropped, or an annotation snapshot still exposed to a
-- client role, is never committed.
do $$
declare
  problems text[] := array[]::text[];
  dropped text[] := array[
    'gre_wd_backup_20250212',
    'heb_wd_backup_20250212',
    'word_embeddings_backup_20250212'
  ];
  table_name text;
  rls_enabled boolean;
  policy_count integer;
  role_name text;
begin
  foreach table_name in array dropped loop
    if to_regclass(format('public.%I', table_name)) is not null then
      problems := problems || format('%s still exists', table_name);
    end if;
  end loop;

  select c.relrowsecurity
    into rls_enabled
    from pg_class c
    join pg_namespace n on n.oid = c.relnamespace
   where n.nspname = 'public'
     and c.relname = 'hebrew_occurrences_annotation_backup_20261021';

  if rls_enabled is distinct from true then
    problems := problems || 'row level security is not enabled on hebrew_occurrences_annotation_backup_20261021';
  end if;

  select count(*)
    into policy_count
    from pg_policies
   where schemaname = 'public'
     and tablename = 'hebrew_occurrences_annotation_backup_20261021';

  if policy_count <> 0 then
    problems := problems || format(
      'hebrew_occurrences_annotation_backup_20261021 has %s policy/policies; it must have none',
      policy_count
    );
  end if;

  foreach role_name in array array['anon', 'authenticated'] loop
    if exists (select 1 from pg_roles where rolname = role_name) then
      if has_table_privilege(
           role_name,
           'public.hebrew_occurrences_annotation_backup_20261021',
           'SELECT, INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER'
         ) then
        problems := problems || format(
          '%s still holds a privilege on hebrew_occurrences_annotation_backup_20261021',
          role_name
        );
      end if;
    end if;
  end loop;

  if cardinality(problems) > 0 then
    raise exception 'backup cleanup verification failed: %', array_to_string(problems, '; ')
      using hint = 'Nothing was committed. Fix the drops or the annotation lock and re-run the migration.';
  end if;

  raise notice 'verified: 3 obsolete backups dropped; annotation snapshot has RLS on, zero policies, no client grant';
end $$;

commit;
