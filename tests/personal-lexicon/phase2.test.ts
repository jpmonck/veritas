/**
 * Phase 2: sparse field overrides, multi-sense splits, and the writes that keep
 * them honest.
 *
 * The phase-1 suite pins gloss/suppression precedence. This one pins the two
 * phase-2 promises that are easy to get almost right:
 *
 *   - an override answers FIELD BY FIELD. A field it does not declare must keep
 *     the core value and report `core`, not be blanked or relabelled; and
 *   - a split is an ORDERED list with lineage. Reading, re-saving and
 *     reordering it must be deterministic and must not silently create history.
 */
import { describe, expect, it } from 'vitest'

import {
  createPersonalLexiconEntry,
  normalizeLexiconForm,
  personalLexiconNaturalKey,
  planPersonalLexiconUpsert,
  PersonalLexiconValidationError,
  resolvePersonalLexicon,
  updatePersonalLexiconEntry,
  type CoreLexiconCandidate,
  type PersonalLexiconEntry,
  type PersonalLexiconSplitSense,
} from '@/lib/services/personal-lexicon'

import { createFakeSupabase } from './fake-supabase'

const HESED: CoreLexiconCandidate = {
  strongsNumber: 'H2617',
  lemma: 'חֶסֶד',
  language: 'hebrew',
  senses: ['mercy', 'steadfast love', 'kindness'],
  transliteration: 'chesed',
  partOfSpeech: 'noun',
}

const RACHAM: CoreLexiconCandidate = {
  strongsNumber: 'H7356',
  lemma: 'רַחַם',
  language: 'hebrew',
  senses: ['compassion', 'womb'],
  transliteration: 'racham',
  partOfSpeech: 'noun',
}

function entry(overrides: Partial<PersonalLexiconEntry> = {}): PersonalLexiconEntry {
  const surfaceForm = overrides.surfaceForm ?? 'hesed'
  return {
    id: overrides.id ?? 'entry-1',
    userId: 'user-1',
    surfaceForm,
    normalizedForm: overrides.normalizedForm ?? normalizeLexiconForm(surfaceForm),
    phoneticKey: overrides.phoneticKey ?? '',
    language: overrides.language ?? null,
    strongsNumber: overrides.strongsNumber ?? null,
    lemma: overrides.lemma ?? null,
    gloss: overrides.gloss ?? null,
    rowKind: overrides.rowKind ?? 'gloss',
    suppressedGloss: overrides.suppressedGloss ?? null,
    overriddenFields: overrides.overriddenFields ?? [],
    overrideTransliteration: overrides.overrideTransliteration ?? null,
    overridePartOfSpeech: overrides.overridePartOfSpeech ?? null,
    splitSenses: overrides.splitSenses ?? [],
    createdAt: overrides.createdAt ?? '2026-01-01T00:00:00.000Z',
    updatedAt: overrides.updatedAt ?? '2026-01-01T00:00:00.000Z',
  }
}

function sense(
  position: number,
  gloss: string,
  coreSenseIndex: number | null = null,
  coreSenseText: string | null = null,
): PersonalLexiconSplitSense {
  return {
    id: `sense-${position}`,
    entryId: 'split-1',
    position,
    gloss,
    coreSenseIndex,
    coreSenseText,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  }
}

