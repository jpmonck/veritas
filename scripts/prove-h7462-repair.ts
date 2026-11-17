/**
 * Proof for the 2026-11-18 H7462 prose repair.
 *
 * The repair itself is the migration
 * `supabase/migrations/20261118013000_h7462_gloss_and_insight_repair.sql`,
 * applied in-database so metadata is merged (`metadata || …`) rather than
 * read-modify-written. This script only measures, before and after:
 *
 *   --before  snapshot the table (canonical prose + metadata digests, row
 *             count), a residual digest **excluding the two target rows**, the
 *             H7462 lexicon row, and every row whose prose still carries the
 *             contamination signature. Writes the before JSON.
 *   --after   snapshot again and fail unless: the row count is unchanged, the
 *             whole-table prose and metadata digests moved (they must, because
 *             prose changed), the *residual* digests excluding the two targets
 *             are byte-identical (no other row moved), the H7462 head gloss is
 *             no longer a place name, and no field anywhere still carries the
 *             signature outside the two legitimate references.
 *
 * The digest is `scripts/lib/cached-prose-digest.ts`, the same definition as
 * the 2026-11-17 transliteration repair (canonical baseline
 * `5d899dc4…0593832` over 31,429 rows before this repair).
 *
 * Run:
 *   node --env-file=.env.local node_modules/tsx/dist/cli.mjs \
 *     scripts/prove-h7462-repair.ts --before
 *   (apply the migration)
 *   node --env-file=.env.local node_modules/tsx/dist/cli.mjs \
 *     scripts/prove-h7462-repair.ts --after
 */
import { createHash } from 'node:crypto'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'

import { createClient } from '@supabase/supabase-js'

import { readOnlyClient } from './lib/read-only-client'
import { placeNameHead, readerHeadGloss } from './lib/gloss-contamination'
import { metadataDigest, proseDigest, snapshotRows, type DigestRow } from './lib/cached-prose-digest'

process.env.LOG_LEVEL = process.env.LOG_LEVEL || 'error'

const BEFORE_PATH = 'docs/audits/2026-11-18-h7462-repair-before.json'
const AFTER_PATH = 'docs/audits/2026-11-18-h7462-repair-after.json'
const PAGE = 500
const REQUEST_TIMEOUT_MS = 120_000

/** The canonical all-night digest before this repair. */
const CANONICAL_PROSE_BASELINE =
  '5d899dc4085e687cf45b28ca4755dde2fed656741e97b7db21e05e2100593832'

const TARGETS = [
  { id: '4112bd42-2e9c-4805-8fc3-6e7477f985b6', reference: 'Zechariah 11:15' },
  { id: 'ceea9114-727b-4b91-8961-84f688fae14f', reference: 'Psalms 80:13' },
] as const

/** Signature of the 2025-11-07 overwrite, in every reader-visible prose field. */
const SIGNATURE = /house of shepherds|beth.?eked|bet-e\.qed|binding-house of the shepherds/i

/** 2 Kings 10:12 and 10:14 genuinely name Beth-eked, in a place-name sense. */
const LEGITIMATE_REFERENCES = new Set(['2 Kings 10:12', '2 Kings 10:14'])

interface Row extends DigestRow {
  created_at: string
}

function credentials(): { url: string; key: string } {
  const url = process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) throw new Error('SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY are required')
  return { url, key }
}

function client() {
  const { url, key } = credentials()
  return readOnlyClient(
    createClient(url, key, {
      auth: { persistSession: false },
      global: {
        fetch: async (input: RequestInfo | URL, init?: RequestInit) => {
          const controller = new AbortController()
          const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS)
          try {
            return await fetch(input, { ...init, signal: controller.signal })
          } finally {
            clearTimeout(timer)
          }
        },
      },
    }),
  )
}

async function allRows(supabase: ReturnType<typeof client>): Promise<Row[]> {
  const rows: Row[] = []
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await supabase
      .from('cached_translations')
      .select(
        'id,reference,source_language,ui_language,translation_style,generation_mode,original_text,transliteration,translation,insights,word_studies,metadata,created_at',
      )
      .order('id', { ascending: true })
      .range(from, from + PAGE - 1)
    if (error) throw new Error(`cached_translations: ${error.message}`)
    const batch = (data ?? []) as unknown as Row[]
    rows.push(...batch)
    if (batch.length < PAGE) break
  }
  return rows
}

interface Offender {
  id: string
  reference: string
  column: 'translation' | 'insights' | 'word_studies' | 'transliteration' | 'original_text'
  excerpt: string
}

/** Every reader-visible field that matches the signature. */
function offenders(rows: readonly Row[]): Offender[] {
  const found: Offender[] = []
  for (const row of rows) {
    if (LEGITIMATE_REFERENCES.has(row.reference)) continue
    const fields: Array<[Offender['column'], string]> = [
      ['translation', row.translation ?? ''],
      ['insights', JSON.stringify(row.insights ?? null)],
      ['word_studies', JSON.stringify(row.word_studies ?? null)],
      ['transliteration', row.transliteration ?? ''],
      ['original_text', row.original_text ?? ''],
    ]
    for (const [column, text] of fields) {
      if (!SIGNATURE.test(text)) continue
      found.push({ id: row.id, reference: row.reference, column, excerpt: text.slice(0, 400) })
    }
  }
  return found
}

