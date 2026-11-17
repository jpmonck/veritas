/**
 * Proof for the 2026-11-18 H2204 / H2256 gloss repair — the second entry of the
 * class the H7462 incident belongs to, found by
 * `scripts/audit-lexicon-gloss-support.ts` rather than by the Beth-eked sweep.
 *
 * H2204 (זָקֵן, "to be old") carried H2206's head gloss ("beard, chin, old
 * age") and H2206's part of speech. Four cached word studies had copied that
 * head into reader-visible prose. H2256 (חֶבֶל, "cord, rope, territory") led
 * with "Mahalab", a place name the corpus never uses for it.
 *
 * The repair is `supabase/migrations/20261118020000_zaqen_and_chevel_gloss_repair.sql`,
 * applied in-database so metadata and array order are preserved. This script
 * measures, before and after:
 *
 *   rows, the whole-table prose digest, a residual digest **excluding the four
 *   repaired rows** (unchanged residue = no other row moved), each repaired
 *   row's full word-study array, and the two lexicon rows.
 *
 * Run:
 *   node --env-file=.env.local node_modules/tsx/dist/cli.mjs \
 *     scripts/prove-zaqen-repair.ts --before
 *   (apply the migration)
 *   node --env-file=.env.local node_modules/tsx/dist/cli.mjs \
 *     scripts/prove-zaqen-repair.ts --after
 */
import { createHash } from 'node:crypto'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'

import { createClient } from '@supabase/supabase-js'

import { readOnlyClient } from './lib/read-only-client'
import { readerHeadGloss } from './lib/gloss-contamination'
import { metadataDigest, proseDigest, snapshotRows, type DigestRow } from './lib/cached-prose-digest'

process.env.LOG_LEVEL = process.env.LOG_LEVEL || 'error'

const BEFORE_PATH = 'docs/audits/2026-11-18-zaqen-repair-before.json'
const AFTER_PATH = 'docs/audits/2026-11-18-zaqen-repair-after.json'
const PAGE = 500
const REQUEST_TIMEOUT_MS = 120_000

const BAD_GLOSS = 'beard, chin, old age'
const GOOD_GLOSS = 'old, aged; to be old, grow old'
const BAD_CHEVEL_HEAD = 'Mahalab'
const GOOD_CHEVEL_HEAD = 'cord, territory, band'

const TARGETS = [
  { id: '2c2489b9-33d0-4b09-9b71-0c9b85d4c81c', reference: '1 Chronicles 23:1' },
  { id: '18e597c5-7d4d-4ec5-a3b3-61863bcd3b1f', reference: '1 Kings 1:15' },
  { id: '7907dbca-4675-4266-bd2c-773f62bd3bdd', reference: '1 Samuel 12:2' },
  { id: 'fe5ebee5-28d6-4401-a961-59eb892c0532', reference: 'Ruth 1:12' },
] as const

interface Row extends DigestRow {
  created_at: string
}

function client() {
  const url = process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) throw new Error('SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY are required')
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

/** Table minus the four rows the repair may touch. */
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
    .in('strongs_number', ['H2204', 'H2206', 'H2256'])
  if (error) throw new Error(`hebrew_words: ${error.message}`)
  return ((data ?? []) as Array<Record<string, unknown>>).map((word) => ({
    strongsNumber: String(word.strongs_number),
    lemma: word.lemma,
    transliteration: word.transliteration,
    partOfSpeech: word.part_of_speech,
    frequency: word.frequency,
    definition: word.definition,
    head: readerHeadGloss(String(word.definition ?? '')),
  }))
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
      insights: row?.insights ?? null,
      metadata: row?.metadata ?? null,
      word_studies: row?.word_studies ?? null,
      word_study_count: Array.isArray(row?.word_studies) ? (row?.word_studies as unknown[]).length : null,
    }
  })
}

function countBeardRows(rows: readonly Row[]): number {
  return rows.filter((row) => JSON.stringify(row.word_studies ?? null).includes(BAD_GLOSS)).length
}

async function before(): Promise<void> {
  const supabase = client()
  const rows = await allRows(supabase)
  const snapshot = snapshotRows(rows as DigestRow[])
  const residual = residualDigests(rows)
  const lexicon = await lexiconState(supabase)

  const payload = {
    generated_at: new Date().toISOString(),
    read_only: true,
    rows: rows.length,
    digests: { prose: snapshot.prose, residue: residual },
    rows_with_bad_gloss: countBeardRows(rows),
    lexicon,
    targets: targetStates(rows),
  }

  mkdirSync('docs/audits', { recursive: true })
  writeFileSync(BEFORE_PATH, `${JSON.stringify(payload, null, 2)}\n`)
  console.log(`rows:                ${rows.length}`)
  console.log(`prose digest:        ${snapshot.prose}`)
  console.log(`residual prose:      ${residual.prose}`)
  console.log(`residual metadata:   ${residual.metadata}`)
  console.log(`rows with bad gloss: ${payload.rows_with_bad_gloss}`)
  for (const word of lexicon) console.log(`  ${word.strongsNumber} head: ${word.head}`)
  console.log(`before:              ${BEFORE_PATH}`)
}

