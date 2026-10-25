/**
 * The Greek serving rule at the one place every surface reads through.
 *
 * `greek_occurrences` now holds two traditions: `na` (critical text) and `tr`
 * (the sixteen verses the critical text omits). These tests pin the rule the
 * whole change exists for: a default/NA read must never receive TR tokens, and
 * a KJV read must receive them only where the critical text has nothing.
 *
 * The client is a recording fake: no network, no credentials, and the filters
 * the service sends are the ones it would send to Supabase.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest'

type Row = Record<string, unknown>

const state = vi.hoisted(() => ({ rows: [] as Row[], missingTextBase: false }))

vi.mock('@supabase/supabase-js', () => {
  class FakeQuery {
    private readonly filters: Array<[string, unknown]> = []
    private limitCount: number | null = null
    private columns = ''

    select(columns = ''): this {
      this.columns = columns
      return this
    }

    eq(column: string, value: unknown): this {
      this.filters.push([column, value])
      return this
    }

    not(): this {
      return this
    }

    order(): this {
      return this
    }

    limit(count: number): this {
      this.limitCount = count
      return this
    }

    then<TResult1 = { data: Row[] | null; error: { code: string; message: string } | null }, TResult2 = never>(
      onfulfilled?: ((value: { data: Row[] | null; error: { code: string; message: string } | null }) => TResult1 | PromiseLike<TResult1>) | null,
      onrejected?: ((reason: unknown) => TResult2 | PromiseLike<TResult2>) | null,
    ): Promise<TResult1 | TResult2> {
      if (state.missingTextBase && /\btext_base\b/.test(this.columns)) {
        return Promise.resolve({
          data: null,
          error: {
            code: '42703',
            message: 'column greek_occurrences.text_base does not exist',
          },
        }).then(onfulfilled, onrejected)
      }
      const rows = state.rows.filter((row) =>
        this.filters.every(([column, value]) => row[column] === value),
      )
      const data = this.limitCount === null ? rows : rows.slice(0, this.limitCount)
      return Promise.resolve({ data, error: null }).then(onfulfilled, onrejected)
    }
  }

  return { createClient: () => ({ from: () => new FakeQuery() }) }
})

function greekRow(verse: number, position: number, form: string, textBase: 'na' | 'tr'): Row {
  return {
    book: 'Matthew',
    chapter: 17,
    verse,
    position,
    form,
    context_window: 'context line for the verse',
    text_base: textBase,
    greek_words: {
      lemma: form,
      transliteration: form,
      strongs_number: 'G1',
      definition: 'gloss',
      part_of_speech: 'N-NSN',
      semantic_domain: [],
      frequency: 1,
    },
  }
}

const TR_WORDS = ['Τοῦτο', 'δὲ']

beforeEach(() => {
  state.rows = [
    greekRow(20, 1, 'καὶ', 'na'),
    ...TR_WORDS.map((form, index) => greekRow(21, index + 1, form, 'tr')),
  ]
  state.missingTextBase = false
  process.env.NEXT_PUBLIC_SUPABASE_URL = 'http://example.test'
  process.env.SUPABASE_SERVICE_ROLE_KEY = 'test-key'
})

async function service() {
  const { BibleDataService } = await import('@/lib/services/bible-data-service')
  // Bypass the constructor's cache-cleanup interval; the public read path does
  // not depend on it.
  return Object.create(BibleDataService.prototype) as InstanceType<typeof BibleDataService>
}

describe('readOriginalLanguage with two Greek traditions', () => {
  it('serves nothing to a default NA read of a TR-only verse', async () => {
    const reading = await (await service()).readOriginalLanguage('Matthew 17:21')
    expect(reading.requested).toBe('na')
    expect(reading.availableBases).toEqual(['tr'])
    expect(reading.servedBase).toBeNull()
    expect(reading.blocked).toBe(true)
    expect(reading.words).toEqual([])
    expect(reading.notice).toMatch(/not in the critical text/)
  })

  it('serves the TR tokens to a KJV read of the same verse', async () => {
    const reading = await (await service()).readOriginalLanguage('Matthew 17:21', {
      textBase: 'na-or-tr',
    })
    expect(reading.servedBase).toBe('tr')
    expect(reading.blocked).toBe(false)
    expect(reading.words.map((word) => word.word)).toEqual(TR_WORDS)
    // The words travel with their provenance: a KJV read must be told the
    // Greek is the Textus Receptus, not silently presented as the critical text.
    expect(reading.notice).toMatch(/Textus Receptus \(Scrivener 1894\)/)
    expect(reading.notice).toMatch(/not in the critical text/)
  })

  it('keeps the critical text for a KJV read where it exists', async () => {
    const reading = await (await service()).readOriginalLanguage('Matthew 17:20', {
      textBase: 'na-or-tr',
    })
    expect(reading.servedBase).toBe('na')
    expect(reading.words.map((word) => word.word)).toEqual(['καὶ'])
    expect(reading.notice).toBeNull()
  })

  it('does not fall through to a provider when the base blocks the read', async () => {
    const reading = await (await service()).readOriginalLanguage('Matthew 17:21', {
      textBase: 'na',
    })
    // `availableBases` non-empty is what proves the answer came from the
    // database and the read stopped there, rather than from a fallback.
    expect(reading.availableBases).toEqual(['tr'])
    expect(reading.words).toHaveLength(0)
  })

  it('still reads the database when text_base has not been added yet', async () => {
    // The migration has not been applied: the column select fails, every row
    // is the pre-migration default `na`, and the read must keep serving the
    // database rather than silently falling through to a provider.
    state.rows = state.rows.map((row) => {
      const legacy = { ...row }
      delete legacy.text_base
      return legacy
    })
    state.missingTextBase = true

    const reading = await (await service()).readOriginalLanguage('Matthew 17:20')
    expect(reading.servedBase).toBe('na')
    expect(reading.blocked).toBe(false)
    expect(reading.words.map((word) => word.word)).toEqual(['καὶ'])
  })
})

describe('getGreekTextAvailability (the pre-generation probe)', () => {
  it('reports a TR-only verse as blocked for the critical text', async () => {
    const availability = await (await service()).getGreekTextAvailability('Matthew', 17, 21, 'na')
    expect(availability).toEqual({ available: ['tr'], served: null, blocked: true })
  })

  it('reports the critical text where it exists', async () => {
    const availability = await (await service()).getGreekTextAvailability('Matthew', 17, 20, 'na')
    expect(availability).toEqual({ available: ['na'], served: 'na', blocked: false })
  })

  it('does not refuse every verse when text_base has not been added yet', async () => {
    state.missingTextBase = true
    const availability = await (await service()).getGreekTextAvailability('Matthew', 17, 21, 'na')
    // `absent` is the pre-migration answer: no tradition is known, so the
    // caller keeps today's behaviour instead of being blocked.
    expect(availability).toEqual({ available: [], served: null, blocked: false })
  })
})
