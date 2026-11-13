import type { SupabaseClient } from '@supabase/supabase-js'

/**
 * A chainable stand-in for the subset of SupabaseClient this feature uses.
 * `respond` is called once per `.from()` query, with the table, the operation
 * that was invoked (select/upsert/update/delete) and every argument, so tests
 * can assert both the result and the query shape without a network call.
 */
export interface FakeSupabaseError {
  code?: string
  message: string
}

export interface FakeSupabaseResult {
  data: unknown
  error: FakeSupabaseError | null
}

export type FakeSupabaseOperation = 'select' | 'upsert' | 'update' | 'delete' | 'rpc'

export interface FakeSupabaseCall {
  table: string
  operation: FakeSupabaseOperation
  args: unknown[]
}

export function createFakeSupabase(
  respond: (call: FakeSupabaseCall) => FakeSupabaseResult | Promise<FakeSupabaseResult>,
) {
  const calls: FakeSupabaseCall[] = []

  function builder(call: FakeSupabaseCall) {
    let pending: Promise<FakeSupabaseResult> | null = null
    const load = () => (pending ??= Promise.resolve(respond(call)))

    const chain: Record<string, unknown> = {
      select: (...args: unknown[]) => {
        call.args.push(args)
        return chain
      },
      eq: (...args: unknown[]) => {
        call.args.push(args)
        return chain
      },
      order: () => chain,
      limit: () => chain,
      range: () => chain,
      maybeSingle: () => load(),
      single: () => load(),
      then: (onFulfilled?: unknown, onRejected?: unknown) =>
        load().then(onFulfilled as never, onRejected as never),
      catch: (onRejected?: unknown) => load().catch(onRejected as never),
      finally: (onFinally?: unknown) => load().finally(onFinally as never),
      upsert: (...args: unknown[]) => {
        call.operation = 'upsert'
        call.args.push(args)
        return chain
      },
      update: (...args: unknown[]) => {
        call.operation = 'update'
        call.args.push(args)
        return chain
      },
      delete: (...args: unknown[]) => {
        call.operation = 'delete'
        call.args.push(args)
        return chain
      },
    }

    return chain
  }

  const client = {
    from(table: string) {
      const call: FakeSupabaseCall = { table, operation: 'select', args: [] }
      calls.push(call)
      return builder(call)
    },
    rpc(name: string, args?: unknown) {
      const call: FakeSupabaseCall = { table: name, operation: 'rpc', args: [args] }
      calls.push(call)
      return Promise.resolve(respond(call))
    },
  }

  return { client: client as unknown as SupabaseClient, calls }
}
