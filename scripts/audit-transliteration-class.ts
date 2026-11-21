/**
 * Read-only census of the live `lexical-transliteration` annotations on
 * `contradicted` rows.
 *
 * The class is expected to mix three very different things: a wrong word, a
 * different (but valid) transliteration scheme, and a marking/accent variant.
 * The annotation note alone gives the asserted value and the index candidates,
 * but not the field the claim came from, so this script resolves the stored
 * claim's JSON path back into the row's payload and writes one record per
 * annotation. It writes nothing to the database.
 *
 * Usage:
 *   node --env-file=.env.local node_modules/tsx/dist/cli.mjs \
 *     scripts/audit-transliteration-class.ts --out=/tmp/translit-class.json
 */
import { writeFileSync } from 'node:fs'

import { createClient } from '@supabase/supabase-js'

import { readOnlyClient } from './lib/read-only-client'

interface AuditRecord {
  id: string
  reference: string
  uiLanguage: string
  sourceLanguage: string
  verifierLanguage: string | null
  field: string
  claimId: string
  note: string
  asserted: string | null
  fieldValue: unknown
  candidates: string[]
  form: string | null
  storedTransliteration: string | null
  originalText: string | null
  translation: string | null
}

function resolvePath(payload: unknown, path: string): unknown {
  const segments = path.replace(/\[(\d+)\]/g, '.$1').split('.')
  let current: unknown = payload
  for (const segment of segments) {
    if (current === null || current === undefined) return null
    if (Array.isArray(current)) current = current[Number(segment)]
    else if (typeof current === 'object') current = (current as Record<string, unknown>)[segment]
    else return null
  }
  return current ?? null
}

/** Pull `X does not match the indexed transliteration of F (A, B)`. */
export function parseNote(note: string): { asserted: string | null; form: string | null; candidates: string[] } {
  const match = note.match(/^(.*?) does not match the indexed transliteration of (.*?) \((.*)\)$/)
  if (!match) return { asserted: null, form: null, candidates: [] }
  return {
    asserted: match[1].trim(),
    form: match[2].trim(),
    candidates: match[3]
      .split(',')
      .map((entry) => entry.trim())
      .filter(Boolean),
  }
}

async function main(): Promise<void> {
  const url = process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) throw new Error('SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY missing')
  const client = readOnlyClient(createClient(url, key, { auth: { persistSession: false } }))

  const select = 'id,reference,ui_language,source_language,original_text,transliteration,translation,insights,word_studies,metadata'
  const rows: Array<Record<string, unknown>> = []
  for (let offset = 0; ; offset += 500) {
    const { data, error } = await client
      .from('cached_translations')
      .select(select)
      .filter('metadata->verification->ledger->>grade', 'eq', 'contradicted')
      .order('id')
      .range(offset, offset + 499)
    if (error) throw new Error(error.message)
    if (!data?.length) break
    rows.push(...(data as Array<Record<string, unknown>>))
    if (data.length < 500) break
  }

  const records: AuditRecord[] = []
  let contradicted = 0
  for (const row of rows) {
    const verification = (row.metadata as Record<string, unknown> | null)?.verification as
      | {
          annotations?: Array<Record<string, unknown>>
          unresolvedClaims?: Array<Record<string, unknown>>
          language?: string
        }
      | undefined
    if (!verification) continue
    contradicted += 1
    const payload = {
      translation: row.translation,
      insights: row.insights,
      wordStudies: row.word_studies,
      originalText: row.original_text,
      transliteration: row.transliteration,
    }
    for (const annotation of verification.annotations ?? []) {
      if (annotation.class !== 'lexical-transliteration') continue
      const field = String(annotation.field ?? '')
      const note = String(annotation.note ?? '')
      const parsed = parseNote(note)
      records.push({
        id: String(row.id),
        reference: String(row.reference),
        uiLanguage: String(row.ui_language),
        sourceLanguage: String(row.source_language),
        verifierLanguage: verification.language ?? null,
        field,
        claimId: String(annotation.claimId ?? ''),
        note,
        asserted: parsed.asserted,
        fieldValue: resolvePath(payload, field),
        candidates: parsed.candidates,
        form: parsed.form,
        storedTransliteration: (row.transliteration as string | null) ?? null,
        originalText: (row.original_text as string | null) ?? null,
        translation: (row.translation as string | null) ?? null,
      })
    }
  }

  const outIndex = process.argv.findIndex((arg) => arg.startsWith('--out='))
  const out = outIndex >= 0 ? process.argv[outIndex].slice('--out='.length) : '/tmp/translit-class.json'
  writeFileSync(out, JSON.stringify({ contradictedRows: contradicted, annotations: records }, null, 2))
  const distinctRows = new Set(records.map((record) => record.id)).size
  console.log(`contradicted rows read: ${contradicted}`)
  console.log(`lexical-transliteration annotations: ${records.length}`)
  console.log(`distinct rows carrying the class: ${distinctRows}`)
  console.log(`wrote ${out}`)
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
