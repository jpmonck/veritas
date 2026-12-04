/**
 * Embed the stored AIV verses for the Ask surface's semantic arm.
 *
 * One row per distinct `reference`, not per `cached_translations` row: the
 * table holds 31,290 rows over 31,228 references (measured 2026-12-03), and the
 * extra 62 are regraded duplicates whose prose is the same verse. The text
 * embedded is the AIV theological `auto` rendering the topic packet already
 * displays, with quarantined rows dropped — the same selection
 * `readStoredVerses` makes, so the vector is the text the reader would see.
 *
 * Rows go to `passage_embeddings` with `translation = 'AIV'` and the reference
 * and model in `thematic_tags` (`model:mistral-embed`, `ref:Genesis 1:1`). That
 * table predates this feature and the read path's RPC returns `thematic_tags`,
 * so the tags carry the key rather than a new column.
 *
 * Idempotent: a reference already stored for this model is skipped unless
 * `--since` selects it for a refresh. Re-running converges; an interrupted run
 * resumes where it stopped.
 *
 * Usage:
 *   node --env-file=.env.local node_modules/tsx/dist/cli.mjs \
 *     scripts/embed-passages.ts [--dry-run] [--limit N] [--since ISO] [--batch N] [--force]
 *
 * `--dry-run` prints the plan (reference count, token and cost estimate) and
 * writes nothing. `--limit` embeds at most N references this run. `--since`
 * re-embeds references whose stored AIV row was created or updated at or after
 * the given ISO timestamp, replacing their vectors. `--force` ignores the
 * already-stored set. The key is read from `MISTRAL_API_KEY` and is never
 * printed.
 */
import { createClient } from '@supabase/supabase-js'
import { normaliseReference } from '@/lib/services/general-tools'
import {
  SEMANTIC_DIMENSIONS,
  SEMANTIC_MODEL,
  SEMANTIC_MODEL_TAG,
  SEMANTIC_REFERENCE_PREFIX,
} from '@/lib/services/semantic-embeddings'

const EMBED_ENDPOINT = 'https://api.mistral.ai/v1/embeddings'
const PAGE = 1_000
const DEFAULT_BATCH = 128
const MAX_BATCH = 512
const REQUEST_TIMEOUT_MS = 60_000
const RETRIES = 3
/** The published `mistral-embed` rate at the time of writing; used only for the estimate line. */
const USD_PER_MILLION_TOKENS = 0.1

interface VerseRow {
  reference: string
  text: string
  updatedAt: string
}

interface Options {
  dryRun: boolean
  limit: number
  since: string | null
  batch: number
  force: boolean
}

function parseArgs(argv: readonly string[]): Options {
  const options: Options = { dryRun: false, limit: Infinity, since: null, batch: DEFAULT_BATCH, force: false }
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index]
    if (arg === '--dry-run') options.dryRun = true
    else if (arg === '--force') options.force = true
    else if (arg === '--limit') options.limit = Number(argv[++index])
    else if (arg === '--since') options.since = argv[++index] ?? null
    else if (arg === '--batch') options.batch = Math.min(MAX_BATCH, Math.max(1, Number(argv[++index])))
    else {
      console.error(`unknown argument: ${arg}`)
      process.exit(2)
    }
  }
  if (!Number.isFinite(options.limit) || options.limit < 1) options.limit = Infinity
  if (options.since && Number.isNaN(Date.parse(options.since))) {
    console.error(`--since is not a timestamp: ${options.since}`)
    process.exit(2)
  }
  return options
}

function serviceClient() {
  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) {
    console.error('SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are required')
    process.exit(2)
  }
  return createClient(url, key, { auth: { persistSession: false } })
}

function quarantined(metadata: unknown): boolean {
  if (!metadata || typeof metadata !== 'object') return false
  const record = metadata as { quarantined?: unknown; verification?: { quarantined?: unknown } }
  return record.quarantined === true || record.verification?.quarantined === true
}

