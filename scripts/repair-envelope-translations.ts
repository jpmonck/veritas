/**
 * Measure, back up and repair the `cached_translations` rows whose `translation`
 * holds a raw JSON envelope instead of the rendered verse.
 *
 * Why this exists: before 8b98fb5 (2026-10-24) `interpretAiResponse` filled
 * `translation` with the *cleaned whole response* whenever every candidate
 * shape failed `JSON.parse`:
 *
 *   const cleaned = fenceStripped
 *     .replace(/\r\n/g, '\n')
 *     .replace(/\n+/g, ' ')
 *     .replace(/\s+/g, ' ')
 *     .trim()
 *   return { parsed: { translation: cleaned || content.trim(), insights: [],
 *                      wordStudies: [], confidence: undefined }, usedFallback: true }
 *
 * Those rows carry `metadata.fallback = true`, `insights = []`,
 * `word_studies = []` and the *calibrated* `confidence` (0.55–0.61), not the
 * model's own 0.92–0.98. The envelope text is therefore the only place the
 * model's translation, insights, word studies and confidence survive. The
 * whitespace collapsing is why the stored blob is JSON with the newlines turned
 * into single spaces — and why that collapse is *not* a JSON repair: a raw
 * quote inside a string, a trailing comma before `]`, or a response cut off at
 * `max_tokens` all still fail `JSON.parse`. Every one of the 51 rows fails it.
 *
 * The reader below is therefore tolerant on purpose, and bounded:
 *   - the four top-level members are located by their key markers, so the
 *     translation's bounds are exact and never depend on quote guessing;
 *   - the `insights` / `wordStudies` arrays are parsed by a backtracking
 *     descent that prefers the shortest string and accepts a trailing comma;
 *   - a truncated tail is recovered by trimming back to the last complete
 *     element.
 *
 * Modes (read-only unless stated):
 *   --report                    classify every envelope row, print the plan
 *   --snapshot --out=<path>     write the restore artefact for every row the
 *                               repair would write
 *   --stage --snapshot=<path>   bulk-upsert the plan into the transient table
 *                               `_envelope_translation_plan`; touches no
 *                               cached row
 *   --verify --snapshot=<path>  prove the applied state from the backup alone
 *   --checksum [--snapshot=<path>]
 *                               sha256 over the untouched columns before vs
 *                               after, for the same population
 *
 * The data change is one statement issued through the Supabase MCP
 * `execute_sql` tool after staging:
 *
 *   update public.cached_translations c
 *      set translation = s.unwrapped_translation,
 *          insights = s.insights,
 *          word_studies = s.word_studies,
 *          metadata = coalesce(c.metadata, '{}'::jsonb)
 *                     || jsonb_build_object('envelope_salvage', ...)
 *     from public._envelope_translation_plan s
 *    where c.id = s.id
 *      and (c.translation is distinct from s.unwrapped_translation
 *           or c.insights is distinct from s.insights
 *           or c.word_studies is distinct from s.word_studies);
 *
 * `is distinct from` makes a re-run a no-op. Only `translation`, `insights`,
 * `word_studies` and `metadata` are assigned, so `updated_at` does not move —
 * which is why `updated_at` is not a liveness signal for this repair. Liveness
 * is proved by reading the values back.
 *
 * The model's self-reported `confidence` is deliberately NOT written to
 * `cached_translations.confidence`. That column holds the calibrated
 * `confidence_breakdown` weighted sum (a different quantity); the route drops
 * the model's self-report for the same reason (`normalizeTranslationPayload` in
 * `app/api/translation/ai/route.ts`). It is preserved under
 * `metadata.envelope_salvage.model_confidence` instead, so nothing is lost and
 * no calibrated value is silently overwritten.
 */
import { createHash } from 'node:crypto'
import { readFileSync, statSync, writeFileSync } from 'node:fs'

import { createClient, type SupabaseClient } from '@supabase/supabase-js'

const CACHE_TABLE = 'cached_translations'
const STAGING_TABLE = '_envelope_translation_plan'
const PROJECT_ID = 'quxkresmbyfgfzaemadj'
const INVENTORY = 'docs/audits/2026-11-16-envelope-translation-inventory.json'
/** Every REST request must fail fast; a write path may never hang silently. */
const REQUEST_TIMEOUT_MS = 30_000
const STAGE_BATCH = 200
const STAGE_ATTEMPTS = 3
/** Guard against pathological backtracking; the corpus needs a tiny fraction. */
const STEP_BUDGET = 4_000_000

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
  confidence: number | string | null
  confidence_breakdown: unknown
  metadata: Record<string, unknown> | null
  usage_count: number | null
  last_accessed: string | null
  created_at: string | null
  updated_at: string | null
}

