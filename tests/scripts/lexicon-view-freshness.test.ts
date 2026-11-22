/**
 * The guard for `lexicon_word_verses` is only as good as its parsers.
 *
 * These tests pin the two readings the credential-free canary depends on: the
 * analysis page's concentration table (the materialised-view side) and an entry
 * page's Tokens/Verses counters (the live side). If a layout change stops
 * either from being read, the check must report "blind" and fail — never pass
 * by matching nothing.
 */
import { describe, expect, it } from 'vitest'

import {
  compareCounts,
  parseAnalysisOutliers,
  parseEntryCounts,
  toDatabaseDiff,
} from '@/scripts/lib/lexicon-view-freshness'

const ANALYSIS_HTML = `
<main>
  <table>
    <thead><tr><th>Collocate</th><th>Weight</th></tr></thead>
    <tbody><tr><td>H430</td><td>1.78</td></tr></tbody>
  </table>
  <table class="mt-3">
    <thead>
      <tr>
        <th>Number</th><th>Tokens</th><th>Verses</th><th>Books</th>
        <th>Top book</th><th>Top share</th><th>Entropy (bits)</th>
      </tr>
    </thead>
    <tbody>
      <tr><td><a href="/lexicon/H4210">H4210</a></td><td>57</td><td>57</td><td>1</td><td>Psalms</td><td>100.0%</td><td>0.00</td></tr>
      <tr><td><a href="/lexicon/H635">H635</a></td><td>55</td><td>45</td><td>1</td><td>Esther</td><td>100.0%</td><td>0.00</td></tr>
    </tbody>
  </table>
</main>`

const ENTRY_HTML = `
<dl>
  <div><dt>Tokens</dt><dd>2,598</dd></div>
  <div><dt>Verses</dt><dd>2,245</dd></div>
  <div><dt>Language split</dt><dd>2,598 Hebrew</dd></div>
</dl>`

describe('analysis page parsing', () => {
  it('reads the concentration table by its headers, not its position', () => {
    expect(parseAnalysisOutliers(ANALYSIS_HTML)).toEqual([
      { strongs: 'H4210', tokens: 57, verses: 57 },
      { strongs: 'H635', tokens: 55, verses: 45 },
    ])
  })

  it('returns nothing when the table is absent, so the caller can call itself blind', () => {
    expect(parseAnalysisOutliers('<main><table><thead><tr><th>Collocate</th></tr></thead></table></main>')).toEqual(
      [],
    )
  })
})

describe('entry page parsing', () => {
  it('reads both counters and strips thousands separators', () => {
    expect(parseEntryCounts(ENTRY_HTML)).toEqual({ tokens: 2598, verses: 2245 })
  })

  it('returns null when a counter is missing', () => {
    expect(parseEntryCounts('<dl><div><dt>Tokens</dt><dd>57</dd></div></dl>')).toBeNull()
  })
})

describe('comparison', () => {
  it('reports no mismatch when the view and the entry agree', () => {
    expect(compareCounts({ strongs: 'H430', tokens: 2598, verses: 2245 }, { tokens: 2598, verses: 2245 })).toEqual(
      [],
    )
  })

  it('names the field and both numbers when they disagree', () => {
    expect(
      compareCounts({ strongs: 'H430', tokens: 2598, verses: 2245 }, { tokens: 2600, verses: 2245 }),
    ).toEqual([{ strongs: 'H430', field: 'tokens', published: 2598, live: 2600 }])
    expect(
      compareCounts({ strongs: 'H430', tokens: 2598, verses: 2245 }, { tokens: 2598, verses: 2244 }),
    ).toEqual([{ strongs: 'H430', field: 'verses', published: 2245, live: 2244 }])
  })
})

describe('database diff row normalisation', () => {
  it('turns pg bigint strings and json offenders into numbers and rows', () => {
    expect(
      toDatabaseDiff({
        mv_rows: '375541',
        mv_tokens: '441652',
        live_rows: 375541,
        live_tokens: 441652,
        differing_rows: 2,
        differing_numbers: 1,
        offenders: [{ language: 'hebrew', strongs_number: 'H4210', differing_rows: 2 }],
      }),
    ).toEqual({
      mvRows: 375541,
      mvTokens: 441652,
      liveRows: 375541,
      liveTokens: 441652,
      differingRows: 2,
      differingNumbers: 1,
      offenders: [{ language: 'hebrew', strongs_number: 'H4210', differing_rows: 2 }],
    })
  })
})