describe('sparse override resolution', () => {
  it('inherits every undeclared field from core and labels each field separately', () => {
    const resolution = resolvePersonalLexicon({
      core: [HESED],
      personal: [
        entry({
          id: 'override-1',
          rowKind: 'override',
          strongsNumber: 'H2617',
          language: 'hebrew',
          overriddenFields: ['transliteration'],
          overrideTransliteration: 'khesed',
        }),
      ],
      lookup: { form: 'hesed', strongsNumber: 'H2617', language: 'hebrew' },
    })

    // The gloss is still core: nothing was replaced.
    expect(resolution.layer).toBe('core')
    expect(resolution.gloss).toBe('mercy')
    expect(resolution.senses.map((item) => item.text)).toEqual(HESED.senses)
    expect(resolution.coreFallback.map((item) => item.text)).toEqual(HESED.senses)

    // Every field carries its own provenance. The undeclared ones are core
    // VALUES, not empty strings, and they are not labelled personal.
    expect(resolution.fields).toEqual([
      {
        field: 'transliteration',
        value: 'khesed',
        layer: 'personal',
        coreValue: 'chesed',
        addedToCore: false,
        entryId: 'override-1',
      },
      {
        field: 'part_of_speech',
        value: 'noun',
        layer: 'core',
        coreValue: 'noun',
        addedToCore: false,
        entryId: null,
      },
      {
        field: 'gloss',
        value: 'mercy | steadfast love | kindness',
        layer: 'core',
        coreValue: 'mercy | steadfast love | kindness',
        addedToCore: false,
        entryId: null,
      },
    ])
    expect(resolution.personalEntryIds).toEqual(['override-1'])
  })

  it('replaces only the gloss when the override declares only the gloss', () => {
    const resolution = resolvePersonalLexicon({
      core: [HESED],
      personal: [
        entry({
          id: 'override-1',
          rowKind: 'override',
          strongsNumber: 'H2617',
          language: 'hebrew',
          overriddenFields: ['gloss'],
          gloss: 'covenant loyalty',
        }),
      ],
      lookup: { form: 'hesed', strongsNumber: 'H2617', language: 'hebrew' },
    })

    expect(resolution.layer).toBe('personal')
    expect(resolution.gloss).toBe('covenant loyalty')
    expect(resolution.senses).toHaveLength(1)
    expect(resolution.coreFallback.map((item) => item.text)).toEqual(HESED.senses)

    const fields = new Map(resolution.fields.map((field) => [field.field, field]))
    expect(fields.get('gloss')).toMatchObject({
      value: 'covenant loyalty',
      layer: 'personal',
      coreValue: 'mercy | steadfast love | kindness',
      addedToCore: false,
    })
    expect(fields.get('transliteration')).toMatchObject({ value: 'chesed', layer: 'core' })
    expect(fields.get('part_of_speech')).toMatchObject({ value: 'noun', layer: 'core' })
  })

  it('calls a value core cannot supply an addition, not core text', () => {
    const noTransliteration: CoreLexiconCandidate = { ...HESED, transliteration: '' }
    const resolution = resolvePersonalLexicon({
      core: [noTransliteration],
      personal: [
        entry({
          id: 'override-1',
          rowKind: 'override',
          strongsNumber: 'H2617',
          language: 'hebrew',
          overriddenFields: ['transliteration'],
          overrideTransliteration: 'khesed',
        }),
      ],
      lookup: { form: 'hesed', strongsNumber: 'H2617', language: 'hebrew' },
    })

    const field = resolution.fields.find((item) => item.field === 'transliteration')
    expect(field).toMatchObject({
      value: 'khesed',
      layer: 'personal',
      coreValue: '',
      addedToCore: true,
    })
  })

  it('does not apply an override to a different core entry the caller matched', () => {
    const resolution = resolvePersonalLexicon({
      core: [RACHAM],
      personal: [
        entry({
          id: 'override-1',
          rowKind: 'override',
          strongsNumber: 'H2617',
          language: 'hebrew',
          overriddenFields: ['transliteration'],
          overrideTransliteration: 'khesed',
        }),
      ],
      // The lookup names the override's Strong's number, but the core candidate
      // is a different entry. Answering with RACHAM's fields would be wrong.
      lookup: { form: 'racham', strongsNumber: 'H2617', language: 'hebrew' },
    })

    expect(resolution.layer).toBe('core')
    expect(resolution.gloss).toBe('compassion')
    expect(resolution.fields).toEqual([])
    expect(resolution.personalEntryIds).toEqual([])
  })

  it('leaves the core fallback untouched when an override only touches a field', () => {
    const resolution = resolvePersonalLexicon({
      core: [HESED],
      personal: [
        entry({
          id: 'override-1',
          rowKind: 'override',
          strongsNumber: 'H2617',
          language: 'hebrew',
          overriddenFields: ['part_of_speech'],
          overridePartOfSpeech: 'proper noun',
        }),
      ],
      lookup: { form: 'hesed', strongsNumber: 'H2617', language: 'hebrew' },
    })

    expect(resolution.gloss).toBe('mercy')
    expect(resolution.coreFallback.map((item) => item.text)).toEqual(HESED.senses)
    expect(resolution.fields.find((item) => item.field === 'part_of_speech')).toMatchObject({
      value: 'proper noun',
      coreValue: 'noun',
      layer: 'personal',
    })
  })
})

