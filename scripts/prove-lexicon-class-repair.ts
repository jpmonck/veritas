/**
 * Proof for the 2026-11-18 lexicon class closure — the third pass after the
 * H7462 gloss repair.
 *
 * Three lexicon rows are repaired, and 33 `aramaic_words` rows are removed:
 *
 *   H5868 `hebrew_words`  עוֹנָה "iniquities; heat" -> עֲיָם, the number's word
 *        (Strong's/BDB headword), whose only occurrence is Isaiah 11:15
 *        בַּ/עְיָ֣ם. The row had been overwritten from a neighbouring entry.
 *   H1113 `aramaic_words` בִּזְבָּז "spoil, plunder" -> בֵּלְשַׁאצַּר
 *        (Belshazzar). The seven Aramaic occurrences in Daniel 5 and 7 all
 *        write the name; the Hebrew row was already correct.
 *   H783  `aramaic_words` אֲתָה "to come" -> אַרְתַּחְשַׁשְׂתְּא
 *        (Artaxerxes). The six Aramaic occurrences in Ezra all write the name.
 *   33 unattested `aramaic_words` rows: no Aramaic occurrence cites them, and
 *        either their lemma is not any reference headword for the number
 *        (H450 Eliada/Elijah) or the number's Hebrew entry is the same word and
 *        is used in Hebrew verses (H653 אֲפֵלָה). Two are kept because they are
 *        catalog-only Aramaic entries (H1751, H2402): zero Hebrew occurrences
 *        and a reference headword that agrees.
 *
 * The repair is `supabase/migrations/20261118040000_lexicon_class_closure.sql`.
 * This script measures, before and after:
 *
 *   the whole-table prose and metadata digests of `cached_translations` (the
 *   prose digest must not move: no cached row cites these entries), the row
 *   count, the Aramaic census, the three repaired rows in full, and every
 *   deleted row in full so the removal is recoverable from the audit payload.
 *
 * Run:
 *   node --env-file=.env.local node_modules/tsx/dist/cli.mjs \
 *     scripts/prove-lexicon-class-repair.ts --before
 *   (apply the migration)
 *   node --env-file=.env.local node_modules/tsx/dist/cli.mjs \
 *     scripts/prove-lexicon-class-repair.ts --after
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'

import { createClient } from '@supabase/supabase-js'

import { readOnlyClient } from './lib/read-only-client'
import { snapshotRows, type DigestRow } from './lib/cached-prose-digest'

process.env.LOG_LEVEL = process.env.LOG_LEVEL || 'error'

const BEFORE_PATH = 'docs/audits/2026-11-18-lexicon-class-before.json'
const AFTER_PATH = 'docs/audits/2026-11-18-lexicon-class-after.json'
const PAGE = 500
const REQUEST_TIMEOUT_MS = 120_000

const REPAIRED = ['H5868', 'H1113', 'H783'] as const
const KEPT_CATALOG_ONLY = ['H1751', 'H2402'] as const
const EXPECTED_DELETIONS = 33

const WORD_COLUMNS = '*'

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

async function pageRows<T>(
  supabase: ReturnType<typeof client>,
  table: string,
  select: string,
  order: string,
  page = PAGE,
): Promise<T[]> {
  const rows: T[] = []
  for (let from = 0; ; from += page) {
    const { data, error } = await supabase
      .from(table)
      .select(select)
      .order(order, { ascending: true })
      .range(from, from + page - 1)
    if (error) throw new Error(`${table}: ${error.message}`)
    const batch = (data ?? []) as unknown as T[]
    rows.push(...batch)
    if (batch.length < page) break
  }
  return rows
}

async function translationRows(supabase: ReturnType<typeof client>): Promise<Array<DigestRow & { created_at: string }>> {
  return pageRows(
    supabase,
    'cached_translations',
    'id,reference,source_language,ui_language,translation_style,generation_mode,original_text,transliteration,translation,insights,word_studies,metadata,created_at',
    'id',
  )
}

async function aramaicState(supabase: ReturnType<typeof client>) {
  const rows = await pageRows<Record<string, unknown>>(supabase, 'aramaic_words', WORD_COLUMNS, 'strongs_number')
  const citations = await pageRows<{ aramaic_word_id: string | null }>(
    supabase,
    'aramaic_occurrences',
    'aramaic_word_id',
    'id',
  )
  const union = await pageRows<{ strongs_number: string | null }>(
    supabase,
    'aramaic_occurrence_union',
    'strongs_number',
    'occurrence_id',
  )
  const citedById = new Set(citations.map((row) => row.aramaic_word_id).filter(Boolean))
  const citedNumbers = new Set(union.map((row) => row.strongs_number).filter(Boolean))
  const unattested = rows.filter(
    (row) => !citedById.has(String(row.id)) && !citedNumbers.has(String(row.strongs_number)),
  )
  return { rows, unattested }
}

async function wordRows(supabase: ReturnType<typeof client>, table: string, numbers: ReadonlyArray<string>) {
  const rows: Array<Record<string, unknown>> = []
  for (const number of numbers) {
    const { data, error } = await supabase.from(table).select(WORD_COLUMNS).eq('strongs_number', number)
    if (error) throw new Error(`${table}: ${error.message}`)
    rows.push(...((data ?? []) as Array<Record<string, unknown>>))
  }
  return rows
}

/** Cached rows whose prose or metadata names one of the repaired entries. */
function citingRows(
  rows: ReadonlyArray<DigestRow>,
  probes: ReadonlyArray<string>,
): Array<{ id: string; reference: string; probes: string[] }> {
  const found: Array<{ id: string; reference: string; probes: string[] }> = []
  for (const row of rows) {
    const text = `${JSON.stringify(row.word_studies ?? null)} ${JSON.stringify(row.insights ?? null)} ${JSON.stringify(
      row.metadata ?? null,
    )}`
    const hits = probes.filter((probe) => text.includes(probe))
    if (hits.length > 0) found.push({ id: row.id, reference: row.reference, probes: hits })
  }
  return found
}

