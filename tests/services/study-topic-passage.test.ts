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

import { buildStudyPacket } from '@/lib/services/study-context'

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
