import { describe, expect, it } from 'vitest'

import {
  deleteWordStudyEntry,
  getWordStudyEntry,
  listWordStudyEntries,
  patchWordStudyEntry,
  WORD_STUDY_CONFLICT_TARGET,
  wordStudyCounts,
} from '@/lib/word-study/service'
import { resolveWordStudySession } from '@/lib/word-study/session'
import { WordStudyPatchSchema } from '@/lib/word-study/validation'
import { createWordStudyFake, entryRow } from './fake-supabase'

const HESED = {
  language: 'hebrew' as const,
  strongsNumber: 'H2617',
  surfaceForm: 'חֶסֶד',
  lemma: 'חֶסֶד',
  transliteration: 'ḥesed',
  gloss: 'covenant loyalty',
}

describe('word study desired-state patch', () => {
  it('is idempotent: starring twice keeps the original star date and one row', async () => {
    const { client, rows, calls } = createWordStudyFake({ userId: 'user-a' })

    const first = await patchWordStudyEntry(client, 'user-a', {
      word: HESED,
      favourited: true,
    })
    const second = await patchWordStudyEntry(client, 'user-a', {
      word: HESED,
      favourited: true,
    })

    expect(first?.favouritedAt).toBeTruthy()
    expect(second?.favouritedAt).toBe(first?.favouritedAt)
    expect(rows).toHaveLength(1)
    const upserts = calls.filter((call) => call.operation === 'upsert')
    expect(upserts).toHaveLength(2)
    expect(upserts.every((call) => call.onConflict === WORD_STUDY_CONFLICT_TARGET)).toBe(true)
  })

  it('unstarring keeps a private note instead of deleting the study entry', async () => {
    const { client } = createWordStudyFake({ userId: 'user-a' })

    await patchWordStudyEntry(client, 'user-a', { word: HESED, favourited: true })
    await patchWordStudyEntry(client, 'user-a', { word: HESED, note: 'My note' })
    const unstarred = await patchWordStudyEntry(client, 'user-a', {
      word: HESED,
      favourited: false,
    })

    expect(unstarred).not.toBeNull()
    expect(unstarred?.favouritedAt).toBeNull()
    expect(unstarred?.note).toBe('My note')
  })

  it('clearing the note keeps the star', async () => {
    const { client } = createWordStudyFake({ userId: 'user-a' })
    await patchWordStudyEntry(client, 'user-a', { word: HESED, favourited: true })
    await patchWordStudyEntry(client, 'user-a', { word: HESED, note: 'My note' })
    const cleared = await patchWordStudyEntry(client, 'user-a', {
      word: HESED,
      note: '   ',
    })

    expect(cleared?.note).toBeNull()
    expect(cleared?.favouritedAt).toBeTruthy()
  })

  it('deletes the row when neither a star nor a note remains', async () => {
    const { client, rows } = createWordStudyFake({ userId: 'user-a' })
    await patchWordStudyEntry(client, 'user-a', { word: HESED, favourited: true })
    const result = await patchWordStudyEntry(client, 'user-a', {
      word: HESED,
      favourited: false,
    })

    expect(result).toBeNull()
    expect(rows).toHaveLength(0)
  })

  it('treats unstarring a word that was never saved as a no-op', async () => {
    const { client, calls, rows } = createWordStudyFake({ userId: 'user-a' })
    const result = await patchWordStudyEntry(client, 'user-a', {
      word: HESED,
      favourited: false,
    })

    expect(result).toBeNull()
    expect(rows).toHaveLength(0)
    expect(calls.some((call) => call.operation === 'upsert')).toBe(false)
    expect(calls.some((call) => call.operation === 'delete')).toBe(false)
  })

  it('always scopes the read and the write to the session user', async () => {
    const { client, calls } = createWordStudyFake({ userId: 'user-a' })
    await patchWordStudyEntry(client, 'user-a', { word: HESED, favourited: true })

    const filters = calls.flatMap((call) => call.filters)
    expect(filters).toContainEqual(['user_id', 'user-a'])
    expect(filters).not.toContainEqual(['user_id', 'someone-else'])
  })

  it('rejects a client-supplied user_id at the schema boundary', () => {
    const parsed = WordStudyPatchSchema.safeParse({
      word: HESED,
      favourited: true,
      user_id: 'attacker',
    })
    expect(parsed.success).toBe(false)
    if (!parsed.success) {
      expect(parsed.error.issues.some((issue) => issue.code === 'unrecognized_keys')).toBe(true)
    }
  })
})

describe('word study reads', () => {
  it('lists only the caller’s rows', async () => {
    const { client, calls } = createWordStudyFake({
      userId: 'user-a',
      rows: [
        entryRow({ id: 'a1', user_id: 'user-a', word_key: 'lex:hebrew:H2617' }),
        entryRow({ id: 'b1', user_id: 'user-b', word_key: 'lex:greek:G26' }),
      ],
    })

    const entries = await listWordStudyEntries(client, 'user-a', 'alphabetical')
    expect(entries.map((entry) => entry.wordKey)).toEqual(['lex:hebrew:H2617'])
    expect(calls.flatMap((call) => call.filters)).toContainEqual(['user_id', 'user-a'])
  })

  it('reads one entry by key without leaking its user id', async () => {
    const { client } = createWordStudyFake({
      userId: 'user-a',
      rows: [entryRow({ id: 'a1', user_id: 'user-a' })],
    })
    const entry = await getWordStudyEntry(client, 'user-a', 'lex:hebrew:H2617')
    expect(entry?.wordKey).toBe('lex:hebrew:H2617')
    expect(entry).not.toHaveProperty('userId')
    expect(entry).not.toHaveProperty('user_id')
  })

  it('deletes only the caller’s entry', async () => {
    const { client, rows } = createWordStudyFake({
      userId: 'user-a',
      rows: [
        entryRow({ id: 'a1', user_id: 'user-a', word_key: 'lex:hebrew:H2617' }),
        entryRow({ id: 'b1', user_id: 'user-b', word_key: 'lex:hebrew:H2617' }),
      ],
    })

    await deleteWordStudyEntry(client, 'user-a', 'lex:hebrew:H2617')
    expect(rows.map((row) => row.user_id)).toEqual(['user-b'])
  })

  it('counts only the caller’s facets', () => {
    expect(
      wordStudyCounts([
        { favouritedAt: '2026-11-14T00:00:00.000Z', note: 'a' },
        { favouritedAt: null, note: 'b' },
        { favouritedAt: '2026-11-14T00:00:00.000Z', note: null },
      ] as never),
    ).toEqual({ total: 3, favourites: 2, notes: 2 })
  })
})

describe('word study session guard', () => {
  it('fails closed with no Supabase client', async () => {
    await expect(resolveWordStudySession(null)).resolves.toEqual({
      ok: false,
      status: 500,
      error: 'Supabase is not configured.',
    })
  })

  it('fails closed with no authenticated session', async () => {
    const { client } = createWordStudyFake({ userId: null })
    const session = await resolveWordStudySession(client)
    expect(session.ok).toBe(false)
    if (!session.ok) expect(session.status).toBe(401)
  })

  it('uses the verified session user, never a body field', async () => {
    const { client } = createWordStudyFake({ userId: 'user-a' })
    const session = await resolveWordStudySession(client)
    expect(session.ok).toBe(true)
    if (session.ok) expect(session.user.id).toBe('user-a')
  })
})
