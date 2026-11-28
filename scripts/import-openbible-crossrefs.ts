/**
 * Import the OpenBible.info cross-reference dataset into `cross_references`.
 *
 *   npx tsx scripts/import-openbible-crossrefs.ts             # dry run
 *   npx tsx scripts/import-openbible-crossrefs.ts --apply     # write
 *   npx tsx scripts/import-openbible-crossrefs.ts --apply --limit=2000
 *
 * WHY THIS EXISTS
 *
 * `api.openbible.info` is a dead host (`NXDOMAIN`, measured 2026-11-28), so the
 * former per-request fetch in `findComprehensiveCrossReferences` could only
 * return zero rows. The published dataset behind that API is still served:
 *
 *   https://a.openbible.info/data/cross-references.zip
 *   https://www.openbible.info/labs/cross-references/
 *
 * Measured 2026-11-28: the ZIP is 1,984,079 bytes and contains
 * `cross_references.txt`, 8,303,556 bytes, header + 344,799 data rows. The
 * header is `From Verse<TAB>To Verse<TAB>Votes<TAB>#www.openbible.info CC-BY
 * 2026-11-23`; the four columns mean the download is a votes-based compilation,
 * not a typed connection graph.
 *
 * LICENCE AND ATTRIBUTION
 *
 * The publisher states that all content is licensed under Creative Commons
 * Attribution 4.0, and the file header repeats `CC-BY`. The attribution text
 * lives in `lib/data/cross-reference-sources.ts` and is rendered on `/credits`.
 * Imported rows are stored with `source = 'openbible'` — never
 * `api_generated` — because they are a published compilation, not model
 * output. They stay `verified = false`: being published is not the same as
 * having been checked against this corpus, and the table's `verified` flag
 * means the latter.
 *
 * NORMALISATION
 *
 * Source references are always single verses (`Gen.1.1`). A target is either a
 * single verse (`Rom.1.19`) or a same-chapter range (`Rom.1.19-Rom.1.20`),
 * and both are stored in the app's convention:
 *
 *   Gen.1.1                 -> Genesis 1:1
 *   Rom.1.19-Rom.1.20       -> Romans 1:19-20
 *
 * Ranges are KEPT, not expanded. `isResolvableVerseReference` accepts
 * `Book c:v-v`, and the chapter lookup (`like 'Book c:%'`) matches them, so a
 * stored range is a link the reader can follow. Cross-chapter and cross-book
 * ranges (655 rows, 0.19%) cannot be represented that way; they are dropped
 * rather than rewritten, because splitting a passage into its verses would
 * multiply rows and let one annotation fill the six-slot reader cap.
 *
 * The dataset does not classify connections (quotation/allusion/thematic), so
 * every imported row is stored as `thematic`. The `Votes` column is mapped to
 * the app's trichotomy by a documented threshold:
 *
 *   votes >= 50   -> strong
 *   5..49         -> moderate
 *   1..4          -> weak
 *   votes <= 0    -> dropped (the community's net vote is not a recommendation)
 *
 * The raw vote count is retained in `notes` (`OpenBible.info votes=N`) so the
 * threshold can be revisited without re-reading the archive.
 *
 * IDEMPOTENCE
 *
 * Rows are upserted on the existing
 * `UNIQUE (source_reference, target_reference, connection_type)` constraint in
 * batches of 500. Before writing, the script reads every row whose source is
 * not `openbible` (the 478 pre-existing rows on the first run) and skips a
 * candidate when that row is verified or ranks better by
 * `orderCrossReferences` (verified > strong > moderate > weak). A candidate
 * that is equal or better replaces only provenance and strength: the old
 * row's `source_text`/`target_text` are preserved. Re-running an unchanged
 * archive writes the same values.
 *
 * ORDER OF OPERATIONS
 *
 *   1. Run this script with `--apply`.
 *   2. Read the census it prints and the queries in docs/OPENBIBLE-CROSSREFS.md.
 */
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync } from 'node:fs'
import { writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { canonicalBookKey } from '../lib/bible/verse-text'
import { expectedVerseCount } from '../lib/bible/chapter-verse-counts'
import { OPENBIBLE_CROSS_REFERENCE_SOURCE } from '../lib/data/cross-reference-sources'

const CACHE_DIR = fileURLToPath(new URL('../data/openbible-cache/', import.meta.url))
const ZIP_PATH = `${CACHE_DIR}cross-references.zip`
const TEXT_PATH = `${CACHE_DIR}cross_references.txt`
const MIN_ZIP_BYTES = 1_500_000
const MIN_TEXT_BYTES = 8_000_000
const BATCH_SIZE = 500
const CONNECTION_TYPE = 'thematic' as const

/** OSIS book abbreviations used by the archive, mapped to this app's names. */
export const OPENBIBLE_BOOKS: Readonly<Record<string, string>> = {
  Gen: 'Genesis',
  Exod: 'Exodus',
  Lev: 'Leviticus',
  Num: 'Numbers',
  Deut: 'Deuteronomy',
  Josh: 'Joshua',
  Judg: 'Judges',
  Ruth: 'Ruth',
  '1Sam': '1 Samuel',
  '2Sam': '2 Samuel',
  '1Kgs': '1 Kings',
  '2Kgs': '2 Kings',
  '1Chr': '1 Chronicles',
  '2Chr': '2 Chronicles',
  Ezra: 'Ezra',
  Neh: 'Nehemiah',
  Esth: 'Esther',
  Job: 'Job',
  Ps: 'Psalms',
  Prov: 'Proverbs',
  Eccl: 'Ecclesiastes',
  Song: 'Song of Songs',
  Isa: 'Isaiah',
  Jer: 'Jeremiah',
  Lam: 'Lamentations',
  Ezek: 'Ezekiel',
  Dan: 'Daniel',
  Hos: 'Hosea',
  Joel: 'Joel',
  Amos: 'Amos',
  Obad: 'Obadiah',
  Jonah: 'Jonah',
  Mic: 'Micah',
  Nah: 'Nahum',
  Hab: 'Habakkuk',
  Zeph: 'Zephaniah',
  Hag: 'Haggai',
  Zech: 'Zechariah',
  Mal: 'Malachi',
  Matt: 'Matthew',
  Mark: 'Mark',
  Luke: 'Luke',
  John: 'John',
  Acts: 'Acts',
  Rom: 'Romans',
  '1Cor': '1 Corinthians',
  '2Cor': '2 Corinthians',
  Gal: 'Galatians',
  Eph: 'Ephesians',
  Phil: 'Philippians',
  Col: 'Colossians',
  '1Thess': '1 Thessalonians',
  '2Thess': '2 Thessalonians',
  '1Tim': '1 Timothy',
  '2Tim': '2 Timothy',
  Titus: 'Titus',
  Phlm: 'Philemon',
  Heb: 'Hebrews',
  Jas: 'James',
  '1Pet': '1 Peter',
  '2Pet': '2 Peter',
  '1John': '1 John',
  '2John': '2 John',
  '3John': '3 John',
  Jude: 'Jude',
  Rev: 'Revelation',
}

export type CrossReferenceStrength = 'strong' | 'moderate' | 'weak'

export interface RawOpenBibleRow {
  from: string
  to: string
  votes: number
}

export interface NormalisedOpenBibleRow {
  source_reference: string
  target_reference: string
  connection_type: typeof CONNECTION_TYPE
  strength: CrossReferenceStrength
  votes: number
}

export interface NormaliseStats {
  /** Data rows read after the header. */
  raw: number
  malformed: number
  droppedVotes: number
  droppedSource: number
  droppedTarget: number
  droppedCrossChapter: number
  /** Candidates collapsed because normalisation produced the same key twice. */
  collapsed: number
  kept: number
  byStrength: Record<CrossReferenceStrength, number>
  /** A few rejected lines, for the dry-run report. */
  droppedSamples: string[]
}

interface Endpoint {
  book: string
  chapter: number
  verse: number
}

const STRENGTH_RANK: Record<CrossReferenceStrength, number> = {
  strong: 0,
  moderate: 1,
  weak: 2,
}

/**
 * Map the archive's community vote count onto the app's three strengths.
 * `null` means the row should not be imported: zero and negative net votes are
 * the community declining the link, not a weak recommendation.
 */
export function strengthFromVotes(votes: number): CrossReferenceStrength | null {
  if (!Number.isFinite(votes) || votes <= 0) return null
  if (votes >= 50) return 'strong'
  if (votes >= 5) return 'moderate'
  return 'weak'
}

function parseEndpoint(value: string): Endpoint | null {
  const match = value.trim().match(/^([1-3]?[A-Za-z]+)\.(\d+)\.(\d+)$/)
  if (!match) return null
  const book = OPENBIBLE_BOOKS[match[1]!]
  if (!book) return null
  const chapter = Number(match[2])
  const verse = Number(match[3])
  if (!Number.isInteger(chapter) || chapter < 1) return null
  if (!Number.isInteger(verse) || verse < 1) return null
  return { book, chapter, verse }
}

/** True when the endpoint names a verse slot the Protestant canon prints. */
function endpointExists(endpoint: Endpoint): boolean {
  const count = expectedVerseCount(canonicalBookKey(endpoint.book), endpoint.chapter)
  return count !== null && endpoint.verse <= count
}

function formatEndpoint(endpoint: Endpoint): string {
  return `${endpoint.book} ${endpoint.chapter}:${endpoint.verse}`
}

/** Parse one archive line into its three written columns. */
export function parseOpenBibleLine(line: string): RawOpenBibleRow | null {
  const fields = line.replace(/\r$/, '').split('\t')
  if (fields.length < 3) return null
  const from = fields[0]?.trim()
  const to = fields[1]?.trim()
  const votes = Number.parseInt(fields[2] ?? '', 10)
  if (!from || !to || !Number.isInteger(votes)) return null
  return { from, to, votes }
}

/**
 * Normalise one raw row, or return the reason it cannot be stored. The reason
 * is stable so the dry-run report can count each class.
 */
export function normaliseOpenBibleRow(
  row: RawOpenBibleRow,
):
  | { ok: true; row: NormalisedOpenBibleRow }
  | { ok: false; reason: 'votes' | 'source' | 'target' | 'cross-chapter' } {
  const strength = strengthFromVotes(row.votes)
  if (!strength) return { ok: false, reason: 'votes' }

  const source = parseEndpoint(row.from)
  if (!source || !endpointExists(source)) return { ok: false, reason: 'source' }

  const parts = row.to.split('-')
  if (parts.length > 2) return { ok: false, reason: 'target' }
  const first = parseEndpoint(parts[0] ?? '')
  if (!first || !endpointExists(first)) return { ok: false, reason: 'target' }

  if (parts.length === 1) {
    return {
      ok: true,
      row: {
        source_reference: formatEndpoint(source),
        target_reference: formatEndpoint(first),
        connection_type: CONNECTION_TYPE,
        strength,
        votes: row.votes,
      },
    }
  }

  const last = parseEndpoint(parts[1] ?? '')
  if (!last || !endpointExists(last)) {
    return { ok: false, reason: 'target' }
  }
  if (first.book !== last.book || first.chapter !== last.chapter) {
    return { ok: false, reason: 'cross-chapter' }
  }
  if (last.verse < first.verse) {
    return { ok: false, reason: 'target' }
  }

  return {
    ok: true,
    row: {
      source_reference: formatEndpoint(source),
      target_reference: `${first.book} ${first.chapter}:${first.verse}-${last.verse}`,
      connection_type: CONNECTION_TYPE,
      strength,
      votes: row.votes,
    },
  }
}

/** Normalise a whole archive, collapsing duplicate constrained keys. */
export function normaliseOpenBibleText(text: string): {
  rows: NormalisedOpenBibleRow[]
  stats: NormaliseStats
} {
  const stats: NormaliseStats = {
    raw: 0,
    malformed: 0,
    droppedVotes: 0,
    droppedSource: 0,
    droppedTarget: 0,
    droppedCrossChapter: 0,
    collapsed: 0,
    kept: 0,
    byStrength: { strong: 0, moderate: 0, weak: 0 },
    droppedSamples: [],
  }

  const byKey = new Map<string, NormalisedOpenBibleRow>()
  const order: string[] = []

  for (const line of text.split('\n')) {
    if (!line.trim()) continue
    if (line.startsWith('From Verse\t')) continue

    const raw = parseOpenBibleLine(line)
    if (!raw) {
      stats.malformed += 1
      if (stats.droppedSamples.length < 5) stats.droppedSamples.push(line.slice(0, 120))
      continue
    }
    stats.raw += 1

    const result = normaliseOpenBibleRow(raw)
    if (!result.ok) {
      if (result.reason === 'votes') stats.droppedVotes += 1
      else if (result.reason === 'source') stats.droppedSource += 1
      else if (result.reason === 'target') stats.droppedTarget += 1
      else stats.droppedCrossChapter += 1
      if (stats.droppedSamples.length < 5) stats.droppedSamples.push(line.slice(0, 120))
      continue
    }

    const key = `${result.row.source_reference}\u0000${result.row.target_reference}`
    const existing = byKey.get(key)
    if (existing) {
      stats.collapsed += 1
      if (result.row.votes > existing.votes) byKey.set(key, result.row)
      continue
    }
    byKey.set(key, result.row)
    order.push(key)
  }

  for (const key of order) {
    const row = byKey.get(key)!
    stats.byStrength[row.strength] += 1
    stats.kept += 1
  }

  return { rows: order.map((key) => byKey.get(key)!), stats }
}

function loadEnv(): void {
  for (const line of readFileSync(new URL('../.env.local', import.meta.url), 'utf8').split('\n')) {
    const match = line.match(/^([A-Z0-9_]+)=(.*)$/)
    if (!match || process.env[match[1]!]) continue
    process.env[match[1]!] = match[2]!.replace(/^['"]|['"]$/g, '')
  }
}

async function loadArchiveText(): Promise<string> {
  if (existsSync(TEXT_PATH) && readFileSync(TEXT_PATH).length >= MIN_TEXT_BYTES) {
    return readFileSync(TEXT_PATH, 'utf8')
  }
  mkdirSync(CACHE_DIR, { recursive: true })
  if (!existsSync(ZIP_PATH)) {
    const response = await fetch(OPENBIBLE_CROSS_REFERENCE_SOURCE.downloadUrl)
    if (!response.ok) {
      throw new Error(`Download failed: ${response.status} ${response.statusText}`)
    }
    const bytes = Buffer.from(await response.arrayBuffer())
    if (bytes.length < MIN_ZIP_BYTES) throw new Error(`Downloaded ZIP is only ${bytes.length} bytes`)
    await writeFile(ZIP_PATH, bytes)
  }
  const text = execFileSync('unzip', ['-p', ZIP_PATH, 'cross_references.txt'], {
    maxBuffer: 64 * 1024 * 1024,
  }).toString('utf8')
  if (text.length < MIN_TEXT_BYTES) throw new Error(`Extracted text is only ${text.length} bytes`)
  await writeFile(TEXT_PATH, text)
  return text
}

interface ExistingRow {
  source_reference: string
  target_reference: string
  connection_type: string
  strength: string
  source: string
  verified: boolean | null
  source_text: string | null
  target_text: string | null
}

function constrainedKey(source: string, target: string, connectionType: string): string {
  return `${source}\u0000${target}\u0000${connectionType}`
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

/**
 * One idempotent batch with bounded retries. A dropped connection is not a
 * reason to abandon 340k rows: the same upsert can be replayed safely, so a
 * transient failure backs off and retries before it is reported.
 */
async function upsertBatch(
  client: SupabaseClient,
  batch: ReadonlyArray<Record<string, unknown>>,
  batchNumber: number,
): Promise<void> {
  let lastError: unknown = null
  for (let attempt = 0; attempt < 4; attempt += 1) {
    try {
      const { error } = await client.from('cross_references').upsert(batch, {
        onConflict: 'source_reference,target_reference,connection_type',
        ignoreDuplicates: false,
      })
      if (!error) return
      lastError = error
    } catch (error) {
      lastError = error
    }
    await sleep(1000 * 2 ** attempt)
  }
  const detail = lastError instanceof Error ? lastError.message : String(lastError)
  throw new Error(`Batch ${batchNumber} failed after 4 attempts: ${detail}`)
}

/** Read every row whose provenance is not this dataset. Bounded and paginated. */
async function readNonOpenBibleRows(
  client: SupabaseClient,
): Promise<Map<string, ExistingRow>> {
  const rows = new Map<string, ExistingRow>()
  const pageSize = 1000
  for (let from = 0; ; from += pageSize) {
    const { data, error } = await client
      .from('cross_references')
      .select(
        'source_reference, target_reference, connection_type, strength, source, verified, source_text, target_text',
      )
      .neq('source', OPENBIBLE_CROSS_REFERENCE_SOURCE.id)
      .range(from, from + pageSize - 1)
    if (error) throw new Error(`Existing-row read failed: ${error.message}`)
    if (!data || data.length === 0) break
    for (const row of data as ExistingRow[]) {
      rows.set(constrainedKey(row.source_reference, row.target_reference, row.connection_type), row)
    }
    if (data.length < pageSize) break
  }
  return rows
}

async function tableCount(client: SupabaseClient): Promise<number> {
  const { count, error } = await client
    .from('cross_references')
    .select('id', { count: 'exact', head: true })
  if (error) throw new Error(`Table count failed: ${error.message}`)
  return count ?? 0
}

async function main(): Promise<void> {
  const apply = process.argv.includes('--apply')
  const limitArg = process.argv.find((arg) => arg.startsWith('--limit='))
  const limit = limitArg ? Number.parseInt(limitArg.split('=')[1] ?? '', 10) : null

  const text = await loadArchiveText()
  const { rows, stats } = normaliseOpenBibleText(text)
  const candidates = limit && Number.isInteger(limit) && limit > 0 ? rows.slice(0, limit) : rows

  console.log('OpenBible.info cross-reference import')
  console.log(`  source      ${OPENBIBLE_CROSS_REFERENCE_SOURCE.downloadUrl}`)
  console.log(`  licence     ${OPENBIBLE_CROSS_REFERENCE_SOURCE.licence}`)
  console.log(`  archive     ${text.length} bytes of text`)
  console.log(`  raw rows    ${stats.raw}`)
  console.log(`  kept        ${stats.kept} (${((stats.kept / Math.max(1, stats.raw)) * 100).toFixed(3)}%)`)
  console.log(
    `  dropped     votes<=0 ${stats.droppedVotes}, source ${stats.droppedSource}, target ${stats.droppedTarget}, cross-chapter ${stats.droppedCrossChapter}, malformed ${stats.malformed}, collapsed ${stats.collapsed}`,
  )
  console.log(
    `  strength    strong ${stats.byStrength.strong}, moderate ${stats.byStrength.moderate}, weak ${stats.byStrength.weak}`,
  )
  console.log(`  batch size  ${BATCH_SIZE}${limit ? ` (limited to ${candidates.length} rows)` : ''}`)
  if (stats.droppedSamples.length > 0) {
    console.log('  samples     ' + stats.droppedSamples.join(' ; '))
  }

  if (!apply) {
    console.log('\nDry run. Re-run with --apply to write.')
    return
  }

  loadEnv()
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !serviceKey) {
    throw new Error('NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are required for --apply')
  }

  const client = createClient(url, serviceKey, { auth: { persistSession: false } })
  const existing = await readNonOpenBibleRows(client)
  const before = await tableCount(client)

  let skippedExistingBetter = 0
  let preservedText = 0
  let updatedExisting = 0
  const toWrite: Array<{
    source_reference: string
    target_reference: string
    connection_type: string
    strength: string
    source: string
    source_text: string | null
    target_text: string | null
    notes: string
    verified: boolean
  }> = []

  for (const row of candidates) {
    const conflictKey = constrainedKey(row.source_reference, row.target_reference, row.connection_type)
    const prior = existing.get(conflictKey)
    if (prior) {
      if (prior.verified === true || STRENGTH_RANK[prior.strength as CrossReferenceStrength] < STRENGTH_RANK[row.strength]) {
        skippedExistingBetter += 1
        continue
      }
      updatedExisting += 1
      if (prior.source_text || prior.target_text) preservedText += 1
    }
    toWrite.push({
      source_reference: row.source_reference,
      target_reference: row.target_reference,
      connection_type: row.connection_type,
      strength: row.strength,
      source: OPENBIBLE_CROSS_REFERENCE_SOURCE.id,
      source_text: prior?.source_text ?? null,
      target_text: prior?.target_text ?? null,
      notes: `OpenBible.info votes=${row.votes}`,
      verified: false,
    })
  }

  console.log(
    `\nWriting ${toWrite.length} rows (${skippedExistingBetter} skipped as an existing better row; ${updatedExisting} replace an existing non-openbible row, ${preservedText} keeping their text).`,
  )

  let written = 0
  for (let index = 0; index < toWrite.length; index += BATCH_SIZE) {
    const batch = toWrite.slice(index, index + BATCH_SIZE)
    const batchNumber = Math.floor(index / BATCH_SIZE) + 1
    await upsertBatch(client, batch, batchNumber)
    written += batch.length
    if (batchNumber % 20 === 0 || written === toWrite.length) {
      console.log(`  wrote ${written}/${toWrite.length}`)
    }
  }

  const after = await tableCount(client)
  console.log('\nImport complete')
  console.log(`  written   ${written}`)
  console.log(`  inserted  ${after - before}`)
  console.log(`  skipped   ${skippedExistingBetter}`)
  console.log(`  table     ${before} -> ${after}`)

  const { count: importedCount } = await client
    .from('cross_references')
    .select('id', { count: 'exact', head: true })
    .eq('source', OPENBIBLE_CROSS_REFERENCE_SOURCE.id)
  console.log(`  source=${OPENBIBLE_CROSS_REFERENCE_SOURCE.id} rows now ${importedCount ?? 0}`)
}

const invokedDirectly =
  process.argv[1] !== undefined && fileURLToPath(import.meta.url) === process.argv[1]

if (invokedDirectly) {
  main().catch((error) => {
    console.error(error instanceof Error ? error.message : error)
    process.exitCode = 1
  })
}
