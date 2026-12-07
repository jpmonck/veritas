/**
 * The story index: a reader's name for a story the corpus does not print.
 *
 * The 2026-12-07 defect: `Help me prepare a short sermon on the prodigal son.`
 * planned `["prodigal"]`, and `prodigal` is in none of the stored AIV rows, so
 * the packet returned no passage. These tests pin the four things the fix
 * depends on, without a network:
 *
 * - the name is matched as a whole phrase, so `son` and `samaritan` alone never
 *   reach a story;
 * - a story wins only when every selected term is the name itself or language
 *   about reading a story, so another subject keeps the lexical packet;
 * - the range is read through the chapter read and served whole, and a range
 *   the corpus cannot print whole yields no passage rather than a gap;
 * - the lexicon slice ranks against the question minus the name.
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
  STORY_ENTRIES,
  matchStoryEntry,
  storyReference,
} from '@/lib/services/story-index'
import { buildStudyPacket } from '@/lib/services/study-context'

const VERSE = (reference: string, translation: string) => ({
  reference,
  translation,
  metadata: {},
})

/** A whole chapter whose range carries the entry's evidence line. */
function chapter(
  book: string,
  number: number,
  last: number,
  evidenceAt: number,
  evidence: string,
): Array<{ verse: number; text: string }> {
  return Array.from({ length: last }, (_, index) => {
    const verse = index + 1
    return {
      verse,
      text:
        verse === evidenceAt
          ? evidence
          : `Verse ${verse} of the ${book} ${number} story is printed here.`,
    }
  })
}

beforeEach(() => {
  state.editionVerses = {}
  state.getVerseCalls = []
  state.getChapterCalls = []
  state.chapterLexicon = null
  // The lexical index, used only by the negative controls and by the test that
  // proves a story name beats a hit on one of its own words.
  state.verses = [
    VERSE(
      '1 Samuel 16:13',
      'Then Samuel took the horn of oil and anointed him in the midst of his brothers. And the Spirit of the LORD rushed upon David from that day forward.',
    ),
    VERSE(
      'John 10:11',
      'I am the good shepherd. The good shepherd lays down his life for the sheep.',
    ),
    VERSE('Psalms 119:176', 'I have gone astray like a lost sheep. Seek your servant.'),
    VERSE(
      'Luke 10:33',
      'But a certain Samaritan, as he traveled, came where he was. When he saw him, he was moved with compassion.',
    ),
  ]
  state.chapters = {
    'Luke 15': chapter('Luke', 15, 32, 11, 'A certain man had two sons'),
    'Luke 10': chapter(
      'Luke',
      10,
      37,
      30,
      'A certain man was going down from Jerusalem to Jericho',
    ),
    'Luke 12': chapter('Luke', 12, 21, 16, 'The land of a certain rich man produced abundantly'),
    'Matthew 25': chapter(
      'Matthew',
      25,
      46,
      1,
      'ten virgins who, having taken their lamps',
    ),
  }
  // The evidence for the sheep and the goats is at verse 32, not verse 1; the
  // map is keyed by chapter, so replace the one chapter with a merged text.
  state.chapters['Matthew 25'] = Array.from({ length: 46 }, (_, index) => {
    const verse = index + 1
    if (verse === 1) {
      return { verse, text: 'ten virgins who, having taken their lamps' }
    }
    if (verse === 32) {
      return { verse, text: 'separates the sheep from the goats' }
    }
    return { verse, text: `Verse ${verse} of the Matthew 25 story is printed here.` }
  })
})

describe('the story map is a whole-name match', () => {
  it('matches a two-word name and refuses its bare parts', () => {
    expect(matchStoryEntry('Tell me about the good Samaritan.')?.entry.id).toBe('good-samaritan')
    expect(matchStoryEntry('Help me prepare a short sermon on the prodigal son.')?.entry.id).toBe(
      'prodigal-son',
    )
    // A bare `son` is not Luke 15, and a bare `samaritan` is not the parable.
    expect(matchStoryEntry('Tell me about the son of David.')).toBeNull()
    expect(matchStoryEntry('Who were the Samaritans?')).toBeNull()
    // A different story name is not this one.
    expect(matchStoryEntry('Tell me about the good shepherd.')).toBeNull()
    // The same story under its other common name.
    expect(matchStoryEntry('Tell me about the lost son.')?.entry.id).toBe('prodigal-son')
  })

  it('offers the lone `prodigal` only as a weak name', () => {
    const match = matchStoryEntry('Help me prepare a sermon on the prodigal.')
    expect(match?.entry.id).toBe('prodigal-son')
    expect(match?.weak).toBe(true)
  })

  it('keeps every range inside one chapter and unique', () => {
    const references = new Set<string>()
    for (const entry of STORY_ENTRIES) {
      expect(entry.from).toBeGreaterThanOrEqual(1)
      expect(entry.from).toBeLessThanOrEqual(entry.to)
      expect(references.has(storyReference(entry))).toBe(false)
      references.add(storyReference(entry))
    }
  })
})

