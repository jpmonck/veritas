/**
 * The reading of a question, and the next turns it evidences.
 *
 * Two things are being pinned here. First, the banner is derived from the
 * packet the server retrieved, so every shape it can take is a function of
 * fields the packet actually carries — the tests build packets, not prose.
 * Second, the chips are the `packetDirections` list and nothing else: a chip
 * the packet does not evidence would be a pointer the model could not have
 * written either, so it is dropped rather than shown.
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { packetDirections, type LexiconRow, type StudyPacket } from '@/lib/services/study-context'
import {
  interpretStudyPacket,
  interpretationStrings,
  type StudyInterpretation,
} from '@/lib/services/study-interpretation'

function source(path: string): string {
  return readFileSync(join(process.cwd(), path), 'utf8')
}

/**
 * The vocabulary `INTERNAL_VOCABULARY_BAN` in `lib/services/study-chat.ts`
 * forbids, plus the nouns this pass was told to keep out of reader-facing
 * scaffolding. A banner that names the machinery is the same defect as a reply
 * that does; the reader cannot verify either.
 */
const BANNED = /\b(packets?|sources?|suppl(?:y|ied)|provide(?:d)?|context|retrievals?|retrieved|model|material|available)\b/i

const hesed: LexiconRow = {
  language: 'hebrew',
  strongsNumber: 'H2617',
  lemma: 'חֶסֶד',
  transliteration: 'chesed',
  gloss: 'lovingkindness, mercy, steadfast love',
  frequency: 248,
  inChapter: false,
}

function chapterWord(index: number): LexiconRow {
  return {
    language: 'hebrew',
    strongsNumber: `H${1000 + index}`,
    lemma: `ל${index}`,
    transliteration: `word${index}`,
    gloss: `chapter gloss ${index}`,
    frequency: 1000 - index,
    inChapter: true,
  }
}

const chapterPacket: StudyPacket = {
  version: 'ESV',
  passage: {
    reference: 'Genesis 1',
    text: 'Genesis 1:1 In the beginning, God created the heavens and the earth.',
    version: 'ESV',
  },
  lexicon: [...Array.from({ length: 6 }, (_, index) => chapterWord(index)), hesed],
  crossReferences: [
    {
      reference: 'John 1:1',
      text: 'In the beginning was the Word.',
      connectionType: 'thematic',
      verified: true,
      source: 'user_verified',
    },
    {
      reference: 'Proverbs 8:22',
      text: 'The LORD possessed me in the beginning of his way.',
      connectionType: 'thematic',
      verified: false,
      source: 'api_generated',
    },
  ],
  note: 'The passage is the full text of Genesis 1.',
}

const versePacket: StudyPacket = {
  version: 'ESV',
  passage: {
    reference: 'John 1:14',
    text: 'And the Word became flesh and dwelt among us.',
    version: 'ESV',
  },
  lexicon: [
    {
      language: 'greek',
      strongsNumber: 'G3056',
      lemma: 'λόγος',
      transliteration: 'logos',
      gloss: 'word, speech, message',
      frequency: 330,
    },
  ],
  crossReferences: [],
  note: null,
}

const phrasePacket: StudyPacket = {
  version: 'ESV',
  passage: {
    reference: 'Genesis 1:5; Genesis 1:6',
    text: 'Genesis 1:5 God called the light Day…',
    version: 'ESV',
  },
  lexicon: [],
  crossReferences: [],
  note: 'These are the verses in Genesis 1 that match for burnt offering.',
}

const crossReferencePacket: StudyPacket = {
  version: 'ESV',
  passage: null,
  lexicon: [],
  crossReferences: [
    {
      reference: 'John 1:1',
      text: 'In the beginning was the Word.',
      connectionType: 'thematic',
      verified: true,
      source: 'user_verified',
    },
    {
      reference: 'Proverbs 8:22',
      text: 'The LORD possessed me in the beginning of his way.',
      connectionType: 'thematic',
      verified: false,
      source: 'api_generated',
    },
  ],
  note: null,
}

const emptyPacket: StudyPacket = {
  version: 'ESV',
  passage: null,
  lexicon: [],
  crossReferences: [],
  note: null,
}

