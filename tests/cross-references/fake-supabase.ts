/**
 * A tiny in-memory stand-in for the slice of PostgREST the lexical
 * cross-reference service uses.
 *
 * It implements exactly `from(table).select(...).eq/.in/.order/.limit` and
 * resolves like a PostgREST request: filters are applied, `count` is the total
 * BEFORE the limit (which is what `Prefer: count=exact` means), rows are sorted
 * by the requested order and then sliced. That detail is what makes the cap
 * tests meaningful - a fake that returned the slice length as the count could
 * not distinguish "the whole corpus" from "the first page".
 *
 * No network, no Supabase import.
 */
import type {
  LexicalDataClient,
  LexicalQueryBuilder,
  LexicalQueryResult,
} from '@/lib/services/lexical-cross-references'

export type FakeRow = Record<string, unknown>

interface Filter {
  column: string
  values: unknown[]
  op: 'eq' | 'in'
}

interface Order {
  column: string
  ascending: boolean
}

export interface RecordedQuery {
  table: string
  columns: string
  countRequested: boolean
  filters: Filter[]
  orders: Order[]
  limit: number | null
}

class FakeBuilder implements LexicalQueryBuilder {
  private readonly filters: Filter[] = []
  private readonly orders: Order[] = []
  private limitValue: number | null = null
  private readonly countRequested: boolean

  constructor(
    private readonly client: FakeSupabase,
    private readonly table: string,
    private readonly columns: string,
    countRequested: boolean,
  ) {
    this.countRequested = countRequested
  }

  eq(column: string, value: string | number): LexicalQueryBuilder {
    this.filters.push({ column, values: [value], op: 'eq' })
    return this
  }

  in(column: string, values: readonly (string | number)[]): LexicalQueryBuilder {
    this.filters.push({ column, values: [...values], op: 'in' })
    return this
  }

  order(column: string, options?: { ascending?: boolean }): LexicalQueryBuilder {
    this.orders.push({ column, ascending: options?.ascending !== false })
    return this
  }

  limit(count: number): LexicalQueryBuilder {
    this.limitValue = count
    return this
  }

  then<TResult1 = LexicalQueryResult, TResult2 = never>(
    onfulfilled?: ((value: LexicalQueryResult) => TResult1 | PromiseLike<TResult1>) | null,
    onrejected?: ((reason: unknown) => TResult2 | PromiseLike<TResult2>) | null,
  ): PromiseLike<TResult1 | TResult2> {
    return Promise.resolve(this.client.execute(this.describe())).then(onfulfilled, onrejected)
  }

  private describe(): RecordedQuery {
    return {
      table: this.table,
      columns: this.columns,
      countRequested: this.countRequested,
      filters: this.filters,
      orders: this.orders,
      limit: this.limitValue,
    }
  }
}

export class FakeSupabase implements LexicalDataClient {
  tables: Record<string, FakeRow[]> = {}
  /** Table name -> error message. Simulates an outage without a network. */
  errors: Record<string, string> = {}
  readonly queries: RecordedQuery[] = []

  constructor(tables: Record<string, FakeRow[]> = {}) {
    this.tables = tables
  }

  reset(tables: Record<string, FakeRow[]> = {}): void {
    this.tables = tables
    this.errors = {}
    this.queries.length = 0
  }

  from(table: string) {
    return {
      select: (columns: string, options?: { count?: string; head?: boolean }) =>
        new FakeBuilder(this, table, columns, options?.count === 'exact'),
    }
  }

  execute(query: RecordedQuery): LexicalQueryResult {
    this.queries.push(query)
    const error = this.errors[query.table]
    if (error) return { data: null, error: { message: error }, count: null }

    let rows = [...(this.tables[query.table] ?? [])]
    for (const filter of query.filters) {
      rows = rows.filter((row) =>
        filter.op === 'eq'
          ? row[filter.column] === filter.values[0]
          : filter.values.includes(row[filter.column]),
      )
    }

    const total = rows.length
    if (query.orders.length > 0) {
      rows.sort((a, b) => {
        for (const order of query.orders) {
          const left = a[order.column]
          const right = b[order.column]
          if (left === right) continue
          if (left === null || left === undefined) return 1
          if (right === null || right === undefined) return -1
          if (typeof left === 'number' && typeof right === 'number') {
            return order.ascending ? left - right : right - left
          }
          const delta = String(left).localeCompare(String(right))
          return order.ascending ? delta : -delta
        }
        return 0
      })
    }

    const sliced = query.limit === null ? rows : rows.slice(0, query.limit)
    return { data: sliced, error: null, count: total }
  }
}

/** Tables touched by a run, in request order, without duplicates. */
export function tablesTouched(client: FakeSupabase): string[] {
  return [...new Set(client.queries.map((query) => query.table))]
}
