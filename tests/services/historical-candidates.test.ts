/**
 * The timeline prompt may quote only sentences the corpus prints.
 *
 * Measured 2026-12-04/05: with the shelf in the prompt but no text, 3 of 43
 * quotations verified; given a short stored-sentence list and told to copy
 * one, 24 of 24 verified. These tests pin the retrieval shape, the sentence
 * bounds and the fail-open rule that keeps a read failure from emptying the
 * timeline.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest'

interface Row {
  author: string
  work_title: string
  era: string
  full_text: string
}

const state = vi.hoisted(() => ({
  rowsByEra: {} as Record<string, Array<{ author: string; work_title: string; era: string; full_text: string }>>,
  readError: null as string | null,
  verseText: 'For God so loved the world that he gave his only begotten Son.' as string | null,
  verseReads: 0 as number,
  verseReferences: [] as string[],
  ilikeFilters: [] as string[],
}))

vi.mock('@/lib/services/general-tools', () => ({
  readStoredVersesByReference: async (references: string[]) => {
    state.verseReads += 1
    state.verseReferences.push(...references)
    return state.verseText ? [{ reference: references[0] ?? '', text: state.verseText }] : null
  },
}))

vi.mock('@supabase/supabase-js', () => {
  const client = {
    from: () => {
      const builder: Record<string, unknown> = {}
      let era = ''
      builder.select = () => builder
      builder.eq = (column: string, value: string) => {
        if (column === 'era') era = value
        return builder
      }
      builder.ilike = (_column: string, pattern: string) => {
        state.ilikeFilters.push(pattern)
        return builder
      }
      builder.order = () => builder
      builder.limit = () => {
        if (state.readError) {
          return Promise.resolve({ data: null, error: { message: state.readError } })
        }
        return Promise.resolve({ data: state.rowsByEra[era] ?? [], error: null })
      }
      return builder
    },
  }
  return { createClient: () => client }
})

import { bestPhrase, loadHistoricalCandidates, MAX_HISTORICAL_CANDIDATES } from '@/lib/services/historical-candidates'
import { historicalSystemPrompt } from '@/lib/services/historical-catalogue'

const augustine: Row = {
  author: 'Augustine of Hippo',
  work_title: 'On Christian Doctrine',
  era: 'early-church',
  full_text:
    'Grace is given not because we have done good works, but in order that we may be able to do them, and so the whole is of God.',
}
const calvin: Row = {
  author: 'John Calvin',
  work_title: 'Institutes of the Christian Religion',
  era: 'reformation',
  full_text:
    'But grace is the free goodness of God, by which he embraces us in Christ, and by which we are made partakers of eternal life.',
}

beforeEach(() => {
  state.rowsByEra = {
    'early-church': [augustine],
    medieval: [],
    reformation: [calvin],
    modern: [],
  }
  state.readError = null
  state.verseText =
    'For God so loved the world that He gave His only Son, that whoever believes in Him should not perish but have eternal life.'
  state.verseReads = 0
  state.verseReferences = []
  state.ilikeFilters = []
  process.env.SUPABASE_URL = 'https://example.supabase.co'
  process.env.SUPABASE_SERVICE_ROLE_KEY = 'service-role-key'
})

describe('bestPhrase', () => {
  it('picks the selective run of a verse, not its stopwords', () => {
    expect(bestPhrase('For God so loved the world that he gave his only begotten Son.')).toBe(
      'God so loved the world',
    )
  })

  it('returns null when the verse has no content-word run', () => {
    expect(bestPhrase('I am the way')).toBeNull()
  })
})

describe('loadHistoricalCandidates', () => {
  it('returns one stored sentence per author, with its work and era', async () => {
    const candidates = await loadHistoricalCandidates('grace')

    expect(candidates.map((candidate) => candidate.author)).toEqual([
      'Augustine of Hippo',
      'John Calvin',
    ])
    expect(candidates[0].work).toBe('On Christian Doctrine')
    expect(candidates[0].era).toBe('early-church')
    expect(candidates[0].text).toContain('Grace is given')
    expect(candidates[1].text).toContain('grace is the free goodness')
  })

  it('reads a named verse first and searches its own wording', async () => {
    await loadHistoricalCandidates('John 3:16')

    expect(state.verseReads).toBe(1)
    expect(state.verseReferences).toEqual(['John 3:16'])
    // Two non-overlapping runs, so a commentary quoting either half is found.
    expect(state.ilikeFilters).toContain('%God%so%loved%the%world%')
    expect(state.ilikeFilters).toContain('%perish%but%have%eternal%life%')
  })

  it('reads a chapter reference at its first verse', async () => {
    await loadHistoricalCandidates('Romans 8')

    expect(state.verseReferences).toEqual(['Romans 8:1'])
  })

  it('skips a chapter heading and quotes the prose after it', async () => {
    state.rowsByEra = {
      'early-church': [],
      medieval: [
        {
          author: 'Thomas à Kempis',
          work_title: 'The Imitation of Christ',
          era: 'medieval',
          full_text:
            'CHAPTER XV That the grace of devotion is acquired by humility and self-denial. The Voice of the Beloved: thou oughtest to seek earnestly the grace of devotion, to feel thyself a stranger to earthly comforts, and to count all things vain.',
        },
      ],
      reformation: [],
      modern: [],
    }

    const candidates = await loadHistoricalCandidates('grace')

    expect(candidates).toHaveLength(1)
    expect(candidates[0]!.text).not.toMatch(/^CHAPTER/)
    expect(candidates[0]!.text).toContain('grace')
  })

  it('narrows to one era when the reader has narrowed the panel', async () => {
    state.rowsByEra = {
      'early-church': [augustine],
      medieval: [],
      reformation: [calvin],
      modern: [],
    }

    const candidates = await loadHistoricalCandidates('grace', 'reformation')

    expect(candidates.map((candidate) => candidate.author)).toEqual(['John Calvin'])
    expect(state.ilikeFilters).toHaveLength(1)
  })

  it('strips an OCR quotation mark so the prompt does not nest quotes', async () => {
    state.rowsByEra = {
      'early-church': [
        {
          author: 'A Writer',
          work_title: 'A Work',
          era: 'early-church',
          full_text: '" Grace is the free gift of God, given to the unworthy so that they may be made worthy, and this is certain.',
        },
      ],
      medieval: [],
      reformation: [],
      modern: [],
    }

    const candidates = await loadHistoricalCandidates('grace')

    expect(candidates).toHaveLength(1)
    expect(candidates[0]!.text.startsWith('"')).toBe(false)
    expect(candidates[0]!.text).toContain('Grace is the free gift')
  })

  it('searches a multi-word theme as a phrase, not as loose words', async () => {
    state.rowsByEra['early-church'] = [
      {
        author: 'A Writer',
        work_title: 'On Something Else',
        era: 'early-church',
        full_text: 'The Lord Bacon was a wise chancellor, and his essays are still read with profit by students of the age.',
      },
    ]

    const candidates = await loadHistoricalCandidates('the Lord’s Supper')

    expect(state.ilikeFilters[0]).toBe("%lord%supper%")
    expect(candidates).toEqual([])
  })

  it('keeps the matched phrase when the sentence is longer than the cap', async () => {
    state.rowsByEra = {
      'early-church': [
        {
          author: 'A Writer',
          work_title: 'A Work',
          era: 'early-church',
          full_text: `${'preamble '.repeat(60)}and at last grace is the free gift of God, given to the unworthy so that they may be made worthy.`,
        },
      ],
      medieval: [],
      reformation: [],
      modern: [],
    }

    const candidates = await loadHistoricalCandidates('grace')

    expect(candidates).toHaveLength(1)
    expect(candidates[0]!.text).toContain('grace')
    expect(candidates[0]!.text.length).toBeLessThanOrEqual(280)
  })

  it('never returns a sentence shorter than the floor or a duplicate', async () => {
    state.rowsByEra['early-church'] = [
      augustine,
      { ...augustine, work_title: 'Another Work' },
      { ...augustine, author: 'Another Writer', full_text: 'Too short.' },
    ]

    const candidates = await loadHistoricalCandidates('grace')

    expect(candidates.filter((candidate) => candidate.author === 'Augustine of Hippo')).toHaveLength(1)
    expect(candidates.every((candidate) => candidate.text.length >= 40)).toBe(true)
  })

  it('caps the list', async () => {
    state.rowsByEra = Object.fromEntries(
      ['early-church', 'medieval', 'reformation', 'modern'].map((era) => [
        era,
        Array.from({ length: 10 }, (_, index) => ({
          author: `Writer ${era} ${index}`,
          work_title: 'Work',
          era,
          full_text: `Grace is the free gift of God in the ${era} witness, given to the unworthy so that they may be made worthy, number ${index}.`,
        })),
      ]),
    )

    const candidates = await loadHistoricalCandidates('grace')

    expect(candidates).toHaveLength(MAX_HISTORICAL_CANDIDATES)
  })

  it('returns [] on a read failure rather than failing the turn', async () => {
    state.readError = 'connection refused'

    await expect(loadHistoricalCandidates('grace')).resolves.toEqual([])
  })

  it('returns [] when the passage has no searchable term', async () => {
    state.verseText = null

    await expect(loadHistoricalCandidates('the of and')).resolves.toEqual([])
  })
})

describe('historicalSystemPrompt with candidates', () => {
  it('lists the sentences and forbids quoting anything else', () => {
    const prompt = historicalSystemPrompt('grace', 'Early Church\n- Augustine of Hippo: On Christian Doctrine', [
      { author: 'Augustine of Hippo', work: 'On Christian Doctrine', era: 'early-church', text: augustine.full_text },
    ])

    expect(prompt).toContain('QUOTATION LIST — the only quotations you may use')
    // The era tag is the shelf name from `lib/library/eras.ts`, with no
    // invented date range (the library's `modern` shelf holds 17th-century
    // writers, so "1700–present" contradicted its own rows).
    expect(prompt).toContain('[Early Church] Augustine of Hippo (On Christian Doctrine)')
    expect(prompt).not.toContain('[Early Church (')
    expect(prompt).not.toContain('1700–present')
    expect(prompt).not.toContain('1700-present')
    expect(prompt).toContain(augustine.full_text)
    expect(prompt).toContain('copied character for character')
    expect(prompt).toContain('at most one quotation per era')
    expect(prompt).not.toContain('Quote only a sentence you are confident')
  })

  it('keeps the confidence rule when retrieval returned nothing', () => {
    const prompt = historicalSystemPrompt('grace', 'Early Church\n- Augustine of Hippo: On Christian Doctrine', [])

    expect(prompt).not.toContain('QUOTATION LIST')
    expect(prompt).toContain('Quote only a sentence you are confident')
  })
})
