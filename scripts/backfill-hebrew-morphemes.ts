/**
 * Record the morphemes of Hebrew occurrence rows, so an absent gloss is
 * distinguishable from an unimported row — and so a fused form shows the parts
 * the source names even when the word itself is linked.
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
 * TWO SCOPES
 *
 * `--scope=unlinked` (default) is the original pass: the 5,951 occurrences with
 * no `hebrew_word_id`, which are almost all bound chains (`וְ֝/ל֗/וֹ`).
 *
 * `--scope=linked` extends the same walk to rows that already carry a lemma,
 * where the source writes one or more inseparable prefixes before the word:
 * `בְּ/רֵאשִׁית` (`HR/Ncfsa`), `הַ/שָּׁמַיִם` (`HTd/Ncmpa`). The stem is not
 * numbered from its surface — it is the occurrence's own `hebrew_word_id`. A
 * shape this pass cannot pin down is `deferred` and writes nothing: a row is
 * only written when every part resolved and the parts reconstruct the form
 * exactly. See `deferReason` output for what was declined and why.
 *
 * USAGE
 *
 *   npx tsx scripts/backfill-hebrew-morphemes.ts                       # dry run (default)
 *   npx tsx scripts/backfill-hebrew-morphemes.ts --dry-run --limit=100 # dry run, bounded
 *   npx tsx scripts/backfill-hebrew-morphemes.ts --apply --limit=100   # write 100 occurrences
 *   npx tsx scripts/backfill-hebrew-morphemes.ts --apply --all         # write all of them
 *   npx tsx scripts/backfill-hebrew-morphemes.ts --scope=linked --book=Genesis --chapter=1
 *   npx tsx scripts/backfill-hebrew-morphemes.ts --scope=linked --book=Genesis --apply
 *
 * SAFETY
 *
 * - Dry run is the default and writes nothing. `--apply` is required to write.
 *   `--apply` without a bound (`--limit`, `--all`, `--book`) is refused, so an
 *   unbounded write has to be asked for in words.
 * - `--apply` refuses to run until `hebrew_occurrence_morphemes` is readable,
 *   so a missing migration fails with the filename instead of a write error.
 * - Before writing, the script re-reads every occurrence it classified and
 *   aborts if the row disappeared, changed form/morphology, or changed link
 *   since it was read. It never writes a plan that describes a row that no
 *   longer exists.
 * - Before writing, every part list is checked against the stored form: the
 *   surfaces must join back to exactly that form. Any row that fails is
 *   reported and the run aborts un-written.
 * - Re-running is idempotent: rows are upserted on
 *   `(occurrence_id, morpheme_index)`, and any child row whose index is beyond
 *   the current split is removed, so the same input always leaves the same
 *   child rows. Nothing is deleted before its replacement has been written.
 * - A bounded run advances. The `unlinked` selection excludes every occurrence
 *   that already has child rows, and the parent's `hebrew_word_id` is never
 *   written, so `--limit=N` run twice classifies two different slices instead
 *   of re-selecting the first N forever. On a complete corpus the same command
 *   reports nothing left to do. The `linked` selection is unchanged: it is a
 *   census whose writable class was drained by `--all`, and the rest of that
 *   scope is `deferred` by design (no child rows are ever written for it).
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
  hebrewConsonants,
  planMorphemeRows,
  reconstructsForm,
  selectUncoveredOccurrences,
  splitFusedForm,
  type ClassifiedSplit,
  type FusedSplit,
  type MorphemeWriteRow,
  type OccurrenceSnapshot,
} from './lib/hebrew-morphemes'

dotenv.config({ path: '.env.local' })

const PAGE_SIZE = 1000
const WRITE_BATCH = 500
const ID_CHUNK = 200

interface LexiconLink {
  lemma?: string | null
  strongs_number?: string | null
}

interface OccurrenceRow extends OccurrenceSnapshot {
  book: string
  chapter: number
  verse: number
  word_index: number | null
  hebrew_words?: LexiconLink | LexiconLink[] | null
  /**
   * Embedded child rows, selected only for the `unlinked` pass so the server
   * can return parents with none (`hebrew_occurrence_morphemes=is.null`) and
   * the client can re-check the row before classifying it.
   */
  hebrew_occurrence_morphemes?: { occurrence_id: string }[] | null
}

type Scope = 'unlinked' | 'linked'

interface Options {
  apply: boolean
  all: boolean
  limit: number | null
  scope: Scope
  book: string | null
  chapter: number | null
}

