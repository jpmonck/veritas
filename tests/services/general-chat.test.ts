/**
 * The general-mode evidence contract, offline.
 *
 * The prompt tells the model that tool results are its only scriptural
 * evidence, but this file guards the server-side half: a reference or a
 * quotation the turn did not retrieve must come back as a structured
 * annotation, not as an unremarked claim.
 */
import { describe, expect, it } from 'vitest'
import {
  GENERAL_TOOL_NAMES,
  normaliseReference,
  verseKeys,
  type GeneralEvidence,
} from '@/lib/services/general-tools'
import { generalNextSteps } from '@/lib/services/general-chat'
import { verifyGeneralAnswer } from '@/lib/services/general-verification'

const REST_TEXT =
  'So then, there remains a Sabbath rest for the people of God, for whoever has entered God’s rest has also rested from his works as God did from his.'

const evidence: GeneralEvidence[] = [
  {
    kind: 'passage',
    reference: 'Hebrews 4',
    source: 'ESV',
    text: REST_TEXT,
    chapters: ['Hebrews 4'],
    verses: ['Hebrews 4:9', 'Hebrews 4:10'],
  },
  {
    kind: 'cross-reference',
    reference: 'Matthew 11:28',
    source: 'OpenBible',
    text: '',
    links: ['Matthew 11:28'],
  },
]

describe('general-mode reference normalisation', () => {
  it('resolves a canonical reference and expands a range', () => {
    const parsed = normaliseReference('Hebrews 4:9-10')
    expect(parsed?.reference).toBe('Hebrews 4:9-10')
    expect(verseKeys(parsed!)).toEqual(['Hebrews 4:9', 'Hebrews 4:10'])
  })

  it('refuses a book outside the canon and a chapter outside the book', () => {
    expect(normaliseReference('Gospel of Thomas 1:1')).toBeNull()
    expect(normaliseReference('John 99:1')).toBeNull()
    expect(normaliseReference('Hebrews 4:10-9')).toBeNull()
  })

  it('names the five retrieval tools the loop exposes', () => {
    expect(GENERAL_TOOL_NAMES).toEqual([
      'search_scripture',
      'read_passage',
      'find_cross_references',
      'lookup_word',
      'search_church_writers',
    ])
  })
})

