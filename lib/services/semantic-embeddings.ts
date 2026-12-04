/**
 * The semantic arm's two provider calls: embed one question, and ask pgvector
 * for the stored AIV verses nearest to it.
 *
 * This module is deliberately small and completely fail-open. It returns
 * `null` for every failure — no key, a provider error, a timeout, a malformed
 * vector, a vector-store error, an empty result — so the caller in
 * `study-context.ts` can fall through to the lexical path without a branch of
 * its own. Nothing here is reader-visible: no log line, no note, no error
 * string reaches an answer.
 *
 * It is dormant in production until `MISTRAL_API_KEY` is present. The store is
 * `passage_embeddings`, whose vector column is 1024-dimensional and whose rows
 * are written by the offline `scripts/embed-passages.ts`; the reference is
 * carried in `thematic_tags` (`ref:Genesis 1:1`) because the table predates this
 * feature and the session that built it had no DDL channel (no `psql`, no
 * migration tool), so the schema is the one `20250101000000_semantic_bible_search.sql`
 * already created and no new table, column, index or function was added. The
 * read is the table's own `search_similar_passages` RPC. See the dated section
 * appended to `docs/audits/2026-12-03-semantic-topic-retrieval.md` on 2026-12-04.
 */
import { createClient, type SupabaseClient } from '@supabase/supabase-js'

/** The embedding model and the dimension the store is built for. */
export const SEMANTIC_MODEL = 'mistral-embed'
export const SEMANTIC_DIMENSIONS = 1024

/**
 * The tag that marks a row's vector space. A row written by another model is
 * never returned, so two spaces cannot be mixed by a partial re-embed.
 */
export const SEMANTIC_MODEL_TAG = `model:${SEMANTIC_MODEL}`
/** The tag that carries the verse reference the packet needs. */
export const SEMANTIC_REFERENCE_PREFIX = 'ref:'

/**
 * The stored-candidate floor: a neighbour below this is not a reading.
 *
 * It is a junk filter, not the arm's class test. Measured on 2026-12-04, the
 * whole-corpus cosine distribution does NOT separate distress from ordinary
 * questions — `We are singing Psalm 23` tops out at 0.8369 and
 * `Explain the doctrine of justification by faith` at 0.8146, above 12 of the
 * 14 distress paraphrases (median 0.7592, max 0.8605) — so a floor high enough
 * to refuse a non-distress question would also refuse the class. Whether the arm
 * may run at all is decided in `study-context.ts` by the candidate-count gate.
 * The distributions are in the audit.
 */
export const SEMANTIC_FLOOR = 0.62

/**
 * Rows asked of pgvector. More than the eight the packet uses, so a reference the
 * corpus no longer prints can be replaced by the next neighbour, and so the
 * client-side model/translation filter cannot starve the packet. `search_similar_passages`
 * has no model filter of its own; one model is stored, and a second would need a
 * migration before this read could stay correct.
 */
export const SEMANTIC_CANDIDATE_CAP = 32

/** The packet's verse cap, the same eight the lexical and pastoral paths use. */
export const SEMANTIC_VERSE_CAP = 8

/**
 * The embedding round's own ceiling. A cold `mistral-embed` call is ~200-400 ms
 * and a warm one ~80 ms; three seconds is far above both and far inside the
 * 12 s packet budget.
 */
export const SEMANTIC_EMBED_TIMEOUT_MS = 3_000

/** The vector query's ceiling. The stored query is ~100-150 ms warm. */
export const SEMANTIC_QUERY_TIMEOUT_MS = 2_000

const EMBED_ENDPOINT = 'https://api.mistral.ai/v1/embeddings'

/** A question asked twice in one process (a battery, a retry) is embedded once. */
const QUESTION_CACHE_LIMIT = 256
const questionCache = new Map<string, number[]>()

/**
 * True when the arm may run at all. The key is the only switch: an operator who
 * removes it returns the whole Ask surface to the lexical path, with no other
 * change and no redeploy of data.
 */
export function semanticArmEnabled(): boolean {
  return Boolean(process.env.MISTRAL_API_KEY)
}

/** One stored neighbour: the reference the packet can display and its cosine similarity. */
export interface SemanticReference {
  reference: string
  similarity: number
}

/**
 * Parse a row's tags into the reference they carry. The store writes exactly
 * one `ref:` tag per row; a row without one (or with several) is dropped rather
 * than guessed at, because a wrong reference would display the wrong verse.
 */
export function referenceFromTags(tags: readonly unknown[] | null | undefined): string | null {
  if (!Array.isArray(tags)) return null
  const refs = tags
    .map((tag) => (typeof tag === 'string' && tag.startsWith(SEMANTIC_REFERENCE_PREFIX) ? tag.slice(SEMANTIC_REFERENCE_PREFIX.length).trim() : ''))
    .filter(Boolean)
  if (refs.length !== 1) return null
  return isReferenceShaped(refs[0]) ? refs[0] : null
}

/**
 * A stored reference, not arbitrary text. The shape is `Book C:V` with an
 * optional leading numeral for the books that carry one; the packet's own
 * reference parser does the rest downstream.
 */
export function isReferenceShaped(value: string): boolean {
  return /^(?:[1-3]\s)?[A-Z][A-Za-z]*(?:\s[A-Z][A-Za-z]*)*\s\d{1,3}:\d{1,3}$/.test(value)
}

