/**
 * The scope decision for the occurrence audit's database half.
 *
 * The defect these tests pin: `audit-occurrences` used to print "PASS" and exit
 * 0 whenever no credentials were exported, even when the caller asked for the
 * stored tables. A scheduled workflow that forgot a flag, or received an empty
 * secret, would then be green without reading a single row. `--offline` must
 * keep that behaviour for CI; `--scope=database` / `--require-database` must
 * not. No database or corpus is involved here.
 */
import { describe, expect, it } from 'vitest'

import {
  POSTGRES_URL_VARIABLES,
  resolveDatabaseScope,
  resultLabel,
  type DatabaseScopeInput,
} from '@/scripts/lib/audit-database-scope'

function scope(overrides: Partial<DatabaseScopeInput> = {}) {
  return resolveDatabaseScope({
    args: [],
    pgUrl: undefined,
    restCredentials: false,
    ...overrides,
  })
}

describe('the occurrence audit scope', () => {
  it('degrades to a corpus pass when no credentials are exported and nothing was asked for', () => {
    const resolved = scope()

    expect(resolved).toMatchObject({
      offline: false,
      requireDatabase: false,
      databaseRequested: false,
      problems: [],
    })
    // Explicit and non-green: the log says the tables were not read.
    expect(resultLabel('skipped')).toBe('PASS (offline only)')
  })

  it('keeps --offline green and never dials even when a credential is present', () => {
    const resolved = scope({
      args: ['--offline'],
      pgUrl: 'postgresql://example/db',
      restCredentials: true,
    })

    expect(resolved.offline).toBe(true)
    expect(resolved.requireDatabase).toBe(false)
    expect(resolved.databaseRequested).toBe(false)
    expect(resolved.problems).toEqual([])
  })

  it('treats --scope=derived as the same explicit corpus request', () => {
    const resolved = scope({ args: ['--scope=derived'] })

    expect(resolved.offline).toBe(true)
    expect(resolved.databaseRequested).toBe(false)
    expect(resolved.problems).toEqual([])
  })

  it('fails --scope=database when no access path is exported', () => {
    const resolved = scope({ args: ['--scope=database'] })

    expect(resolved.requireDatabase).toBe(true)
    expect(resolved.databaseRequested).toBe(false)
    expect(resolved.problems).toHaveLength(1)
    expect(resolved.problems[0]).toContain('the tables were NOT read')
    for (const variable of POSTGRES_URL_VARIABLES) {
      expect(resolved.problems[0]).toContain(variable)
    }
  })

  it('fails --require-database when the only credential is an empty string', () => {
    const resolved = scope({ args: ['--require-database'], pgUrl: '   ' })

    expect(resolved.databaseRequested).toBe(false)
    expect(resolved.problems).toHaveLength(1)
  })

  it('accepts a Postgres URL as an access path', () => {
    const resolved = scope({
      args: ['--scope=database'],
      pgUrl: 'postgresql://veritas_audit_ro@db.example/postgres',
    })

    expect(resolved.databaseRequested).toBe(true)
    expect(resolved.problems).toEqual([])
  })

  it('accepts the REST pair as an access path', () => {
    const resolved = scope({ args: ['--require-database'], restCredentials: true })

    expect(resolved.databaseRequested).toBe(true)
    expect(resolved.problems).toEqual([])
  })

  it('refuses --offline together with a required database pass instead of silently preferring one', () => {
    const resolved = scope({
      args: ['--offline', '--scope=database'],
      pgUrl: 'postgresql://veritas_audit_ro@db.example/postgres',
    })

    expect(resolved.offline).toBe(true)
    expect(resolved.databaseRequested).toBe(false)
    expect(resolved.problems).toHaveLength(1)
    expect(resolved.problems[0]).toContain('cannot be combined')
  })
})

describe('the result label never claims a pass it did not measure', () => {
  it('labels an unread table run as offline-only, not PASS', () => {
    expect(resultLabel('skipped')).toBe('PASS (offline only)')
  })

  it('labels a read run as PASS and a failed run as FAIL', () => {
    expect(resultLabel('read')).toBe('PASS')
    expect(resultLabel('failed')).toBe('FAIL')
  })
})
