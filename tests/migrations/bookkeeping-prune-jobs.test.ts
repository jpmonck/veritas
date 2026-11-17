import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const FILE = join(
  process.cwd(),
  'supabase',
  'migrations',
  '20261118001000_bookkeeping_prune_jobs.sql',
)

/** Remove line comments so prose cannot satisfy a SQL assertion. */
function sqlOnly(): string {
  return readFileSync(FILE, 'utf8').replace(/--[^\n]*/g, '')
}

const SQL = sqlOnly()

describe('the bookkeeping prune scheduling migration', () => {
  it('is re-runnable: every job is unscheduled by name before it is scheduled', () => {
    // cron.schedule(name, ...) creates a new job id on every call, so a second
    // apply without an unschedule would leave two jobs on the same schedule.
    const unschedules = SQL.match(/cron\.unschedule\(\s*'([^']+)'/g) ?? []
    const schedules = SQL.match(/cron\.schedule\(\s*'([^']+)'/g) ?? []
    expect(unschedules).toHaveLength(schedules.length)
    for (const schedule of schedules) {
      const name = schedule.match(/'([^']+)'/)?.[1] ?? ''
      expect(unschedules.some((u) => u.includes(`'${name}'`))).toBe(true)
    }
  })

  it('schedules the api_rate_limits prune daily at 03:17 UTC', () => {
    expect(SQL).toMatch(
      /cron\.schedule\(\s*'veritas-prune-api-rate-limits',\s*'17 3 \* \* \*',\s*'select public\.prune_api_rate_limits\(\);'/i,
    )
  })

  it('schedules the audio_cache retention sweep daily at 03:29 UTC', () => {
    expect(SQL).toMatch(
      /cron\.schedule\(\s*'audio-cache-cleanup',\s*'29 3 \* \* \*',\s*'select public\.cleanup_old_audio_cache\(\);'/i,
    )
  })

  it('does not collide with the performance_metrics sweep at 03:41', () => {
    expect(SQL).not.toMatch(/41 3 \* \* \*/)
  })

  it('stays a no-op on a Postgres without pg_cron instead of failing the apply', () => {
    expect(SQL).toMatch(
      /if not exists \(select 1 from pg_extension where extname = 'pg_cron'\) then/i,
    )
  })

  it('refuses to schedule a function that is not present', () => {
    expect(SQL).toMatch(/to_regprocedure\('public\.prune_api_rate_limits\(interval\)'\) is null/i)
    expect(SQL).toMatch(/to_regprocedure\('public\.cleanup_old_audio_cache\(\)'\) is null/i)
  })

  it('asserts exactly one active job per name after scheduling', () => {
    expect(SQL).toMatch(/expected exactly 1 %s cron job, found %s/i)
    expect(SQL).toMatch(/and active/i)
  })
})