const CACHE_COLUMNS =
  'id,reference,source_language,ui_language,translation_style,generation_mode,original_text,transliteration,translation,insights,word_studies,confidence,confidence_breakdown,metadata,usage_count,last_accessed,created_at,updated_at'

interface Envelope {
  translation: string
  insights: unknown[]
  wordStudies: unknown[]
  modelConfidence: number | null
  /** The reply was cut off (max_tokens) and the tail could not be read. */
  truncated: boolean
  /** Word studies lost to the truncation. */
  droppedWordStudies: number
}

/* ------------------------------------------------------------------------- */
/* Tolerant reader for the cleaned-JSON envelope                              */
/* ------------------------------------------------------------------------- */

const WS = /\s/

function skipWs(s: string, from: number): number {
  let i = from
  while (i < s.length && WS.test(s[i])) i += 1
  return i
}

/** Decode the JSON escapes a string body may still carry. */
function decodeBody(body: string): string {
  let out = ''
  let i = 0
  while (i < body.length) {
    const ch = body[i]
    if (ch !== '\\') {
      out += ch
      i += 1
      continue
    }
    const n = body[i + 1]
    if (n === undefined) {
      out += '\\'
      i += 1
      continue
    }
    switch (n) {
      case '"': out += '"'; i += 2; break
      case '\\': out += '\\'; i += 2; break
      case '/': out += '/'; i += 2; break
      case 'b': out += '\b'; i += 2; break
      case 'f': out += '\f'; i += 2; break
      case 'n': out += '\n'; i += 2; break
      case 'r': out += '\r'; i += 2; break
      case 't': out += '\t'; i += 2; break
      case 'u': {
        const hex = body.slice(i + 2, i + 6)
        if (!/^[0-9a-fA-F]{4}$/.test(hex)) {
          out += '\\u'
          i += 2
          break
        }
        out += String.fromCharCode(parseInt(hex, 16))
        i += 6
        break
      }
      default:
        out += n
        i += 2
        break
    }
  }
  return out
}

/**
 * Every position at which the string opened at `i` could close, earliest
 * first. A quote is a candidate only when the next non-space character can
 * follow a string value: `,`, `]`, `}` or `:`. A quote inside prose (the defect
 * this repair exists for) is not followed by one, so it is never a candidate.
 */
const DELIMITERS = new Set([',', ']', '}', ':'])
const MAX_CANDIDATES = 64

function stringCandidates(s: string, i: number): number[] {
  const ends: number[] = []
  let j = i + 1
  while (j < s.length && ends.length < MAX_CANDIDATES) {
    const ch = s[j]
    if (ch === '\\') {
      j += 2
      continue
    }
    if (ch === '"') {
      const k = skipWs(s, j + 1)
      if (k >= s.length || DELIMITERS.has(s[k])) ends.push(j + 1)
    }
    j += 1
  }
  return ends
}

type Parsed = { value: unknown; next: number }
type Continue = (parsed: Parsed) => Parsed | null

let steps = 0

function tick(): void {
  steps += 1
  if (steps > STEP_BUDGET) throw new Error('parser step budget exhausted')
}

const SCALAR = /^(?:-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?|true|false|null)/

/**
 * Parse one value at `i` and hand every possible reading to `k`, which answers
 * whether that reading completes the enclosing structure. Returns the first
 * reading that does, so earlier (shorter) string closes are tried first.
 */
function parseValue(s: string, i: number, k: Continue): Parsed | null {
  tick()
  const start = skipWs(s, i)
  if (start >= s.length) return null
  const ch = s[start]
  if (ch === '"') {
    let tried = 0
    for (const end of stringCandidates(s, start)) {
      tried += 1
      if (tried > MAX_CANDIDATES) break
      tick()
      const result = k({ value: decodeBody(s.slice(start + 1, end - 1)), next: end })
      if (result) return result
    }
    return null
  }
  if (ch === '{') return parseObject(s, start, k)
  if (ch === '[') return parseArray(s, start, k)
  const match = SCALAR.exec(s.slice(start))
  if (!match) return null
  return k({ value: JSON.parse(match[0]), next: start + match[0].length })
}

function parseObject(s: string, i: number, k: Continue): Parsed | null {
  const j = skipWs(s, i + 1)
  if (j < s.length && s[j] === '}') return k({ value: {}, next: j + 1 })
  return parseObjectFrom(s, j, {}, k)
}