describe('general-mode post-generation verification', () => {
  it('passes a reply whose references and quotations were retrieved', () => {
    const answer =
      'Hebrews 4:9 says, “So then, there remains a Sabbath rest for the people of God.” That is the rest Matthew 11:28 invites you into.'
    const result = verifyGeneralAnswer(answer, evidence, 'what does the Bible say about rest?')
    expect(result.status).toBe('verified')
    expect(result.unverified).toEqual([])
    expect(result.checked.references).toBe(2)
    expect(result.checked.quotations).toBe(1)
    expect(result.references.map((item) => item.status)).toEqual(['retrieved', 'linked'])
  })

  it('treats a reference before the quotation as a citation cue', () => {
    const answer =
      'Here it is, from Hebrews 4:9: “So then, there remains a Sabbath rest for the people of God.”'
    const result = verifyGeneralAnswer(answer, evidence)
    expect(result.checked.quotations).toBe(1)
    expect(result.quotations[0]?.status).toBe('matched')
    expect(result.status).toBe('verified')
  })

  it('flags an invented reference the turn never read', () => {
    const answer =
      'As 1 Timothy 6:10 says, “For the love of money is a root of all kinds of evils.” Hebrews 4:9 promises rest.'
    const result = verifyGeneralAnswer(answer, evidence)
    expect(result.status).toBe('partial')
    expect(result.unverified).toContainEqual({ kind: 'reference', text: '1 Timothy 6:10' })
    expect(result.unverified).toContainEqual({
      kind: 'quotation',
      text: 'For the love of money is a root of all kinds of evils.',
    })
    // The retrieved reference survives the check untouched.
    expect(result.references).toContainEqual({ reference: 'Hebrews 4:9', status: 'retrieved' })
  })

  it('does not flag a reply that quotes the reader back to themselves', () => {
    const question = 'I feel like I cannot switch off and I am exhausted all the time.'
    const answer =
      'You said, “I cannot switch off and I am exhausted all the time.” Hebrews 4:9 speaks to that.'
    const result = verifyGeneralAnswer(answer, evidence, question)
    expect(result.status).toBe('verified')
    expect(result.quotations[0]?.status).toBe('reader')
  })

  it('matches a quotation that spans verse markers in a chapter read', () => {
    const chapter: GeneralEvidence[] = [
      {
        kind: 'passage',
        reference: 'Philippians 4',
        source: 'ESV',
        text:
          '[6] do not be anxious about anything, but in everything by prayer and supplication with thanksgiving let your requests be made known to God. [7] And the peace of God, which surpasses all understanding, will guard your hearts and your minds in Christ Jesus.',
        chapters: ['Philippians 4'],
      },
    ]
    const answer =
      '“do not be anxious about anything, but in everything by prayer and supplication with thanksgiving let your requests be made known to God. And the peace of God, which surpasses all understanding, will guard your hearts and your minds in Christ Jesus” (Philippians 4:6–7, ESV).'
    const result = verifyGeneralAnswer(answer, chapter)
    expect(result.quotations[0]?.status).toBe('matched')
    expect(result.status).toBe('verified')
  })

  it('matches a quotation that spans two verses labelled with their own citations', () => {
    // The packet's passage text is `${reference} ${verse}` per line, not the
    // general reader's `[6]` markers. The label is an address, not a word; a
    // faithful quote across John 3:14–15 must not fail because "John 3:15"
    // sits where the punctuation was.
    const chapter: GeneralEvidence[] = [
      {
        kind: 'passage',
        reference: 'John 3',
        source: 'ESV',
        text:
          'John 3:14 And as Moses lifted up the serpent in the wilderness, so must the Son of Man be lifted up,\nJohn 3:15 that whoever believes in him may have eternal life.',
        chapters: ['John 3'],
      },
    ]
    const answer =
      '“as Moses lifted up the serpent in the wilderness, so must the Son of Man be lifted up, that whoever believes in him may have eternal life” (John 3:14–15, ESV).'
    const result = verifyGeneralAnswer(answer, chapter)
    expect(result.quotations[0]?.status).toBe('matched')
    expect(result.status).toBe('verified')
  })

  it('pairs a short quoted word without swallowing the quotation after it', () => {
    const answer =
      'That word "guard" is a picture of watchfulness. Peter says, "Cast all your anxiety on him, because he cares for you."'
    const cast: GeneralEvidence[] = [
      {
        kind: 'passage',
        reference: '1 Peter 5:7',
        source: 'ESV',
        text: 'Cast all your anxiety on him, because he cares for you.',
        verses: ['1 Peter 5:7'],
      },
    ]
    const result = verifyGeneralAnswer(answer, cast)
    expect(result.quotations).toHaveLength(1)
    expect(result.quotations[0]?.status).toBe('matched')
    expect(result.status).toBe('verified')
  })

  it('checks each side of an ellipsis separately', () => {
    const answer =
      'He was moved: "out of pity for him... released him and forgave him the debt" (Matthew 18:27, ESV).'
    const parable: GeneralEvidence[] = [
      {
        kind: 'passage',
        reference: 'Matthew 18:27',
        source: 'ESV',
        text:
          'And out of pity for him, the master of that servant released him and forgave him the debt.',
        verses: ['Matthew 18:27'],
      },
    ]
    const result = verifyGeneralAnswer(answer, parable)
    expect(result.quotations[0]?.status).toBe('matched')
    expect(result.status).toBe('verified')
  })

  it('ignores a quoted prayer that is not presented as scripture', () => {
    const answer =
      'Read Exodus 20:8–11 slowly, and pray something like, “Lord, you rested; teach me to rest as someone who is yours.”'
    const result = verifyGeneralAnswer(answer, evidence)
    expect(result.quotations).toEqual([])
    // "Read …" is a recommendation, not a citation, so it is not checked.
    expect(result.references).toEqual([])
    expect(result.status).toBe('verified')
  })

  it('treats a dash-introduced reading instruction as a recommendation', () => {
    const answer = 'One practical next step — read Matthew 18 this week.'
    const result = verifyGeneralAnswer(answer, [])
    expect(result.references).toEqual([])
    expect(result.status).toBe('verified')
  })

  it('recognises a reading instruction whose reference is a clause away', () => {
    const answer =
      'If you want to sit with this, read the verses just before it — 1 Timothy 6:6–10 — where Paul sets contentment alongside the warning.'
    const result = verifyGeneralAnswer(answer, [])
    expect(result.references).toEqual([])
    expect(result.status).toBe('verified')
  })

  it('does not let a closing reading instruction turn rhetoric into a citation', () => {
    // The observed turn: a doctrine answer put its own phrase in quotation
    // marks, then recommended a chapter to read. The chapter is a reading
    // instruction, so it cannot be the source of the quoted phrase.
    const answer =
      'So we don’t wander off into either “three gods” or “one God in three costumes.” If you want a next step, read John 14–16 slowly in one sitting.'
    const result = verifyGeneralAnswer(answer, [])
    expect(result.quotations).toEqual([])
    expect(result.references).toEqual([])
    expect(result.status).toBe('verified')
  })

  it('does not check a short phrase against a chapter it only asks the reader to read', () => {
    const answer =
      'One practical next step: read Romans 8 slowly this week, all of it, not just the end. Let the chapter walk you from “no condemnation” through the Spirit’s help in your weakness.'
    const result = verifyGeneralAnswer(answer, [])
    expect(result.quotations).toEqual([])
    expect(result.references).toEqual([])
    expect(result.status).toBe('verified')
  })

  it('still checks an unread quotation that names its source outside a reading instruction', () => {
    const answer =
      'The letter to the Hebrews opens by quoting God’s own address to the Son: “Your throne, O God, is forever and ever” (Hebrews 1:8, ESV).'
    const result = verifyGeneralAnswer(answer, [])
    expect(result.quotations).toEqual([
      { text: 'Your throne, O God, is forever and ever', status: 'unmatched' },
    ])
    expect(result.status).toBe('partial')
  })

  it('still checks a quotation a citation cue introduces, even beside a reading instruction', () => {
    const answer =
      'Paul says, “For I am sure that neither death nor life,” and read Romans 8 this week to see the whole list.'
    const result = verifyGeneralAnswer(answer, [])
    expect(result.unverified).toContainEqual({
      kind: 'quotation',
      text: 'For I am sure that neither death nor life,',
    })
    expect(result.status).toBe('partial')
  })

  it('leaves the reply text alone; the annotation is additive', () => {
    const answer = 'Genesis 1:1 is not in this turn’s evidence.'
    const result = verifyGeneralAnswer(answer, evidence)
    expect(result.status).toBe('partial')
    expect(result.unverified[0]).toEqual({ kind: 'reference', text: 'Genesis 1:1' })
  })

  it('puts the answer’s own citations before unrelated search rows', () => {
    const steps = generalNextSteps(
      [{ kind: 'cross-reference', reference: 'Genesis 14:16', source: 'OpenBible', text: '' }],
      ['Hebrews 4:9'],
    )
    expect(steps[0]).toEqual({ label: 'Read Hebrews 4:9', question: 'What does Hebrews 4:9 say?' })
    expect(steps).toHaveLength(2)
  })
})
