/**
 * Regressions for the occurrence coverage gate.
 *
 * Each case is a shape that production actually held, or a way the gate could
 * be made to lie. The union cases pin the Aramaic contract; the count cases pin
 * the thing contiguity cannot see — a run that starts at 1, has no hole, and is
 * still missing the end of the verse.
 */
import { describe, expect, it } from 'vitest'

import { mergeOccurrenceRows } from '@/lib/bible/occurrence-coverage'
import {
  auditOccurrenceCounts,
  shapeOccurrenceRows,
  type AuditVerse,
  type SourceVerse,
} from '@/scripts/lib/occurrence-audit'
import { deriveWlcVerseRows, positionsToRows } from '@/scripts/lib/occurrence-derivation'
import { loadOrderedVerseWords } from '@/scripts/lib/wlc-word-forms'

function auditVerse(
  positions: ReadonlyArray<number | null>,
  source: SourceVerse | null,
  options: { book?: string; chapter?: number; verse?: number } = {},
): AuditVerse {
  return {
    book: options.book ?? 'Daniel',
    chapter: options.chapter ?? 2,
    verse: options.verse ?? 12,
    shape: shapeOccurrenceRows(positions.map((word_index) => ({ word_index }))),
    source,
  }
}

/** The union the reader serves, with the primary Aramaic rows winning. */
function unionVerse(
  aramaic: ReadonlyArray<number>,
  hebrew: ReadonlyArray<number>,
  source: SourceVerse,
): AuditVerse {
  const merged = mergeOccurrenceRows(positionsToRows(aramaic), positionsToRows(hebrew))
  const positions = merged.map((entry) => entry.position)
  const shape = shapeOccurrenceRows(positionsToRows(positions))
  return {
    book: 'Daniel',
    chapter: 2,
    verse: 12,
    shape: { ...shape, backfilled: merged.filter((entry) => entry.origin === 'backfill').length },
    source,
  }
}

function range(first: number, last: number): number[] {
  return Array.from({ length: last - first + 1 }, (_, index) => first + index)
}

describe('the count catches what contiguity cannot', () => {
  it('fails a contiguous 1..12 run for a 15-word verse (Daniel 2:12)', () => {
    const report = auditOccurrenceCounts([auditVerse(range(1, 12), { words: 15 })], {
      language: 'hebrew',
      scope: 'derived',
    })

    expect(report.findings).toHaveLength(1)
    expect(report.findings[0]).toMatchObject({
      kind: 'short',
      stored: 12,
      expected: 15,
      first: 1,
      last: 12,
    })
    // The run has no hole and starts at 1: only the source count rejects it.
    expect(report.findings[0].note).toContain('the tail is missing')
    expect(report.complete).toBe(0)
  })

  it('fails a 7-of-17 Aramaic verse even when the union is what is stored (Ezra 4:9)', () => {
    // Both tables truncated at 7 of 17: this is what production held, and the
    // union cannot repair a hole both sides share.
    const report = auditOccurrenceCounts(
      [unionVerse(range(1, 7), range(1, 7), { words: 17, startsAt: 1, aramaicPositions: range(1, 17) })],
      { language: 'aramaic', scope: 'derived' },
    )

    expect(report.findings).toHaveLength(1)
    expect(report.findings[0]).toMatchObject({ kind: 'short', stored: 7, expected: 17 })
    expect(report.backfilledRows).toBe(0)
  })

  it('fails rows beyond the source word count as long', () => {
    const report = auditOccurrenceCounts([auditVerse(range(1, 18), { words: 17 })], {
      language: 'hebrew',
      scope: 'derived',
    })

    expect(report.findings[0]).toMatchObject({ kind: 'long', stored: 18, expected: 17 })
  })
})

describe('the Aramaic union', () => {
  it('passes a complete verse whose Aramaic table has one hole, counting the backfill', () => {
    const report = auditOccurrenceCounts(
      [
        unionVerse(
          [1, 2, 3, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17],
          range(1, 17),
          { words: 17, startsAt: 1, aramaicPositions: range(1, 17) },
        ),
      ],
      { language: 'aramaic', scope: 'derived' },
    )

    expect(report.findings).toEqual([])
    expect(report.complete).toBe(1)
    expect(report.backfilledRows).toBe(1)
  })

  it('exempts Daniel 2:4, whose Aramaic run starts where the language switches', () => {
    const report = auditOccurrenceCounts(
      [auditVerse(range(5, 12), { words: 12, startsAt: 1, aramaicPositions: range(5, 12) })],
      { language: 'aramaic', scope: 'derived' },
    )

    expect(report.findings).toEqual([])
    expect(report.complete).toBe(1)
    expect(report.windows).toEqual([
      { book: 'Daniel', chapter: 2, verse: 12, first: 5, expected: 12, reason: 'language-switch' },
    ])
  })

  it('still fails a dropped Aramaic head: the switch is not an excuse for a hole', () => {
    // Word 5 is Aramaic, so a run that starts at 6 has lost an Aramaic word.
    const report = auditOccurrenceCounts(
      [auditVerse(range(6, 12), { words: 12, startsAt: 1, aramaicPositions: range(5, 12) })],
      { language: 'aramaic', scope: 'derived' },
    )

    expect(report.findings[0]).toMatchObject({ kind: 'not-first', stored: 7, expected: 12 })
    expect(report.windows).toEqual([])
  })
})

