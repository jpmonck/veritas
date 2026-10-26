import { beforeEach, describe, expect, it } from 'vitest'

import {
  createPersonalLexiconEntry,
  isMissingPersonalLexiconTable,
  isPersonalLexiconTableMissingForProcess,
  resetPersonalLexiconTableCache,
  resolvePersonalLexiconForUser,
  type CoreLexiconCandidate,
} from '@/lib/services/personal-lexicon'

import { createFakeSupabase } from './fake-supabase'

const CORE: CoreLexiconCandidate[] = [
  {
    strongsNumber: 'H2617',
    lemma: 'חֶסֶד',
    language: 'hebrew',
    senses: ['mercy', 'steadfast love'],
  },
]

const MISSING_TABLE = {
  data: null,
  error: {
    code: '42P01',
    message: 'relation "public.personal_lexicon_entries" does not exist',
  },
}

beforeEach(() => {
  resetPersonalLexiconTableCache()
})

describe('personal lexicon deploy safety', () => {
  it('degrades to the authoritative core when the table is absent', async () => {
    const { client, calls } = createFakeSupabase(() => MISSING_TABLE)

    const result = await resolvePersonalLexiconForUser(client, 'user-1', { core: CORE })

    expect(result.available).toBe(false)
    expect(result.entries).toEqual([])
    expect(result.resolution.layer).toBe('core')
    expect(result.resolution.gloss).toBe('mercy')
    expect(result.resolution.senses.map((sense) => sense.text)).toEqual([
      'mercy',
      'steadfast love',
    ])
    expect(calls).toHaveLength(1)
    expect(isPersonalLexiconTableMissingForProcess()).toBe(true)
  })

  it('pays for the absent table once per process, not once per request', async () => {
    const { client, calls } = createFakeSupabase(() => MISSING_TABLE)

    await resolvePersonalLexiconForUser(client, 'user-1', { core: CORE })
    await resolvePersonalLexiconForUser(client, 'user-2', { core: CORE })

    expect(calls).toHaveLength(1)
  })

  it('refuses a write as missing-table without another round-trip once cached', async () => {
    const { client, calls } = createFakeSupabase(() => MISSING_TABLE)

    await resolvePersonalLexiconForUser(client, 'user-1', { core: CORE })
    const write = await createPersonalLexiconEntry(client, 'user-1', {
      surfaceForm: 'chesed',
      strongsNumber: 'H2617',
      gloss: 'covenant loyalty',
    })

    expect(write).toMatchObject({ ok: false, reason: 'missing-table' })
    expect(calls).toHaveLength(1)
  })

  it('still returns core-only when the table exists but the user has no rows', async () => {
    const { client, calls } = createFakeSupabase(() => ({ data: [], error: null }))

    const result = await resolvePersonalLexiconForUser(client, 'user-1', { core: CORE })

    expect(result.available).toBe(true)
    expect(result.entries).toEqual([])
    expect(result.resolution.layer).toBe('core')
    expect(calls).toHaveLength(1)
    expect(isPersonalLexiconTableMissingForProcess()).toBe(false)
  })

  it('does not disguise a real failure as an absent table', async () => {
    const { client } = createFakeSupabase(() => ({
      data: null,
      error: { code: '42501', message: 'permission denied for table personal_lexicon_entries' },
    }))

    await expect(
      resolvePersonalLexiconForUser(client, 'user-1', { core: CORE }),
    ).rejects.toThrow('permission denied')
    expect(isPersonalLexiconTableMissingForProcess()).toBe(false)
  })
})

describe('missing-table detection', () => {
  it('recognises PostgreSQL and PostgREST absent-table errors', () => {
    expect(
      isMissingPersonalLexiconTable({
        code: '42P01',
        message: 'relation "public.personal_lexicon_entries" does not exist',
      }),
    ).toBe(true)
    expect(
      isMissingPersonalLexiconTable({
        code: 'PGRST205',
        message:
          "Could not find the table 'public.personal_lexicon_entries' in the schema cache",
      }),
    ).toBe(true)
  })

  it('does not mistake a missing column for a missing table', () => {
    expect(
      isMissingPersonalLexiconTable({
        code: 'PGRST204',
        message:
          "Could not find the 'gloss' column of 'personal_lexicon_entries' in the schema cache",
      }),
    ).toBe(false)
    expect(
      isMissingPersonalLexiconTable({
        code: '42703',
        message: 'column personal_lexicon_entries.gloss does not exist',
      }),
    ).toBe(false)
  })

  it('does not degrade on an unrelated error or a null error', () => {
    expect(
      isMissingPersonalLexiconTable({
        code: '42501',
        message: 'permission denied for table personal_lexicon_entries',
      }),
    ).toBe(false)
    expect(isMissingPersonalLexiconTable(null)).toBe(false)
  })
})
