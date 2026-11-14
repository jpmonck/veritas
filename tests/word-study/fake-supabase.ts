import type { SupabaseClient } from '@supabase/supabase-js'

import type { WordStudyEntryRow } from '@/lib/word-study/entry'

/**
 * An in-memory Supabase stand-in for the word-study service.
 *
 * It is deliberately a real (small) table, not a stub that returns canned
 * answers: a test can assert that a second retry preserves the first star date
 * because the fake actually stores the row the first call wrote. RLS is not
 * simulated here — that is a database policy, pinned by the migration test and
 * proved against the live project with SQL.
 */

export interface RecordedCall {
  table: string
  operation: 'select' | 'upsert' | 'delete'
  filters: Array<[string, unknown]>
  payload?: Record<string, unknown>
  onConflict?: string
}

interface FakeAnswers {
  userId: string | null
  rows?: WordStudyEntryRow[]
}

export function createWordStudyFake({ userId, rows: seed = [] }: FakeAnswers) {
  const rows: WordStudyEntryRow[] = seed.map((row) => ({ ...row }))
  const calls: RecordedCall[] = []
  let sequence = 0

  function execute(call: RecordedCall & { mode: 'many' | 'one' }) {
    let matching = rows.filter((row) =>
      call.filters.every(([column, value]) => (row as unknown as Record<string, unknown>)[column] === value),
    )

    if (call.operation === 'upsert' && call.payload) {
      const payload = call.payload as unknown as WordStudyEntryRow
      const existingIndex = rows.findIndex(
        (row) => row.user_id === payload.user_id && row.word_key === payload.word_key,
      )
      const now = new Date(Date.now() + sequence++).toISOString()
      if (existingIndex >= 0) {
        rows[existingIndex] = {
          ...rows[existingIndex],
          ...payload,
          updated_at: now,
        }
        matching = [rows[existingIndex]]
      } else {
        const inserted: WordStudyEntryRow = {
          ...payload,
          id: `row-${sequence}`,
          created_at: now,
          updated_at: now,
        }
        rows.push(inserted)
        matching = [inserted]
      }
    }

    if (call.operation === 'delete') {
      for (const row of matching) {
        const index = rows.indexOf(row)
        if (index >= 0) rows.splice(index, 1)
      }
      return { data: null, error: null }
    }

    if (call.mode === 'one') {
      return { data: matching[0] ?? null, error: null }
    }
    return { data: matching.map((row) => ({ ...row })), error: null }
  }

  function builder() {
    const call: RecordedCall = { table: 'word_study_entries', operation: 'select', filters: [] }
    calls.push(call)
    let mode: 'many' | 'one' = 'many'

    const chain: Record<string, unknown> = {
      select: () => chain,
      eq: (column: string, value: unknown) => {
        call.filters.push([column, value])
        return chain
      },
      maybeSingle: () => Promise.resolve(execute({ ...call, mode: 'one' })),
      single: () => {
        mode = 'one'
        return Promise.resolve(execute({ ...call, mode }))
      },
      then: (onFulfilled?: unknown, onRejected?: unknown) =>
        Promise.resolve(execute({ ...call, mode })).then(onFulfilled as never, onRejected as never),
      catch: (onRejected?: unknown) =>
        Promise.resolve(execute({ ...call, mode })).catch(onRejected as never),
      upsert: (payload: Record<string, unknown>, options?: { onConflict?: string }) => {
        call.operation = 'upsert'
        call.payload = payload
        call.onConflict = options?.onConflict
        return chain
      },
      delete: () => {
        call.operation = 'delete'
        return chain
      },
    }
    return chain
  }

  const client = {
    from() {
      return builder()
    },
    auth: {
      getUser: async () =>
        userId
          ? { data: { user: { id: userId } }, error: null }
          : { data: { user: null }, error: { message: 'no session' } },
    },
  }

  return {
    client: client as unknown as SupabaseClient,
    calls,
    rows,
  }
}

export function entryRow(overrides: Partial<WordStudyEntryRow> = {}): WordStudyEntryRow {
  const now = '2026-11-14T08:00:00.000Z'
  return {
    id: 'row-seed',
    user_id: 'user-a',
    word_key: 'lex:hebrew:H2617',
    kind: 'strongs',
    language: 'hebrew',
    strongs_number: 'H2617',
    normalized_form: 'חֶסֶד',
    surface_form: 'חֶסֶד',
    lemma: 'חֶסֶד',
    transliteration: 'ḥesed',
    gloss_snapshot: 'covenant loyalty',
    components: [],
    sort_key: 'hesed',
    favourited_at: now,
    note_body: null,
    created_at: now,
    updated_at: now,
    ...overrides,
  }
}
