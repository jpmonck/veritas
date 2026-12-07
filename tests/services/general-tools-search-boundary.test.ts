/**
 * General mode's verse search serves evidence, not substring matches.
 *
 * `readStoredVerses` asks SQL for `%term%`, which is right for the exact-quote
 * arm's rarity count but wrong for a read whose hits become evidence a reply may
 * cite: `law` is "found" in `sons-in-law`. Measured 2026-12-08 before this
 * filter, `search_scripture('law')` returned eight verses and seven of them
 * printed only a hyphenated compound (`sons-in-law`, `daughter-in-law`,
 * `father-in-law`). The verifier then certified a citation of Genesis 19:14.
 *
 * These tests pin the filter at the `search_scripture` call site and pin that
 * the shared read keeps its substring semantics, which the quote arm depends on.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest'

interface MockRow {
  reference: string
  translation: string
  metadata: Record<string, unknown>
  created_at?: string
  id?: string
}

const state = vi.hoisted(() => ({ rows: [] as MockRow[] }))

vi.mock('@supabase/supabase-js', () => {
  const client = {
    from: () => {
      const builder: Record<string, unknown> = {}
      const chain = () => builder
      for (const method of ['select', 'eq', 'like', 'in', 'is', 'not', 'or', 'order']) {
        builder[method] = chain
      }
      builder.ilike = chain
      builder.limit = (count: number) => Promise.resolve({ data: state.rows.slice(0, count), error: null })
      builder.single = () => Promise.resolve({ data: null, error: null })
      builder.maybeSingle = () => Promise.resolve({ data: null, error: null })
      return builder
    },
    auth: { getUser: async () => ({ data: { user: null }, error: null }) },
  }
  return { createClient: () => client }
})

import { readStoredVerses, searchScripture } from '@/lib/services/general-tools'

const VERSE = (reference: string, translation: string): MockRow => ({
  reference,
  translation,
  metadata: {},
})

interface SearchPayload {
  results?: Array<{ reference: string; text: string; version: string }>
  query?: string
  note?: string
  error?: string
}

beforeEach(() => {
  process.env.SUPABASE_URL = 'http://corpus.invalid'
  process.env.SUPABASE_SERVICE_ROLE_KEY = 'test-key'
  state.rows = []
})

describe('general-mode verse search refuses a term inside a hyphenated word', () => {
  it('does not serve the row whose only match is inside `sons-in-law`', async () => {
    state.rows = [
      VERSE(
        'Genesis 19:14',
        "So Lot went out and spoke to his sons-in-law, who were to marry his daughters, and said, 'Arise, get out of this place.'",
      ),
      VERSE('Genesis 26:5', 'Because Abraham obeyed my voice and kept my charge, my commandments, my statutes, and my laws.'),
      VERSE('Exodus 12:49', 'There shall be one law for the native-born and for the stranger who sojourns among you.'),
    ]

    const outcome = await searchScripture('law', 8, 'AIV')
    const payload = outcome.payload as SearchPayload

    const references = payload.results?.map((row) => row.reference)
    expect(references).not.toContain('Genesis 19:14')
    expect(references).toEqual(['Genesis 26:5', 'Exodus 12:49'])
    // The evidence list is the verifier's input: the row cannot be cited as
    // scriptural support if it is not here.
    expect(outcome.evidence.map((item) => item.reference)).toEqual(['Genesis 26:5', 'Exodus 12:49'])
    expect(outcome.evidence.every((item) => item.kind === 'verse-search')).toBe(true)
    // The note counts what was served, not what the read matched.
    expect(payload.note).toContain('Showing 2 stored verses')
  })

  it('refuses a term inside a letter-prefixed word too', async () => {
    state.rows = [
      VERSE('Romans 11:6', 'But if it is by grace, it is no longer on the basis of works.'),
      VERSE('Hebrews 10:29', 'and has insulted the Spirit of grace?'),
      VERSE('2 Corinthians 11:21', 'To my disgrace I say that we were too weak for that.'),
    ]

    const references = ((await searchScripture('grace', 8, 'AIV')).payload as SearchPayload)
      .results?.map((row) => row.reference)
    // Both real mentions stay; `disgrace` does not become a hit. The order is
    // relevance, so the shorter verse leads (it is equally about grace), not
    // canonical order.
    expect(references).toEqual(['Hebrews 10:29', 'Romans 11:6'])
  })

  it('keeps a plural hit, because the term still begins at a word start', async () => {
    state.rows = [
      VERSE('Psalms 46:6', 'The nations raged, the kingdoms tottered.'),
      VERSE('1 Chronicles 16:20', 'When they went from nation to nation, and from one kingdom to another people.'),
    ]

    const references = ((await searchScripture('kingdom', 8, 'AIV')).payload as SearchPayload)
      .results?.map((row) => row.reference)
    // The plural counts as the same word; the shorter verse is denser and leads.
    expect(references).toEqual(['Psalms 46:6', '1 Chronicles 16:20'])
  })

  it('keeps `burnt offerings` for the term `offering`', async () => {
    state.rows = [
      VERSE('Leviticus 6:25', 'This is the law of the sin offering: in the place where the burnt offering is slaughtered.'),
      VERSE('Leviticus 14:28', 'and the priest shall put some of the oil on the guilt-offering blood.'),
    ]

    const references = ((await searchScripture('offering', 8, 'AIV')).payload as SearchPayload)
      .results?.map((row) => row.reference)
    // The plural prints at a word start and stays; the compound head does not.
    expect(references).toEqual(['Leviticus 6:25'])
  })

  it('reports a miss honestly when every match was a compound', async () => {
    state.rows = [VERSE('Genesis 19:12', 'Bring out your sons-in-law, your sons, your daughters.')]

    const outcome = await searchScripture('law', 8, 'AIV')
    const payload = outcome.payload as SearchPayload

    expect(payload.results).toEqual([])
    expect(payload.note).toBe(
      'No stored English verse contains "law". Try a shorter keyword or a different word.',
    )
    expect(outcome.evidence).toEqual([])
  })
})

describe('the shared stored-verse read keeps substring semantics', () => {
  it('still returns the `sons-in-law` row to a caller that reads the corpus', async () => {
    state.rows = [
      VERSE('Genesis 19:14', "So Lot went out and spoke to his sons-in-law, who were to marry his daughters."),
    ]

    // The exact-quote arm's rarity count is a count of literal rows, so this
    // read must not change; only the evidence-building call site filters.
    const read = await readStoredVerses('law', 50)
    expect(read?.hits.map((hit) => hit.reference)).toEqual(['Genesis 19:14'])
  })
})
