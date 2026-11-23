/**
 * Persistence boundary for historical_texts.
 *
 * Writes UPSERT on `import_key` (the natural-key hash). That is the crucial
 * difference from the old scripts, which did a SELECT then an INSERT and had no
 * explicit conflict target.
 *
 * The upsert is split into batches because one statement carrying a whole
 * volume times out: the Summa Theologica is 3,738 rows and ~12 MB of text, and
 * Postgres cancels the statement before it commits. Each batch is still an
 * upsert on the natural key, so a retry after a failed batch rewrites the rows it
 * already wrote instead of duplicating them; `deleteStaleRows` runs only after
 * every batch has succeeded.
 */

import type { SupabaseClient } from '@supabase/supabase-js'

import { ImportError, type HistoricalTextRow, type ScopeKey } from './types'

export interface HistoricalTextStore {
  /** Upsert a complete volume's rows. Must be atomic from the caller's view. */
  upsertRows(rows: HistoricalTextRow[]): Promise<number>
  /** Delete rows for this author/work whose key is missing or not in keepKeys. */
  deleteStaleRows(scope: ScopeKey, keepKeys: string[]): Promise<number>
  /**
   * Stored content hashes by import key, used by a work assembled from several
   * volumes: a row whose hash already matches is not rewritten, so re-running
   * the import leaves an already-verified volume untouched. Optional so the
   * narrow test stores do not have to implement it; a store without it simply
   * rewrites identical rows (the upsert is still idempotent).
   */
  readContentHashes?(scope: ScopeKey): Promise<Map<string, string>>
}

export interface LegacyHistoricalTextRow extends Omit<HistoricalTextRow, 'import_key'> {
  import_key: string | null
}

/**
 * In-memory store used by tests and `--dry-run`. Mirrors the semantics of the
 * Supabase implementation, including the "NULL import_key is stale" rule.
 */
export class MemoryStore implements HistoricalTextStore {
  private readonly rows = new Map<string, LegacyHistoricalTextRow>()
  private readonly legacyRows: LegacyHistoricalTextRow[] = []
  upsertCalls = 0
  deleteCalls = 0

  seedLegacyRow(row: Omit<HistoricalTextRow, 'import_key'>): void {
    this.legacyRows.push({ ...row, import_key: null })
  }

  async upsertRows(rows: HistoricalTextRow[]): Promise<number> {
    this.upsertCalls += 1
    for (const row of rows) {
      const existing = this.rows.get(row.import_key)
      this.rows.set(row.import_key, existing ? { ...existing, ...row } : { ...row })
    }
    return rows.length
  }

  async deleteStaleRows(scope: ScopeKey, keepKeys: string[]): Promise<number> {
    if (keepKeys.length === 0) {
      throw new ImportError('refusing_empty_prune', 'refusing to prune with an empty keep-set')
    }
    this.deleteCalls += 1
    const keep = new Set(keepKeys)
    let deleted = 0

    for (const [key, row] of [...this.rows]) {
      if (row.author !== scope.author || row.work_title !== scope.workTitle) continue
      if (!keep.has(key)) {
        this.rows.delete(key)
        deleted += 1
      }
    }

    for (let i = this.legacyRows.length - 1; i >= 0; i--) {
      const row = this.legacyRows[i]
      if (row.author !== scope.author || row.work_title !== scope.workTitle) continue
      this.legacyRows.splice(i, 1)
      deleted += 1
    }

    return deleted
  }

  async readContentHashes(scope: ScopeKey): Promise<Map<string, string>> {
    const hashes = new Map<string, string>()
    for (const [key, row] of this.rows) {
      if (row.author !== scope.author || row.work_title !== scope.workTitle) continue
      hashes.set(key, row.content_sha256)
    }
    return hashes
  }

  allRows(): Array<LegacyHistoricalTextRow & { isLegacy: boolean }> {
    return [
      ...[...this.rows.values()].map((row) => ({ ...row, isLegacy: false })),
      ...this.legacyRows.map((row) => ({ ...row, isLegacy: true })),
    ]
  }

  count(): number {
    return this.rows.size + this.legacyRows.length
  }
}