const PROBES = [
  ...REPAIRED,
  'בִּזְבָּז',
  'אֲתָה',
  'עוֹנָה',
  'spoil, plunder',
  'iniquities; heat',
  'bizbaz',
]

/**
 * The metadata edits this pass makes on purpose: the three verifier-ledger notes
 * that still cited a pre-repair transliteration (`beteqedharoim` for H7462,
 * `bizbaz` for H1113). Each pair is a unique exact substring of that row's
 * metadata, so it can be inverted to rebuild the pre-repair document.
 *
 * The proof is that inverting them and re-hashing the whole table reproduces
 * the stored before-digest: no other row's metadata moved, and inside these
 * three rows nothing but these spans changed — not grade, not checked/matched,
 * not the claim count.
 */
const NOTE_REWRITES: ReadonlyArray<{ id: string; reference: string; stale: string; repaired: string }> = [
  {
    id: 'c950527c-d0ad-4fb2-b3ef-6f557fd12d33',
    reference: 'Micah 5:6',
    repaired: '(raah, wrau)',
    stale: '(beteqedharoim, wrau)',
  },
  {
    id: 'ceea9114-727b-4b91-8961-84f688fae14f',
    reference: 'Psalms 80:13',
    repaired: '(raah, yirenna)',
    stale: '(beteqedharoim, yirenna)',
  },
  {
    id: '20882d0a-ee77-4cdf-8f03-ef06cb66800e',
    reference: 'Daniel 5:30',
    repaired: '(beleshatstsar, belsassar)',
    stale: '(bizbaz, belsassar)',
  },
]

/** The table as it would hash before the ledger-note rewrite, with nothing else changed. */
function revertedSnapshot(rows: ReadonlyArray<DigestRow>) {
  const restored = rows.map((row) => {
    const rewrite = NOTE_REWRITES.find((candidate) => candidate.id === row.id)
    if (!rewrite) return row
    return {
      ...row,
      metadata: JSON.parse(JSON.stringify(row.metadata ?? null).split(rewrite.repaired).join(rewrite.stale)),
    }
  })
  return snapshotRows(restored)
}

