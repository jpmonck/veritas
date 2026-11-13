/**
 * Record the morphemes of Hebrew occurrence rows that have no direct lexicon
 * link, so an absent gloss is distinguishable from an unimported row.
 *
 * WHAT IT WRITES (and what it does not)
 *
 * It writes `hebrew_occurrence_morphemes` only. It never updates
 * `hebrew_occurrences`, so no `word_index` moves, no row is renumbered and no
 * positioned word is duplicated. The original surface form stays on the
 * occurrence row; the morpheme rows are a child record of that same occurrence.
 *
 * The split comes from the source itself: WLC writes `/` at every morpheme
 * boundary (`ל֖/וֹ`) and names the same morphemes in `morphological_code`
 * (`HR/Sp3ms`). `scripts/lib/hebrew-morphemes.ts` matches those two walks and
 * resolves each component's H90xx candidate against `hebrew_words`. A
 * component that does not resolve is never assigned a number: an unresolved
 * component is stored as `unresolved`, which is a data gap the audit reports,
 * not an absence of meaning.
 *
 * USAGE
 *
 *   npx tsx scripts/backfill-hebrew-morphemes.ts                       # dry run (default)
 *   npx tsx scripts/backfill-hebrew-morphemes.ts --dry-run --limit=100 # dry run, bounded
 *   npx tsx scripts/backfill-hebrew-morphemes.ts --apply --limit=100   # write 100 occurrences
 *   npx tsx scripts/backfill-hebrew-morphemes.ts --apply --all         # write all of them
 *
 * SAFETY
 *
 * - Dry run is the default and writes nothing. `--apply` is required to write.
 *   `--apply` without `--limit` is refused unless `--all` is passed, so an
 *   unbounded write has to be asked for in words.
 * - `--apply` refuses to run until `hebrew_occurrence_morphemes` is readable,
 *   so a missing migration fails with the filename instead of a write error.
 * - Before writing, the script re-reads every occurrence it classified and
 *   aborts if the row disappeared, changed form/morphology, or gained a
 *   `hebrew_word_id` since it was read. It never writes a plan that describes
 *   a row that no longer exists.
 * - Re-running is idempotent: rows are upserted on
 *   `(occurrence_id, morpheme_index)`, and any child row whose index is beyond
 *   the current split is removed, so the same input always leaves the same
 *   child rows. Nothing is deleted before its replacement has been written.
 * - After writing, the child rows are read back and compared with the plan; a
 *   mismatch exits non-zero and says so.
 *
 * Requires `supabase/migrations/20261027100000_hebrew_lexicon_state_and_aramaic_union.sql`
 * to have been applied by hand first.
 */
import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import * as dotenv from 'dotenv'

import {
  classifySplit,
  driftedOccurrences,
  planMorphemeRows,
  splitFusedForm,
  type ClassifiedSplit,
  type MorphemeWriteRow,
  type OccurrenceSnapshot,
} from './lib/hebrew-morphemes'

dotenv.config({ path: '.env.local' })

const PAGE_SIZE = 1000
const WRITE_BATCH = 500
const ID_CHUNK = 200

interface OccurrenceRow extends OccurrenceSnapshot {
  book: string
  chapter: number
  verse: number
  word_index: number | null
}

interface Options {
  apply: boolean
  all: boolean
  limit: number | null
}

const USAGE = `usage: npx tsx scripts/backfill-hebrew-morphemes.ts [--dry-run | --apply] [--limit=N] [--all]

  --dry-run   classify and print, write nothing (the default)
  --apply     write the child rows
  --limit=N   process at most N unlinked occurrences
  --all       allow --apply without --limit (whole 5,951-row scope)`

function parseArgs(argv: readonly string[]): Options {
  let apply = false
  let explicitDryRun = false
  let all = false
  let limit: number | null = null

  for (const arg of argv) {
    if (arg === '--apply') {
      apply = true
    } else if (arg === '--dry-run') {
      explicitDryRun = true
    } else if (arg === '--all') {
      all = true
    } else if (arg.startsWith('--limit=')) {
      const value = arg.slice('--limit='.length)
      limit = Number(value)
      if (!/^\d+$/.test(value) || !Number.isInteger(limit) || limit < 1) {
        throw new Error(`--limit must be a positive integer, got ${JSON.stringify(value)}`)
      }
    } else {
      throw new Error(`unrecognised argument ${JSON.stringify(arg)}\n\n${USAGE}`)
    }
  }

  if (apply && explicitDryRun) {
    throw new Error(`--apply and --dry-run contradict each other\n\n${USAGE}`)
  }
  if (apply && limit === null && !all) {
    throw new Error(
      `refusing an unbounded write: pass --limit=N for a bounded run, or --all to write every ` +
        `unlinked occurrence\n\n${USAGE}`,
    )
  }
  return { apply, all, limit }
}

