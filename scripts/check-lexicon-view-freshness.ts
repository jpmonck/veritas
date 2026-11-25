#!/usr/bin/env tsx
/**
 * Is `public.lexicon_word_verses` the same corpus `lexicon_corpus_tokens`
 * currently holds?
 *
 * WHY THIS EXISTS
 *
 * `lexicon_word_verses` is a materialised view (one row per language, Strong's
 * number and verse). Nothing refreshes it automatically. Two live surfaces read
 * different halves of that fact:
 *
 *   - `/lexicon/[strongs]` prints Tokens and Verses from `lexicon_corpus_summary`,
 *     which aggregates the LIVE view `lexicon_corpus_tokens`.
 *   - `/lexicon/analysis` prints its concentration table and cluster
 *     parameters from `lexicon_word_verses` (`lexicon_concentration_outliers`,
 *     `lexicon_cluster_seeds`, `lexicon_corpus_verses`).
 *
 * After a corpus import the snapshot can lag. The same word then answers one
 * count on its entry page and another on the analysis page — a contradiction
 * the reader can see, with no error anywhere. Measured 2026-11-22: the view was
 * CURRENT (375,541 rows / 441,652 tokens both ways, 0 differing rows), so the
 * risk was latent. This script is the guard that keeps it from becoming silent.
 *
 * TWO MODES, AND WHY BOTH EXIST
 *
 *   --scope=database   THE REAL CHECK. Compares every row of the view with a
 *                      live aggregation of the corpus, in one READ ONLY
 *                      statement. Needs a connection string whose role can
 *                      SELECT both relations. The only credential CI has
 *                      (`veritas_audit_ro`) cannot: see the audit doc.
 *
 *   --scope=http       THE UNATTENDED CANARY. Compares the per-number counts
 *                      `/lexicon/analysis` publishes (the concentration table)
 *                      against the same numbers' entry pages. Needs no secret
 *                      and therefore runs daily; coverage is only the rows the
 *                      analysis page publishes (15 Hebrew + 1 Greek on
 *                      2026-11-22), so it can catch drift it happens to touch
 *                      and can never prove the view current. It reports its own
 *                      row count and fails if the table disappears, so a layout
 *                      change makes it blind loudly instead of green silently.
 *
 * COST
 *
 *   model spend: $0.00 — no generation path is read or written.
 *   database writes: none in either mode. The database mode opens
 *   `BEGIN TRANSACTION READ ONLY`; the HTTP mode only issues GETs.
 *
 * USAGE
 *
 *   npm run check:view-freshness                      # auto: database if a URL
 *                                                     # env is set, else http
 *   npm run check:view-freshness -- --scope=http
 *   npm run check:view-freshness -- --scope=http --base-url http://localhost:3000
 *   AUDIT_DATABASE_URL=... npm run check:view-freshness -- --scope=database
 *   npm run check:view-freshness -- --self-test       # offline parser self-test
 *
 * Exit codes: 0 current, 1 stale/divergent or the check could not look,
 * 2 usage or credential problem (including "the role cannot read the view").
 */
import { Client } from 'pg'

import { analysisPath } from '../lib/seo/lexicon-href'
import {
  FULL_DIFF_SQL,
  compareCounts,
  parseAnalysisOutliers,
  parseEntryCounts,
  toDatabaseDiff,
  type CountMismatch,
  type DatabaseDiff,
  type PublishedCount,
} from './lib/lexicon-view-freshness'

const DEFAULT_BASE_URL = 'https://www.veritasapp.au'
const REQUEST_TIMEOUT_MS = 30_000
const LANGUAGES = ['hebrew', 'greek'] as const

type Scope = 'auto' | 'http' | 'database'

interface Options {
  scope: Scope
  baseUrl: string
  json: boolean
  selfTest: boolean
}

function usage(message: string): never {
  console.error(`check:view-freshness: ${message}`)
  console.error(
    [
      'Usage: npm run check:view-freshness -- [--scope=auto|http|database] [--base-url URL] [--json] [--self-test]',
      `Default base URL: ${DEFAULT_BASE_URL}`,
    ].join('\n'),
  )
  process.exit(2)
}

function parseArgs(argv: readonly string[]): Options {
  const options: Options = {
    scope: 'auto',
    baseUrl: DEFAULT_BASE_URL,
    json: false,
    selfTest: false,
  }
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index]
    if (arg === '--scope') {
      const value = argv[index + 1]
      if (!value) usage('--scope needs a value')
      if (value !== 'auto' && value !== 'http' && value !== 'database') {
        usage(`unknown scope “${value}”`)
      }
      options.scope = value
      index += 1
    } else if (arg.startsWith('--scope=')) {
      const value = arg.slice('--scope='.length)
      if (value !== 'auto' && value !== 'http' && value !== 'database') {
        usage(`unknown scope “${value}”`)
      }
      options.scope = value
    } else if (arg === '--base-url') {
      const value = argv[index + 1]
      if (!value) usage('--base-url needs a value')
      options.baseUrl = value.replace(/\/+$/, '')
      index += 1
    } else if (arg.startsWith('--base-url=')) {
      options.baseUrl = arg.slice('--base-url='.length).replace(/\/+$/, '')
    } else if (arg === '--json') {
      options.json = true
    } else if (arg === '--self-test') {
      options.selfTest = true
    } else if (arg === '--help' || arg === '-h') {
      console.log('See the header of scripts/check-lexicon-view-freshness.ts for usage.')
      process.exit(0)
    } else {
      usage(`unknown argument “${arg}”`)
    }
  }
  if (!/^https?:\/\//.test(options.baseUrl)) usage('--base-url must start with http:// or https://')
  return options
}