const USAGE = `usage: npx tsx scripts/backfill-hebrew-morphemes.ts [--dry-run | --apply] [--scope=unlinked|linked] [--limit=N] [--all] [--book=NAME] [--chapter=N]

  --dry-run       classify and print, write nothing (the default)
  --apply         write the child rows
  --scope=unlinked  occurrences with no hebrew_word_id (the default; 5,951 rows)
  --scope=linked    occurrences that already carry a lemma; only the shapes whose
                    prefixes and stem both resolve are written
  --limit=N       process at most N occurrences that have no morpheme rows yet (by id)
  --all           allow --apply without another bound
  --book=NAME     restrict to one book (Genesis)
  --chapter=N     restrict to one chapter (requires --book)`

function parseArgs(argv: readonly string[]): Options {
  let apply = false
  let explicitDryRun = false
  let all = false
  let limit: number | null = null
  let scope: Scope = 'unlinked'
  let book: string | null = null
  let chapter: number | null = null

  for (const arg of argv) {
    if (arg === '--apply') {
      apply = true
    } else if (arg === '--dry-run') {
      explicitDryRun = true
    } else if (arg === '--all') {
      all = true
    } else if (arg.startsWith('--scope=')) {
      const value = arg.slice('--scope='.length)
      if (value !== 'unlinked' && value !== 'linked') {
        throw new Error(`--scope must be unlinked or linked, got ${JSON.stringify(value)}\n\n${USAGE}`)
      }
      scope = value
    } else if (arg.startsWith('--book=')) {
      const value = arg.slice('--book='.length).trim()
      if (!value) throw new Error(`--book needs a name\n\n${USAGE}`)
      book = value
    } else if (arg.startsWith('--chapter=')) {
      const value = arg.slice('--chapter='.length)
      chapter = Number(value)
      if (!/^\d+$/.test(value) || !Number.isInteger(chapter) || chapter < 1) {
        throw new Error(`--chapter must be a positive integer, got ${JSON.stringify(value)}`)
      }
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
  if (chapter !== null && book === null) {
    throw new Error(`--chapter needs --book\n\n${USAGE}`)
  }
  if (apply && limit === null && !all && book === null) {
    throw new Error(
      `refusing an unbounded write: pass --limit=N, --book=NAME, or --all\n\n${USAGE}`,
    )
  }
  return { apply, all, limit, scope, book, chapter }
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

const OCCURRENCE_COLUMNS =
  'id,book,chapter,verse,word_index,form,morphological_code,hebrew_word_id'
/**
 * The child embed is both the selection marker and the client-side guard: a
 * row that already has at least one morpheme row is finished and must not be
 * re-selected by the next bounded run. See `occurrenceHasMorphemeRows`.
 */
const MORPHEME_COVERAGE_EMBED = 'hebrew_occurrence_morphemes(occurrence_id)'
const UNLINKED_COLUMNS = `${OCCURRENCE_COLUMNS},${MORPHEME_COVERAGE_EMBED}`
const LINKED_COLUMNS = `${OCCURRENCE_COLUMNS},hebrew_words(lemma,strongs_number)`

/**
 * Read the occurrences this run will classify.
 *
 * `unlinked` selects `hebrew_word_id is null` AND occurrences that have no
 * child rows yet. The second half is what makes a bounded run advance: the
 * write only creates child rows and leaves the parent's link NULL, so without
 * it `--limit=N` re-selected the same first N forever. The exclusion is done
 * by the server (an embedded `is.null` filter, before LIMIT), so the bound
 * counts unwritten occurrences; every written row, including the six
 * `no_lexicon_entry` components, carries at least one child and drops out.
 *
 * `linked` selects the rows that already carry a lemma and asks for that
 * lemma, because the stem component's identity is the row's own link — the
 * report compares the stem's written consonants with it, and the child row
 * stores the id rather than a number derived from the surface. That scope is a
 * census: it is not filtered on child rows because its writable class was
 * drained by `--all`, and every other row in it is `deferred` by design.
 *
 * `--limit` still means "the first N by id", so a bounded run is reproducible;
 * with the exclusion, the Nth run of the same bound is a different N rows.
 */
async function loadOccurrences(
  supabase: SupabaseClient,
  options: Options,
): Promise<OccurrenceRow[]> {
  const rows: OccurrenceRow[] = []
  let after: string | null = null
  for (;;) {
    const want = options.limit === null ? PAGE_SIZE : Math.min(PAGE_SIZE, options.limit - rows.length)
    if (want <= 0) break
    let request = supabase
      .from('hebrew_occurrences')
      .select(options.scope === 'linked' ? LINKED_COLUMNS : UNLINKED_COLUMNS)
      .order('id', { ascending: true })
      .limit(want)
    request =
      options.scope === 'linked'
        ? request.not('hebrew_word_id', 'is', null)
        : request.is('hebrew_word_id', null).is('hebrew_occurrence_morphemes', null)
    if (options.book !== null) request = request.eq('book', options.book)
    if (options.chapter !== null) request = request.eq('chapter', options.chapter)
    if (after) request = request.gt('id', after)
    // The select embeds a runtime-chosen column list, so the row shape is
    // declared here rather than inferred from the string literal.
    const { data, error } = await request.returns<OccurrenceRow[]>()
    if (error) throw new Error(`hebrew_occurrences: ${error.message}`)
    if (!data?.length) break
    // Defense in depth: if the embedded filter ever stops being applied, a
    // covered row still never reaches the classifier.
    const page =
      options.scope === 'linked'
        ? (data as OccurrenceRow[])
        : selectUncoveredOccurrences(data as OccurrenceRow[])
    rows.push(...page)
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

function linkedWord(row: OccurrenceRow): LexiconLink | null {
  const value = row.hebrew_words
  if (!value) return null
  return Array.isArray(value) ? (value[0] ?? null) : value
}

interface Resolution {
  split: FusedSplit
  classified: ClassifiedSplit
}

/**
 * Classify one row under the run's scope.
 *
 * The linked scope passes the row's own `hebrew_word_id` as the stem's link,
 * so the one component the classifier does not number from a surface is the
 * word the importer already linked. Everything else is the same walk.
 *
 * Both languages resolve against `hebrew_words` — the same table the row's own
 * `hebrew_word_id` points at, which is the Hebrew-and-Chaldee lexicon and the
 * only place the H90xx bound-morpheme series exists. `aramaic_words` is a
 * second, partial lexicon (674 rows) that `hebrew_occurrences` never links
 * into; resolving an A-coded row there is why 97 Aramaic clitic rows could
 * never resolve a component.
 */
function resolveRow(
  row: OccurrenceRow,
  maps: { hebrew: Map<string, string> },
  options: Options,
): Resolution {
  const language = lexiconLanguageFor(row)
  const split = splitFusedForm(
    row.form,
    row.morphological_code,
    options.scope === 'linked' ? { allowLexicalStem: true } : {},
  )
  const classified = classifySplit(split, {
    language,
    resolve: (strongs) => maps.hebrew.get(strongs) ?? null,
    ...(options.scope === 'linked' ? { stemWordId: row.hebrew_word_id } : {}),
  })
  return { split, classified }
}

function summarize(
  rows: readonly OccurrenceRow[],
  resolutions: Map<string, Resolution>,
  plan: readonly MorphemeWriteRow[],
  options: Options,
): void {
  const byState = new Map<string, number>()
  const byLanguage = new Map<string, number>()
  const byKind = new Map<string, number>()
  const byMorph = new Map<string, number>()
  const byForm = new Map<string, number>()
  const byDeferred = new Map<string, number>()
  const deferredExample = new Map<string, OccurrenceRow>()
  const examples = new Map<string, OccurrenceRow>()

  for (const row of rows) {
    const resolution = resolutions.get(row.id)
    if (!resolution) continue
    const result = resolution.classified
    const language = lexiconLanguageFor(row)
    byLanguage.set(language, (byLanguage.get(language) ?? 0) + 1)
    byKind.set(result.kind, (byKind.get(result.kind) ?? 0) + 1)
    if (result.kind === 'deferred') {
      const note = result.note ?? 'unspecified'
      byDeferred.set(note, (byDeferred.get(note) ?? 0) + 1)
      if (!deferredExample.has(note)) deferredExample.set(note, row)
      continue
    }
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

  console.log(`${options.scope} occurrences classified: ${rows.length}`)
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
  if (byDeferred.size) {
    console.log('  deferred shapes (no child rows written, grouped by reason):')
    for (const [note, count] of [...byDeferred].sort((a, b) => b[1] - a[1]).slice(0, 25)) {
      const row = deferredExample.get(note)
      const where = row ? ` — e.g. ${row.book} ${row.chapter}:${row.verse} "${row.form}"` : ''
      console.log(`    ${String(count).padStart(6)} ${note}${where}`)
    }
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
  const bound =
    options.limit !== null
      ? `limit ${options.limit}`
      : options.book !== null
        ? `${options.book}${options.chapter !== null ? ` ${options.chapter}` : ''}`
        : 'whole scope'
  console.log(
    options.apply
      ? `MODE: WRITE (${options.scope} scope, ${bound})`
      : `MODE: DRY RUN (${options.scope} scope, ${bound}; no rows will be written)`,
  )

  const supabase = client()
  // One lexicon map, deliberately: `hebrew_words` is the Hebrew-and-Chaldee
  // table this occurrence table links into, and the only table carrying the
  // H90xx bound-morpheme series. `aramaic_words` belongs to `aramaic_occurrences`
  // and would leave every A-coded morpheme unresolved.
  console.log('Loading lexicon map…')
  const maps = {
    hebrew: await loadLexicon(supabase, 'hebrew_words'),
  }
  console.log(`  hebrew_words: ${maps.hebrew.size} Strong's numbers`)

  const rows = await loadOccurrences(supabase, options)
  if (rows.length === 0) {
    console.log(
      options.scope === 'unlinked'
        ? '\nNothing remains: every unlinked occurrence already has morpheme rows.'
        : '\nNothing to classify: no occurrence matches this selection.',
    )
    return
  }
  const resolutions = new Map<string, Resolution>()
  const plan: MorphemeWriteRow[] = []
  const boundaryFailures: string[] = []
  let stemLemmaSame = 0
  let stemLemmaDiffer = 0
  const stemLemmaExamples: string[] = []
  for (const row of rows) {
    const resolution = resolveRow(row, maps, options)
    resolutions.set(row.id, resolution)
    const { classified, split } = resolution

    if (options.scope === 'linked') {
      // A linked occurrence whose split is not fully determined writes nothing:
      // its head word already answers for the word, so a partial or guessed
      // part list would only add a claim the source does not support.
      if (classified.state !== 'morpheme_linked' || split.stemIndex === undefined) continue
      if (!reconstructsForm(classified.components, row.form)) {
        boundaryFailures.push(
          `${row.book} ${row.chapter}:${row.verse}#${row.word_index} "${row.form}" ` +
            `${row.morphological_code ?? ''} -> ${classified.components.map((c) => c.surface).join('/')}`,
        )
        continue
      }
      const stem = classified.components.find((component) => component.index === split.stemIndex)
      const lemma = linkedWord(row)?.lemma ?? null
      if (stem && lemma) {
        if (hebrewConsonants(stem.surface) === hebrewConsonants(lemma)) {
          stemLemmaSame += 1
        } else {
          // The written stem and the linked lemma are different words (an
          // inflection, or a mislink). The boundary is still exact, so this is
          // recorded as a count rather than a rejection; a mislink belongs to
          // the lexicon repair, not to this pass.
          stemLemmaDiffer += 1
          if (stemLemmaExamples.length < 5) {
            stemLemmaExamples.push(
              `${row.book} ${row.chapter}:${row.verse} "${stem.surface}" vs lemma ${JSON.stringify(lemma)}`,
            )
          }
        }
      }
      plan.push(...planMorphemeRows(row, classified))
      continue
    }

    plan.push(...planMorphemeRows(row, classified))
  }

  summarize(rows, resolutions, plan, options)
  const covering = new Set(plan.map((row) => row.occurrence_id)).size
  console.log(`  occurrences receiving child rows: ${covering}`)
  if (options.scope === 'linked') {
    console.log(`  stem consonants equal the linked lemma: ${stemLemmaSame}`)
    console.log(`  stem consonants differ from the linked lemma: ${stemLemmaDiffer}`)
    for (const example of stemLemmaExamples) console.log(`    e.g. ${example}`)
  }

  if (boundaryFailures.length > 0) {
    console.error('\nBOUNDARY FAILURES — parts do not reconstruct the stored form:')
    for (const failure of boundaryFailures.slice(0, 20)) console.error(`  ${failure}`)
    throw new Error(
      `${boundaryFailures.length} row(s) produced a part list that does not sum to the form. ` +
        'Nothing was written; a boundary error is worse than no boundary.',
    )
  }

  if (!options.apply) {
    console.log(
      '\nDRY RUN — no rows written. Pass --apply with --limit=N, --book=NAME, or --all to record them.',
    )
    return
  }

  if (rows.length === 0) {
    console.log('\nNothing to write.')
    return
  }

  await assertSchemaApplied(supabase)

  const plannedIds = [...new Set(plan.map((row) => row.occurrence_id))]
  const plannedRows = rows.filter((row) => plannedIds.includes(row.id))

  // Content guard: the plan was computed from a snapshot. If any occurrence
  // changed underneath it, the plan is describing a row that no longer exists.
  console.log('\nRe-reading the classified occurrences before writing…')
  const fresh = await readByIds(supabase, plannedIds)
  const drifted = driftedOccurrences(plannedRows, fresh, {
    expect: options.scope === 'linked' ? 'linked' : 'unlinked',
  })
  if (drifted.length > 0) {
    throw new Error(
      `refusing to write: ${drifted.length} occurrence(s) changed since they were classified ` +
        `(missing, re-formed, re-morphed, or linked). Nothing was written. First: ${drifted
          .slice(0, 5)
          .join(', ')}`,
    )
  }

  console.log(`Writing ${plan.length} child row(s) for ${plannedIds.length} occurrence(s)…`)
  await writeMorphemes(supabase, plan)
  await removeStaleRows(supabase, plan)
  await verifyWritten(supabase, plan)
  console.log('\nDone: child rows written and verified against the plan.')
}

void main().catch((error) => {
  console.error(error instanceof Error ? error.message : error)
  process.exitCode = 1
})