function client(): SupabaseClient {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? process.env.SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) {
    throw new Error('missing NEXT_PUBLIC_SUPABASE_URL/SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY')
  }
  return createClient(url, key, { auth: { persistSession: false } })
}

async function loadLexicon(
  supabase: SupabaseClient,
  table: 'hebrew_words' | 'aramaic_words',
): Promise<Map<string, string>> {
  const map = new Map<string, string>()
  let after: string | null = null
  for (;;) {
    let request = supabase
      .from(table)
      .select('id,strongs_number')
      .order('id', { ascending: true })
      .limit(PAGE_SIZE)
    if (after) request = request.gt('id', after)
    const { data, error } = await request
    if (error) throw new Error(`${table}: ${error.message}`)
    if (!data?.length) break
    for (const row of data as { id: string; strongs_number: string | null }[]) {
      if (row.strongs_number) map.set(row.strongs_number, row.id)
    }
    if (data.length < PAGE_SIZE) break
    after = (data[data.length - 1] as { id: string }).id
  }
  return map
}

const OCCURRENCE_COLUMNS = 'id,book,chapter,verse,word_index,form,morphological_code,hebrew_word_id'

async function loadUnlinked(supabase: SupabaseClient, limit: number | null): Promise<OccurrenceRow[]> {
  const rows: OccurrenceRow[] = []
  let after: string | null = null
  for (;;) {
    const want = limit === null ? PAGE_SIZE : Math.min(PAGE_SIZE, limit - rows.length)
    if (want <= 0) break
    let request = supabase
      .from('hebrew_occurrences')
      .select(OCCURRENCE_COLUMNS)
      .is('hebrew_word_id', null)
      .order('id', { ascending: true })
      .limit(want)
    if (after) request = request.gt('id', after)
    const { data, error } = await request
    if (error) throw new Error(`hebrew_occurrences: ${error.message}`)
    if (!data?.length) break
    rows.push(...(data as OccurrenceRow[]))
    if (data.length < want) break
    after = (data[data.length - 1] as OccurrenceRow).id
  }
  return rows
}

/** Read the current state of exactly these rows, for the pre-write drift check. */
async function readByIds(
  supabase: SupabaseClient,
  ids: readonly string[],
): Promise<OccurrenceRow[]> {
  const rows: OccurrenceRow[] = []
  for (let i = 0; i < ids.length; i += ID_CHUNK) {
    const chunk = ids.slice(i, i + ID_CHUNK)
    const { data, error } = await supabase
      .from('hebrew_occurrences')
      .select(OCCURRENCE_COLUMNS)
      .in('id', chunk)
    if (error) throw new Error(`re-reading occurrences: ${error.message}`)
    rows.push(...((data ?? []) as OccurrenceRow[]))
  }
  return rows
}

/** Which lexicon convention applies to the row, from its source morphology. */
function lexiconLanguageFor(row: OccurrenceRow): 'hebrew' | 'aramaic' {
  return (row.morphological_code ?? '').trim().startsWith('A') ? 'aramaic' : 'hebrew'
}

function resolveRow(
  row: OccurrenceRow,
  maps: { hebrew: Map<string, string>; aramaic: Map<string, string> },
): ClassifiedSplit {
  const split = splitFusedForm(row.form, row.morphological_code)
  const language = lexiconLanguageFor(row)
  const table = language === 'aramaic' ? maps.aramaic : maps.hebrew
  return classifySplit(split, {
    language,
    resolve: (strongs) => table.get(strongs) ?? null,
  })
}