function databaseUrl(): string | undefined {
  return (
    process.env.AUDIT_DATABASE_URL || process.env.DATABASE_URL || process.env.SUPABASE_DB_URL || undefined
  )
}

async function fetchText(url: string): Promise<string> {
  const response = await fetch(url, {
    headers: { 'user-agent': 'veritas-view-freshness-check' },
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  })
  if (!response.ok) throw new Error(`${url} returned HTTP ${response.status}`)
  return response.text()
}

interface HttpReport {
  scope: 'http'
  baseUrl: string
  checked: number
  byLanguage: Record<string, number>
  mismatches: CountMismatch[]
  blind: string[]
  failures: string[]
}

async function runHttp(options: Options): Promise<HttpReport> {
  const report: HttpReport = {
    scope: 'http',
    baseUrl: options.baseUrl,
    checked: 0,
    byLanguage: {},
    mismatches: [],
    blind: [],
    failures: [],
  }

  const published: PublishedCount[] = []
  for (const language of LANGUAGES) {
    // The path form, not `?language=`: the query spelling is now a permanent
    // redirect, and a canary should fetch the address the site actually links.
    const url = `${options.baseUrl}${analysisPath(language)}`
    try {
      const rows = parseAnalysisOutliers(await fetchText(url))
      report.byLanguage[language] = rows.length
      if (rows.length === 0) {
        report.blind.push(
          `${language}: no concentration-outlier rows parsed from ${url} — the guard cannot see this page`,
        )
        continue
      }
      published.push(...rows)
    } catch (error) {
      report.failures.push(`${language}: ${error instanceof Error ? error.message : String(error)}`)
    }
  }

  const seen = new Set<string>()
  for (const row of published) {
    if (seen.has(row.strongs)) continue
    seen.add(row.strongs)
    const url = `${options.baseUrl}/lexicon/${row.strongs}`
    try {
      const entry = parseEntryCounts(await fetchText(url))
      if (!entry) {
        report.failures.push(`${row.strongs}: ${url} did not print both Tokens and Verses`)
        continue
      }
      report.checked += 1
      report.mismatches.push(...compareCounts(row, entry))
    } catch (error) {
      report.failures.push(`${row.strongs}: ${error instanceof Error ? error.message : String(error)}`)
    }
  }

  return report
}

function httpExitCode(report: HttpReport): number {
  if (report.failures.length > 0 || report.blind.length > 0) return 1
  if (report.mismatches.length > 0) return 1
  return 0
}

function printHttp(report: HttpReport): void {
  const stale = report.mismatches.length > 0
  const broken = report.failures.length > 0 || report.blind.length > 0
  console.log(`lexicon view freshness (http) — ${report.baseUrl}`)
  console.log(
    `analysis rows: ${Object.entries(report.byLanguage)
      .map(([language, rows]) => `${rows} ${language}`)
      .join(', ')}; entry pages compared: ${report.checked}`,
  )
  for (const line of report.blind) console.log(`BLIND — ${line}`)
  for (const line of report.failures) console.log(`UNREADABLE — ${line}`)
  for (const mismatch of report.mismatches) {
    console.log(
      `MISMATCH — ${mismatch.strongs} ${mismatch.field}: analysis (view) ${mismatch.published}, entry (live) ${mismatch.live}`,
    )
  }
  if (stale || broken) {
    console.log(
      'FAIL — the published analysis counts and the live entry counts do not fully agree, or a page could not be read.',
    )
    console.log('Remedy: refresh materialized view public.lexicon_word_verses;')
    console.log(
      'Then remember lib/seo/lexicon-related.ts caches view-derived shared-verse rows for 24h (tag lexicon-relations).',
    )
    return
  }
  console.log(
    `PASS — all ${report.checked} published analysis rows agree with the live corpus on their entry pages.`,
  )
}

