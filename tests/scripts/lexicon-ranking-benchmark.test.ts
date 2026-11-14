import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { BENCHMARK_QUERIES } from '../../scripts/lexicon-benchmark-queries'

/**
 * Audits the committed ranking evidence rather than the ranker.
 *
 * A previous recording of `docs/benchmarks/lexicon-ranking-after.json` was
 * accused of holding Hebrew rows under its Greek queries. The recording is only
 * worth anything if the language it asked for is the language of the rows it
 * wrote, and if a reader can tell which entry moved — so those are asserted
 * here, against the file in the repository, not against a fresh run.
 */

interface Hit {
  strongsNumber: string
}

interface Recorded {
  language: string
  q: string
  expect?: string
  maxRank?: number
  forbidTop?: string[]
  count: number
  expectedRank: number
  top: Hit[]
}

interface Recording {
  label: string
  capturedAt: string
  records: Recorded[]
}

const ROOT = process.cwd()

function read(label: string): Recording {
  return JSON.parse(
    readFileSync(join(ROOT, 'docs', 'benchmarks', `lexicon-ranking-${label}.json`), 'utf8'),
  ) as Recording
}

const keyOf = (record: { language: string; q: string }) => `${record.language}:${record.q}`

describe('the committed ranking recordings', () => {
  const baseline = read('baseline')
  const after = read('after')

  it('answers every query in the shared query set', () => {
    const expected = new Set(BENCHMARK_QUERIES.map(keyOf))
    for (const label of [baseline, after]) {
      const recorded = new Set(label.records.map(keyOf))
      expect(recorded.size, `${label.label} has duplicate queries`).toBe(label.records.length)
      expect([...recorded].sort()).toEqual([...expected].sort())
    }
  })

  it('pairs every query with the language whose rows it recorded', () => {
    // This is the defect: a Hebrew row written under a Greek query. A Greek
    // tab can only answer with G-numbers, and a Hebrew or Aramaic tab with
    // H-numbers, so any mixture is a mis-pairing rather than an opinion.
    for (const recording of [baseline, after]) {
      for (const record of recording.records) {
        const pattern = record.language === 'greek' ? /^G\d/ : /^H\d/
        for (const hit of record.top) {
          expect(pattern.test(hit.strongsNumber), `${keyOf(record)} recorded ${hit.strongsNumber}`).toBe(true)
        }
        if (record.expect) {
          expect(pattern.test(record.expect), `${keyOf(record)} expects ${record.expect}`).toBe(true)
        }
      }
    }
  })

  it('records the same word on both tabs with different answers', () => {
    const hebrew = after.records.find((record) => keyOf(record) === 'hebrew:beginning')
    const greek = after.records.find((record) => keyOf(record) === 'greek:beginning')
    expect(hebrew?.expect).toBe('H7225')
    expect(greek?.expect).toBe('G746')
    // If these ever agree, the pair was recorded once and copied twice.
    expect(hebrew?.top[0].strongsNumber).not.toBe(greek?.top[0].strongsNumber)
  })

  it('measures the expected entry over the whole result list, not the top ten', () => {
    // Greek `light` is the case that proves the field is not a top-ten index:
    // G5457 is present but well past the recorded ten.
    expect(after.records.length).toBeGreaterThan(0)
    for (const record of after.records) {
      expect(typeof record.expectedRank, keyOf(record)).toBe('number')
      expect(record.expectedRank).toBeGreaterThanOrEqual(0)
      if (record.expectedRank > 0) expect(record.expectedRank).toBeLessThanOrEqual(record.count)
    }
    const light = after.records.find((record) => keyOf(record) === 'greek:light')
    expect(light?.expectedRank).toBeGreaterThan(10)
    expect(light?.top.some((hit) => hit.strongsNumber === 'G5457')).toBe(false)
  })

  it('holds every asserted case in the current ranking', () => {
    const failures: string[] = []
    for (const record of after.records) {
      if (record.maxRank !== undefined) {
        if (record.expectedRank === 0) {
          failures.push(`${keyOf(record)}: ${record.expect} is absent, wanted ≤ ${record.maxRank}`)
        } else if (record.expectedRank > record.maxRank) {
          failures.push(`${keyOf(record)}: ${record.expect} at ${record.expectedRank}, wanted ≤ ${record.maxRank}`)
        }
      }
      for (const forbidden of record.forbidTop ?? []) {
        if (record.top[0]?.strongsNumber === forbidden) {
          failures.push(`${keyOf(record)}: ${forbidden} leads the page`)
        }
      }
    }
    expect(failures).toEqual([])
  })
})
