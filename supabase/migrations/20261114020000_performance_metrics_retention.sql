-- Give `public.performance_metrics` a retention path. Pairs with
-- 20261114000000_performance_metrics_insert_policy.sql, which opened the
-- browser telemetry INSERT and nothing else.

-- WHY THIS MIGRATION EXISTS
--
-- The INSERT policy deliberately accepts any row (`with check (true)`) from
-- `anon` and `authenticated`, and neither role holds DELETE or UPDATE, so
-- nothing can clean the table from the client side. Without a server-side
-- sweep, rows accumulate forever: an unbounded-growth and storage-abuse vector
-- on a table that any anonymous visitor can append to.
--
-- `pg_cron` is already installed (1.6.4, verified live 2026-11-14) and
-- `veritas-prune-api-rate-limits` already prunes the sibling
-- `api_rate_limits` table. This is the same housekeeping for telemetry.
--
-- Table state checked live before writing this file: 0 rows, columns
-- `id, query, duration, result_count, success, error, timestamp`, and the
-- existing `idx_performance_metrics_timestamp` index already supports the
-- delete predicate.
--
-- WHAT THIS MIGRATION DOES
--
--   1. Adds `public.prune_performance_metrics(p_keep interval default
--      '90 days')`, shaped exactly like `prune_api_rate_limits`: SECURITY
--      DEFINER, fixed `search_path`, integer return, a floor guard on
--      `p_keep`, and `get diagnostics` for the deleted count.
--   2. Revokes EXECUTE from PUBLIC, `anon` and `authenticated` and grants it to
--      `service_role` only. `postgres` is the owner and keeps EXECUTE
--      implicitly, which is exactly the ACL `prune_api_rate_limits` has today
--      (`{postgres=X/postgres,service_role=X/postgres}`). `anon` must not be
--      able to trigger a mass delete.
--   3. Schedules the daily sweep under `pg_cron`, guarded so the file still
--      applies on a Postgres without the extension.
--
-- WHY 03:41 UTC
--
-- The existing `veritas-prune-api-rate-limits` job runs at `17 3 * * *`, i.e.
-- 03:17 UTC. Both prunes are one DELETE plus a full scan of one index; putting
-- the second one at 03:41 keeps them apart instead of stacking two sweeps on
-- the same minute, and neither sits at the top of the hour where unrelated
-- scheduled work clusters.
--
-- `"timestamp"` IS QUOTED
--
-- The column really is named `timestamp`, and `timestamp` is also a type name.
-- An unquoted reference is parsed as a type/column ambiguity rather than the
-- telemetry column, so every reference below is written `"timestamp"`.
--
-- WHAT THIS MIGRATION DOES NOT DO
--
-- It adds no column, index, policy or trigger, and deletes no row. Retention
-- does not change read access, INSERT access or the SELECT policy. Dropping
-- the function is enough to stop the sweep; the cron block is the only other
-- artefact and it is re-runnable.
--
-- Re-runnable: the function is `create or replace`, the revoke/grant
-- converges, and the cron block unschedules by name before scheduling, so a
-- second run does not create a duplicate job.

begin;

create or replace function public.prune_performance_metrics(
  p_keep interval default interval '90 days'
)
returns integer
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_deleted integer;
begin
  if p_keep is null or p_keep < interval '1 day' then
    raise exception 'p_keep must be at least one day';
  end if;

  delete from public.performance_metrics
  where "timestamp" < now() - p_keep;

  get diagnostics v_deleted = row_count;
  return v_deleted;
end;
$$;

comment on function public.prune_performance_metrics(interval) is
  'Deletes telemetry older than p_keep (default 90 days) and returns the row count. service_role only; anon/authenticated must not be able to trigger a mass delete.';

-- Matches `prune_api_rate_limits`: PUBLIC/anon/authenticated stripped, EXECUTE
-- granted to service_role. `postgres` owns the function and retains EXECUTE,
-- so this lands the same `{postgres=X/postgres,service_role=X/postgres}` ACL.
revoke all on function public.prune_performance_metrics(interval)
  from public, anon, authenticated;
grant execute on function public.prune_performance_metrics(interval)
  to service_role;

-- Daily sweep. `pg_cron` is present on Supabase, but this repo's migrations are
-- also applied to throwaway/bare Postgres instances where the extension may
-- not be installed; there, skip the block with a notice instead of failing the
-- whole migration.
do $$
begin
  if exists (select 1 from pg_extension where extname = 'pg_cron') then
    -- cron.schedule() does not update an existing job: calling it twice with
    -- the same name creates a second job with a second id. Unschedule first so
    -- re-running this file converges on exactly one job.
    if exists (
      select 1 from cron.job where jobname = 'veritas-prune-performance-metrics'
    ) then
      perform cron.unschedule('veritas-prune-performance-metrics');
    end if;

    perform cron.schedule(
      'veritas-prune-performance-metrics',
      '41 3 * * *',
      'select public.prune_performance_metrics();'
    );

    raise notice
      'scheduled veritas-prune-performance-metrics at 41 3 * * * (UTC)';
  else
    raise notice
      'pg_cron is not installed; skipped scheduling veritas-prune-performance-metrics';
  end if;
end $$;

-- VERIFICATION. A failure raises and the enclosing transaction rolls back, so a
-- half-applied state is never committed.
do $$
declare
  problems text[] := array[]::text[];
  cron_jobs integer;
begin
  if to_regprocedure('public.prune_performance_metrics(interval)') is null then
    problems := problems || 'public.prune_performance_metrics(interval) is missing';
  end if;

  if not has_function_privilege(
       'service_role',
       'public.prune_performance_metrics(interval)',
       'EXECUTE'
     ) then
    problems := problems || 'service_role cannot EXECUTE prune_performance_metrics';
  end if;

  if exists (select 1 from pg_roles where rolname = 'anon') then
    if has_function_privilege(
         'anon',
         'public.prune_performance_metrics(interval)',
         'EXECUTE'
       ) then
      problems := problems || 'anon can EXECUTE prune_performance_metrics';
    end if;
  end if;

  if exists (select 1 from pg_roles where rolname = 'authenticated') then
    if has_function_privilege(
         'authenticated',
         'public.prune_performance_metrics(interval)',
         'EXECUTE'
       ) then
      problems := problems || 'authenticated can EXECUTE prune_performance_metrics';
    end if;
  end if;

  if exists (select 1 from pg_extension where extname = 'pg_cron') then
    select count(*)
      into cron_jobs
      from cron.job
     where jobname = 'veritas-prune-performance-metrics';

    if cron_jobs <> 1 then
      problems := problems || format(
        'expected exactly 1 veritas-prune-performance-metrics cron job, found %s',
        cron_jobs
      );
    end if;
  end if;

  if cardinality(problems) > 0 then
    raise exception 'performance_metrics retention verification failed: %',
      array_to_string(problems, '; ')
      using hint = 'Nothing was committed. Fix the function or cron schedule and re-run.';
  end if;

  raise notice
    'verified: prune_performance_metrics is service_role-only and the daily 03:41 UTC job exists exactly once';
end $$;

commit;
