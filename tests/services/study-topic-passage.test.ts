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
  /**
   * What `getVerse` answers for the edition re-read, keyed by
   * `<version>|<reference>`. A reference with no entry returns null, which is
   * the missing-verse case the topic path must fall back from.
   */
  editionVerses: {} as Record<string, { text: string; version?: string }>,
  getVerseCalls: [] as Array<{ reference: string; version: string }>,
  /** Whole-chapter reads, keyed by the reference the packet asks for. */
  chapters: {} as Record<string, Array<{ verse: number; text: string }>>,
  getChapterCalls: [] as string[],
  /** What `getChapterLexicon` answers; the topic slice filters its words. */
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
      // A count read (`select(..., { count: 'exact', head: true })`) has no
      // `.limit()`; it is awaited at the end of its chain, so the builder is
      // thenable and answers the row count. Every other chain still ends in
      // `.limit()`, which is what the packet's reads use.
      let counting = false
      for (const method of ['eq', 'like', 'or', 'in', 'order', 'is', 'not']) {
        builder[method] = chain
      }
      builder.select = (
        _columns: string,
        options?: { count?: string; head?: boolean },
      ) => {
        if (options?.count === 'exact') counting = true
        return builder
      }
      builder.ilike = (column: string, pattern: string) => {
        if (column === 'translation') terms.push(pattern.replace(/^%|%$/g, ''))
        return builder
      }
      const matches = () =>
        table === 'cached_translations'
          ? state.verses.filter((row) =>
              terms.every((term) => row.translation.toLowerCase().includes(term.toLowerCase())),
            )
          : []
      builder.then = (resolve: (value: unknown) => unknown, reject?: (error: unknown) => unknown) => {
        const rows = matches()
        const answer = counting
          ? { data: null, count: rows.length, error: null }
          : { data: rows, count: null, error: null }
        return Promise.resolve(answer).then(resolve, reject)
      }
      // Honour the caller's limit, as PostgREST does: a capped read is a page,
      // and the exact-quote arm's completeness rule depends on seeing that.
      builder.limit = (count: number) => Promise.resolve({ data: matches().slice(0, count), error: null })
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
      // The packet asks for a chapter with the reader service's gap record; the
      // document in this stub is whole, so it carries no gap.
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
  buildStudyPacket,
  discourseFrame,
  diversifyTopicHits,
  isAssuranceQuestion,
  isNormativeQuestion,
  isPracticeQuestion,
  lastResortSubject,
  requestFurnitureMask,
  termStartsAtWord,
  TOPIC_LAST_RESORT_SUBJECTS,
  topicCollocation,
  topicLinkingPhrase,
  topicQueries,
  topicScore,
} from '@/lib/services/study-context'

const VERSE = (reference: string, translation: string) => ({
  reference,
  translation,
  metadata: {},
})

