/**
 * Guard for the last three RLS batches: corpus/geography (2b), scholar works
 * (2c) and caches/config (3).
 *
 * The risk these batches carry is asymmetric. A write that still works is an
 * ordinary security bug, but a *read* that stops working is silent: the browser
 * semantic-search RPCs are SECURITY INVOKER, so a missing or mis-scoped SELECT
 * policy makes them return zero rows without raising. The assertions therefore
 * pin the same things the occurrence batch pinned: exactly one permissive
 * SELECT policy per table, the exact role list, no write policy, and a
 * `revoke all privileges` rather than a narrow DML-only revoke (the default
 * Supabase grant `arwdDxtm` also carries REFERENCES, TRIGGER and, on
 * PostgreSQL 17, MAINTAIN).
 *
 * These batches deliberately omit `veritas_audit_ro` from the policy roles.
 * Checked live 2026-11-13: the role holds no SELECT grant on any of the 13
 * tables, and the nightly integrity job reads only the three occurrence
 * tables. Naming it here would be a no-op with no reader to serve; the test
 * pins that decision so adding it later is a conscious edit.
 *
 * There is no database in CI, so this is an assertion about the SQL text. Every
 * check below fails on wrong SQL, not merely on a missing file.
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

interface Batch {
  name: string
  file: string
  tables: string[]
}

const BATCHES: Batch[] = [
  {
    name: 'batch 2b, corpus and geography',
    file: '20261113140000_corpus_tables_rls.sql',
    tables: [
      'biblical_texts',
      'enhanced_biblical_texts',
      'thematic_dictionary',
      'thematic_relationships',
      'biblical_places',
      'biblical_events',
      'historical_boundaries',
    ],
  },
  {
    name: 'batch 2c, scholar works',
    file: '20261113150000_scholar_works_rls.sql',
    tables: ['scholar_works', 'scholar_works_embeddings'],
  },
  {
    name: 'batch 3, caches and config',
    file: '20261113160000_cache_tables_rls.sql',
    tables: [
      'cached_translations',
      'instant_answers',
      'content_templates',
      'translation_quality_reports',
    ],
  },
]

/** Remove line comments so prose cannot satisfy (or trip) a SQL assertion. */
function readSql(file: string): string {
  return readFileSync(join(process.cwd(), 'supabase', 'migrations', file), 'utf8')
    .replace(/--[^\n]*/g, '')
}

const SQL: Record<string, string> = Object.fromEntries(
  BATCHES.map((batch) => [batch.file, readSql(batch.file)]),
)

function createPolicyStatements(sql: string): string[] {
  return [...sql.matchAll(/create\s+policy[\s\S]*?;/gi)].map((match) => match[0])
}

function enabledTables(sql: string): string[] {
  return [
    ...sql.matchAll(
      /alter\s+table\s+public\.([a-z_]+)\s+enable\s+row\s+level\s+security\s*;/gi,
    ),
  ].map((match) => match[1])
}

/** The `tables text[] := array[...]` literals in a file, in source order. */
function tableArrays(sql: string): string[][] {
  return [...sql.matchAll(/tables\s+text\[\]\s*:=\s*array\[([\s\S]*?)\];/gi)].map((match) =>
    [...match[1].matchAll(/'([a-z_]+)'/gi)].map((item) => item[1]),
  )
}

const ALL_TABLES = BATCHES.flatMap((batch) => batch.tables).sort()

