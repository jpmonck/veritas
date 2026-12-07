/**
 * The bare book-name index: a book named without a chapter.
 *
 * The 2026-12-07 defect: `Tell me about Acts` planned `["acts"]`, and `acts` is
 * an ordinary English word the corpus prints 72 times, so the topic plan
 * answered with eight verses from other books and the reader never saw Acts.
 * These tests pin the four things the fix depends on, without a network:
 *
 * - the curated cohort is the unambiguous titles, never a person's name;
 * - the title is matched on the reader's own wording, so a bare `Song` is not
 *   the Song of Songs and a title inside another sentence is still found;
 * - a curated title with no chapter skips the lexical plan and reaches the
 *   chapter pointer for every chapter count; and
 * - a second subject, a word lookup, a named chapter or language mode keeps
 *   the packet it had before.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest'

const state = vi.hoisted(() => ({
  verses: [] as Array<{ reference: string; translation: string; metadata: Record<string, unknown> }>,
  editionVerses: {} as Record<string, { text: string; version?: string }>,
  getVerseCalls: [] as Array<{ reference: string; version: string }>,
  chapters: {} as Record<string, Array<{ verse: number; text: string }>>,
  getChapterCalls: [] as string[],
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
              : [],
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
  BARE_BOOK_ENTRIES,
  chapterPointerNote,
  matchBareBookEntry,
} from '@/lib/services/book-name-index'
import { BIBLE_BOOKS } from '@/lib/constants/books'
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
  // A verse that prints `acts` as an ordinary verb is the one the defect
  // retrieved; the fix must not show it for a bare book title.
  state.verses = [
    VERSE(
      'Numbers 15:30',
      'But the person who acts presumptuously, whether native or foreigner, blasphemes the LORD.',
    ),
    VERSE(
      'Ephesians 2:7',
      'so that in the coming ages he might show the immeasurable riches of his grace in kindness toward us in Christ Jesus.',
    ),
    VERSE('John 1:42', 'He brought him to Jesus. Jesus looked at him and said, "You are Simon the son of John."'),
    VERSE('Hebrews 4:16', 'Let us then with confidence draw near to the throne of grace.'),
  ]
  state.chapters = {
    'Acts 2': chapter('Acts', 2, 47),
  }
})

describe('the curated cohort', () => {
  it('names canonical books and states their real chapter count', () => {
    for (const entry of BARE_BOOK_ENTRIES) {
      const books = entry.books.map((name) => {
        const book = BIBLE_BOOKS.find((item) => item.name === name)
        expect(book, `${entry.id} names ${name}, which is not a book`).toBeTruthy()
        return book!
      })
      expect(entry.chapters).toBe(Math.max(...books.map((book) => book.chapters)))
      expect(entry.standalone).toBeGreaterThanOrEqual(0)
      expect(entry.cues.length).toBeGreaterThan(0)
      expect(entry.words.length).toBeGreaterThan(0)
      expect(entry.cues.some((cue) => cue.test(entry.book))).toBe(true)
    }
  })

  it('keeps every personal name out of the cohort', () => {
    // A reader who types `Tell me about John` means the man at least as often
    // as the Gospel; the lexical packet is a defensible reading, not a wrong
    // one, so the title is not curated.
    for (const person of [
      'John',
      'Mark',
      'Luke',
      'Matthew',
      'Peter',
      'James',
      'Timothy',
      'Titus',
      'Daniel',
      'Esther',
      'Ruth',
      'Jude',
    ]) {
      expect(matchBareBookEntry(`Tell me about ${person}.`)).toBeNull()
    }
  })

  it('keeps the people-group titles out of the cohort', () => {
    for (const group of ['Galatians', 'Ephesians', 'Philippians', 'Colossians', 'Corinthians']) {
      expect(matchBareBookEntry(`Tell me about the ${group}.`)).toBeNull()
    }
  })

  it('curates the unambiguous titles, including a title inside a sentence', () => {
    expect(matchBareBookEntry('Tell me about Acts.')?.entry.id).toBe('acts')
    expect(matchBareBookEntry('What does the Bible say about the book of Hebrews?')?.entry.id).toBe(
      'hebrews',
    )
    expect(matchBareBookEntry('Tell me about Numbers')?.entry.id).toBe('numbers')
    expect(matchBareBookEntry('Tell me about Kings')?.entry.id).toBe('kings')
    expect(matchBareBookEntry('Tell me about Genesis')?.entry.id).toBe('genesis')
    expect(matchBareBookEntry('Tell me about Job')?.entry.id).toBe('job')
    expect(matchBareBookEntry('Tell me about Song of Songs')?.entry.id).toBe('song-of-songs')
  })

  it('does not treat a bare `Song` or an unrelated `songs` as the book', () => {
    expect(matchBareBookEntry('Tell me about Song')).toBeNull()
    expect(matchBareBookEntry('What does the Bible say about the songs of Zion?')).toBeNull()
  })

  it('says the chapter pointer in the wide book, whole book and collection shapes', () => {
    const acts = BARE_BOOK_ENTRIES.find((entry) => entry.id === 'acts')!
    const romans = BARE_BOOK_ENTRIES.find((entry) => entry.id === 'romans')!
    const kings = BARE_BOOK_ENTRIES.find((entry) => entry.id === 'kings')!
    const job = BARE_BOOK_ENTRIES.find((entry) => entry.id === 'job')!
    expect(chapterPointerNote(acts)).toBe(
      'Acts is long; name a chapter and this question can be answered from that chapter.',
    )
    expect(chapterPointerNote(romans)).toBe(
      'Romans is a whole book; name a chapter and this question can be answered from that chapter.',
    )
    expect(chapterPointerNote(kings)).toBe(
      'Kings is two books; name a book and a chapter and this question can be answered from that chapter.',
    )
    // Byte-identical to the sentence the wide-book arm produced for `Job`
    // before the curated list existed.
    expect(chapterPointerNote(job)).toBe(
      'Job is long; name a chapter and this question can be answered from that chapter.',
    )
  })
})

describe('a bare book title reaches the chapter pointer', () => {
  it('answers the reported questions with no unrelated verses', async () => {
    const acts = await buildStudyPacket('Tell me about Acts', 'AIV', '', { mode: 'study' })
    expect(acts.passage).toBeNull()
    expect(acts.note).toBe(
      'Acts is long; name a chapter and this question can be answered from that chapter.',
    )

    const bible = await buildStudyPacket('What does the Bible say about Acts?', 'AIV')
    expect(bible.passage).toBeNull()
    expect(bible.note).toBe(
      'Acts is long; name a chapter and this question can be answered from that chapter.',
    )

    const romans = await buildStudyPacket('Tell me about Romans', 'AIV')
    expect(romans.passage).toBeNull()
    expect(romans.note).toBe(
      'Romans is a whole book; name a chapter and this question can be answered from that chapter.',
    )

    const kings = await buildStudyPacket('Tell me about Kings', 'AIV')
    expect(kings.passage).toBeNull()
    expect(kings.note).toBe(
      'Kings is two books; name a book and a chapter and this question can be answered from that chapter.',
    )
  })

  it('keeps the Job packet byte-identical to the accidental one', async () => {
    const packet = await buildStudyPacket('Tell me about Job', 'AIV')
    expect(packet.passage).toBeNull()
    expect(packet.note).toBe(
      'Job is long; name a chapter and this question can be answered from that chapter.',
    )
    expect(packet.crossReferences).toEqual([])
    expect(packet.lexicon).toEqual([])
  })
})

describe('the gate leaves a second subject, a lookup and a chapter alone', () => {
  it('keeps the kindness packet for `acts of kindness`', async () => {
    const packet = await buildStudyPacket('What does the Bible say about acts of kindness?', 'AIV')
    expect(packet.passage).not.toBeNull()
    expect(packet.note).toContain('kindness')
    expect(packet.note).not.toContain('Acts is long')
  })

  it('keeps the lexical packet when the book shares the question with a subject', async () => {
    const packet = await buildStudyPacket('Tell me about Acts and grace', 'AIV')
    expect(packet.passage).not.toBeNull()
    expect(packet.note?.startsWith('These are the verses in Scripture that match for')).toBe(true)
    expect(packet.note).not.toContain('Acts is long')
  })

  it('leaves a word lookup to the lexicon', async () => {
    const packet = await buildStudyPacket('What does the word Romans mean?', 'AIV')
    expect(packet.note ?? '').not.toContain('Romans is a whole book')
  })

  it('leaves a named chapter to the chapter read', async () => {
    const packet = await buildStudyPacket('Tell me about Acts 2', 'AIV')
    expect(packet.passage?.reference).toBe('Acts 2')
    expect(packet.note).not.toContain('Acts is long')
  })

  it('keeps a personal name on the lexical path', async () => {
    const packet = await buildStudyPacket('Tell me about John', 'AIV')
    expect(packet.passage?.reference).toBe('John 1:42')
    expect(packet.note).toBe('These are the verses in Scripture that match for john.')
  })

  it('says the same pointer in language mode, as the wide-book arm did', async () => {
    // Before the curated list, `Tell me about Acts` in language mode reached
    // the wide-book arm and said this sentence. Curation generalises that arm,
    // so it must not depend on the mode.
    const packet = await buildStudyPacket('Tell me about Acts', 'AIV', '', { mode: 'language' })
    expect(packet.passage).toBeNull()
    expect(packet.note).toBe(
      'Acts is long; name a chapter and this question can be answered from that chapter.',
    )
  })
})

describe('a concept question is not a bare book name', () => {
  // Measured on `6f83c37`: the selector drops the words that mark a concept
  // question (`mean` is a light word, `scripture`/`bible` are light words,
  // `sad` is under the length cut), so these three questions selected one term
  // and the gate saw a bare title. The pointer is a non-sequitur there: the
  // reader asked about a concept and used the book's word to name it.
  it('refuses the pointer for the reported concept questions', async () => {
    for (const question of [
      'psalms for when I am sad',
      'what numbers mean in Scripture',
      'why are there numbers in the Bible',
    ]) {
      const packet = await buildStudyPacket(question, 'AIV')
      expect(packet.note ?? '', question).not.toContain('name a chapter')
      expect(packet.note ?? '', question).not.toContain('is a whole book')
      expect(packet.note ?? '', question).not.toContain('text is not included in this reply')
    }
  })

  it('leaves the concept question on the lexical path when its word is printed', async () => {
    // The gate refuses the pointer; it must not also refuse the topic plan.
    // The mocked corpus prints `psalms` here, as the stored corpus does, so the
    // packet is the lexical one the pre-`20d64cf` tree produced.
    state.verses = [
      ...state.verses,
      VERSE('Psalms 95:2', 'Let us come before his presence with thanksgiving; let us shout for joy to him with psalms.'),
    ]
    const packet = await buildStudyPacket('psalms for when I am sad', 'AIV')
    expect(packet.passage?.reference).toBe('Psalms 95:2')
    expect(packet.note).toBe('These are the verses in Scripture that match for psalms.')
  })

  it('keeps the reported no-passage note when the plan has no candidate', async () => {
    // `mean` is a lexical cue, so this question has no topic plan at all. It
    // must not fall through to a book-scoped note: no reference and no read of
    // Numbers is what happened here, and the note says only that.
    const packet = await buildStudyPacket('what numbers mean in Scripture', 'AIV')
    expect(packet.passage).toBeNull()
    expect(packet.note).toBe('No passage text or word entry is available for this question.')
  })

  it('keeps `What does Romans mean?` on the pointer and the lookup on the entry', async () => {
    // The frame is the collection (`in Scripture`/`in the Bible`), not a bare
    // `mean`: `mean` alone is the book question, and the lexical object is the
    // lookup. Both keep the behaviour they had.
    const romans = await buildStudyPacket('What does Romans mean?', 'AIV')
    expect(romans.passage).toBeNull()
    expect(romans.note).toBe(
      'Romans is a whole book; name a chapter and this question can be answered from that chapter.',
    )
    const lookup = await buildStudyPacket('What does the word Romans mean?', 'AIV')
    expect(lookup.note ?? '').not.toContain('Romans is a whole book')
  })

  it('keeps the pointer for every title question without a concept frame', async () => {
    for (const [question, note] of [
      [
        'Tell me about Genesis',
        'Genesis is long; name a chapter and this question can be answered from that chapter.',
      ],
      [
        'Tell me about Hebrews',
        'Hebrews is a whole book; name a chapter and this question can be answered from that chapter.',
      ],
      [
        'Tell me about Job',
        'Job is long; name a chapter and this question can be answered from that chapter.',
      ],
    ] as const) {
      const packet = await buildStudyPacket(question, 'AIV')
      expect(packet.passage).toBeNull()
      expect(packet.note).toBe(note)
    }
  })
})