/** True for a vector the store can compare: 1024 finite numbers. */
export function isSemanticVector(value: unknown): value is number[] {
  return (
    Array.isArray(value) &&
    value.length === SEMANTIC_DIMENSIONS &&
    value.every((item) => typeof item === 'number' && Number.isFinite(item))
  )
}

/**
 * Rank the rows the vector query returned: keep the model's own rows, parse
 * their references, drop anything below the floor or without a usable
 * reference, de-duplicate, order nearest first and cap at the packet's eight.
 */
export function selectSemanticReferences(
  rows: ReadonlyArray<{ tags?: unknown; similarity?: unknown }> | null | undefined,
  floor: number = SEMANTIC_FLOOR,
  cap: number = SEMANTIC_VERSE_CAP,
): SemanticReference[] {
  if (!Array.isArray(rows) || rows.length === 0) return []
  const seen = new Set<string>()
  const picked: SemanticReference[] = []
  for (const row of rows) {
    if (typeof row?.similarity !== 'number' || !Number.isFinite(row.similarity)) continue
    if (row.similarity < floor) continue
    const reference = referenceFromTags(row.tags as unknown[])
    if (!reference || seen.has(reference)) continue
    seen.add(reference)
    picked.push({ reference, similarity: row.similarity })
  }
  // The store orders by distance, and its rows already arrive nearest first;
  // sorting again is a no-op except for two neighbours whose cosines differ in
  // the fifth decimal, where an index scan under load was measured swapping
  // their order between runs (2 of 6 on 2026-12-04). Order is part of the
  // packet the reader sees, so it is made a property of the numbers rather than
  // of the scan: similarity descending, then the reference as the tie-break.
  picked.sort((a, b) => b.similarity - a.similarity || a.reference.localeCompare(b.reference))
  return picked.slice(0, cap)
}

function semanticClient(): SupabaseClient | null {
  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) return null
  return createClient(url, key, { auth: { persistSession: false } })
}

async function fetchWithTimeout(url: string, init: RequestInit, timeoutMs: number): Promise<Response | null> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  try {
    return await fetch(url, { ...init, signal: controller.signal })
  } catch {
    return null
  } finally {
    clearTimeout(timer)
  }
}

/**
 * Embed one question, or return `null`.
 *
 * The key is checked first so a keyless production does not even build a
 * request. Failures are swallowed by design: this arm is an improvement on a
 * path that already works, so it has no failure mode the reader should see.
 */
export async function embedQuestion(
  question: string,
  timeoutMs: number = SEMANTIC_EMBED_TIMEOUT_MS,
): Promise<number[] | null> {
  const key = process.env.MISTRAL_API_KEY
  if (!key) return null
  const text = question.trim()
  if (!text) return null
  const cached = questionCache.get(text)
  if (cached) return cached

  const response = await fetchWithTimeout(
    EMBED_ENDPOINT,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
      body: JSON.stringify({ model: SEMANTIC_MODEL, input: [text] }),
    },
    timeoutMs,
  )
  if (!response || !response.ok) return null

  let payload: unknown
  try {
    payload = await response.json()
  } catch {
    return null
  }
  const data =
    payload && typeof payload === 'object' && Array.isArray((payload as { data?: unknown }).data)
      ? ((payload as { data: Array<{ embedding?: unknown }> }).data)
      : null
  const vector = data?.[0]?.embedding
  if (!isSemanticVector(vector)) return null

  if (questionCache.size >= QUESTION_CACHE_LIMIT) {
    const oldest = questionCache.keys().next().value
    if (typeof oldest === 'string') questionCache.delete(oldest)
  }
  questionCache.set(text, vector)
  return vector
}

/**
 * The nearest stored AIV verses to a question embedding, above the floor.
 *
 * `passage_embeddings` predates this feature, so the RPC returns `passage`,
 * `translation`, `similarity` and `thematic_tags` rather than a reference
 * column; the reference rides in the tags. A row whose `translation` is not
 * `AIV`, or whose tags do not name this model, is not this arm's row and is
 * skipped.
 */
export async function searchSimilarReferences(
  embedding: readonly number[],
  options: { floor?: number; count?: number; timeoutMs?: number } = {},
): Promise<SemanticReference[] | null> {
  if (!isSemanticVector(embedding)) return null
  const client = semanticClient()
  if (!client) return null
  const floor = options.floor ?? SEMANTIC_FLOOR
  const count = options.count ?? SEMANTIC_CANDIDATE_CAP
  const timeoutMs = options.timeoutMs ?? SEMANTIC_QUERY_TIMEOUT_MS

  const query = client.rpc('search_similar_passages', {
    query_embedding: JSON.stringify(embedding),
    match_threshold: floor,
    match_count: count,
  })
  const settled = await Promise.race([
    query.then((result) => result),
    new Promise<null>((resolve) => setTimeout(() => resolve(null), timeoutMs)),
  ])
  if (!settled || settled.error || !Array.isArray(settled.data)) return null

  const rows = settled.data
    .filter((row: { translation?: unknown }) => row?.translation === 'AIV')
    .map((row: { thematic_tags?: unknown; similarity?: unknown }) => ({
      tags: Array.isArray(row.thematic_tags) ? row.thematic_tags : [],
      similarity: row.similarity,
    }))
    .filter((row: { tags: unknown[] }) => row.tags.includes(SEMANTIC_MODEL_TAG))

  return selectSemanticReferences(rows, floor, count)
}

/** Test seam: clear the per-process question cache. */
export function resetSemanticQuestionCache(): void {
  questionCache.clear()
}