describe('the last RLS batches', () => {
  it('cover 13 distinct tables, each assigned to exactly one batch', () => {
    expect(ALL_TABLES).toHaveLength(13)
    expect(new Set(ALL_TABLES).size).toBe(13)
  })

  it('do not touch spatial_ref_sys', () => {
    // PostGIS-owned (`relowner = supabase_admin`), impossible to lock as
    // `postgres`, and it must NOT get RLS because `ST_Transform` reads it as
    // the invoking role. The string must not appear in any executable SQL.
    for (const batch of BATCHES) {
      expect(SQL[batch.file], batch.file).not.toMatch(/spatial_ref_sys/i)
    }
  })

  for (const batch of BATCHES) {
    const sql = SQL[batch.file]

    describe(`${batch.name} (${batch.file})`, () => {
      it('is transactional and re-runnable', () => {
        expect(sql).toMatch(/^\s*begin;/i)
        expect(sql).toMatch(/commit;\s*$/i)

        // Every policy is dropped before it is created, so a second run
        // converges instead of failing on an existing policy.
        for (const table of batch.tables) {
          expect(sql, table).toMatch(
            new RegExp(
              `drop\\s+policy\\s+if\\s+exists\\s+"Public read access to ${table}"\\s+on\\s+public\\.${table}\\s*;`,
              'i',
            ),
          )
        }
      })

      it('enables RLS on exactly the intended table set', () => {
        expect(enabledTables(sql).sort()).toEqual([...batch.tables].sort())

        // The policy loop, the revoke loop and the verification block must all
        // iterate the same set: a table enabled but omitted from the revoke
        // would keep its default `arwdDxtm` grant.
        const arrays = tableArrays(sql)
        expect(arrays.length).toBeGreaterThanOrEqual(3)
        for (const tables of arrays) {
          expect(tables.sort(), batch.file).toEqual([...batch.tables].sort())
        }
      })

      it('creates exactly one policy, and it is a permissive SELECT for anon and authenticated', () => {
        const creates = createPolicyStatements(sql)
        expect(creates).toHaveLength(1)

        const [policy] = creates
        expect(policy).toMatch(/create\s+policy\s+%I\s+on\s+public\.%I\s+for\s+select\s+to\s+%s/i)
        expect(policy).toMatch(/using\s*\(\s*true\s*\)/i)
        // The policy name is derived from the table name, so the one templated
        // statement produces one policy per table, not a single shared policy.
        expect(policy).toMatch(/'Public read access to '\s*\|\|\s*table_name/i)

        // The roles must be built from exactly anon and authenticated. Casting
        // a wider net (PUBLIC, service_role) would defeat the lock; adding
        // veritas_audit_ro is deliberately not done in these batches.
        expect(sql).toMatch(
          /foreach\s+role_name\s+in\s+array\s+array\s*\[\s*'anon'\s*,\s*'authenticated'\s*\]\s+loop/i,
        )
        expect(sql).not.toMatch(/veritas_audit_ro/i)
        expect(sql).not.toMatch(/for\s+select\s+to\s+(public|service_role)\b/i)
      })

      it('creates no insert, update, delete or all policy for any table', () => {
        for (const statement of createPolicyStatements(sql)) {
          expect(statement).not.toMatch(/for\s+(insert|update|delete|all)\b/i)
          expect(statement).not.toMatch(/\bwith\s+check\b/i)
        }
        expect(sql).not.toMatch(/for\s+(insert|update|delete|all)\b/i)
      })

      it('revokes all privileges, not only the DML ones, then re-grants SELECT', () => {
        // `revoke all` is load-bearing: the default grant `arwdDxtm` also
        // carries REFERENCES, TRIGGER and MAINTAIN, so a narrow revoke leaves
        // privileges behind and the verification block would not notice.
        expect(sql).toMatch(/'revoke all privileges on table public\.%I from %I'/i)
        expect(sql).toMatch(/'grant select on table public\.%I to %I'/i)
        expect(sql).not.toMatch(
          /revoke\s+(insert|update|delete|truncate)(\s*,\s*(insert|update|delete|truncate))*\s+on\s+table/i,
        )
      })

      it('verifies RLS, one read policy, the policy roles and zero write privileges, then raises', () => {
        expect(sql).toMatch(/do \$\$/i)
        expect(sql).toMatch(/raise\s+exception/i)
        expect(sql).toMatch(/relrowsecurity/i)
        expect(sql).toMatch(/if\s+select_policies\s*<>\s*1\s+then/i)
        expect(sql).toMatch(/cmd\s+in\s*\('INSERT', 'UPDATE', 'DELETE', 'ALL'\)/i)
        expect(sql).toMatch(/from\s+pg_policies/i)
        expect(sql).toMatch(/has_table_privilege/i)
        expect(sql).toMatch(/exists\s*\(\s*select 1 from pg_roles where rolname = role_name\s*\)/i)

        // The policy role list must be inspected, not just the table grant: the
        // exact bug on hebrew_occurrence_morphemes was a role that held SELECT
        // but was omitted from the policy, so it read zero rows.
        expect(sql).toMatch(/select\s+p\.roles\s+into\s+policy_roles\s+from\s+pg_policies\s+p/i)
        expect(sql).toMatch(/role_name\s*=\s*any\s*\(policy_roles\)/i)
      })

      it('checks every privilege `revoke all` removes, including PostgreSQL 17 MAINTAIN', () => {
        // A verification list of only INSERT/UPDATE/DELETE/TRUNCATE would pass
        // while REFERENCES, TRIGGER or MAINTAIN survived the revoke.
        const writePrivileges = sql.match(/write_privileges\s+text\[\]\s*:=\s*array\[([\s\S]*?)\];/i)
        expect(writePrivileges, 'write_privileges array').toBeTruthy()
        const privileges = [
          ...writePrivileges![1].matchAll(/'([A-Z]+)'/g),
        ].map((match) => match[1])
        expect(privileges.sort()).toEqual(
          ['DELETE', 'INSERT', 'MAINTAIN', 'REFERENCES', 'TRIGGER', 'TRUNCATE', 'UPDATE'].sort(),
        )
      })

      it('re-asserts the service_role write path so the import scripts keep working', () => {
        expect(sql).toMatch(/has_table_privilege\('service_role'/i)
      })
    })
  }

  it('batch 2b re-asserts that no client role can execute the SECURITY DEFINER place writers', () => {
    // RLS on biblical_places is only the gate if a client cannot call a definer
    // function that runs as its owner. 20261113090000 closed these; granting
    // one back must fail the re-run rather than silently re-open the table.
    const sql = SQL['20261113140000_corpus_tables_rls.sql']
    const placesWriters = sql.match(/place_writers\s+text\[\]\s*:=\s*array\[([\s\S]*?)\];/i)
    expect(placesWriters, 'place_writers array').toBeTruthy()

    const writers = [...placesWriters![1].matchAll(/'(public\.[a-z_]+)\([^']*\)'/gi)].map(
      (match) => match[1],
    )
    expect(writers.sort()).toEqual(
      [
        'public.insert_biblical_place',
        'public.update_biblical_place',
        'public.update_biblical_place_coordinates',
      ].sort(),
    )
    expect(sql).toMatch(/has_function_privilege\(\s*role_name,\s*writer_proc,\s*'EXECUTE'\s*\)/i)
  })
})