function combine(entries: ReadonlyArray<[string, string]>): string {
  return createHash('sha256')
    .update(
      [...entries]
        .sort(([left], [right]) => (left < right ? -1 : left > right ? 1 : 0))
        .map(([id, hash]) => `${id}:${hash}`)
        .join('\n'),
      'utf8',
    )
    .digest('hex')
}

/**
 * The digest over every row **except** the two targets.
 *
 * Comparing this before and after is the blast-radius proof: it is byte-for-
 * byte the table minus the rows the repair is allowed to touch, so an
 * unchanged value means no other row's prose or metadata moved. Storing 31k
 * per-row hashes in the artefact would be noise; storing one residual hash is
 * the same claim in one line.
 */
function residualDigests(rows: readonly Row[]): { prose: string; metadata: string } {
  const excluded = new Set<string>(TARGETS.map((target) => target.id))
  const prose: Array<[string, string]> = []
  const metadata: Array<[string, string]> = []
  for (const row of rows) {
    if (excluded.has(row.id)) continue
    prose.push([row.id, proseDigest(row)])
    metadata.push([row.id, metadataDigest(row.metadata)])
  }
  return { prose: combine(prose), metadata: combine(metadata) }
}

async function lexiconState(supabase: ReturnType<typeof client>) {
  const { data, error } = await supabase
    .from('hebrew_words')
    .select('strongs_number,lemma,transliteration,definition,part_of_speech,frequency')
    .in('strongs_number', ['H7462', 'H1044'])
  if (error) throw new Error(`hebrew_words: ${error.message}`)
  return (data ?? []) as Array<Record<string, unknown>>
}

function targetStates(rows: readonly Row[]) {
  return TARGETS.map((target) => {
    const row = rows.find((candidate) => candidate.id === target.id)
    return {
      ...target,
      found: Boolean(row),
      translation: row?.translation ?? null,
      transliteration: row?.transliteration ?? null,
      original_text: row?.original_text ?? null,
      word_studies: row?.word_studies ?? null,
      insight_count: Array.isArray(row?.insights) ? (row?.insights as unknown[]).length : null,
      insights: row?.insights ?? null,
      metadata: row?.metadata ?? null,
    }
  })
}

async function before(): Promise<void> {
  const supabase = client()
  const rows = await allRows(supabase)
  const snapshot = snapshotRows(rows as DigestRow[])
  const residual = residualDigests(rows)
  const lexicon = await lexiconState(supabase)
  const h7462 = lexicon.find((word) => word.strongs_number === 'H7462')
  const head = h7462 ? readerHeadGloss(String(h7462.definition ?? '')) : ''

  const payload = {
    generated_at: new Date().toISOString(),
    read_only: true,
    rows: rows.length,
    digests: { prose: snapshot.prose, residue: residual },
    canonical_prose_baseline: CANONICAL_PROSE_BASELINE,
    matches_canonical_baseline: snapshot.prose === CANONICAL_PROSE_BASELINE,
    offending_fields: offenders(rows),
    lexicon,
    h7462_head_gloss: head,
    h7462_head_is_place_name: placeNameHead(head),
    targets: targetStates(rows),
  }

  mkdirSync('docs/audits', { recursive: true })
  writeFileSync(BEFORE_PATH, `${JSON.stringify(payload, null, 2)}\n`)
  console.log(`rows:                 ${rows.length}`)
  console.log(`prose digest:         ${snapshot.prose}`)
  console.log(`residual prose:       ${residual.prose}`)
  console.log(`residual metadata:    ${residual.metadata}`)
  console.log(`canonical baseline:   ${payload.matches_canonical_baseline ? 'matches' : 'DIFFERS'}`)
  console.log(`offending fields:     ${payload.offending_fields.length}`)
  for (const offender of payload.offending_fields) {
    console.log(`  ${offender.reference} [${offender.column}] ${offender.excerpt.slice(0, 90)}`)
  }
  console.log(`H7462 head:           ${head}`)
  console.log(`before:               ${BEFORE_PATH}`)
}

