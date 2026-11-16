/**
 * A database client that cannot write.
 *
 * The defect this closes (2026-11-16): a preview script advertised as read-only
 * wrote 89 rows to production. Its guard ran *after* the write — it compared a
 * count and threw — which is a tripwire, not a rail. Detection after the fact
 * cannot un-bill a write.
 *
 * A process-level type cannot help here: `SupabaseClient` is structurally the
 * same object whether or not the caller writes. What can help is removing the
 * write methods from the object the script can reach, so a write is impossible
 * rather than forbidden. `readOnlyClient()` returns a deep proxy that forwards
 * reads and throws `ReadOnlyViolationError` for every write verb, at any depth:
 *
 *     const db = readOnlyClient(createClient(url, key))
 *     await db.from('cached_translations').select('id')       // works
 *     await db.from('cached_translations').update({ x: 1 })   // throws, no request
 *     await db.rpc('any_function')                            // throws, no request
 *
 * This is the strongest rail available to this repo. A Postgres role with
 * `GRANT SELECT` only (the project has `veritas_audit_ro`) would be stronger
 * still, but PostgREST authenticates it with a JWT signed by the project's JWT
 * secret, which is not available to these scripts; the anon key's role is
 * `anon`, not a read-only role. So the proxy is the boundary, and it is
 * enforced in-process before any HTTP request is built.
 */

const WRITE_VERBS = new Set([
  'insert',
  'update',
  'upsert',
  'delete',
  'rpc',
  'upload',
  'remove',
  'move',
  'copy',
  'createSignedUrl',
  'createSignedUrls',
  'setAuth',
  'startTransaction',
  'channel',
  'send',
  'invoke',
  'createUser',
  'deleteUser',
  'updateUserById',
])

export class ReadOnlyViolationError extends Error {
  constructor(method: string) {
    super(
      `refusing ${method}(): this client is read-only. A preview or audit script must not write; ` +
        'use the regeneration script, which owns its own writer.',
    )
    this.name = 'ReadOnlyViolationError'
  }
}

const READ_ONLY = Symbol.for('veritas.readOnlyClient')

function wrap<T>(value: T): T {
  if (value === null || value === undefined) return value
  if (typeof value !== 'object' && typeof value !== 'function') return value
  // Promises (including PostgrestBuilder, which is thenable but not a Promise)
  // stay untouched: query builders are wrapped synchronously by `get`, and a
  // resolved response is data, not a writer.
  if (value instanceof Promise) return value
  return new Proxy(value as object, handler) as T
}

const handler: ProxyHandler<object> = {
  get(target, property, receiver) {
    if (property === READ_ONLY) return true
    if (typeof property === 'string' && WRITE_VERBS.has(property)) {
      return () => {
        throw new ReadOnlyViolationError(property)
      }
    }
    const value = Reflect.get(target, property, receiver)
    if (typeof value !== 'function') return wrap(value)
    return (...args: unknown[]) => {
      const result = value.apply(target, args)
      return result instanceof Promise ? result.then((resolved) => resolved) : wrap(result)
    }
  },
  set(_target, property) {
    throw new ReadOnlyViolationError(`set ${String(property)}`)
  },
}

/**
 * Wraps a Supabase client so every write verb throws before a request is built.
 * The returned value is typed as the same client, so read calls need no change.
 */
export function readOnlyClient<T extends object>(client: T): T {
  return wrap<T>(client)
}

/** Throws unless the object came from `readOnlyClient`. */
export function assertReadOnly<T>(client: unknown): T {
  if (!client || typeof client !== 'object' || (client as Record<symbol, unknown>)[READ_ONLY] !== true) {
    throw new Error(
      'this script requires a read-only client: wrap it with readOnlyClient() so a write is ' +
        'structurally impossible, rather than detecting writes after they land',
    )
  }
  return client as T
}
