/**
 * Read-only census of every live `contradicted` row, with the full claim context
 * the annotation note does not carry: the asserted span, the field it came from,
 * the field's prose, the verifier's evidence, and the verse's oracle tokens.
 *
 * This is the measurement half of the 2026-11-22 contradiction-floor pass. It
 * writes nothing to the database and makes no model request: the verifier is run
 * through the `cache-recheck` path over stored payloads and stored oracle rows.
 *
 * Usage:
 *   node --env-file=.env.local node_modules/tsx/dist/cli.mjs \
 *     scripts/audit-contradiction-floor.ts --out=/tmp/contradiction-floor.json
 *
 * Rails:
 *  - only the Supabase project host is reachable; every other fetch throws;
 *  - the client is wrapped with `readOnlyClient` for the row read; the oracle
 *    needs `rpc('lexicon_forms_for')`, a read-only SQL function, so it uses an
 *    unwrapped client that only ever issues selects and that one read RPC;
 *  - nothing is written: the only output is a JSON file.
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

import { createClient } from '@supabase/supabase-js'

import { readOnlyClient } from './lib/read-only-client'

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

const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL
const key = process.env.SUPABASE_SERVICE_ROLE_KEY
if (!url || !key) throw new Error('Supabase URL / service key missing from .env.local')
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

const OUT = resolve(process.cwd(), arg('out') ?? '/tmp/contradiction-floor.json')
const LIMIT = arg('limit') ? Number(arg('limit')) : null
const IDS_FILE = arg('ids-file')

const COLUMNS =
  'id, reference, source_language, ui_language, translation_style, generation_mode, translation, insights, word_studies, original_text, transliteration, metadata'

const REFERENCE = /^(.+?)\s+(\d+):(\d+)$/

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
  transliteration: string | null
  metadata: any
}

function fieldContext(row: Row, field: string): unknown {
  const insight = field.match(/^insights\[(\d+)\]$/)
  if (insight) {
    const list = Array.isArray(row.insights) ? row.insights : []
    return list[Number(insight[1])] ?? null
  }
  const study = field.match(/^wordStudies\[(\d+)\]/)
  if (study) {
    const list = Array.isArray(row.word_studies) ? row.word_studies : []
    const entry = list[Number(study[1])] as Record<string, unknown> | undefined
    if (!entry) return null
    const suffix = field.match(/\.([A-Za-z]+)$/)
    if (suffix && suffix[1] !== 'word') return entry[suffix[1]] ?? null
    return entry
  }
  if (field === 'translation') return row.translation
  return null
}

async function fetchRed(client: any, ids: string[] | null): Promise<Row[]> {
  const rows: Row[] = []
  if (ids) {
    const CHUNK = 60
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
  const PAGE = 200
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await client
      .from('cached_translations')
      .select(COLUMNS)
      .filter('metadata->verification->ledger->>grade', 'eq', 'contradicted')
      .order('reference')
      .range(from, from + PAGE - 1)
    if (error) throw new Error(`red page ${from}: ${error.message}`)
    const page = (data ?? []) as Row[]
    rows.push(...page)
    if (page.length < PAGE) break
    if (LIMIT && rows.length >= LIMIT) break
  }
  return LIMIT ? rows.slice(0, LIMIT) : rows
}

async function main(): Promise<void> {
  const verification = await import('../lib/verification')
  const { verseLanguage } = await import('../lib/bible/verse-language')
  const { claimClass } = await import('../lib/verification/types')

  const raw = createClient(url!, key!, { auth: { persistSession: false } })
  const reader = readOnlyClient(raw)
  const oracle = verification.createSupabaseOracle(raw)
  if (!oracle) throw new Error('could not build the oracle')

  const pinned = IDS_FILE
    ? (JSON.parse(readFileSync(resolve(process.cwd(), IDS_FILE), 'utf8')) as string[])
    : null
  const rows = await fetchRed(reader, pinned)
  process.stderr.write(`contradicted rows: ${rows.length}\n`)

  const records: any[] = []
  let cursor = 0
  async function worker(): Promise<void> {
    for (;;) {
      const index = cursor
      cursor += 1
      if (index >= rows.length) return
      const row = rows[index]!
      const match = String(row.reference).match(REFERENCE)
      if (!match) {
        records[index] = { id: row.id, reference: row.reference, error: 'unparsable reference' }
        continue
      }
      const [, book, chapterText, verseText] = match
      const chapter = Number(chapterText)
      const verse = Number(verseText)
      const language = verseLanguage(row.reference)
      const evidence = await oracle!.verse(book, chapter, verse, language)
      if (!evidence) {
        records[index] = { id: row.id, reference: row.reference, error: 'no oracle rows' }
        continue
      }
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
        prior: {
          stripped: stored.stripped,
          annotations: stored.annotations,
          verifierVersion: stored.verifierVersion,
        },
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
          check: result.check,
          evidence: result.evidence,
          context: fieldContext(row, result.claim.field),
        }))
      const context: Record<string, unknown> = {}
      for (const fail of failing) context[fail.field] = fail.context
      records[index] = {
        id: row.id,
        reference: row.reference,
        language,
        uiLanguage: row.ui_language,
        style: row.translation_style,
        generationMode: row.generation_mode,
        stored: {
          status: stored.status ?? null,
          grade: stored.ledger?.grade ?? null,
          verifier: stored.verifierVersion ?? null,
          annotations: (stored.annotations ?? []).map((annotation: any) => ({
            class: annotation.class,
            field: annotation.field,
            check: annotation.check,
            strength: annotation.strength ?? null,
            note: annotation.note,
          })),
        },
        fresh: { grade: report.ledger?.grade ?? null, checked: report.ledger?.checked ?? 0, matched: report.ledger?.matched ?? 0 },
        failing,
        unresolved,
        original_text: row.original_text,
        translation: row.translation,
        tokens: evidence.tokens.map((token) => ({
          form: token.form,
          lemma: token.lemma ?? null,
          strongs: token.strongs ?? null,
          transliteration: token.transliteration ?? null,
          morph: token.morph ?? null,
        })),
      }
    }
  }
  await Promise.all(Array.from({ length: 6 }, () => worker()))

  const summary = {
    generatedAt: new Date().toISOString(),
    rows: records.length,
    errors: records.filter((record) => record?.error).length,
    freshGrade: records.reduce((acc: Record<string, number>, record: any) => {
      const grade = record?.fresh?.grade ?? '(none)'
      acc[grade] = (acc[grade] ?? 0) + 1
      return acc
    }, {}),
    failingClassRows: records.reduce((acc: Record<string, number>, record: any) => {
      for (const cls of new Set((record?.failing ?? []).map((claim: any) => claim.class))) {
        acc[cls as string] = (acc[cls as string] ?? 0) + 1
      }
      return acc
    }, {}),
    failingClasses: records.reduce((acc: Record<string, number>, record: any) => {
      for (const claim of record?.failing ?? []) {
        acc[claim.class] = (acc[claim.class] ?? 0) + 1
      }
      return acc
    }, {}),
    refusedNonSupabaseRequests: refused,
  }

  process.stdout.write(`${JSON.stringify(summary, null, 2)}\n`)
  writeFileSync(OUT, `${JSON.stringify({ summary, records }, null, 2)}\n`, 'utf8')
  process.stderr.write(`wrote ${OUT}\n`)
  if (refused > 0) throw new Error(`${refused} non-Supabase request(s) attempted`)
}

main().catch((error) => {
  process.stderr.write(`${error instanceof Error ? (error.stack ?? error.message) : String(error)}\n`)
  process.exitCode = 1
})