describe('split resolution', () => {
  it('returns senses in explicit position order, not storage or array order', () => {
    const resolution = resolvePersonalLexicon({
      core: [HESED],
      personal: [
        entry({
          id: 'split-1',
          rowKind: 'split',
          strongsNumber: 'H2617',
          language: 'hebrew',
          splitSenses: [
            sense(2, 'kindness', 2, 'kindness'),
            sense(0, 'mercy', 0, 'mercy'),
            sense(1, 'steadfast love', 1, 'steadfast love'),
          ],
        }),
      ],
      lookup: { form: 'hesed', strongsNumber: 'H2617', language: 'hebrew' },
    })

    expect(resolution.layer).toBe('personal')
    expect(resolution.gloss).toBe('mercy')
    expect(resolution.senses.map((item) => [item.position, item.text])).toEqual([
      [0, 'mercy'],
      [1, 'steadfast love'],
      [2, 'kindness'],
    ])
    expect(resolution.senses.every((item) => item.layer === 'personal')).toBe(true)
    expect(resolution.senses.every((item) => item.entryId === 'split-1')).toBe(true)
    // Core is context, never interleaved into the personal answer.
    expect(resolution.coreFallback.map((item) => item.text)).toEqual(HESED.senses)
  })

  it('carries the index and citation of the core sense each user sense came from', () => {
    const resolution = resolvePersonalLexicon({
      core: [HESED],
      personal: [
        entry({
          id: 'split-1',
          rowKind: 'split',
          strongsNumber: 'H2617',
          language: 'hebrew',
          splitSenses: [
            sense(0, 'my mercy', 0, 'mercy'),
            sense(1, 'my loyalty', 1, 'steadfast love'),
          ],
        }),
      ],
      lookup: { form: 'hesed', strongsNumber: 'H2617', language: 'hebrew' },
    })

    expect(resolution.senses[0].derivedFrom).toEqual({ index: 0, text: 'mercy' })
    expect(resolution.senses[1].derivedFrom).toEqual({ index: 1, text: 'steadfast love' })
    // A sense with no lineage is still valid: the user split the whole entry.
    expect(resolution.senses[0].derivedFrom?.index).toBe(0)
  })

  it('cites the stored core sense snapshot when the live list is reordered upstream', () => {
    // The user split from `mercy`, which was index 0 when they saved. Core then
    // reordered its senses, so index 0 is now `steadfast love`. Resolving the
    // index against the live list would silently re-point the citation at a
    // sense the user never chose; the stored snapshot must win.
    const reordered: CoreLexiconCandidate = {
      ...HESED,
      senses: ['steadfast love', 'mercy', 'kindness'],
    }
    const resolution = resolvePersonalLexicon({
      core: [reordered],
      personal: [
        entry({
          id: 'split-1',
          rowKind: 'split',
          strongsNumber: 'H2617',
          language: 'hebrew',
          splitSenses: [sense(0, 'my mercy', 0, 'mercy')],
        }),
      ],
      lookup: { form: 'hesed', strongsNumber: 'H2617', language: 'hebrew' },
    })

    expect(resolution.senses[0].derivedFrom).toEqual({ index: 0, text: 'mercy' })
  })

  it('falls back to the live sense text for a row written before the snapshot existed', () => {
    const resolution = resolvePersonalLexicon({
      core: [HESED],
      personal: [
        entry({
          id: 'split-1',
          rowKind: 'split',
          strongsNumber: 'H2617',
          language: 'hebrew',
          splitSenses: [sense(0, 'my loyalty', 1, null)],
        }),
      ],
      lookup: { form: 'hesed', strongsNumber: 'H2617', language: 'hebrew' },
    })

    expect(resolution.senses[0].derivedFrom).toEqual({ index: 1, text: 'steadfast love' })
  })

  it('does not answer when the split targets a different core entry', () => {
    const resolution = resolvePersonalLexicon({
      core: [RACHAM],
      personal: [
        entry({
          id: 'split-1',
          rowKind: 'split',
          strongsNumber: 'H2617',
          language: 'hebrew',
          splitSenses: [sense(0, 'my mercy', 0, 'mercy')],
        }),
      ],
      lookup: { form: 'racham', strongsNumber: 'H2617', language: 'hebrew' },
    })

    expect(resolution.layer).toBe('core')
    expect(resolution.gloss).toBe('compassion')
    expect(resolution.senses.map((item) => item.text)).toEqual(RACHAM.senses)
    expect(resolution.personalEntryIds).toEqual([])
  })

  it('hides a split sense whose lineage is a core sense the user suppressed', () => {
    const resolution = resolvePersonalLexicon({
      core: [HESED],
      personal: [
        entry({
          id: 'suppression-1',
          rowKind: 'suppression',
          strongsNumber: 'H2617',
          language: 'hebrew',
          suppressedGloss: 'mercy',
        }),
        entry({
          id: 'split-1',
          rowKind: 'split',
          strongsNumber: 'H2617',
          language: 'hebrew',
          splitSenses: [
            sense(0, 'my mercy', 0, 'mercy'),
            sense(1, 'my kindness', 2, 'kindness'),
          ],
        }),
      ],
      lookup: { form: 'hesed', strongsNumber: 'H2617', language: 'hebrew' },
    })

    expect(resolution.layer).toBe('personal')
    expect(resolution.senses.map((item) => item.text)).toEqual(['my kindness'])
    expect(resolution.suppressedCoreSenses.map((item) => item.text)).toEqual(['mercy'])
    expect(resolution.suppressionEntryIds).toEqual(['suppression-1'])
  })
})

