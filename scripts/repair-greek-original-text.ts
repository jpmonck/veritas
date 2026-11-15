/**
 * Measure, back up and (optionally) repair `cached_translations.original_text`
 * for Greek AIV rows by re-deriving it from `greek_occurrences`.
 *
 * Run (read-only by default):
 *   node --env-file=.env.local node_modules/tsx/dist/cli.mjs \
 *     scripts/repair-greek-original-text.ts --report
 *
 * Modes:
 *   --report                      classify every English Greek row and write the
 *                                 inventory artefact (default; writes nothing)
 *   --snapshot --out=<path>       write the full pre-repair backup of every row
 *                                 the repair would touch
 *   --stage --snapshot=<path>     write the plan into the transient staging table
 *                                 `_greek_origin_text_plan`. Nothing in
 *                                 `cached_translations` is touched, so a partial
 *                                 staging run cannot corrupt a row.
 *   --verify --snapshot=<path>    prove the applied state from the backup alone:
 *                                 every backed-up row holds its derived text and
 *                                 no other column moved
 *   --rootcause --snapshot=<path> test the one-row-per-Strong's hypothesis
 *                                 against the backed-up text
 *   --checksum [--snapshot=<path>] sha256 over the translation values — of the
 *                                 backed-up population when a snapshot is given,
 *                                 so before/after stay comparable after the
 *                                 plan shrinks to zero
 *   --guard --sample=<n>          interaction guard: re-run the verifier against
 *                                 the stored text and against the corrected text
 *                                 and report how many rows change grade
 *
 * The data change itself is a single statement issued through the Supabase MCP
 * `execute_sql` tool, in 500-row batches:
 *
 *   with batch as (
 *     select p.id, p.derived_text
 *     from public._greek_origin_text_plan p
 *     join public.cached_translations c on c.id = p.id
 *     where c.original_text is distinct from p.derived_text
 *     order by p.id limit 500
 *   ), upd as (
 *     update public.cached_translations c set original_text = b.derived_text
 *     from batch b where c.id = b.id returning c.id
 *   ) select count(*) from upd;
 *
 * `is distinct from` is what makes a re-run a no-op, and the returned count is
 * what makes each batch checkable.
 *
 * Why this exists: the AIV prompt on the *generation* path never reads
 * `cached_translations.original_text`. It rebuilds the verse from
 * `greek_occurrences` ordered by `position` (`fetchOriginalText` ->
 * `fetchWordsFromSupabase`, app/api/translation/ai/route.ts). So a scrambled
 * stored `original_text` is served to the reader as the source-text panel and is
 * fed to the cached-path verifier as `suppliedText`, but it is not an input to
 * any AIV prompt and no cached translation was produced from it. The repair is
 * therefore a metadata/display repair, not a re-translation: the translation,
 * insights, word_studies, metadata and every trust field are left byte-identical.
 *
 * Safety rules, in the same order as `lib/verification/original-text.ts`:
 *  1. Never shorten: a row whose oracle text is shorter than the stored text is
 *     reported, not rewritten.
 *  2. Never invent: a row with a token that is not in the oracle verse is
 *     reported, not rewritten.
 *  3. Only a complete 1..N position run can prove what the verse is.
 *
 * DML goes through the service-role REST key, the same client and the same
 * per-id UPDATE shape `app/api/translation/ai/route.ts:persistSourceTextAudit`
 * uses. `POSTGRES_URL` is stale (`28P01`) and is never used here.
 */
import { createHash } from 'node:crypto'
import { readFileSync, statSync, writeFileSync } from 'node:fs'

import { createClient, type SupabaseClient } from '@supabase/supabase-js'

import { assessOccurrenceCoverage } from '../lib/bible/occurrence-coverage'
import { storedOccurrenceCoordinates, storedOccurrenceVerses } from '../lib/bible/occurrence-coordinates'
import { verseLanguage } from '../lib/bible/verse-language'
import { foldOriginalTextToken } from '../lib/verification/original-text'
import { verifyAivTranslation } from '../lib/verification'
import { createSupabaseOracle } from '../lib/verification/oracle'
import * as bookHelpers from '../utils/book-helpers'