async function after(): Promise<void> {
  const record = JSON.parse(readFileSync(BEFORE_PATH, 'utf8')) as {
    rows: number
    digests: { prose: string; residue: { prose: string; metadata: string } }
    offending_fields: Offender[]
    targets: ReturnType<typeof targetStates>
  }
  const supabase = client()
  const rows = await allRows(supabase)
  const snapshot = snapshotRows(rows as DigestRow[])
  const residual = residualDigests(rows)
  const lexicon = await lexiconState(supabase)
  const h7462 = lexicon.find((word) => word.strongs_number === 'H7462')
  const head = h7462 ? readerHeadGloss(String(h7462.definition ?? '')) : ''
  const definition = h7462 ? String(h7462.definition ?? '') : ''
  const targets = targetStates(rows)

  const targetIds = new Set<string>(TARGETS.map((target) => target.id))
  const stillOffending = offenders(rows)
  const problems: string[] = []

  if (snapshot.rows !== record.rows) problems.push(`row count moved: ${record.rows} -> ${snapshot.rows}`)
  if (residual.prose !== record.digests.residue.prose) {
    problems.push('residual prose digest moved: a row other than the two targets changed prose')
  }
  if (residual.metadata !== record.digests.residue.metadata) {
    problems.push('residual metadata digest moved: a row other than the two targets changed metadata')
  }
  if (snapshot.prose === record.digests.prose) {
    problems.push('whole-table prose digest did not move; the repair wrote nothing')
  }
  if (stillOffending.length > 0) {
    problems.push(`${stillOffending.length} reader-visible fields still carry the signature`)
  }

  for (const [index, target] of targets.entries()) {
    const original = record.targets[index]
    if (!target.found) {
      problems.push(`${target.reference}: row is missing`)
      continue
    }
    const metadata = (target.metadata ?? {}) as Record<string, unknown>
    const originalMetadata = (original.metadata ?? {}) as Record<string, unknown>
    if (metadata.needsRegeneration !== true) {
      problems.push(`${target.reference}: metadata.needsRegeneration is not true`)
    }
    if (metadata.sourceTextHash !== originalMetadata.sourceTextHash) {
      problems.push(`${target.reference}: sourceTextHash was added, cleared or rewritten`)
    }
    // Everything except the insight list must be byte-identical.
    if (target.translation !== original.translation) {
      problems.push(`${target.reference}: translation changed`)
    }
    if (target.transliteration !== original.transliteration) {
      problems.push(`${target.reference}: transliteration changed`)
    }
    if (target.original_text !== original.original_text) {
      problems.push(`${target.reference}: original_text changed`)
    }
    if (JSON.stringify(target.word_studies) !== JSON.stringify(original.word_studies)) {
      problems.push(`${target.reference}: word_studies changed`)
    }
    if (target.insight_count !== (original.insight_count ?? 0) - 1) {
      problems.push(
        `${target.reference}: expected one insight removed, ${original.insight_count} -> ${target.insight_count}`,
      )
    }
    // Every metadata key the row had must still be present.
    const beforeKeys = Object.keys(originalMetadata)
    const afterKeys = new Set(Object.keys(metadata))
    const dropped = beforeKeys.filter((key) => !afterKeys.has(key))
    if (dropped.length > 0) problems.push(`${target.reference}: metadata keys dropped: ${dropped.join(', ')}`)
  }

  if (placeNameHead(head)) problems.push(`H7462 head gloss is still a place name: ${head}`)
  if (/house of shepherds|binding-house of the shepherds|2 K 10:12/i.test(definition)) {
    problems.push('H7462 definition still contains the H1044 fragment')
  }
  if (h7462 && String(h7462.part_of_speech) !== 'verb') {
    problems.push(`H7462 part_of_speech is ${String(h7462.part_of_speech)}, not verb`)
  }

  const payload = {
    generated_at: new Date().toISOString(),
    read_only: true,
    rows: snapshot.rows,
    digests: {
      prose_before: record.digests.prose,
      prose_after: snapshot.prose,
      residue_prose_before: record.digests.residue.prose,
      residue_prose_after: residual.prose,
      residue_metadata_before: record.digests.residue.metadata,
      residue_metadata_after: residual.metadata,
    },
    moved: {
      prose: snapshot.prose !== record.digests.prose,
      residue: residual.prose !== record.digests.residue.prose,
      expected_ids: [...targetIds],
    },
    offending_fields_before: record.offending_fields.length,
    offending_fields_after: stillOffending,
    lexicon,
    h7462_head_gloss: head,
    h7462_head_is_place_name: placeNameHead(head),
    targets,
    problems,
  }

  mkdirSync('docs/audits', { recursive: true })
  writeFileSync(AFTER_PATH, `${JSON.stringify(payload, null, 2)}\n`)

  console.log(`rows:                  ${snapshot.rows}`)
  console.log(`prose before:          ${record.digests.prose}`)
  console.log(`prose after:           ${snapshot.prose}`)
  console.log(`residual prose:        ${residual.prose} (${payload.moved.residue ? 'MOVED' : 'unchanged'})`)
  console.log(`residual metadata:     ${residual.metadata}`)
  console.log(`offending fields:      ${record.offending_fields.length} -> ${stillOffending.length}`)
  console.log(`H7462 head:            ${head}`)
  console.log(`part of speech:        ${String(h7462?.part_of_speech)}`)
  console.log(`after:                 ${AFTER_PATH}`)
  if (problems.length > 0) {
    for (const problem of problems) console.error(`FAIL: ${problem}`)
    process.exitCode = 1
  }
}

async function main(): Promise<void> {
  if (process.argv.includes('--before')) return before()
  if (process.argv.includes('--after')) return after()
  throw new Error('pass --before or --after')
}

main().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
