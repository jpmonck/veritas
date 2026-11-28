/**
 * The OpenBible.info cross-reference normaliser.
 *
 * The archive writes `Gen.1.1` and `Rom.1.19-Rom.1.20`, while the app stores
 * `Genesis 1:1` and `Romans 1:19-20`. These tests pin the conventions the
 * chapter lookup and `isResolvableVerseReference` actually accept: single
 * verses and same-chapter ranges survive; cross-chapter ranges and verses
 * outside the printed canon do not.
 */
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import {
  OPENBIBLE_BOOKS,
  normaliseOpenBibleRow,
  normaliseOpenBibleText,
  parseOpenBibleLine,
  strengthFromVotes,
} from '@/scripts/import-openbible-crossrefs'
import { BIBLE_BOOKS } from '@/lib/constants/books'
import { canonicalBookKey } from '@/lib/bible/verse-text'
import { expectedVerseCount } from '@/lib/bible/chapter-verse-counts'
import { OPENBIBLE_CROSS_REFERENCE_SOURCE } from '@/lib/data/cross-reference-sources'

describe('vote -> strength mapping', () => {
  it('treats zero and negative votes as a declined link', () => {
    expect(strengthFromVotes(0)).toBeNull()
    expect(strengthFromVotes(-1)).toBeNull()
    expect(strengthFromVotes(-86)).toBeNull()
    expect(strengthFromVotes(Number.NaN)).toBeNull()
  })

  it('applies the documented thresholds exactly', () => {
    expect(strengthFromVotes(1)).toBe('weak')
    expect(strengthFromVotes(4)).toBe('weak')
    expect(strengthFromVotes(5)).toBe('moderate')
    expect(strengthFromVotes(49)).toBe('moderate')
    expect(strengthFromVotes(50)).toBe('strong')
    expect(strengthFromVotes(1320)).toBe('strong')
  })
})

describe('book abbreviations', () => {
  it('maps every archive abbreviation to one printed book name', () => {
    const names = Object.values(OPENBIBLE_BOOKS)
    expect(names).toHaveLength(66)
    expect(new Set(names).size).toBe(66)
    expect(new Set(names)).toEqual(new Set(BIBLE_BOOKS.map((book) => book.name)))
  })

  it('every mapped name resolves to a chapter table', () => {
    for (const name of Object.values(OPENBIBLE_BOOKS)) {
      expect(expectedVerseCount(canonicalBookKey(name), 1)).not.toBeNull()
    }
  })
})

describe('reference normalisation', () => {
  it('writes a single verse in the app convention', () => {
    const result = normaliseOpenBibleRow({ from: 'Gen.1.1', to: 'John.1.1', votes: 346 })
    expect(result).toEqual({
      ok: true,
      row: {
        source_reference: 'Genesis 1:1',
        target_reference: 'John 1:1',
        connection_type: 'thematic',
        strength: 'strong',
        votes: 346,
      },
    })
  })

  it('keeps a same-chapter range as a range', () => {
    const result = normaliseOpenBibleRow({
      from: 'Rom.8.28',
      to: 'Rom.8.35-Rom.8.39',
      votes: 227,
    })
    expect(result.ok && result.row.target_reference).toBe('Romans 8:35-39')
  })

  it('drops a cross-chapter range instead of inventing a verse list', () => {
    expect(normaliseOpenBibleRow({ from: 'Gen.11.32', to: 'Gen.11.32-Gen.12.1', votes: 5 })).toEqual({
      ok: false,
      reason: 'cross-chapter',
    })
  })

  it('drops a cross-book range', () => {
    expect(normaliseOpenBibleRow({ from: 'Gen.1.1', to: 'Gen.50.26-Exod.1.1', votes: 5 })).toEqual({
      ok: false,
      reason: 'cross-chapter',
    })
  })

  it('rejects a target verse the chapter does not print', () => {
    expect(normaliseOpenBibleRow({ from: 'John.1.1', to: 'John.1.99', votes: 10 })).toEqual({
      ok: false,
      reason: 'target',
    })
  })

  it('rejects a source verse the chapter does not print', () => {
    expect(normaliseOpenBibleRow({ from: 'John.1.99', to: 'Gen.1.1', votes: 10 })).toEqual({
      ok: false,
      reason: 'source',
    })
  })

  it('rejects a declined link before parsing it', () => {
    expect(normaliseOpenBibleRow({ from: 'Gen.1.1', to: 'Nah.2.10', votes: -27 })).toEqual({
      ok: false,
      reason: 'votes',
    })
  })
})

describe('whole-archive normalisation', () => {
  const archive = [
    'From Verse\tTo Verse\tVotes\t#www.openbible.info CC-BY 2026-11-23',
    'Gen.1.1\tJohn.1.1\t346',
    'Gen.1.1\tRom.1.19-Rom.1.20\t3',
    'Gen.1.1\tExod.31.18\t-42',
    'Gen.11.32\tGen.11.32-Gen.12.1\t5',
    'Gen.1.1\tJohn.1.99\t5',
    'John.3.16\tRom.5.8\t346',
    // A duplicate constrained key: the higher vote must win.
    'John.3.16\tRom.5.8\t1',
  ].join('\n')

  it('counts each drop class and keeps the higher vote on a duplicate key', () => {
    const { rows, stats } = normaliseOpenBibleText(archive)
    expect(stats.raw).toBe(7)
    expect(stats.droppedVotes).toBe(1)
    expect(stats.droppedTarget).toBe(1)
    expect(stats.droppedCrossChapter).toBe(1)
    expect(stats.collapsed).toBe(1)
    expect(stats.kept).toBe(3)

    const duplicate = rows.find((row) => row.target_reference === 'Romans 5:8')
    expect(duplicate?.votes).toBe(346)
    expect(duplicate?.strength).toBe('strong')
  })

  it('never emits the same constrained key twice', () => {
    const { rows } = normaliseOpenBibleText(archive)
    const keys = rows.map((row) => `${row.source_reference}|${row.target_reference}|${row.connection_type}`)
    expect(new Set(keys).size).toBe(keys.length)
  })

  it('parses the archive columns and rejects a short line', () => {
    expect(parseOpenBibleLine('Gen.1.1\tJohn.1.1\t346')).toEqual({
      from: 'Gen.1.1',
      to: 'John.1.1',
      votes: 346,
    })
    expect(parseOpenBibleLine('Gen.1.1\tJohn.1.1')).toBeNull()
  })
})

describe('licence attribution', () => {
  it('names the licence, the source and the required attribution', () => {
    expect(OPENBIBLE_CROSS_REFERENCE_SOURCE.licence).toBe('CC BY 4.0')
    expect(OPENBIBLE_CROSS_REFERENCE_SOURCE.sourceUrl).toContain('openbible.info')
    expect(OPENBIBLE_CROSS_REFERENCE_SOURCE.attribution).toContain('OpenBible.info')
    expect(OPENBIBLE_CROSS_REFERENCE_SOURCE.attribution).toContain('CC BY 4.0')
  })

  it('is rendered on the credits surface', () => {
    const page = readFileSync(new URL('../../app/credits/page.tsx', import.meta.url), 'utf8')
    expect(page).toContain('OPENBIBLE_CROSS_REFERENCE_SOURCE')
    expect(page).toContain('Cross-references')
  })
})
