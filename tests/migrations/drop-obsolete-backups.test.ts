/**
 * Guard for the destructive backup-cleanup migration.
 *
 * A wrong name here deletes the wrong table, so the assertions pin the exact
 * three `drop table if exists` targets and forbid a fourth. They also pin that
 * the annotation snapshot is locked rather than dropped.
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
  '20261113110000_drop_obsolete_backups.sql',
)

const RAW = readFileSync(FILE, 'utf8')
/** Remove line comments so prose cannot satisfy a SQL assertion. */
const SQL = RAW.replace(/--[^\n]*/g, '')

const DROPPED = [
  'gre_wd_backup_20250212',
  'heb_wd_backup_20250212',
  'word_embeddings_backup_20250212',
]
const ANNOTATION = 'hebrew_occurrences_annotation_backup_20261021'

describe('the destructive backup-cleanup migration', () => {
  it('is labelled destructive and documents the row counts it loses', () => {
    expect(RAW.split('\n')[0]).toMatch(/^--\s*DESTRUCTIVE:/i)
    // Counts captured 2026-11-13, immediately before the drop.
    expect(RAW).toMatch(/5,624/)
    expect(RAW).toMatch(/8,724/)
    expect(RAW).toMatch(/1,052/)
  })

  it('is transactional and re-runnable', () => {
    expect(SQL).toMatch(/^\s*begin;/i)
    expect(SQL).toMatch(/commit;\s*$/i)
    expect(SQL).toMatch(/drop\s+table\s+if\s+exists/i)
  })

  it('drops exactly the three named backups, with IF EXISTS and no CASCADE', () => {
    const drops = [...SQL.matchAll(/drop\s+table\s+if\s+exists\s+public\.([a-z0-9_]+)\s*;/gi)]
    expect(drops.map((match) => match[1]).sort()).toEqual([...DROPPED].sort())

    // A bare `drop table` without IF EXISTS would fail the second run.
    const allDrops = [...SQL.matchAll(/drop\s+table\b/gi)]
    expect(allDrops).toHaveLength(DROPPED.length)
    // CASCADE would silently take dependent objects with it.
    expect(SQL).not.toMatch(/drop\s+table[^;]*cascade/i)
  })

  it('never drops the annotation snapshot', () => {
    const droppedNames = [
      ...SQL.matchAll(/drop\s+table\s+(?:if\s+exists\s+)?public\.([a-z0-9_]+)/gi),
    ].map((match) => match[1])
    expect(droppedNames).not.toContain(ANNOTATION)
  })

  it('locks the annotation snapshot instead: RLS on, no policy, no client grant', () => {
    expect(SQL).toMatch(
      new RegExp(
        `alter\\s+table\\s+public\\.${ANNOTATION}\\s+enable\\s+row\\s+level\\s+security\\s*;`,
        'i',
      ),
    )
    expect(SQL).not.toMatch(/create\s+policy/i)
    expect(SQL).toMatch(
      new RegExp(`'revoke all privileges on table public\\.${ANNOTATION} from %I'`, 'i'),
    )
    expect(SQL).toMatch(/array\['anon',\s*'authenticated'\]/i)
  })

  it('verifies the drops and the annotation lock, then raises', () => {
    expect(SQL).toMatch(/do \$\$/i)
    expect(SQL).toMatch(/raise exception/i)
    expect(SQL).toMatch(/to_regclass\(/i)
    expect(SQL).toMatch(/from pg_policies/i)
    expect(SQL).toMatch(/if policy_count <>\s*0 then/i)
    expect(SQL).toMatch(/has_table_privilege/i)
    expect(SQL).toMatch(/SELECT, INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER/i)
  })

  it('drops nothing outside the approved list', () => {
    const statements = [
      ...SQL.matchAll(/drop\s+([a-z\s]+?)\s+(?:if\s+exists\s+)?([a-z0-9_.]+)/gi),
    ]
    const tableDrops = statements.filter((match) => /^table$/i.test(match[1].trim()))
    // Every drop in the file is one of the three approved table drops.
    expect(statements).toHaveLength(tableDrops.length)
    expect(
      tableDrops.map((match) => match[2].replace(/^public\./, '')).sort(),
    ).toEqual([...DROPPED].sort())
  })
})
