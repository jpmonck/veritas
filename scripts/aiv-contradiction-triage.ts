/**
 * Read-only, zero-spend triage of the `contradicted` rows the 2026-11-17
 * full-canon warm produced.
 *
 * The stored report names the claim class and the verifier's evidence, but not
 * the asserted span or the prose around it, so a classification of "extractor
 * frame missing" versus "the English is wrong" cannot be made from the report
 * alone. This script re-runs the verifier on the stored payload through the
 * `cache-recheck` path (pure oracle queries, no provider) and dumps, for every
 * contradicted claim, the asserted text, the evidence and the whole field it
 * was read from.
 *
 * Safety rails:
 *  1. `SUPABASE_SERVICE_ROLE_KEY` is blanked and the anon key is used, so the
 *     process cannot write.
 *  2. `fetch` refuses any host that is not the Supabase project.
 *  3. Nothing is ever written to the database; the only output is a JSON file.
 *
 * Usage:
 *   node node_modules/tsx/dist/cli.mjs scripts/aiv-contradiction-triage.ts \
 *     [--partial-sample=10] [--json=/tmp/aiv-triage.json] [--ids-file=/tmp/ids.json]
 *
 * `--ids-file` pins the row set by primary key. The anon role carries a 3s
 * `statement_timeout`, and `cached_translations` has no index on `created_at`
 * or on the `metadata->verification->>status` path, so the status scan below
 * now times out before it returns a page. An id list (obtained read-only, for
 * instance from the Supabase MCP `execute_sql`) is fetched through the primary
 * key index instead: same read-only, zero-spend rails, same output shape.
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
  if (index > -1) return process.argv[index + 1] ?? ''
  const prefixed = process.argv.find((value) => value.startsWith(`--${name}=`))
  return prefixed ? prefixed.slice(name.length + 3) : null
}

const PARTIAL_SAMPLE = Number(arg('partial-sample') ?? 10)
const JSON_PATH = resolve(process.cwd(), arg('json') ?? '/tmp/aiv-contradiction-triage.json')
const IDS_FILE = arg('ids-file')

/** The full-canon warm's own creation window, measured from its record. */
const WINDOW = { from: '2026-11-17T06:30:00Z', to: '2026-11-17T08:00:00Z' }

const COLUMNS =
  'id, reference, source_language, ui_language, translation_style, generation_mode, translation, insights, word_studies, original_text, metadata'

const REFERENCE = /^(.+?)\s+(\d+):(\d+)$/

function tally(values: Array<string | null | undefined>): Record<string, number> {
  const out: Record<string, number> = {}
  for (const value of values) {
    const key = value ?? 'null'
    out[key] = (out[key] ?? 0) + 1
  }
  return out
}

interface Row {
  id: string
  reference: string
  source_language: string
  ui_language: string
  translation_style: string
  generation_mode: string
  translation: string | null
  insights: unknown
  word_studies: unknown
  original_text: string | null
  metadata: any
}

async function fetchStatus(client: any, status: string): Promise<Row[]> {
  const rows: Row[] = []
  const PAGE = 500
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await client
      .from('cached_translations')
      .select(COLUMNS)
      .gte('created_at', WINDOW.from)
      .lte('created_at', WINDOW.to)
      .eq('metadata->verification->>status', status)
      .order('reference')
      .range(from, from + PAGE - 1)
    if (error) throw new Error(`${status} page ${from}: ${error.message}`)
    rows.push(...((data ?? []) as Row[]))
    if (!data || data.length < PAGE) break
  }
  return rows
}

/** The pinned row set, read through the primary key so the 3s anon timeout holds. */
async function fetchByIds(client: any, ids: string[]): Promise<Row[]> {
  const rows: Row[] = []
  const CHUNK = 50
  for (let from = 0; from < ids.length; from += CHUNK) {
    const { data, error } = await client
      .from('cached_translations')
      .select(COLUMNS)
      .in('id', ids.slice(from, from + CHUNK))
      .order('reference')
    if (error) throw new Error(`ids chunk ${from}: ${error.message}`)
    rows.push(...((data ?? []) as Row[]))
  }
  rows.sort((a, b) => a.reference.localeCompare(b.reference))
  return rows
}

