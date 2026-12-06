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

/**
 * The caps are a cost bound, not a truncation policy. A reply that asserts more
 * than 24 references or 16 quotations must not be called `verified` because its
 * first 24/16 happened to be clean: the claims the check never reached are
 * counted in `unchecked`, and any of them forces `partial`.
 */
describe('general-mode verification caps', () => {
  const psalmVerses = (count: number) =>
    Array.from({ length: count }, (_, i) => `Psalms 119:${i + 1}`)
  const referenceEvidence = (references: string[]): GeneralEvidence[] => [
    { kind: 'passage', reference: 'Psalms 119', source: 'AIV', text: '', verses: references },
  ]
  const sentences = (references: string[]) => `${references.join('; ')}.`

  it('does not verify 26 retrieved references when 4 invented ones sit past the cap', () => {
    const retrieved = psalmVerses(26)
    const invented = ['Genesis 51:1', 'John 99:1', 'Psalms 200:1', 'Zephaniah 9:99']
    const result = verifyGeneralAnswer(
      sentences([...retrieved, ...invented]),
      referenceEvidence(retrieved),
    )

    // The cap examined references 1–24: two retrieved and all four invented
    // references were never looked at, and the four are not in `unverified`
    // precisely because nothing examined them.
    expect(result.checked.references).toBe(24)
    expect(result.unchecked).toEqual({ references: 6, quotations: 0 })
    expect(result.unverified).toEqual([])
    expect(result.status).not.toBe('verified')
    expect(result.status).toBe('partial')
  })

  it('verifies a reply that fills both caps exactly', () => {
    const retrieved = psalmVerses(24)
    const result = verifyGeneralAnswer(sentences(retrieved), referenceEvidence(retrieved))

    expect(result.checked.references).toBe(24)
    expect(result.unchecked).toEqual({ references: 0, quotations: 0 })
    expect(result.status).toBe('verified')
  })

  it('flags an invented reference inside the cap and names it', () => {
    const retrieved = psalmVerses(23)
    const result = verifyGeneralAnswer(
      sentences([...retrieved, 'Genesis 51:1']),
      referenceEvidence(retrieved),
    )

    expect(result.checked.references).toBe(24)
    expect(result.unchecked).toEqual({ references: 0, quotations: 0 })
    expect(result.unverified).toContainEqual({ kind: 'reference', text: 'Genesis 51:1' })
    expect(result.status).toBe('partial')
  })
})

describe('general-mode quotation caps', () => {
  const QUOTES = [
    'the morning light is gentle',
    'a river runs through the valley',
    'bread is broken at the table',
    'the shepherd knows his sheep',
    'wisdom calls from the street',
    'the harvest is finally ready',
    'a lamp burns through the night',
    'the foundation holds the house',
    'mercy follows every morning',
    'the gate stands open wide',
    'a song rises from the deep',
    'the vineyard waits for rain',
    'truth walks beside the humble',
    'the promise never grows old',
    'peace guards the anxious heart',
    'hope anchors the weary soul',
  ]
  const BEYOND = ['the dragon guards a golden tower', 'the moon whispers to the sea']
  const quoted = (phrases: string[]) => phrases.map((phrase) => `It says, “${phrase}.”`).join(' ')
  const quotationEvidence = (phrases: string[]): GeneralEvidence[] => [
    {
      kind: 'passage',
      reference: 'Psalms 119',
      source: 'AIV',
      text: `${phrases.join('. ')}.`,
      chapters: ['Psalms 119'],
    },
  ]

  it('does not verify 16 matched quotations when 2 unmatched ones sit past the cap', () => {
    const result = verifyGeneralAnswer(
      quoted([...QUOTES, ...BEYOND]),
      quotationEvidence(QUOTES),
    )

    expect(result.checked.quotations).toBe(16)
    expect(result.unchecked).toEqual({ references: 0, quotations: 2 })
    // The two beyond the cap are not named as untraceable: they were never
    // examined, which is exactly why the turn cannot be `verified`.
    expect(result.unverified).toEqual([])
    expect(result.status).toBe('partial')
  })

  it('verifies a reply that fills the quotation cap exactly', () => {
    const result = verifyGeneralAnswer(quoted(QUOTES), quotationEvidence(QUOTES))

    expect(result.checked.quotations).toBe(16)
    expect(result.unchecked).toEqual({ references: 0, quotations: 0 })
    expect(result.status).toBe('verified')
  })

  it('flags an unmatched quotation inside the cap and names it', () => {
    const result = verifyGeneralAnswer(
      quoted([...QUOTES.slice(0, 15), BEYOND[0]!]),
      quotationEvidence(QUOTES),
    )

    expect(result.checked.quotations).toBe(16)
    expect(result.unchecked).toEqual({ references: 0, quotations: 0 })
    expect(result.unverified).toContainEqual({ kind: 'quotation', text: `${BEYOND[0]}.` })
    expect(result.status).toBe('partial')
  })
})