function summarize(
  rows: readonly OccurrenceRow[],
  classified: Map<string, ClassifiedSplit>,
  plan: readonly MorphemeWriteRow[],
): void {
  const byState = new Map<string, number>()
  const byLanguage = new Map<string, number>()
  const byKind = new Map<string, number>()
  const byMorph = new Map<string, number>()
  const byForm = new Map<string, number>()
  const examples = new Map<string, OccurrenceRow>()

  for (const row of rows) {
    const result = classified.get(row.id)
    if (!result) continue
    const language = lexiconLanguageFor(row)
    byLanguage.set(language, (byLanguage.get(language) ?? 0) + 1)
    byKind.set(result.kind, (byKind.get(result.kind) ?? 0) + 1)
    byState.set(result.state, (byState.get(result.state) ?? 0) + 1)
    if (result.state !== 'morpheme_linked') {
      byMorph.set(
        row.morphological_code ?? '(none)',
        (byMorph.get(row.morphological_code ?? '(none)') ?? 0) + 1,
      )
      byForm.set(row.form, (byForm.get(row.form) ?? 0) + 1)
      if (!examples.has(result.state)) examples.set(result.state, row)
    }
  }

  console.log(`unlinked occurrences classified: ${rows.length}`)
  console.log(`  by source language:  ${[...byLanguage].map(([k, v]) => `${k} ${v}`).join(', ')}`)
  console.log(`  by split kind:       ${[...byKind].map(([k, v]) => `${k} ${v}`).join(', ')}`)
  for (const [state, count] of [...byState].sort((a, b) => b[1] - a[1])) {
    console.log(`  ${state.padEnd(17)} ${count}`)
  }
  console.log(`  child rows to write: ${plan.length}`)
  for (const [state, row] of examples) {
    console.log(
      `  example ${state}: ${row.book} ${row.chapter}:${row.verse}#${row.word_index} ` +
        `"${row.form}" ${row.morphological_code ?? ''}`,
    )
  }
  if (byMorph.size) {
    console.log('  non-morpheme-linked rows by morphology:')
    for (const [morph, count] of [...byMorph].sort((a, b) => b[1] - a[1]).slice(0, 20)) {
      console.log(`    ${String(count).padStart(5)} ${morph}`)
    }
  }
  if (byForm.size) {
    console.log('  most frequent non-morpheme-linked forms:')
    for (const [form, count] of [...byForm].sort((a, b) => b[1] - a[1]).slice(0, 15)) {
      console.log(`    ${String(count).padStart(5)} ${JSON.stringify(form)}`)
    }
  }
}

async function writeMorphemes(
  supabase: SupabaseClient,
  plan: readonly MorphemeWriteRow[],
): Promise<void> {
  for (let i = 0; i < plan.length; i += WRITE_BATCH) {
    const batch = plan.slice(i, i + WRITE_BATCH)
    const { error } = await supabase
      .from('hebrew_occurrence_morphemes')
      .upsert(batch, { onConflict: 'occurrence_id,morpheme_index' })
    if (error) {
      throw new Error(
        `writing morphemes ${i}-${i + batch.length - 1}: ${error.message} ` +
          '(rows already written are upserts of the same plan, so re-running is safe)',
      )
    }
    console.log(`  wrote ${Math.min(i + WRITE_BATCH, plan.length)}/${plan.length} child rows`)
  }
}

/**
 * Remove child rows that the current split no longer produces. Grouped by the
 * highest index in each occurrence's plan, so this is one delete per distinct
 * morpheme count rather than one per occurrence.
 */
async function removeStaleRows(
  supabase: SupabaseClient,
  plan: readonly MorphemeWriteRow[],
): Promise<void> {
  const maxIndex = new Map<string, number>()
  for (const row of plan) {
    maxIndex.set(row.occurrence_id, Math.max(maxIndex.get(row.occurrence_id) ?? 0, row.morpheme_index))
  }
  const byCount = new Map<number, string[]>()
  for (const [id, count] of maxIndex) {
    const ids = byCount.get(count) ?? []
    ids.push(id)
    byCount.set(count, ids)
  }
  for (const [count, ids] of byCount) {
    for (let i = 0; i < ids.length; i += ID_CHUNK) {
      const chunk = ids.slice(i, i + ID_CHUNK)
      const { error } = await supabase
        .from('hebrew_occurrence_morphemes')
        .delete()
        .in('occurrence_id', chunk)
        .gt('morpheme_index', count)
      if (error) throw new Error(`removing stale morphemes: ${error.message}`)
    }
  }
}

