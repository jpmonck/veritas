/**
 * The event index: a reader's name for a theological event the corpus does not
 * print.
 *
 * The 2026-12-07 defect: `What does the Bible say about the crucifixion?`
 * planned `["crucifixion"]`, and the noun is in none of the stored AIV rows
 * (`crucifixion` 0, `transfiguration` 0, `nativity` 0), so the packet returned
 * no passage — and then printed the false, model-addressed AIV note. These
 * tests pin the four things the fix depends on, without a network:
 *
 * - the noun is matched as the event's name, and the verb (`crucified`) is not;
 * - an event wins only when every selected term is the name itself or language
 *   about reading a passage, so a second subject keeps the lexical packet;
 * - the range is read through the chapter read and served whole, and a range
 *   the corpus cannot print whole yields no passage rather than a gap; and
 * - a question with no reference never claims the AIV text is unavailable.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest'

const state = vi.hoisted(() => ({
  verses: [] as Array<{ reference: string; translation: string; metadata: Record<string, unknown> }>,
  editionVerses: {} as Record<string, { text: string; version?: string }>,
  getVerseCalls: [] as Array<{ reference: string; version: string }>,
  chapters: {} as Record<string, Array<{ verse: number; text: string }>>,
  getChapterCalls: [] as string[],
  lexiconRows: {} as Record<string, Array<Record<string, unknown>>>,
  chapterLexicon: null as null | {
    book: string
    chapter: number
    verses: Array<{
      verse: number
      language: 'greek' | 'hebrew' | 'aramaic'
      ordered: boolean
      textBase: null
      words: Array<Record<string, unknown>>
    }>
  },
}))

vi.mock('@supabase/supabase-js', () => ({
  createClient: () => ({
    from: (table: string) => {
      const terms: string[] = []
      const builder: Record<string, unknown> = {}
      const chain = () => builder
      for (const method of ['select', 'eq', 'like', 'or', 'in', 'order', 'is', 'not']) {
        builder[method] = chain
      }
      builder.ilike = (column: string, pattern: string) => {
        if (column === 'translation') terms.push(pattern.replace(/^%|%$/g, ''))
        return builder
      }
      builder.limit = () =>
        Promise.resolve({
          data:
            table === 'cached_translations'
              ? state.verses.filter((row) =>
                  terms.every((term) => row.translation.toLowerCase().includes(term.toLowerCase())),
                )
              : state.lexiconRows[table] ?? [],
          error: null,
        })
      builder.single = () => Promise.resolve({ data: null, error: null })
      builder.maybeSingle = () => Promise.resolve({ data: null, error: null })
      return builder
    },
    auth: { getUser: async () => ({ data: { user: null }, error: null }) },
  }),
}))

vi.mock('@/lib/services/bible-data-service', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/services/bible-data-service')>()
  return {
    ...actual,
    BibleDataService: class {
      getVerse = async (reference: string, version: string = 'ESV') => {
        state.getVerseCalls.push({ reference, version })
        const found = state.editionVerses[`${version}|${reference}`]
        return found
          ? { reference, text: found.text, version: found.version ?? version }
          : null
      }
      getVerses = async (references: string[], version: string = 'ESV') =>
        Promise.all(references.map((reference) => this.getVerse(reference, version)))
      getChapter = async (reference: string) => {
        state.getChapterCalls.push(reference)
        return state.chapters[reference] ?? null
      }
      getChapterRead = async (reference: string) => {
        const verses = await this.getChapter(reference)
        return verses && verses.length > 0 ? { verses, missing: [], duplicates: [] } : null
      }
      getOriginalLanguageData = async () => []
    },
  }
})

vi.mock('@/lib/services/chapter-lexicon', () => ({
  getChapterLexicon: async () => state.chapterLexicon,
}))

import {
  EVENT_ENTRIES,
  eventReference,
  matchEventEntry,
} from '@/lib/services/event-index'
import { buildStudyPacket } from '@/lib/services/study-context'

const VERSE = (reference: string, translation: string) => ({
  reference,
  translation,
  metadata: {},
})

function chapter(book: string, number: number, last: number): Array<{ verse: number; text: string }> {
  return Array.from({ length: last }, (_, index) => {
    const verse = index + 1
    return { verse, text: `Verse ${verse} of ${book} ${number} is printed here.` }
  })
}

beforeEach(() => {
  state.editionVerses = {}
  state.getVerseCalls = []
  state.getChapterCalls = []
  state.chapterLexicon = null
  state.lexiconRows = {}
  // `resurrection` prints in the corpus and is an outside subject; the
  // crucifixion question must keep the lexical packet when it is named.
  state.verses = [
    VERSE(
      '1 Corinthians 15:4',
      'But Christ has indeed been raised from the dead, the firstfruits of those who have fallen asleep, the resurrection of the dead.',
    ),
    VERSE(
      'Luke 24:7',
      'that the Son of Man must be delivered into the hands of sinful men and be crucified and on the third day rise.',
    ),
  ]
  state.chapters = {
    'Luke 23': chapter('Luke', 23, 56),
    'Matthew 17': chapter('Matthew', 17, 27),
    'Luke 2': chapter('Luke', 2, 52),
  }
  // The evidence each entry's verification script checks.
  state.chapters['Luke 23'][32] = { verse: 33, text: 'there they crucified him' }
  state.chapters['Matthew 17'][1] = { verse: 2, text: 'He was transfigured before them' }
  state.chapters['Luke 2'][6] = { verse: 7, text: 'she gave birth to her firstborn son' }
})

describe('the event map is a whole-name match', () => {
  it('matches the reader name and refuses the verb', () => {
    expect(matchEventEntry('What does the Bible say about the crucifixion?')?.entry.id).toBe(
      'crucifixion',
    )
    expect(matchEventEntry('the transfiguration')?.entry.id).toBe('transfiguration')
    expect(matchEventEntry('Tell me about the nativity.')?.entry.id).toBe('nativity')
    // The text narrates the event with the verb; the verb is not a name for it.
    expect(matchEventEntry('Why was Jesus crucified?')).toBeNull()
  })

  it('keeps every range inside one chapter and unique', () => {
    const references = new Set<string>()
    for (const entry of EVENT_ENTRIES) {
      expect(entry.from).toBeGreaterThanOrEqual(1)
      expect(entry.from).toBeLessThanOrEqual(entry.to)
      expect(references.has(eventReference(entry))).toBe(false)
      references.add(eventReference(entry))
    }
  })
})

describe('an event question reads the event range', () => {
  it('answers the three reported questions with their chosen telling', async () => {
    const crucifixion = await buildStudyPacket(
      'What does the Bible say about the crucifixion?',
      'AIV',
      '',
      { mode: 'study' },
    )
    expect(crucifixion.passage?.reference).toBe('Luke 23:33-49')
    expect(crucifixion.passage?.version).toBe('AIV')
    expect(crucifixion.passage?.text).toContain('Luke 23:33 there they crucified him')
    expect(crucifixion.passage?.text).toContain('Luke 23:49')
    expect(crucifixion.note).toBe(
      "The passage is Luke's account of the crucifixion in Luke 23:33-49.",
    )

    const transfiguration = await buildStudyPacket('the transfiguration', 'AIV')
    expect(transfiguration.passage?.reference).toBe('Matthew 17:1-9')
    expect(transfiguration.note).toBe(
      "The passage is Matthew's account of the transfiguration in Matthew 17:1-9.",
    )

    const nativity = await buildStudyPacket('the nativity', 'AIV')
    expect(nativity.passage?.reference).toBe('Luke 2:1-20')
    expect(nativity.note).toBe("The passage is Luke's account of the nativity in Luke 2:1-20.")
  })

  it('re-reads the range in the reader edition and names the AIV fallback', async () => {
    for (let verse = 33; verse <= 49; verse += 1) {
      if (verse === 49) continue
      state.editionVerses[`ESV|Luke 23:${verse}`] = {
        text: `ESV text of Luke 23:${verse}.`,
        version: 'ESV',
      }
    }
    const packet = await buildStudyPacket(
      'What does the Bible say about the crucifixion?',
      'ESV',
    )
    expect(packet.passage?.version).toBe('ESV')
    expect(packet.passage?.aivFallbackVerses).toEqual(['Luke 23:49'])
    expect(packet.passage?.mixedVersion).toBe(true)
    expect(packet.passage?.text).toContain('Luke 23:33 ESV text of Luke 23:33.')
  })
})

describe('the gate leaves a second subject, a lookup and language mode alone', () => {
  it('keeps the lexical packet when the question names another subject', async () => {
    const packet = await buildStudyPacket(
      'Tell me about the crucifixion and the resurrection.',
      'AIV',
    )
    expect(packet.passage?.reference).not.toBe('Luke 23:33-49')
    expect(packet.passage?.reference).toBe('1 Corinthians 15:4')
    expect(packet.note?.startsWith('These are the verses in Scripture that match for')).toBe(true)
  })

  it('leaves a word lookup to the lexicon', async () => {
    const packet = await buildStudyPacket('What does the word crucifixion mean?', 'AIV')
    expect(packet.passage).toBeNull()
  })

  it('gives language mode no event passage', async () => {
    const packet = await buildStudyPacket('Tell me about the crucifixion.', 'AIV', '', {
      mode: 'language',
    })
    expect(packet.passage).toBeNull()
  })

  it('refuses a range the chapter read cannot print whole, and does not claim a text is missing', async () => {
    // Matthew 17 without verse 9: the range is refused rather than shortened.
    state.chapters['Matthew 17'] = chapter('Matthew', 17, 8)
    const packet = await buildStudyPacket('the transfiguration', 'AIV')
    expect(packet.passage).toBeNull()
    expect(packet.note).toBe('No passage text or word entry is available for this question.')
    expect(packet.note).not.toContain('AIV text is not available')
  })
})

describe('the note never claims a reference the question did not name', () => {
  it('says what happened when a word match fails without a reference', async () => {
    const packet = await buildStudyPacket(
      'What does the Bible say about the transmogrification?',
      'AIV',
    )
    expect(packet.passage).toBeNull()
    expect(packet.note).toBe('No passage text or word entry is available for this question.')
    expect(packet.note).not.toContain('for this reference')
    expect(packet.note).not.toContain('say the AIV text')
  })

  it('keeps the AIV sentence for a named reference the edition cannot serve', async () => {
    // A reference the canon does not hold: the verse parser reads it, no book
    // in `mentionedBooks` resolves it, and the stored corpus has no text. This
    // is the case the sentence was written for, and it stays.
    const packet = await buildStudyPacket('What does Bel and the Dragon 1:1 say?', 'AIV')
    expect(packet.passage).toBeNull()
    expect(packet.note).toBe(
      'The AIV text is not available for this reference. The word entries are still available; say the AIV text is unavailable.',
    )
  })

  it('says no passage when the vocabulary answered instead', async () => {
    // A lexical question has a word entry but no passage; the note must not
    // say the word entry is missing too. This is the ranking guard `What does
    // dianoia mean?`'s note: the old sentence claimed the AIV text was
    // unavailable for a reference it never named.
    state.lexiconRows = {
      greek_words: [
        {
          strongs_number: 'G1271',
          lemma: 'διάνοια',
          transliteration: 'dianoia',
          definition: 'mind, understanding, disposition',
          frequency: 12,
        },
      ],
    }
    const packet = await buildStudyPacket('What does dianoia mean?', 'AIV')
    expect(packet.passage).toBeNull()
    expect(packet.lexicon.length).toBeGreaterThan(0)
    expect(packet.note).toBe('No passage text is available for this question.')
    expect(packet.note).not.toContain('for this reference')
  })
})
