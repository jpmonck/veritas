/**
 * Whether a CLI audit must read the live database, and whether it can.
 *
 * WHY THIS IS A SEPARATE, PURE MODULE
 *
 * `audit-occurrence-counts.ts` has always degraded to a corpus-only pass when no
 * credentials are exported, and CI depends on that: `npm run audit:occurrences`
 * runs with no database secrets and must stay green. The same degradation is a
 * trap for a *scheduled* run, whose entire purpose is the database half. If the
 * workflow forgot a flag or a secret arrived empty, the script printed
 * "database: skipped" followed by "PASS" and exited 0 — a green run that never
 * read a single stored row. The defect this module closes is not "skipped is
 * wrong"; it is "skipped cannot be distinguished from checked by the exit code".
 *
 * The rule:
 *
 *   - `--offline` (or `--scope=derived`) is an explicit request for the corpus
 *     pass. A skip is the expected outcome, so the run stays green.
 *   - `--scope=database` (or `--require-database`) is an explicit request for
 *     the stored rows. A skip is then a failure, never a pass.
 *   - `--offline` together with either of those is contradictory and is
 *     reported as a configuration problem rather than silently resolved.
 *
 * The module is pure so the matrix is testable without a database or a corpus;
 * `tests/scripts/audit-database-scope.test.ts` pins every branch.
 */

/** The connection variables the Postgres path reads, in preference order. */
export const POSTGRES_URL_VARIABLES = [
  'DATABASE_URL',
  'SUPABASE_DB_URL',
  'POSTGRES_URL_NON_POOLING',
  'POSTGRES_URL',
] as const

export interface DatabaseScopeInput {
  /** `process.argv.slice(2)`. */
  args: readonly string[]
  /** A Postgres connection string exported by the caller, if any. */
  pgUrl: string | undefined
  /** True when a Supabase REST URL and service-role key are both exported. */
  restCredentials: boolean
}

export interface DatabaseScope {
  /** The corpus-only pass was explicitly requested. */
  offline: boolean
  /** The stored rows were explicitly requested and must be read. */
  requireDatabase: boolean
  /** An access path exists and the database pass will be attempted. */
  databaseRequested: boolean
  /** Contradictory or unsatisfiable arguments, already worded for the report. */
  problems: string[]
}

function hasValue(value: string | undefined): boolean {
  return typeof value === 'string' && value.trim().length > 0
}

export function resolveDatabaseScope(input: DatabaseScopeInput): DatabaseScope {
  const offline =
    input.args.includes('--offline') || input.args.includes('--scope=derived')
  const wantsDatabase = input.args.includes('--scope=database')
  const requireDatabase = wantsDatabase || input.args.includes('--require-database')
  const hasAccess = hasValue(input.pgUrl) || input.restCredentials
  const databaseRequested = !offline && hasAccess
  const problems: string[] = []

  if (offline && requireDatabase) {
    problems.push(
      '--offline/--scope=derived cannot be combined with --scope=database/--require-database: ' +
        'one asks for the corpus pass and the other requires the stored rows; the tables were NOT read',
    )
  } else if (requireDatabase && !hasAccess) {
    problems.push(
      'the database pass was required (--scope=database/--require-database) but no access path is ' +
        `exported: set a Postgres connection string (${POSTGRES_URL_VARIABLES.join(', ')}) or a ` +
        'Supabase REST pair (NEXT_PUBLIC_SUPABASE_URL/SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY); ' +
        'the tables were NOT read',
    )
  }

  return { offline, requireDatabase, databaseRequested, problems }
}

/**
 * The one line that states whether the stored tables were actually read.
 *
 * A skipped pass never prints plain `PASS`: a scheduled log grepped for PASS
 * must not match a run that read no stored row. When the database was required
 * a skip is already a failure, so the caller only reaches this with
 * `requireDatabase === false`.
 */
export function resultLabel(
  databaseState: 'skipped' | 'failed' | 'read',
): 'PASS' | 'PASS (offline only)' | 'FAIL' {
  if (databaseState === 'failed') return 'FAIL'
  return databaseState === 'read' ? 'PASS' : 'PASS (offline only)'
}
