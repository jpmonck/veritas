/**
 * The conversational contract of the Ask chat.
 *
 * The complaint this file guards against is not a wrong answer but a true one
 * told in the wrong voice: "the packet returned without …". The model was
 * following an explicit instruction, so the tests pin the replacement — the
 * anti-hallucination guarantee stays, and every honest answer is about the
 * text rather than about the material's delivery.
 *
 * Everything here is offline. The prompt builders are pure, and the pointer
 * universe is derived from the `StudyPacket` shape itself.
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { studySystemPrompt, studyUserContent } from '@/lib/services/study-chat'
import {
  STUDY_MODES,
  packetDirections,
  renderPacketForModel,
  type StudyPacket,
} from '@/lib/services/study-context'

function source(path: string): string {
  return readFileSync(join(process.cwd(), path), 'utf8')
}

const OLD_ABSENCE_SENTENCE =
  'If the packet does not contain a fact, say it is not in the supplied sources.'

const packet: StudyPacket = {
  version: 'ESV',
  passage: {
    reference: 'Genesis 1:1; Genesis 1:2',
    text: 'In the beginning, God created the heavens and the earth.',
    version: 'ESV',
  },
  lexicon: [
    {
      language: 'hebrew',
      strongsNumber: 'H7225',
      lemma: 'רֵאשִׁית',
      transliteration: 'reshit',
      gloss: 'beginning',
      form: 'בְּרֵאשִׁית',
      frequency: 51,
      cognates: ['רֹאשׁ'],
    },
    {
      language: 'hebrew',
      strongsNumber: 'H430',
      lemma: 'אֱלֹהִים',
      transliteration: 'elohim',
      gloss: 'God',
      frequency: 2600,
      cognates: ['אֵל', 'אֱלוֹהַּ'],
    },
  ],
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
  note: 'The passage is the full text of Genesis 1:1–2.',
}

describe('the study prompt contract', () => {
  it('removes the old absence sentence from every mode', () => {
    for (const mode of STUDY_MODES) {
      const prompt = studySystemPrompt(mode)
      expect(prompt).not.toContain(OLD_ABSENCE_SENTENCE)
      expect(prompt).not.toMatch(/not in the supplied sources/i)
      expect(prompt).not.toMatch(/SUPPLIED SOURCES/)
      expect(prompt).not.toContain('using only the sources attached to the latest user message')
    }
  })

  it('bans naming the machinery in every mode', () => {
    for (const mode of STUDY_MODES) {
      const prompt = studySystemPrompt(mode)
      expect(prompt).toContain('Speak about the passage and the word entries by name')
      expect(prompt).toMatch(/Do not mention packets, sources, supplied or provided texts/i)
      expect(prompt).toContain(
        'Do not call them "the material", "what is available", or "what was provided"',
      )
      expect(prompt).toContain('do not describe the retrieval mechanism in any other wording')
    }
  })

  it('answers an uncovered question in terms of the text, not the delivery', () => {
    const prompt = studySystemPrompt('study')
    expect(prompt).toContain('Name the chapter, verse, or word that is not covered')
    expect(prompt).toContain('what the passage and word entries do establish about the question')
    expect(prompt).toMatch(/Never report on what "returned", what was "found"/)
  })

  it('keeps the citation guarantee in the replacement instruction', () => {
    const prompt = studySystemPrompt('study')
    expect(prompt).toContain(
      'Everything you cite must appear in the passage text, the word entries, or the cross-references',
    )
    expect(prompt).toContain('Never name a manuscript, commentator, dictionary, or statistic')
    expect(prompt).toContain('Do not state as fact anything those texts do not establish')
    expect(prompt).toContain('verified: false is an unverified lead')
    expect(prompt).toContain("A frequency figure is the source lexicon's own count")
    expect(prompt).toContain('A cognate named in a word entry is a related form')
  })

  it('caps clarifying questions at one and still answers in the same turn', () => {
    for (const mode of STUDY_MODES) {
      const prompt = studySystemPrompt(mode)
      expect(prompt).toContain('Ask at most one clarifying question')
      expect(prompt).toContain('still give your best answer in the same reply')
      expect(prompt).toContain('Never ask a second question')
      expect(prompt).toContain('never ask instead of answering')
      expect(prompt).toContain('If the question can be answered as it stands, do not ask')
    }
  })

  it('classifies the question silently', () => {
    const prompt = studySystemPrompt('study')
    expect(prompt).toContain('decide silently what kind of question this is')
    expect(prompt).toContain('Do not name the category in the reply')
    for (const kind of [
      'exegetical',
      'doctrinal',
      'linguistic',
      'historical',
      'pastoral',
      'navigational',
    ]) {
      expect(prompt).toContain(kind)
    }
  })

  it('constrains pointers to the directions the packet can evidence', () => {
    for (const mode of STUDY_MODES) {
      const prompt = studySystemPrompt(mode)
      expect(prompt).toContain('at most two directions')
      expect(prompt).toContain('drawn only from the directions list')
      expect(prompt).toContain('If the list has nothing suitable, end without a direction')
      expect(prompt).toContain('Never invent a book, chapter, verse,')
    }
  })

  it('does not echo the old internal vocabulary in the user content', () => {
    const content = studyUserContent('What does the first word of Genesis 1:1 mean?', packet)
    expect(content).not.toContain('SUPPLIED SOURCES')
    expect(content).not.toContain('do not cite anything absent')
    expect(content).toContain('the only texts you may cite')
    expect(content).toContain('Genesis 1:1')
  })
})

describe('packet directions', () => {
  it('derives every pointer from a packet field', () => {
    expect(packetDirections(packet)).toEqual([
      { kind: 'passage', reference: 'Genesis 1:1' },
      { kind: 'passage', reference: 'Genesis 1' },
      { kind: 'passage', reference: 'Genesis 1:2' },
      { kind: 'cross-reference', reference: 'John 1:1', verified: true },
      { kind: 'cross-reference', reference: 'Proverbs 8:22', verified: false },
      { kind: 'lexicon', strongs: 'H7225', lemma: 'רֵאשִׁית', language: 'hebrew' },
      { kind: 'lexicon', strongs: 'H430', lemma: 'אֱלֹהִים', language: 'hebrew' },
    ])
  })

  it('permits no pointer that the packet does not carry', () => {
    const passage = (packet.passage?.reference || '').split(';').map((piece) => piece.trim())
    // A verse reference also yields the chapter that contains it; the chapter
    // is derived, not a new claim.
    const derivedPassages = new Set(
      passage.flatMap((reference) => {
        const verse = reference.match(/^(.+?)\s+(\d+):\d+/)
        return verse ? [reference, `${verse[1]} ${verse[2]}`] : [reference]
      }),
    )
    const references = new Set(packet.crossReferences.map((row) => row.reference))
    const strongs = new Set(packet.lexicon.map((row) => row.strongsNumber))
    const lemmas = new Set(packet.lexicon.map((row) => row.lemma))

    for (const direction of packetDirections(packet)) {
      if (direction.kind === 'passage') {
        expect(derivedPassages.has(direction.reference || '')).toBe(true)
      } else if (direction.kind === 'cross-reference') {
        expect(references.has(direction.reference || '')).toBe(true)
      } else {
        expect(strongs.has(direction.strongs || '')).toBe(true)
        expect(lemmas.has(direction.lemma || '')).toBe(true)
      }
    }
  })

  it('derives the verses of a loaded chapter from its own text', () => {
    const chapter: StudyPacket = {
      ...packet,
      passage: {
        reference: 'Genesis 1',
        text: 'Genesis 1:1 In the beginning, God created the heavens and the earth.\nGenesis 1:2 The earth was without form and void.',
        version: 'ESV',
      },
    }
    expect(packetDirections(chapter).filter((direction) => direction.kind === 'passage')).toEqual([
      { kind: 'passage', reference: 'Genesis 1' },
      { kind: 'passage', reference: 'Genesis 1:1' },
      { kind: 'passage', reference: 'Genesis 1:2' },
    ])
  })

  it('is exactly what the model is shown', () => {
    const rendered = JSON.parse(renderPacketForModel(packet)) as {
      directions: ReturnType<typeof packetDirections>
    }
    expect(rendered.directions).toEqual(packetDirections(packet))
  })

  it('carries stored frequency and cognates rather than computing them', () => {
    const rendered = JSON.parse(renderPacketForModel(packet)) as {
      lexicon: Array<{ frequency: number | null; cognates: string[] | null }>
    }
    expect(rendered.lexicon[0]).toMatchObject({ frequency: 51, cognates: ['רֹאשׁ'] })
    expect(rendered.lexicon[1]).toMatchObject({
      frequency: 2600,
      cognates: ['אֵל', 'אֱלוֹהַּ'],
    })
  })

  it('offers no pointer when there is nothing to point at', () => {
    const empty: StudyPacket = {
      version: 'ESV',
      passage: null,
      lexicon: [],
      crossReferences: [],
      note: null,
    }
    expect(packetDirections(empty)).toEqual([])
    const rendered = JSON.parse(renderPacketForModel(empty)) as { directions: unknown[] }
    expect(rendered.directions).toEqual([])
  })
})

describe('the notes shown beside a reply', () => {
  it('never name the packet or another internal object', () => {
    const studyContext = source('lib/services/study-context.ts')
    const noteLines = studyContext
      .split('\n')
      .filter((line) => /note\s*=|parts\.push\(/.test(line))
    expect(noteLines.length).toBeGreaterThan(0)
    for (const line of noteLines) {
      expect(line.toLowerCase()).not.toContain('packet')
      expect(line.toLowerCase()).not.toContain('supplied sources')
    }
  })
})
