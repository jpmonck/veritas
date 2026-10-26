/**
 * Guard for the read-only role behind the scheduled database-integrity job.
 *
 * The workflow holds a production credential, so the role's grants are the
 * security boundary. No TypeScript type or runtime test can see a grant, and
 * the suite has no PostgreSQL connection by design, so these assertions are
 * about the SQL text: the role must be created idempotently, must start every
 * session read-only, and must be granted SELECT on exactly the tables the
 * audits read. A future edit that reaches for `grant all`, a write privilege,
 * or a second table fails here instead of in CI.
 *
 * The escalation attributes are asserted here, not altered: PostgreSQL gates
 * NOSUPERUSER, NOREPLICATION and NOBYPASSRLS on superuser even when setting
 * them to NO, and Supabase's `postgres` role is not a superuser, so an
 * `alter role ... with nosuperuser` block cannot run in the SQL editor. The
 * migration therefore reads pg_catalog.pg_roles back and raises; these tests
 * pin that assertion rather than grepping for text the database will reject.
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

import { describe, expect, it } from 'vitest'

const FILE = join(
  process.cwd(),
  'supabase',
  'migrations',
  '20261025150000_readonly_audit_role.sql',
)

/** Remove line comments so prose cannot satisfy (or trip) a SQL assertion. */
function sqlOnly(): string {
  return readFileSync(FILE, 'utf8').replace(/--[^\n]*/g, '')
}

describe('the database-integrity role migration', () => {
  it('creates the role idempotently instead of failing on a re-run', () => {
    const sql = sqlOnly()

    expect(sql).toMatch(
      /if not exists \(select 1 from pg_catalog\.pg_roles where rolname = 'veritas_audit_ro'\)/,
    )
    expect(sql).toMatch(/create role veritas_audit_ro;/)
  })

  it('makes every session read-only and asserts the escalation attributes from pg_roles', () => {
    const sql = sqlOnly()

    // Both GUC defaults are per-role settings, not attributes, and are the
    // reason a caller cannot accidentally open a writable session.
    expect(sql).toMatch(/alter role veritas_audit_ro set default_transaction_read_only = on;/)
    expect(sql).toMatch(/alter role veritas_audit_ro set statement_timeout = '300s';/)

    // LOGIN and NOINHERIT are the only attributes a CREATEROLE non-superuser
    // may set on this role. CREATE ROLE already supplies NOSUPERUSER,
    // NOCREATEDB, NOCREATEROLE, NOREPLICATION and NOBYPASSRLS, and re-stating
    // them with ALTER fails on Supabase. The file must not try.
    expect(sql).toMatch(/alter role veritas_audit_ro with\s+login\s+noinherit;/)

    // Fail closed instead: the assertion reads the role's actual state and
    // raises if any escalation attribute is on, or if LOGIN did not take.
    // This is strictly stronger than the ALTER it replaces, which could only
    // prove that a request was accepted.
    expect(sql).toMatch(/from pg_catalog\.pg_roles/)
    expect(sql).toMatch(/raise exception/i)
    for (const column of [
      'rolsuper',
      'rolcreatedb',
      'rolcreaterole',
      'rolreplication',
      'rolbypassrls',
      'rolcanlogin',
    ]) {
      expect(sql).toContain(column)
    }
  })

  it('grants SELECT on the tables the audits read and nothing wider', () => {
    const sql = sqlOnly()
    const grants = [...sql.matchAll(/grant\s+([^;]+);/gi)].map((match) =>
      match[1].replace(/\s+/g, ' ').trim(),
    )

    expect(grants).toEqual(
      expect.arrayContaining([
        'usage on schema public to veritas_audit_ro',
        'select on table public.greek_occurrences to veritas_audit_ro',
        'select on table public.hebrew_occurrences to veritas_audit_ro',
        'select on table public.aramaic_occurrences to veritas_audit_ro',
        'usage on schema supabase_migrations to veritas_audit_ro',
        'select on table supabase_migrations.schema_migrations to veritas_audit_ro',
      ]),
    )

    // Every table-level grant is SELECT. `grant all`, INSERT, UPDATE, DELETE
    // and TRUNCATE would all be a write-capable credential in a scheduled job.
    for (const grant of grants) {
      if (!grant.includes(' on table ')) continue
      expect(grant.startsWith('select on table ')).toBe(true)
    }
    expect(sql).not.toMatch(/grant\s+all\b/i)
    expect(sql).not.toMatch(
      /grant\s+(?:insert|update|delete|truncate|references|trigger)\b/i,
    )
    expect(sql).not.toMatch(/\bpassword\s+'/i)
  })

  it('does not name any business table outside the occurrence tables and ledger', () => {
    const sql = sqlOnly()
    const tables = [...sql.matchAll(/on table\s+([a-z_.]+)/gi)].map((match) => match[1])

    expect(new Set(tables)).toEqual(
      new Set([
        'public.greek_occurrences',
        'public.hebrew_occurrences',
        'public.aramaic_occurrences',
        'supabase_migrations.schema_migrations',
      ]),
    )
  })
})