/**
 * Rows per upsert statement. Sized so the largest work's statement stays well
 * inside PostgREST's and Postgres's time limits; a batch is bounded by rows, not
 * bytes, because one article can be several kilobytes.
 */
const UPSERT_BATCH = 100

export function createSupabaseStore(client: SupabaseClient): HistoricalTextStore {
  return {
    async upsertRows(rows: HistoricalTextRow[]): Promise<number> {
      if (rows.length === 0) return 0

      let written = 0
      for (let offset = 0; offset < rows.length; offset += UPSERT_BATCH) {
        const batch = rows.slice(offset, offset + UPSERT_BATCH)
        const { error, count } = await client.from('historical_texts').upsert(batch, {
          onConflict: 'import_key',
          ignoreDuplicates: false,
          count: 'exact',
        })

        if (error) {
          const hint = /import_key|on conflict|there is no unique or exclusion constraint/i.test(error.message)
            ? ' — apply supabase/migrations/20261026110000_historical_texts_provenance.sql first'
            : ''
          throw new ImportError(
            'upsert_failed',
            `upsert failed for ${rows[0].author} - ${rows[0].work_title} at row ${offset + 1}-${offset + batch.length}: ${error.message}${hint}`,
            { code: error.code, details: error.details, hint: error.hint },
          )
        }
        written += count ?? batch.length
      }

      return written
    },

    async readContentHashes(scope: ScopeKey): Promise<Map<string, string>> {
      const hashes = new Map<string, string>()
      for (let from = 0; ; from += 1000) {
        const page = await client
          .from('historical_texts')
          .select('import_key, content_sha256')
          .eq('author', scope.author)
          .eq('work_title', scope.workTitle)
          .not('import_key', 'is', null)
          .order('id')
          .range(from, from + 999)

        if (page.error) {
          throw new ImportError('fingerprint_failed', `failed to read stored hashes: ${page.error.message}`, {
            code: page.error.code,
          })
        }
        const batch = (page.data ?? []) as Array<{ import_key: string; content_sha256: string | null }>
        for (const row of batch) {
          if (row.content_sha256) hashes.set(row.import_key, row.content_sha256)
        }
        if (batch.length < 1000) break
      }
      return hashes
    },

    async deleteStaleRows(scope: ScopeKey, keepKeys: string[]): Promise<number> {
      if (keepKeys.length === 0) {
        throw new ImportError('refusing_empty_prune', 'refusing to prune with an empty keep-set')
      }

      // Read the work's current keys, then delete the stale rows by id. A
      // NOT IN list of every kept key is not an option: the Summa alone has
      // 3,738 keys, which exceeds the proxy's URL limit (HTTP 414) and the
      // request never reaches Postgres.
      const existing: Array<{ id: string; import_key: string | null }> = []
      for (let from = 0; ; from += 1000) {
        const page = await client
          .from('historical_texts')
          .select('id, import_key')
          .eq('author', scope.author)
          .eq('work_title', scope.workTitle)
          .order('id')
          .range(from, from + 999)

        if (page.error) {
          throw new ImportError('prune_failed', `failed to read existing rows: ${page.error.message}`, {
            code: page.error.code,
          })
        }
        const batch = (page.data ?? []) as Array<{ id: string; import_key: string | null }>
        existing.push(...batch)
        if (batch.length < 1000) break
      }

      const keep = new Set(keepKeys)
      // A row written before the provenance migration has no key; it duplicates
      // the imported copy exactly, so it is stale by definition.
      const staleIds = existing
        .filter((row) => typeof row.import_key !== 'string' || !keep.has(row.import_key))
        .map((row) => row.id)

      let deleted = 0
      for (let offset = 0; offset < staleIds.length; offset += 200) {
        const batch = staleIds.slice(offset, offset + 200)
        const result = await client.from('historical_texts').delete({ count: 'exact' }).in('id', batch)
        if (result.error) {
          throw new ImportError('prune_failed', `failed to delete stale rows: ${result.error.message}`, {
            code: result.error.code,
          })
        }
        deleted += result.count ?? 0
      }

      return deleted
    },
  }
}
