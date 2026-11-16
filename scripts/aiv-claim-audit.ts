/**
 * Read-only claim-level audit of the stored AIV corpus.
 *
 * Takes rows from `cached_translations`, re-runs `verifyAivTranslation` on the
 * stored payload through the `cache-recheck` path (pure oracle queries, zero
 * model calls), and reports per-claim detail plus per-row grades. Used to
 * classify the contradictions behind a corpus-wide grade rather than guess at
 * them from aggregate counts.
 *
 * Safety rails, same discipline as `scripts/aiv-recheck-stored-reports.ts`:
 *  1. `fetch` refuses every host that is not the Supabase project.
 *  2. `SUPABASE_SERVICE_ROLE_KEY` is blanked before any client is built; the
 *     anon key has SELECT only, so this process cannot write.
 *  3. The cache row count is probed before and after and the run fails if it
 *     changed.
 *
 * Usage:
 *   node node_modules/tsx/dist/cli.mjs scripts/aiv-claim-audit.ts \
 *     --where "..." [--class morphology] [--contradicted-only] [--limit N]
 *     [--sample N] [--json /tmp/out.json]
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
process.env.SUPABASE_SERVICE_ROLE_KEY = ''

const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
if (!url || !anonKey) throw new Error('Supabase URL / anon key missing from .env.local')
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

function arg(name: string): string | null {
  const index = process.argv.indexOf(`--${name}`)
  return index > -1 ? process.argv[index + 1] ?? null : null
}
function flag(name: string): boolean {
  return process.argv.includes(`--${name}`)
}

interface Filter {
  column: string
  op: string
  value: string
}

function parseFilter(raw: string): Filter {
  const m = raw.trim().match(/^([a-zA-Z0-9_.>\-]+)\s+(eq|neq|in|is|not\.is|like|ilike|gte|lte)\s+(.+)$/)
  if (!m) throw new Error(`--where is not a simple filter: ${raw}`)
  return {
    column: m[1]!,
    op: m[2]!,
    value: m[3]!.trim().replace(/^\(|\)$/g, ''),
  }
}

function applyFilter(query: any, filter: Filter): any {
  const { column, op, value } = filter
  switch (op) {
    case 'eq':
      return query.eq(column, value)
    case 'is':
      return value === 'null' || value === 'NULL' ? query.is(column, null) : query.eq(column, value)
    case 'neq':
      return query.neq(column, value)
    case 'like':
      return query.like(column, value)
    case 'ilike':
      return query.ilike(column, value)
    case 'in':
      return query.filter(column, 'in', `(${value})`)
    case 'gte':
      return query.gte(column, value)
    case 'lte':
      return query.lte(column, value)
    case 'not.is':
      return query.not(column, 'is', value)
    default:
      throw new Error(`unsupported operator ${op}`)
  }
}

const GROUP = arg('group') ?? 'regen'
const EXTRA_WHERE = arg('where')
const CLASS = arg('class')
const LIMIT = arg('limit') ? Number(arg('limit')) : null
const SAMPLE = arg('sample') ? Number(arg('sample')) : null
const JSON_PATH = arg('json') ? resolve(process.cwd(), arg('json')!) : null
const CONCURRENCY = arg('concurrency') ? Number(arg('concurrency')) : 8

const COLUMNS =
  'id, reference, source_language, ui_language, translation_style, generation_mode, translation, insights, word_studies, original_text, metadata'

const GROUPS: Record<string, Filter[]> = {
  regen: [
    { column: 'source_language', op: 'eq', value: 'greek' },
    { column: 'ui_language', op: 'like', value: 'en%' },
    { column: 'metadata->sourceTextHash', op: 'not.is', value: 'null' },
  ],
  'hist-greek': [
    { column: 'source_language', op: 'eq', value: 'greek' },
    { column: 'ui_language', op: 'like', value: 'en%' },
    { column: 'metadata->sourceTextHash', op: 'is', value: 'null' },
  ],
  'hist-hebrew': [
    { column: 'source_language', op: 'eq', value: 'hebrew' },
    { column: 'ui_language', op: 'like', value: 'en%' },
  ],
  stamped: [{ column: 'metadata->sourceTextHash', op: 'not.is', value: 'null' }],
  all: [],
}

function filtersFor(group: string): Filter[] {
  const base = GROUPS[group]
  if (!base) throw new Error(`unknown --group ${group}`)
  return EXTRA_WHERE ? [...base, parseFilter(EXTRA_WHERE)] : base
}

async function probe(client: any) {
  const total = await client.from('cached_translations').select('id', { count: 'exact', head: true })
  if (total.error) throw new Error(`cache probe failed: ${total.error.message}`)
  const newest = await client
    .from('cached_translations')
    .select('updated_at')
    .order('updated_at', { ascending: false })
    .limit(1)
  if (newest.error) throw new Error(`cache probe failed: ${newest.error.message}`)
  return { total: total.count ?? -1, maxUpdatedAt: newest.data?.[0]?.updated_at ?? null }
}

const REFERENCE = /^(.+?)\s+(\d+):(\d+)$/

async function main(): Promise<void> {
  const { createClient } = await import('@supabase/supabase-js')
  const verification = await import('../lib/verification')
  const { verseLanguage } = await import('../lib/bible/verse-language')
  const { claimClass } = await import('../lib/verification/types')

  const client = createClient(url!, anonKey!)
  const oracle = verification.createSupabaseOracle(client)
  if (!oracle) throw new Error('could not build the read-only oracle')

  const before = await probe(client)

  const filters = filtersFor(GROUP)
  const build = (columns: string, counting = false) => {
    let query: any = client.from('cached_translations').select(columns, counting ? { count: 'exact', head: true } : undefined)
    for (const filter of filters) query = applyFilter(query, filter)
    return query
  }

  let selected: any[] = []
  if (SAMPLE) {
    // Deterministic stride sample over the filtered set, taken at the server:
    // one single-row range request per sampled index, so a 21,776-row group
    // does not have to be transferred to sample it.
    const counted = await build('id', true)
    if (counted.error) throw new Error(`count failed: ${counted.error.message}`)
    const total = counted.count ?? 0
    const take = Math.min(SAMPLE, total)
    const indexes = Array.from({ length: take }, (_, i) => Math.floor((i * total) / take))
    for (const index of indexes) {
      const { data, error } = await build(COLUMNS).order('id').range(index, index)
      if (error) throw new Error(`read failed: ${error.message}`)
      if (data?.[0]) selected.push(data[0])
    }
    process.stderr.write(`group ${GROUP}: ${total} rows, sampled ${selected.length}\n`)
  } else {
    const PAGE = 500
    for (let from = 0; ; from += PAGE) {
      const { data, error } = await build(COLUMNS).order('id').range(from, from + PAGE - 1)
      if (error) throw new Error(`read failed: ${error.message}`)
      selected.push(...(data ?? []))
      if (!data || data.length < PAGE) break
    }
    process.stderr.write(`group ${GROUP}: ${selected.length} rows\n`)
  }

  if (flag('contradicted-only')) {
    selected = selected.filter(
      (row) => row.metadata?.verification?.ledger?.grade === 'contradicted',
    )
  }
  if (LIMIT) selected = selected.slice(0, LIMIT)

  process.stderr.write(`selected after filters: ${selected.length}\n`)

  const records: any[] = []
  let cursor = 0
  let done = 0
  async function worker(): Promise<void> {
    for (;;) {
      const index = cursor
      cursor += 1
      if (index >= selected.length) return
      const row = selected[index]!
      const match = String(row.reference).match(REFERENCE)
      if (!match) {
        records[index] = { reference: row.reference, error: 'unparsable reference' }
        continue
      }
      const [, book, chapterText, verseText] = match
      const chapter = Number(chapterText)
      const verse = Number(verseText)
      const language = verseLanguage(row.reference)
      const stored = row.metadata?.verification ?? {}
      const evidence = await oracle!.verse(book, chapter, verse, language)
      if (!evidence) {
        records[index] = { reference: row.reference, error: 'no oracle rows' }
        continue
      }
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
      const contradictedCounts: Record<string, number> = {}
      const detail: any[] = []
      for (const result of outcome.results) {
        const cls = claimClass(result.claim)
        if (result.verdict === 'contradicted') {
          contradictedCounts[cls] = (contradictedCounts[cls] ?? 0) + 1
        }
        if (CLASS && cls !== CLASS) continue
        if (flag('contradicted-only') && result.verdict !== 'contradicted') continue
        detail.push({
          class: cls,
          claimId: result.claim.id,
          field: result.claim.field,
          text: result.claim.text,
          asserted:
            (result.claim as any).construction ??
            (result.claim as any).asserted ??
            null,
          assertedLabel: (result.claim as any).assertedLabel ?? null,
          form: (result.claim as any).form ?? null,
          verdict: result.verdict,
          check: result.check,
          evidence: result.evidence,
        })
      }
      records[index] = {
        reference: row.reference,
        style: row.translation_style,
        mode: row.generation_mode,
        language,
        before: {
          status: stored.status ?? null,
          grade: stored.ledger?.grade ?? null,
        },
        after: {
          status: report.status,
          grade: report.ledger?.grade ?? null,
          byClass: report.byClass,
          stripped: report.stripped.map((record) => record.class),
          retired: report.ledger?.retired ?? 0,
        },
        contradictedCounts,
        contradictedTotal: Object.values(contradictedCounts).reduce((a, b) => a + b, 0),
        detail,
      }
      done += 1
      if (done % 50 === 0) process.stderr.write(`  ${done}/${selected.length}\n`)
    }
  }
  await Promise.all(Array.from({ length: Math.min(CONCURRENCY, selected.length) }, worker))

  const after = await probe(client)
  const wrote = after.total !== before.total
  const summary = {
    group: GROUP,
    extraWhere: EXTRA_WHERE,
    class: CLASS,
    rowsAudited: records.length,
    detailCount: records.reduce((n, r) => n + (r.detail?.length ?? 0), 0),
    before: tally(records.map((r) => r.before?.grade)),
    after: tally(records.map((r) => r.after?.grade)),
    contradictedPerRow: tally(records.map((r) => String(r.contradictedTotal))),
    byClassAfter: mergeByClass(records),
    refusedNonSupabaseRequests: refused,
    cache: { before, after, wroteAnything: wrote },
  }
  process.stdout.write(`${JSON.stringify(summary, null, 2)}\n`)

  const payload = { summary, records }
  if (JSON_PATH) {
    writeFileSync(JSON_PATH, `${JSON.stringify(payload, null, 2)}\n`, 'utf8')
    process.stderr.write(`wrote ${JSON_PATH}\n`)
  }
  if (wrote) throw new Error('the run wrote to cached_translations; that is a defect in the rail')
}

function tally(values: Array<string | null | undefined>): Record<string, number> {
  const out: Record<string, number> = {}
  for (const value of values) {
    const key = value ?? 'null'
    out[key] = (out[key] ?? 0) + 1
  }
  return out
}

function mergeByClass(records: any[]): Record<string, Record<string, number>> {
  const out: Record<string, Record<string, number>> = {}
  for (const record of records) {
    const byClass = record.after?.byClass
    if (!byClass) continue
    for (const [cls, counts] of Object.entries<any>(byClass)) {
      const target = (out[cls] ??= {})
      for (const [verdict, value] of Object.entries<number>(counts)) {
        target[verdict] = (target[verdict] ?? 0) + (value ?? 0)
      }
    }
  }
  return out
}

main().catch((error) => {
  process.stderr.write(`${error instanceof Error ? error.stack ?? error.message : String(error)}\n`)
  process.exitCode = 1
})