/** Read the child rows back and compare them with the plan. */
async function verifyWritten(
  supabase: SupabaseClient,
  plan: readonly MorphemeWriteRow[],
): Promise<void> {
  const expected = new Map(
    plan.map((row) => [
      `${row.occurrence_id}|${row.morpheme_index}`,
      `${row.state}|${row.hebrew_word_id ?? ''}`,
    ]),
  )
  const ids = [...new Set(plan.map((row) => row.occurrence_id))]
  const seen = new Map<string, string>()
  for (let i = 0; i < ids.length; i += ID_CHUNK) {
    const chunk = ids.slice(i, i + ID_CHUNK)
    const { data, error } = await supabase
      .from('hebrew_occurrence_morphemes')
      .select('occurrence_id,morpheme_index,state,hebrew_word_id')
      .in('occurrence_id', chunk)
    if (error) throw new Error(`reading back morphemes: ${error.message}`)
    for (const row of data as {
      occurrence_id: string
      morpheme_index: number
      state: string
      hebrew_word_id: string | null
    }[]) {
      seen.set(
        `${row.occurrence_id}|${row.morpheme_index}`,
        `${row.state}|${row.hebrew_word_id ?? ''}`,
      )
    }
  }

  const missing: string[] = []
  const different: string[] = []
  for (const [key, value] of expected) {
    const stored = seen.get(key)
    if (stored === undefined) missing.push(key)
    else if (stored !== value) different.push(key)
  }
  const extra = [...seen.keys()].filter((key) => !expected.has(key))

  if (missing.length || different.length || extra.length) {
    throw new Error(
      `post-write verification failed: ${missing.length} missing, ${different.length} different, ` +
        `${extra.length} unexpected child row(s); first: ` +
        `${[...missing, ...different, ...extra].slice(0, 5).join(', ')}`,
    )
  }
}

/**
 * Fail before writing when the child table is not there. Without this the first
 * batch fails with a PostgREST "schema cache" message that does not name the
 * migration the operator skipped.
 */
async function assertSchemaApplied(supabase: SupabaseClient): Promise<void> {
  const { error } = await supabase
    .from('hebrew_occurrence_morphemes')
    .select('occurrence_id')
    .limit(1)
  if (error) {
    throw new Error(
      `hebrew_occurrence_morphemes is not readable (${error.message}). Apply ` +
        'supabase/migrations/20261027100000_hebrew_lexicon_state_and_aramaic_union.sql ' +
        'by hand first. Nothing was written.',
    )
  }
}

async function main(): Promise<void> {
  const options = parseArgs(process.argv.slice(2))
  console.log(
    options.apply
      ? `MODE: WRITE (${options.limit === null ? 'whole unlinked scope' : `limit ${options.limit}`})`
      : 'MODE: DRY RUN (no rows will be written)',
  )

  const supabase = client()
  console.log('Loading lexicon maps…')
  const maps = {
    hebrew: await loadLexicon(supabase, 'hebrew_words'),
    aramaic: await loadLexicon(supabase, 'aramaic_words'),
  }
  console.log(`  hebrew_words: ${maps.hebrew.size} Strong's numbers`)
  console.log(`  aramaic_words: ${maps.aramaic.size} Strong's numbers`)

  const rows = await loadUnlinked(supabase, options.limit)
  const classified = new Map<string, ClassifiedSplit>()
  const plan: MorphemeWriteRow[] = []
  for (const row of rows) {
    const result = resolveRow(row, maps)
    classified.set(row.id, result)
    plan.push(...planMorphemeRows(row, result))
  }

  summarize(rows, classified, plan)

  if (!options.apply) {
    console.log('\nDRY RUN — no rows written. Pass --apply --limit=N (or --apply --all) to record them.')
    return
  }

  if (rows.length === 0) {
    console.log('\nNothing to write.')
    return
  }

  await assertSchemaApplied(supabase)

  // Content guard: the plan was computed from a snapshot. If any occurrence
  // changed underneath it, the plan is describing a row that no longer exists.
  console.log('\nRe-reading the classified occurrences before writing…')
  const fresh = await readByIds(
    supabase,
    rows.map((row) => row.id),
  )
  const drifted = driftedOccurrences(rows, fresh)
  if (drifted.length > 0) {
    throw new Error(
      `refusing to write: ${drifted.length} occurrence(s) changed since they were classified ` +
        `(missing, re-formed, re-morphed, or linked). Nothing was written. First: ${drifted
          .slice(0, 5)
          .join(', ')}`,
    )
  }

  console.log(`Writing ${plan.length} child row(s) for ${rows.length} occurrence(s)…`)
  await writeMorphemes(supabase, plan)
  await removeStaleRows(supabase, plan)
  await verifyWritten(supabase, plan)
  console.log('\nDone: child rows written and verified against the plan.')
}

void main().catch((error) => {
  console.error(error instanceof Error ? error.message : error)
  process.exitCode = 1
})