describe('structural failures', () => {
  it('fails a dropped first word', () => {
    const report = auditOccurrenceCounts([auditVerse(range(2, 17), { words: 17 })], {
      language: 'hebrew',
      scope: 'derived',
    })

    expect(report.findings[0]).toMatchObject({ kind: 'not-first', first: 2 })
  })

  it('fails an interior hole', () => {
    const report = auditOccurrenceCounts([auditVerse([1, 2, 4], { words: 4 })], {
      language: 'hebrew',
      scope: 'derived',
    })

    expect(report.findings[0]).toMatchObject({ kind: 'gap', stored: 3, distinct: 3 })
    expect(report.findings[0].note).toContain('1 are missing')
  })

  it('fails duplicate positions', () => {
    const report = auditOccurrenceCounts([auditVerse([1, 1, 2], { words: 3 })], {
      language: 'hebrew',
      scope: 'derived',
    })

    expect(report.findings[0]).toMatchObject({ kind: 'duplicate', stored: 3, distinct: 2 })
  })

  it('fails unpositioned legacy rows instead of inventing a position for them', () => {
    const report = auditOccurrenceCounts([auditVerse([1, 2, null], { words: 3 })], {
      language: 'hebrew',
      scope: 'database',
    })

    expect(report.findings[0]).toMatchObject({ kind: 'unpositioned', stored: 2, expected: 3 })
    expect(report.findings[0].note).toContain('1 of 3 rows have no usable word_index')
  })

  it('treats zero, negative and fractional indexes as unpositioned', () => {
    const shape = shapeOccurrenceRows([
      { word_index: 1 },
      { word_index: 0 },
      { word_index: -2 },
      { word_index: 2.5 },
    ])

    expect(shape).toMatchObject({ total: 4, positioned: 1, distinct: 1, first: 1, last: 1 })
  })

  it('fails a verse with no rows at all', () => {
    const report = auditOccurrenceCounts([auditVerse([], { words: 9 })], {
      language: 'greek',
      scope: 'derived',
    })

    expect(report.findings[0]).toMatchObject({ kind: 'empty', stored: 0, expected: 9 })
  })
})

describe('the source is a witness, not a guess', () => {
  it('warns instead of failing when the corpus cannot place the verse', () => {
    const report = auditOccurrenceCounts([auditVerse(range(1, 5), null)], {
      language: 'greek',
      scope: 'database',
    })

    expect(report.findings).toEqual([])
    expect(report.unjudged).toBe(1)
    expect(report.complete).toBe(0)
  })

  it('counts a verse with no source words as unjudged rather than empty', () => {
    const report = auditOccurrenceCounts([auditVerse([], { words: 0 })], {
      language: 'hebrew',
      scope: 'database',
    })

    expect(report.findings).toEqual([])
    expect(report.unjudged).toBe(1)
  })
})

describe('derivation mirrors the importers', () => {
  const xml = `<?xml version="1.0"?>
<osis>
  <osisText>
    <div type="book" osisID="Dan">
      <chapter osisID="Dan.2">
        <verse osisID="Dan.2.12">
          <w id="01x01" lemma="4406" morph="ANcmsd">מַלְכָּא</w>
          <w id="01x02" lemma="" morph="ATd">דִּי</w>
          <w id="01x03" lemma="8085" morph="HVqp3ms">שָׁמַ<seg type="x-large">ע</seg></w>
          <w id="01x04" lemma="l" morph="HR">לְ</w>
          <w id="01x05" lemma="4430" morph="ANcmsa">מֶלֶךְ</w>
        </verse>
      </chapter>
    </div>
  </osisText>
</osis>`

  it('writes one Hebrew row per written word, whatever the lemma and morphology', () => {
    const [verse] = loadOrderedVerseWords(xml)
    const derived = deriveWlcVerseRows(verse)

    expect(derived.words).toBe(5)
    expect(derived.hebrew).toEqual([1, 2, 3, 4, 5])
    // The letter nested in <seg> belongs to word 3; it does not create a token.
    expect(verse.words[2].form).toContain('ע')
  })

  it('takes only Aramaic-morph words with a lemma number for the Aramaic table', () => {
    const [verse] = loadOrderedVerseWords(xml)
    const derived = deriveWlcVerseRows(verse)

    // 1 and 5 are Aramaic with a Strong's number; 2 is Aramaic-morph but has no
    // number, so the importer's normalizeStrong() skips it; 3 and 4 are Hebrew.
    expect(derived.aramaic).toEqual([1, 5])
    expect(derived.aramaicPositions).toEqual([1, 2, 5])
  })

  it('catches the historical legacy skip that produced 7 of 17 words', () => {
    // A seventeen-word verse where ten words carry no Strong's link. The
    // current importer keeps every position; the legacy `--skip-unlinked` mode
    // dropped them and renumbered, which is exactly the contiguous 1..7 shape
    // that survived in Ezra 4:9.
    const words = Array.from({ length: 17 }, (_, index) => index + 1)
    const linked = new Set([1, 2, 3, 4, 5, 6, 7])
    const legacyRows = words.filter((position) => linked.has(position))

    const current = auditOccurrenceCounts([auditVerse(words, { words: 17 })], {
      language: 'hebrew',
      scope: 'derived',
    })
    const legacy = auditOccurrenceCounts([auditVerse(legacyRows, { words: 17 })], {
      language: 'hebrew',
      scope: 'derived',
    })

    expect(current.findings).toEqual([])
    expect(legacy.findings[0]).toMatchObject({ kind: 'short', stored: 7, expected: 17 })
  })
})
