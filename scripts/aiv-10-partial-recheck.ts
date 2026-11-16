/**
 * Re-check the stored `aiv-9` partial reports under the current verifier.
 *
 * Why: 303 of the 391 `aiv-9` partial rows carried an empty `annotations`
 * array. Their grade came from claims the oracle could not settle, and the
 * annotate policy only annotates contradictions, so the badge named nothing.
 * `aiv-10` records those claims (`unresolvedClaims`) and matches a phrase form
 * as a contiguous run. This script re-runs `verifyAivTranslation` on the stored
 * payload through the `cache-recheck` path — pure oracle reads, zero provider
 * calls — and reports what changed.
 *
 * Safety rails (same discipline as `scripts/aiv-recheck-stored-reports.ts`):
 *  1. `fetch` refuses every host that is not the Supabase project, so a model
 *     call fails loudly instead of spending money.
 *  2. `--stage` is the only mode that writes, and it writes only the transient
 *     plan table. The cached row is changed by ONE `update … from` issued
 *     through the Supabase MCP `execute_sql` tool, with `is distinct from` so a
 *     re-run is a no-op.
 *  3. `--checksums` prints row counts and a checksum of every column this
 *     script does not own, so a run can prove it left them alone.
 *
 * Usage:
 *   node node_modules/tsx/dist/cli.mjs scripts/aiv-10-partial-recheck.ts \
 *     [--json /tmp/aiv-10.json]
 *   node node_modules/tsx/dist/cli.mjs scripts/aiv-10-partial-recheck.ts --stage
 *   node node_modules/tsx/dist/cli.mjs scripts/aiv-10-partial-recheck.ts --checksums
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

function loadEnvFile(): void {
  const text = readFileSync(resolve(process.cwd(), '.env.local'), 'utf8')
  for (const line of text.split('\n')) {
    const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/)
    if (!match) continue
    const [, key, rawValue] = match
    if (process.env[key] !== undefined) continue
    process.env[key] = rawValue.replace(/^['"]|['"]$/g, '')
  }
}

loadEnvFile()

const STAGE = process.argv.includes('--stage')
const CHECKSUMS = process.argv.includes('--checksums')
if (!STAGE) process.env.SUPABASE_SERVICE_ROLE_KEY = ''

const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
if (!url || !anonKey) throw new Error('Supabase URL / anon key missing from .env.local')
if (STAGE && !serviceKey) throw new Error('--stage needs SUPABASE_SERVICE_ROLE_KEY in .env.local')
const allowedHost = new URL(url).host

const realFetch = globalThis.fetch
let refused = 0
globalThis.fetch = ((input: any, init?: any) => {
  const target = typeof input === 'string' ? input : input?.url ?? String(input)
  const host = (() => {
    try {
      return new URL(target).host
    } catch {
      return ''
    }
  })()
  if (host !== allowedHost) {
    refused += 1
    throw new Error(`refused a non-Supabase request to ${target}; this script may not generate`)
  }
  return realFetch(input, init)
}) as typeof fetch

const JSON_FLAG = process.argv.indexOf('--json')
const JSON_PATH = JSON_FLAG > -1 ? resolve(process.cwd(), process.argv[JSON_FLAG + 1]) : null

/** A REST call may not hang the run; 30 s is the documented ceiling. */
function timeout(ms = 30_000): AbortSignal {
  return AbortSignal.timeout(ms)
}

/** The 916 cross-verse-contaminated rows another worker owns. Never written. */
function foreignTokenIds(): Set<string> {
  const inventory = JSON.parse(
    readFileSync(resolve(process.cwd(), 'docs/audits/2026-11-15-greek-original-text-inventory.json'), 'utf8'),
  ) as { rows: Array<{ id: string; classification: string }> }
  return new Set(
    inventory.rows.filter((row) => row.classification === 'foreign-tokens').map((row) => row.id),
  )
}

/**
 * A checksum over the columns this run does not own. `word_studies` is included
 * because a defect-1 cleanup owns it elsewhere; this script must never move it.
 */
async function columnChecksums(client: any): Promise<Record<string, string>> {
  const columns = [
    'original_text',
    'transliteration',
    'translation',
    'insights',
    'word_studies',
    'confidence',
    'confidence_breakdown',
  ]
  const out: Record<string, string> = {}
  for (const column of columns) {
    out[column] = await pagedChecksum(client, column)
  }
  return out
}

async function pagedChecksum(client: any, column: string): Promise<string> {
  const { createHash } = await import('node:crypto')
  const hash = createHash('sha256')
  const PAGE = 1000
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await client
      .from('cached_translations')
      .select(`id,${column}`)
      .order('id')
      .range(from, from + PAGE - 1)
      .abortSignal(timeout())
    if (error) throw new Error(`checksum read failed for ${column}: ${error.message}`)
    const rows = data ?? []
    for (const row of rows) {
      hash.update(`${row.id}\u0000${JSON.stringify(row[column] ?? null)}\u0000`)
    }
    if (rows.length < PAGE) break
  }
  return hash.digest('hex')
}