beforeEach(() => {
  state.editionVerses = {}
  state.getVerseCalls = []
  state.chapters = {}
  state.getChapterCalls = []
  state.chapterLexicon = null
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

  it('reads the singular "Psalm 23" as the chapter it names', async () => {
    state.chapters['Psalms 23'] = [
      { verse: 1, text: 'The LORD is my shepherd; I shall not want.' },
      { verse: 2, text: 'He makes me lie down in green pastures.' },
    ]
    const packet = await buildStudyPacket('What is happening in Psalm 23?', 'ESV', '', {
      mode: 'study',
    })
    expect(packet.passage?.reference).toBe('Psalms 23')
    expect(packet.passage?.text).toContain('Psalms 23:1 The LORD is my shepherd')
    expect(state.getChapterCalls).toContain('Psalms 23')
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

/**
 * The 2026-12-06 defect: `Help me prepare a short sermon on the prodigal son.`
 * planned `["prodigal", "short"]`; `prodigal` matches no stored row, so the
 * packet anchored on the adjective `short` and packed eight verses about
 * shortness. These assertions fail on 731e1b1 (the first returns
 * `["prodigal", "short"]`) and pass after the request-furniture class.
 */
describe('a request for an artefact does not make its shape the subject', () => {
  it('drops the shape word and the artefact from a request', () => {
    expect(topicQueries('Help me prepare a short sermon on the prodigal son.')).toEqual(['prodigal'])
    expect(topicQueries('Write a brief reflection on suffering.')).toEqual(['suffering'])
    expect(topicQueries('Give me a quick overview of Job.')).toEqual([])
    expect(topicQueries('Give me a simple explanation of the Trinity.')).toEqual(['trinity'])
  })

  it('keeps the shape word when it describes a subject the corpus prints', () => {
    // A blanket stop list on the adjectives would fail all of these: `long`
    // alone matches 881 stored rows, so the sense is the adjacency, not the word.
    expect(topicQueries('Why is life short?')).toEqual(['short'])
    expect(topicQueries('What does the Bible say about long life?')).toEqual(['long'])
    expect(topicQueries('What does the Bible say about a short temper?')).toEqual([
      'short temper',
      'temper',
      'short',
    ])
    // The same word, twice: modifying the requested sermon it is furniture,
    // modifying the subject `life` it is the subject.
    expect(topicQueries('Give me a long sermon on long life.')).toEqual(['long'])
  })

  it('keeps an artefact noun that is the subject of a lookup', () => {
    // Not request-shaped, so the plan is byte-identical to the pre-fix one even
    // though the corpus prints neither `sermon` nor `sermons`.
    expect(topicQueries('What does the Bible say about sermons in Acts?')).toEqual([
      'sermons',
      'acts',
    ])
    expect(topicQueries('What lessons can we learn from Job?')).toEqual(['lessons', 'learn'])
    expect(topicQueries('What does the Bible say about teaching?')).toEqual(['teaching'])
    expect(topicQueries('What does the Bible say about meditation?')).toEqual(['meditation'])
  })

  it('packs no passage on the adjective for the reported question', async () => {
    // Seeded with verses that print the adjective: on 731e1b1 the packet is
    // `Job 14:1` under the note `... that match for short`.
    state.verses = [
      VERSE('Job 14:1', 'Man who is born of a woman is few of days and full of trouble; his life is short.'),
      VERSE('Acts 26:29', 'I would to God that both short and long might become such as I am.'),
    ]
    const packet = await buildStudyPacket('Help me prepare a short sermon on the prodigal son.', 'ESV', '', {
      mode: 'prepare',
    })
    expect(packet.passage).toBeNull()
    expect(packet.note).not.toContain('short')
  })
})

/**
 * The 2026-12-07 defect: `Write a brief reflection on suffering.` planned
 * `['suffering']` (the passage was right) but the packet's lexicon slice was
 * still ranked against `write`, `brief` and `reflection`, so γράφω ("to
 * write") led the list. The request-furniture rule now has one implementation,
 * `requestFurnitureMask`, and both `topicRetrievalTerms` and `questionTerms`
 * call it. The packet case is the one that fails on the parent tree (measured
 * live there: γράφω is first); the mask cases pin the rule and the boundary.
 */
describe('the request furniture rule governs the lexicon slice too', () => {
  const mask = (question: string) =>
    requestFurnitureMask(question.toLowerCase().split(/\s+/))

  it('marks an artefact noun and a request verb only together', () => {
    expect(mask('give me a quick overview of job')).toEqual([
      true, false, false, true, true, false, false,
    ])
    // A request verb with no artefact is the question's subject, not
    // furniture: "what does the Bible say about writing?" keeps `writing`.
    expect(mask('what does the bible say about writing')).toEqual([
      false, false, false, false, false, false, false,
    ])
    expect(mask('what does the bible say about sermons in acts')).toEqual([
      false, false, false, false, false, false, false, false, false,
    ])
  })

  it('marks a shape adjective only when it modifies an artefact noun', () => {
    expect(mask('give me a long sermon on long life')).toEqual([
      true, false, false, true, true, false, false, false,
    ])
    expect(mask('what does the bible say about long life')).toEqual([
      false, false, false, false, false, false, false, false,
    ])
    expect(mask('why is life short')).toEqual([false, false, false, false])
    expect(mask('what does the bible say about a short temper')).toEqual([
      false, false, false, false, false, false, false, false, false,
    ])
  })

  it('never marks a word outside the Latin lists', () => {
    // `questionTerms` keeps Greek and Hebrew so `trace bara in Genesis 1` can
    // name a word; the mask must leave that word alone.
    expect(mask('give me a short study of ἀγάπη')).toEqual([
      true, false, false, true, true, false, false,
    ])
  })

  it('does not let a request lift its own word into the slice', async () => {
    state.verses = [
      VERSE(
        'James 5:10',
        'As an example of suffering and patience, brothers, take the prophets who spoke in the name of the Lord.',
      ),
    ]
    const word = (over: Record<string, unknown>) => ({
      form: '',
      phonetic: '',
      strongsNumber: '',
      lemma: '',
      gloss: '',
      language: 'greek' as const,
      origin: 'primary' as const,
      textBase: null,
      ...over,
    })
    const suffer = (over: Record<string, unknown> = {}) =>
      word({
        form: 'πάσχω',
        strongsNumber: 'G3958',
        lemma: 'πάσχω',
        gloss: 'hardship',
        partOfSpeech: 'verb',
        ...over,
      })
    state.chapterLexicon = {
      book: 'James',
      chapter: 5,
      verses: [
        {
          verse: 10,
          language: 'greek',
          ordered: true,
          textBase: null,
          words: [
            word({
              form: 'γράφω',
              strongsNumber: 'G1125',
              lemma: 'γράφω',
              gloss: 'to write',
              partOfSpeech: 'verb',
            }),
            suffer(),
            word({ form: 'θεός', strongsNumber: 'G2316', lemma: 'θεός', gloss: 'God', partOfSpeech: 'noun' }),
            suffer(),
            suffer(),
          ],
        },
      ],
    }

    const packet = await buildStudyPacket('Write a brief reflection on suffering.', 'ESV', '', {
      mode: 'study',
    })
    // The passage is the suffering set; only the slice changes.
    expect(packet.passage?.reference).toBe('James 5:10')
    // `write` used to gloss-match G1125 and give it the 1,000-point boost, so
    // the list led with "to write" for a reflection on suffering.
    expect(packet.lexicon[0].strongsNumber).toBe('G3958')
    // The chapter prints the word, so it stays in the slice, just unboosted.
    expect(packet.lexicon.map((row) => row.strongsNumber)).toContain('G1125')
  })
})

/**
 * The 2026-12-02 ranking defect: on a normative question the stored verses that
 * only report a prayer ("I have heard your prayer") tied with, and outranked,
 * the verses that teach about it, because the score was dominated by the query
 * weight and every narrative carried the same flat bonus. The frame term is
 * applied only to a question that asks for a norm or a verdict; a lookup of a
 * subject keeps the pre-2026-12-02 ranking exactly, which is why the ten
 * recorded guard packets do not move.
 */
describe('a normative question ranks a norm above a report', () => {
  it('recognises the question shapes that ask for a norm', () => {
    expect(isNormativeQuestion('How should I pray?')).toBe(true)
    expect(isNormativeQuestion('What does the Bible say about money?')).toBe(true)
    expect(isNormativeQuestion('Can I lose my salvation?')).toBe(true)
    expect(isNormativeQuestion('What should I do to be saved?')).toBe(true)
    // A lookup of a subject is not a normative question, even when it names a
    // doctrine: the narrative verses are evidence for it, not noise.
    expect(isNormativeQuestion('Tell me about Jesus')).toBe(false)
    expect(isNormativeQuestion('the Holy Spirit')).toBe(false)
    expect(isNormativeQuestion('burnt offering')).toBe(false)
    expect(isNormativeQuestion('Why does God allow suffering in the world?')).toBe(false)
    expect(isNormativeQuestion('I feel anxious all the time')).toBe(false)
  })

  it('reads the speech act from the verse, not from its vocabulary', () => {
    expect(discourseFrame('Do not be anxious about anything, but in everything by prayer and supplication with thanksgiving let your requests be made known to God.')).toBe(
      'paraenesis',
    )
    // "Therefore, you should pray in this way" is an instruction too, even
    // though its sentence opens with a modal rather than the verb.
    expect(discourseFrame('Therefore, you should pray in this way: Our Father, who is in the heavens, may your name be sanctified.')).toBe('paraenesis')
    expect(discourseFrame("And the LORD said to him: 'I have heard your prayer and your supplication.'")).toBe(
      'report',
    )
    expect(discourseFrame('Hear my prayer, O LORD, and give ear to my cry for help.')).toBe('petition')
    expect(discourseFrame('For the love of money is a root of all kinds of evils.')).toBe('assertion')
    expect(discourseFrame('Pray without ceasing.')).toBe('paraenesis')
  })

  it('moves the teaching verse above the report only when the question asks for a norm', async () => {
    state.verses = [
      VERSE('1 Kings 9:3', "And the LORD said to him: 'I have heard your prayer and your supplication which you have made before Me.'"),
      VERSE(
        'Philippians 4:6',
        'Do not be anxious about anything, but in everything by prayer and supplication with thanksgiving let your requests be made known to God.',
      ),
    ]
    const normative = await buildStudyPacket('How should I pray?', 'ESV', '', { mode: 'study' })
    expect(normative.passage?.reference.split('; ')[0]).toBe('Philippians 4:6')

    state.verses = [
      VERSE('1 Kings 9:3', "And the LORD said to him: 'I have heard your prayer and your supplication which you have made before Me.'"),
      VERSE(
        'Philippians 4:6',
        'Do not be anxious about anything, but in everything by prayer and supplication with thanksgiving let your requests be made known to God.',
      ),
    ]
    const lookup = await buildStudyPacket('Tell me about prayer', 'ESV', '', { mode: 'study' })
    // The same two rows, the same query, the old order: a lookup keeps the
    // narrative and does not gain the frame term.
    expect(lookup.passage?.reference.split('; ')[0]).toBe('1 Kings 9:3')
  })

  it('drops closed-class words from the topic slice and keeps them for a named passage', async () => {
    state.verses = [
      VERSE(
        'Philippians 4:6',
        'Do not be anxious about anything, but in everything by prayer and supplication with thanksgiving let your requests be made known to God.',
      ),
    ]
    const word = (over: Record<string, unknown>) => ({
      form: '',
      phonetic: '',
      strongsNumber: '',
      lemma: '',
      gloss: '',
      language: 'greek' as const,
      origin: 'primary' as const,
      textBase: null,
      ...over,
    })
    state.chapterLexicon = {
      book: 'Philippians',
      chapter: 4,
      verses: [
        {
          verse: 6,
          language: 'greek',
          ordered: true,
          textBase: null,
          words: [
            word({ form: 'σύ', strongsNumber: 'G4771', lemma: 'σύ', gloss: 'you', partOfSpeech: 'pronoun' }),
            word({ form: 'δέ', strongsNumber: 'G1161', lemma: 'δέ', gloss: 'but', partOfSpeech: 'conjunction' }),
            word({ form: 'μέ', strongsNumber: 'G3165', lemma: 'ἐγώ', gloss: 'me', partOfSpeech: 'pronoun' }),
            word({ form: 'εἰμί', strongsNumber: 'G1510', lemma: 'εἰμί', gloss: 'to be', partOfSpeech: 'verb' }),
            word({ form: 'μή', strongsNumber: 'G3361', lemma: 'μή', gloss: 'not', partOfSpeech: 'particle' }),
            word({ form: 'הִנֵּה', strongsNumber: 'H2009', lemma: 'הִנֵּה', gloss: 'behold', language: 'hebrew', partOfSpeech: 'intj' }),
            word({ form: 'אֲנִי', strongsNumber: 'H589', lemma: 'אֲנִי', gloss: 'I', language: 'hebrew', partOfSpeech: 'indp' }),
            word({ form: 'προσεύχομαι', strongsNumber: 'G4336', lemma: 'προσεύχομαι', gloss: 'to pray', partOfSpeech: 'verb' }),
          ],
        },
      ],
    }

    const topic = await buildStudyPacket('How should I pray?', 'ESV', '', { mode: 'study' })
    expect(topic.lexicon.map((row) => row.lemma)).toEqual(['προσεύχομαι'])

    // The named chapter keeps the chapter's own vocabulary; only the topic
    // sample is filtered, so the chapter reader and `language` mode are
    // untouched.
    state.chapters['Philippians 4'] = [
      {
        verse: 6,
        text: 'Do not be anxious about anything, but in everything by prayer and supplication with thanksgiving let your requests be made known to God.',
      },
    ]
    const named = await buildStudyPacket('What does Philippians 4 say?', 'ESV', '', {
      mode: 'study',
    })
    expect(named.lexicon.map((row) => row.lemma)).toContain('σύ')
  })

  it('keeps the keeping promise that answers a question about losing salvation', () => {
    const kept =
      'who are being guarded by the power of God through faith for a salvation ready to be revealed in the last time'
    const doxology = 'Salvation belongs to our God who sits on the throne, and to the Lamb.'
    const report = 'And Jesus said to him, "Today salvation has come to this house."'
    // The keeping promise is the assurance text the question is asking for, and
    // it is scored above the doxology and the report on the normative path.
    expect(topicScore(kept, 2, 'salvation', true)).toBeGreaterThan(
      topicScore(doxology, 2, 'salvation', true),
    )
    expect(topicScore(kept, 2, 'salvation', true)).toBeGreaterThan(
      topicScore(report, 2, 'salvation', true),
    )
  })

  it('fills every slot when the theme reservation has nothing competitive', () => {
    const ranked = [
      {
        hit: { reference: 'Hebrews 13:5', text: 'Keep your manner of life free from the love of money.' },
        score: 130,
      },
      {
        hit: { reference: 'Genesis 42:28', text: "And he said to his brothers, 'My money has been returned.'" },
        score: 100,
      },
      {
        hit: { reference: 'Proverbs 15:29', text: 'The LORD hears the prayer of the righteous.' },
        score: 110,
      },
    ]
    const picked = diversifyTopicHits(ranked, 3, true)
    expect(picked.map((item) => item.hit.reference)).toContain('Genesis 42:28')
    expect(picked.map((item) => item.hit.reference)).toContain('Proverbs 15:29')
  })

  it('caps one chapter at two verses once a theme has spent its reserved turn', () => {
    // The 2026-12-02 breadth defect: the practice arm raised all of Matthew
    // 6:5-9, and five of the eight slots went to that one chapter even though
    // the ranking still held Philippians, Ephesians and Thessalonians.
    const ranked = [
      { hit: { reference: 'Matthew 6:5', text: 'And whenever you pray, do not be like the hypocrites.' }, score: 153 },
      { hit: { reference: 'Matthew 6:6', text: 'But you, whenever you pray, enter into your inner room.' }, score: 153 },
      { hit: { reference: 'Matthew 6:7', text: 'And when you pray, do not heap up empty phrases.' }, score: 153 },
      { hit: { reference: 'Philippians 4:6', text: 'Do not be anxious about anything, but in everything by prayer.' }, score: 153 },
      { hit: { reference: 'Matthew 6:9', text: 'Pray then like this: Our Father in heaven.' }, score: 145 },
      { hit: { reference: 'Ephesians 6:18', text: 'Praying at all times in the Spirit with every prayer.' }, score: 145 },
      { hit: { reference: '1 Thessalonians 5:17', text: 'Pray without ceasing.' }, score: 142 },
      { hit: { reference: 'Colossians 4:2', text: 'Devote yourselves to prayer, being watchful in it.' }, score: 142 },
      { hit: { reference: 'Romans 12:12', text: 'Rejoicing in hope, enduring in tribulation, persevering in prayer.' }, score: 142 },
      { hit: { reference: '1 Corinthians 7:5', text: 'Do not deprive one another, except perhaps by agreement.' }, score: 137 },
    ]
    const picked = diversifyTopicHits(ranked, 8, true)
    const references = picked.map((item) => item.hit.reference)
    expect(references).toHaveLength(8)
    expect(references.filter((reference) => reference.startsWith('Matthew 6:'))).toHaveLength(2)
    expect(references).toContain('Philippians 4:6')
    expect(references).toContain('1 Thessalonians 5:17')
    expect(new Set(references.map((reference) => reference.replace(/\s+\d+:.*$/, ''))).size).toBe(7)
  })

  /**
   * The model prayer leads the practice packet.
   *
   * "Pray ... in this way" is the manner itself, but the frame reader keyed on
   * a sentence-initial verb, so "Therefore, you should pray in this way" read as
   * `other` while the instruction verses around it read as `paraenesis`. The
   * +14 frame outweighed the +6 practice tier and 6:6/6:7 took the chapter's two
   * slots ahead of it. Reading the manner formula as the instruction it is
   * gives 6:9 its frame term; the chapter cap then keeps 6:9 and 6:5 rather than
   * 6:5 and 6:6.
   */
  it('puts the model prayer above the instruction verses that precede it', async () => {
    state.verses = [
      VERSE('Matthew 6:5', 'And whenever you pray, do not be like the hypocrites, for they love to pray standing in the synagogues and on the street corners so that they may be seen by people. Truly I tell you, they have received their reward in full.'),
      VERSE('Matthew 6:6', 'But you, whenever you pray, enter into your inner room and shut your door, and pray to your Father who is in secret; and your Father who sees in secret will reward you openly.'),
      VERSE('Matthew 6:7', 'And when you pray, do not heap up empty phrases as the Gentiles do, for they think that they will be heard for their many words.'),
      VERSE('Matthew 6:9', 'Therefore, you should pray in this way: Our Father, who is in the heavens, may your name be sanctified.'),
      VERSE('Philippians 4:6', 'Do not be anxious about anything, but in everything by prayer and supplication with thanksgiving let your requests be made known to God.'),
      VERSE('Ephesians 6:18', 'Praying at all times in the Spirit with every prayer and petition, and to this end keeping alert with all perseverance and petition for all the saints,'),
      VERSE('1 Thessalonians 5:17', 'Pray without ceasing.'),
      VERSE('Colossians 4:2', 'Devote yourselves to prayer, being watchful in it with thanksgiving.'),
      VERSE('Romans 12:12', 'Rejoicing in hope, enduring in tribulation, persevering in prayer.'),
      VERSE('1 Corinthians 7:5', 'Do not deprive one another, except perhaps by mutual agreement for a time, so that you may devote yourselves to fasting and prayer, and then come together again, so that Satan may not tempt you because of your lack of self-control.'),
    ]
    const packet = await buildStudyPacket('How should I pray?', 'ESV', '', { mode: 'study' })
    const references = (packet.passage?.reference || '').split('; ')

    expect(references[0]).toBe('Matthew 6:9')
    expect(references).toContain('Matthew 6:5')
    expect(references).toHaveLength(8)
    // The chapter cap still holds the block to two, and 6:6/6:7 are the two it
    // gives up, not the verse the practice cue rewards.
    expect(references.filter((reference) => reference.startsWith('Matthew 6:'))).toHaveLength(2)
    expect(references).not.toContain('Matthew 6:6')
    expect(references).not.toContain('Matthew 6:7')
    expect(references).toContain('Philippians 4:6')
  })

  it('never returns a short packet when every candidate shares one chapter', () => {
    const ranked = Array.from({ length: 8 }, (_, index) => ({
      hit: { reference: `Matthew 6:${5 + index}`, text: 'And when you pray, do not heap up empty phrases.' },
      score: 153 - index,
    }))
    const picked = diversifyTopicHits(ranked, 8, false)
    expect(picked).toHaveLength(8)
  })

  it('does not read a narrative how-question as a request for a norm', () => {
    expect(isNormativeQuestion('How did David defeat Goliath?')).toBe(false)
    expect(isNormativeQuestion('How long was Jesus in the tomb?')).toBe(false)
    expect(isNormativeQuestion('How do I pray?')).toBe(true)
    expect(isNormativeQuestion('Is it a sin to gamble?')).toBe(true)
  })

  it('drops a verse that names the subject only as the price of a purchase', () => {
    const incidental = "And he said, 'I bought the field with my money, and I paid the silver.'"
    const teaching = 'For the love of money is a root of all kinds of evils.'
    // The report frame and the transaction test both fire on an incidental
    // mention, and neither is applied to a subject lookup.
    expect(topicScore(incidental, 1, 'money', false) - topicScore(incidental, 1, 'money', true)).toBeGreaterThanOrEqual(28)
    expect(topicScore(teaching, 1, 'money', true)).toBeGreaterThan(topicScore(incidental, 1, 'money', true))
  })

  it('does not apply the frame term to a subject lookup', () => {
    const report = "And the LORD said to him: 'I have heard your prayer.'"
    const norm =
      'Do not be anxious about anything, but in everything by prayer and supplication let your requests be made known to God.'
    // Without framing the report's earlier anchor and speech bonus win; with it
    // the paraenesis wins.
    expect(topicScore(report, 1, 'prayer', false)).toBeGreaterThan(topicScore(norm, 1, 'prayer', false))
    expect(topicScore(norm, 1, 'prayer', true)).toBeGreaterThan(topicScore(report, 1, 'prayer', true))
  })
})

/**
 * The 2026-12-02 practice frame. Adding the verb `pray` beside the folded noun
 * `prayer` was measured and reverted: the unfiltered arm put Matthew 26:39,
 * 1 Corinthians 14:13 and the "pray for us" commands in the packet, dropped
 * Philippians 4:6 and cost 156 ms. Two changes make the arm safe — a filter on
 * the row ("pray" *and* a manner cue) and a practice-intent gate on the
 * question — and these tests pin both, plus the fact that a question which is
 * not a practice question reads exactly what it read before.
 */
describe('a practice question reads the prayer verb through a filtered arm', () => {
  it('recognises the practice shapes and not a lookup of the subject', () => {
    expect(isPracticeQuestion('How should I pray?')).toBe(true)
    expect(isPracticeQuestion('How do I pray?')).toBe(true)
    expect(isPracticeQuestion('how to pray')).toBe(true)
    expect(isPracticeQuestion('Teach me to pray.')).toBe(true)
    expect(isPracticeQuestion('What should I pray?')).toBe(true)

    expect(isPracticeQuestion('Tell me about prayer')).toBe(false)
    expect(isPracticeQuestion('Can I lose my salvation?')).toBe(false)
    expect(isPracticeQuestion('Why does God allow suffering in the world?')).toBe(false)
  })

  it('searches the folded noun alone, so the arm has the subject to stand beside', () => {
    // "Teach me to pray" ranks `teach` above the folded `prayer`; the practice
    // gate narrows the plan so the anchor is still the noun.
    expect(topicQueries('Teach me to pray.')).toEqual(['prayer'])
    expect(topicQueries('How should I pray?')).toEqual(['prayer'])
    // The same question without the practice shape keeps its own ranking.
    expect(topicQueries('Tell me about prayer')).toEqual(['prayer'])
  })

  it('admits a verse that teaches the practice and refuses an intercession request', async () => {
    state.verses = [
      VERSE(
        'Matthew 6:9',
        'Therefore, you should pray in this way: Our Father, who is in the heavens, may your name be sanctified.',
      ),
      VERSE('1 Thessalonians 5:17', 'Pray without ceasing.'),
      // A first-person petition that names no practice.
      VERSE(
        'Matthew 26:39',
        'And going a little farther, he fell on his face, praying and saying, "My Father, if it be possible, let this cup pass from me."',
      ),
      // A request for intercession, the negative class.
      VERSE('2 Thessalonians 3:1', 'Finally, brothers, pray for us, that the word of the Lord may run and be glorified.'),
      // The KJV politeness idiom, which is not prayer at all.
      VERSE('Numbers 20:17', 'We pray, let us pass through your land.'),
      // A report that mentions the noun: reachable through the anchor, never
      // through the arm.
      VERSE('1 Kings 9:3', "And the LORD said to him: 'I have heard your prayer and your supplication which you have made before Me.'"),
    ]
    const packet = await buildStudyPacket('How should I pray?', 'ESV', '', { mode: 'study' })
    const references = (packet.passage?.reference || '').split('; ')

    expect(references).toContain('Matthew 6:9')
    expect(references).toContain('1 Thessalonians 5:17')
    expect(references).toContain('1 Kings 9:3')
    expect(references).not.toContain('Matthew 26:39')
    expect(references).not.toContain('2 Thessalonians 3:1')
    expect(references).not.toContain('Numbers 20:17')
  })

  it('does not read the verb arm for a question that only names the subject', async () => {
    state.verses = [
      VERSE(
        'Matthew 6:9',
        'Therefore, you should pray in this way: Our Father, who is in the heavens, may your name be sanctified.',
      ),
      VERSE('1 Kings 9:3', "And the LORD said to him: 'I have heard your prayer and your supplication which you have made before Me.'"),
    ]
    const lookup = await buildStudyPacket('Tell me about prayer', 'ESV', '', { mode: 'study' })
    // Matthew 6:9 prints the verb and never the noun, so the anchor read cannot
    // reach it and no other read is issued.
    expect(lookup.passage?.reference).toBe('1 Kings 9:3')
  })

  it('keeps the framing flag the only thing that moves a score', () => {
    const model = 'Therefore, you should pray in this way: Our Father, who is in the heavens, may your name be sanctified.'
    const report = "And the LORD said to him: 'I have heard your prayer and your supplication.'"
    // Without the intent bag the arithmetic is the pre-2026-12-02 one.
    expect(topicScore(model, 1, 'pray', true, {})).toBe(topicScore(model, 1, 'pray', true))
    expect(topicScore(model, 1, 'pray', true, { practice: true }) - topicScore(model, 1, 'pray', true)).toBe(34)
    // The report takes no practice signal, so the manner verse wins.
    expect(topicScore(model, 1, 'pray', true, { practice: true })).toBeGreaterThan(
      topicScore(report, 1, 'prayer', true, { practice: true }),
    )
  })
})

/**
 * The 2026-12-02 assurance arm. John 10:28-29, Philippians 1:6, 2 Timothy 1:12,
 * Hebrews 7:25 and Romans 8:39 answer "Can I lose my salvation?" and not one of
 * them prints the noun `salvation`, so the anchor read cannot reach them. The
 * second arm reads a promise vocabulary and keeps only a divine keeping.
 */
describe('an assurance question reads the keeping promises through a filtered arm', () => {
  it('recognises the assurance shapes and not a general question about salvation', () => {
    expect(isAssuranceQuestion('Can I lose my salvation?')).toBe(true)
    expect(isAssuranceQuestion('Can a believer lose their salvation?')).toBe(true)
    expect(isAssuranceQuestion('What does the Bible say about salvation?')).toBe(false)
    expect(isAssuranceQuestion('Tell me about prayer')).toBe(false)
  })

  it('admits a keeping promise that never prints the noun and refuses a bare keeping', async () => {
    state.verses = [
      VERSE(
        'John 10:28',
        'And I give them eternal life, and they will certainly never perish forever, and no one will snatch them out of my hand.',
      ),
      VERSE(
        '1 Peter 1:5',
        'who are being guarded by the power of God through faith for a salvation ready to be revealed in the last time',
      ),
      VERSE('Revelation 7:10', 'Salvation belongs to our God who sits on the throne, and to the Lamb.'),
      // A keeping verb with no promise attached: the arm reads it (the word
      // `kept` is in the vocabulary) and the filter must reject it.
      VERSE('Genesis 39:20', 'And Joseph was kept in the prison, where the king\u2019s prisoners were confined.'),
    ]
    const packet = await buildStudyPacket('Can I lose my salvation?', 'ESV', '', { mode: 'study' })
    const references = (packet.passage?.reference || '').split('; ')

    expect(references).toContain('John 10:28')
    expect(references).toContain('1 Peter 1:5')
    expect(references).not.toContain('Genesis 39:20')
  })

  it('does not read the promise arm for a general question about salvation', async () => {
    state.verses = [
      VERSE(
        'John 10:28',
        'And I give them eternal life, and they will certainly never perish forever, and no one will snatch them out of my hand.',
      ),
      VERSE('Revelation 7:10', 'Salvation belongs to our God who sits on the throne, and to the Lamb.'),
    ]
    const packet = await buildStudyPacket('What does the Bible say about salvation?', 'ESV', '', { mode: 'study' })
    expect(packet.passage?.reference).toBe('Revelation 7:10')
  })
})

/**
 * The 2026-12-03 defect: the picker named the edition but a topic answer always
 * displayed AIV. The AIV ranking is the retrieval index; the chosen edition is
 * the display text. These tests pin the second read, the honest fallback when
 * it fails, and the fact that the AIV path still issues no second read.
 */
describe('a topic answer displays the edition the reader chose', () => {
  it('keeps the AIV references and re-reads them in the chosen edition', async () => {
    const aiv = await buildStudyPacket('Tell me about Jesus', 'AIV', '', { mode: 'study' })
    const references = (aiv.passage?.reference || '').split('; ')
    for (const reference of references) {
      state.editionVerses[`ESV|${reference}`] = { text: `[1] ESV wording for ${reference}.` }
    }

    const esv = await buildStudyPacket('Tell me about Jesus', 'ESV', '', { mode: 'study' })

    // The ranking is untouched: same references, same order.
    expect(esv.passage?.reference).toBe(aiv.passage?.reference)
    expect(esv.passage?.version).toBe('ESV')
    expect(esv.note).toBe(aiv.note)
    // The verse-number marker the ESV API includes is not part of the text.
    expect(esv.passage?.text).not.toContain('[1]')
    for (const reference of references) {
      expect(esv.passage?.text).toContain(`${reference} ESV wording for ${reference}.`)
    }
    expect(state.getVerseCalls).toHaveLength(references.length)
    expect(esv.passage?.aivFallbackVerses).toBeUndefined()
    expect(esv.passage?.mixedVersion).toBeUndefined()
  })

  it('falls back to the AIV text for a verse the edition cannot supply, and marks it', async () => {
    const aiv = await buildStudyPacket('Tell me about Jesus', 'AIV', '', { mode: 'study' })
    const references = (aiv.passage?.reference || '').split('; ')
    const missing = references[1]!
    for (const reference of references) {
      if (reference !== missing) {
        state.editionVerses[`ESV|${reference}`] = { text: `ESV wording for ${reference}.` }
      }
    }

    const esv = await buildStudyPacket('Tell me about Jesus', 'ESV', '', { mode: 'study' })
    const aivLine = (aiv.passage?.text || '')
      .split('\n')
      .find((line) => line.startsWith(`${missing} `))

    // The reference list is unchanged; only the one verse that failed keeps
    // the AIV words, and the packet says which verse that was.
    expect(esv.passage?.reference).toBe(aiv.passage?.reference)
    expect(esv.passage?.aivFallbackVerses).toEqual([missing])
    expect(esv.passage?.mixedVersion).toBe(true)
    expect(esv.passage?.version).toBe('ESV')
    expect(esv.passage?.text).toContain(aivLine ?? `${missing} `)
  })

  it('treats a silent edition swap as a failed re-read, not as the chosen edition', async () => {
    const aiv = await buildStudyPacket('Tell me about Jesus', 'AIV', '', { mode: 'study' })
    const references = (aiv.passage?.reference || '').split('; ')
    // `getVerse('…', 'ESV')` answers WEB when the ESV provider fails. That is
    // not ESV wording, so it must never be displayed under an ESV label.
    for (const reference of references) {
      state.editionVerses[`ESV|${reference}`] = { text: 'WEB wording', version: 'WEB' }
    }

    const esv = await buildStudyPacket('Tell me about Jesus', 'ESV', '', { mode: 'study' })

    expect(esv.passage?.aivFallbackVerses).toEqual(references)
    // Nothing was served in ESV, so the honest label is AIV, not a mix.
    expect(esv.passage?.version).toBe('AIV')
    expect(esv.passage?.mixedVersion).toBeUndefined()
    expect(esv.passage?.text).not.toContain('WEB wording')
  })

  it('issues no second read for AIV and adds no fallback fields', async () => {
    const packet = await buildStudyPacket('Tell me about Jesus', 'AIV', '', { mode: 'study' })
    expect(state.getVerseCalls).toHaveLength(0)
    expect(packet.passage?.version).toBe('AIV')
    expect(packet.passage?.aivFallbackVerses).toBeUndefined()
    expect(packet.passage?.mixedVersion).toBeUndefined()
  })
})

/**
 * The 2026-12-07 defect: a reader who quotes the stored text word-for-word got
 * eight verses that repeat one common noun, and the quoted verse was not among
 * them. The reason was that `life`, `good` and `world` are light words, so the
 * plan collapsed to the bare noun. The exact-quote arm reads the question's own
 * wording as a phrase, serves it only when the corpus prints it rarely (at most
 * `TOPIC_QUOTE_RARITY_CEILING` rows), and is the last arm tried.
 */
describe('a verbatim quotation serves the verse that prints it', () => {
  it('serves John 6:35 for “I am the bread of life” instead of the eight bread verses', async () => {
    state.verses = [
      VERSE(
        'John 6:35',
        'Jesus said to them, "I am the bread of life; whoever comes to me shall not hunger, and whoever believes in me shall never thirst."',
      ),
      VERSE(
        'Leviticus 22:11',
        'But if a priest buys a slave as his property with his money, that slave may eat of it.',
      ),
      VERSE(
        'John 6:58',
        'This is the bread that came down from heaven, not like the bread the fathers ate and died.',
      ),
    ]

    const packet = await buildStudyPacket('I am the bread of life', 'AIV', '', { mode: 'study' })

    // The quoted verse, not the eight that print `bread`.
    expect(packet.passage?.reference).toBe('John 6:35')
    expect(packet.passage?.text).toContain('I am the bread of life')
    // The note is reader-facing and claims only what an exact match supports.
    expect(packet.note).toBe('The passage is John 6:35, which prints the words you quoted.')
  })

  it('does not force a paraphrase to fit the stored text', async () => {
    // The corpus prints "I am the *true* vine" at John 15:1, so the literal
    // phrase "I am the vine" matches no row here. The arm must fall through to
    // today's ranking rather than substitute the nearby verse.
    state.verses = [
      VERSE('John 15:1', 'I am the true vine, and my Father is the vinedresser.'),
      VERSE(
        'Ezekiel 15:6',
        'Therefore thus says the Lord GOD: Like the wood of the vine among the trees of the forest.',
      ),
    ]

    const packet = await buildStudyPacket('I am the vine', 'AIV', '', { mode: 'study' })

    expect(packet.note).toBe('These are the verses in Scripture that match for vine.')
    expect(packet.passage?.text).toContain('John 15:1')
  })

  it('leaves a phrase the corpus prints too often to the ranked topical path', async () => {
    // Seven stored rows print `find rest`, which is guard 4's measurement. A
    // ceiling of 5 keeps the arm off it, and a ceiling of 7 would not.
    state.verses = [
      VERSE('Matthew 11:29', 'Take my yoke upon you, and you will find rest for your souls.'),
      VERSE('Ruth 1:9', 'May the LORD grant that you may find rest, each of you in the house of her husband.'),
      VERSE('Job 3:17', 'There the wicked cease from troubling, and there the weary find rest.'),
      VERSE('Proverbs 21:16', 'One who wanders from the way of understanding will find rest in the assembly of the dead.'),
      VERSE('Jeremiah 6:16', 'Ask for the ancient paths, and walk in them, and find rest for your souls.'),
      VERSE('Psalms 55:6', 'And I say, "Oh, that I had wings like a dove, that I might fly away and find rest."'),
      VERSE('Jeremiah 31:2', 'The people who survived the sword found grace in the wilderness; they shall find rest.'),
    ]

    const packet = await buildStudyPacket('find rest', 'AIV', '', { mode: 'study' })

    expect(packet.note).not.toContain('words you quoted')
    expect(packet.passage?.reference.split('; ')).toHaveLength(7)
  })

  it('re-reads the quoted verse in the reader’s edition, as the topic path does', async () => {
    state.verses = [
      VERSE('John 6:35', 'Jesus said to them, "I am the bread of life; whoever comes to me shall not hunger."'),
    ]
    state.editionVerses['ESV|John 6:35'] = { text: 'Jesus said to them, "I am the bread of life."' }

    const packet = await buildStudyPacket('I am the bread of life', 'ESV', '', { mode: 'study' })

    expect(packet.passage?.reference).toBe('John 6:35')
    expect(packet.passage?.version).toBe('ESV')
    expect(packet.passage?.text).toContain('I am the bread of life.')
    expect(packet.passage?.aivFallbackVerses).toBeUndefined()
    expect(state.getVerseCalls).toEqual([{ reference: 'John 6:35', version: 'ESV' }])
  })
})

/**
 * A cue word inside a quotation is not a word lookup.
 *
 * `quoteTopicPassage` used to refuse before it read whenever `hasLexicalCue`
 * matched, because a lookup's answer is the entry. That is a question-shape
 * test, not a claim about the text: `the word became flesh` prints John 1:14
 * and was refused, while `What does the bread of life mean?` prints a rare
 * phrase and must stay a lookup. The refusal now runs after the reads and only
 * for a question that asks what a word or phrase means.
 */
describe('a cue word does not refuse a quotation', () => {
  it('serves John 1:14 for “the word became flesh”', async () => {
    state.verses = [
      VERSE(
        'John 1:14',
        'And the Word became flesh and dwelt among us, and we have seen his glory, glory as of the only Son from the Father, full of grace and truth.',
      ),
      VERSE(
        '1 John 4:2',
        'By this you know the Spirit of God: every spirit that confesses that Jesus Christ has come in the flesh is from God.',
      ),
    ]

    const packet = await buildStudyPacket('the word became flesh', 'AIV', '', { mode: 'study' })

    expect(packet.passage?.reference).toBe('John 1:14')
    expect(packet.passage?.text).toContain('the Word became flesh')
    expect(packet.note).toBe('The passage is John 1:14, which prints the words you quoted.')
  })

  it('serves John 1:14 for the capitalised spelling, because case is folded', async () => {
    state.verses = [
      VERSE(
        'John 1:14',
        'And the Word became flesh and dwelt among us, and we have seen his glory.',
      ),
    ]

    const packet = await buildStudyPacket('the Word became flesh', 'AIV', '', { mode: 'study' })

    expect(packet.passage?.reference).toBe('John 1:14')
    expect(packet.note).toBe('The passage is John 1:14, which prints the words you quoted.')
  })

  it('reads the whole opening clause, not only its first words', async () => {
    state.verses = [
      VERSE(
        'John 1:1',
        'In the beginning was the Word, and the Word was with God, and the Word was God.',
      ),
    ]

    const packet = await buildStudyPacket('In the beginning was the Word', 'AIV', '', {
      mode: 'study',
    })

    expect(packet.passage?.reference).toBe('John 1:1')
    expect(packet.note).toBe('The passage is John 1:1, which prints the words you quoted.')
  })

  it('keeps a meaning question a lookup even when the phrase is rare', async () => {
    // `bread of life` is 2 stored rows, so the reads below confirm a genuine
    // quotation. The question asks what the phrase means, so the entry is the
    // answer and no passage may be served. This is the regression a careless
    // fix makes: without the lookup-shape discriminator this packet is
    // John 6:35.
    state.verses = [
      VERSE(
        'John 6:35',
        'Jesus said to them, "I am the bread of life; whoever comes to me shall not hunger."',
      ),
      VERSE('John 6:48', 'I am the bread of life.'),
    ]

    for (const question of ['What does the bread of life mean?', 'bread of life meaning']) {
      const packet = await buildStudyPacket(question, 'AIV', '', { mode: 'study' })
      expect(packet.passage, question).toBeNull()
      expect(packet.note ?? '', question).not.toContain('words you quoted')
    }
  })
})

/**
 * The 2026-12-07 audit recorded two quotations the arm still missed, both
 * because the stored text punctuates them: `Be still, and know that I am God`
 * and `I am the way, and the truth, and the life`. The read is literal, so the
 * comma made the phrase match nothing. The arm now folds punctuation in the
 * comparison and pre-filters on the phrase's content words, which are the words
 * the comma is not attached to.
 */
describe('a quotation the stored text punctuates', () => {
  it('serves Psalms 46:10 for “be still and know” rather than nothing', async () => {
    state.verses = [
      VERSE(
        'Psalms 46:10',
        '"Be still, and know that I am God; I will be exalted among the nations, I will be exalted in the earth!"',
      ),
      VERSE('Psalms 37:7', 'Be still before the LORD and wait patiently for him.'),
      VERSE(
        'Isaiah 18:4',
        'For thus the LORD said to me, "I will quietly look out from my dwelling, and I will be still."',
      ),
    ]

    const packet = await buildStudyPacket('be still and know', 'AIV', '', { mode: 'study' })

    // `be still` pre-filters the three rows; only this one prints the whole
    // comma-free phrase, and `be still` alone is a topic (7 stored rows).
    expect(packet.passage?.reference).toBe('Psalms 46:10')
    expect(packet.note).toBe('The passage is Psalms 46:10, which prints the words you quoted.')
  })

  it('serves John 14:6 for “I am the way and the truth and the life”', async () => {
    // Every content word is separated by `and the`, so there is no literal
    // two-word run to pre-filter on; the AND of `way`, `truth` and `life` is
    // the window, and the full comma-free phrase is the test.
    state.verses = [
      VERSE(
        'John 14:6',
        'Jesus said to him, "I am the way, and the truth, and the life. No one comes to the Father except through me."',
      ),
      VERSE(
        'John 18:37',
        'Then Pilate said to him, "So you are a king?" Jesus answered, "For this purpose I have come into the world, to bear witness to the truth."',
      ),
      VERSE(
        '1 John 2:21',
        'I write to you, not because you do not know the truth, but because you know it, and because no lie is of the truth.',
      ),
    ]

    const packet = await buildStudyPacket('I am the way and the truth and the life', 'AIV', '', {
      mode: 'study',
    })

    expect(packet.passage?.reference).toBe('John 14:6')
    expect(packet.note).toBe('The passage is John 14:6, which prints the words you quoted.')
  })

  it('does not turn a paraphrase into a quotation', async () => {
    // The corpus prints `the love of money is a root of all kinds of evils`,
    // so the reader's wording is contained by no row and the arm must fall
    // through. `all evil` is the widest content run in the question, and a
    // decoy row that prints it still does not print the reader's sentence.
    state.verses = [
      VERSE(
        '1 Timothy 6:10',
        'For the love of money is a root of all kinds of evils. It is through this craving that some have wandered away from the faith.',
      ),
      // A decoy, not corpus text: it prints the pre-filter's `all evil` and
      // must still be refused when the whole phrase is compared.
      VERSE('Proverbs 1:19', 'Greed is the root of all evil.'),
    ]

    const packet = await buildStudyPacket('money is the root of all evil', 'AIV', '', {
      mode: 'study',
    })

    expect(packet.note).not.toContain('words you quoted')
  })

  it('keeps “the truth shall set you free” on the ranked path', async () => {
    state.verses = [
      VERSE('John 8:32', 'And you will know the truth, and the truth will set you free.'),
    ]

    const packet = await buildStudyPacket('the truth shall set you free', 'AIV', '', {
      mode: 'study',
    })

    expect(packet.note).not.toContain('words you quoted')
  })
})

/**
 * The over-fire controls, pinned as packet tests because the JS comparison is
 * where a broader read could turn a topic into a false quotation.
 */
describe('the punctuated comparison does not over-fire', () => {
  it('still serves Psalms 23:1 for “the Lord is my shepherd”', async () => {
    state.verses = [
      VERSE('Psalms 23:1', 'The LORD is my shepherd; I shall not want.'),
      VERSE('John 10:11', 'I am the good shepherd. The good shepherd lays down his life for the sheep.'),
    ]

    const packet = await buildStudyPacket('the Lord is my shepherd', 'AIV', '', { mode: 'study' })

    expect(packet.passage?.reference).toBe('Psalms 23:1')
    expect(packet.note).toBe('The passage is Psalms 23:1, which prints the words you quoted.')
  })

  it('still serves the three rows that print “love your enemies”', async () => {
    state.verses = [
      VERSE('Matthew 5:44', 'But I say to you, love your enemies and pray for those who persecute you.'),
      VERSE('Luke 6:27', 'But I say to you who hear, love your enemies, do good to those who hate you.'),
      VERSE('Luke 6:35', 'But love your enemies, and do good, and lend, expecting nothing in return.'),
      VERSE('Proverbs 25:21', 'If your enemy is hungry, give him bread to eat.'),
    ]

    const packet = await buildStudyPacket('love your enemies', 'AIV', '', { mode: 'study' })

    expect(packet.passage?.reference).toBe('Matthew 5:44; Luke 6:27; Luke 6:35')
  })

  it('still serves Philippians 4:13 and Hebrews 6:10', async () => {
    state.verses = [
      VERSE('Philippians 4:13', 'I can do all things through him who strengthens me.'),
      VERSE('Hebrews 6:10', 'For God is not unjust so as to overlook your work and the love you have shown.'),
    ]

    const allThings = await buildStudyPacket('I can do all things', 'AIV', '', { mode: 'study' })
    expect(allThings.passage?.reference).toBe('Philippians 4:13')

    const unjust = await buildStudyPacket('God is not unjust', 'AIV', '', { mode: 'study' })
    expect(unjust.passage?.reference).toBe('Hebrews 6:10')
  })

  it('leaves “burnt offering” a topic even though the corpus prints the plural', async () => {
    // All six stored rows here print the singular `burnt offering` at a word
    // boundary, and one also prints the plural. A word-boundary comparison is
    // therefore not what refuses the phrase — the count is: six rows is over
    // the ceiling of five whatever the containment rule finds, and the packet
    // keeps its ranked answer. The corpus is the same shape (269 literal rows,
    // 191 word-boundary singular).
    state.verses = [
      VERSE('Exodus 29:42', 'It shall be a regular burnt offering throughout your generations.'),
      VERSE('Leviticus 1:3', 'If his offering is a burnt offering from the herd, he shall offer a male without blemish.'),
      VERSE('1 Samuel 13:9', 'Bring near to me the burnt offering and the peace offerings.'),
      VERSE('1 Chronicles 16:40', 'To offer up burnt offerings to the LORD upon the altar of burnt offering continually.'),
      VERSE('1 Chronicles 21:26', 'And David built there an altar to the LORD, and offered up burnt offering and peace offerings.'),
      VERSE('Numbers 29:13', 'You shall offer a burnt offering, a food offering, with a pleasing aroma to the LORD.'),
    ]

    const packet = await buildStudyPacket('burnt offering', 'AIV', '', { mode: 'study' })

    expect(packet.note).not.toContain('words you quoted')
    expect(packet.passage?.reference.split('; ')).toHaveLength(6)
  })
})

/**
 * The 2026-12-08 defect: `the son of man` was served five verses and told the
 * reader they print the words they quoted. Two of them print
 * `the son of Manasseh`, so the certification was false. Two rules fix it: the
 * comparison is word-boundary containment (a proper name is not the phrase),
 * and rarity is an exact count (204 stored rows is a topic, not a quotation,
 * however the six-row window happened to fall).
 */
describe('a substring is not a quotation', () => {
  it('does not serve the genealogies that print “son of Manasseh”', async () => {
    state.verses = [
      // The two false certifications, verbatim in shape.
      VERSE(
        '1 Kings 4:13',
        'Ben-geber, in Ramoth-gilead; he had the villages of Jair the son of Manasseh, which are in Gilead.',
      ),
      VERSE(
        '1 Chronicles 7:17',
        'The sons of Ulam were Bedan. These were the descendants of Gilead, son of Machir, son of Manasseh.',
      ),
      // Real occurrences of the phrase, so the fixture is not only negatives.
      VERSE(
        'Acts 7:56',
        'And he said, "Behold, I see the heavens opened, and the Son of Man standing at the right hand of God."',
      ),
      // Stored twice, as Daniel 7:13 is in the corpus: the duplicate is why a
      // six-row window answered with five rows and looked complete.
      VERSE(
        'Daniel 7:13',
        'I saw in the night visions, and behold, with the clouds of heaven there came one like a son of man.',
      ),
      VERSE(
        'Daniel 7:13',
        'I saw in the night visions, and behold, with the clouds of heaven there came one like a son of man.',
      ),
      VERSE(
        'Daniel 8:17',
        'So he came near where I stood. And when he came, I was frightened and fell on my face. But he said to me, "Understand, O son of man, that the vision is for the time of the end."',
      ),
      // Two more rows printing the phrase, so the count is over the ceiling.
      VERSE(
        'Matthew 12:32',
        'And whoever speaks a word against the Son of Man will be forgiven, but whoever speaks against the Holy Spirit will not be forgiven.',
      ),
      VERSE(
        'Mark 8:38',
        'For whoever is ashamed of me and of my words in this adulterous and sinful generation, of him will the Son of Man also be ashamed.',
      ),
      VERSE(
        'Luke 9:58',
        'And Jesus said to him, "The foxes have holes, and the birds of the sky have nests, but the Son of Man has nowhere to lay his head."',
      ),
      VERSE(
        'Luke 22:22',
        'For the Son of Man indeed goes as it has been determined, but woe to that man by whom he is betrayed.',
      ),
      VERSE(
        'Matthew 24:30',
        'And then the sign of the Son of Man will appear in the sky, and then all the tribes of the earth will mourn.',
      ),
      // Plain `the son of` genealogies: the arm also tries that prefix, and a
      // comparison read that a corpus of eight rows calls rare would fire on
      // the target row alone. In the corpus it is thousands of rows.
      VERSE('Exodus 6:23', 'Aaron took as his wife Elisheba, the daughter of Amminadab.'),
      VERSE('Numbers 3:32', 'Eleazar the son of Aaron the priest shall have charge of the oil.'),
      VERSE('Joshua 14:6', 'Caleb the son of Jephunneh the Kenizzite said to him.'),
      VERSE('Judges 4:6', 'Barak the son of Abinoam was summoned from Kedesh-naphtali.'),
    ]

    for (const question of ['the son of man', 'son of man']) {
      const packet = await buildStudyPacket(question, 'AIV', '', { mode: 'study' })
      expect(packet.passage, question).toBeNull()
      expect(packet.note ?? '', question).not.toContain('words you quoted')
    }
  })
})

/**
 * The pre-filter window is capped at 40 rows and the read is unordered, so a
 * window that returns its cap is the first page of a common query. It must not
 * be judged: the punctuation pass claimed such a window "can only fall through
 * to ranking; it cannot fire", which the 2026-12-08 measurement showed false.
 * Here the cap is exactly what stops it.
 */
describe('a pre-filter read at its cap refuses to fire', () => {
  it('falls through when the punctuated window is truncated', async () => {
    // Forty rows print the pre-filter's `be still` (the cap), and forty more
    // print the `still` + `know` pair, all of them decoys except Psalms 46:10.
    // Under a plain containment rule the first candidate would fire on that
    // one row; a truncated window may not be judged at all.
    state.verses = [
      VERSE(
        'Psalms 46:10',
        '"Be still, and know that I am God; I will be exalted among the nations, I will be exalted in the earth!"',
      ),
      ...Array.from({ length: 39 }, (_, index) =>
        VERSE(
          `Psalms ${index + 1}:1`,
          'Be still before the LORD and wait patiently for him.',
        ),
      ),
      ...Array.from({ length: 40 }, (_, index) =>
        VERSE(
          `Psalms ${index + 60}:1`,
          'The hills are still and the valleys know your name.',
        ),
      ),
    ]

    const packet = await buildStudyPacket('be still and know', 'AIV', '', { mode: 'study' })

    expect(packet.passage).toBeNull()
    expect(packet.note ?? '').not.toContain('words you quoted')
  })
})

/**
 * The 2026-12-08 defect: `Tell me about God`, `the son of God` and `the word of
 * God` returned `null`. Term selection was the whole cause — `god` is three
 * letters, so `isTopicTerm` drops it; `word` is a stop word; `of`, `the`,
 * `about`, `tell` and `me` are glue, function or light words — so the plan was
 * empty and the packet had nothing to pack. The fix is a last resort, not a
 * word-list entry: `lastResortSubject` names a dropped divine title only when
 * `loadTopicPassage` has an empty plan **and** every existing arm has missed,
 * so a question with a term keeps its exact plan by construction.
 *
 * `son` is measured and refused. A `son` plan for `the son of man` served
 * `Exodus 1:22; 1 Chronicles 15:15; 1 Samuel 14:1; Genesis 21:3; Mark 2:14; …`
 * — genealogies and narrative mentions — and that packet must not be handed to
 * a reader asking about the Son of Man. `TOPIC_LAST_RESORT_SUBJECTS` and the
 * `son` refusals below pin that decision as data, so adding `son` fails here
 * rather than in production.
 */
describe('a question whose only subject is a dropped divine name', () => {
  // `God` at a word boundary, twice, with nothing else that could be a term.
  const godRows = () => [
    VERSE(
      'Deuteronomy 10:17',
      'For the LORD your God is God of gods and Lord of lords, the great, the mighty, and the awesome God.',
    ),
    VERSE('Job 36:26', 'Behold, God is great beyond our knowing, and the number of his years is unsearchable.'),
  ]
  // A genealogy and a birth narrative: the rows a `son` packet returns and a
  // `god` packet must never return.
  const sonRows = () => [
    VERSE('Mark 2:14', 'And as he passed by, he saw Levi the son of Alphaeus sitting at the tax booth.'),
    VERSE('Genesis 21:3', 'And Abraham called the name of his son who was born to him, whom Sarah bore him, Isaac.'),
  ]

  it('holds the names as data, with son measured and refused', () => {
    expect(TOPIC_LAST_RESORT_SUBJECTS).toEqual(['god'])
    expect(lastResortSubject('Tell me about God')).toBe('god')
    // `the son of God` prints both dropped names; god is the safer anchor.
    expect(lastResortSubject('the son of God')).toBe('god')
    expect(lastResortSubject('the word of God')).toBe('god')
    expect(lastResortSubject('Tell me about God’s faithfulness')).toBe('god')
    // `son` alone is a genealogy sweep, so these stay a truthful miss.
    expect(lastResortSubject('the son of man')).toBeNull()
    expect(lastResortSubject('Tell me about the son')).toBeNull()
    // A name the selector already admits is not a last resort.
    expect(lastResortSubject('Tell me about Jesus')).toBeNull()
    expect(lastResortSubject('Tell me about the Lord')).toBeNull()
    // The fallback is a last resort, not a plan: the plan builder is untouched.
    expect(topicQueries('Tell me about God')).toEqual([])
    expect(topicQueries('the son of God')).toEqual([])
    expect(topicQueries('Who is God?')).toEqual([])
  })

  it('refuses a last-resort name when the question asks what a word means', () => {
    // A meaning question's answer is the entry, not a passage; this is the
    // same discriminator the exact-quote arm applies after its reads.
    expect(lastResortSubject('What does the word god mean?')).toBeNull()
    expect(lastResortSubject('the definition of god')).toBeNull()
    expect(lastResortSubject('the word for god in Hebrew')).toBeNull()
  })

  it('serves the god packet for “Tell me about God”', async () => {
    state.verses = [...godRows(), ...sonRows()]

    const packet = await buildStudyPacket('Tell me about God', 'AIV', '', { mode: 'study' })

    expect((packet.passage?.reference || '').split('; ').sort()).toEqual(['Deuteronomy 10:17', 'Job 36:26'])
    // The note is the ranked path's own reader-facing sentence, and it names
    // the anchor the packet was actually built from.
    expect(packet.note).toBe('These are the verses in Scripture that match for god.')
  })

  it('anchors “the son of God” on god, not on the son rows', async () => {
    state.verses = [...godRows(), ...sonRows()]

    const packet = await buildStudyPacket('the son of God', 'AIV', '', { mode: 'study' })

    expect(packet.note).toBe('These are the verses in Scripture that match for god.')
    expect(packet.passage?.reference).toContain('Deuteronomy 10:17')
    expect(packet.passage?.reference).not.toContain('Mark 2:14')
    expect(packet.passage?.reference).not.toContain('Genesis 21:3')
  })

  it('serves “the word of God” although word is a lexical cue', async () => {
    // `topicQueryPlan` refuses a cue question before the plan exists, which is
    // right for `What does the word god mean?` and wrong for this subject
    // phrase. The last resort is reached after the cue refusal's own arms, so
    // the cue gate itself is not widened.
    state.verses = [...godRows(), ...sonRows()]

    const packet = await buildStudyPacket('the word of God', 'AIV', '', { mode: 'study' })

    expect((packet.passage?.reference || '').split('; ').sort()).toEqual(['Deuteronomy 10:17', 'Job 36:26'])
    expect(packet.note).toBe('These are the verses in Scripture that match for god.')
  })

  it('leaves “the son of man” a truthful miss', async () => {
    state.verses = [
      ...sonRows(),
      VERSE(
        'Exodus 1:22',
        'Then Pharaoh commanded all his people, "Every son that is born to the Hebrews you shall cast into the Nile."',
      ),
    ]

    for (const question of ['the son of man', 'son of man', 'Tell me about the son']) {
      const packet = await buildStudyPacket(question, 'AIV', '', { mode: 'study' })
      expect(packet.passage, question).toBeNull()
      expect(packet.note ?? '', question).not.toContain('match for son')
    }
  })

  it('does not replace a plan the selector already has', async () => {
    // `Does God love me?` plans `love`; the fallback is only for an empty plan,
    // so the packet is the love packet even though the corpus prints `god`.
    state.verses = [
      ...godRows(),
      VERSE(
        '1 John 4:7',
        'Beloved, let us love one another, for love is from God, and whoever loves has been born of God and knows God.',
      ),
    ]

    const packet = await buildStudyPacket('Does God love me?', 'AIV', '', { mode: 'study' })

    expect(packet.note).toBe('These are the verses in Scripture that match for love.')
    expect(packet.passage?.reference).toBe('1 John 4:7')
  })

  it('leaves the exact-quote arm first for “Who is God?”', async () => {
    // The fallback runs after the quote arm, so a verse that prints the
    // question's own rare phrase is still served as the quotation and the
    // `god` mentions sweep never replaces it.
    state.verses = [
      ...godRows(),
      ...sonRows(),
      VERSE('2 Samuel 22:32', 'For who is God, but the LORD? And who is a rock, except our God?'),
    ]

    const packet = await buildStudyPacket('Who is God?', 'AIV', '', { mode: 'study' })

    expect(packet.passage?.reference).toBe('2 Samuel 22:32')
    expect(packet.note).toBe('The passage is 2 Samuel 22:32, which prints the words you quoted.')
  })

  it('leaves a named-subject plan untouched even when god is present', async () => {
    // Guard 3's shape: `jesus` is a term, so the fallback code is never
    // reached and the god rows are not candidates.
    state.verses = [
      ...godRows(),
      VERSE('Mark 10:21', 'And Jesus, looking at him, loved him, and said to him, "You lack one thing."'),
    ]

    const packet = await buildStudyPacket('Tell me about Jesus', 'AIV', '', { mode: 'study' })

    expect(packet.note).toBe('These are the verses in Scripture that match for jesus.')
    expect(packet.passage?.reference).toBe('Mark 10:21')
  })
})

describe('the qualifier is part of the subject', () => {
  // Twelve rows that print the collocation, so the phrase clears
  // `TOPIC_COLLOCATION_FLOOR`; each names a narrative kingdom as well, which is
  // what the bare-head plan used to serve.
  const kingdomRows = () =>
    [
      'John 3:3',
      'Acts 28:31',
      'Luke 7:28',
      'Mark 1:15',
      'Mark 9:1',
      'John 3:5',
      'Matthew 12:28',
      'Luke 11:20',
      'Romans 14:17',
      '1 Corinthians 4:20',
      '1 Corinthians 6:9',
      'Galatians 5:21',
    ].map((reference) => VERSE(reference, 'He taught them about the kingdom of God and its righteousness.'))

  it('recognises the measured shapes and refuses the rest as data', () => {
    // The five `of <name>` qualifiers, on an admitted head.
    expect(topicCollocation('the kingdom of God')).toMatchObject({
      head: 'kingdom',
      qualifier: 'god',
      terms: ['kingdom', 'god'],
      phrase: 'kingdom of god',
    })
    expect(topicCollocation('the house of Israel')?.terms).toEqual(['house', 'israel'])
    expect(topicCollocation('the love of the Lord')?.phrase).toBe('love of the lord')
    expect(topicCollocation('the grace of the Spirit')?.terms).toEqual(['grace', 'spirit'])
    // The possessive spells the same collocation; the corpus prints the
    // genitive, so that is the phrase the floor is measured on.
    expect(topicCollocation('God’s love')).toMatchObject({
      head: 'love',
      qualifier: 'god',
      phrase: 'love of god',
    })
    expect(topicCollocation("God's grace")?.terms).toEqual(['grace', 'god'])
    // A possessive whose head is not admitted is not a collocation either.
    expect(topicCollocation("the Lord's prayer")).toBeNull()

    // A head the corpus turns into a co-occurrence sweep is not admitted.
    expect(topicCollocation('the day of the Lord')).toBeNull()
    expect(topicCollocation('the will of God')).toBeNull()
    // A qualifier outside the measured five is not a collocation.
    expect(topicCollocation('the son of man')).toBeNull()
    expect(topicCollocation('the kingdom of heaven')).toBeNull()
    // No shape at all.
    expect(topicCollocation('the Holy Spirit')).toBeNull()
    expect(topicCollocation('How can I find rest?')).toBeNull()
    expect(topicCollocation('burnt offering')).toBeNull()
  })

  it('reads the two content words ANDed and never serves the bare-head kingdom', async () => {
    state.verses = [
      ...kingdomRows(),
      // Prints `kingdom` and not `god`: the row the defect served.
      VERSE('1 Kings 2:15', 'You know that the kingdom was mine, and that all Israel set their faces on me.'),
      // Prints `god` and not `kingdom`.
      VERSE('Job 36:26', 'Behold, God is great beyond our knowing, and the number of his years is unsearchable.'),
    ]

    const packet = await buildStudyPacket('the kingdom of God', 'AIV', '', { mode: 'study' })
    const references = (packet.passage?.reference || '').split('; ')

    expect(references).not.toContain('1 Kings 2:15')
    expect(references).not.toContain('Job 36:26')
    expect(references).toHaveLength(8)
    expect(packet.note).toBe('These are the verses in Scripture that match for kingdom and god.')
  })

  it('falls through to the bare-head plan when the corpus barely prints the phrase', async () => {
    // Ten rows: one short of the floor, so the arm must not fire even though
    // the shape is recognised.
    state.verses = [
      ...kingdomRows().slice(0, 10),
      VERSE('1 Kings 2:15', 'You know that the kingdom was mine, and that all Israel set their faces on me.'),
    ]
    expect(topicCollocation('the kingdom of God')).not.toBeNull()

    const packet = await buildStudyPacket('the kingdom of God', 'AIV', '', { mode: 'study' })

    expect(packet.note).toBe('These are the verses in Scripture that match for kingdom.')
  })

  it('does not invent a plan for a head the selector drops', async () => {
    // `word of God` is printed 22 times here, but `word` is a stop word and
    // `god` is three letters, so the plan is empty and this arm has nothing to
    // narrow — `topicCollocation` stays null. The *linking-phrase* arm reads
    // the phrase at `TOPIC_PHRASE_FLOOR` instead (2026-12-13), which is why the
    // packet below is the phrase and no longer the bare `god` sweep.
    state.verses = [
      ...Array.from({ length: 20 }, (_, index) =>
        VERSE(`Hebrews 4:${index + 1}`, 'The word of God is living and active and sharper than any two-edged sword.'),
      ),
      VERSE('Deuteronomy 10:17', 'For the LORD your God is God of gods and Lord of lords, the great God.'),
    ]
    expect(topicQueries('the word of God')).toEqual([])
    expect(topicCollocation('the word of God')).toBeNull()

    const packet = await buildStudyPacket('the word of God', 'AIV', '', { mode: 'study' })

    expect(packet.note).toBe('These are the verses in Scripture that match for word of god.')
  })

  it('gates the possessive on the genitive the corpus prints', async () => {
    state.verses = [
      ...Array.from({ length: 12 }, (_, index) =>
        VERSE(`Romans 5:${index + 1}`, 'The love of God has been poured into our hearts through the Spirit.'),
      ),
      // A `love` verse with no `god`: what the bare-head plan served.
      VERSE('Proverbs 17:17', 'A friend loves at all times, and a brother is born for adversity.'),
    ]

    const packet = await buildStudyPacket('God’s love', 'AIV', '', { mode: 'study' })

    expect((packet.passage?.reference || '').split('; ')).not.toContain('Proverbs 17:17')
    expect(packet.note).toBe('These are the verses in Scripture that match for love and god.')
  })
})

describe('a linking phrase the bare head serves badly', () => {
  // The 2026-12-08 defect: `the kingdom of heaven` planned the bare head
  // `kingdom` and served eight verses about narrative kingdoms. `heaven` cannot
  // be a collocation qualifier — the ANDed `kingdom` + `heaven` packet measured
  // 2 of 8 about the kingdom of heaven, because the Old Testament pairs
  // "kingdoms of the earth" with "heaven and earth" — so the phrase is read as
  // a phrase at `TOPIC_PHRASE_FLOOR` instead.
  //
  // Eleven rows print the phrase, one more than the floor; every one is about
  // the kingdom of heaven. The decoys print `kingdom` and `heaven` in
  // unrelated senses, and are exactly what the bare-head plan served.
  const phraseRows = () =>
    [
      'Matthew 3:2',
      'Matthew 4:17',
      'Matthew 5:3',
      'Matthew 5:10',
      'Matthew 5:19',
      'Matthew 5:20',
      'Matthew 7:21',
      'Matthew 8:11',
      'Matthew 10:7',
      'Matthew 11:11',
      'Matthew 11:12',
    ].map((reference) =>
      VERSE(
        reference,
        'Jesus said, “The kingdom of heaven is at hand; repent and believe the gospel.”',
      ),
    )
  const decoyRows = () => [
    VERSE(
      '2 Chronicles 2:12',
      'Blessed be the LORD God of Israel, who made heaven and earth and gave David a kingdom.',
    ),
    VERSE(
      'Daniel 11:4',
      'His kingdom shall be broken and divided toward the four winds of heaven.',
    ),
  ]

  it('recognises the linking shape and refuses the rest as data', () => {
    expect(topicLinkingPhrase('the kingdom of heaven', ['kingdom', 'heaven'])).toBe(
      'kingdom of heaven',
    )
    expect(
      topicLinkingPhrase('What does the Bible say about the kingdom of heaven?', [
        'kingdom',
        'heaven',
      ]),
    ).toBe('kingdom of heaven')
    // The article may sit between the link and the name.
    expect(topicLinkingPhrase('the kingdom of the heavens', ['kingdom', 'heavens'])).toBe(
      'kingdom of the heavens',
    )
    // A run of two terms with no linking word is `topicPhrase`'s shape, not
    // this one: it is already read as a phrase by the plan.
    expect(topicLinkingPhrase('the Holy Spirit', ['holy', 'spirit'])).toBeNull()
    // One subject word is not a phrase.
    expect(topicLinkingPhrase('the kingdom of heaven', ['kingdom'])).toBeNull()
    // `from` is not a link, and the question's own subject (`satan`) is
    // outside the run, so the shape is refused twice over.
    expect(
      topicLinkingPhrase('Why was Satan cast down from heaven?', [
        'satan',
        'cast',
        'down',
        'heaven',
      ]),
    ).toBeNull()
    // A question that names another subject keeps its plan.
    expect(topicLinkingPhrase('the kingdom of heaven and anxiety', ['anxiety', 'kingdom'])).toBeNull()
  })

  it('serves the verses that print the phrase', async () => {
    state.verses = [...phraseRows(), ...decoyRows()]

    const packet = await buildStudyPacket('the kingdom of heaven', 'AIV', '', { mode: 'study' })
    const references = (packet.passage?.reference || '').split('; ')

    expect(references).toHaveLength(8)
    expect(references).not.toContain('2 Chronicles 2:12')
    expect(references).not.toContain('Daniel 11:4')
    expect(packet.note).toBe('These are the verses in Scripture that match for kingdom of heaven.')
  })

  it('falls through to the bare head when the corpus barely prints the phrase', async () => {
    // Ten rows: one short of the floor, so the arm must not fire even though
    // the shape is recognised.
    state.verses = [...phraseRows().slice(0, 10), ...decoyRows()]

    const packet = await buildStudyPacket('the kingdom of heaven', 'AIV', '', { mode: 'study' })
    const references = (packet.passage?.reference || '').split('; ')

    expect(packet.note).toBe('These are the verses in Scripture that match for kingdom.')
    expect(references).toContain('2 Chronicles 2:12')
  })

  it('keeps the plan when another subject is named beside the phrase', async () => {
    state.verses = [...phraseRows(), ...decoyRows()]

    const packet = await buildStudyPacket('the kingdom of heaven and anxiety', 'AIV', '', {
      mode: 'study',
    })

    expect(packet.note).toBe('These are the verses in Scripture that match for kingdom.')
  })

  it('does not read a cast-down-from-heaven question as a phrase', async () => {
    // Twelve rows print a contiguous run the reader might have meant, but the
    // run has no linking word and the question's subject is `satan`. The arm
    // must leave the satan packet alone.
    state.verses = [
      VERSE('Luke 10:18', 'I saw Satan fall like lightning from heaven.'),
      VERSE('Revelation 12:9', 'The great dragon was thrown down, that ancient serpent, who is called the devil and Satan.'),
      ...Array.from({ length: 12 }, (_, index) =>
        VERSE(
          `Special ${index + 1}:1`,
          'The dragon was cast down from heaven with all his angels, and the accuser fell.',
        ),
      ),
    ]

    const packet = await buildStudyPacket('Why was Satan cast down from heaven?', 'AIV', '', {
      mode: 'study',
    })
    const references = (packet.passage?.reference || '').split('; ')

    expect(packet.note).toBe('These are the verses in Scripture that match for satan.')
    expect(references).toContain('Luke 10:18')
    expect(references.every((reference) => !reference.startsWith('Special'))).toBe(true)
  })
})

describe('a phrase whose head term selection drops', () => {
  // The 2026-12-13 defect: `the word of God` and `the son of God` each planned
  // no term at all — `word` is in the lexicon selector's `STOP_WORDS`, and
  // `god`/`son` are three letters, under `isTopicTerm`'s length cut — so both
  // fell to `lastResortSubject('god')` and served the identical packet of eight
  // verses that print *god* in any sense. The linking-phrase arm already reads
  // `<head> of [the] <name>`, but it was given the plan's terms, which were
  // none, and the two-term rule could never be met. An empty plan now supplies
  // its own phrase words (`linkingPhraseTerms`), and the plan does not move.
  //
  // Eleven rows print each phrase, one more than `TOPIC_PHRASE_FLOOR`. The
  // decoys print only the bare name and are exactly what the fallback served.
  const wordOfGodRefs = [
    'Acts 17:13',
    'Hebrews 13:7',
    '1 Kings 12:22',
    '1 Chronicles 17:3',
    'Luke 3:2',
    'Mark 7:13',
    'John 10:35',
    'Romans 9:6',
    '1 Samuel 9:27',
    'Jeremiah 1:2',
    'Ezekiel 1:3',
    '2 Kings 20:4',
  ]
  const sonOfGodRefs = [
    'Luke 1:35',
    'Matthew 27:40',
    'Romans 1:4',
    'John 10:36',
    'Mark 15:39',
    'John 1:34',
    'Acts 9:20',
    'Hebrews 4:14',
    '1 John 4:15',
    'Galatians 2:20',
    'Revelation 2:18',
    'Matthew 4:3',
  ]
  const phraseRows = (references: readonly string[], phrase: string) =>
    references.map((reference) =>
      VERSE(reference, `And the passage says that ${phrase} was proclaimed there, and ${phrase} came to the prophet in that place.`),
    )
  const godDecoys = () => [
    VERSE('Genesis 6:2', 'The sons of God saw that the daughters of man were attractive.'),
    VERSE('Job 1:6', 'Now there was a day when the sons of God came to present themselves before the LORD.'),
  ]

  it('recognises the phrase and refuses a non-name qualifier as data', () => {
    // The arm's own terms for these questions: the dropped heads plus the
    // collocation names. Pinned because the packet below depends on it.
    expect(topicLinkingPhrase('the word of God', ['word', 'god'])).toBe('word of god')
    expect(topicLinkingPhrase('the son of God', ['son', 'god'])).toBe('son of god')
    // `man` is not a name the collocation arm admits, so the run has one
    // eligible end: `the son of man` stays the truthful miss it was.
    expect(topicLinkingPhrase('the son of man', ['son'])).toBeNull()
    // The query plan itself is untouched by this arm.
    expect(topicQueries('the word of God')).toEqual([])
    expect(topicQueries('the son of God')).toEqual([])
  })

  it('serves the verses that print “the word of God”', async () => {
    state.verses = [...phraseRows(wordOfGodRefs, 'the word of God'), ...godDecoys()]

    const packet = await buildStudyPacket('the word of God', 'AIV', '', { mode: 'study' })
    const references = (packet.passage?.reference || '').split('; ')

    expect(references).toHaveLength(8)
    expect(references).not.toContain('Genesis 6:2')
    expect(references).not.toContain('Job 1:6')
    expect(packet.note).toBe('These are the verses in Scripture that match for word of god.')
    expect(packet.note).not.toContain('match for god.')
  })

  it('serves the verses that print “the son of God”', async () => {
    state.verses = [...phraseRows(sonOfGodRefs, 'the Son of God'), ...godDecoys()]

    const packet = await buildStudyPacket('the son of God', 'AIV', '', { mode: 'study' })
    const references = (packet.passage?.reference || '').split('; ')

    expect(references).toHaveLength(8)
    expect(references).not.toContain('Genesis 6:2')
    expect(packet.note).toBe('These are the verses in Scripture that match for son of god.')
  })

  it('falls back to the bare name when the corpus barely prints the phrase', async () => {
    // Ten rows: one short of the floor, so the arm must not fire even though
    // the shape is recognised, and the last-resort name answers as before.
    state.verses = [...phraseRows(wordOfGodRefs.slice(0, 10), 'the word of God'), ...godDecoys()]

    const packet = await buildStudyPacket('the word of God', 'AIV', '', { mode: 'study' })

    expect(packet.note).toBe('These are the verses in Scripture that match for god.')
  })

  it('leaves “the son of man” a truthful miss however often it is printed', async () => {
    // Twelve rows print `son of man`, more than the floor, so only the run's
    // one eligible end keeps the arm from firing.
    state.verses = [...phraseRows(sonOfGodRefs, 'the Son of Man'), ...godDecoys()]

    const packet = await buildStudyPacket('the son of man', 'AIV', '', { mode: 'study' })

    expect(packet.passage).toBeNull()
    expect(packet.note ?? '').not.toContain('match for son')
  })
})

describe('a phrase whose plan keeps only its name end', () => {
  // The residual f9b1eba recorded: `the day of the Lord` planned `lord` alone —
  // `day` is three letters, under `isTopicTerm`'s length cut — so the plan was
  // non-empty and the empty-plan branch never asked the linking-phrase arm.
  // Asked with the plan's own term, the arm has one eligible end and refuses,
  // so the packet was eight verses that print *lord* in any sense. When the
  // plan's terms are exactly the run's name end, it now adds the head from the
  // question (`TOPIC_PHRASE_TAIL_HEADS`) and reads the phrase; the rule is
  // structural, so a plan that keeps the head or names another subject does
  // not move, and `man` stays refused.
  const dayRefs = [
    'Zephaniah 2:2',
    '1 Thessalonians 5:2',
    '2 Peter 3:10',
    'Amos 5:18',
    'Ezekiel 30:3',
    'Isaiah 13:9',
    'Joel 1:15',
    'Obadiah 1:15',
    'Zephaniah 1:14',
    'Isaiah 2:12',
    'Joel 2:1',
    'Zephaniah 1:7',
  ]
  const lawRefs = [
    'Luke 2:23',
    '1 Chronicles 16:40',
    'Ezra 7:10',
    '2 Chronicles 17:9',
    'Jeremiah 8:8',
    'Amos 2:4',
    'Psalms 1:2',
    '2 Chronicles 31:4',
    '2 Kings 23:25',
    'Deuteronomy 17:18',
    'Nehemiah 8:8',
    '2 Chronicles 34:14',
  ]
  const dayRows = (refs: readonly string[] = dayRefs) =>
    refs.map((reference) =>
      VERSE(
        reference,
        'Alas, for the day of the LORD is near, and as destruction from the Almighty it comes.',
      ),
    )
  const lawRows = (refs: readonly string[] = lawRefs) =>
    refs.map((reference) =>
      VERSE(
        reference,
        'And they did according to all that is written in the law of the LORD, which Moses commanded.',
      ),
    )
  const lordDecoys = () => [
    VERSE(
      'Judges 13:3',
      'And the angel of the LORD appeared to the woman and said to her, “Behold, you are barren.”',
    ),
    VERSE(
      'Matthew 2:19',
      'But when Herod died, behold, an angel of the Lord appeared in a dream to Joseph in Egypt.',
    ),
  ]

  it('keeps the plan and adds no term, so the question is still searched for `lord`', () => {
    expect(topicQueries('the day of the Lord')).toEqual(['lord'])
    expect(topicQueries('the law of the Lord')).toEqual(['lord'])
    // The collocation the law question *used* to take still recognises the
    // shape; the tail arm is what now outranks it.
    expect(topicCollocation('the law of the Lord')).not.toBeNull()
  })

  it('serves “the day of the Lord” as a phrase', async () => {
    state.verses = [...dayRows(), ...lordDecoys()]

    const packet = await buildStudyPacket('the day of the Lord', 'AIV', '', { mode: 'study' })
    const references = (packet.passage?.reference || '').split('; ')

    expect(references).toHaveLength(8)
    expect(references).not.toContain('Judges 13:3')
    expect(references).not.toContain('Matthew 2:19')
    expect(packet.note).toBe('These are the verses in Scripture that match for day of the lord.')
  })

  it('serves “the law of the Lord” as a phrase, not the ANDed collocation', async () => {
    state.verses = [...lawRows(), ...lordDecoys()]

    const packet = await buildStudyPacket('the law of the Lord', 'AIV', '', { mode: 'study' })
    const references = (packet.passage?.reference || '').split('; ')

    expect(references).toHaveLength(8)
    expect(references).not.toContain('Judges 13:3')
    expect(packet.note).toBe('These are the verses in Scripture that match for law of the lord.')
    expect(packet.note).not.toContain('law and lord')
  })

  it('falls through to the bare term when the corpus barely prints the phrase', async () => {
    // Ten rows: one short of the floor, so the arm must not fire and the plan's
    // own `lord` packet answers as before.
    state.verses = [...dayRows(dayRefs.slice(0, 10)), ...lordDecoys()]

    const packet = await buildStudyPacket('the day of the Lord', 'AIV', '', { mode: 'study' })

    expect(packet.note).toBe('These are the verses in Scripture that match for lord.')
  })

  it('does not add the head when the plan keeps it', async () => {
    // `the house of the Lord` plans `house` and `lord`, so the plan is not the
    // run's tail; the collocation arm keeps it.
    state.verses = [
      ...Array.from({ length: 12 }, (_, index) =>
        VERSE(
          `1 Kings ${index + 1}:1`,
          'And they brought the ark into the house of the LORD and set it in its place.',
        ),
      ),
      ...lordDecoys(),
    ]

    const packet = await buildStudyPacket('the house of the Lord', 'AIV', '', { mode: 'study' })

    expect(packet.note).toBe('These are the verses in Scripture that match for house and lord.')
  })

  it('does not add the head when another subject is named beside the phrase', async () => {
    state.verses = [
      ...dayRows(),
      VERSE('Matthew 5:3', 'Blessed are the poor in spirit, for theirs is the kingdom of heaven.'),
      ...lordDecoys(),
    ]

    const packet = await buildStudyPacket('the day of the Lord and the kingdom', 'AIV', '', {
      mode: 'study',
    })

    expect(topicQueries('the day of the Lord and the kingdom')).toEqual(['kingdom', 'lord'])
    expect(packet.note).toBe('These are the verses in Scripture that match for kingdom.')
  })

  it('does not read a name the qualifier set refuses', async () => {
    // `the day of Pentecost` has no admitted name end, so no run is
    // recognised even though `day` is now a tail head.
    state.verses = [
      ...Array.from({ length: 12 }, (_, index) =>
        VERSE(
          `Acts ${index + 1}:1`,
          'And when the day of Pentecost arrived, they were all together in one place.',
        ),
      ),
      ...dayRows(),
    ]

    const packet = await buildStudyPacket('the day of Pentecost', 'AIV', '', { mode: 'study' })

    expect(packet.note).toBe('These are the verses in Scripture that match for pentecost.')
  })
})

describe('a term is not matched inside a hyphenated word', () => {
  // The 2026-12-08 defect: `the law of the Lord` plans the collocation
  // `law` AND `lord`, and the stored read's `ilike '%law%'` also matches the
  // hyphenated compounds `sons-in-law`, `daughter-in-law` and `father-in-law`.
  // Genesis 19:14 is about Lot's sons-in-law, not about the Law, and it was
  // served third in an otherwise lawful packet. The topic path now requires
  // every term to begin at a word start; a hyphen is part of a word.
  const lawRows = () =>
    [
      'Daniel 9:13',
      'Deuteronomy 31:26',
      'Exodus 20:1',
      'Ezekiel 20:11',
      'Isaiah 8:16',
      'Jeremiah 9:13',
      'Joshua 8:31',
      'Judges 2:1',
      'Leviticus 6:25',
      'Numbers 5:30',
      'Proverbs 28:4',
      'Psalms 1:2',
    ].map((reference) =>
      VERSE(
        reference,
        'And the children of Israel did according to all that is written in the law of the LORD, which Moses commanded them on that day in the wilderness.',
      ),
    )

  it('keeps a plural a word start and refuses a left-hyphen join', () => {
    // Right-hand inflection stays: the term begins the word.
    expect(termStartsAtWord('He rules over the kingdoms of the earth.', 'kingdom')).toBe(true)
    expect(termStartsAtWord('the burnt offerings of the LORD', 'offering')).toBe(true)
    expect(termStartsAtWord('the words of the prophets', 'prophet')).toBe(true)
    expect(termStartsAtWord('he called his disciples', 'disciple')).toBe(true)
    // Right-hand derivation is the same asymmetry the user's rule admits.
    expect(termStartsAtWord('a lawgiver among them', 'law')).toBe(true)
    // A left-hyphen join is not a word start.
    expect(termStartsAtWord('he spoke to his sons-in-law', 'law')).toBe(false)
    expect(termStartsAtWord('her daughter-in-law bore him Perez', 'law')).toBe(false)
    expect(termStartsAtWord('the guilt-offering blood', 'offering')).toBe(false)
    // A term that also occurs on its own anywhere in the verse is a hit.
    expect(
      termStartsAtWord('So Lot spoke to his sons-in-law, for the law of the LORD is holy.', 'law'),
    ).toBe(true)
    // Punctuation and a sentence start are word starts.
    expect(termStartsAtWord('The law of the LORD is perfect.', 'law')).toBe(true)
    expect(termStartsAtWord('...and the law was given.', 'law')).toBe(true)
  })

  it('serves no verse whose only match is inside a hyphenated word', async () => {
    state.verses = [
      ...lawRows(),
      // Genesis 19:14 was in the served eight before the 2026-12-08 change —
      // the assertion below fails on `3104660` — so passing required the
      // filter, not a ranking accident. Since the 2026-12-13 tail arm the
      // question is served as the phrase, which Genesis 19:14 does not print
      // at all; the word-start rule itself stays pinned by the unit test above
      // and by the collocation case below.
      VERSE(
        'Genesis 19:14',
        "So Lot went out and spoke to his sons-in-law, who were to marry his daughters, and said, 'Arise, get out of this place, for the LORD is about to destroy the city.' But he seemed like one who jests in the eyes of his sons-in-law.",
      ),
    ]

    const packet = await buildStudyPacket('the law of the Lord', 'AIV', '', { mode: 'study' })
    const references = (packet.passage?.reference || '').split('; ')

    expect(references).not.toContain('Genesis 19:14')
    expect(references).toHaveLength(8)
    expect(packet.note).toBe('These are the verses in Scripture that match for law of the lord.')
  })

  it('keeps the ANDed collocation path refusing a left-hyphen join', async () => {
    // `the grace of God` plans `grace` alone, so the collocation arm narrows it
    // to `grace` AND `god`; `disgrace` contains `grace` but not at a word
    // start, and the packet must not serve it.
    state.verses = [
      ...Array.from({ length: 12 }, (_, index) =>
        VERSE(
          `Romans ${index + 1}:1`,
          'The grace of God has appeared, bringing salvation for all people.',
        ),
      ),
      VERSE('Jude 1:4', 'Such is the disgrace of God that men should tremble at it.'),
    ]

    const packet = await buildStudyPacket('the grace of God', 'AIV', '', { mode: 'study' })
    const references = (packet.passage?.reference || '').split('; ')

    expect(references).not.toContain('Jude 1:4')
    expect(packet.note).toBe('These are the verses in Scripture that match for grace and god.')
  })
})
