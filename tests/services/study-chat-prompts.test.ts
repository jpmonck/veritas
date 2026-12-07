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
  CLIPPED_VERSE_NOTE,
  EVIDENCE_MODES,
  STUDY_MODES,
  chapterNote,
  crossReferenceLookup,
  hasLexicalCue,
  mergeNamedLexiconRows,
  namedLexiconTerms,
  packetDirections,
  renderPacketForModel,
  toStudyCrossReferences,
  versePassageText,
  verseSearchNote,
  wholeVersePassage,
  type BibleHit,
  type CrossReferenceRow,
  type LexiconRow,
  type NamedLoad,
  type StudyPacket,
} from '@/lib/services/study-context'
import { interpretStudyPacket, interpretationStrings } from '@/lib/services/study-interpretation'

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
  it('stores general and exegete beside the three packet modes and keeps both out of the packet prompt', () => {
    expect(STUDY_MODES).toContain('general')
    expect(STUDY_MODES).toContain('exegete')
    expect(EVIDENCE_MODES).not.toContain('general')
    expect(EVIDENCE_MODES).not.toContain('exegete')
    expect(STUDY_MODES).toEqual(['general', 'study', 'prepare', 'language', 'exegete'])
  })

  it('removes the old absence sentence from every mode', () => {
    for (const mode of EVIDENCE_MODES) {
      const prompt = studySystemPrompt(mode)
      expect(prompt).not.toContain(OLD_ABSENCE_SENTENCE)
      expect(prompt).not.toMatch(/not in the supplied sources/i)
      expect(prompt).not.toMatch(/SUPPLIED SOURCES/)
      expect(prompt).not.toContain('using only the sources attached to the latest user message')
    }
  })

  it('bans naming the machinery in every mode', () => {
    for (const mode of EVIDENCE_MODES) {
      const prompt = studySystemPrompt(mode)
      expect(prompt).toContain('Speak about the passage and the word entries by name')
      expect(prompt).toMatch(/Do not mention packets, sources, supplied or provided texts/i)
      expect(prompt).toContain(
        'Do not call them "the material", "what is available", or "what was provided"',
      )
      expect(prompt).toContain('do not describe the retrieval mechanism in any other wording')
    }
  })

  it('keeps the machinery out of the reading above the reply as well', () => {
    // The banner is reader-facing prose on the same page as the answer, so the
    // nouns the prompt forbids in a reply may not appear in it either. The
    // reading is built from the packet, never from the model, but it is still
    // the app speaking.
    const reading = interpretStudyPacket(packet)
    for (const string of interpretationStrings(reading)) {
      expect(string).not.toMatch(
        /\b(packets?|sources?|suppl(?:y|ied)|provide(?:d)?|context|retrievals?|retrieved|model|material|available)\b/i,
      )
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

  it("never reads the listed word entries as the chapter's whole vocabulary", () => {
    for (const mode of EVIDENCE_MODES) {
      const prompt = studySystemPrompt(mode)
      // The list is a ranked selection (thirty-two rows), not a census: a
      // reply may not turn "not among these entries" into "not in the chapter".
      expect(prompt).toContain(
        'The word entries are a selection of the vocabulary of the passage or chapter being read, not a census',
      )
      expect(prompt).toContain('for a chapter, its most frequent ones')
      expect(prompt).toContain('so it may use words they do not list')
      expect(prompt).toContain('Do not characterise that vocabulary as a whole')
      expect(prompt).toContain('say the passage or chapter contains or lacks a word or a sense')
      expect(prompt).toContain('a word or sense absent from the entries may still be there')
    }
  })

  it('still permits describing what the listed entries show', () => {
    for (const mode of EVIDENCE_MODES) {
      const prompt = studySystemPrompt(mode)
      // The rule bounds the list; it does not silence lexical description.
      expect(prompt).toContain('Use an entry for what it states')
      expect(prompt).toContain('a form, gloss, count, or a named word\'s "inChapter" flag')
      expect(prompt).toContain('and the passage text for what the passage says')
      expect(prompt).not.toMatch(/do not describe (?:the|any) (?:vocabulary|words|word entries)/i)
      expect(prompt).not.toMatch(/avoid describing/i)
    }
  })

  it('does not turn one lexicon figure into a map of where the word appears', () => {
    const prompt = studySystemPrompt('study')
    expect(prompt).toContain('It is not a map of where the word appears')
    expect(prompt).toContain('do not say where in Scripture it does or does not fall')
  })

  it('treats the cross-reference list as a selection, not every connection', () => {
    for (const mode of EVIDENCE_MODES) {
      const prompt = studySystemPrompt(mode)
      expect(prompt).toContain('The list is a selection for one part of the passage, not every connection to it')
      expect(prompt).toContain('do not say a passage has no cross-references')
    }
  })

  it('does not call the directions list complete', () => {
    for (const mode of EVIDENCE_MODES) {
      const prompt = studySystemPrompt(mode)
      expect(prompt).toContain('The list is a few places to start')
      expect(prompt).toContain('do not call it complete')
    }
  })

  it('states the word a chapter does not use without implying a missing entry', () => {
    const prompt = studySystemPrompt('study')
    expect(prompt).toContain('marked "inChapter: false"')
    expect(prompt).toContain('does not occur in this chapter')
    expect(prompt).toContain("give the entry's own frequency as the lexicon's count")
    expect(prompt).toContain('never say the word is missing from the lexicon')
  })

  it('caps clarifying questions at one and still answers in the same turn', () => {
    for (const mode of EVIDENCE_MODES) {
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
    for (const mode of EVIDENCE_MODES) {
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

describe('the packet modes answer in the general mode voice', () => {
  it('addresses the reader and forbids apparatus in study and prepare', () => {
    for (const mode of ['study', 'prepare'] as const) {
      const prompt = studySystemPrompt(mode)
      expect(prompt).toContain('Write to the reader, not about the answer')
      expect(prompt).toContain('No numbered sections and no template headings')
      expect(prompt).toContain('never quote, summarise, or paraphrase it')
      expect(prompt).toContain('Cite chapter and verse inline')
      expect(prompt).toContain('Use quotation marks only for words the passage prints')
      expect(prompt).toContain("where the passage's own words stop")
    }
  })

  it('forbids quotation marks on the model\'s own slogans and summaries', () => {
    // Measured 2026-12-02: a reply to "Can I lose my salvation?" wrapped its own
    // labels ("eternal security", "once saved, always saved") in quotation
    // marks, so the verifier read them as quotations and the turn degraded to
    // partial. The rule names the failure, not just the principle.
    for (const mode of ['study', 'prepare'] as const) {
      const prompt = studySystemPrompt(mode)
      expect(prompt).toContain('The same rule covers your own questions and slogans')
      expect(prompt).toContain('Before you send, check every pair of quotation marks')
      expect(prompt).toContain('if the words inside are not a run of the passage\'s printed text, remove the quotation marks')
    }
  })

  it('no longer hands prepare a numbered template to fill in', () => {
    const prompt = studySystemPrompt('prepare')
    expect(prompt).not.toContain('Use these sections:')
    expect(prompt).not.toContain('1. Passage, with version')
    expect(prompt).not.toContain('2. What the text says, from the passage text')
    // The scaffold is still what prepare is for, in prose the minister finishes.
    expect(prompt).toContain('Give them a scaffold they can finish themselves')
    expect(prompt).toContain('Do not write the sermon for them')
    expect(prompt).toContain('naming plainly what they should not claim')
  })

  it('keeps the exegetical obligations the voice must not cost', () => {
    const study = studySystemPrompt('study')
    expect(study).toContain('Cite book, chapter, verse, and the Bible version for every scriptural claim')
    expect(study).toContain('Cite Strong\'s number, lemma, and language for every lexical claim')
    expect(study).toContain('treat those verses as the passage')
    expect(study).toContain('do not imply the whole chapter was read')
    expect(study).toContain('Everything you cite must appear in the passage text')
  })

  it('lets language keep a technical shape, as the substance of a lexical answer', () => {
    const language = studySystemPrompt('language')
    expect(language).toContain('a technical shape is the substance, not apparatus')
    expect(language).toContain('Strong\'s number, transliteration, and gloss')
    expect(language).not.toContain('Use these sections:')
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

describe('a word named in a chapter question', () => {
  function chapterRow(index: number): LexiconRow {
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

  const chapter: LexiconRow[] = Array.from({ length: 32 }, (_, index) => chapterRow(index))
  const hesed: LexiconRow = {
    language: 'hebrew',
    strongsNumber: 'H2617',
    lemma: 'חֶסֶד',
    transliteration: 'chesed',
    gloss: 'lovingkindness, mercy, steadfast love, covenant loyalty, faithfulness',
    frequency: 248,
    inChapter: false,
  }

  it('appends a named word the chapter does not use and marks it', () => {
    const merged = mergeNamedLexiconRows(chapter, [hesed])
    expect(merged).toHaveLength(32)
    expect(merged[31]).toMatchObject({
      strongsNumber: 'H2617',
      inChapter: false,
      frequency: 248,
    })
    // The chapter keeps its own ranking; only the last place makes room.
    expect(merged.slice(0, 31)).toEqual(chapter.slice(0, 31))
  })

  it('marks the appended row in the packet the model reads', () => {
    const merged = mergeNamedLexiconRows(chapter, [hesed])
    const withHesed: StudyPacket = { ...packet, lexicon: merged }
    const rendered = JSON.parse(renderPacketForModel(withHesed)) as {
      lexicon: Array<{ strongs: string; frequency: number | null; inChapter: boolean | null }>
    }
    expect(rendered.lexicon.at(-1)).toMatchObject({
      strongs: 'H2617',
      frequency: 248,
      inChapter: false,
    })
    expect(packetDirections(withHesed)).toContainEqual({
      kind: 'lexicon',
      strongs: 'H2617',
      lemma: 'חֶסֶד',
      language: 'hebrew',
    })
  })

  it('holds four slots so a chatty chapter cannot crowd the named word out', () => {
    const more = Array.from({ length: 4 }, (_, index) => ({
      ...hesed,
      strongsNumber: `H${8000 + index}`,
      lemma: `נ${index}`,
      frequency: 900 - index,
    }))
    const merged = mergeNamedLexiconRows(chapter, more)
    expect(merged).toHaveLength(32)
    expect(merged.filter((row) => row.inChapter === true)).toHaveLength(28)
    expect(merged.slice(28).map((row) => row.strongsNumber)).toEqual([
      'H8000',
      'H8001',
      'H8002',
      'H8003',
    ])
  })

  it('does not duplicate a named word the chapter already ranks', () => {
    const bara = { ...hesed, strongsNumber: 'H1000', lemma: 'ל0', inChapter: true }
    const merged = mergeNamedLexiconRows(chapter, [bara])
    expect(merged).toHaveLength(32)
    expect(merged.filter((row) => row.strongsNumber === 'H1000')).toHaveLength(1)
  })

  it('adds nothing when the question names no term', () => {
    expect(namedLexiconTerms('What happened in Genesis 1?')).toEqual([])
    expect(mergeNamedLexiconRows(chapter, [])).toEqual(chapter)
  })

  it('runs gloss matching only for a question that asks about a word', () => {
    expect(hasLexicalCue('Trace the Hebrew word hesed in Genesis 1')).toBe(true)
    expect(hasLexicalCue('H2617 in Genesis 1')).toBe(false)
    expect(hasLexicalCue('What does Genesis 1 teach about creation?')).toBe(false)
  })
})

describe('a verse-search passage is packed by whole verses', () => {
  const verse = (reference: string, length: number): BibleHit => ({
    reference,
    text: 'x'.repeat(length),
  })

  it('drops a late match rather than cutting it mid-verse', () => {
    const first = verse('Genesis 1:5', 40)
    const second = verse('Genesis 1:6', 40)
    const packed = wholeVersePassage([first, second], 60)

    expect(packed.included).toBe(1)
    expect(packed.dropped).toBe(1)
    expect(packed.text).toBe(`Genesis 1:5 ${'x'.repeat(40)}`)
    // The defect was a half-verse ending in an ellipsis presented as whole.
    expect(packed.text).not.toContain('…')
  })

  it('keeps every verse when the whole set fits', () => {
    const hits = [verse('Genesis 1:5', 10), verse('Genesis 1:6', 10)]
    const packed = wholeVersePassage(hits, 3_500)

    expect(packed.included).toBe(2)
    expect(packed.dropped).toBe(0)
    expect(packed.text.split('\n')).toHaveLength(2)
  })

  it('sends an over-cap verse whole rather than a fragment', () => {
    const long = verse('Psalms 119:1', 80)
    const packed = wholeVersePassage([long], 20)

    expect(packed.text).toContain('x'.repeat(80))
    expect(packed.text).not.toContain('…')
    expect(packed.dropped).toBe(0)
  })

  it('says the matching set was shortened, and never calls a started verse whole', () => {
    const hits = [verse('Genesis 1:5', 10), verse('Genesis 1:6', 10)]
    const note = verseSearchNote('Genesis 1', [], hits, 2)

    expect(note).toBe(
      'These are the verses in Genesis 1 that match. 2 matching verses were left out so that every verse shown is complete.',
    )
    expect(note).not.toContain('…')
  })

  it('uses the singular for one dropped match', () => {
    expect(verseSearchNote('Genesis 1', [], [verse('Genesis 1:5', 10)], 1)).toBe(
      'These are the verses in Genesis 1 that match. 1 matching verse was left out so that every verse shown is complete.',
    )
  })

  it('does not call a phrase absent when a dropped match contains it', () => {
    const hits: BibleHit[] = [
      { reference: 'Genesis 1:5', text: 'for a burnt offering' },
      { reference: 'Genesis 1:6', text: 'and the evening and the morning' },
    ]
    const note = verseSearchNote('Genesis 1', ['burnt offering'], hits, 1)

    expect(note).toContain('These are the verses in Genesis 1 that match for burnt offering.')
    expect(note).not.toContain('None of those verses contain')
    expect(note).toContain('1 matching verse was left out')
  })

  it('keeps the whole-set note unchanged when nothing was dropped', () => {
    const hits: BibleHit[] = [{ reference: 'Genesis 1:5', text: 'for a burnt offering' }]
    expect(verseSearchNote('Genesis 1', ['burnt offering'], hits, 0)).toBe(
      'These are the verses in Genesis 1 that match for burnt offering.',
    )
  })
})

describe('a direct verse is kept whole when the cap allows', () => {
  it('does not clip the measured longest served verse', () => {
    // Measured 2026-11-28: cached_translations max 1,894 characters
    // (Ephesians 5:1); biblical_texts max 266. Both fit under the 3,500 cap.
    const measured = versePassageText('x'.repeat(1_894))
    expect(measured.clipped).toBe(false)
    expect(measured.text).toHaveLength(1_894)
  })

  it('marks a verse that does cross the cap, so the note can say so', () => {
    const clipped = versePassageText('x'.repeat(3_501))
    expect(clipped.clipped).toBe(true)
    expect(clipped.text.endsWith('…')).toBe(true)
    expect(CLIPPED_VERSE_NOTE).toBe(
      'This verse is longer than one reply fits, so its text is shortened here.',
    )
  })
})

describe('the chapter note describes what the chapter path did', () => {
  const full: NamedLoad = {
    hits: [{ reference: 'Genesis 1:1', text: 'In the beginning…' }],
    reference: 'Genesis 1',
    included: [{ book: 'Genesis', chapter: 1 }],
    failed: [],
    omitted: [],
    shortened: null,
    gaps: [],
  }

  it('says a whole chapter is whole', () => {
    expect(chapterNote(full, true)).toBe('The passage is the full text of Genesis 1.')
  })

  it('says a shortened chapter was shortened', () => {
    expect(chapterNote({ ...full, shortened: 'Genesis 1' }, true)).toBe(
      'Genesis 1 was shortened to fit this reply.',
    )
  })

  it('does not claim a passage when no chapter was read', () => {
    expect(chapterNote({ ...full, hits: [], reference: '' }, true)).toBe(
      'No chapter text is included in this reply.',
    )
  })

  it('names a verse the stored text does not include and stops calling the passage full', () => {
    const note = chapterNote(
      {
        ...full,
        reference: 'Romans 16',
        gaps: [
          { reference: 'Romans 16:26', kind: 'missing' },
          { reference: 'Romans 16:27', kind: 'missing' },
        ],
      },
      true,
    )
    expect(note).toBe(
      'The passage is the stored text of Romans 16. The stored AIV text does not include Romans 16:26 and Romans 16:27, so those verses are not printed here.',
    )
  })

  it('names one missing verse in the singular', () => {
    const note = chapterNote(
      {
        ...full,
        reference: 'Nehemiah 7',
        gaps: [{ reference: 'Nehemiah 7:68', kind: 'missing' }],
      },
      true,
    )
    expect(note).toContain(
      'The stored AIV text does not include Nehemiah 7:68, so that verse is not printed here.',
    )
  })

  it('says a repeated rendering is printed once, not that the verse is missing', () => {
    const note = chapterNote(
      {
        ...full,
        reference: '2 Corinthians 13',
        gaps: [{ reference: '2 Corinthians 13:13', kind: 'duplicate', sameAs: 12 }],
      },
      true,
    )
    expect(note).toBe(
      'The passage is the stored text of 2 Corinthians 13. 2 Corinthians 13:13 holds the same stored rendering as verse 12, so it is not printed twice.',
    )
    expect(note).not.toContain('does not include')
  })
})

describe('cross-reference anchoring', () => {
  it('widens a chapter question to the chapters that were loaded', () => {
    expect(
      crossReferenceLookup({
        directVerse: false,
        included: [{ book: 'Genesis', chapter: 1 }],
        passageReference: 'Genesis 1',
      }),
    ).toEqual({ verse: null, chapters: [{ book: 'Genesis', chapter: 1 }] })
  })

  it('keeps a single-verse question exact even if a chapter was loaded', () => {
    expect(
      crossReferenceLookup({
        directVerse: true,
        included: [{ book: 'Genesis', chapter: 1 }],
        passageReference: 'John 1:14',
      }),
    ).toEqual({ verse: 'John 1:14', chapters: [] })
  })

  it('dedupes repeated chapters and keeps every loaded one', () => {
    expect(
      crossReferenceLookup({
        directVerse: false,
        included: [
          { book: 'Genesis', chapter: 1 },
          { book: 'Genesis', chapter: 1 },
          { book: 'Genesis', chapter: 2 },
        ],
        passageReference: 'Genesis 1',
      }),
    ).toEqual({
      verse: null,
      chapters: [
        { book: 'Genesis', chapter: 1 },
        { book: 'Genesis', chapter: 2 },
      ],
    })
  })

  it('keeps a verse search on its first matched verse', () => {
    expect(
      crossReferenceLookup({
        directVerse: false,
        included: [],
        passageReference: 'Genesis 1:5; Genesis 1:6',
      }),
    ).toEqual({ verse: 'Genesis 1:5', chapters: [] })
  })
})

describe('cross-references ranked across a chapter', () => {
  const weak = (reference: string): CrossReferenceRow => ({
    target_reference: reference,
    target_text: 'weak row',
    connection_type: 'thematic',
    strength: 'weak',
    source: 'api_generated',
    verified: false,
  })

  it('keeps one row per target and ranks a later verse’s strong row first', () => {
    const rows: CrossReferenceRow[] = [
      ...Array.from({ length: 6 }, (_, index) => weak(`Weak ${index + 1}:1`)),
      // The same target stored under another verse, with stronger evidence.
      { ...weak('Weak 1:1'), strength: 'strong' },
      { ...weak('Later 3:16'), strength: 'strong' },
    ]

    const refs = toStudyCrossReferences(rows, { dedupeByReference: true })

    expect(refs).toHaveLength(6)
    expect(new Set(refs.map((ref) => ref.reference)).size).toBe(6)
    expect(refs.filter((ref) => ref.reference === 'Weak 1:1')).toHaveLength(1)
    expect(refs[0]?.reference).toBe('Later 3:16')
  })

  it('does not dedupe the exact single-verse read', () => {
    const rows = [weak('Weak 1:1'), { ...weak('Weak 1:1'), strength: 'strong' }]
    expect(toStudyCrossReferences(rows).filter((ref) => ref.reference === 'Weak 1:1')).toHaveLength(2)
  })

  it('treats an empty or malformed result as no references', () => {
    expect(toStudyCrossReferences([])).toEqual([])
    expect(
      toStudyCrossReferences([
        { target_reference: null },
        { target_reference: '' },
        {} as CrossReferenceRow,
      ]),
    ).toEqual([])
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
