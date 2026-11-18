/**
 * The table digest a cache write must leave unchanged.
 *
 * Same definition the 2026-11-17 full-canon warm used
 * (`scripts/warm-canon-cache.ts:701-716`): SHA-256 over identity plus the five
 * prose columns, one hash per row, then one hash over the sorted `id:hash`
 * lines. A re-grade writes `metadata` only, so this digest must be identical
 * before and after, and the row count must not move.
 *
 * `metadataDigest` is the second half of the proof: it lets the operator show
 * that the *only* metadata that changed belongs to the rows this pass wrote,
 * rather than asserting it.
 */
import { sourceTextHash } from '../../lib/aiv/source-text'
import { stableStringify } from './aiv-regrade'

export interface ProseColumns {
  id: string
  reference: string
  source_language: string
  ui_language: string
  translation_style: string
  generation_mode: string
  original_text: string | null
  transliteration: string | null
  translation: string | null
  insights: unknown
  word_studies: unknown
}

export interface DigestRow extends ProseColumns {
  metadata: unknown
}

export interface TableSnapshot {
  rows: number
  /** SHA-256 over every row's identity + prose. */
  prose: string
  /** SHA-256 over every row's metadata. */
  metadata: string
  byId: Map<string, { prose: string; metadata: string }>
}

/** SHA-256 over identity + prose, one row. Stable jsonb ordering. */
export function proseDigest(row: ProseColumns): string {
  return sourceTextHash(
    [
      row.reference,
      row.source_language,
      row.ui_language,
      row.translation_style,
      row.generation_mode,
      row.original_text ?? '',
      row.transliteration ?? '',
      row.translation ?? '',
      JSON.stringify(row.insights ?? null),
      JSON.stringify(row.word_studies ?? null),
    ].join('\u001f'),
  )
}

/** SHA-256 over the whole metadata document, keys sorted. */
export function metadataDigest(metadata: unknown): string {
  return sourceTextHash(stableStringify(metadata ?? null))
}

/** One hash over `id:hash` pairs, sorted by id, so the whole table is one number. */
function combine(byId: Map<string, string>): string {
  return sourceTextHash(
    [...byId.entries()]
      .sort(([left], [right]) => (left < right ? -1 : left > right ? 1 : 0))
      .map(([id, hash]) => `${id}:${hash}`)
      .join('\n'),
  )
}

/**
 * One hash over `id:hash` pairs, sorted by id, so a whole table is one number.
 *
 * Exported for a streaming reader: an audit that pages 31k rows hashes each
 * row as it reads and combines the per-row hashes at the end, rather than
 * holding the five prose columns in memory only to call `snapshotRows` once.
 * The format is the same one `snapshotRows` builds a snapshot with.
 */
export function combineDigests(byId: Map<string, string>): string {
  return combine(byId)
}

/** Build a snapshot from already-fetched rows (the script pages the table). */
export function snapshotRows(rows: ReadonlyArray<DigestRow>): TableSnapshot {
  const proseById = new Map<string, string>()
  const metadataById = new Map<string, string>()
  const byId = new Map<string, { prose: string; metadata: string }>()
  for (const row of rows) {
    const prose = proseDigest(row)
    const metadata = metadataDigest(row.metadata)
    proseById.set(row.id, prose)
    metadataById.set(row.id, metadata)
    byId.set(row.id, { prose, metadata })
  }
  return {
    rows: rows.length,
    prose: combine(proseById),
    metadata: combine(metadataById),
    byId,
  }
}

export interface SnapshotDiff {
  rowDelta: number
  created: string[]
  deleted: string[]
  proseMoved: string[]
  metadataMoved: string[]
}

/** What changed between two snapshots of the same table. */
export function diffSnapshots(before: TableSnapshot, after: TableSnapshot): SnapshotDiff {
  const created: string[] = []
  const deleted: string[] = []
  const proseMoved: string[] = []
  const metadataMoved: string[] = []
  for (const id of after.byId.keys()) if (!before.byId.has(id)) created.push(id)
  for (const [id, hash] of before.byId) {
    const next = after.byId.get(id)
    if (!next) {
      deleted.push(id)
      continue
    }
    if (next.prose !== hash.prose) proseMoved.push(id)
    if (next.metadata !== hash.metadata) metadataMoved.push(id)
  }
  created.sort()
  deleted.sort()
  proseMoved.sort()
  metadataMoved.sort()
  return { rowDelta: after.rows - before.rows, created, deleted, proseMoved, metadataMoved }
}
