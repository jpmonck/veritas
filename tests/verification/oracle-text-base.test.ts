/**
 * The verifier must not confirm a critical-text claim against Textus Receptus
 * rows.
 *
 * `greek_occurrences` now stores the sixteen KJV-only verses with
 * `text_base = 'tr'`. An NA verification claim on Matthew 17:21 has no NA text
 * to match, so the oracle must return no evidence (the claim stays unverified)
 * rather than read the TR rows and agree with the model. The same column keeps
 * a TR-only verse from inflating `chapterLastVerse` for an NA read.
 */
import type { SupabaseClient } from '@supabase/supabase-js'
import { describe, expect, it } from 'vitest'

import { SupabaseClaimOracle } from '@/lib/verification/oracle'

interface Row {
  book: string
  chapter: number
  verse: number
  position: number
  form: string
  text_base: 'na' | 'tr'
  greek_words: Record<string, unknown>
}

class FakeQuery implements PromiseLike<{ data: Row[] | null; error: { code: string; message: string } | null }> {
  private readonly filters: Array<[string, unknown]> = []
  private orderBy = 'position'
  private ascending = true
  private limitCount: number | null = null
  private columns = ''

  constructor(
    private readonly rows: Row[],
    private readonly missingTextBase = false,
  ) {}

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

  order(column: string, options?: { ascending?: boolean }): this {
    this.orderBy = column
    this.ascending = options?.ascending ?? true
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
    if (this.missingTextBase && /\btext_base\b/.test(this.columns)) {
      return Promise.resolve({
        data: null,
        error: {
          code: '42703',
          message: 'column greek_occurrences.text_base does not exist',
        },
      }).then(onfulfilled, onrejected)
    }
    const rows = this.rows
      .filter((row) => this.filters.every(([column, value]) => (row as unknown as Record<string, unknown>)[column] === value))
      .sort((a, b) => {
        const left = Number((a as unknown as Record<string, unknown>)[this.orderBy] ?? 0)
        const right = Number((b as unknown as Record<string, unknown>)[this.orderBy] ?? 0)
        return this.ascending ? left - right : right - left
      })
    const data = this.limitCount === null ? rows : rows.slice(0, this.limitCount)
    return Promise.resolve({ data, error: null }).then(onfulfilled, onrejected)
  }
}

function client(rows: Row[], missingTextBase = false): SupabaseClient {
  return {
    from: () => ({ select: (columns?: string) => new FakeQuery(rows, missingTextBase).select(columns) }),
  } as unknown as SupabaseClient
}

function row(verse: number, position: number, form: string, textBase: 'na' | 'tr'): Row {
  return {
    book: 'Matthew',
    chapter: 17,
    verse,
    position,
    form,
    text_base: textBase,
    greek_words: { lemma: form, strongs_number: 'G1' },
  }
}

const ROWS = [
  row(20, 1, 'καὶ', 'na'),
  row(21, 1, 'Τοῦτο', 'tr'),
  row(21, 2, 'δὲ', 'tr'),
]

describe('SupabaseClaimOracle and the TR base', () => {
  it('returns no evidence for an NA claim on a TR-only verse', async () => {
    const oracle = new SupabaseClaimOracle(client(ROWS))
    await expect(oracle.verse('Matthew', 17, 21, 'greek')).resolves.toBeNull()
  })

  it('still reads a critical-text verse', async () => {
    const oracle = new SupabaseClaimOracle(client(ROWS))
    const evidence = await oracle.verse('Matthew', 17, 20, 'greek')
    expect(evidence?.tokens.map((token) => token.form)).toEqual(['καὶ'])
  })

  it('does not let a TR-only verse become the chapter bound for NA reads', async () => {
    const oracle = new SupabaseClaimOracle(client(ROWS))
    await expect(oracle.chapterLastVerse('Matthew', 17, 'greek')).resolves.toBe(20)
  })

  it('reads the pre-migration corpus when text_base has not been added yet', async () => {
    // Simulate a database where the TR migration has not run: selecting the
    // column fails, only the critical-text rows exist (the sixteen TR verses
    // arrive with the same migration), and the oracle must keep verifying from
    // the corpus rather than throwing (which would silently fall back to
    // unverified route words).
    const legacyRows = ROWS.filter((row) => row.text_base === 'na').map((row) => {
      const legacy = { ...row } as Record<string, unknown>
      delete legacy.text_base
      return legacy as unknown as Row
    })
    const oracle = new SupabaseClaimOracle(client(legacyRows, true))

    const evidence = await oracle.verse('Matthew', 17, 20, 'greek')
    expect(evidence?.tokens.map((token) => token.form)).toEqual(['καὶ'])
    await expect(oracle.verse('Matthew', 17, 21, 'greek')).resolves.toBeNull()
    await expect(oracle.chapterLastVerse('Matthew', 17, 'greek')).resolves.toBe(20)
  })
})
