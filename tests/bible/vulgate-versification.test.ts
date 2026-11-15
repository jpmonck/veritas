/**
 * The Vulgate Psalter's numbering, as measured from `eng_dra` and `lat_clv`.
 *
 * The invariant that matters is stated once, structurally: for all 150 psalms
 * in both editions, every English verse maps to at least one source verse, and
 * every source verse in the measured range is either a title or part of an
 * English verse. A table that satisfies that cannot silently serve Psalm 24's
 * text under Psalm 23.
 */
import { describe, expect, it } from 'vitest'
import {
  assembleVulgatePsalmChapter,
  vulgatePsalmChapterNumbers,
  vulgatePsalmIsRenumbered,
  vulgatePsalmPlan,
  vulgatePsalmSourceLabel,
  vulgatePsalmSourceParts,
  vulgatePsalmVerseSources,
  type VulgatePsalmPlan,
  type VulgatePsalterEdition,
} from '@/lib/bible/vulgate-versification'

const EDITIONS: VulgatePsalterEdition[] = ['DRA', 'VUL']

function plan(psalm: number, edition: VulgatePsalterEdition): VulgatePsalmPlan {
  const value = vulgatePsalmPlan(psalm, edition)
  if (!value) throw new Error(`no plan for ${edition} ${psalm}`)
  return value
}

function verses(chapter: number, from: number, to: number, label: string) {
  return Array.from({ length: to - from + 1 }, (_, index) => ({
    verse: from + index,
    text: `${label} ${chapter}:${from + index}`,
  }))
}

describe('measured Vulgate psalm table', () => {
  it('maps every English verse and consumes every source verse, in both editions', () => {
    for (let psalm = 1; psalm <= 150; psalm++) {
      for (const edition of EDITIONS) {
        const measured = plan(psalm, edition)
        expect(measured.verseCount).toBeGreaterThan(0)

        const used = new Set<string>()
        for (const title of measured.titles) used.add(`${title.chapter}:${title.verse}`)

        for (let verse = 1; verse <= measured.verseCount; verse++) {
          const sources = vulgatePsalmVerseSources(measured, verse)
          expect(sources, `${edition} ${psalm}:${verse} has no source`).not.toBeNull()
          for (const source of sources!) {
            expect(
              measured.sources.some((range) => range.chapter === source.chapter),
              `${edition} ${psalm}:${verse} points outside its chapter range`,
            ).toBe(true)
            used.add(`${source.chapter}:${source.verse}`)
          }
        }

        for (const range of measured.sources) {
          for (let verse = range.verseFrom; verse <= range.verseTo; verse++) {
            expect(
              used.has(`${range.chapter}:${verse}`),
              `${edition} ${psalm}: source ${range.chapter}:${verse} is neither a title nor an English verse`,
            ).toBe(true)
          }
        }
      }
    }
  })

  it('refuses a chapter outside the measured Psalter', () => {
    expect(vulgatePsalmPlan(0, 'DRA')).toBeNull()
    expect(vulgatePsalmPlan(151, 'DRA')).toBeNull()
  })

  it('refuses an English verse the table does not contain', () => {
    const psalm23 = plan(23, 'DRA')
    expect(vulgatePsalmVerseSources(psalm23, 7)).toBeNull()
    expect(vulgatePsalmVerseSources(psalm23, 0)).toBeNull()
  })

  it('keeps the chapter numbers a psalm actually needs', () => {
    expect(vulgatePsalmChapterNumbers(23)).toEqual([22])
    expect(vulgatePsalmChapterNumbers(9)).toEqual([9])
    expect(vulgatePsalmChapterNumbers(10)).toEqual([9])
    expect(vulgatePsalmChapterNumbers(114)).toEqual([113])
    expect(vulgatePsalmChapterNumbers(115)).toEqual([113])
    expect(vulgatePsalmChapterNumbers(116)).toEqual([114, 115])
    expect(vulgatePsalmChapterNumbers(147)).toEqual([146, 147])
    expect(vulgatePsalmChapterNumbers(148)).toEqual([148])
  })

  it('marks only the psalms whose Vulgate chapter number differs', () => {
    expect(vulgatePsalmIsRenumbered(23)).toBe(true)
    expect(vulgatePsalmIsRenumbered(9)).toBe(false)
    expect(vulgatePsalmIsRenumbered(10)).toBe(true)
    expect(vulgatePsalmIsRenumbered(114)).toBe(true)
    expect(vulgatePsalmIsRenumbered(148)).toBe(false)
  })

  it('labels the source ranges with their verse split', () => {
    expect(vulgatePsalmSourceLabel(plan(23, 'DRA'))).toBe('22')
    expect(vulgatePsalmSourceLabel(plan(9, 'DRA'))).toBe('9:1–21')
    expect(vulgatePsalmSourceLabel(plan(10, 'DRA'))).toBe('9:22–39')
    expect(vulgatePsalmSourceLabel(plan(114, 'DRA'))).toBe('113:1–8')
    expect(vulgatePsalmSourceLabel(plan(115, 'DRA'))).toBe('113:9–26')
    expect(vulgatePsalmSourceLabel(plan(116, 'DRA'))).toBe('114 & 115')
    expect(vulgatePsalmSourceLabel(plan(147, 'DRA'))).toBe('146 & 147')
  })

  it('marks whole chapters, and the split halves, correctly', () => {
    const psalm23 = vulgatePsalmSourceParts(plan(23, 'DRA'))
    expect(psalm23).toEqual([{ chapter: 22, verseFrom: 1, verseTo: 6, wholeChapter: true }])

    const psalm114 = vulgatePsalmSourceParts(plan(114, 'DRA'))
    expect(psalm114).toEqual([{ chapter: 113, verseFrom: 1, verseTo: 8, wholeChapter: false }])

    const psalm116 = vulgatePsalmSourceParts(plan(116, 'DRA'))
    expect(psalm116.every((part) => part.wholeChapter)).toBe(true)
  })
})

