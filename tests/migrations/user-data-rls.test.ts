/**
 * Guard for the user-data RLS migration.
 *
 * The point of this batch is RLS **without** policies: these tables are
 * per-user, so a blanket `using (true)` SELECT policy would publish them. The
 * assertions therefore require the six RLS switches, forbid any `create policy`
 * for them, and require the grants to be revoked.
 *
 * There is no database in CI, so this is an assertion about the SQL text.
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const FILE = join(
  process.cwd(),
  'supabase',
  'migrations',
  '20261113100000_user_data_rls.sql',
)

/** Remove line comments so prose cannot satisfy a SQL assertion. */
const SQL = readFileSync(FILE, 'utf8').replace(/--[^\n]*/g, '')

const TABLES = [
  'commentary_feedback',
  'commentary_runs',
  'user_breakthroughs',
  'user_learning_patterns',
  'live_engagement',
  'community_insights',
]

describe('the user-data RLS migration', () => {
  it('is transactional and re-runnable', () => {
    expect(SQL).toMatch(/^\s*begin;/i)
    expect(SQL).toMatch(/commit;\s*$/i)
  })

  it('enables RLS on all six tables and no other table', () => {
    for (const table of TABLES) {
      expect(SQL, table).toMatch(
        new RegExp(`alter\\s+table\\s+public\\.${table}\\s+enable\\s+row\\s+level\\s+security\\s*;`, 'i'),
      )
    }

    const enables = [...SQL.matchAll(/alter\s+table\s+public\.([a-z_]+)\s+enable\s+row\s+level\s+security\s*;/gi)]
    expect(enables.map((match) => match[1]).sort()).toEqual([...TABLES].sort())
  })

  it('creates no policy at all', () => {
    // A single policy, even a SELECT-only one, would publish per-user rows.
    expect(SQL).not.toMatch(/create\s+policy/i)
    expect(SQL).not.toMatch(/drop\s+policy/i)
  })

  it('revokes every client privilege on all six tables', () => {
    // The revoke is dynamic SQL; pin both the exact privilege list and the
    // exact target table list it is executed for. `all privileges` matters:
    // the Supabase default grant also carries REFERENCES and TRIGGER.
    expect(SQL).toMatch(
      /'revoke all privileges on table public\.%I from %I'/i,
    )

    for (const table of TABLES) {
      expect(SQL).toContain(`'${table}'`)
    }

    const tableArray = SQL.match(/foreach\s+table_name\s+in\s+array\s+array\[([\s\S]*?)\]\s*loop/i)
    expect(tableArray).toBeTruthy()
    const listed = [...tableArray![1].matchAll(/'([a-z_]+)'/gi)].map((match) => match[1])
    expect(listed.sort()).toEqual([...TABLES].sort())

    expect(SQL).toMatch(/array\['anon',\s*'authenticated'\]/i)
  })

  it('verifies RLS, zero policies and no client privilege, then raises', () => {
    expect(SQL).toMatch(/do \$\$/i)
    expect(SQL).toMatch(/raise exception/i)
    expect(SQL).toMatch(/relrowsecurity/i)
    // Zero, not "no write policy": the count check must be against all policies.
    expect(SQL).toMatch(/if policy_count <>\s*0 then/i)
    expect(SQL).toMatch(/from pg_policies/i)
    expect(SQL).toMatch(/has_table_privilege/i)
    expect(SQL).toMatch(/SELECT, INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER/i)
    expect(SQL).toMatch(/exists\s*\(\s*select 1 from pg_roles where rolname = role_name\)/i)
  })

  it('does not touch any table outside the approved six', () => {
    for (const table of [
      'hebrew_occurrences',
      'greek_occurrences',
      'aramaic_occurrences',
      'biblical_places',
      'biblical_texts',
      'enhanced_biblical_texts',
      'cached_translations',
      'spatial_ref_sys',
    ]) {
      expect(SQL, table).not.toMatch(
        new RegExp(`alter\\s+table\\s+public\\.${table}\\b`, 'i'),
      )
    }
  })
})
