/**
 * Guard for the occurrence-table RLS batch and the audit-role policy fix.
 *
 * These tables are the stored corpus the reader depends on, so the risk this
 * batch carries is not "writes still work" but "reads stopped working". The
 * assertions therefore pin the two things that keep reads alive: exactly one
 * permissive SELECT policy, and the role list — including `veritas_audit_ro`,
 * which has `rolbypassrls = false` and silently reads zero rows if omitted.
 *
 * They also pin the shape the batch chose for writes: no write policy anywhere,
 * and a `revoke all privileges` rather than a narrow DML-only revoke (the
 * default Supabase grant `arwdDxtm` also carries REFERENCES and TRIGGER).
 *
 * There is no database in CI, so this is an assertion about the SQL text.
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const RLS_FILE = join(
  process.cwd(),
  'supabase',
  'migrations',
  '20261113120000_occurrence_tables_rls.sql',
)

const AUDIT_ROLE_FILE = join(
  process.cwd(),
  'supabase',
  'migrations',
  '20261113130000_hebrew_morphemes_audit_role_policy.sql',
)

/** Remove line comments so prose cannot satisfy (or trip) a SQL assertion. */
const RLS_SQL = readFileSync(RLS_FILE, 'utf8').replace(/--[^\n]*/g, '')
const AUDIT_ROLE_SQL = readFileSync(AUDIT_ROLE_FILE, 'utf8').replace(/--[^\n]*/g, '')

const TABLES = ['hebrew_occurrences', 'greek_occurrences', 'aramaic_occurrences']

const READER_ROLES = /array\s*\[\s*'anon'\s*,\s*'authenticated'\s*,\s*'veritas_audit_ro'\s*\]/i

function createPolicyStatements(sql: string): string[] {
  return [...sql.matchAll(/create\s+policy[\s\S]*?;/gi)].map((match) => match[0])
}

describe('the occurrence-table RLS migration', () => {
  it('is transactional and re-runnable', () => {
    expect(RLS_SQL).toMatch(/^\s*begin;/i)
    expect(RLS_SQL).toMatch(/commit;\s*$/i)

    // Every policy is dropped before it is created, so a second run converges.
    for (const table of TABLES) {
      expect(RLS_SQL, table).toMatch(
        new RegExp(
          `drop\\s+policy\\s+if\\s+exists\\s+"Public read access to ${table}"\\s+on\\s+public\\.${table}\\s*;`,
          'i',
        ),
      )
    }
  })

  it('enables RLS on all three occurrence tables and no other table', () => {
    for (const table of TABLES) {
      expect(RLS_SQL, table).toMatch(
        new RegExp(`alter\\s+table\\s+public\\.${table}\\s+enable\\s+row\\s+level\\s+security\\s*;`, 'i'),
      )
    }

    const enables = [
      ...RLS_SQL.matchAll(/alter\s+table\s+public\.([a-z_]+)\s+enable\s+row\s+level\s+security\s*;/gi),
    ]
    expect(enables.map((match) => match[1]).sort()).toEqual([...TABLES].sort())
  })

  it('creates exactly one policy, and it is a permissive SELECT for all three roles', () => {
    const creates = createPolicyStatements(RLS_SQL)
    expect(creates).toHaveLength(1)

    const [policy] = creates
    expect(policy).toMatch(/create\s+policy\s+%I\s+on\s+public\.%I\s+for\s+select\s+to\s+%s/i)
    expect(policy).toMatch(/using\s*\(\s*true\s*\)/i)
    // The policy name is derived from the table name, so the one templated
    // statement produces one policy per table rather than a single shared one.
    expect(policy).toMatch(/'Public read access to '\s*\|\|\s*table_name/i)

    // The loop it lives in iterates over exactly the three approved tables.
    expect(RLS_SQL).toMatch(READER_ROLES)
    const tableArray = RLS_SQL.match(/tables\s+text\[\]\s*:=\s*array\[([\s\S]*?)\]/i)
    expect(tableArray).toBeTruthy()
    const listed = [...tableArray![1].matchAll(/'([a-z_]+)'/gi)].map((match) => match[1])
    expect(listed.sort()).toEqual([...TABLES].sort())
  })

  it('creates no insert, update, delete or all policy for any table', () => {
    for (const statement of createPolicyStatements(RLS_SQL)) {
      expect(statement).not.toMatch(/for\s+(insert|update|delete|all)\b/i)
      expect(statement).not.toMatch(/\bwith\s+check\b/i)
    }
    expect(RLS_SQL).not.toMatch(/create\s+policy[\s\S]{0,300}?for\s+(insert|update|delete|all)\b/i)
  })

  it('revokes all privileges, not only the DML ones, then re-grants SELECT', () => {
    // `revoke all` is load-bearing: the default grant `arwdDxtm` also carries
    // REFERENCES and TRIGGER, so a narrow revoke leaves privileges behind.
    expect(RLS_SQL).toMatch(/'revoke all privileges on table public\.%I from %I'/i)
    expect(RLS_SQL).toMatch(/'grant select on table public\.%I to %I'/i)
    expect(RLS_SQL).not.toMatch(
      /revoke\s+(insert|update|delete|truncate)(\s*,\s*(insert|update|delete|truncate))*\s+on\s+table/i,
    )
  })

  it('verifies RLS, one read policy, the audit role and zero write privileges, then raises', () => {
    expect(RLS_SQL).toMatch(/do \$\$/i)
    expect(RLS_SQL).toMatch(/raise exception/i)
    expect(RLS_SQL).toMatch(/relrowsecurity/i)
    expect(RLS_SQL).toMatch(/if select_policies <>\s*1 then/i)
    expect(RLS_SQL).toMatch(/cmd in \('INSERT', 'UPDATE', 'DELETE', 'ALL'\)/i)
    expect(RLS_SQL).toMatch(/from pg_policies/i)
    expect(RLS_SQL).toMatch(/has_table_privilege/i)
    expect(RLS_SQL).toMatch(/'SELECT'\s*\)/i)
    expect(RLS_SQL).toMatch(/exists\s*\(\s*select 1 from pg_roles where rolname = role_name\)/i)
  })

  it('requires the policy roles array to name the audit role, not just grant it a privilege', () => {
    // has_table_privilege alone passes on the exact bug this batch fixes: the
    // role holds SELECT but the policy omits it, so it reads zero rows.
    expect(RLS_SQL).toMatch(/select p\.roles\s+into policy_roles\s+from pg_policies p/i)
    expect(RLS_SQL).toMatch(/role_name = any \(policy_roles\)/i)
  })

  it('does not touch any table outside the approved three', () => {
    for (const table of [
      'biblical_places',
      'biblical_texts',
      'enhanced_biblical_texts',
      'thematic_dictionary',
      'thematic_relationships',
      'biblical_events',
      'historical_boundaries',
      'scholar_works',
      'scholar_works_embeddings',
      'cached_translations',
      'instant_answers',
      'content_templates',
      'translation_quality_reports',
      'spatial_ref_sys',
    ]) {
      expect(RLS_SQL, table).not.toMatch(
        new RegExp(`alter\\s+table\\s+public\\.${table}\\b`, 'i'),
      )
    }
  })
})

