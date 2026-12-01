/**
 * The topic passage for a question that names no coordinates.
 *
 * The 2026-11-30 defect: `Tell me about Jesus` reached the packet with no
 * passage, so the reply could only write a lexical essay. These tests pin the
 * three properties the fix depends on, without a network: the verses come from
 * the same stored-verse read the general-mode `search_scripture` tool uses, the
 * selection gives each pastoral theme (incarnation, teaching, passion,
 * resurrection) a slot before any theme's second verse, and `language` mode
 * still gains no topical passage.
 *
 * `@supabase/supabase-js` is stubbed with a builder that actually applies the
 * `ilike` filters, so a subject-and-theme read is ANDed the way the SQL is.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest'

const state = vi.hoisted(() => ({
  verses: [] as Array<{ reference: string; translation: string; metadata: Record<string, unknown> }>,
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
      getVerse = async () => null
      getChapter = async () => null
      getOriginalLanguageData = async () => []
    },
  }
})

vi.mock('@/lib/services/chapter-lexicon', () => ({
  getChapterLexicon: async () => null,
}))

import { buildStudyPacket, topicQueries } from '@/lib/services/study-context'

const VERSE = (reference: string, translation: string) => ({
  reference,
  translation,
  metadata: {},
})

beforeEach(() => {
  state.verses = [
    // Incarnation: the birth announced.
    VERSE(
      'Matthew 1:21',
      'She will bear a son, and you shall call his name Jesus, for he will save his people from their sins.',
    ),
    // Teaching.
    VERSE('John 3:2', 'This man came to Jesus by night and said to him, "Rabbi, we know that you are a teacher come from God."'),
    // A second teaching verse that says "born again" but is not the birth.
    VERSE(
      'John 3:3',
      'Jesus answered him, "Truly, truly, I say to you, unless one is born again he cannot see the kingdom of God."',
    ),
    // Passion.
    VERSE('John 19:18', 'There they crucified Jesus, and with him two others, one on either side.'),
    // Resurrection.
    VERSE('Mark 16:6', 'You seek Jesus of Nazareth, who was crucified. He has risen; he is not here.'),
    // Neither a theme nor a life scene, only a mention.
    VERSE('Acts 1:1', 'In the first book, O Theophilus, I dealt with all that Jesus began to do and teach.'),
    // No subject term: the AND read must exclude it.
    VERSE('John 3:16', 'For God so loved the world that he gave his only Son.'),
  ]
})

describe('a topic question gets a ranked passage', () => {
  it('gives incarnation, teaching, passion and resurrection a slot before a second verse from any theme', async () => {
    const packet = await buildStudyPacket('Tell me about Jesus', 'ESV', '', { mode: 'study' })
    const references = (packet.passage?.reference || '').split('; ')

    expect(references.slice(0, 4)).toEqual(['Matthew 1:21', 'John 3:2', 'John 19:18', 'Mark 16:6'])
    // "born again" is regeneration, not the incarnation, so it cannot displace
    // the verse that announces the birth.
    expect(references.indexOf('John 3:3')).toBeGreaterThan(references.indexOf('Matthew 1:21'))
    // The read is an AND: a verse with no subject term is not a candidate.
    expect(references).not.toContain('John 3:16')
    expect(packet.passage?.text).toContain('Matthew 1:21 She will bear a son')
    expect(packet.note).toBe('These are the verses in Scripture that match for jesus.')
  })

  it('keeps one verse per book before a second from the same book', async () => {
    state.verses = [
      VERSE('John 1:1', 'Jesus was in the beginning with God.'),
      VERSE('John 1:2', 'Jesus was in the beginning with God, and he said so.'),
      VERSE('John 1:3', 'Jesus said all things were made through him.'),
      VERSE('Mark 1:1', 'Jesus, the Son of God, said the kingdom is at hand.'),
    ]
    const packet = await buildStudyPacket('Tell me about Jesus', 'ESV', '', { mode: 'study' })
    const references = (packet.passage?.reference || '').split('; ')

    // The stream head is the best-ranked verse; the next slot goes to another
    // book before the same book's second verse.
    expect(references[0]).toBe('John 1:2')
    expect(references[1]).toBe('Mark 1:1')
  })

  it('gives language mode no topical passage', async () => {
    const packet = await buildStudyPacket('Tell me about Jesus', 'ESV', '', { mode: 'language' })
    expect(packet.passage).toBeNull()
  })
})

/**
 * The 2026-12-01 defect: the phrase was a gate, not a preference. A question
 * whose 2–3 word collocation is an English one ("allow suffering", "feel
 * anxious") rather than a scriptural one matched no stored verse, and the
 * packet came back with no passage at all.
 */