describe('the measured coordinates', () => {
  it('puts the Good Shepherd psalm at Vulgate 22, not 23', () => {
    const psalm23 = plan(23, 'DRA')
    expect(vulgatePsalmVerseSources(psalm23, 1)).toEqual([{ chapter: 22, verse: 1 }])
    expect(vulgatePsalmVerseSources(psalm23, 6)).toEqual([{ chapter: 22, verse: 6 }])
  })

  it('puts the earth-is-the-Lord psalm at Vulgate 23', () => {
    const psalm24 = plan(24, 'DRA')
    expect(vulgatePsalmVerseSources(psalm24, 1)).toEqual([{ chapter: 23, verse: 1 }])
  })

  it('splits English 9 and 10 across Vulgate 9', () => {
    const psalm9 = plan(9, 'DRA')
    // The Vulgate prints the superscription as verse 1.
    expect(vulgatePsalmVerseSources(psalm9, 1)).toEqual([{ chapter: 9, verse: 2 }])
    expect(vulgatePsalmVerseSources(psalm9, 20)).toEqual([{ chapter: 9, verse: 21 }])

    const psalm10 = plan(10, 'DRA')
    expect(vulgatePsalmVerseSources(psalm10, 1)).toEqual([{ chapter: 9, verse: 22 }])
    expect(vulgatePsalmVerseSources(psalm10, 18)).toEqual([{ chapter: 9, verse: 39 }])
  })

  it('splits English 114 and 115 out of Vulgate 113', () => {
    expect(vulgatePsalmVerseSources(plan(114, 'DRA'), 1)).toEqual([{ chapter: 113, verse: 1 }])
    expect(vulgatePsalmVerseSources(plan(114, 'DRA'), 8)).toEqual([{ chapter: 113, verse: 8 }])
    expect(vulgatePsalmVerseSources(plan(115, 'DRA'), 1)).toEqual([{ chapter: 113, verse: 9 }])
    expect(vulgatePsalmVerseSources(plan(115, 'DRA'), 18)).toEqual([{ chapter: 113, verse: 26 }])
  })

  it('joins English 116 out of Vulgate 114 and 115', () => {
    expect(vulgatePsalmVerseSources(plan(116, 'DRA'), 1)).toEqual([{ chapter: 114, verse: 1 }])
    expect(vulgatePsalmVerseSources(plan(116, 'DRA'), 9)).toEqual([{ chapter: 114, verse: 9 }])
    expect(vulgatePsalmVerseSources(plan(116, 'DRA'), 10)).toEqual([{ chapter: 115, verse: 1 }])
    expect(vulgatePsalmVerseSources(plan(116, 'DRA'), 19)).toEqual([{ chapter: 115, verse: 10 }])
  })

  it('joins English 147 out of Vulgate 146 and 147', () => {
    expect(vulgatePsalmVerseSources(plan(147, 'DRA'), 1)).toEqual([{ chapter: 146, verse: 1 }])
    expect(vulgatePsalmVerseSources(plan(147, 'DRA'), 11)).toEqual([{ chapter: 146, verse: 11 }])
    expect(vulgatePsalmVerseSources(plan(147, 'DRA'), 12)).toEqual([{ chapter: 147, verse: 1 }])
    expect(vulgatePsalmVerseSources(plan(147, 'DRA'), 20)).toEqual([{ chapter: 147, verse: 9 }])
  })

  it('leaves English 148-150 unshifted', () => {
    for (const psalm of [148, 149, 150]) {
      expect(vulgatePsalmVerseSources(plan(psalm, 'DRA'), 1)).toEqual([
        { chapter: psalm, verse: 1 },
      ])
    }
  })

  it('accounts for a single title verse', () => {
    const psalm3 = plan(3, 'DRA')
    expect(psalm3.titles).toEqual([{ chapter: 3, verse: 1 }])
    expect(vulgatePsalmVerseSources(psalm3, 1)).toEqual([{ chapter: 3, verse: 2 }])
  })

  it('accounts for two title verses', () => {
    const psalm51 = plan(51, 'DRA')
    expect(psalm51.titles).toEqual([
      { chapter: 50, verse: 1 },
      { chapter: 50, verse: 2 },
    ])
    expect(vulgatePsalmVerseSources(psalm51, 1)).toEqual([{ chapter: 50, verse: 3 }])
  })

  it('keeps the Psalm 11 title offset that the Hebrew numbering does not have', () => {
    const psalm11 = plan(11, 'DRA')
    expect(psalm11.titles).toEqual([{ chapter: 10, verse: 1 }])
    expect(vulgatePsalmVerseSources(psalm11, 1)).toEqual([{ chapter: 10, verse: 2 }])
  })

  it('carries every measured merge and split', () => {
    expect(vulgatePsalmVerseSources(plan(2, 'DRA'), 12)).toEqual([
      { chapter: 2, verse: 12 },
      { chapter: 2, verse: 13 },
    ])
    expect(vulgatePsalmVerseSources(plan(13, 'DRA'), 2)).toEqual([
      { chapter: 12, verse: 2 },
      { chapter: 12, verse: 3 },
    ])
    expect(vulgatePsalmVerseSources(plan(20, 'DRA'), 8)).toEqual([{ chapter: 19, verse: 9 }])
    expect(vulgatePsalmVerseSources(plan(20, 'DRA'), 9)).toEqual([{ chapter: 19, verse: 9 }])
    expect(vulgatePsalmVerseSources(plan(43, 'DRA'), 5)).toEqual([
      { chapter: 42, verse: 5 },
      { chapter: 42, verse: 6 },
    ])
    expect(vulgatePsalmVerseSources(plan(44, 'DRA'), 21)).toEqual([{ chapter: 43, verse: 22 }])
    expect(vulgatePsalmVerseSources(plan(53, 'DRA'), 1)).toEqual([
      { chapter: 52, verse: 1 },
      { chapter: 52, verse: 2 },
    ])
    expect(vulgatePsalmVerseSources(plan(56, 'DRA'), 10)).toEqual([{ chapter: 55, verse: 11 }])
    expect(vulgatePsalmVerseSources(plan(73, 'DRA'), 22)).toEqual([
      { chapter: 72, verse: 22 },
      { chapter: 72, verse: 23 },
    ])
    expect(vulgatePsalmVerseSources(plan(126, 'DRA'), 6)).toEqual([
      { chapter: 125, verse: 6 },
      { chapter: 125, verse: 7 },
    ])
    expect(vulgatePsalmVerseSources(plan(136, 'DRA'), 26)).toEqual([
      { chapter: 135, verse: 26 },
      { chapter: 135, verse: 27 },
    ])
  })

  it('keeps the five Latin/DRA boundary differences separate', () => {
    // Latin 15:10 holds DRA 15:10-11; Latin 19:9-10 is DRA 19:9.
    expect(vulgatePsalmVerseSources(plan(16, 'DRA'), 11)).toEqual([{ chapter: 15, verse: 11 }])
    expect(vulgatePsalmVerseSources(plan(16, 'VUL'), 10)).toEqual([{ chapter: 15, verse: 10 }])
    expect(vulgatePsalmVerseSources(plan(16, 'VUL'), 11)).toEqual([{ chapter: 15, verse: 10 }])

    expect(vulgatePsalmVerseSources(plan(20, 'DRA'), 9)).toEqual([{ chapter: 19, verse: 9 }])
    expect(vulgatePsalmVerseSources(plan(20, 'VUL'), 9)).toEqual([{ chapter: 19, verse: 10 }])

    expect(vulgatePsalmVerseSources(plan(43, 'DRA'), 5)).toEqual([
      { chapter: 42, verse: 5 },
      { chapter: 42, verse: 6 },
    ])
    expect(vulgatePsalmVerseSources(plan(43, 'VUL'), 5)).toEqual([{ chapter: 42, verse: 5 }])
  })
})