/** Every distinct AIV verse, first stored row per reference. */
async function readVerses(client: ReturnType<typeof serviceClient>): Promise<VerseRow[]> {
  const rows: Array<{ reference: string; translation: string; metadata: unknown; created_at: string; updated_at?: string | null }> = []
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await client
      .from('cached_translations')
      .select('reference, translation, metadata, created_at, updated_at')
      .eq('ui_language', 'en')
      .eq('translation_style', 'theological')
      .eq('generation_mode', 'auto')
      .order('reference')
      .order('created_at')
      .range(from, from + PAGE - 1)
    if (error) {
      console.error(`cached_translations read failed: ${error.message}`)
      process.exit(1)
    }
    if (!data || data.length === 0) break
    rows.push(...data as typeof rows)
    if (data.length < PAGE) break
  }

  const byReference = new Map<string, VerseRow>()
  for (const row of rows) {
    const reference = String(row.reference || '').trim()
    const text = String(row.translation || '').replace(/\s+/g, ' ').trim()
    if (!reference || !text || quarantined(row.metadata)) continue
    if (byReference.has(reference)) continue
    byReference.set(reference, {
      reference,
      text,
      updatedAt: String(row.updated_at || row.created_at || ''),
    })
  }
  return [...byReference.values()].sort((a, b) => a.reference.localeCompare(b.reference))
}

/** The references already stored for this model, with the row ids a refresh replaces. */
async function readStored(client: ReturnType<typeof serviceClient>): Promise<Map<string, string>> {
  const stored = new Map<string, string>()
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await client
      .from('passage_embeddings')
      .select('id, thematic_tags')
      .contains('thematic_tags', [SEMANTIC_MODEL_TAG])
      .order('id')
      .range(from, from + PAGE - 1)
    if (error) {
      console.error(`passage_embeddings read failed: ${error.message}`)
      process.exit(1)
    }
    if (!data || data.length === 0) break
    for (const row of data as Array<{ id: string; thematic_tags: string[] | null }>) {
      const reference = (row.thematic_tags ?? [])
        .filter((tag) => typeof tag === 'string' && tag.startsWith(SEMANTIC_REFERENCE_PREFIX))
        .map((tag) => tag.slice(SEMANTIC_REFERENCE_PREFIX.length))[0]
      if (reference && !stored.has(reference)) stored.set(reference, row.id)
    }
    if (data.length < PAGE) break
  }
  return stored
}

async function embedBatch(texts: readonly string[], apiKey: string): Promise<{ vectors: number[][]; tokens: number }> {
  let lastError = ''
  for (let attempt = 0; attempt < RETRIES; attempt += 1) {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS)
    try {
      const response = await fetch(EMBED_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
        body: JSON.stringify({ model: SEMANTIC_MODEL, input: texts }),
        signal: controller.signal,
      })
      if (!response.ok) {
        lastError = `HTTP ${response.status} ${(await response.text()).slice(0, 200)}`
        throw new Error(lastError)
      }
      const payload = (await response.json()) as {
        data?: Array<{ embedding?: number[] }>
        usage?: { total_tokens?: number }
      }
      const vectors = (payload.data ?? []).map((item) => item.embedding ?? [])
      if (vectors.length !== texts.length) throw new Error(`short batch: ${vectors.length}/${texts.length}`)
      for (const vector of vectors) {
        if (!Array.isArray(vector) || vector.length !== SEMANTIC_DIMENSIONS) {
          throw new Error(`vector dimension ${vector?.length ?? 0}, expected ${SEMANTIC_DIMENSIONS}`)
        }
      }
      return { vectors, tokens: payload.usage?.total_tokens ?? 0 }
    } catch (error) {
      lastError = error instanceof Error ? error.message : String(error)
      if (attempt < RETRIES - 1) await new Promise((resolve) => setTimeout(resolve, 1_500 * (attempt + 1)))
    } finally {
      clearTimeout(timer)
    }
  }
  throw new Error(`embedding batch failed after ${RETRIES} attempts: ${lastError}`)
}