async function before(): Promise<void> {
  const supabase = client()
  const translations = await translationRows(supabase)
  const snapshot = snapshotRows(translations)
  const aramaic = await aramaicState(supabase)

  const payload = {
    generated_at: new Date().toISOString(),
    read_only: true,
    translations: translations.length,
    digests: { prose: snapshot.prose, metadata: snapshot.metadata },
    citing_rows: citingRows(translations, PROBES),
    lexicon: {
      hebrew: await wordRows(supabase, 'hebrew_words', ['H5868']),
      aramaic: await wordRows(supabase, 'aramaic_words', REPAIRED),
    },
    aramaic_words_count: aramaic.rows.length,
    unattested_count: aramaic.unattested.length,
    unattested: aramaic.unattested
      .slice()
      .sort((left, right) => String(left.strongs_number).localeCompare(String(right.strongs_number))),
  }

  mkdirSync('docs/audits', { recursive: true })
  writeFileSync(BEFORE_PATH, `${JSON.stringify(payload, null, 2)}\n`)

  console.log(`translations:      ${translations.length}`)
  console.log(`prose digest:      ${snapshot.prose}`)
  console.log(`metadata digest:   ${snapshot.metadata}`)
  console.log(`citing rows:       ${payload.citing_rows.length}`)
  console.log(`aramaic words:     ${aramaic.rows.length}`)
  console.log(`unattested:        ${aramaic.unattested.length}`)
  for (const row of payload.lexicon.hebrew) console.log(`  H5868 ${String(row.lemma)} (${String(row.part_of_speech)})`)
  for (const row of payload.lexicon.aramaic) console.log(`  ${String(row.strongs_number)} ${String(row.lemma)}`)
  console.log(`before:            ${BEFORE_PATH}`)
}

interface BeforePayload {
  translations: number
  digests: { prose: string; metadata: string }
  citing_rows: Array<{ id: string; reference: string; probes: string[] }>
  lexicon: { hebrew: Array<Record<string, unknown>>; aramaic: Array<Record<string, unknown>> }
  aramaic_words_count: number
  unattested_count: number
  unattested: Array<Record<string, unknown>>
}