describe('assembling an English-numbered chapter', () => {
  it('assembles Psalm 23 from Vulgate 22 and does not invent the title', async () => {
    const psalm23 = plan(23, 'DRA')
    const assembled = await assembleVulgatePsalmChapter(psalm23, (chapter) =>
      chapter === 22 ? verses(22, 1, 6, 'shepherd') : null,
    )

    expect(assembled).not.toBeNull()
    expect(assembled!.titles).toEqual([])
    expect(assembled!.missing).toEqual([])
    expect(assembled!.complete).toBe(true)
    expect(assembled!.verses.map((entry) => entry.verse)).toEqual([1, 2, 3, 4, 5, 6])
    expect(assembled!.verses[0].text).toBe('shepherd 22:1')
  })

  it('excludes a title verse from the verse flow', async () => {
    const psalm3 = plan(3, 'DRA')
    const assembled = await assembleVulgatePsalmChapter(psalm3, () => verses(3, 1, 9, 'text'))
    expect(assembled!.titles).toEqual([{ chapter: 3, verse: 1, text: 'text 3:1' }])
    expect(assembled!.verses[0]).toEqual({
      verse: 1,
      text: 'text 3:2',
      sources: [{ chapter: 3, verse: 2 }],
    })
  })

  it('does not repeat Psalm 53 title text that is already inside verse 1', async () => {
    const psalm53 = plan(53, 'DRA')
    const assembled = await assembleVulgatePsalmChapter(psalm53, () => verses(52, 1, 7, 'text'))
    expect(assembled!.titles).toEqual([])
    expect(assembled!.verses[0].text).toBe('text 52:1 text 52:2')
  })

  it('crosses the chapter boundary in Psalm 116', async () => {
    const psalm116 = plan(116, 'DRA')
    const assembled = await assembleVulgatePsalmChapter(psalm116, (chapter) =>
      chapter === 114 ? verses(114, 1, 9, 'a') : verses(115, 1, 10, 'b'),
    )
    expect(assembled!.verses[8].text).toBe('a 114:9')
    expect(assembled!.verses[9].text).toBe('b 115:1')
    expect(assembled!.verses[18].text).toBe('b 115:10')
  })

  it('reports a missing source verse instead of shifting a neighbour into its place', async () => {
    const psalm23 = plan(23, 'DRA')
    const assembled = await assembleVulgatePsalmChapter(psalm23, () =>
      verses(22, 1, 6, 'shepherd').filter((entry) => entry.verse !== 2),
    )
    expect(assembled!.missing).toEqual([2])
    expect(assembled!.complete).toBe(false)
    expect(assembled!.verses.map((entry) => entry.verse)).toEqual([1, 3, 4, 5, 6])
  })

  it('returns null when the source chapter cannot be read at all', async () => {
    const psalm23 = plan(23, 'DRA')
    expect(await assembleVulgatePsalmChapter(psalm23, () => null)).toBeNull()
  })
})