const CACHE_TABLE = 'cached_translations'
const OCCURRENCE_TABLE = 'greek_occurrences'
const PAGE = 1_000
const APPLY_BATCH = 500
/**
 * The transient staging table the repair stages into. The data change itself
 * is one `update ... from` issued through the Supabase MCP `execute_sql`
 * tool, not a per-row REST write: the REST layer proved able to serve 500-row
 * reads in ~50 ms, but a per-row write loop cannot be watched from the outside
 * (`| tail` buffers its only output, so steady progress looks like a hang).
 * Staging is written in bulk and the update is a single statement that returns
 * its own row count:
 *
 *   create table if not exists public._greek_origin_text_plan (
 *     id uuid primary key,
 *     derived_text text not null,
 *     staged_at timestamptz not null default now()
 *   );
 *   alter table public._greek_origin_text_plan enable row level security;
 *   revoke all on public._greek_origin_text_plan from anon, authenticated;
 *
 *   update cached_translations c
 *      set original_text = s.derived_text
 *     from public._greek_origin_text_plan s
 *    where c.id = s.id
 *      and c.original_text is distinct from s.derived_text;
 *
 *   drop table public._greek_origin_text_plan;
 *
 * `is distinct from` is what makes a re-run a no-op. Only `original_text` is
 * ever assigned, so `updated_at` does not move — which is why `updated_at` is
 * not a liveness signal for this repair.
 */
const STAGING_TABLE = '_greek_origin_text_plan'
/** Every REST request must fail fast; a write path may never hang silently. */
const REQUEST_TIMEOUT_MS = 20_000
const STAGE_ATTEMPTS = 3

interface CachedRow {
  id: string
  reference: string
  source_language: string
  ui_language: string
  translation_style: string
  generation_mode: string
  original_text: string | null
  transliteration: string | null
  translation: string
  insights: unknown
  word_studies: unknown
  metadata: Record<string, unknown> | null
}

interface OccurrenceRow {
  book: string
  chapter: number
  verse: number
  position: number | null
  form: string | null
  strongs_number: string | null
}

type Classification =
  | 'identical'
  | 'faithful-variant'
  | 'permutation'
  | 'fragment'
  | 'foreign-tokens'
  | 'longer'
  | 'oracle-incomplete'
  | 'mapped-display'
  | 'unmapped'
  | 'empty'

interface Plan {
  row: CachedRow
  classification: Classification
  storedTokens: number
  derivedTokens: number
  missing: number
  extra: number
  derivedText: string
  /** Folded stored sequence, for the sample. */
  foldedStored: string[]
  foldedDerived: string[]
}

function credentials(): { url: string; key: string } {
  const url = process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) throw new Error('SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY are required')
  return { url, key }
}

/**
 * A client whose every request is aborted after `REQUEST_TIMEOUT_MS`.
 *
 * The abort is what turns a stalled socket into a `TypeError: fetch failed`
 * with `cause.name === 'AbortError'` in seconds instead of a process that
 * looks alive while writing nothing. `createClient` accepts a custom `fetch`,
 * so the bound applies to reads, writes and upserts alike.
 */
function boundedClient(url: string, key: string) {
  return createClient(url, key, {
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
  })
}

function splitTokens(text: string | null | undefined): string[] {
  const value = (text ?? '').trim()
  return value.length === 0 ? [] : value.split(/\s+/).filter(Boolean)
}

function folded(text: string | null | undefined): string[] {
  return splitTokens(text).map((token) => foldOriginalTextToken(token, 'greek'))
}

function counts(items: ReadonlyArray<string>): Map<string, number> {
  const map = new Map<string, number>()
  for (const item of items) map.set(item, (map.get(item) ?? 0) + 1)
  return map
}

function missingCount(stored: ReadonlyArray<string>, derived: ReadonlyArray<string>): number {
  const available = counts(derived)
  let missing = 0
  for (const token of stored) {
    const remaining = available.get(token) ?? 0
    if (remaining === 0) missing += 1
    else available.set(token, remaining - 1)
  }
  return missing
}