describe('a phrase is a preference, not a gate', () => {
  it('lists the phrase first and its content words as fallbacks', () => {
    // The phrase's own words lead the fallbacks; a light verb is never one, so
    // "allow" and "feel" cannot be the anchor. The phrase survives because its
    // object is a subject.
    expect(topicQueries('Why does God allow suffering in the world?')).toEqual([
      'allow suffering',
      'suffering',
    ])
    expect(topicQueries('I feel anxious all the time')).toEqual(['feel anxious', 'anxious'])
    // A genuine scriptural collocation still leads its own list.
    expect(topicQueries('How can I find rest?')).toEqual(['find rest', 'find', 'rest'])
    // A lexical question still has no topical queries at all.
    expect(topicQueries('What does dianoia mean?')).toEqual([])
  })

  it('falls back to a term when the phrase matches no stored verse', async () => {
    state.verses = [
      VERSE('James 5:10', 'Brothers, take the prophets as an example of suffering hardship and of patience.'),
      VERSE('Isaiah 41:10', 'Fear not, for I am with you; be not dismayed, for I am your God.'),
    ]
    const packet = await buildStudyPacket('Why does God allow suffering in the world?', 'ESV', '', {
      mode: 'study',
    })
    expect(packet.passage?.reference).toBe('James 5:10')
    // The note names what actually matched, not the question's collocation.
    expect(packet.note).toBe('These are the verses in Scripture that match for suffering.')
  })

  it('does not widen a phrase that hit with its fallback words', async () => {
    state.verses = [
      VERSE(
        'Matthew 11:29',
        'Take my yoke upon you, and learn from me, for I am gentle and lowly in heart, and you will find rest for your souls.',
      ),
      VERSE('Matthew 11:28', 'Come to me, all who labor and are heavy laden, and I will give you rest.'),
    ]
    const packet = await buildStudyPacket('How can I find rest?', 'ESV', '', { mode: 'study' })
    // "Matthew 11:28" contains "rest" but not the phrase, so the fallback read
    // is never merged when the phrase itself matched.
    expect(packet.passage?.reference).toBe('Matthew 11:29')
  })

  it('still returns the verses when every candidate is the "other" theme', async () => {
    state.verses = [
      VERSE('Jeremiah 31:18', 'I have surely heard Ephraim mourning, "You disciplined me, and I accepted discipline."'),
      VERSE('Matthew 19:22', 'But when the young man heard this word, he went away mourning, for he had many possessions.'),
    ]
    const packet = await buildStudyPacket('I am grieving the loss of my father', 'ESV', '', {
      mode: 'study',
    })
    // Before the fix the theme round skipped round zero for want of a themed
    // stream, added nothing, and returned an empty passage whose note said none
    // of the verses contained the word they had just matched. The question's
    // grief word is folded to `mourn`, the form the corpus prints.
    expect(packet.passage?.reference).toBe('Jeremiah 31:18; Matthew 19:22')
    expect(packet.passage?.text.split('\n')).toHaveLength(2)
    expect(packet.note).toBe('These are the verses in Scripture that match for mourn.')
  })
})

/**
 * The 2026-12-01 term-selection defect: `happens`, `pray`, `things`, `know`
 * and `good` are not topics. `STOP_WORDS` was built for lexicon
 * disambiguation, so every four-letter grammatical word reached topic
 * retrieval, and the longest of them anchored the read.
 */
describe('a light word cannot be the subject', () => {
  it('searches the subject noun, not the grammatical verb', () => {
    expect(topicQueries('What happens when I die?')).toEqual(['resurrection'])
    expect(topicQueries('How should I pray?')).toEqual(['prayer'])
    expect(topicQueries('What does the Bible say about money?')).toEqual(['money'])
    expect(topicQueries('Can I lose my salvation?')).toEqual(['salvation', 'lose'])
    expect(topicQueries('Why is there so much evil in the world?')).toEqual(['evil'])
  })

  it('rejects an event-reporting phrase with no subject at either end', () => {
    // "things happen" is a verb phrase, not a scriptural collocation; matching
    // it is what filled the packet for the theodicy question.
    expect(topicQueries('Why do bad things happen to good people?')).toEqual([])
  })

  it('keeps an ambiguous noun/verb word when it is the only candidate', () => {
    // `loves` is the question's subject but also a verb; dropping it would
    // leave nothing, so it is kept and folded to the noun.
    expect(topicQueries('How can I know God loves me?')).toEqual(['love'])
  })

  it('keeps a name out of a phrase that begins with a function word', () => {
    expect(topicQueries('Tell me about Jesus')).toEqual(['jesus'])
    expect(topicQueries('the Holy Spirit')).toEqual(['holy spirit', 'spirit', 'holy'])
    expect(topicQueries('burnt offering')).toEqual(['burnt offering', 'offering', 'burnt'])
  })

  it('ranks the grief before the person it is about', () => {
    // `grieving` folds to `mourn`, which is shorter than `father`; the fold is
    // applied after ranking, so the question's subject still leads.
    expect(topicQueries('I am grieving the loss of my father')).toEqual(['mourn', 'father'])
  })
})
