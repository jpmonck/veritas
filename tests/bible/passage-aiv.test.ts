import { describe, expect, it } from 'vitest'

import { sharedVerseAivDuplicates } from '@/lib/bible/passage-aiv'
import type { PassageVerse } from '@/lib/bible/passage-verses'

/** Only `unit.stored` is read by the rule; the rest of the unit is not built. */
function verse(verseNumber: number, stored: Array<[number, number]>): PassageVerse {
  return {
    verse: verseNumber,
    unit: { stored: stored.map(([chapter, value]) => ({ chapter, verse: value })) },
  } as unknown as PassageVerse
}

const aiv = (verseNumber: number, text: string) => ({ verse: verseNumber, text })

describe('sharedVerseAivDuplicates', () => {
  it('names the later verse when two display verses share one stored verse and text', () => {
    // 2 Corinthians 13:12 and 13:13 both read stored Greek 13:12.
    const verses = [verse(12, [[13, 12]]), verse(13, [[13, 12]])]
    const rows = [aiv(12, 'Greet one another. All the saints greet you.'), aiv(13, 'Greet one another. All the saints greet you.')]
    expect(sharedVerseAivDuplicates(verses, rows)).toEqual([{ verse: 13, sameAs: 12 }])
  })

  it('does not call equal text a duplicate when the stored verses differ', () => {
    const verses = [verse(1, [[1, 1]]), verse(2, [[1, 2]])]
    const rows = [aiv(1, 'Same words.'), aiv(2, 'Same words.')]
    expect(sharedVerseAivDuplicates(verses, rows)).toEqual([])
  })

  it('does not call shared stored verses a duplicate when the text differs', () => {
    const verses = [verse(12, [[13, 12]]), verse(13, [[13, 12]])]
    const rows = [aiv(12, 'Greet one another.'), aiv(13, 'All the saints greet you.')]
    expect(sharedVerseAivDuplicates(verses, rows)).toEqual([])
  })

  it('leaves ordinary adjacent verses alone', () => {
    const verses = [verse(1, [[1, 1]]), verse(2, [[1, 2]]), verse(3, [[1, 3]])]
    const rows = [aiv(1, 'One.'), aiv(2, 'Two.'), aiv(3, 'Three.')]
    expect(sharedVerseAivDuplicates(verses, rows)).toEqual([])
  })

  it('is empty when no cached row exists', () => {
    const verses = [verse(1, [[1, 1]]), verse(2, [[1, 1]])]
    expect(sharedVerseAivDuplicates(verses, [])).toEqual([])
  })
})