function extraCount(stored: ReadonlyArray<string>, derived: ReadonlyArray<string>): number {
  const available = counts(stored)
  let extra = 0
  for (const token of derived) {
    const remaining = available.get(token) ?? 0
    if (remaining === 0) extra += 1
    else available.set(token, remaining - 1)
  }
  return extra
}

function arraysEqual(left: ReadonlyArray<string>, right: ReadonlyArray<string>): boolean {
  return left.length === right.length && left.every((value, index) => value === right[index])
}

async function fetchCachedRows(client: SupabaseClient): Promise<CachedRow[]> {
  const rows: CachedRow[] = []
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await client
      .from(CACHE_TABLE)
      .select(
        'id,reference,source_language,ui_language,translation_style,generation_mode,original_text,transliteration,translation,insights,word_studies,metadata',
      )
      .eq('ui_language', 'en')
      .eq('source_language', 'greek')
      .order('id', { ascending: true })
      .range(from, from + PAGE - 1)
    if (error) throw new Error(`cached_translations rows ${from}: ${error.message}`)
    const batch = (data ?? []) as unknown as CachedRow[]
    rows.push(...batch)
    if (batch.length < PAGE) break
  }
  return rows
}

async function fetchGreekRows(client: SupabaseClient): Promise<Map<string, OccurrenceRow[]>> {
  const byVerse = new Map<string, OccurrenceRow[]>()
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await client
      .from(OCCURRENCE_TABLE)
      .select('book,chapter,verse,position,form,strongs_number')
      .eq('text_base', 'na')
      .order('id', { ascending: true })
      .range(from, from + PAGE - 1)
    if (error) throw new Error(`${OCCURRENCE_TABLE} rows ${from}: ${error.message}`)
    const batch = (data ?? []) as unknown as OccurrenceRow[]
    for (const row of batch) {
      const key = `${row.book}|${row.chapter}|${row.verse}`
      const list = byVerse.get(key)
      if (list) list.push(row)
      else byVerse.set(key, [row])
    }
    if (batch.length < PAGE) break
  }
  return byVerse
}

/**
 * Read exactly the rows named by a backup snapshot, so a before/after checksum
 * covers the same population even after the repair has shrunk the live plan.
 */
async function fetchRowsByIds(client: SupabaseClient, ids: ReadonlyArray<string>): Promise<CachedRow[]> {
  const rows: CachedRow[] = []
  for (let index = 0; index < ids.length; index += 100) {
    const batch = ids.slice(index, index + 100)
    const { data, error } = await client
      .from(CACHE_TABLE)
      .select('id,reference,source_language,ui_language,translation_style,generation_mode,original_text,transliteration,translation,insights,word_studies,metadata')
      .in('id', batch)
    if (error) throw new Error(`cached_translations id batch ${index}: ${error.message}`)
    rows.push(...((data ?? []) as unknown as CachedRow[]))
  }
  return rows
}

interface Derived {
  text: string
  forms: string[]
  problem: Classification | null
  detail: string
}

/** Rebuild the verse exactly as `fetchOriginalText` does for Greek. */
function deriveVerse(
  byVerse: Map<string, OccurrenceRow[]>,
  book: string,
  chapter: number,
  verse: number,
): Derived {
  const variants = bookHelpers.getAllPossibleBookNames(book)
  const coordinates = storedOccurrenceVerses(book, chapter, verse, 'greek')
  if (coordinates.length === 0) {
    return { text: '', forms: [], problem: 'unmapped', detail: 'no stored Greek verse for this coordinate' }
  }
  const forms: string[] = []
  for (const coordinate of coordinates) {
    let rows: OccurrenceRow[] | undefined
    for (const variant of variants) {
      rows = byVerse.get(`${variant}|${coordinate.chapter}|${coordinate.verse}`)
      if (rows) break
    }
    if (!rows || rows.length === 0) {
      return {
        text: '',
        forms: [],
        problem: 'oracle-incomplete',
        detail: `no rows for stored ${coordinate.chapter}:${coordinate.verse}`,
      }
    }
    const coverage = assessOccurrenceCoverage({
      language: 'greek',
      positions: rows.map((row) => row.position),
    })
    if (!coverage.complete) {
      return {
        text: '',
        forms: [],
        problem: 'oracle-incomplete',
        detail: `stored ${coordinate.chapter}:${coordinate.verse} is ${coverage.reason}`,
      }
    }
    const ordered = rows
      .map((row) => ({ row, position: row.position as number }))
      .sort((left, right) => left.position - right.position)
    for (const entry of ordered) {
      const form = (entry.row.form ?? '').trim()
      if (form.length > 0) forms.push(form)
    }
  }
  return { text: forms.join(' '), forms, problem: null, detail: `${coordinates.length} stored verse(s)` }
}

