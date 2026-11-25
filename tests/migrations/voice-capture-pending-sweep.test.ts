/**
 * Guard for the abandoned voice-capture sweep (`20261125120000`).
 *
 * The defect is latent: `voice_captures` is empty today, so nothing in CI can
 * observe a stuck row. What *can* be pinned is the shape of the fix, because
 * each of these assertions corresponds to a way the sweep could come back:
 *
 *   - it could DELETE the row and take the user's notation/gloss with it;
 *   - it could age on `updated_at`, which an annotation moves;
 *   - it could be callable by anon through the built-in PUBLIC EXECUTE default;
 *   - it could be scheduled twice by a second apply of the same file.
 *
 * There is no database in CI, so this is an assertion about the SQL text. The
 * live proof (old row swept, fresh/present/missing rows untouched) is in the
 * commit that added this file and was run inside a rolled-back transaction.
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const FILE = join(
  process.cwd(),
  'supabase',
  'migrations',
  '20261125120000_voice_capture_pending_sweep.sql',
)

/** Remove line comments so prose cannot satisfy a SQL assertion. */
const SQL = readFileSync(FILE, 'utf8').replace(/--[^\n]*/g, '')

/** Collapse whitespace so multi-line statements compare as one line. */
function squash(value: string): string {
  return value.replace(/\s+/g, ' ').trim()
}

const FLAT = squash(SQL)

describe('the abandoned voice-capture sweep migration', () => {
  it('is transactional and re-runnable', () => {
    expect(SQL).toMatch(/^\s*begin;/i)
    expect(SQL).toMatch(/commit;\s*$/i)
    expect(FLAT).toMatch(
      /create or replace function public\.sweep_abandoned_voice_captures\( max_age interval default interval '24 hours' \)/i,
    )
  })

  it('takes the age as a parameter with a 24-hour default', () => {
    expect(FLAT).toMatch(/max_age interval default interval '24 hours'/i)
    expect(FLAT).toMatch(/v_cutoff := now\(\) - max_age;/i)
    expect(FLAT).toMatch(/max_age is null or max_age <= interval '0'/i)
  })

  it('ages on created_at, not updated_at', () => {
    // The touch trigger moves updated_at when the user annotates a pending row;
    // ageing on it would let exactly the rows worth sweeping live forever.
    expect(FLAT).toMatch(/where audio_status = 'pending' and created_at < v_cutoff/i)
    expect(FLAT).not.toMatch(/updated_at\s*</i)
  })

  it("marks an abandoned reservation missing instead of deleting the user's text", () => {
    expect(FLAT).toMatch(/update public\.voice_captures set audio_status = 'missing'/i)
    expect(FLAT).not.toMatch(/delete\s+from\s+public\.voice_captures/i)
  })

  it('leaves present and missing rows alone', () => {
    // The update's only predicate on state is `= 'pending'`; the `set` clause
    // is of course 'missing'. Inspect the WHERE clause only.
    const update = FLAT.match(/update public\.voice_captures[\s\S]*?;/i)?.[0] ?? ''
    const where = update.match(/where([\s\S]*);/i)?.[1] ?? ''
    expect(where).toMatch(/audio_status = 'pending'/i)
    expect(where).not.toMatch(/audio_status\s*(=|<>|!=)\s*'(present|missing)'/i)
  })

  it('is SECURITY DEFINER with a pinned search_path', () => {
    expect(FLAT).toMatch(
      /language plpgsql security definer set search_path = public, pg_temp/i,
    )
  })

  it('revokes PUBLIC EXECUTE before granting only to service_role', () => {
    // PostgreSQL's hard-wired default is EXECUTE to PUBLIC, and ALTER DEFAULT
    // PRIVILEGES cannot remove it; the revoke is what actually makes the
    // function private.
    expect(FLAT).toMatch(
      /revoke all on function public\.sweep_abandoned_voice_captures\(interval\) from public;/i,
    )
    expect(FLAT).toMatch(
      /grant execute on function public\.sweep_abandoned_voice_captures\(interval\) to service_role;/i,
    )
    // No client role may be granted EXECUTE.
    expect(FLAT).not.toMatch(
      /grant execute on function public\.sweep_abandoned_voice_captures[^;]*\b(anon|authenticated)\b/i,
    )
  })

  it('names the owner in a comment on the function', () => {
    expect(FLAT).toMatch(
      /comment on function public\.sweep_abandoned_voice_captures\(interval\) is '[^']*Owner: voice capture/i,
    )
  })

  it('refuses to apply before the voice_capture migration', () => {
    expect(FLAT).toMatch(/to_regclass\('public\.voice_captures'\) is null/i)
    expect(SQL).toMatch(/20261027120000_voice_capture\.sql/)
  })

  it('schedules one job at 03:47 UTC after unscheduling by name', () => {
    const unschedules = SQL.match(/cron\.unschedule\(\s*'([^']+)'/g) ?? []
    const schedules = SQL.match(/cron\.schedule\(\s*'([^']+)'/g) ?? []
    expect(schedules).toHaveLength(1)
    expect(unschedules).toHaveLength(1)
    expect(FLAT).toMatch(
      /cron\.schedule\( 'veritas-sweep-abandoned-voice-captures', '47 3 \* \* \*', 'select public\.sweep_abandoned_voice_captures\(\);'/i,
    )
  })

  it('does not collide with the three existing bookkeeping sweeps', () => {
    expect(FLAT).not.toMatch(/'(17|29|41) 3 \* \* \*'/i)
  })

  it('stays a no-op on a Postgres without pg_cron', () => {
    expect(FLAT).toMatch(
      /if not exists \(select 1 from pg_extension where extname = 'pg_cron'\) then raise notice/i,
    )
  })

  it('asserts exactly one active job and the grant shape after scheduling', () => {
    expect(FLAT).toMatch(/expected exactly 1 sweep cron job, found %s/i)
    expect(FLAT).toMatch(/and active/i)
    expect(FLAT).toMatch(/has_function_privilege\('anon'/i)
    expect(FLAT).toMatch(/has_function_privilege\('authenticated'/i)
    expect(FLAT).toMatch(/has_function_privilege\('service_role'/i)
  })
})