describe('phase 2 planning', () => {
  it('stores exactly the fields an override declares and canonicalises their order', () => {
    const row = planPersonalLexiconUpsert('user-1', {
      surfaceForm: 'hesed',
      language: 'hebrew',
      strongsNumber: 'H2617',
      rowKind: 'override',
      overriddenFields: ['gloss', 'transliteration'],
      gloss: 'covenant loyalty',
      overrideTransliteration: 'khesed',
    })

    expect(row.overridden_fields).toEqual(['transliteration', 'gloss'])
    expect(row.override_transliteration).toBe('khesed')
    expect(row.override_part_of_speech).toBeNull()
    expect(row.gloss).toBe('covenant loyalty')
    expect(row.row_kind).toBe('override')
  })

  it('refuses a declared field with no value and a value that is not declared', () => {
    expect(() =>
      planPersonalLexiconUpsert('user-1', {
        surfaceForm: 'hesed',
        strongsNumber: 'H2617',
        language: 'hebrew',
        rowKind: 'override',
        overriddenFields: ['transliteration'],
      }),
    ).toThrow(PersonalLexiconValidationError)

    expect(() =>
      planPersonalLexiconUpsert('user-1', {
        surfaceForm: 'hesed',
        strongsNumber: 'H2617',
        language: 'hebrew',
        rowKind: 'override',
        overriddenFields: ['gloss'],
        gloss: 'covenant loyalty',
        overrideTransliteration: 'khesed',
      }),
    ).toThrow(/does not declare/i)
  })

  it('refuses an override with no fields and an override with no core key', () => {
    expect(() =>
      planPersonalLexiconUpsert('user-1', {
        surfaceForm: 'hesed',
        strongsNumber: 'H2617',
        language: 'hebrew',
        rowKind: 'override',
      }),
    ).toThrow(/at least one field/i)

    expect(() =>
      planPersonalLexiconUpsert('user-1', {
        surfaceForm: 'hesed',
        language: 'hebrew',
        rowKind: 'override',
        overriddenFields: ['gloss'],
        gloss: 'x',
      }),
    ).toThrow(/Strong’s or Veritas lemma id/i)

    expect(() =>
      planPersonalLexiconUpsert('user-1', {
        surfaceForm: 'hesed',
        strongsNumber: 'H2617',
        rowKind: 'override',
        overriddenFields: ['gloss'],
        gloss: 'x',
      }),
    ).toThrow(/core language/i)
  })

  it('numbers a split from the array order the user sent', () => {
    const row = planPersonalLexiconUpsert('user-1', {
      surfaceForm: 'hesed',
      strongsNumber: 'H2617',
      language: 'hebrew',
      rowKind: 'split',
      splitSenses: [
        { gloss: 'mercy', coreSenseIndex: 0, coreSenseText: 'mercy' },
        { gloss: 'loyalty', coreSenseIndex: 1 },
      ],
    })

    expect(row.row_kind).toBe('split')
    expect(row.gloss).toBeNull()
    expect(row.overridden_fields).toEqual([])
  })

  it('refuses split senses on a row kind that cannot carry them', () => {
    expect(() =>
      planPersonalLexiconUpsert('user-1', {
        surfaceForm: 'hesed',
        strongsNumber: 'H2617',
        gloss: 'mercy',
        splitSenses: [{ gloss: 'one' }],
      }),
    ).toThrow(/Only a split can carry split senses/i)
  })

  it('refuses an empty split and more than 24 senses', () => {
    expect(() =>
      planPersonalLexiconUpsert('user-1', {
        surfaceForm: 'hesed',
        strongsNumber: 'H2617',
        language: 'hebrew',
        rowKind: 'split',
        splitSenses: [],
      }),
    ).toThrow(/at least one sense/i)

    expect(() =>
      planPersonalLexiconUpsert('user-1', {
        surfaceForm: 'hesed',
        strongsNumber: 'H2617',
        language: 'hebrew',
        rowKind: 'split',
        splitSenses: Array.from({ length: 25 }, () => ({ gloss: 'x' })),
      }),
    ).toThrow(/at most 24 senses/i)
  })

  it('keys an override and a split of the same core entry apart, and ignores spelling', () => {
    const override = planPersonalLexiconUpsert('user-1', {
      surfaceForm: 'hesed',
      strongsNumber: 'H2617',
      language: 'hebrew',
      rowKind: 'override',
      overriddenFields: ['gloss'],
      gloss: 'mine',
    })
    const overrideAgain = planPersonalLexiconUpsert('user-1', {
      surfaceForm: 'CHESED',
      strongsNumber: 'h02617',
      language: 'hebrew',
      rowKind: 'override',
      overriddenFields: ['gloss'],
      gloss: 'mine again',
    })
    const split = planPersonalLexiconUpsert('user-1', {
      surfaceForm: 'hesed',
      strongsNumber: 'H2617',
      language: 'hebrew',
      rowKind: 'split',
      splitSenses: [{ gloss: 'mercy' }],
    })

    expect(personalLexiconNaturalKey(override)).toBe(personalLexiconNaturalKey(overrideAgain))
    expect(personalLexiconNaturalKey(override)).not.toBe(personalLexiconNaturalKey(split))
  })
})