function directionsFor(packet: StudyPacket) {
  return packetDirections(packet)
}

function expectChipsEvidenced(interpretation: StudyInterpretation, packet: StudyPacket) {
  const directions = directionsFor(packet)
  expect(interpretation.chips.length).toBeLessThanOrEqual(4)
  for (const chip of interpretation.chips) {
    // Deep equality against the closed list: no extra field, no invented
    // pointer, and an unverified cross-reference keeps its `verified: false`.
    expect(directions).toContainEqual(chip.direction)
    expect(chip.label.length).toBeGreaterThan(0)
    expect(chip.question.length).toBeGreaterThan(0)
  }
}

describe('the banner reads the packet it was given', () => {
  it('names a word the chapter itself does not use', () => {
    const reading = interpretStudyPacket(chapterPacket)
    expect(reading.shape).toBe('word')
    expect(reading.statement).toBe('Genesis 1 · H2617 חֶסֶד — not in this chapter')
    expect(reading.parts).toEqual([
      {
        id: 'passage:Genesis 1',
        kind: 'passage',
        label: 'Genesis 1',
        href: '/read/genesis/1',
        removeQuery: 'What does the Hebrew word חֶסֶד (H2617) mean?',
      },
      {
        id: 'word:hebrew:H2617',
        kind: 'word',
        label: 'H2617 חֶסֶד',
        href: '/lexicon/H2617',
        detail: 'not in this chapter',
        removeQuery: 'What does Genesis 1 say?',
      },
    ])
  })

  it('names the passage scope when the question is about a verse', () => {
    const reading = interpretStudyPacket(versePacket)
    expect(reading.shape).toBe('passage')
    expect(reading.statement).toBe('John 1:14')
    expect(reading.parts).toEqual([
      {
        id: 'passage:John 1:14',
        kind: 'passage',
        label: 'John 1:14',
        href: '/read/john/1#v14',
      },
    ])
  })

  it('names a phrase search by the thing that was searched for', () => {
    const reading = interpretStudyPacket(phrasePacket)
    expect(reading.shape).toBe('phrase')
    expect(reading.statement).toBe('Reading about burnt offering')
    expect(reading.parts).toEqual([
      {
        id: 'phrase:burnt offering',
        kind: 'phrase',
        label: 'burnt offering',
        href: '/read/genesis/1#v5',
        removeQuery: 'What does Genesis 1 say?',
      },
    ])
  })

  it('keeps a topic search about its subject, not about the machinery', () => {
    const topicPacket: StudyPacket = {
      ...phrasePacket,
      passage: {
        reference: '1 Corinthians 15:21; John 11:25',
        text: '1 Corinthians 15:21 For as by a man came death…',
        version: 'AIV',
      },
      note: 'These are the verses in Scripture that match for resurrection.',
    }
    const reading = interpretStudyPacket(topicPacket)
    expect(reading.shape).toBe('phrase')
    expect(reading.statement).toBe('Reading about resurrection')
    expect(reading.parts).toEqual([
      {
        id: 'phrase:resurrection',
        kind: 'phrase',
        label: 'resurrection',
        href: '/read/1-corinthians/15#v21',
      },
    ])
    expect(reading.statement).not.toMatch(/match|verses matching/i)
    for (const part of reading.parts) {
      expect(`${part.label} ${part.detail ?? ''}`).not.toMatch(/match|verses matching/i)
    }
  })

  it('names the semantic arm by the reader’s situation, not by a word it does not have', () => {
    const semanticPacket: StudyPacket = {
      ...phrasePacket,
      passage: {
        reference: 'Lamentations 3:7; Job 19:8',
        text: 'Lamentations 3:7 He has walled me in, and I cannot go out…',
        version: 'AIV',
      },
      note: 'These are the verses in Scripture chosen for your situation.',
    }
    const reading = interpretStudyPacket(semanticPacket)
    expect(reading.shape).toBe('phrase')
    expect(reading.statement).toBe('Reading about your situation')
    // The chip links to the passage it names and carries no removal question:
    // "your situation" is not a word the corpus can be searched for again.
    expect(reading.parts).toEqual([
      {
        id: 'phrase:your situation',
        kind: 'phrase',
        label: 'your situation',
        href: '/read/lamentations/3#v7',
      },
    ])
    expect(reading.statement).not.toMatch(BANNED)
  })

  it('names a cross-reference list and marks the unverified lead', () => {
    const reading = interpretStudyPacket(crossReferencePacket)
    expect(reading.shape).toBe('cross-reference')
    expect(reading.statement).toBe('Cross-references · John 1:1, Proverbs 8:22')
    expect(reading.parts).toEqual([
      { id: 'cross-reference:John 1:1', kind: 'cross-reference', label: 'John 1:1', href: '/read/john/1#v1' },
      {
        id: 'cross-reference:Proverbs 8:22',
        kind: 'cross-reference',
        label: 'Proverbs 8:22',
        href: '/read/proverbs/8#v22',
        detail: 'unverified',
      },
    ])
  })

  it('says plainly that nothing was understood rather than inventing scope', () => {
    const reading = interpretStudyPacket(emptyPacket)
    expect(reading).toEqual({
      shape: 'general',
      statement: 'This question did not name a passage or a word.',
      parts: [],
      chips: [],
    })
  })

  it('answers an unrecognised packet with the general reading instead of throwing', () => {
    expect(interpretStudyPacket({} as StudyPacket).shape).toBe('general')
    expect(interpretStudyPacket(null as unknown as StudyPacket).shape).toBe('general')
    // A packet that lost only an array keeps the reading it still supports:
    // the passage is real, so the answer is not "general".
    const partial = { passage: { reference: 'Genesis 1', text: '', version: 'ESV' } } as StudyPacket
    expect(interpretStudyPacket(partial)).toMatchObject({
      shape: 'passage',
      statement: 'Genesis 1',
    })
  })

  it('links only references the canon can resolve', () => {
    const reading = interpretStudyPacket({
      ...emptyPacket,
      passage: { reference: 'Book of Mormon 1', text: '…', version: 'ESV' },
    })
    expect(reading.shape).toBe('passage')
    expect(reading.parts[0].href).toBeUndefined()
  })
})

