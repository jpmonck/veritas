import { beforeEach, describe, expect, it, vi } from 'vitest'
import { PerformanceMonitor } from '@/lib/services/performance-monitor'
import { PerformanceMonitor as NuclearPerformanceMonitor } from '@/lib/services/nuclear-performance-monitor'

/**
 * Regression for `.insert(...).catch(...)`.
 *
 * A Supabase `PostgrestFilterBuilder` is only `PromiseLike`: it has `then`, not
 * `catch`. The old code called `.catch` before the builder was awaited, threw a
 * TypeError inside the enclosing try, and swallowed it — so the row was never
 * sent. The fake client below is deliberately a thenable without `catch` and
 * counts how often `then` is invoked, which is exactly the request being made.
 */
const mock = vi.hoisted(() => ({
  insertCalls: [] as Array<{ table: string; rows: unknown[] }>,
  thenCalls: 0,
  client: null as null | Record<string, unknown>,
  createClientThrows: false,
  insertRejects: false,
}))

vi.mock('@/lib/supabase/client', () => ({
  createClient: () => {
    if (mock.createClientThrows) throw new Error('Supabase not configured')
    return mock.client
  },
}))

function thenableClient() {
  return {
    from(table: string) {
      return {
        insert(rows: unknown[]) {
          mock.insertCalls.push({ table, rows })
          return {
            then(onFulfilled: (value: unknown) => unknown, onRejected?: (error: unknown) => unknown) {
              mock.thenCalls += 1
              const settled = mock.insertRejects
                ? Promise.reject(new Error('relation "performance_metrics" does not exist'))
                : Promise.resolve({ data: null, error: null })
              return settled.then(onFulfilled, onRejected)
            },
          }
        },
      }
    },
  }
}

const monitors = [
  ['performance-monitor', PerformanceMonitor],
  ['nuclear-performance-monitor', NuclearPerformanceMonitor],
] as const

describe.each(monitors)('%s trackPerformance', (_name, Monitor) => {
  beforeEach(() => {
    mock.insertCalls = []
    mock.thenCalls = 0
    mock.createClientThrows = false
    mock.insertRejects = false
    mock.client = thenableClient()
  })

  it('awaits the insert instead of calling .catch on a PromiseLike', async () => {
    await Monitor.trackPerformance('grace and mercy', performance.now() - 5, 7)

    expect(mock.thenCalls).toBe(1)
    expect(mock.insertCalls).toEqual([
      {
        table: 'performance_metrics',
        rows: [
          expect.objectContaining({
            query: 'grace and mercy',
            result_count: 7,
            success: true,
            error: undefined,
          }),
        ],
      },
    ])
  })

  it('sends the column names and timestamp type the table actually has', async () => {
    // Regression for the payload, not the request: `resultCount` is not a
    // column (PostgREST answers PGRST204 and inserts nothing) and a numeric
    // `Date.now()` is not a `timestamptz` (22008). Both were swallowed, so the
    // insert had never once succeeded.
    const before = Date.now()
    await Monitor.trackPerformance('column names', performance.now() - 5, 2)

    const [call] = mock.insertCalls
    const payload = call?.rows[0] as Record<string, unknown>
    expect(payload).toHaveProperty('result_count', 2)
    expect(payload).not.toHaveProperty('resultCount')
    expect(typeof payload.timestamp).toBe('string')
    const sent = Date.parse(payload.timestamp as string)
    expect(Number.isNaN(sent)).toBe(false)
    expect(sent).toBeGreaterThanOrEqual(before)
  })

  it('records a failed query with its message', async () => {
    await Monitor.trackPerformance('boom', performance.now() - 5, 0, new Error('provider down'))

    const [call] = mock.insertCalls
    expect(call?.rows[0]).toMatchObject({
      query: 'boom',
      result_count: 0,
      success: false,
      error: 'provider down',
    })
  })

  it('does nothing when Supabase is not configured', async () => {
    mock.client = null
    await expect(
      Monitor.trackPerformance('quiet', performance.now() - 5, 0),
    ).resolves.toBeUndefined()
    expect(mock.insertCalls).toEqual([])
  })

  it('swallows a missing table without losing the call', async () => {
    mock.insertRejects = true
    await expect(
      Monitor.trackPerformance('missing table', performance.now() - 5, 1),
    ).resolves.toBeUndefined()
    expect(mock.thenCalls).toBe(1)
  })

  it('swallows a client-construction failure', async () => {
    mock.createClientThrows = true
    await expect(
      Monitor.trackPerformance('no client', performance.now() - 5, 1),
    ).resolves.toBeUndefined()
    expect(mock.insertCalls).toEqual([])
  })
})