/** The prose field a claim was extracted from, or the word-study object. */
function fieldContext(row: Row, field: string): unknown {
  const insight = field.match(/^insights\[(\d+)\]$/)
  if (insight) {
    const list = Array.isArray(row.insights) ? row.insights : []
    return list[Number(insight[1])] ?? null
  }
  const study = field.match(/^wordStudies\[(\d+)\]/)
  if (study) {
    const list = Array.isArray(row.word_studies) ? row.word_studies : []
    const entry = list[Number(study[1])]
    if (!entry) return null
    if (/\.contextualMeaning$|\.significance$/.test(field)) {
      const key = field.endsWith('.contextualMeaning') ? 'contextualMeaning' : 'significance'
      return (entry as Record<string, unknown>)[key] ?? null
    }
    return entry
  }
  return null
}

async function main(): Promise<void> {
  const { createClient } = await import('@supabase/supabase-js')
  const verification = await import('../lib/verification')
  const { verseLanguage } = await import('../lib/bible/verse-language')
  const { claimClass } = await import('../lib/verification/types')

  const client = createClient(url!, anonKey!, { auth: { persistSession: false } })
  const oracle = verification.createSupabaseOracle(client)
  if (!oracle) throw new Error('could not build the read-only oracle')

  const pinned = IDS_FILE ? (JSON.parse(readFileSync(resolve(IDS_FILE), 'utf8')) as string[]) : null
  const contradicted = pinned ? await fetchByIds(client, pinned) : await fetchStatus(client, 'contradicted')
  const partialAll = pinned ? [] : await fetchStatus(client, 'partial')
  const partialStride = partialAll.filter((_, index) => index % Math.max(1, Math.floor(partialAll.length / PARTIAL_SAMPLE)) === 0)
  const partial = partialStride.slice(0, PARTIAL_SAMPLE)

  process.stderr.write(`contradicted: ${contradicted.length}, partial: ${partialAll.length}, sample: ${partial.length}\n`)

  const records: any[] = []

  async function audit(row: Row, mode: 'full' | 'boundary'): Promise<any> {
    const match = String(row.reference).match(REFERENCE)
    if (!match) return { reference: row.reference, error: 'unparsable reference' }
    const [, book, chapterText, verseText] = match
    const chapter = Number(chapterText)
    const verse = Number(verseText)
    const language = verseLanguage(row.reference)
    const evidence = await oracle!.verse(book, chapter, verse, language)
    if (!evidence) return { reference: row.reference, error: 'no oracle rows' }
    const chapterLastVerse = await oracle!.chapterLastVerse(book, chapter, language)
    const stored = row.metadata?.verification ?? {}
    const outcome = await verification.verifyAivTranslation({
      payload: {
        translation: row.translation ?? '',
        insights: Array.isArray(row.insights) ? row.insights : undefined,
        wordStudies: Array.isArray(row.word_studies) ? row.word_studies : undefined,
      },
      reference: row.reference,
      language,
      tokens: evidence.tokens,
      chapterLastVerse,
      oracle,
      origin: 'cache-recheck',
      suppliedText: row.original_text ?? null,
    })
    const report = outcome.report
    const failing = outcome.results
      .filter((result) => result.verdict === 'contradicted')
      .map((result) => ({
        class: claimClass(result.claim),
        claimId: result.claim.id,
        field: result.claim.field,
        asserted: result.claim.text,
        span: (result.claim as any).span ?? null,
        mode: (result.claim as any).mode ?? null,
        check: result.check,
        oracle: result.oracle,
        evidence: result.evidence,
        replacement: (result.claim as any).replacement ?? result.replacement ?? null,
        context: fieldContext(row, result.claim.field),
      }))
    const unresolved = outcome.results
      .filter((result) => result.verdict === 'unresolved')
      .map((result) => ({
        class: claimClass(result.claim),
        field: result.claim.field,
        asserted: result.claim.text,
        evidence: result.evidence,
      }))
    return {
      reference: row.reference,
      id: row.id,
      mode,
      language,
      style: row.translation_style,
      generationMode: row.generation_mode,
      stored: { status: stored.status ?? null, grade: stored.ledger?.grade ?? null, origin: stored.origin ?? null },
      fresh: { status: report.status, grade: report.ledger?.grade ?? null, checked: report.ledger?.checked ?? 0 },
      original_text: row.original_text,
      translation: row.translation,
      failing,
      unresolved,
      storedAnnotations: (stored.annotations ?? []).map((annotation: any) => ({
        class: annotation.class,
        field: annotation.field,
        check: annotation.check,
        note: annotation.note,
      })),
      oracleTokens: evidence.tokens.map((token) => ({
        form: token.form,
        lemma: token.lemma ?? null,
        strongs: token.strongs ?? null,
        transliteration: token.transliteration ?? null,
        morph: token.morph ?? null,
      })),
    }
  }

  let cursor = 0
  async function worker(rows: Row[], mode: 'full' | 'boundary', sink: any[]): Promise<void> {
    for (;;) {
      const index = cursor
      cursor += 1
      if (index >= rows.length) return
      sink[index] = await audit(rows[index]!, mode)
    }
  }

  const contradictedRecords: any[] = []
  cursor = 0
  await Promise.all(
    Array.from({ length: 6 }, () => worker(contradicted, 'full', contradictedRecords)),
  )

  const partialRecords: any[] = []
  cursor = 0
  await Promise.all(Array.from({ length: 4 }, () => worker(partial, 'boundary', partialRecords)))

  const summary = {
    generatedAt: new Date().toISOString(),
    window: WINDOW,
    contradictedRows: contradicted.length,
    contradictedFreshStatus: tally(contradictedRecords.map((record) => record.fresh?.status)),
    contradictedFreshGrade: tally(contradictedRecords.map((record) => record.fresh?.grade)),
    failingClaims: contradictedRecords.reduce((sum, record) => sum + (record.failing?.length ?? 0), 0),
    failingByClass: contradictedRecords
      .flatMap((record) => record.failing ?? [])
      .reduce((acc: Record<string, number>, claim: any) => {
        acc[claim.class] = (acc[claim.class] ?? 0) + 1
        return acc
      }, {}),
    rowsFailingByClass: contradictedRecords.reduce((acc: Record<string, number>, record: any) => {
      for (const cls of new Set((record.failing ?? []).map((claim: any) => claim.class))) {
        acc[cls as string] = (acc[cls as string] ?? 0) + 1
      }
      return acc
    }, {}),
    partialSampleRows: partialRecords.length,
    partialSampleStatus: tally(partialRecords.map((record) => record.fresh?.status)),
    partialSampleContradictedClaims: partialRecords.reduce(
      (sum, record) => sum + (record.failing?.length ?? 0),
      0,
    ),
    refusedNonSupabaseRequests: refused,
  }

  process.stdout.write(`${JSON.stringify(summary, null, 2)}\n`)
  writeFileSync(
    JSON_PATH,
    `${JSON.stringify({ summary, contradicted: contradictedRecords, partial: partialRecords }, null, 2)}\n`,
    'utf8',
  )
  process.stderr.write(`wrote ${JSON_PATH}\n`)
  if (refused > 0) throw new Error(`${refused} non-Supabase request(s) attempted`)
}

main().catch((error) => {
  process.stderr.write(`${error instanceof Error ? (error.stack ?? error.message) : String(error)}\n`)
  process.exitCode = 1
})