function parseObjectFrom(
  s: string,
  pos: number,
  body: Record<string, unknown>,
  k: Continue,
): Parsed | null {
  tick()
  const at = skipWs(s, pos)
  if (at >= s.length || s[at] !== '"') return null
  // A key's close is unambiguous: it is the shortest quote followed by ':'.
  for (const end of stringCandidates(s, at)) {
    const key = decodeBody(s.slice(at + 1, end - 1))
    const afterKey = skipWs(s, end)
    if (afterKey >= s.length || s[afterKey] !== ':') continue
    const valuePos = skipWs(s, afterKey + 1)
    const result = parseValue(s, valuePos, (parsed) => {
      const nextBody = { ...body, [key]: parsed.value }
      const next = skipWs(s, parsed.next)
      if (next >= s.length) return null
      if (s[next] === ',') {
        const after = skipWs(s, next + 1)
        // Tolerate a trailing comma before the matching close.
        if (after < s.length && s[after] === '}') return k({ value: nextBody, next: after + 1 })
        return parseObjectFrom(s, after, nextBody, k)
      }
      if (s[next] === '}') return k({ value: nextBody, next: next + 1 })
      return null
    })
    if (result) return result
  }
  return null
}

function parseArray(s: string, i: number, k: Continue): Parsed | null {
  const j = skipWs(s, i + 1)
  if (j < s.length && s[j] === ']') return k({ value: [], next: j + 1 })
  return parseArrayFrom(s, j, [], k)
}

function parseArrayFrom(s: string, pos: number, items: unknown[], k: Continue): Parsed | null {
  tick()
  return parseValue(s, pos, (parsed) => {
    const nextItems = [...items, parsed.value]
    const next = skipWs(s, parsed.next)
    if (next >= s.length) return null
    if (s[next] === ',') {
      const after = skipWs(s, next + 1)
      // Tolerate a trailing comma before the matching close.
      if (after < s.length && s[after] === ']') return k({ value: nextItems, next: after + 1 })
      return parseArrayFrom(s, after, nextItems, k)
    }
    if (s[next] === ']') return k({ value: nextItems, next: next + 1 })
    return null
  })
}

/** Parse `text` as exactly one value that must consume all of it. */
function parseExactly(text: string): unknown {
  const result = parseValue(text, 0, (parsed) =>
    skipWs(text, parsed.next) === text.length ? parsed : null,
  )
  if (!result) throw new Error('could not parse the JSON region')
  return result.value
}

/**
 * Read as many complete elements of a `[`-opened array as `text` holds,
 * stopping at the first element that is not complete. This is the truncated
 * case: the reply stopped mid-element, and the elements before it are intact.
 */
function parseArrayPrefix(text: string): unknown[] {
  const items: unknown[] = []
  if (text[0] !== '[') throw new Error('not an array')
  let pos = skipWs(text, 1)
  for (;;) {
    let advanced = false
    parseValue(text, pos, (parsed) => {
      const next = skipWs(text, parsed.next)
      if (next >= text.length) {
        items.push(parsed.value)
        pos = text.length
        advanced = true
        return parsed
      }
      if (text[next] === ',' || text[next] === ']') {
        items.push(parsed.value)
        pos = skipWs(text, next + 1)
        advanced = true
        return parsed
      }
      return null
    })
    if (!advanced || pos >= text.length) return items
    if (text[pos] === ']') return items
  }
}

/* ------------------------------------------------------------------------- */
/* Envelope extraction                                                        */
/* ------------------------------------------------------------------------- */

function keyAt(s: string, key: string, from: number): number {
  const at = s.indexOf(`"${key}"`, from)
  if (at < 0) throw new Error(`member "${key}" not found`)
  return at
}

function afterColon(s: string, keyIndex: number, key: string): number {
  const at = skipWs(s, keyIndex + key.length + 2)
  if (s[at] !== ':') throw new Error(`member "${key}" has no colon`)
  return at
}

/** The opening bracket of the array stored under `key`. */
function arrayBody(s: string, keyIndex: number, key: string, limit: number): string {
  const bracket = skipWs(s, afterColon(s, keyIndex, key) + 1)
  if (s[bracket] !== '[') throw new Error(`member "${key}" is not an array`)
  const close = s.lastIndexOf(']', limit)
  if (close <= bracket) throw new Error(`member "${key}" has no closing bracket`)
  return s.slice(bracket, close + 1)
}

/**
 * Prove that the split is a partition and not an interpretation.
 *
 * Every character of an array region other than the structural quotes,
 * backslashes and whitespace must reappear, in the same order, when the parsed
 * values are serialised again. A split that moved a quote, merged two elements
 * or dropped text cannot pass. The truncated `wordStudies` region is instead
 * checked against the number of `"word":` members it actually contains.
 */
