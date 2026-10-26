/**
 * Persistence boundary for historical_texts.
 *
 * Writes use a single UPSERT on `import_key` (the natural-key hash). That is the
 * crucial difference from the old scripts, which did a SELECT then an INSERT and
 * had no explicit conflict target.
 */

import type { SupabaseClient } from '@supabase/supabase-js'

import { ImportError, type HistoricalTextRow, type ScopeKey } from './types'

export interface HistoricalTextStore {
  /** Upsert a complete volume's rows. Must be atomic from the caller's view. */
  upsertRows(rows: HistoricalTextRow[]): Promise<number>
  /** Delete rows for this author/work whose key is missing or not in keepKeys. */
  deleteStaleRows(scope: ScopeKey, keepKeys: string[]): Promise<number>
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

export function createSupabaseStore(client: SupabaseClient): HistoricalTextStore {
  return {
    async upsertRows(rows: HistoricalTextRow[]): Promise<number> {
      if (rows.length === 0) return 0

      const { error, count } = await client.from('historical_texts').upsert(rows, {
        onConflict: 'import_key',
        ignoreDuplicates: false,
        count: 'exact',
      })

      if (error) {
        const hint = /import_key|on conflict|there is no unique or exclusion constraint/i.test(error.message)
          ? ' — apply supabase/migrations/20261026110000_historical_texts_provenance.sql first'
          : ''
        throw new ImportError('upsert_failed', `upsert failed for ${rows[0].author} - ${rows[0].work_title}: ${error.message}${hint}`, {
          code: error.code,
          details: error.details,
          hint: error.hint,
        })
      }

      return count ?? rows.length
    },

    async deleteStaleRows(scope: ScopeKey, keepKeys: string[]): Promise<number> {
      if (keepKeys.length === 0) {
        throw new ImportError('refusing_empty_prune', 'refusing to prune with an empty keep-set')
      }

      let deleted = 0

      // 1. Legacy rows written before this importer carried an import_key.
      const legacy = await client
        .from('historical_texts')
        .delete({ count: 'exact' })
        .eq('author', scope.author)
        .eq('work_title', scope.workTitle)
        .is('import_key', null)

      if (legacy.error) {
        throw new ImportError('prune_failed', `failed to delete legacy rows: ${legacy.error.message}`, {
          code: legacy.error.code,
        })
      }
      deleted += legacy.count ?? 0

      // 2. Rows whose key belongs to an older chunking/edition of this work.
      const quotedKeys = keepKeys.map((key) => `"${key.replace(/"/g, '')}"`).join(',')
      const stale = await client
        .from('historical_texts')
        .delete({ count: 'exact' })
        .eq('author', scope.author)
        .eq('work_title', scope.workTitle)
        .not('import_key', 'in', `(${quotedKeys})`)

      if (stale.error) {
        throw new ImportError('prune_failed', `failed to delete stale rows: ${stale.error.message}`, {
          code: stale.error.code,
        })
      }
      deleted += stale.count ?? 0

      return deleted
    },
  }
}