describe('the direction chips', () => {
  it('are exactly members of the packet directions list', () => {
    for (const packet of [chapterPacket, versePacket, phrasePacket, crossReferencePacket]) {
      expectChipsEvidenced(interpretStudyPacket(packet), packet)
    }
  })

  it('lead with the word the chapter does not use', () => {
    const reading = interpretStudyPacket(chapterPacket)
    expect(reading.chips[0]).toMatchObject({
      label: 'H2617 חֶסֶד',
      question: 'What does the Hebrew word חֶסֶד (H2617) mean?',
      direction: { kind: 'lexicon', strongs: 'H2617', language: 'hebrew' },
    })
  })

  it('send a verse question to its chapter as a real direction', () => {
    const reading = interpretStudyPacket(versePacket)
    expect(reading.chips[0]).toMatchObject({
      label: 'John 1',
      question: 'What does John 1 say?',
      direction: { kind: 'passage', reference: 'John 1' },
    })
  })

  it('carry the packet’s verified flag onto the chip', () => {
    const unverified = interpretStudyPacket(chapterPacket).chips.find(
      (chip) => chip.direction.kind === 'cross-reference' && chip.direction.reference === 'Proverbs 8:22',
    )
    expect(unverified).toMatchObject({
      verified: false,
      direction: { kind: 'cross-reference', reference: 'Proverbs 8:22', verified: false },
    })
    const verified = interpretStudyPacket(crossReferencePacket).chips.find(
      (chip) => chip.direction.kind === 'cross-reference' && chip.direction.reference === 'John 1:1',
    )
    expect(verified?.verified).toBe(true)
  })

  it('are empty when the packet evidences nothing', () => {
    expect(interpretStudyPacket(emptyPacket).chips).toEqual([])
  })

  it('never emit a query-string address', () => {
    for (const packet of [chapterPacket, versePacket, phrasePacket, crossReferencePacket]) {
      for (const part of interpretStudyPacket(packet).parts) {
        expect(part.href || '').not.toContain('?')
      }
    }
  })
})

