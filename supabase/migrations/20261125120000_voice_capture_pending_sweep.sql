-- Sweep abandoned voice-capture reservations.
--
-- WHY THIS MIGRATION EXISTS
--
-- `20261027120000_voice_capture.sql` creates one row per recording and leaves it
-- `audio_status = 'pending'` until the browser uploads the bytes to the signed
-- URL and calls `POST /api/capture/{id}/finalize`. Nothing reconciled the rows
-- whose upload never arrived: `idx_voice_captures_pending` was created for
-- exactly "the ones an operator may want to sweep", but no job called anything.
-- `voice_captures` is empty today, so the defect is latent; it becomes a
-- notebook full of rows the workspace renders as "Upload not verified yet" with
-- a "Check upload" button that answers 409 forever.
--
-- WHAT A PENDING ROW IS
--
--   pending  reserved: the server chose a storage path, no object is verified
--   present  finalize confirmed the object; the audio is stored and playable
--   missing  no stored audio; the user's notation and gloss survive
--
-- The terminal state chosen here is `missing`, not DELETE. A pending row can
-- already carry the user's own phonetic notation and gloss: the PATCH route
-- writes through `planVoiceCapturePatch` regardless of status, and
-- `components/capture/voice-capture-workspace.tsx` mounts the annotation form on
-- every capture, pending included. Deleting the row would destroy text the user
-- typed, on their behalf. `missing` keeps it and makes the UI honest: the
-- Listen button and the "Check upload" button both disappear, and the card says
-- the audio is not stored while the notation and gloss remain.
--
-- WHAT THE SWEEP CANNOT CHECK
--
-- SQL cannot list a Storage bucket, so the sweep cannot distinguish "nothing was
-- ever uploaded" from "the upload landed but finalize never ran". At 24 hours
-- the second case is an abandoned session, and the pending row already told the
-- user the upload was unverified. Any bytes that do exist stay in the private
-- bucket as an orphan for an operator; they are not a reason to keep a row that
-- can never become playable through the app.
--
-- THRESHOLD
--
-- The age is a function parameter, not a constant buried in the statement, and
-- defaults to 24 hours. It is measured on `created_at`, the reservation time.
-- `updated_at` moves whenever the user annotates a pending row (the touch
-- trigger), so ageing on it would let an abandoned reservation live forever
-- exactly when it carries text worth preserving and sweeping.
--
-- RE-RUNNABLE
--
-- `create or replace` for the function; the sweep only moves `pending` rows
-- older than the cutoff and leaves `present` and `missing` rows alone, so a
-- second run changes nothing. `cron.schedule()` creates a new job id on every
-- call, so the block unschedules by name first and converges on one job.
--
-- pg_cron is installed on the live project (1.6.4, verified 2026-11-25) and
-- already runs three nightly bookkeeping jobs: `veritas-prune-api-rate-limits`
-- at 03:17, `audio-cache-cleanup` at 03:29 and
-- `veritas-prune-performance-metrics` at 03:41 (UTC). This follows that
-- convention rather than adding a Vercel route: 03:47 keeps it clear of the
-- other three. On a Postgres without pg_cron the block raises a notice and the
-- file still commits, exactly as `20261118001000_bookkeeping_prune_jobs.sql`
-- does.

begin;

-- ---------------------------------------------------------------------------
-- 0. Dependency: the table this sweep moves.
-- ---------------------------------------------------------------------------
do $$
begin
  if to_regclass('public.voice_captures') is null then
    raise exception using
      message = 'public.voice_captures does not exist',
      detail  = 'Apply supabase/migrations/20261027120000_voice_capture.sql first; the sweep would have nothing to sweep.',
      errcode = '42P01';
  end if;
end
$$;

-- ---------------------------------------------------------------------------
-- 1. The sweep.
--
--    SECURITY DEFINER because the scheduled job is the only writer that should
--    move a row between states on the user's behalf, and because `service_role`
--    (the server role) holds no UPDATE policy on `voice_captures`; it has a
--    grant but RLS would hide the rows. The owner is `postgres`, which owns the
--    table and therefore bypasses RLS. `search_path` is pinned because the
--    function is SECURITY DEFINER.
-- ---------------------------------------------------------------------------
create or replace function public.sweep_abandoned_voice_captures(
  max_age interval default interval '24 hours'
)
returns integer
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_cutoff timestamptz;
  v_swept integer;
