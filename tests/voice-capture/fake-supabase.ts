/**
 * An in-memory Supabase stand-in for the capture routes.
 *
 * Deliberately does NOT enforce row-level security. The routes must scope every
 * read and write with `.eq('user_id', ...)` themselves; a fake that filtered by
 * owner automatically would hide a missing filter instead of making the test
 * fail. RLS itself is exercised by the SQL boundary, not here.
 *
 * `@supabase/supabase-js` is mocked at the module level so the service-role
 * client used for Storage resolves to `serviceClient`. The user-scoped client
 * is injected through a mocked `@/lib/supabase/server`.
 */

export type Row = Record<string, unknown>

export interface FakeStoredObject {
  prefix: string
  name: string
  metadata: { size: number; mimetype: string }
}

export interface FakeStorageCall {
  kind: 'upload-ticket' | 'signed-url' | 'list' | 'remove'
  path?: string
  ttlSeconds?: number
  prefix?: string
  paths?: string[]
}

export interface FakeBackend {
  rows: Row[]
  objects: FakeStoredObject[]
  storageCalls: FakeStorageCall[]
  removedPaths: string[]
  signedIn: boolean
  tableMissing: boolean
  /** One-shot database error, e.g. a trigger raising 42501. */
  failWith: {
    code: string
    message: string
    operation?: 'select' | 'insert' | 'update' | 'delete'
  } | null
  /**
   * When set, `createSignedUrl` fails with this Storage-shaped error instead of
   * minting. Used to exercise the present -> missing transition; the real
   * client returns a `StorageApiError` carrying `status` and `statusCode`.
   */
  signedUrlError: unknown
  userId: string
  userClient: unknown
  serviceClient: unknown
}

interface QueryResult {
  data: unknown
  error: { code?: string; message: string } | null
  count?: number
}

const TABLE = 'voice_captures'

function tableMissingResult(): QueryResult {
  return {
    data: null,
    error: {
      code: '42P01',
      message: `relation "public.${TABLE}" does not exist`,
    },
  }
}

export function createFakeBackend(overrides: Partial<FakeBackend> = {}): FakeBackend {
  const backend: FakeBackend = {
    rows: [],
    objects: [],
    storageCalls: [],
    removedPaths: [],
    signedIn: true,
    tableMissing: false,
    failWith: null,
    signedUrlError: null,
    userId: '11111111-1111-4111-8111-111111111111',
    userClient: null,
    serviceClient: null,
    ...overrides,
  }

  class Query {
    private filters: Array<[string, unknown]> = []
    private operation: 'select' | 'insert' | 'update' | 'delete' = 'select'
    private payload: Row | null = null

    constructor(private readonly table: string) {}

    select(): this {
      return this
    }

    insert(payload: Row): this {
      this.operation = 'insert'
      this.payload = payload
      return this
    }

    update(payload: Row): this {
      this.operation = 'update'
      this.payload = payload
      return this
    }

    delete(): this {
      this.operation = 'delete'
      return this
    }

    eq(column: string, value: unknown): this {
      this.filters.push([column, value])
      return this
    }

    order(): this {
      return this
    }

    limit(): this {
      return this
    }

    maybeSingle(): Promise<QueryResult> {
      return this.run(true)
    }

    single(): Promise<QueryResult> {
      return this.run(true)
    }

    then<TResult1 = QueryResult, TResult2 = never>(
      onfulfilled?: ((value: QueryResult) => TResult1 | PromiseLike<TResult1>) | null,
      onrejected?: ((reason: unknown) => TResult2 | PromiseLike<TResult2>) | null,
    ): Promise<TResult1 | TResult2> {
      return this.run(false).then(onfulfilled, onrejected)
    }

    private matches(row: Row): boolean {
      return this.filters.every(([column, value]) => row[column] === value)
    }

    private async run(single: boolean): Promise<QueryResult> {
      if (this.table === TABLE && backend.tableMissing) return tableMissingResult()

      if (backend.failWith && (!backend.failWith.operation || backend.failWith.operation === this.operation)) {
        const failure = backend.failWith
        backend.failWith = null
        return { data: null, error: failure }
      }

      if (this.table !== TABLE) {
        return { data: null, error: { message: `unexpected table ${this.table}` } }
      }

      if (this.operation === 'insert') {
        const row: Row = {
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          ...(this.payload ?? {}),
        }
        backend.rows.push(row)
        return { data: single ? row : [row], error: null }
      }

      if (this.operation === 'update') {
        const index = backend.rows.findIndex((row) => this.matches(row))
        if (index === -1) return { data: null, error: null }
        const updated: Row = {
          ...backend.rows[index],
          ...(this.payload ?? {}),
          updated_at: new Date().toISOString(),
        }
        backend.rows[index] = updated
        return { data: updated, error: null }
      }

      if (this.operation === 'delete') {
        const index = backend.rows.findIndex((row) => this.matches(row))
        if (index === -1) return { data: null, error: null }
        const [removed] = backend.rows.splice(index, 1)
        return { data: removed, error: null }
      }

      const matched = backend.rows.filter((row) => this.matches(row))
      return { data: single ? (matched[0] ?? null) : matched, error: null, count: matched.length }
    }
  }

  const userClient = {
    auth: {
      getUser: async () =>
        backend.signedIn
          ? { data: { user: { id: backend.userId } }, error: null }
          : { data: { user: null }, error: { message: 'not signed in' } },
    },
    from: (table: string) => new Query(table),
  }

  const serviceClient = {
    storage: {
      from: (bucket: string) => ({
        createSignedUploadUrl: async (path: string) => {
          backend.storageCalls.push({ kind: 'upload-ticket', path })
          return {
            data: {
              path,
              token: 'fake-upload-token',
              signedUrl: `https://storage.test/${bucket}/upload/${path}?token=fake-upload-token`,
            },
            error: null,
          }
        },
        createSignedUrl: async (path: string, ttlSeconds: number) => {
          backend.storageCalls.push({ kind: 'signed-url', path, ttlSeconds })
          if (backend.signedUrlError) {
            return { data: null, error: backend.signedUrlError }
          }
          return {
            data: { signedUrl: `https://storage.test/${bucket}/${path}?ttl=${ttlSeconds}` },
            error: null,
          }
        },
        list: async (prefix: string) => {
          backend.storageCalls.push({ kind: 'list', prefix })
          return {
            data: backend.objects
              .filter((object) => object.prefix === prefix)
              .map((object) => ({ name: object.name, metadata: object.metadata })),
            error: null,
          }
        },
        remove: async (paths: string[]) => {
          backend.storageCalls.push({ kind: 'remove', paths })
          backend.removedPaths.push(...paths)
          return { data: null, error: null }
        },
      }),
    },
  }

  backend.userClient = userClient
  backend.serviceClient = serviceClient
  return backend
}