describe('a story question reads the story range', () => {
  it('answers the reported question with Luke 15:11-32', async () => {
    const packet = await buildStudyPacket(
      'Help me prepare a short sermon on the prodigal son.',
      'AIV',
      '',
      { mode: 'study' },
    )

    expect(packet.passage?.reference).toBe('Luke 15:11-32')
    expect(packet.passage?.version).toBe('AIV')
    expect(packet.passage?.text).toContain('Luke 15:11 A certain man had two sons')
    expect(packet.passage?.text).toContain('Luke 15:32')
    expect(packet.note).toBe('The passage is the parable of the prodigal son in Luke 15:11-32.')
  })

  it('reads the story when the question says it is reading or writing about it', async () => {
    const reading = await buildStudyPacket('I was reading about the prodigal son.', 'AIV')
    expect(reading.passage?.reference).toBe('Luke 15:11-32')

    // `write` and `study` are both request furniture here, so neither becomes
    // a subject the story has to yield to.
    const writing = await buildStudyPacket('Write a study on the good Samaritan.', 'AIV')
    expect(writing.passage?.reference).toBe('Luke 10:25-37')

    // The same story under the other name a reader uses.
    const lost = await buildStudyPacket('Tell me about the lost son.', 'AIV')
    expect(lost.passage?.reference).toBe('Luke 15:11-32')
  })

  it('answers the good Samaritan, the rich fool and the lost sheep', async () => {
    const samaritan = await buildStudyPacket('Tell me about the good Samaritan.', 'AIV')
    expect(samaritan.passage?.reference).toBe('Luke 10:25-37')
    expect(samaritan.note).toBe(
      'The passage is the parable of the good Samaritan in Luke 10:25-37.',
    )

    const fool = await buildStudyPacket('Explain the parable of the rich fool.', 'AIV')
    expect(fool.passage?.reference).toBe('Luke 12:13-21')
    expect(fool.note).toBe('The passage is the parable of the rich fool in Luke 12:13-21.')

    // The corpus prints "lost sheep" in Psalm 119, so the lexical plan hits.
    // The story still wins because every selected term ("story", "lost",
    // "sheep") is the name or story language.
    const sheep = await buildStudyPacket('What is the story of the lost sheep?', 'AIV')
    expect(sheep.passage?.reference).toBe('Luke 15:3-7')
    expect(sheep.note).toBe('The passage is the parable of the lost sheep in Luke 15:3-7.')
  })

  it('re-reads the range in the reader edition and names the AIV fallback', async () => {
    for (let verse = 25; verse <= 37; verse += 1) {
      if (verse === 37) continue
      state.editionVerses[`ESV|Luke 10:${verse}`] = {
        text: `ESV text of Luke 10:${verse}.`,
        version: 'ESV',
      }
    }
    const packet = await buildStudyPacket('Tell me about the good Samaritan.', 'ESV')
    expect(packet.passage?.version).toBe('ESV')
    expect(packet.passage?.aivFallbackVerses).toEqual(['Luke 10:37'])
    expect(packet.passage?.mixedVersion).toBe(true)
    expect(packet.passage?.verseVersions?.find((item) => item.reference === 'Luke 10:25')).toEqual({
      reference: 'Luke 10:25',
      version: 'ESV',
      fallback: false,
    })
    expect(packet.passage?.text).toContain('Luke 10:25 ESV text of Luke 10:25.')
  })
})