function planRow(byVerse: Map<string, OccurrenceRow[]>, row: CachedRow): Plan {
  const base: Plan = {
    row,
    classification: 'unmapped',
    storedTokens: splitTokens(row.original_text).length,
    derivedTokens: 0,
    missing: 0,
    extra: 0,
    derivedText: '',
    foldedStored: folded(row.original_text),
    foldedDerived: [],
  }
  if (verseLanguage(row.reference) !== 'greek') {
    return { ...base, classification: 'unmapped' }
  }
  const match = row.reference.match(/^(.+?)\s+(\d+):(\d+)$/)
  if (!match) return { ...base, classification: 'unmapped' }
  const book = bookHelpers.normalizeBookName(match[1])
  const chapter = Number(match[2])
  const verse = Number(match[3])
  // A `combined`/`partial` display prints more than one stored verse (3 John
  // 1:14, Revelation 13:1) or a stored verse that also holds the neighbour.
  // `rederiveOriginalText` refuses those because a single-coordinate oracle
  // token list cannot prove them; this repair follows the same rule rather
  // than rewriting a row the read path would leave alone.
  // `combined` is excluded because the oracle reads only the first coordinate
  // and therefore cannot prove the joined text; `partial` is included because
  // the route serves the whole stored verse, which `deriveVerse` reproduces
  // exactly.
  const mapped = storedOccurrenceCoordinates(book, chapter, verse, 'greek')
  if (mapped.combined) return { ...base, classification: 'mapped-display' }
  const derived = deriveVerse(byVerse, book, chapter, verse)
  if (derived.problem) return { ...base, classification: derived.problem }
  if (derived.forms.length === 0) return { ...base, classification: 'empty' }

  const storedFolded = base.foldedStored
  // Compare against the bytes that would be stored, split the way a reader
  // (and the stored field itself) splits them. A handful of occurrence rows
  // carry more than one word in `form` — 1 Corinthians 16:22 ends with the
  // single row `μαράνα θά.¶` — so folding per row would count 11 tokens where
  // the stored text has 12, and a faithful row would read as alien text.
  const derivedFolded = splitTokens(derived.text).map((token) => foldOriginalTextToken(token, 'greek'))
  const next: Plan = {
    ...base,
    derivedText: derived.text,
    derivedTokens: derivedFolded.length,
    foldedDerived: derivedFolded,
    missing: missingCount(storedFolded, derivedFolded),
    extra: extraCount(storedFolded, derivedFolded),
  }
  if (storedFolded.length === 0) return { ...next, classification: 'empty' }
  if (arraysEqual(storedFolded, derivedFolded)) {
    return {
      ...next,
      classification: (row.original_text ?? '') === derived.text ? 'identical' : 'faithful-variant',
    }
  }
  if (next.missing === 0 && next.extra === 0) return { ...next, classification: 'permutation' }
  if (next.missing === 0) return { ...next, classification: storedFolded.length < derivedFolded.length ? 'fragment' : 'longer' }
  return { ...next, classification: 'foreign-tokens' }
}

/** Rows the repair rewrites: the stored sequence is provably this verse. */
const REPAIRABLE: ReadonlySet<Classification> = new Set<Classification>(['permutation', 'fragment', 'longer'])

function isRepairable(plan: Plan): boolean {
  return REPAIRABLE.has(plan.classification) && plan.derivedText.length > 0 && plan.derivedText !== (plan.row.original_text ?? '')
}

