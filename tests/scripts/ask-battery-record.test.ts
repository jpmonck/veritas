import { describe, expect, it } from 'vitest'
import {
  batteryKey,
  compareWithBaseline,
  parseBaselineText,
  parseBatteryArgs,
  serialiseRecord,
  snapshot,
  unverifiedLabels,
  upsertBaseline,
  type BatteryRecord,
} from '@/scripts/lib/ask-battery-record'

const VERSIONS = ['AIV', 'ESV'] as const

function record(overrides: Partial<BatteryRecord> = {}): BatteryRecord {
  const question = overrides.question ?? 'I am the bread of life'
  const mode = overrides.mode ?? 'study'
  const version = overrides.version ?? 'AIV'
  return {
    key: batteryKey(mode, version, question),
    ranAt: '2026-12-08T00:00:00.000Z',
    mode,
    version,
    question,
    ms: 1000,
    passage: 'John 6:35',
    answerChars: 12,
    answer: 'He is the bread.',
    verification: {
      status: 'verified',
      references: [{ reference: 'John 6:35', status: 'retrieved' }],
      quotations: [{ text: 'I am the bread of life', status: 'matched' }],
      unverified: [],
      checked: { references: 1, quotations: 1 },
      unchecked: { references: 0, quotations: 0 },
    },
    evidence: { read: ['John 6:35'], links: [], terms: [], sources: ['AIV'], items: 1, characters: 40 },
    general: null,
    packet: { crossReferences: [], lexicon: [], note: null },
    ...overrides,
  }
}

describe('parseBatteryArgs', () => {
  it('takes one question, defaulting to general mode and the requested default version', () => {
    const args = parseBatteryArgs(['I am the bread of life'], VERSIONS, 'AIV')
    expect(args).toMatchObject({
      question: 'I am the bread of life',
      mode: 'general',
      version: 'AIV',
      baseline: null,
      compare: null,
      help: false,
      error: null,
    })
  })

  it('joins an unquoted question so a shell mistake does not become a mode', () => {
    const args = parseBatteryArgs(['the', 'lamb', 'of', 'God'], VERSIONS)
    expect(args.question).toBe('the lamb of God')
    expect(args.error).toBeNull()
  })

  it('reads --key=value and --key value alike', () => {
    const equals = parseBatteryArgs(['q', '--mode=study', '--version=ESV'], VERSIONS)
    const spaced = parseBatteryArgs(['q', '--mode', 'study', '--version', 'ESV'], VERSIONS)
    expect(equals).toMatchObject({ mode: 'study', version: 'ESV', error: null })
    expect(spaced).toMatchObject({ mode: 'study', version: 'ESV', error: null })
  })

  it('reads a baseline path and refuses to compare and baseline in one run', () => {
    expect(parseBatteryArgs(['q', '--baseline=/tmp/a.json'], VERSIONS).baseline).toBe('/tmp/a.json')
    const both = parseBatteryArgs(['q', '--baseline=/tmp/a.json', '--compare=/tmp/b.json'], VERSIONS)
    expect(both.error).toBe('choose one of --baseline and --compare, not both')
  })

  it('reports a missing question, an unknown mode, an unknown version and an unknown option', () => {
    expect(parseBatteryArgs([], VERSIONS).error).toBe('no question given')
    expect(parseBatteryArgs(['q', '--mode=exegete'], VERSIONS).error).toBe(
      'unknown mode exegete; one of general, study, prepare, language',
    )
    expect(parseBatteryArgs(['q', '--version=NIV'], VERSIONS).error).toBe('unknown version NIV; one of AIV, ESV')
    expect(parseBatteryArgs(['q', '--nope'], VERSIONS).error).toBe('unknown option --nope')
  })

  it('reports a flag with no value', () => {
    expect(parseBatteryArgs(['q', '--baseline'], VERSIONS).error).toBe('option --baseline needs a value')
  })

  it('lets --help through without a question', () => {
    const args = parseBatteryArgs(['--help'], VERSIONS)
    expect(args.help).toBe(true)
    expect(args.error).toBeNull()
  })
})