describe('the gate leaves a lexical hit and a word lookup alone', () => {
  it('does not turn a question about the son of David into Luke 15', async () => {
    const packet = await buildStudyPacket('Tell me about the son of David.', 'AIV')
    expect(packet.passage?.reference).not.toContain('Luke 15:')
    expect(packet.note).toBe('These are the verses in Scripture that match for david.')
  })

  it('does not invent a good-shepherd story', async () => {
    const packet = await buildStudyPacket('Tell me about the good shepherd.', 'AIV')
    expect(packet.passage?.reference).not.toContain('Luke 15:')
    expect(packet.note).toBe('These are the verses in Scripture that match for shepherd.')
  })

  it('does not pick one of two stories named in the same question', async () => {
    // `son` is three letters and the selector drops it, so the second name is
    // invisible to the subject gate; the arm must refuse rather than answer
    // the first story and ignore the second.
    const packet = await buildStudyPacket(
      'Tell me about the lost sheep and the lost son.',
      'AIV',
    )
    expect(packet.passage?.reference).not.toContain('Luke 15:')
    expect(packet.note).not.toContain('The passage is the parable')
  })

  it('keeps the lexical packet when the story shares the question with a subject', async () => {
    // `anxiety` is an outside subject, so the story arm must not cover it.
    const packet = await buildStudyPacket('Tell me about the good Samaritan and anxiety.', 'AIV')
    expect(packet.note).toBe('These are the verses in Scripture that match for samaritan.')
    expect(packet.passage?.reference).toBe('Luke 10:33')
  })

  it('reads a question about the parable that uses the word "mean"', async () => {
    // `mean` is a lexical cue, but the object of the question is the story, so
    // the name survives it.
    const packet = await buildStudyPacket(
      'What does the parable of the prodigal son mean?',
      'AIV',
    )
    expect(packet.passage?.reference).toBe('Luke 15:11-32')
    expect(packet.note).toBe(
      'The passage is the parable of the prodigal son in Luke 15:11-32.',
    )
  })

  it('gives a word lookup no story passage', async () => {
    const weak = await buildStudyPacket('What does prodigal mean?', 'AIV')
    expect(weak.passage).toBeNull()

    const namedWord = await buildStudyPacket('What does the word prodigal mean?', 'AIV')
    expect(namedWord.passage).toBeNull()
  })

  it('gives language mode no story passage', async () => {
    const packet = await buildStudyPacket('Tell me about the prodigal son.', 'AIV', '', {
      mode: 'language',
    })
    expect(packet.passage).toBeNull()
  })

  it('leaves a named chapter and a named verse ahead of the story', async () => {
    // A chapter the reader named is read as that chapter; the story name in
    // the same question does not replace it with the parable's range.
    const chapterQuestion = await buildStudyPacket(
      'Tell me about Luke 15 and the prodigal son.',
      'AIV',
    )
    expect(chapterQuestion.passage?.reference).not.toBe('Luke 15:11-32')
    expect(chapterQuestion.passage?.reference).toContain('Luke 15')

    // A verse the reader named is read as that verse, not expanded to the
    // story's range.
    state.editionVerses['AIV|Luke 15:11'] = {
      text: 'Then He said, "A certain man had two sons."',
      version: 'AIV',
    }
    const verseQuestion = await buildStudyPacket(
      'What does Luke 15:11 say about the prodigal son?',
      'AIV',
    )
    expect(verseQuestion.passage?.reference).toBe('Luke 15:11')
  })

  it('leaves the pastoral cue arm ahead of the story', async () => {
    // The reader's own distress is the subject, so the curated comfort verses
    // answer; the story name does not take the turn.
    state.verses = [
      VERSE(
        'Psalms 42:11',
        'Why are you cast down, O my soul? Hope in God, for I will yet praise Him, my Savior and my God.',
      ),
      ...state.verses,
    ]
    const packet = await buildStudyPacket(
      'I feel hopeless when I read about the prodigal son.',
      'AIV',
    )
    expect(packet.passage?.reference).toBe('Psalms 42:11')
    expect(packet.note).toContain('despair')
  })

  it('refuses a range the chapter read cannot print whole', async () => {
    state.chapters['Luke 15'] = chapter('Luke', 15, 31, 11, 'A certain man had two sons')
    const packet = await buildStudyPacket(
      'Help me prepare a short sermon on the prodigal son.',
      'AIV',
    )
    expect(packet.passage).toBeNull()
    expect(packet.note).not.toContain('Luke 15:11-32')
  })
})

describe('the lexicon slice does not rank the story name', () => {
  it('does not let a gloss match for the story name lead the slice', async () => {
    state.chapterLexicon = {
      book: 'Luke',
      chapter: 15,
      verses: [
        {
          verse: 11,
          language: 'greek',
          ordered: false,
          textBase: null,
          words: [
            {
              language: 'greek',
              strongsNumber: 'G1',
              lemma: 'prodigal',
              phonetic: 'prodigal',
              gloss: 'prodigal',
              partOfSpeech: 'noun',
            },
            {
              language: 'greek',
              strongsNumber: 'G2',
              lemma: 'kingdom',
              phonetic: 'kingdom',
              gloss: 'kingdom',
              partOfSpeech: 'noun',
            },
          ],
        },
      ],
    }
    const packet = await buildStudyPacket(
      'Help me prepare a short sermon on the prodigal son.',
      'AIV',
    )
    // With the name removed, `prodigal` has no gloss hit; the slice keeps the
    // chapter's own order. With the name left in, its +1000 gloss score would
    // put it first.
    expect(packet.lexicon[0]?.lemma).toBe('kingdom')
  })
})