describe('a chapter keeps its passage shape when cross-references widen', () => {
  const widened: StudyPacket = {
    ...chapterPacket,
    // Keep the chapter read's own ranked vocabulary, so the banner has a
    // passage rather than a named word it must surface.
    lexicon: chapterPacket.lexicon.filter((row) => row.inChapter !== false),
    // The same shape the widened lookup now yields: rows stored for several
    // verses of one chapter, ranked together.
    crossReferences: [
      'Colossians 1:16',
      'Hebrews 1:2',
      'John 1:1-3',
      '2 Kings 19:15',
      '2 Peter 3:13',
      'Colossians 1:17',
    ].map((reference) => ({
      reference,
      text: 'A linked verse.',
      connectionType: 'thematic',
      verified: false,
      source: 'api_generated',
    })),
  }

  it('still derives the passage, not a cross-reference list', () => {
    expect(interpretStudyPacket(widened).shape).toBe('passage')
    expect(interpretStudyPacket(crossReferencePacket).shape).toBe('cross-reference')
  })

  it('keeps every chip a member of the packet directions', () => {
    expectChipsEvidenced(interpretStudyPacket(widened), widened)
  })

  it('never invents a cross-reference chip', () => {
    const references = new Set(widened.crossReferences.map((row) => row.reference))
    for (const chip of interpretStudyPacket(widened).chips) {
      if (chip.direction.kind === 'cross-reference') {
        expect(references.has(chip.direction.reference || '')).toBe(true)
      }
    }
  })

  it('drops malformed rows instead of throwing or inventing a scope', () => {
    const malformed = {
      ...crossReferencePacket,
      passage: null,
      crossReferences: [null, {}, { reference: '' }],
    } as unknown as StudyPacket

    const reading = interpretStudyPacket(malformed)
    expect(reading.shape).toBe('general')
    expect(reading.parts).toEqual([])
    expect(reading.chips).toEqual([])
  })
})

describe('the banner vocabulary', () => {
  it('never names the machinery in any shape, including the fallback', () => {
    const packets = [
      chapterPacket,
      versePacket,
      phrasePacket,
      crossReferencePacket,
      emptyPacket,
      { ...emptyPacket, note: 'No passage text or word entry is available for this question.' },
      ({ lexicon: undefined } as unknown) as StudyPacket,
    ]
    for (const packet of packets) {
      const reading = interpretStudyPacket(packet)
      for (const string of interpretationStrings(reading)) {
        expect(string, `${reading.shape}: ${string}`).not.toMatch(BANNED)
      }
    }
  })

  it('has a string to scan for every shape it can produce', () => {
    for (const packet of [chapterPacket, versePacket, phrasePacket, crossReferencePacket, emptyPacket]) {
      const reading = interpretStudyPacket(packet)
      expect(interpretationStrings(reading).length).toBeGreaterThan(0)
      for (const string of interpretationStrings(reading)) {
        expect(string.trim()).toBe(string)
      }
    }
  })
})

describe('the rendered scaffolding', () => {
  const chat = source('components/study-chat.tsx')

  it('is a named section, not a decorative div', () => {
    expect(chat).toContain('aria-labelledby={headingId}')
    expect(chat).toMatch(/<section\s+aria-labelledby=\{headingId\}/)
  })

  it('gives every dismiss control a real label', () => {
    expect(chat).toContain('aria-label={`Ask again without ${part.label}`}')
    expect(chat).toContain('<span aria-hidden="true">×</span>')
  })

  it('keeps the link and the dismiss control as siblings', () => {
    const link = chat.indexOf('href={part.href}')
    const closeLink = chat.indexOf('</Link>', link)
    const dismiss = chat.indexOf('aria-label={`Ask again without', link)
    expect(link).toBeGreaterThan(-1)
    expect(closeLink).toBeGreaterThan(link)
    expect(dismiss).toBeGreaterThan(closeLink)
    const closeButton = chat.indexOf('</button>', dismiss)
    expect(closeLink < dismiss && dismiss < closeButton).toBe(true)
  })

  it('renders nothing rather than a placeholder when no direction is evidenced', () => {
    expect(chat).toContain('if (chips.length === 0) return null')
  })

  it('asks a chip turn without clearing text already in the composer', () => {
    expect(chat).toContain('const fromComposer = text === undefined')
    expect(chat).toContain('if (fromComposer) setDraft(\'\')')
  })
})