async function main() {
  const options = parseArgs(process.argv.slice(2))
  const apiKey = process.env.MISTRAL_API_KEY
  if (!apiKey) {
    console.error('MISTRAL_API_KEY is not set; nothing to do')
    process.exit(2)
  }
  const client = serviceClient()

  console.log(`model ${SEMANTIC_MODEL} · ${SEMANTIC_DIMENSIONS} dimensions · batch ${options.batch}`)
  const verses = await readVerses(client)
  const stored = await readStored(client)
  console.log(`corpus: ${verses.length} distinct AIV references, ${stored.size} already embedded`)

  const since = options.since ? Date.parse(options.since) : null
  let pending = verses.filter((verse) => {
    if (options.force) return true
    if (since !== null && Date.parse(verse.updatedAt) >= since) return true
    return !stored.has(verse.reference)
  })
  if (pending.length > options.limit) pending = pending.slice(0, options.limit)

  const characters = pending.reduce((sum, verse) => sum + verse.text.length, 0)
  const estimatedTokens = Math.round(characters / 3.6)
  console.log(
    `plan: ${pending.length} to embed, ${characters.toLocaleString()} characters, ` +
      `~${estimatedTokens.toLocaleString()} tokens, ~$${((estimatedTokens / 1_000_000) * USD_PER_MILLION_TOKENS).toFixed(4)}`,
  )
  if (options.dryRun || pending.length === 0) return

  const started = Date.now()
  let done = 0
  let tokens = 0
  for (let start = 0; start < pending.length; start += options.batch) {
    const batch = pending.slice(start, start + options.batch)
    const { vectors, tokens: used } = await embedBatch(batch.map((verse) => verse.text), apiKey)
    tokens += used

    // A refresh replaces the reference's vector rather than adding a second
    // one: two rows for one reference would let the older text win a near-tie.
    const replaced = batch.map((verse) => stored.get(verse.reference)).filter((id): id is string => Boolean(id))
    if (replaced.length > 0) {
      const { error } = await client.from('passage_embeddings').delete().in('id', replaced)
      if (error) {
        console.error(`delete of replaced rows failed: ${error.message}`)
        process.exit(1)
      }
    }

    const rows = batch.map((verse, index) => {
      const normalised = normaliseReference(verse.reference)
      return {
        passage: verse.text,
        translation: 'AIV',
        embedding: JSON.stringify(vectors[index]),
        thematic_tags: [SEMANTIC_MODEL_TAG, `${SEMANTIC_REFERENCE_PREFIX}${verse.reference}`],
        book: normalised?.book ?? null,
        chapter: normalised?.chapter ?? null,
        verse_start: normalised?.verse ?? null,
        verse_end: normalised?.endVerse ?? null,
      }
    })
    const { error } = await client.from('passage_embeddings').insert(rows)
    if (error) {
      console.error(`insert failed at ${start}: ${error.message}`)
      process.exit(1)
    }

    done += batch.length
    const elapsed = (Date.now() - started) / 1000
    const rate = done / Math.max(elapsed, 0.001)
    const remaining = (pending.length - done) / Math.max(rate, 0.001)
    if (start % (options.batch * 10) === 0 || done === pending.length) {
      console.log(
        `embedded ${done}/${pending.length} · ${tokens.toLocaleString()} tokens · ` +
          `${elapsed.toFixed(1)}s · ~${remaining.toFixed(0)}s left`,
      )
    }
  }

  const seconds = (Date.now() - started) / 1000
  console.log(
    `done: ${done} vectors in ${seconds.toFixed(1)}s · ${tokens.toLocaleString()} tokens · ` +
      `~$${((tokens / 1_000_000) * USD_PER_MILLION_TOKENS).toFixed(4)}`,
  )
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error)
  process.exit(1)
})