describe('phase 2 writes', () => {
  const SPLIT_INPUT = {
    surfaceForm: 'hesed',
    strongsNumber: 'H2617',
    language: 'hebrew' as const,
    lemma: 'חסד',
    rowKind: 'split' as const,
    splitSenses: [
      { gloss: 'mercy', coreSenseIndex: 0, coreSenseText: 'mercy' },
      { gloss: 'loyalty', coreSenseIndex: 1, coreSenseText: 'steadfast love' },
    ],
  }

  function splitRow() {
    const row = planPersonalLexiconUpsert('user-1', SPLIT_INPUT)
    return {
      id: 'split-1',
      created_at: '2026-01-01T00:00:00.000Z',
      updated_at: '2026-01-01T00:00:00.000Z',
      ...row,
    }
  }

  function storedSenses() {
    return SPLIT_INPUT.splitSenses.map((item, position) => ({
      id: `sense-${position}`,
      user_id: 'user-1',
      entry_id: 'split-1',
      position,
      gloss: item.gloss,
      core_sense_index: item.coreSenseIndex as number | null,
      core_sense_text: item.coreSenseText as string | null,
      created_at: '2026-01-01T00:00:00.000Z',
      updated_at: '2026-01-01T00:00:00.000Z',
    }))
  }

  it('re-saving the same split writes nothing: no parent update, no RPC, no new ids', async () => {
    const { client, calls } = createFakeSupabase((call) => {
      if (call.table === 'personal_lexicon_entries') {
        return { data: splitRow(), error: null }
      }
      if (call.table === 'personal_lexicon_split_senses') {
        return { data: storedSenses(), error: null }
      }
      return { data: null, error: { message: `unexpected ${call.table}` } }
    })

    const result = await updatePersonalLexiconEntry(client, 'user-1', 'split-1', {
      splitSenses: SPLIT_INPUT.splitSenses,
    })

    expect(result.ok).toBe(true)
    if (!result.ok) return
    expect(result.entry.splitSenses?.map((item) => item.gloss)).toEqual(['mercy', 'loyalty'])
    expect(calls.some((call) => call.operation === 'update')).toBe(false)
    expect(calls.some((call) => call.operation === 'rpc')).toBe(false)
  })

  it('reordering goes through the RPC and reads back the new order', async () => {
    let senses = storedSenses()
    const { client, calls } = createFakeSupabase((call) => {
      if (call.table === 'personal_lexicon_entries') {
        return { data: splitRow(), error: null }
      }
      if (call.table === 'personal_lexicon_split_senses') {
        return { data: senses, error: null }
      }
      if (call.table === 'personal_lexicon_replace_split_senses') {
        const args = call.args[0] as { p_senses: Array<Record<string, unknown>> }
        senses = args.p_senses.map((item, position) => ({
          id: `sense-new-${position}`,
          user_id: 'user-1',
          entry_id: 'split-1',
          position,
          gloss: String(item.gloss),
          core_sense_index: item.core_sense_index as number | null,
          core_sense_text: item.core_sense_text as string | null,
          created_at: '2026-01-01T00:00:00.000Z',
          updated_at: '2026-01-02T00:00:00.000Z',
        }))
        return { data: senses.length, error: null }
      }
      return { data: null, error: { message: `unexpected ${call.table}` } }
    })

    const result = await updatePersonalLexiconEntry(client, 'user-1', 'split-1', {
      splitSenses: [
        { gloss: 'loyalty', coreSenseIndex: 1, coreSenseText: 'steadfast love' },
        { gloss: 'mercy', coreSenseIndex: 0, coreSenseText: 'mercy' },
      ],
    })

    expect(result.ok).toBe(true)
    if (!result.ok) return
    expect(result.entry.splitSenses?.map((item) => item.gloss)).toEqual(['loyalty', 'mercy'])
    const rpc = calls.find((call) => call.operation === 'rpc')
    expect(rpc?.table).toBe('personal_lexicon_replace_split_senses')
    const args = rpc?.args[0] as { p_entry_id: string; p_senses: Array<Record<string, unknown>> }
    expect(args.p_entry_id).toBe('split-1')
    expect(args.p_senses.map((item) => item.gloss)).toEqual(['loyalty', 'mercy'])
  })

  it('keeps a split’s stored senses when a patch only edits its spelling', async () => {
    const { client } = createFakeSupabase((call) => {
      if (call.table === 'personal_lexicon_entries') {
        if (call.operation === 'update') {
          const [update] = call.args[0] as [Record<string, unknown>]
          return { data: { ...splitRow(), ...update }, error: null }
        }
        return { data: splitRow(), error: null }
      }
      if (call.table === 'personal_lexicon_split_senses') {
        return { data: storedSenses(), error: null }
      }
      return { data: null, error: { message: `unexpected ${call.table}` } }
    })

    const result = await updatePersonalLexiconEntry(client, 'user-1', 'split-1', {
      surfaceForm: 'chesed',
    })

    expect(result.ok).toBe(true)
    if (!result.ok) return
    expect(result.entry.splitSenses?.map((item) => item.gloss)).toEqual(['mercy', 'loyalty'])
  })

  it('refuses to retarget an existing split at another core entry', async () => {
    const { client, calls } = createFakeSupabase((call) => {
      if (call.table === 'personal_lexicon_split_senses') {
        return { data: storedSenses(), error: null }
      }
      return { data: splitRow(), error: null }
    })

    const result = await updatePersonalLexiconEntry(client, 'user-1', 'split-1', {
      strongsNumber: 'H7356',
    })

    expect(result).toMatchObject({ ok: false, reason: 'invalid' })
    expect(calls.some((call) => call.operation === 'update')).toBe(false)
    expect(calls.some((call) => call.operation === 'rpc')).toBe(false)
  })

  it('creates an override on the targeted conflict target, with no core copy', async () => {
    let upsertOptions: unknown
    const { client, calls } = createFakeSupabase((call) => {
      if (call.table === 'personal_lexicon_entries' && call.operation === 'select') {
        return { data: null, error: null }
      }
      if (call.table === 'personal_lexicon_entries' && call.operation === 'upsert') {
        const [row, options] = call.args[0] as [Record<string, unknown>, unknown]
        upsertOptions = options
        return {
          data: {
            id: 'override-1',
            created_at: '2026-01-01T00:00:00.000Z',
            updated_at: '2026-01-01T00:00:00.000Z',
            ...row,
          },
          error: null,
        }
      }
      return { data: null, error: { message: `unexpected ${call.table}` } }
    })

    const result = await createPersonalLexiconEntry(client, 'user-1', {
      surfaceForm: 'hesed',
      strongsNumber: 'H2617',
      language: 'hebrew',
      rowKind: 'override',
      overriddenFields: ['transliteration'],
      overrideTransliteration: 'khesed',
    })

    expect(result.ok).toBe(true)
    if (!result.ok) return
    expect(result.entry.rowKind).toBe('override')
    expect(result.entry.overriddenFields).toEqual(['transliteration'])
    expect(result.entry.overrideTransliteration).toBe('khesed')
    expect(result.entry.gloss).toBeNull()
    expect(upsertOptions).toEqual({ onConflict: 'user_id,target_key' })
    expect(calls.some((call) => call.operation === 'upsert')).toBe(true)
  })

  it('rejects split senses sent with a gloss before touching the database', async () => {
    const { client, calls } = createFakeSupabase(() => ({ data: null, error: null }))

    const result = await createPersonalLexiconEntry(client, 'user-1', {
      surfaceForm: 'hesed',
      gloss: 'mercy',
      splitSenses: [{ gloss: 'one' }],
    })

    expect(result).toMatchObject({ ok: false, reason: 'invalid' })
    expect(calls).toHaveLength(0)
  })
})