async function runDatabase(options: Options): Promise<{ exitCode: number; report?: DatabaseDiff }> {
  const url = databaseUrl()
  if (!url) {
    console.error(
      'check:view-freshness: --scope=database needs AUDIT_DATABASE_URL, DATABASE_URL or SUPABASE_DB_URL.',
    )
    console.error(
      'The HTTP canary needs no credential: npm run check:view-freshness -- --scope=http',
    )
    return { exitCode: 2 }
  }

  const client = new Client({ connectionString: url, connectionTimeoutMillis: 15_000 })
  try {
    await client.connect()
    await client.query('begin transaction read only')
    await client.query("set local statement_timeout = '120s'")
    const result = await client.query(FULL_DIFF_SQL)
    await client.query('rollback')
    const report = toDatabaseDiff((result.rows[0] ?? {}) as Record<string, unknown>)
    if (!options.json) {
      console.log('lexicon view freshness (database)')
      console.log(
        `view: ${report.mvRows.toLocaleString('en-AU')} rows / ${report.mvTokens.toLocaleString('en-AU')} tokens` +
          `  |  live: ${report.liveRows.toLocaleString('en-AU')} rows / ${report.liveTokens.toLocaleString('en-AU')} tokens`,
      )
      console.log(
        `differing rows: ${report.differingRows.toLocaleString('en-AU')} across ${report.differingNumbers} Strong's number(s)`,
      )
      for (const offender of report.offenders) {
        console.log(
          `  ${offender.strongs_number} (${offender.language}): ${offender.differing_rows} differing row(s)`,
        )
      }
      if (report.differingRows === 0 && report.differingNumbers === 0) {
        console.log('PASS — the materialised view is the corpus as it stands now.')
      } else {
        console.log('FAIL — the materialised view is stale.')
        console.log('Remedy: refresh materialized view public.lexicon_word_verses;')
      }
    }
    return { exitCode: report.differingRows === 0 && report.differingNumbers === 0 ? 0 : 1, report }
  } catch (error) {
    const code =
      typeof error === 'object' && error !== null && 'code' in error
        ? String((error as { code?: unknown }).code)
        : ''
    if (code === '42501') {
      console.error(
        'check:view-freshness: this role may not SELECT public.lexicon_word_verses or public.lexicon_corpus_tokens.',
      )
      console.error(
        'The read-only audit role (veritas_audit_ro) has no SELECT on either relation; the full check needs a' +
          ' credential that does. Run the SQL from docs/audits/2026-11-22-derived-view-freshness.md in the' +
          ' Supabase SQL editor, or grant SELECT to the audit role (a privilege change, not part of this task).',
      )
      return { exitCode: 2 }
    }
    const message = error instanceof Error ? error.message : String(error)
    console.error(`check:view-freshness: database read failed — ${message}`)
    if (code === '28P01') {
      console.error(
        'POSTGRES_URL in .env.local is stale (28P01). Do not retry or guess a password; use the Supabase SQL editor.',
      )
    }
    return { exitCode: 2 }
  } finally {
    await client.end().catch(() => undefined)
  }
}

/**
 * Offline proof that a difference is reported and an agreement is not. Uses
 * the same markup the two pages render, so a parser change that silently stops
 * matching is caught here rather than in production.
 */
function selfTest(): number {
  const analysis = `<table><thead><tr><th>Number</th><th>Tokens</th><th>Verses</th><th>Books</th></tr></thead>
    <tbody><tr><td><a href="/lexicon/H4210">H4210</a></td><td>57</td><td>57</td><td>1</td></tr></tbody></table>`
  const entry = `<dl><div><dt>Tokens</dt><dd>57</dd></div><div><dt>Verses</dt><dd>57</dd></div></dl>`

  const rows = parseAnalysisOutliers(analysis)
  const counts = parseEntryCounts(entry)
  if (rows.length !== 1 || rows[0].strongs !== 'H4210' || rows[0].tokens !== 57 || rows[0].verses !== 57) {
    console.error('self-test: FAIL — the analysis page parser did not read the fixture')
    return 1
  }
  if (!counts || counts.tokens !== 57 || counts.verses !== 57) {
    console.error('self-test: FAIL — the entry page parser did not read the fixture')
    return 1
  }
  if (compareCounts(rows[0], counts).length !== 0) {
    console.error('self-test: FAIL — identical counts were reported as a mismatch')
    return 1
  }
  const mismatches = compareCounts(rows[0], { tokens: 58, verses: 57 })
  if (mismatches.length !== 1 || mismatches[0].field !== 'tokens' || mismatches[0].live !== 58) {
    console.error('self-test: FAIL — a +1 token difference was not reported')
    return 1
  }
  if (parseAnalysisOutliers('<p>no table here</p>').length !== 0) {
    console.error('self-test: FAIL — a page with no outlier table was not reported as blind')
    return 1
  }
  console.log('self-test: PASS — agreement passes, a +1 difference fails, a missing table is blind')
  return 0
}

async function main(): Promise<void> {
  const options = parseArgs(process.argv.slice(2))
  if (options.selfTest) {
    process.exit(selfTest())
  }

  const scope: Scope =
    options.scope === 'auto' ? (databaseUrl() ? 'database' : 'http') : options.scope

  if (scope === 'database') {
    const { exitCode, report } = await runDatabase(options)
    if (options.json) {
      console.log(JSON.stringify({ scope: 'database', stale: exitCode === 1, report }, null, 2))
    }
    process.exit(exitCode)
  }

  const report = await runHttp(options)
  if (options.json) {
    console.log(JSON.stringify({ ...report, stale: httpExitCode(report) === 1 }, null, 2))
  } else {
    printHttp(report)
  }
  process.exit(httpExitCode(report))
}

void main()