async function counts(client: any): Promise<Record<string, number>> {
  const total = await client.from('cached_translations').select('id', { count: 'exact', head: true }).abortSignal(timeout())
  const english = await client
    .from('cached_translations')
    .select('id', { count: 'exact', head: true })
    .like('ui_language', 'en%')
    .abortSignal(timeout())
  const englishGreek = await client
    .from('cached_translations')
    .select('id', { count: 'exact', head: true })
    .like('ui_language', 'en%')
    .eq('source_language', 'greek')
    .abortSignal(timeout())
  // `auth.users` and `word_study_entries` are not reachable through PostgREST,
  // so those two invariants are probed separately with the Supabase MCP
  // `execute_sql` tool and reported from there.
  for (const result of [total, english, englishGreek]) {
    if (result.error) throw new Error(`count probe failed: ${result.error.message}`)
  }
  return {
    cachedTranslations: total.count ?? -1,
    english: english.count ?? -1,
    englishGreek: englishGreek.count ?? -1,
  }
}

const REFERENCE = /^(.+?)\s+(\d+):(\d+)$/

interface Measurement {
  id: string
  reference: string
  before: {
    grade: string | null
    status: string | null
    annotations: number
    unresolved: number | null
  }
  after: {
    grade: string | null
    status: string | null
    annotations: number
    unresolvedClaims: number
    unresolved: number
    unresolvedByClass: Record<string, number>
  }
  report: unknown
}

