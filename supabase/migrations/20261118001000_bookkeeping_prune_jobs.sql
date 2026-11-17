-- Give the two bookkeeping prunes a schedule that lives in the repo.
--
-- WHY THIS MIGRATION EXISTS
--
-- `public.prune_api_rate_limits()` (20261026130000_api_rate_limits.sql) is only
-- useful if something calls it, and the call site was missing from the repo.
-- The live project has run a `pg_cron` job named `veritas-prune-api-rate-limits`
-- at `17 3 * * *` UTC since at least 2026-11-14 (eight successful runs recorded
-- in `cron.job_run_details`), but no migration in this directory created it: it
-- was scheduled out of band. A rebuild from `supabase/migrations/` alone would
-- therefore leave `api_rate_limits` growing one row per identity per policy per
-- window forever, while the docs said the prune was handled. This file makes the
-- schedule part of the repo and asserts it after it is written.
--
-- The same audit found `public.cleanup_old_audio_cache()` (90-day retention on
-- `audio_cache`, from 20261026100000_audio_cache_hardening.sql) with no job at
-- all: that migration's scheduling block had run, but `cron.job` held no
-- `audio-cache-cleanup` row. `audio_cache` stores base64 MP3s, so an unenforced
-- 90-day retention is real storage growth, not only row count.
--
-- WHAT IT DOES
--
-- Schedules exactly two daily jobs and nothing else. Both commands are one
-- DELETE against a time column that already has an index
-- (`api_rate_limits_expires_at_idx`, `idx_audio_cache_last_accessed`), run as
-- `postgres`, which owns both tables. No table, column, policy or grant changes.
--
--   veritas-prune-api-rate-limits  17 3 * * *   select public.prune_api_rate_limits();
--   audio-cache-cleanup            29 3 * * *   select public.cleanup_old_audio_cache();
--
-- 03:17 is the time the live job already used; keeping it means no change to an
-- established schedule. 03:29 keeps the audio sweep apart from it and from
-- `veritas-prune-performance-metrics` at 03:41, and neither sits at the top of
-- the hour.
--
-- RE-RUNNABLE
--
-- `cron.schedule()` does not update an existing job: calling it twice with the
-- same name creates a second job with a second id. Each block unschedules by
-- name first, so re-applying this file converges on one job per name instead of
-- accumulating duplicates.
--
-- `pg_cron` is installed on the live project (1.6.4, verified 2026-11-17), but
-- this directory is also applied to bare Postgres instances where the extension
-- may be absent; there the block raises a notice and the file still commits.

begin;

do $$
begin
  if not exists (select 1 from pg_extension where extname = 'pg_cron') then
    raise notice
      'pg_cron is not installed; api_rate_limits and audio_cache retention are not scheduled';
  else
    if to_regprocedure('public.prune_api_rate_limits(interval)') is null then
      raise exception 'public.prune_api_rate_limits(interval) is missing; apply 20261026130000_api_rate_limits.sql first';
    end if;

    if to_regprocedure('public.cleanup_old_audio_cache()') is null then
      raise exception 'public.cleanup_old_audio_cache() is missing; apply 20261026100000_audio_cache_hardening.sql first';
    end if;

    if exists (
      select 1 from cron.job where jobname = 'veritas-prune-api-rate-limits'
    ) then
      perform cron.unschedule('veritas-prune-api-rate-limits');
    end if;

    perform cron.schedule(
      'veritas-prune-api-rate-limits',
      '17 3 * * *',
      'select public.prune_api_rate_limits();'
    );

    if exists (
      select 1 from cron.job where jobname = 'audio-cache-cleanup'
    ) then
      perform cron.unschedule('audio-cache-cleanup');
    end if;

    perform cron.schedule(
      'audio-cache-cleanup',
      '29 3 * * *',
      'select public.cleanup_old_audio_cache();'
    );

    raise notice
      'scheduled veritas-prune-api-rate-limits at 17 3 * * * and audio-cache-cleanup at 29 3 * * * (UTC)';
  end if;
end $$;

-- VERIFICATION. Any failure raises and the enclosing transaction rolls back, so
-- a half-scheduled state is never committed.
do $$
declare
  problems text[] := array[]::text[];
  j record;
begin
  if not exists (select 1 from pg_extension where extname = 'pg_cron') then
    raise notice 'pg_cron is not installed; skipping cron verification';
  else
    for j in
      select 'veritas-prune-api-rate-limits' as jobname,
             '17 3 * * *' as schedule,
             'public.prune_api_rate_limits()' as needle
      union all
      select 'audio-cache-cleanup', '29 3 * * *', 'public.cleanup_old_audio_cache()'
    loop
      if (select count(*) from cron.job where jobname = j.jobname) <> 1 then
        problems := problems || format(
          'expected exactly 1 %s cron job, found %s',
          j.jobname,
          (select count(*) from cron.job where jobname = j.jobname)
        );
      end if;

      if not exists (
        select 1
          from cron.job
         where jobname = j.jobname
           and schedule = j.schedule
           and command like '%' || j.needle || '%'
           and active
      ) then
        problems := problems || format(
          '%s is not active on schedule %s running %s',
          j.jobname,
          j.schedule,
          j.needle
        );
      end if;
    end loop;

    if cardinality(problems) > 0 then
      raise exception 'bookkeeping prune scheduling failed: %',
        array_to_string(problems, '; ')
        using hint = 'Nothing was committed. Fix the job definition and re-run.';
    end if;

    raise notice
      'verified: one daily job each for api_rate_limits (17 3) and audio_cache (29 3)';
  end if;
end $$;

commit;
