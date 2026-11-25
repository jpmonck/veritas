/**
 * Guard for the retirement of `public.get_recommended_content` (`20261125130000`).
 *
 * The function is already gone from the database, so what CI can still pin is
 * the shape of its retirement, because each assertion corresponds to a way the
 * drop could go wrong:
 *
 *   - a bare `drop function` would error on the second run, so the file must
 *     use `if exists` and must name the exact `(uuid, integer)` signature;
 *   - a drop that also removed `lightning_search`, `enhanced_biblical_texts` or
 *     `user_learning_patterns` would take live surfaces with it;
 *   - the 2026-11-14 guard was correct, so the header must say why the idea is
 *     retired rather than why the guard was wrong.
 *
 * There is no database in CI, so this is an assertion about the SQL text. The
 * live proof (function absent from `pg_proc`, no ACL row, three relations and
 * their 0 / 118 / 118 row counts unchanged) is in the commit that added this
 * file.
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const FILE = join(
  process.cwd(),
  'supabase',
  'migrations',
  '20261125130000_retire_get_recommended_content.sql',
)

const RAW = readFileSync(FILE, 'utf8')

/** Remove line comments so prose cannot satisfy a SQL assertion. */
const SQL = RAW.replace(/--[^\n]*/g, '')

/** Collapse whitespace so multi-line statements compare as one line. */
function squash(value: string): string {
  return value.replace(/\s+/g, ' ').trim()
}

const FLAT = squash(SQL)

describe('the get_recommended_content retirement migration', () => {
  it('is transactional and re-runnable', () => {
    expect(SQL).toMatch(/^\s*begin;/i)
    expect(SQL).toMatch(/commit;\s*$/i)
    expect(FLAT).toMatch(
      /drop function if exists public\.get_recommended_content\(uuid, integer\);/i,
    )
  })

  it('drops exactly the one function, by its exact signature', () => {
    const drops = SQL.match(/drop function[^;]*;/gi) ?? []
    expect(drops).toHaveLength(1)
    expect(FLAT).toMatch(/drop function if exists public\.get_recommended_content\(uuid, integer\)/i)
    // A bare name or a wildcard signature is not the same statement.
    expect(FLAT).not.toMatch(/drop function if exists public\.get_recommended_content\s*;/i)
    expect(FLAT).not.toMatch(/drop function if exists public\.get_recommended_content\([^)]*any/i)
  })

  it('proves the function is gone rather than assuming it', () => {
    expect(FLAT).toMatch(/from pg_proc p/i)
    expect(FLAT).toMatch(/p\.proname = 'get_recommended_content'/i)
    expect(FLAT).toMatch(/raise exception 'get_recommended_content retirement failed: %'/i)
  })

  it('leaves the three relations it reads today alone', () => {
    // No relation-level drop of any kind: the function is the only object this
    // migration may remove.
    expect(FLAT).not.toMatch(/drop\s+(table|view|materialized\s+view|schema)/i)
    expect(FLAT).toMatch(/to_regclass\('public\.lightning_search'\) is null/i)
    expect(FLAT).toMatch(/to_regclass\('public\.enhanced_biblical_texts'\) is null/i)
    expect(FLAT).toMatch(/to_regclass\('public\.user_learning_patterns'\) is null/i)
  })

  it('re-asserts that the profile table is still closed', () => {
    expect(FLAT).toMatch(
      /has_table_privilege\(\s*role_name, 'public\.user_learning_patterns', 'SELECT'\)/i,
    )
    expect(FLAT).toMatch(/from pg_policies/i)
    expect(FLAT).toMatch(/user_learning_patterns gained a policy/i)
  })

  it('records why it is being dropped, and that the 2026-11-14 guard was right', () => {
    // These are comment-only assertions: the header is the deliverable that
    // keeps this decision from being re-litigated.
    expect(RAW).toMatch(/no caller/i)
    expect(RAW).toMatch(/thematic lookup, not a recommender/i)
    expect(RAW).toMatch(/behavioural signal is accumulated/i)
    expect(RAW).toMatch(/2026-11-14/)
    expect(RAW).toMatch(/guard was correct/i)
    expect(RAW).toMatch(
      /docs\/research\/2026-11-25-reader-recommendations-idea\.md/,
    )
  })

  it('does not pretend the drop removes the relations it read', () => {
    // The header must say they survive, so a reader does not assume the drop
    // orphaned lightning_search.
    expect(RAW).toMatch(/not\s+--\s*orphaned/i)
    expect(RAW).toMatch(/get_verse/)
    expect(RAW).toMatch(/semantic_bible_search/)
  })
})