async function main(): Promise<void> {
  const { createClient } = await import('@supabase/supabase-js')
  const verification = await import('../lib/verification')
  const { verseLanguage } = await import('../lib/bible/verse-language')
  const { claimClass } = await import('../lib/verification/types')

  const readClient = createClient(url!, anonKey!)

  if (CHECKSUMS) {
    const report = { counts: await counts(readClient), checksums: await columnChecksums(readClient) }
    process.stdout.write(`${JSON.stringify(report, null, 2)}\n`)
    if (refused > 0) throw new Error('a non-Supabase request was attempted')
    return
  }

  const writeClient = STAGE ? createClient(url!, serviceKey!) : null
  const oracle = verification.createSupabaseOracle(readClient)
  if (!oracle) throw new Error('could not build the read-only oracle')

  const excluded = foreignTokenIds()
  const before = { counts: await counts(readClient), checksums: await columnChecksums(readClient) }

  const { data, error } = await readClient
    .from('cached_translations')
    .select('id,reference,source_language,ui_language,translation,insights,word_studies,original_text,metadata')
    .filter('metadata->verification->>verifierVersion', 'eq', 'aiv-9')
    .filter('metadata->verification->>status', 'eq', 'partial')
    .order('id')
    .abortSignal(timeout())
  if (error) throw new Error(`read failed: ${error.message}`)
  const rows = (data ?? []).filter(
    (row: any) => row.metadata?.verification?.status === 'partial' && !excluded.has(row.id),
  )
  process.stderr.write(
    `partial aiv-9 rows: ${data?.length ?? 0}, excluded foreign-token: ${(data ?? []).length - rows.length}\n`,
  )

  const measurements: Measurement[] = []
  let cursor = 0
  async function worker(): Promise<void> {
    for (;;) {
      const index = cursor
      cursor += 1
      if (index >= rows.length) return
      const row = rows[index]!
      const match = String(row.reference).match(REFERENCE)
      if (!match) throw new Error(`unparsable reference ${row.reference}`)
      const [, book, chapterText, verseText] = match
      const chapter = Number(chapterText)
      const verse = Number(verseText)
      const language = verseLanguage(row.reference) as 'greek' | 'hebrew' | 'aramaic'
      const stored = row.metadata?.verification ?? {}
      const evidence = await oracle!.verse(book, chapter, verse, language)
      if (!evidence) throw new Error(`${row.reference}: the oracle returned no rows`)
      const chapterLastVerse = await oracle!.chapterLastVerse(book, chapter, language)
      const payload = {
        translation: row.translation ?? '',
        insights: Array.isArray(row.insights) ? row.insights : undefined,
        wordStudies: Array.isArray(row.word_studies) ? row.word_studies : undefined,
      }
      const outcome = await verification.verifyAivTranslation({
        payload,
        reference: row.reference,
        language,
        tokens: evidence.tokens,
        chapterLastVerse,
        oracle,
        origin: 'cache-recheck',
        suppliedText: row.original_text ?? null,
        prior: {
          ...(Array.isArray(stored.stripped) ? { stripped: stored.stripped } : {}),
          ...(Array.isArray(stored.annotations) ? { annotations: stored.annotations } : {}),
        },
      })
      const report = outcome.report
      const unresolvedByClass: Record<string, number> = {}
      for (const result of outcome.results) {
        if (result.verdict !== 'unresolved') continue
        const cls = claimClass(result.claim)
        unresolvedByClass[cls] = (unresolvedByClass[cls] ?? 0) + 1
      }
      measurements.push({
        id: row.id,
        reference: row.reference,
        before: {
          grade: stored.ledger?.grade ?? null,
          status: stored.status ?? null,
          annotations: Array.isArray(stored.annotations) ? stored.annotations.length : 0,
          unresolved: stored.ledger?.unresolved ?? null,
        },
        after: {
          grade: report.ledger?.grade ?? null,
          status: report.status,
          annotations: report.annotations.length,
          unresolvedClaims: report.unresolvedClaims?.length ?? 0,
          unresolved: report.ledger?.unresolved ?? 0,
          unresolvedByClass,
        },
        report,
      })
    }
  }
  await Promise.all(Array.from({ length: Math.min(6, rows.length) }, worker))

  const tally = (values: Array<string | null>): Record<string, number> => {
    const out: Record<string, number> = {}
    for (const value of values) out[value ?? 'null'] = (out[value ?? 'null'] ?? 0) + 1
    return out
  }
  const classTotals: Record<string, number> = {}
  for (const measurement of measurements) {
    for (const [cls, count] of Object.entries(measurement.after.unresolvedByClass)) {
      classTotals[cls] = (classTotals[cls] ?? 0) + count
    }
  }
  const summary = {
    rows: measurements.length,
    before: {
      grade: tally(measurements.map((m) => m.before.grade)),
      rowsWithoutAnnotations: measurements.filter((m) => m.before.annotations === 0).length,
    },
    after: {
      grade: tally(measurements.map((m) => m.after.grade)),
      rowsWithoutAnnotations: measurements.filter((m) => m.after.annotations === 0).length,
      rowsWithoutUnresolvedClaims: measurements.filter((m) => m.after.unresolvedClaims === 0).length,
      rowsWithNamedPartialReason: measurements.filter(
        (m) => m.after.annotations > 0 || m.after.unresolvedClaims > 0,
      ).length,
      unresolvedByClass: classTotals,
    },
    flippedToVerified: measurements
      .filter((m) => m.before.grade !== 'verified' && m.after.grade === 'verified')
      .map((m) => m.reference),
  }

  let wrote = 0
  let after = { counts: before.counts, checksums: before.checksums }
  if (STAGE) {
    // Stage every report first: one bulk upsert into the transient plan table.
    // The cached rows are changed by one `update … from` issued through the
    // Supabase MCP `execute_sql` tool (see `docs/audits/` for the statement).
    for (let from = 0; from < measurements.length; from += 40) {
      const batch = measurements.slice(from, from + 40).map((measurement) => ({
        id: measurement.id,
        verification: measurement.report,
      }))
      const { error: stageError } = await writeClient!
        .from('_aiv_report_plan')
        .upsert(batch, { onConflict: 'id' })
        .abortSignal(timeout())
      if (stageError) throw new Error(`staging failed: ${stageError.message}`)
      wrote += batch.length
    }
    after = { counts: await counts(readClient), checksums: await columnChecksums(readClient) }
  }

  const moved = Object.keys(before.checksums).filter((key) => before.checksums[key] !== after.checksums[key])
  const output = {
    measuredAt: new Date().toISOString(),
    verifier: verification.VERIFIER_VERSION,
    stage: STAGE,
    rowsStaged: wrote,
    summary,
    counts: { before: before.counts, after: after.counts },
    checksumsMoved: moved,
    refusedNonSupabaseRequests: refused,
    records: measurements.map(({ report, ...rest }) => rest),
  }
  process.stdout.write(`${JSON.stringify(output.summary, null, 2)}\n`)
  process.stdout.write(`rows staged: ${STAGE ? wrote : 'dry run'}\n`)
  process.stdout.write(`columns moved: ${moved.join(', ') || 'none'}\n`)
  process.stdout.write(`refused non-Supabase requests: ${refused}\n`)
  if (JSON_PATH) {
    writeFileSync(JSON_PATH, `${JSON.stringify(output, null, 2)}\n`, 'utf8')
    process.stderr.write(`wrote ${JSON_PATH}\n`)
  }
  if (moved.length > 0) throw new Error(`columns this run does not own moved: ${moved.join(', ')}`)
  if (refused > 0) throw new Error('a non-Supabase request was attempted')
}

main().catch((error) => {
  process.stderr.write(`${error instanceof Error ? error.stack ?? error.message : String(error)}\n`)
  process.exitCode = 1
})