function proveFaithful(
  s: string,
  translation: string,
  insightsText: string,
  insights: unknown[],
  wordStudiesText: string | null,
  wordStudies: unknown[],
  truncated: boolean,
): void {
  const skeleton = (text: string): string =>
    text.replace(/[\\"\s]/g, '').replace(/,$/, '')

  if (translation.includes('"insights"') || translation.includes('"wordStudies"')) {
    throw new Error('translation still holds another member')
  }
  if (insights.length === 0) throw new Error('no insights were read')
  if (skeleton(insightsText.slice(1, -1)) !== skeleton(JSON.stringify(insights).slice(1, -1))) {
    throw new Error('insights region did not round-trip')
  }
  if (!insights.every((item) => typeof item === 'string' && item.trim().length > 0)) {
    throw new Error('an insight is not a non-empty string')
  }
  const declaredWords = (s.match(/"word"\s*:/g) ?? []).length
  if (wordStudies.length === 0) throw new Error('no word studies were read')
  if (wordStudies.length !== declaredWords && wordStudies.length !== declaredWords - 1) {
    throw new Error(`read ${wordStudies.length} word studies but the envelope declares ${declaredWords}`)
  }
  if (wordStudies.length < declaredWords && !truncated) {
    throw new Error('a complete envelope lost a word study')
  }
  for (const study of wordStudies) {
    if (!study || typeof study !== 'object' || Array.isArray(study)) {
      throw new Error('a word study is not an object')
    }
    if (typeof (study as { word?: unknown }).word !== 'string') {
      throw new Error('a word study has no `word`')
    }
  }
  if (wordStudiesText !== null && skeleton(wordStudiesText.slice(1, -1)) !== skeleton(JSON.stringify(wordStudies).slice(1, -1))) {
    throw new Error('word studies region did not round-trip')
  }
}

/**
 * Read a JSON envelope that was written to `translation` by the retired
 * unparseable-reply fallback. The translation is bounded by the key markers, so
 * its text never depends on guessing which quote is a real close; the arrays
 * are parsed with backtracking and a truncated tail is recovered.
 */
function readEnvelope(raw: string): Envelope {
  steps = 0
  const s = raw.trim()
  if (!s.startsWith('{')) throw new Error('not an object')

  const translationKey = keyAt(s, 'translation', 0)
  const translationColon = afterColon(s, translationKey, 'translation')
  const insightsKey = keyAt(s, 'insights', translationColon)
  const wordStudiesKey = keyAt(s, 'wordStudies', insightsKey)

  // `... <verse>", "insights": ...` — strip the structural quote and comma.
  let body = s.slice(translationColon + 1, insightsKey).trim()
  if (body.endsWith(',')) body = body.slice(0, -1).trimEnd()
  if (!body.startsWith('"') || !body.endsWith('"')) {
    throw new Error('translation member is not a quoted string')
  }
  const translation = decodeBody(body.slice(1, -1))
  if (translation.trim().length === 0) throw new Error('envelope carries no translation')

  const insightsText = arrayBody(s, insightsKey, 'insights', wordStudiesKey)
  const insights = parseExactly(insightsText)
  if (!Array.isArray(insights)) throw new Error('`insights` is not an array')

  const confidenceKey = s.indexOf('"confidence"', wordStudiesKey)
  let wordStudies: unknown[]
  let wordStudiesText: string | null = null
  let truncated = false
  let confidence: number | null = null

  if (confidenceKey >= 0) {
    wordStudiesText = arrayBody(s, wordStudiesKey, 'wordStudies', confidenceKey)
    const parsedStudies = parseExactly(wordStudiesText)
    if (!Array.isArray(parsedStudies)) throw new Error('`wordStudies` is not an array')
    wordStudies = parsedStudies
    const colon = afterColon(s, confidenceKey, 'confidence')
    const match = /^-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?/.exec(s.slice(skipWs(s, colon + 1)))
    if (match) confidence = Number(match[0])
  } else {
    // The reply stopped inside `wordStudies` (max_tokens). Keep the elements
    // that closed and drop the one the truncation cut in half.
    const bracket = skipWs(s, afterColon(s, wordStudiesKey, 'wordStudies') + 1)
    if (s[bracket] !== '[') throw new Error('member "wordStudies" is not an array')
    wordStudies = parseArrayPrefix(s.slice(bracket))
    truncated = true
  }

  if (!Array.isArray(wordStudies)) throw new Error('`wordStudies` is not an array')
  const droppedWordStudies = truncated ? 1 : 0

  proveFaithful(s, translation, insightsText, insights, wordStudiesText, wordStudies, truncated)

  return {
    translation,
    insights,
    wordStudies,
    modelConfidence: confidence,
    truncated,
    droppedWordStudies,
  }
}

/* ------------------------------------------------------------------------- */
/* Hashing and plan                                                           */
/* ------------------------------------------------------------------------- */

function sha256(value: string): string {
  return createHash('sha256').update(value, 'utf8').digest('hex')
}

/**
 * Hash every column this repair does not write, so "only translation,
 * insights, word_studies and metadata moved" is provable from the backup.
 */
function untouchedHash(row: CachedRow): string {
  const ordered = {
    id: row.id,
    reference: row.reference,
    source_language: row.source_language,
    ui_language: row.ui_language,
    translation_style: row.translation_style,
    generation_mode: row.generation_mode,
    original_text: row.original_text,
    transliteration: row.transliteration,
    confidence: row.confidence,
    confidence_breakdown: row.confidence_breakdown,
    usage_count: row.usage_count,
    last_accessed: row.last_accessed,
    created_at: row.created_at,
    updated_at: row.updated_at,
  }
  return sha256(JSON.stringify(ordered))
}

interface Plan {
  row: CachedRow
  reference: string
  envelope: Envelope | null
  problem: string | null
  untouchedSha256: string
}

function planRow(row: CachedRow): Plan {
  const base: Plan = {
    row,
    reference: row.reference,
    envelope: null,
    problem: null,
    untouchedSha256: untouchedHash(row),
  }
  try {
    return { ...base, envelope: readEnvelope(row.translation) }
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error)
    return { ...base, problem: `${detail} (${steps} steps)` }
  }
}

function salvageMetadata(row: CachedRow, envelope: Envelope): Record<string, unknown> {
  const existing = row.metadata && typeof row.metadata === 'object' ? row.metadata : {}
  return {
    ...existing,
    // `fallback: true` is deliberately preserved: the AI route's
    // `isStoredFallbackRow` guard is what stops a never-verified row being
    // served, and repairing the stored text does not make it verified.
    envelope_salvage: {
      model: typeof existing.model === 'string' ? existing.model : 'deepseek-chat',
      model_confidence: envelope.modelConfidence,
      salvaged_from: 'raw-json-envelope',
      truncated_envelope: envelope.truncated,
    },
  }
}

/* ------------------------------------------------------------------------- */
/* IO                                                                        */
/* ------------------------------------------------------------------------- */

function credentials(): { url: string; key: string } {
  const url = process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) throw new Error('SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY are required')
  return { url, key }
}

