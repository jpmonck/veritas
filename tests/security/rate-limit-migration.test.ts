import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const FILE = join(
  process.cwd(),
  'supabase',
  'migrations',
  '20261026130000_api_rate_limits.sql',
)

/** Remove line comments so prose cannot satisfy a SQL assertion. */
function sqlOnly(): string {
  return readFileSync(FILE, 'utf8').replace(/--[^\n]*/g, '')
}

const SQL = sqlOnly()

describe('the API rate-limit migration', () => {
  it('is re-runnable', () => {
    expect(SQL).toMatch(/create table if not exists public\.api_rate_limits/i)
    expect(SQL).toMatch(/create index if not exists api_rate_limits_expires_at_idx/i)
    expect(SQL).toMatch(/create or replace function public\.consume_api_rate_limit/i)
    expect(SQL).toMatch(/create or replace function public\.prune_api_rate_limits/i)
  })

  it('keeps the counter table server-only', () => {
    expect(SQL).toMatch(/alter table public\.api_rate_limits enable row level security/i)
    expect(SQL).toMatch(
      /revoke all on table public\.api_rate_limits from public, anon, authenticated/i,
    )
    // No policies: service_role bypasses RLS, and there is no client-facing read.
    expect(SQL).not.toMatch(/create policy/i)
  })

  it('makes the bucket key and window the atomic conflict target', () => {
    expect(SQL).toMatch(/primary key \(bucket_key, window_start\)/i)
    expect(SQL).toMatch(/on conflict \(bucket_key, window_start\)\s+do update set request_count = rl\.request_count \+ 1/i)
  })

  it('runs as a hardened definer function executable only by service_role', () => {
    expect(SQL).toMatch(/security definer/i)
    expect(SQL).toMatch(/set search_path = public, pg_temp/i)
    expect(SQL).toMatch(
      /revoke all on function public\.consume_api_rate_limit\(text, integer, integer\)\s+from public, anon, authenticated/i,
    )
    expect(SQL).toMatch(
      /grant execute on function public\.consume_api_rate_limit\(text, integer, integer\)\s+to service_role/i,
    )
    expect(SQL).not.toMatch(
      /grant execute on function public\.consume_api_rate_limit\(text, integer, integer\)\s+to (anon|authenticated)/i,
    )
  })

  it('validates its inputs before touching the table', () => {
    expect(SQL).toMatch(/p_limit must be positive/i)
    expect(SQL).toMatch(/p_window_seconds must be positive/i)
    expect(SQL).toMatch(/p_bucket_key must not be empty/i)
  })
})