async function after(): Promise<void> {
  const record = JSON.parse(readFileSync(BEFORE_PATH, 'utf8')) as BeforePayload
  const supabase = client()
  const translations = await translationRows(supabase)
  const snapshot = snapshotRows(translations)
  const reverted = revertedSnapshot(translations)
  const aramaic = await aramaicState(supabase)
  const hebrew = await wordRows(supabase, 'hebrew_words', ['H5868'])
  const repaired = await wordRows(supabase, 'aramaic_words', REPAIRED)
  const kept = await wordRows(supabase, 'aramaic_words', KEPT_CATALOG_ONLY)

  const problems: string[] = []
  if (translations.length !== record.translations) {
    problems.push(`cached_translations row count moved: ${record.translations} -> ${translations.length}`)
  }
  if (snapshot.prose !== record.digests.prose) {
    problems.push('prose digest moved; the repair must not touch cached prose')
  }
  if (snapshot.metadata !== record.digests.metadata) {
    // Allowed only for the three verifier-ledger notes. Invert them and the whole
    // table must hash back to the stored before-digest, which proves no other
    // row's metadata moved and that these three moved nowhere else.
    if (reverted.metadata !== record.digests.metadata) {
      problems.push(
        `metadata digest moved beyond the three ledger notes: ${record.digests.metadata} -> ${snapshot.metadata}, ` +
          `reverted ${reverted.metadata}`,
      )
    }
  }
  for (const rewrite of NOTE_REWRITES) {
    const row = translations.find((candidate) => candidate.id === rewrite.id)
    if (!row) {
      problems.push(`${rewrite.reference} (${rewrite.id}) is missing from cached_translations`)
      continue
    }
    const text = JSON.stringify(row.metadata ?? null)
    if (!text.includes(rewrite.repaired)) {
      problems.push(`${rewrite.reference} does not carry the repaired citation ${rewrite.repaired}`)
    }
    if (text.includes(rewrite.stale.split(', ')[0].replace('(', ''))) {
      problems.push(`${rewrite.reference} still carries the stale citation ${rewrite.stale}`)
    }
  }
  if (aramaic.rows.length !== record.aramaic_words_count - EXPECTED_DELETIONS) {
    problems.push(
      `aramaic_words count ${aramaic.rows.length}, expected ${record.aramaic_words_count - EXPECTED_DELETIONS}`,
    )
  }
  const survivingNumbers = new Set(aramaic.rows.map((row) => String(row.strongs_number)))
  for (const keptNumber of KEPT_CATALOG_ONLY) {
    if (!survivingNumbers.has(keptNumber)) problems.push(`${keptNumber} was removed but is catalog-only and should stay`)
  }
  for (const deleted of record.unattested) {
    const number = String(deleted.strongs_number)
    if (KEPT_CATALOG_ONLY.includes(number as (typeof KEPT_CATALOG_ONLY)[number])) continue
    if (survivingNumbers.has(number)) problems.push(`${number} should have been removed but is still present`)
  }

  const chisel = hebrew.find((row) => String(row.strongs_number) === 'H5868')
  if (!chisel) problems.push('H5868 is missing from hebrew_words')
  if (chisel) {
    if (String(chisel.lemma) !== 'עֲיָם') problems.push(`H5868 lemma is ${String(chisel.lemma)}`)
    if (String(chisel.definition ?? '').includes('iniquit')) problems.push('H5868 still carries the iniquities gloss')
    if (String(chisel.frequency) !== '1') problems.push(`H5868 frequency is ${String(chisel.frequency)}`)
  }

  for (const number of ['H1113', 'H783'] as const) {
    const row = repaired.find((candidate) => String(candidate.strongs_number) === number)
    if (!row) {
      problems.push(`${number} is missing from aramaic_words`)
      continue
    }
    if (number === 'H1113' && !String(row.lemma).includes('בֵּלְשַׁאצַּר')) {
      problems.push(`H1113 lemma is ${String(row.lemma)}`)
    }
    if (number === 'H783' && !String(row.lemma).includes('אַרְתַּחְשַׁשְׂתְּא')) {
      problems.push(`H783 lemma is ${String(row.lemma)}`)
    }
    if (String(row.part_of_speech) !== 'noun') problems.push(`${number} part_of_speech is ${String(row.part_of_speech)}`)
  }

  const payload = {
    generated_at: new Date().toISOString(),
    read_only: true,
    translations: translations.length,
    digests: {
      prose_before: record.digests.prose,
      prose_after: snapshot.prose,
      metadata_before: record.digests.metadata,
      metadata_after: snapshot.metadata,
      metadata_reverted: reverted.metadata,
    },
    ledger_notes: {
      rewritten: NOTE_REWRITES.map(({ id, reference, stale, repaired }) => ({ id, reference, stale, repaired })),
      metadata_only: true,
    },
    citing_rows_before: record.citing_rows.length,
    aramaic_words: {
      before: record.aramaic_words_count,
      after: aramaic.rows.length,
      removed: record.aramaic_words_count - aramaic.rows.length,
      kept_catalog_only: kept,
    },
    hebrew: { H5868: chisel ?? null },
    repaired,
    problems,
  }

  mkdirSync('docs/audits', { recursive: true })
  writeFileSync(AFTER_PATH, `${JSON.stringify(payload, null, 2)}\n`)

  console.log(`translations:      ${translations.length}`)
  console.log(`prose before:      ${record.digests.prose}`)
  console.log(`prose after:       ${snapshot.prose} (${snapshot.prose === record.digests.prose ? 'unchanged' : 'MOVED'})`)
  console.log(`metadata before:   ${record.digests.metadata}`)
  console.log(`metadata after:    ${snapshot.metadata} (${snapshot.metadata === record.digests.metadata ? 'unchanged' : 'MOVED'})`)
  console.log(
    `metadata revert:   ${reverted.metadata} (${
      reverted.metadata === record.digests.metadata ? 'matches before — only the ledger notes moved' : 'DOES NOT MATCH'
    })`,
  )
  console.log(`aramaic words:     ${record.aramaic_words_count} -> ${aramaic.rows.length}`)
  console.log(`H5868 head:        ${String(chisel?.definition ?? '').split('\n')[0]}`)
  for (const row of repaired) console.log(`  ${String(row.strongs_number)} ${String(row.lemma)}`)
  console.log(`after:             ${AFTER_PATH}`)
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