async function after(): Promise<void> {
  const record = JSON.parse(readFileSync(BEFORE_PATH, 'utf8')) as {
    rows: number
    digests: { prose: string; residue: { prose: string; metadata: string } }
    rows_with_bad_gloss: number
    lexicon: Array<{ strongsNumber: string; head: string; partOfSpeech: unknown }>
    targets: ReturnType<typeof targetStates>
  }
  const supabase = client()
  const rows = await allRows(supabase)
  const snapshot = snapshotRows(rows as DigestRow[])
  const residual = residualDigests(rows)
  const lexicon = await lexiconState(supabase)
  const targets = targetStates(rows)
  const badGlossRows = countBeardRows(rows)
  const problems: string[] = []

  if (snapshot.rows !== record.rows) problems.push(`row count moved: ${record.rows} -> ${snapshot.rows}`)
  if (residual.prose !== record.digests.residue.prose) {
    problems.push('residual prose digest moved: a row other than the four targets changed prose')
  }
  if (residual.metadata !== record.digests.residue.metadata) {
    problems.push('residual metadata digest moved: a row other than the four targets changed metadata')
  }
  if (snapshot.prose === record.digests.prose) {
    problems.push('whole-table prose digest did not move; the repair wrote nothing')
  }
  if (badGlossRows !== 0) problems.push(`${badGlossRows} rows still carry the beard gloss`)

  for (const [index, target] of targets.entries()) {
    const original = record.targets[index]
    if (!target.found) {
      problems.push(`${target.reference}: row is missing`)
      continue
    }
    if (target.word_study_count !== original.word_study_count) {
      problems.push(`${target.reference}: the word-study count changed`)
    }
    const beforeStudies = (original.word_studies ?? []) as unknown[]
    const afterStudies = (target.word_studies ?? []) as Array<Record<string, unknown>>
    if (beforeStudies.length !== afterStudies.length) {
      problems.push(`${target.reference}: word study count ${beforeStudies.length} -> ${afterStudies.length}`)
    }
    for (const [position, study] of afterStudies.entries()) {
      const previous = (beforeStudies[position] ?? {}) as Record<string, unknown>
      const expected =
        previous.definition === BAD_GLOSS
          ? { ...previous, definition: GOOD_GLOSS }
          : previous
      if (JSON.stringify(study) !== JSON.stringify(expected)) {
        problems.push(`${target.reference}: wordStudies[${position}] changed beyond the definition`)
      }
      if (study.definition === GOOD_GLOSS && previous.definition !== BAD_GLOSS) {
        problems.push(`${target.reference}: wordStudies[${position}] gained the new gloss from elsewhere`)
      }
    }
    if (JSON.stringify(target.translation) !== JSON.stringify(original.translation)) {
      problems.push(`${target.reference}: translation changed`)
    }
    if (JSON.stringify(target.transliteration) !== JSON.stringify(original.transliteration)) {
      problems.push(`${target.reference}: transliteration changed`)
    }
    if (JSON.stringify(target.original_text) !== JSON.stringify(original.original_text)) {
      problems.push(`${target.reference}: original_text changed`)
    }
    if (JSON.stringify(target.insights) !== JSON.stringify(original.insights)) {
      problems.push(`${target.reference}: insights changed`)
    }
    if (JSON.stringify(target.metadata) !== JSON.stringify(original.metadata)) {
      problems.push(`${target.reference}: metadata changed`)
    }
  }

  const zaqan = lexicon.find((word) => word.strongsNumber === 'H2204')
  const chevel = lexicon.find((word) => word.strongsNumber === 'H2256')
  if (!zaqan) problems.push('H2204 is missing')
  if (!chevel) problems.push('H2256 is missing')
  if (zaqan) {
    if (/beard/i.test(String(zaqan.definition))) problems.push('H2204 still contains the beard gloss')
    if (!/to be old/i.test(String(zaqan.definition))) problems.push('H2204 does not carry the verb sense')
    if (String(zaqan.partOfSpeech) !== 'verb') problems.push(`H2204 part_of_speech is ${String(zaqan.partOfSpeech)}`)
  }
  if (chevel) {
    if (/^Mahalab/i.test(String(chevel.definition))) problems.push('H2256 still leads with Mahalab')
    if (!/cord/i.test(String(chevel.definition))) problems.push('H2256 does not carry the cord sense')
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
    rows_with_bad_gloss_before: record.rows_with_bad_gloss,
    rows_with_bad_gloss_after: badGlossRows,
    lexicon,
    targets,
    problems,
  }

  mkdirSync('docs/audits', { recursive: true })
  writeFileSync(AFTER_PATH, `${JSON.stringify(payload, null, 2)}\n`)

  console.log(`rows:                ${snapshot.rows}`)
  console.log(`prose before:        ${record.digests.prose}`)
  console.log(`prose after:         ${snapshot.prose}`)
  console.log(`residual prose:      ${residual.prose} (${residual.prose === record.digests.residue.prose ? 'unchanged' : 'MOVED'})`)
  console.log(`rows with bad gloss: ${record.rows_with_bad_gloss} -> ${badGlossRows}`)
  for (const word of lexicon) console.log(`  ${word.strongsNumber} head: ${word.head} [${String(word.partOfSpeech)}]`)
  console.log(`after:               ${AFTER_PATH}`)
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