begin
  if max_age is null or max_age <= interval '0' then
    raise exception using
      message = 'max_age must be a positive interval',
      detail  = format('got %s', max_age),
      errcode = '22023';
  end if;

  v_cutoff := now() - max_age;

  update public.voice_captures
     set audio_status = 'missing'
   where audio_status = 'pending'
     and created_at < v_cutoff;

  get diagnostics v_swept = row_count;
  return v_swept;
end;
$$;

comment on function public.sweep_abandoned_voice_captures(interval) is
  'Owner: voice capture. Marks pending voice_captures whose reservation is older than max_age (default 24 hours) as missing, keeping the user''s notation and gloss. Scheduled as veritas-sweep-abandoned-voice-captures by this migration; service_role may call it.';

revoke all on function public.sweep_abandoned_voice_captures(interval) from public;
grant execute on function public.sweep_abandoned_voice_captures(interval) to service_role;

-- ---------------------------------------------------------------------------
-- 2. The schedule. 03:47 UTC, after the three existing bookkeeping sweeps.
-- ---------------------------------------------------------------------------
do $$
begin
  if not exists (select 1 from pg_extension where extname = 'pg_cron') then
    raise notice
      'pg_cron is not installed; abandoned voice captures are not swept';
  else
    if exists (
      select 1 from cron.job where jobname = 'veritas-sweep-abandoned-voice-captures'
    ) then
      perform cron.unschedule('veritas-sweep-abandoned-voice-captures');
    end if;

    perform cron.schedule(
      'veritas-sweep-abandoned-voice-captures',
      '47 3 * * *',
      'select public.sweep_abandoned_voice_captures();'
    );

    raise notice
      'scheduled veritas-sweep-abandoned-voice-captures at 47 3 * * * (UTC)';
  end if;
end $$;

-- ---------------------------------------------------------------------------
-- 3. Verification. Any failure raises and the enclosing transaction rolls back,
--    so a half-applied state is never committed.
-- ---------------------------------------------------------------------------
do $$
declare
  problems text[] := array[]::text[];
begin
  if to_regprocedure('public.sweep_abandoned_voice_captures(interval)') is null then
    problems := problems || 'public.sweep_abandoned_voice_captures(interval) is missing';
  end if;

  -- PostgreSQL gives every new function EXECUTE to PUBLIC. `anon` and
  -- `authenticated` inherit that, so the revoke above is the only thing that
  -- keeps a SECURITY DEFINER write function private; assert the result.
  if has_function_privilege('anon', 'public.sweep_abandoned_voice_captures(interval)', 'execute') then
    problems := problems || 'anon can execute the sweep';
  end if;

  if has_function_privilege('authenticated', 'public.sweep_abandoned_voice_captures(interval)', 'execute') then
    problems := problems || 'authenticated can execute the sweep';
  end if;

  if not has_function_privilege('service_role', 'public.sweep_abandoned_voice_captures(interval)', 'execute') then
    problems := problems || 'service_role cannot execute the sweep';
  end if;

  if not exists (select 1 from pg_extension where extname = 'pg_cron') then
    raise notice 'pg_cron is not installed; skipping cron verification';
  else
    if (
      select count(*) from cron.job
      where jobname = 'veritas-sweep-abandoned-voice-captures'
    ) <> 1 then
      problems := problems || format(
        'expected exactly 1 sweep cron job, found %s',
        (
          select count(*) from cron.job
          where jobname = 'veritas-sweep-abandoned-voice-captures'
        )
      );
    end if;

    if not exists (
      select 1
        from cron.job
       where jobname = 'veritas-sweep-abandoned-voice-captures'
         and schedule = '47 3 * * *'
         and command like '%public.sweep_abandoned_voice_captures%'
         and active
    ) then
      problems := problems || 'the sweep cron job is not active on 47 3 * * *';
    end if;
  end if;

  if cardinality(problems) > 0 then
    raise exception 'voice-capture pending sweep verification failed: %',
      array_to_string(problems, '; ')
      using hint = 'Nothing was committed. Fix the reported objects and re-run this file.';
  end if;

  raise notice
    'verified: sweep function is service_role-only and scheduled at 47 3 * * *';
end $$;

notify pgrst, 'reload schema';

commit;