/**
 * A `Name chapter:verse` claim naming a book the corpus does not hold.
 *
 * Both reference patterns require a known book, so before this block a reply
 * citing "Nephi 3:14" was not extracted at all and was certified `verified`
 * against the rest of its evidence — the same silent hole the caps block
 * closes, in a different place. The direction is the safe one: an unknown name
 * is `not_retrieved` and named, never a match, and the reply's own text is not
 * touched.
 *
 * Two guards are pinned here because they are what keeps the detector from
 * crying wolf: document furniture ("Table 3:14") is not a citation, and a work
 * the turn actually read ("Confessions 3:14") is `linked`, not an invention.
 */
describe('general-mode verification of unknown citations', () => {
  const evidence: GeneralEvidence[] = [
    {
      kind: 'passage',
      reference: 'John 1:14',
      source: 'ESV',
      text: 'And the Word became flesh and dwelt among us.',
      verses: ['John 1:14'],
    },
  ]

  it('does not verify a reply citing a book outside the corpus', () => {
    const result = verifyGeneralAnswer(
      'As Nephi 3:14 says, the Word became flesh (John 1:14, ESV).',
      evidence,
    )

    expect(result.status).toBe('partial')
    expect(result.unverified).toContainEqual({ kind: 'reference', text: 'Nephi 3:14' })
    expect(result.references).toContainEqual({ reference: 'Nephi 3:14', status: 'not_retrieved' })
    // The retrieved claim beside it is still credited.
    expect(result.references).toContainEqual({ reference: 'John 1:14', status: 'retrieved' })
  })

  it('names every unknown citation, including a multi-word work', () => {
    const result = verifyGeneralAnswer(
      'See Hezekiah 4:9, Melchizedek 12:1 and the Gospel of Thomas 12:3, beside John 1:14.',
      evidence,
    )

    expect(result.status).toBe('partial')
    // The claim is reported as the reply phrased it, article included.
    expect(result.unverified.map((claim) => claim.text)).toEqual([
      'Hezekiah 4:9',
      'Melchizedek 12:1',
      'the Gospel of Thomas 12:3',
    ])
  })

  it('reads a single capitalised word as the name, not the word before it', () => {
    // "As Nephi 3:14" must yield "Nephi", not "As Nephi".
    const result = verifyGeneralAnswer('Nephi 3:14 is not in the evidence.', evidence)
    expect(result.unverified[0]).toEqual({ kind: 'reference', text: 'Nephi 3:14' })
  })

  it('resolves an expanded canonical title to its book rather than inventing a claim', () => {
    // "the Gospel of John 3:16" is John 3:16. Spelling the title out must not
    // produce a second, untraceable claim — that would put a caution line on a
    // faithful reply and burn a cap slot.
    for (const [answer, book] of [
      ['The Gospel of John 1:14 says the Word became flesh.', 'John 1:14'],
      ['The Gospel according to John 1:14 says the Word became flesh.', 'John 1:14'],
      ['The Book of John 1:14 says the Word became flesh.', 'John 1:14'],
    ] as const) {
      const result = verifyGeneralAnswer(answer, evidence)
      expect(result.status).toBe('verified')
      expect(result.references).toContainEqual({ reference: book, status: 'retrieved' })
      // One claim, not the title form beside the bare form.
      expect(result.references).toHaveLength(1)
    }
  })

  it('resolves Letter/Epistle/Acts titles and keeps an ordinal', () => {
    for (const [answer, book] of [
      ['The Letter to the Romans 8:1 says there is no condemnation.', 'Romans 8:1'],
      ['The Epistle to the Hebrews 11:1 defines faith.', 'Hebrews 11:1'],
      ['The Acts of the Apostles 2:38 calls for repentance.', 'Acts 2:38'],
      ['The First Epistle to the Corinthians 13:4 defines love.', '1 Corinthians 13:4'],
    ] as const) {
      const result = verifyGeneralAnswer(answer, evidence)
      // Not in this turn's evidence, so it is a real untraced claim — but it
      // names the right book once, not a fragment like "Corinthians 13:4".
      expect(result.references).toEqual([{ reference: book, status: 'not_retrieved' }])
    }
  })

  it('keeps the ordinal on a numbered book, so 1 John is not the Gospel', () => {
    const result = verifyGeneralAnswer('1 John 4:8 says God is love.', [
      { kind: 'passage', reference: '1 John 4:8', source: 'ESV', text: 'God is love.', verses: ['1 John 4:8'] },
    ])
    expect(result.status).toBe('verified')
    expect(result.references).toEqual([{ reference: '1 John 4:8', status: 'retrieved' }])
  })

  it('reads a roman numeral ordinal as the numbered book, not the bare one', () => {
    // The book list holds "1 John", not "I John", so the bare loop would read
    // this as the Gospel of John and credit the wrong passage.
    const result = verifyGeneralAnswer('I John 4:8 says God is love.', [
      { kind: 'passage', reference: '1 John 4:8', source: 'ESV', text: 'God is love.', verses: ['1 John 4:8'] },
    ])
    expect(result.status).toBe('verified')
    expect(result.references).toEqual([{ reference: '1 John 4:8', status: 'retrieved' }])
  })

  it('does not read a fragment of a multi-word book as a second book', () => {
    // "Song Of Songs 1:1" is one citation. The bare branch would otherwise
    // read its last word as a book ("Songs 1:1") and report a faithful
    // citation as an invention.
    const result = verifyGeneralAnswer('Song Of Songs 1:1 says let him kiss me.', [
      {
        kind: 'passage',
        reference: 'Song of Songs 1:1',
        source: 'AIV',
        text: 'Let him kiss me with the kisses of his mouth.',
        verses: ['Song of Songs 1:1'],
      },
    ])
    expect(result.status).toBe('verified')
    expect(result.references).toEqual([{ reference: 'Song of Songs 1:1', status: 'retrieved' }])
  })

  it('credits a phrase that ends in a book rather than inventing a work', () => {
    // "the Septuagint of Genesis 1:1" is a claim about Genesis 1:1, so it is
    // checked as that claim — not reported as a work named "Septuagint of
    // Genesis".
    const result = verifyGeneralAnswer("'In the beginning' echoes the Septuagint of Genesis 1:1.", [
      {
        kind: 'passage',
        reference: 'Genesis 1:1',
        source: 'AIV',
        text: 'In the beginning God created the heaven and the earth.',
        verses: ['Genesis 1:1'],
      },
    ])
    expect(result.status).toBe('verified')
    expect(result.references).toEqual([{ reference: 'Genesis 1:1', status: 'retrieved' }])
  })

  it('does not read a language label or a map scale as a book', () => {
    // "English 6:13" names a versification, not a book; "1:50m" is a map
    // scale, not a citation.
    const versification = verifyGeneralAnswer('Hebrew 7:1 is English 6:13 in the versification.', [])
    expect(versification.references.map((entry) => entry.reference)).not.toContain('English 6:13')
    expect(versification.unverified.map((claim) => claim.text)).not.toContain('English 6:13')

    const scale = verifyGeneralAnswer('Built from Natural Earth 1:50m public data.', [])
    expect(scale.references).toEqual([])
  })

  it('does not treat document furniture as a citation', () => {
    for (const answer of [
      'Table 3:14 shows the numbers, and John 1:14 says the Word became flesh.',
      'Section III 3:14 is irrelevant, but John 1:14 says the Word became flesh.',
    ]) {
      const result = verifyGeneralAnswer(answer, evidence)
      expect(result.status).toBe('verified')
      expect(result.unverified).toEqual([])
    }
  })

  it('does not flag a work the turn actually read as an invention', () => {
    const read = [
      ...evidence,
      {
        kind: 'historical' as const,
        reference: 'Augustine, Confessions 3.14',
        source: 'historical_texts' as const,
        text: 'Thou wert with me, and I was not with thee.',
      },
    ]
    const answer =
      'Augustine says thou wert with me (Confessions 3:14), and John 1:14 says the Word became flesh.'

    const traced = verifyGeneralAnswer(answer, read)
    // Something read backs it, so it is not "could not be traced"; the exact
    // verse split is still not claimed as verified.
    expect(traced.references).toContainEqual({ reference: 'Confessions 3:14', status: 'linked' })
    expect(traced.unverified).toEqual([])

    const untraced = verifyGeneralAnswer(answer, evidence)
    expect(untraced.status).toBe('partial')
    expect(untraced.unverified).toContainEqual({ kind: 'reference', text: 'Confessions 3:14' })
  })
})