function boundedClient(url: string, key: string): SupabaseClient {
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

async function fetchEnvelopeRows(client: SupabaseClient): Promise<CachedRow[]> {
  const { data, error } = await client
    .from(CACHE_TABLE)
    .select(CACHE_COLUMNS)
    .like('translation', '{%')
    .order('reference', { ascending: true })
  if (error) throw new Error(`cached_translations envelope rows: ${error.message}`)
  const rows = (data ?? []) as unknown as CachedRow[]
  const envelope = rows.filter((row) => /^\{\s*"translation"\s*:/.test(row.translation))
  if (envelope.length !== rows.length) {
    throw new Error(
      `${rows.length - envelope.length} row(s) start with '{' but are not envelopes; refusing`,
    )
  }
  return envelope
}

async function fetchRowsByIds(client: SupabaseClient, ids: ReadonlyArray<string>): Promise<CachedRow[]> {
  const rows: CachedRow[] = []
  for (let index = 0; index < ids.length; index += 100) {
    const batch = ids.slice(index, index + 100)
    const { data, error } = await client.from(CACHE_TABLE).select(CACHE_COLUMNS).in('id', batch)
    if (error) throw new Error(`cached_translations id batch ${index}: ${error.message}`)
    rows.push(...((data ?? []) as unknown as CachedRow[]))
  }
  return rows
}

async function tableCounts(client: SupabaseClient): Promise<Record<string, number>> {
  const count = async (table: string, apply?: (q: any) => any): Promise<number> => {
    const base = client.from(table).select('id', { count: 'exact', head: true })
    const { count: total, error } = await (apply ? apply(base) : base)
    if (error) throw new Error(`${table} count: ${error.message}`)
    return total ?? -1
  }
  return {
    cached_translations: await count(CACHE_TABLE),
    cached_translations_english: await count(CACHE_TABLE, (q) => q.eq('ui_language', 'en')),
    cached_translations_english_greek: await count(CACHE_TABLE, (q) =>
      q.eq('ui_language', 'en').eq('source_language', 'greek'),
    ),
    word_study_entries: await count('word_study_entries'),
  }
}

function populationChecksum(rows: ReadonlyArray<CachedRow>, column: string): string {
  const hash = createHash('sha256')
  const sorted = [...rows].sort((left, right) => (left.id < right.id ? -1 : left.id > right.id ? 1 : 0))
  for (const row of sorted) {
    hash.update(row.id)
    hash.update('\u0000')
    hash.update(JSON.stringify((row as unknown as Record<string, unknown>)[column] ?? null))
    hash.update('\u0001')
  }
  return hash.digest('hex')
}

/**
 * Canonical serialisation for comparing a parsed value with the same value read
 * back from `jsonb`, which sorts object keys. Arrays keep their order.
 */
function canonical(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(canonical).join(',')}]`
  if (value && typeof value === 'object') {
    const entries = Object.keys(value as Record<string, unknown>)
      .sort()
      .map((key) => `${JSON.stringify(key)}:${canonical((value as Record<string, unknown>)[key])}`)
    return `{${entries.join(',')}}`
  }
  return JSON.stringify(value ?? null) ?? 'null'
}

function tally<T>(items: ReadonlyArray<T>, key: (item: T) => string): Array<[string, number]> {
  const counts = new Map<string, number>()
  for (const item of items) {
    const value = key(item)
    counts.set(value, (counts.get(value) ?? 0) + 1)
  }
  return [...counts].sort((left, right) => right[1] - left[1])
}

function describe(row: CachedRow): string {
  return `${row.reference} [${row.source_language}/${row.ui_language}/${row.translation_style}/${row.generation_mode}]`
}

/* ------------------------------------------------------------------------- */
/* Modes                                                                     */
/* ------------------------------------------------------------------------- */

async function main(): Promise<void> {
  const argv = process.argv.slice(2)
  const flag = (name: string): string | null => {
    const withValue = argv.find((argument) => argument.startsWith(`--${name}=`))
    if (withValue) return withValue.slice(name.length + 3)
    return argv.includes(`--${name}`) ? '' : null
  }
  const mode = flag('verify') !== null
    ? 'verify'
    : flag('stage') !== null
      ? 'stage'
      : flag('checksum') !== null
        ? 'checksum'
        : flag('snapshot') !== null
          ? 'snapshot'
          : 'report'

  const { url, key } = credentials()
  const client = boundedClient(url, key)

  const rows = await fetchEnvelopeRows(client)
  const plans = rows.map(planRow)
  const blocked = plans.filter((plan) => plan.envelope === null)
  const writable = plans.filter((plan) => plan.envelope !== null)
  const truncated = writable.filter((plan) => plan.envelope!.truncated)

  console.log(`envelope rows: ${rows.length}`)
  for (const [cls, n] of tally(rows, (row) => `${row.source_language}/${row.ui_language}/${row.translation_style}/${row.generation_mode}`)) {
    console.log(`  ${cls}: ${n}`)
  }
  console.log('')
  console.log(`readable envelopes:   ${writable.length}`)
  console.log(`truncated envelopes:  ${truncated.length}${truncated.length > 0 ? ` (${truncated.map((plan) => plan.reference).join(', ')})` : ''}`)
  console.log(`unreadable:           ${blocked.length}`)
  for (const plan of blocked) console.log(`  PROBLEM ${describe(plan.row)}: ${plan.problem}`)
  console.log('')
  console.log(`insights salvaged:     ${writable.reduce((sum, plan) => sum + plan.envelope!.insights.length, 0)} across ${writable.filter((plan) => plan.envelope!.insights.length > 0).length} rows`)
  console.log(`word studies salvaged: ${writable.reduce((sum, plan) => sum + plan.envelope!.wordStudies.length, 0)} across ${writable.filter((plan) => plan.envelope!.wordStudies.length > 0).length} rows`)
  console.log(`model confidence kept: ${writable.filter((plan) => plan.envelope!.modelConfidence !== null).length} rows`)
  console.log('')

  if (mode === 'report') {
    for (const plan of writable.slice(0, 3)) {
      const envelope = plan.envelope!
      console.log(`--- ${plan.reference} (${plan.row.id})`)
      console.log(`stored length: ${plan.row.translation.length}`)
      console.log(`verse (${envelope.translation.length}): ${envelope.translation}`)
      console.log(`insights: ${envelope.insights.length}, word studies: ${envelope.wordStudies.length}, model confidence: ${envelope.modelConfidence}, truncated: ${envelope.truncated}`)
      console.log('')
    }
    const payload = {
      measured_at: new Date().toISOString().slice(0, 10),
      project_id: PROJECT_ID,
      table: `public.${CACHE_TABLE}`,
      predicate: "translation like '{%' and translation ~ '^\\{\\s*\"translation\"\\s*:'",
      cause:
        'pre-8b98fb5 interpretAiResponse substituted the whitespace-collapsed whole model reply as `translation` when JSON.parse failed (metadata.fallback = true)',
      counts: {
        envelope_rows: rows.length,
        readable: writable.length,
        truncated: truncated.length,
        unreadable: blocked.length,
      },
      salvage: {
        insights: writable.reduce((sum, plan) => sum + plan.envelope!.insights.length, 0),
        word_studies: writable.reduce((sum, plan) => sum + plan.envelope!.wordStudies.length, 0),
        model_confidence_rows: writable.filter((plan) => plan.envelope!.modelConfidence !== null).length,
      },
      rows: plans.map((plan) => ({
        id: plan.row.id,
        reference: plan.reference,
        stored_length: plan.row.translation.length,
        verse: plan.envelope?.translation ?? null,
        verse_length: plan.envelope?.translation.length ?? null,
        insights: plan.envelope?.insights ?? null,
        word_studies: plan.envelope?.wordStudies ?? null,
        model_confidence: plan.envelope?.modelConfidence ?? null,
        calibrated_confidence: plan.row.confidence,
        truncated: plan.envelope?.truncated ?? null,
        problem: plan.problem,
      })),
    }
    writeFileSync(INVENTORY, `${JSON.stringify(payload, null, 2)}\n`)
    console.log(`inventory: ${INVENTORY} (${statSync(INVENTORY).size} bytes)`)
    return
  }

  if (mode === 'snapshot') {
    const path = flag('out') || `/tmp/envelope-translation-preva-${Date.now()}.json`
    const payload = {
      taken_at: new Date().toISOString(),
      project_id: PROJECT_ID,
      table: `public.${CACHE_TABLE}`,
      note:
        'Pre-repair values for every row this repair writes, with a hash of every untouched column so "only translation, insights, word_studies and metadata moved" is provable. Restore by writing `translation`, `insights`, `word_studies` and `metadata` for these ids.',
      rows: writable.map((plan) => {
        const envelope = plan.envelope!
        return {
          id: plan.row.id,
          reference: plan.reference,
          translation: plan.row.translation,
          insights: plan.row.insights,
          word_studies: plan.row.word_studies,
          metadata: plan.row.metadata,
          calibrated_confidence: plan.row.confidence,
          original_text: plan.row.original_text,
          transliteration: plan.row.transliteration,
          unwrapped_translation: envelope.translation,
          unwrapped_insights: envelope.insights,
          unwrapped_word_studies: envelope.wordStudies,
          model_confidence: envelope.modelConfidence,
          truncated: envelope.truncated,
          untouched_columns_sha256: plan.untouchedSha256,
        }
      }),
    }
    writeFileSync(path, `${JSON.stringify(payload, null, 2)}\n`)
    console.log('')
    console.log(`snapshot: ${path} (${statSync(path).size} bytes, ${writable.length} rows)`)
    return
  }

  if (mode === 'checksum') {
    const snapshotPath = flag('snapshot')
    const target = snapshotPath
      ? await fetchRowsByIds(
          client,
          (JSON.parse(readFileSync(snapshotPath, 'utf8')) as { rows: Array<{ id: string }> }).rows.map((row) => row.id),
        )
      : rows
    console.log('')
    for (const column of [
      'original_text',
      'transliteration',
      'confidence',
      'confidence_breakdown',
      'usage_count',
      'created_at',
      'updated_at',
    ]) {
      console.log(`${column.padEnd(22)} ${populationChecksum(target, column)}`)
    }
    const untouched = createHash('sha256')
    for (const row of [...target].sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0))) {
      untouched.update(row.id)
      untouched.update('\u0000')
      untouched.update(untouchedHash(row))
      untouched.update('\u0001')
    }
    console.log(`${'untouched_columns'.padEnd(22)} ${untouched.digest('hex')}`)
    console.log(`${'rows'.padEnd(22)} ${target.length}`)
    if (!snapshotPath) {
      const counts = await tableCounts(client)
      for (const [name, value] of Object.entries(counts)) console.log(`${name.padEnd(22)} ${value}`)
    }
    return
  }

  if (mode === 'stage') {
    const snapshotPath = flag('snapshot')
    if (!snapshotPath) throw new Error('--stage requires --snapshot=<path>')
    const snapshot = JSON.parse(readFileSync(snapshotPath, 'utf8')) as {
      rows: Array<{
        id: string
        unwrapped_translation: string
        unaffected_columns_sha256?: string
        untouched_columns_sha256: string
      }>
    }
    const snapshotById = new Map(snapshot.rows.map((row) => [row.id, row]))
    const outside = writable.filter((plan) => !snapshotById.has(plan.row.id))
    if (outside.length > 0) {
      throw new Error(`${outside.length} planned rows are not in the backup snapshot; refusing`)
    }
    for (const plan of writable) {
      const expected = snapshotById.get(plan.row.id)!
      if (expected.unwrapped_translation !== plan.envelope!.translation) {
        throw new Error(`unwrapped translation drifted for ${plan.reference}; re-take the snapshot`)
      }
      if (expected.untouched_columns_sha256 !== plan.untouchedSha256) {
        throw new Error(`another column moved for ${plan.reference} since the snapshot; refusing`)
      }
    }
    console.log('')
    console.log(`staging ${writable.length} rows into public.${STAGING_TABLE}`)
    let staged = 0
    for (let index = 0; index < writable.length; index += STAGE_BATCH) {
      const batch = writable.slice(index, index + STAGE_BATCH)
      const payload = batch.map((plan) => {
        const envelope = plan.envelope!
        return {
          id: plan.row.id,
          reference: plan.reference,
          unwrapped_translation: envelope.translation,
          insights: envelope.insights,
          word_studies: envelope.wordStudies,
          model_confidence: envelope.modelConfidence,
          truncated: envelope.truncated,
        }
      })
      let written = 0
      let lastError: unknown = null
      for (let attempt = 1; attempt <= STAGE_ATTEMPTS && written === 0; attempt += 1) {
        const { data, error } = await client.from(STAGING_TABLE).upsert(payload, { onConflict: 'id' }).select('id')
        if (!error) {
          written = data?.length ?? 0
          break
        }
        lastError = error
        console.log(`  attempt ${attempt} rows ${index}-${index + batch.length - 1}: ${error.message}`)
        await new Promise((resolve) => setTimeout(resolve, 500 * attempt))
      }
      if (written !== batch.length) {
        const reason = lastError instanceof Error ? lastError.message : 'row count mismatch'
        throw new Error(
          `staged ${written}/${batch.length} rows for ${index}-${index + batch.length - 1} (${reason}); stopping`,
        )
      }
      staged += written
      console.log(`  staged ${staged}/${writable.length}`)
    }
    console.log(`staging complete: ${staged} rows in public.${STAGING_TABLE}`)
    return
  }

  if (mode === 'verify') {
    const snapshotPath = flag('snapshot')
    if (!snapshotPath) throw new Error('--verify requires --snapshot=<path>')
    const snapshot = JSON.parse(readFileSync(snapshotPath, 'utf8')) as {
      rows: Array<{
        id: string
        reference: string
        unwrapped_translation: string
        unwrapped_insights: unknown[]
        unwrapped_word_studies: unknown[]
        model_confidence: number | null
        untouched_columns_sha256: string
      }>
    }
    const current = await fetchRowsByIds(client, snapshot.rows.map((row) => row.id))
    const byId = new Map(current.map((row) => [row.id, row]))
    let applied = 0
    let notApplied = 0
    let untouchedMoved = 0
    let salvageMissing = 0
    const problems: string[] = []
    for (const expected of snapshot.rows) {
      const now = byId.get(expected.id)
      if (!now) {
        problems.push(`missing row ${expected.id} (${expected.reference})`)
        notApplied += 1
        continue
      }
      if (now.translation === expected.unwrapped_translation) applied += 1
      else {
        notApplied += 1
        if (problems.length < 10) problems.push(`not applied ${now.reference}`)
      }
      if (untouchedHash(now) !== expected.untouched_columns_sha256) {
        untouchedMoved += 1
        if (problems.length < 20) problems.push(`another column moved ${now.reference}`)
      }
      const metadata = (now.metadata ?? {}) as { envelope_salvage?: { model_confidence?: unknown } }
      if (expected.model_confidence !== null && metadata.envelope_salvage === undefined) {
        salvageMissing += 1
        if (problems.length < 30) problems.push(`model confidence not recorded ${now.reference}`)
      }
      if (JSON.stringify(now.insights ?? []) !== JSON.stringify(expected.unwrapped_insights)) {
        salvageMissing += 1
        if (problems.length < 30) problems.push(`insights not salvaged ${now.reference}`)
      }
      if (canonical(now.word_studies ?? []) !== canonical(expected.unwrapped_word_studies)) {
        salvageMissing += 1
        if (problems.length < 30) problems.push(`word studies not salvaged ${now.reference}`)
      }
    }
    console.log('')
    console.log(`verify: ${snapshot.rows.length} backed-up rows`)
    console.log(`  translation == unwrapped:      ${applied}`)
    console.log(`  translation still an envelope: ${notApplied}`)
    console.log(`  untouched columns changed:     ${untouchedMoved}`)
    console.log(`  salvage missing/mismatched:    ${salvageMissing}`)
    for (const problem of problems) console.log(`  PROBLEM ${problem}`)
    const counts = await tableCounts(client)
    console.log('')
    for (const [name, value] of Object.entries(counts)) console.log(`  ${name.padEnd(34)} ${value}`)
    if (notApplied > 0 || untouchedMoved > 0 || salvageMissing > 0 || problems.length > 0) {
      process.exitCode = 1
    }
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : String(error))
  process.exitCode = 1
})