describe('the hebrew morpheme audit-role migration', () => {
  it('is transactional and re-runnable, and only re-creates one policy', () => {
    expect(AUDIT_ROLE_SQL).toMatch(/^\s*begin;/i)
    expect(AUDIT_ROLE_SQL).toMatch(/commit;\s*$/i)
    expect(AUDIT_ROLE_SQL).toMatch(
      /drop\s+policy\s+if\s+exists\s+"Public read access to hebrew_occurrence_morphemes"\s+on\s+public\.hebrew_occurrence_morphemes\s*;/i,
    )
    expect(createPolicyStatements(AUDIT_ROLE_SQL)).toHaveLength(1)
  })

  it('targets hebrew_occurrence_morphemes with the same name and a SELECT for all three roles', () => {
    const [policy] = createPolicyStatements(AUDIT_ROLE_SQL)
    expect(policy).toContain('"Public read access to hebrew_occurrence_morphemes"')
    expect(policy).toMatch(/on\s+public\.hebrew_occurrence_morphemes\s+for\s+select\s+to\s+%s/i)
    expect(policy).toMatch(/using\s*\(\s*true\s*\)/i)
    expect(AUDIT_ROLE_SQL).toMatch(READER_ROLES)
  })

  it('adds no write policy', () => {
    for (const statement of createPolicyStatements(AUDIT_ROLE_SQL)) {
      expect(statement).not.toMatch(/for\s+(insert|update|delete|all)\b/i)
    }
  })

  it('verifies every reader role can SELECT and none can write, then raises', () => {
    expect(AUDIT_ROLE_SQL).toMatch(/raise exception/i)
    expect(AUDIT_ROLE_SQL).toMatch(/if select_policies <>\s*1 then/i)
    expect(AUDIT_ROLE_SQL).toMatch(/cmd in \('INSERT', 'UPDATE', 'DELETE', 'ALL'\)/i)
    expect(AUDIT_ROLE_SQL).toMatch(/has_table_privilege\(\s*role_name,\s*'public\.hebrew_occurrence_morphemes',\s*'SELECT'/i)
    expect(AUDIT_ROLE_SQL).toMatch(/role_name = any \(policy_roles\)/i)
    // The write check is scoped to row writes: 20261112090000 left REFERENCES
    // and TRIGGER in place, and this migration must not pretend otherwise.
    expect(AUDIT_ROLE_SQL).toMatch(
      /write_privileges text\[\] := array\[\s*'INSERT', 'UPDATE', 'DELETE', 'TRUNCATE'\s*\]/i,
    )
  })

  it('does not alter any table schema or another table’s RLS', () => {
    expect(AUDIT_ROLE_SQL).not.toMatch(/alter\s+table/i)
    for (const table of TABLES) {
      expect(AUDIT_ROLE_SQL, table).not.toMatch(
        new RegExp(`on\\s+public\\.${table}\\b`, 'i'),
      )
    }
  })
})
