import { readFileSync } from 'node:fs'
import { join } from 'node:path'

import { describe, expect, it } from 'vitest'

import {
  PERSONAL_LEXICON_CONFLICT_TARGET,
  PersonalLexiconValidationError,
  createPersonalLexiconEntry,
  personalLexiconNaturalKey,
  planPersonalLexiconUpsert,
  type PersonalLexiconRow,
} from '@/lib/services/personal-lexicon'

import { createFakeSupabase } from './fake-supabase'

const MIGRATION = join(
  process.cwd(),
  'supabase',
  'migrations',
  '20261026120000_personal_lexicon.sql',
)

function migrationSql(): string {
  return readFileSync(MIGRATION, 'utf8').replace(/--[^\n]*/g, '')
}

describe('personal lexicon idempotent re-add', () => {
  it('normalises case, whitespace, Strong zero-padding and accent marks to one natural key', () => {
    const first = planPersonalLexiconUpsert('user-1', {
      surfaceForm: 'Chesed',
      strongsNumber: 'h02617',
      lemma: 'חֶסֶד',
      gloss: 'mercy',
    })
    const second = planPersonalLexiconUpsert('user-1', {
      surfaceForm: '  CHESED  ',
      strongsNumber: 'H2617',
      lemma: 'חסד',
      gloss: 'covenant loyalty',
    })

    expect(first.normalized_form).toBe('chesed')
    expect(first.strongs_number).toBe('H2617')
    expect(personalLexiconNaturalKey(first)).toBe(personalLexiconNaturalKey(second))
    // The gloss is not part of the key: re-adding the same entry updates it.
    expect(first.gloss).not.toBe(second.gloss)
  })

  it('keeps a gloss, a whole-entry suppression and a one-sense suppression distinct', () => {
    const gloss = planPersonalLexiconUpsert('user-1', {
      surfaceForm: 'chesed',
      strongsNumber: 'H2617',
      gloss: 'mercy',
    })
    const suppressAll = planPersonalLexiconUpsert('user-1', {
      surfaceForm: 'chesed',
      strongsNumber: 'H2617',
      rowKind: 'suppression',
    })
    const suppressMercy = planPersonalLexiconUpsert('user-1', {
      surfaceForm: 'chesed',
      strongsNumber: 'H2617',
      rowKind: 'suppression',
      suppressedGloss: 'Mercy',
    })
    const suppressKindness = planPersonalLexiconUpsert('user-1', {
      surfaceForm: 'chesed',
      strongsNumber: 'H2617',
      rowKind: 'suppression',
      suppressedGloss: 'kindness',
    })

    const keys = new Set(
      [gloss, suppressAll, suppressMercy, suppressKindness].map(personalLexiconNaturalKey),
    )
    expect(keys.size).toBe(4)
    // The one-sense key is case-insensitive at the database level too.
    const suppressMercyAgain = planPersonalLexiconUpsert('user-1', {
      surfaceForm: 'chesed',
      strongsNumber: 'H2617',
      rowKind: 'suppression',
      suppressedGloss: 'MERCY',
    })
    expect(personalLexiconNaturalKey(suppressMercyAgain)).toBe(
      personalLexiconNaturalKey(suppressMercy),
    )
  })

  it('uses the same conflict target as the migration unique index', () => {
    const sql = migrationSql()
    const match = sql.match(
      /create unique index if not exists personal_lexicon_entries_natural_key\s+on public\.personal_lexicon_entries\s*\(([\s\S]*?)\);/i,
    )
    expect(match).not.toBeNull()

    const columns = (match?.[1] ?? '')
      .split(',')
      .map((column) => column.trim())
      .filter(Boolean)

    expect(columns.join(',')).toBe(PERSONAL_LEXICON_CONFLICT_TARGET)
  })

  it('sends the natural key to upsert so a retry updates instead of duplicating', async () => {
    const upserts: Array<{ row: PersonalLexiconRow; onConflict: string }> = []
    const { client } = createFakeSupabase((call) => {
      if (call.operation === 'upsert') {
        const [row, options] = call.args[0] as [PersonalLexiconRow, { onConflict: string }]
        upserts.push({ row, onConflict: options.onConflict })
        return {
          data: {
            id: `entry-${upserts.length}`,
            created_at: '2026-01-01T00:00:00.000Z',
            updated_at: '2026-01-01T00:00:00.000Z',
            ...row,
          },
          error: null,
        }
      }
      return { data: null, error: { message: 'unexpected operation' } }
    })

    const first = await createPersonalLexiconEntry(client, 'user-1', {
      surfaceForm: 'Chesed',
      strongsNumber: 'H02617',
      gloss: 'mercy',
    })
    const second = await createPersonalLexiconEntry(client, 'user-1', {
      surfaceForm: 'CHESED',
      strongsNumber: 'h2617',
      gloss: 'covenant loyalty',
    })

    expect(first.ok).toBe(true)
    expect(second.ok).toBe(true)
    expect(upserts).toHaveLength(2)
    expect(upserts[0].onConflict).toBe(PERSONAL_LEXICON_CONFLICT_TARGET)
    expect(upserts[1].onConflict).toBe(PERSONAL_LEXICON_CONFLICT_TARGET)
    expect(personalLexiconNaturalKey(upserts[0].row)).toBe(
      personalLexiconNaturalKey(upserts[1].row),
    )
  })
})

describe('personal lexicon payload validation', () => {
  it('rejects an added gloss with no gloss text', () => {
    expect(() =>
      planPersonalLexiconUpsert('user-1', { surfaceForm: 'chesed', strongsNumber: 'H2617' }),
    ).toThrow(PersonalLexiconValidationError)
  })

  it('rejects a suppression with no core link', () => {
    expect(() =>
      planPersonalLexiconUpsert('user-1', { surfaceForm: 'chesed', rowKind: 'suppression' }),
    ).toThrow(PersonalLexiconValidationError)
  })

  it('accepts a suppression linked only by lemma', () => {
    const row = planPersonalLexiconUpsert('user-1', {
      surfaceForm: 'chesed',
      lemma: 'חֶסֶד',
      rowKind: 'suppression',
    })

    expect(row.row_kind).toBe('suppression')
    expect(row.strongs_number).toBeNull()
    // Stored as the matching link: Hebrew points are folded.
    expect(row.lemma).toBe('חסד')
  })

  it('stores no gloss on a suppression row, even if one is sent', () => {
    const row = planPersonalLexiconUpsert('user-1', {
      surfaceForm: 'chesed',
      strongsNumber: 'H2617',
      rowKind: 'suppression',
      gloss: 'should not be stored',
    })

    expect(row.gloss).toBeNull()
  })

  it('rejects a form that normalises to nothing and an unknown language', () => {
    expect(() => planPersonalLexiconUpsert('user-1', { surfaceForm: '!!!', gloss: 'x' })).toThrow(
      PersonalLexiconValidationError,
    )
    expect(() =>
      planPersonalLexiconUpsert('user-1', {
        surfaceForm: 'chesed',
        gloss: 'x',
        language: 'klingon' as never,
      }),
    ).toThrow(PersonalLexiconValidationError)
  })

  it('keeps the phonetic key empty for a non-Latin script instead of inventing one', () => {
    const greek = planPersonalLexiconUpsert('user-1', { surfaceForm: 'λόγος', gloss: 'word' })
    const latin = planPersonalLexiconUpsert('user-1', { surfaceForm: 'logos', gloss: 'word' })

    expect(greek.phonetic_key).toBe('')
    expect(latin.phonetic_key).not.toBe('')
  })
})