describe('the baseline record', () => {
  it('keys by version, mode and question so two modes never overwrite each other', () => {
    expect(batteryKey('study', 'AIV', 'q')).not.toBe(batteryKey('general', 'AIV', 'q'))
    expect(batteryKey('study', 'AIV', 'q')).toBe('AIV|study|q')
  })

  it('replaces a record with the same key and appends a different one', () => {
    const first = record()
    const updated = record({ ms: 2000, answer: 'A second answer.' })
    const replaced = upsertBaseline([first], updated)
    expect(replaced).toHaveLength(1)
    expect(replaced[0]?.ms).toBe(2000)

    const other = record({ question: 'the lamb of God', key: 'AIV|study|the lamb of God' })
    expect(upsertBaseline([first], other)).toHaveLength(2)
  })

  it('names unverified claims in the verifier’s own words', () => {
    const verification = {
      unverified: [
        { kind: 'reference' as const, text: 'John 3:16' },
        { kind: 'quotation' as const, text: 'God so loved the world' },
      ],
    }
    expect(unverifiedLabels(verification)).toEqual([
      'reference: John 3:16',
      'quotation: God so loved the world',
    ])
  })
})

describe('compareWithBaseline', () => {
  it('reports no movement when the record is unchanged', () => {
    const baseline = record()
    const comparison = compareWithBaseline([baseline], record())
    expect(comparison.baseline).not.toBeNull()
    expect(comparison.moved).toEqual({ passage: false, status: false, unverified: false })
    expect(comparison.unverifiedDelta).toBe(0)
    expect(comparison.note).toBeNull()
  })

  it('reports a moved reference, status and unverified count separately', () => {
    const baseline = record()
    const current = record({
      passage: 'John 6:35; John 6:48',
      verification: {
        status: 'partial',
        references: [],
        quotations: [],
        unverified: [{ kind: 'reference', text: 'John 8:12' }],
        checked: { references: 0, quotations: 0 },
        unchecked: { references: 0, quotations: 0 },
      },
    })
    const comparison = compareWithBaseline([baseline], current)
    expect(comparison.moved).toEqual({ passage: true, status: true, unverified: true })
    expect(comparison.unverifiedDelta).toBe(1)
    expect(comparison.baseline?.status).toBe('verified')
    expect(comparison.current.unverified).toEqual(['reference: John 8:12'])
  })

  it('says so plainly when the baseline has no record for the key', () => {
    const comparison = compareWithBaseline([record()], record({ question: 'the lamb of God' }))
    expect(comparison.baseline).toBeNull()
    expect(comparison.moved).toEqual({ passage: null, status: null, unverified: null })
    expect(comparison.unverifiedDelta).toBeNull()
    expect(comparison.note).toBe('no baseline record for this question, mode and version')
  })

  it('snapshots the answer beside the verdict so a good packet can still be read as a poor answer', () => {
    const shot = snapshot(record({ answer: 'A poor answer.', answerChars: 14 }))
    expect(shot).toMatchObject({
      passage: 'John 6:35',
      status: 'verified',
      unverifiedCount: 0,
      answerChars: 14,
      answer: 'A poor answer.',
    })
  })
})

describe('parseBaselineText', () => {
  it('reads a JSON array', () => {
    const records = parseBaselineText(JSON.stringify([record()]))
    expect(records).toHaveLength(1)
    expect(records[0]?.key).toBe('AIV|study|I am the bread of life')
  })

  it('reads JSONL, which is what a shell loop appends', () => {
    const text = `${JSON.stringify(record())}\n${JSON.stringify(record({ question: 'the lamb of God' }))}\n`
    expect(parseBaselineText(text)).toHaveLength(2)
  })

  it('serialises a record as one line, so a `>>` loop appends JSONL', () => {
    const first = record()
    const second = record({ question: 'the lamb of God' })
    const line = serialiseRecord(first)
    expect(line).not.toContain('\n')
    const appended = `${line}\n${serialiseRecord(second)}\n`
    expect(appended.split('\n').filter(Boolean)).toHaveLength(2)
    expect(parseBaselineText(appended)).toHaveLength(2)
    expect(parseBaselineText(appended)[0].question).toBe(first.question)
  })

  it('returns nothing for an empty file and drops objects that are not records', () => {
    expect(parseBaselineText('   ')).toEqual([])
    expect(parseBaselineText(JSON.stringify([{ hello: 'world' }]))).toEqual([])
  })

  it('throws on malformed JSON rather than comparing against a partial file', () => {
    expect(() => parseBaselineText('[{"key":')).toThrow()
  })
})