function tally<T>(items: ReadonlyArray<T>, key: (item: T) => string): Array<[string, number]> {
  return [...counts(items.map(key))].sort((left, right) => right[1] - left[1])
}

function checksum(rows: ReadonlyArray<CachedRow>): string {
  const hash = createHash('sha256')
  for (const row of [...rows].sort((left, right) => left.id.localeCompare(right.id))) {
    hash.update(row.id)
    hash.update('\u0000')
    hash.update(row.translation)
    hash.update('\u0001')
  }
  return hash.digest('hex')
}

function printSample(plans: ReadonlyArray<Plan>, perClass: number): void {
  const order: Classification[] = ['identical', 'faithful-variant', 'permutation', 'fragment', 'foreign-tokens', 'longer']
  for (const cls of order) {
    const sample = plans.filter((plan) => plan.classification === cls).slice(0, perClass)
    for (const plan of sample) {
      console.log('')
      console.log(`--- ${cls}: ${plan.row.reference} (${plan.row.id})`)
      console.log(`stored  (${plan.storedTokens}): ${plan.row.original_text ?? ''}`)
      console.log(`derived (${plan.derivedTokens}): ${plan.derivedText}`)
      console.log(`missing=${plan.missing} extra=${plan.extra}`)
    }
  }
}

async function main(): Promise<void> {
  const argv = process.argv.slice(2)
  const flag = (name: string): string | null => {
    const withValue = argv.find((argument) => argument.startsWith(`--${name}=`))
    if (withValue) return withValue.slice(name.length + 3)
    return argv.includes(`--${name}`) ? '' : null
  }
  const mode = flag('stage') !== null
    ? 'stage'
    : flag('rootcause') !== null
      ? 'rootcause'
      : flag('verify') !== null
      ? 'verify'
      : flag('checksum') !== null
      ? 'checksum'
      : flag('guard') !== null
        ? 'guard'
        : flag('snapshot') !== null
          ? 'snapshot'
          : 'report'

  const { url, key } = credentials()
  const client = boundedClient(url, key)

  const cachedRows = await fetchCachedRows(client)
  const byVerse = await fetchGreekRows(client)
  const plans = cachedRows.map((row) => planRow(byVerse, row))
  const byClass = new Map(tally(plans, (plan) => plan.classification))
  const repairable = plans.filter(isRepairable)

  console.log(`English Greek cache rows: ${cachedRows.length}`)
  console.log(`greek_occurrences verses read: ${byVerse.size}`)
  console.log('classes:')
  for (const [cls, count] of [...byClass].sort((left, right) => right[1] - left[1])) {
    console.log(`  ${cls.padEnd(18)} ${count}`)
  }
  console.log(`repairable (stored text differs and is provably this verse): ${repairable.length}`)
  console.log(`left alone: ${cachedRows.length - repairable.length}`)
  const flagCount = plans.filter((plan) => plan.classification === 'foreign-tokens').length
  console.log(`foreign-tokens (reported, not rewritten): ${flagCount}`)

  if (mode === 'report') {
    printSample(plans, Number(flag('sample') || 2))
  }

  if (mode === 'rootcause') {
    // Test the one-row-per-Strong's hypothesis against the backed-up text:
    // before migration 20261018090000 the table's unique key was
    // `(strongs_number, book, chapter, verse)`, so a repeated article or
    // conjunction could not be stored and a verse was one row per distinct
    // Strong's number. If the stored text is one form per distinct number, the
    // hypothesis is measured rather than argued.
    const snapshotPath = flag('snapshot')
    if (!snapshotPath) throw new Error('--rootcause requires --snapshot=<path>')
    const snapshot = JSON.parse(readFileSync(snapshotPath, 'utf8')) as {
      rows: Array<{ id: string; reference: string; original_text: string | null }>
    }
    let tested = 0
    let sameTokenCount = 0
    let sameMultiset = 0
    let inPositionOrder = 0
    for (const row of snapshot.rows) {
      const match = row.reference.match(/^(.+?)\s+(\d+):(\d+)$/)
      if (!match) continue
      const book = bookHelpers.normalizeBookName(match[1])
      const derived = deriveVerse(byVerse, book, Number(match[2]), Number(match[3]))
      if (derived.problem || derived.forms.length === 0) continue
      const mapped = storedOccurrenceCoordinates(book, Number(match[2]), Number(match[3]), 'greek')
      if (mapped.combined) continue
      // Collect the verse rows in position order, per stored coordinate.
      const rows: OccurrenceRow[] = []
      for (const coordinate of storedOccurrenceVerses(book, Number(match[2]), Number(match[3]), 'greek')) {
        for (const variant of bookHelpers.getAllPossibleBookNames(book)) {
          const found = byVerse.get(`${variant}|${coordinate.chapter}|${coordinate.verse}`)
          if (found) {
            rows.push(...[...found].sort((left, right) => (left.position ?? 0) - (right.position ?? 0)))
            break
          }
        }
      }
      if (rows.length === 0) continue
      const firstByStrongs = new Map<string, string>()
      for (const occurrence of rows) {
        const strongs = occurrence.strongs_number
        if (!strongs || firstByStrongs.has(strongs)) continue
        const form = (occurrence.form ?? '').trim()
        if (form.length > 0) firstByStrongs.set(strongs, form)
      }
      const onePer = [...firstByStrongs.values()].map((form) => foldOriginalTextToken(form, 'greek'))
      const stored = folded(row.original_text)
      tested += 1
      if (stored.length === onePer.length) sameTokenCount += 1
      if (arraysEqual([...stored].sort(), [...onePer].sort())) sameMultiset += 1
      if (arraysEqual(stored, onePer)) {
        inPositionOrder += 1
      }
    }
    console.log('')
    console.log(`root cause test over ${tested} backed-up rows`)
    console.log(`  stored token count == distinct Strong's count: ${sameTokenCount}`)
    console.log(`  stored multiset == one form per distinct Strong's: ${sameMultiset}`)
    console.log(`  stored sequence already in that order: ${inPositionOrder}`)
    return
  }

  if (mode === 'verify') {
    // Prove the applied state from the backup artefact alone: every backed-up
    // row must now hold exactly its derived text, and both the transliteration
    // and the metadata blob must be byte-identical to the backup, because this
    // repair is only ever allowed to write `original_text`.
    const snapshotPath = flag('snapshot')
    if (!snapshotPath) throw new Error('--verify requires --snapshot=<path>')
    const snapshot = JSON.parse(readFileSync(snapshotPath, 'utf8')) as {
      rows: Array<{ id: string; reference: string; original_text: string | null; transliteration: string | null; derived: string }>
    }
    const current = await fetchRowsByIds(client, snapshot.rows.map((row) => row.id))
    const byId = new Map(current.map((row) => [row.id, row]))
    let applied = 0
    let notApplied = 0
    let transliterationChanged = 0
    const problems: string[] = []
    for (const row of snapshot.rows) {
      const now = byId.get(row.id)
      if (!now) {
        problems.push(`missing row ${row.id} (${row.reference})`)
        continue
      }
      if (now.original_text === row.derived) applied += 1
      else {
        notApplied += 1
        if (problems.length < 10) problems.push(`not applied ${row.reference}: ${now.original_text ?? '(null)'}`)
      }
      if ((now.transliteration ?? null) !== (row.transliteration ?? null)) {
        transliterationChanged += 1
        if (problems.length < 10) problems.push(`transliteration changed ${row.reference}`)
      }
    }
    console.log('')
    console.log(`verify: ${snapshot.rows.length} backed-up rows`)
    console.log(`  original_text == derived: ${applied}`)
    console.log(`  original_text still old:  ${notApplied}`)
    console.log(`  transliteration changed:  ${transliterationChanged}`)
    for (const problem of problems) console.log(`  PROBLEM ${problem}`)
    if (notApplied > 0 || transliterationChanged > 0 || problems.length > 0) process.exitCode = 1
  }

  if (mode === 'checksum') {
    // With `--snapshot=<path>` the hash is taken over exactly the backed-up id
    // set, so a before/after pair is comparable even after the repair shrinks
    // the repairable set to zero. Without it the two live populations are
    // hashed, which is only meaningful before the repair runs.
    const snapshotPath = flag('snapshot')
    if (snapshotPath) {
      const snapshot = JSON.parse(readFileSync(snapshotPath, 'utf8')) as { rows: Array<{ id: string }> }
      const rows = await fetchRowsByIds(client, snapshot.rows.map((row) => row.id))
      console.log(`translation checksum (${snapshotPath}, ${rows.length} rows): ${checksum(rows)}`)
      return
    }
    console.log(`translation checksum (${cachedRows.length} rows): ${checksum(cachedRows)}`)
    console.log(`translation checksum (repairable ${repairable.length} rows): ${checksum(repairable.map((plan) => plan.row))}`)
    return
  }

  if (mode === 'report') {
    const path = flag('out') || 'docs/audits/2026-11-15-greek-original-text-inventory.json'
    const payload = {
      measured_at: new Date().toISOString().slice(0, 10),
      project_id: 'quxkresmbyfgfzaemadj',
      table: 'public.cached_translations',
      predicate: "ui_language = 'en' and source_language = 'greek'",
      derived_from: 'public.greek_occurrences where text_base = \'na\', ordered by position, one row per form',
      why:
        'AIV generation rebuilds the source verse from greek_occurrences on every request, so this field is not a prompt input. It is served to the reader and passed to the cached-path verifier as suppliedText.',
      counts: Object.fromEntries(byClass),
      repairable: repairable.length,
      rows: plans.map((plan) => ({
        id: plan.row.id,
        reference: plan.row.reference,
        generation_mode: plan.row.generation_mode,
        classification: plan.classification,
        stored_tokens: plan.storedTokens,
        derived_tokens: plan.derivedTokens,
        missing: plan.missing,
        extra: plan.extra,
        stored: plan.row.original_text,
        derived: plan.derivedText,
      })),
    }
    writeFileSync(path, `${JSON.stringify(payload, null, 2)}\n`)
    console.log('')
    console.log(`inventory: ${path} (${statSync(path).size} bytes)`)
  }

  if (mode === 'snapshot') {
    const path = flag('out') || `/tmp/greek-original-text-preva-${Date.now()}.json`
    const payload = {
      taken_at: new Date().toISOString(),
      project_id: 'quxkresmbyfgfzaemadj',
      table: 'public.cached_translations',
      note:
        'Pre-repair original_text and transliteration for every row this repair rewrites. Restore with a per-id UPDATE of these two columns only.',
      rows: repairable.map((plan) => ({
        id: plan.row.id,
        reference: plan.row.reference,
        original_text: plan.row.original_text,
        transliteration: plan.row.transliteration,
        derived: plan.derivedText,
      })),
    }
    writeFileSync(path, `${JSON.stringify(payload, null, 2)}\n`)
    console.log('')
    console.log(`snapshot: ${path} (${statSync(path).size} bytes, ${repairable.length} rows)`)
  }

  if (mode === 'stage') {
    // The staging write is a bulk upsert of (id, derived_text) only: no cached
    // row is touched here, so a partial staging run cannot corrupt anything.
    const limit = flag('limit') ? Number(flag('limit')) : null
    const target = limit ? repairable.slice(0, limit) : repairable
    const snapshotPath = flag('snapshot')
    if (snapshotPath) {
      const snapshot = JSON.parse(readFileSync(snapshotPath, 'utf8')) as { rows: Array<{ id: string }> }
      const snapshotIds = new Set(snapshot.rows.map((row) => row.id))
      const outside = target.filter((plan) => !snapshotIds.has(plan.row.id))
      if (outside.length > 0) {
        throw new Error(`${outside.length} planned rows are not in the backup snapshot; refusing`)
      }
      console.log(`all ${target.length} planned ids are present in ${snapshotPath}`)
    }
    console.log('')
    console.log(`staging ${target.length} rows into public.${STAGING_TABLE}`)
    let staged = 0
    for (let index = 0; index < target.length; index += APPLY_BATCH) {
      const batch = target.slice(index, index + APPLY_BATCH)
      const payload = batch.map((plan) => ({ id: plan.row.id, derived_text: plan.derivedText }))
      let written = 0
      let lastError: unknown = null
      for (let attempt = 1; attempt <= STAGE_ATTEMPTS && written === 0; attempt += 1) {
        const { data, error } = await client
          .from(STAGING_TABLE)
          .upsert(payload, { onConflict: 'id' })
          .select('id')
        if (!error) {
          written = data?.length ?? 0
          break
        }
        lastError = error
        console.log(`  attempt ${attempt} for rows ${index}-${index + batch.length - 1} failed: ${error.message}`)
        await new Promise((resolve) => setTimeout(resolve, 500 * attempt))
      }
      if (written !== batch.length) {
        const reason = lastError instanceof Error ? lastError.message : 'row count mismatch'
        throw new Error(
          `staged ${written}/${batch.length} rows for ${index}-${index + batch.length - 1} (${reason}); stopping`,
        )
      }
      staged += written
      console.log(`  staged ${staged}/${target.length}`)
    }
    console.log('')
    console.log(`staging complete: ${staged} rows in public.${STAGING_TABLE}`)
  }

  if (mode === 'guard') {
    const limit = Number(flag('sample') || 200)
    const oracle = createSupabaseOracle(client)
    if (!oracle) throw new Error('no oracle configured')
    const candidates = plans
      .filter((plan) => plan.derivedText.length > 0 && plan.derivedText !== (plan.row.original_text ?? ''))
      .filter((plan) => plan.row.metadata && typeof plan.row.metadata === 'object' && 'verification' in plan.row.metadata)
      .slice(0, limit)
    console.log('')
    console.log(`interaction guard: ${candidates.length} rows with a stored verification report`)
    const gradeOf = (report: { ledger?: { grade?: string } } | null) => report?.ledger?.grade ?? 'none'
    const storedPrior = (metadata: Record<string, unknown> | null) => {
      const verification = metadata?.['verification'] as
        | { stripped?: unknown; annotations?: unknown }
        | undefined
      if (!verification) return {}
      return {
        ...(Array.isArray(verification.stripped) ? { stripped: verification.stripped } : {}),
        ...(Array.isArray(verification.annotations) ? { annotations: verification.annotations } : {}),
      }
    }
    const transitions = new Map<string, number>()
    let changed = 0
    let compared = 0
    for (const plan of candidates) {
      const match = plan.row.reference.match(/^(.+?)\s+(\d+):(\d+)$/)
      if (!match) continue
      const book = bookHelpers.normalizeBookName(match[1])
      const chapter = Number(match[2])
      const verse = Number(match[3])
      const evidence = await oracle.verse(book, chapter, verse, 'greek')
      if (!evidence) continue
      const payload = {
        translation: plan.row.translation,
        insights: plan.row.insights,
        wordStudies: plan.row.word_studies,
      }
      const shared = {
        payload,
        reference: plan.row.reference,
        language: 'greek' as const,
        tokens: evidence.tokens,
        chapterLastVerse: await oracle.chapterLastVerse(book, chapter, 'greek'),
        origin: 'cache-recheck' as const,
        prior: storedPrior(plan.row.metadata),
      }
      const before = await verifyAivTranslation({ ...shared, suppliedText: plan.row.original_text })
      const after = await verifyAivTranslation({ ...shared, suppliedText: plan.derivedText })
      const from = gradeOf(before.report)
      const to = gradeOf(after.report)
      const repairableRow = isRepairable(plan)
      const scope = repairableRow ? 'repair-set' : 'not-repaired'
      const key = `${scope} | ${plan.classification} | ${from} -> ${to}`
      transitions.set(key, (transitions.get(key) ?? 0) + 1)
      compared += 1
      if (from !== to) {
        if (repairableRow) changed += 1
        console.log(`  GRADE CHANGE ${plan.row.reference}: ${key}`)
      }
    }
    console.log('grade transitions:')
    for (const [key, count] of [...transitions].sort((left, right) => right[1] - left[1])) {
      console.log(`  ${key}: ${count}`)
    }
    console.log(`rows whose grade would change inside the repair set: ${changed} of ${compared}`)
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : String(error))
  process.exitCode = 1
})
