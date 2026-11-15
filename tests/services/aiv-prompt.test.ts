/**
 * The AIV prompt: deduplication, size pins, and prompt provenance.
 *
 * What went wrong
 * ---------------
 * The route assembled the prompt in three places, and each one looped over the
 * same verse words and printed the same lexicon `definition` again:
 *
 *  - `Lexical Highlights` (first 12 occurrences),
 *  - `**Temporal Word Meanings:**` (first 10 — and with `semantic_evolution`
 *    empty, "temporal meaning" *was* the definition),
 *  - `**Key Words (with Contextual Meanings):**` (first 10, with the definition
 *    printed a second time under a `Definition:` label).
 *
 * Measured on live rows on 2026-11-15, those three blocks were 94.8% of the
 * Hebrew prompt for Isaiah 53:5 (41,879 of 44,199 characters), and the same
 * definition string appeared two or three times. Everything here is offline and
 * pinned: a change that re-inflates the prompt must edit a constant, and the
 * comment on that constant says what to do instead.
 */
import { describe, expect, it } from 'vitest'
import {
  AIV_PROMPT_VERSION,
  aivPromptProvenance,
  aivPromptStamp,
  buildAivPrompt,
  dedupeLexiconWords,
  promptFingerprint,
  renderAivPrompt,
  stripLexiconArtefacts,
  type AivPromptInput,
  type AivPromptWord,
} from '@/lib/aiv/prompt'

/** A distinctive definition, long enough to be unmistakable in the prompt. */
const MARKER = 'covenant loyalty shown by keeping faith with a sworn agreement'

function hebrewWord(index: number, overrides: Partial<AivPromptWord> = {}): AivPromptWord {
  return {
    lemma: `לֵב${index}`,
    strongsNumber: `H${1000 + index}`,
    definition: `${MARKER} (entry ${index})`,
    semanticDomains: ['Heart', 'Mind'],
    frequency: 100 + index,
    ...overrides,
  }
}

function greekWord(index: number, overrides: Partial<AivPromptWord> = {}): AivPromptWord {
  return {
    lemma: `λόγος${index}`,
    strongsNumber: `G${3000 + index}`,
    definition: 'a word, speech, or account (entry ' + index + ')',
    semanticDomains: ['Communication'],
    frequency: 10 + index,
    ...overrides,
  }
}

function occurrences<T>(count: number, build: (index: number) => T): T[] {
  return Array.from({ length: count }, (_, index) => build(index))
}

function input(overrides: Partial<AivPromptInput> = {}): AivPromptInput {
  return {
    sourceLanguage: 'hebrew',
    style: 'theological',
    passage: 'Genesis 1:1',
    originalText: 'בְּרֵאשִׁית בָּרָא',
    transliteration: 'bereshit bara',
    words: occurrences(12, (index) => hebrewWord(index)),
    ...overrides,
  }
}

describe('AIV prompt deduplication', () => {
  it('opens one lexicon entry per distinct lemma/Strong\'s pair, not per occurrence', () => {
    // The same word twice is the same lexicon row: same definition, same
    // domains, same frequency. The old prompt printed it twice in every block.
    const words = [hebrewWord(1), hebrewWord(1), hebrewWord(2)]
    const entries = dedupeLexiconWords(words)
    expect(entries.map((entry) => entry.word.strongsNumber)).toEqual(['H1001', 'H1002'])
  })

  it('keeps a different lemma with the same Strong\'s number as its own entry', () => {
    // A prefixed form carries the same number but is a different word in the
    // verse; merging on the number alone would hide that the form occurs.
    const words = [
      hebrewWord(1, { lemma: 'אֶרֶץ' }),
      hebrewWord(1, { lemma: 'הָאָרֶץ' }),
    ]
    expect(dedupeLexiconWords(words)).toHaveLength(2)
  })

  it('states each definition exactly once', () => {
    const prompt = renderAivPrompt(input({ words: occurrences(12, (index) => hebrewWord(index)) }))
    const occurrencesOfMarker = prompt.split('covenant loyalty').length - 1
    expect(occurrencesOfMarker).toBe(12)
    for (let index = 0; index < 12; index += 1) {
      expect(prompt.split(`(entry ${index})`).length - 1).toBe(1)
    }
  })

  it('caps the lexicon at twelve distinct words, as the widest old block did', () => {
    const prompt = renderAivPrompt(input({ words: occurrences(20, (index) => hebrewWord(index)) }))
    expect(prompt.split('  Definition: ').length - 1).toBe(12)
    expect(prompt).toContain('(entry 11)')
    expect(prompt).not.toContain('(entry 12)')
  })

  it('does not reintroduce a duplicate definition through the temporal path', () => {
    // `applyTemporalTranslation` falls back to the base definition when no
    // stored row matches. That fallback is not a temporal meaning, and the
    // renderer must not print it as one.
    const prompt = renderAivPrompt(
      input({
        words: [hebrewWord(1)],
        wordIntelligence: [{ sense: null, temporal: null }],
      }),
    )
    expect(prompt.split(MARKER).length - 1).toBe(1)
    expect(prompt).not.toContain('Temporal meaning')
  })
})

describe('AIV prompt unique content', () => {
  it('keeps frequency, domains and per-word fields', () => {
    const prompt = renderAivPrompt(input({ words: [hebrewWord(1), hebrewWord(2)] }))
    // `hebrew_words.frequency` is an Old Testament count (H7225 = 51); the old
    // label said NT for every Hebrew word the prompt ever printed.
    expect(prompt).toContain('- לֵב1 (H1001) · 101 occurrences in OT')
    expect(prompt).toContain('  Semantic domains: Heart, Mind')
  })

  it('prints a stored word sense only when it is not the definition or a domain', () => {
    const withStored = renderAivPrompt(
      input({
        words: [hebrewWord(1)],
        wordIntelligence: [{ sense: 'inner person', temporal: null }],
      }),
    )
    expect(withStored).toContain('  Stored word sense: inner person')

    const withDomain = renderAivPrompt(
      input({
        words: [hebrewWord(1)],
        wordIntelligence: [{ sense: 'Heart', temporal: null }],
      }),
    )
    expect(withDomain).not.toContain('Stored word sense')

    const withPrefix = renderAivPrompt(
      input({
        words: [hebrewWord(1)],
        wordIntelligence: [{ sense: `${MARKER} (entry 1)`, temporal: null }],
      }),
    )
    expect(withPrefix).not.toContain('Stored word sense')
  })

  it('keeps a stored temporal meaning that the evolution section does not list', () => {
    const prompt = renderAivPrompt(
      input({
        words: [hebrewWord(1)],
        wordIntelligence: [
          {
            sense: null,
            temporal: {
              value: 'the seat of the will, not the organ',
              source: 'evolution',
              period: '1st Century Palestine',
            },
          },
        ],
      }),
    )
    expect(prompt).toContain('  Temporal meaning: the seat of the will, not the organ')
  })

  it('does not repeat a temporal meaning the evolution section already lists', () => {
    const prompt = renderAivPrompt(
      input({
        words: [hebrewWord(1)],
        wordIntelligence: [
          {
            sense: null,
            temporal: {
              value: 'the seat of the will',
              source: 'evolution',
              period: '1st Century Palestine',
            },
          },
        ],
        context: {
          semanticEvolution: [
            {
              lemma: 'לֵב1',
              strongsNumber: 'H1001',
              periods: [{ period: '1st Century Palestine', meaning: 'the seat of the will' }],
            },
          ],
        },
      }),
    )
    // Once in the evolution section, and not a second time on the entry.
    expect(prompt.split('the seat of the will').length - 1).toBe(1)
  })

  it('keeps a political meaning and its note, which have no other home', () => {
    const prompt = renderAivPrompt(
      input({
        words: [hebrewWord(1)],
        wordIntelligence: [
          {
            sense: null,
            temporal: {
              value: 'imperial allegiance',
              source: 'political',
              period: '1st Century Palestine',
              note: 'Political context: the term shifts under occupation',
            },
          },
        ],
      }),
    )
    expect(prompt).toContain('  Political meaning: imperial allegiance')
    expect(prompt).toContain('  Note: Political context: the term shifts under occupation')
  })

  it('keeps the historical, authorial, political and cultural sections', () => {
    const prompt = renderAivPrompt(
      input({
        context: {
          historical: {
            historical_period: 'Early Roman Empire',
            writing_date: 'AD 57',
            cultural_moment: 'Urban diaspora',
          },
          authorial: {
            author: 'Paul',
            education: 'Rabbinic',
            rhetorical_style: 'Diatribe',
            theological_concerns: ['justification', 'union with Christ'],
          },
          political: { ruling_power: 'Rome', religious_tensions: 'present' },
          culturalConcepts: [
            {
              concept: 'patronage',
              ancient_definition: 'a reciprocal bond',
              modern_bridge: 'mentorship',
              translation_note: 'not a wage relation',
            },
          ],
          passage: { book: 'Romans', author: 'Paul', date: 'AD 57', genre: 'epistle', audience: 'Rome' },
        },
      }),
    )
    expect(prompt).toContain('- Period: Early Roman Empire')
    expect(prompt).toContain('- Education: Rabbinic')
    expect(prompt).toContain('- Theological Concerns: justification, union with Christ')
    expect(prompt).toContain('- Ruling Power: Rome')
    expect(prompt).toContain('  Modern Bridge: mentorship')
    expect(prompt).toContain('- Genre: epistle')
  })

  it('keeps the BHSA discourse block and its context window', () => {
    const prompt = renderAivPrompt(
      input({
        words: [
          hebrewWord(1, {
            bhsaClauseDomains: ['narrative'],
            bhsaClauseRelations: ['continuation'],
            bhsaPhraseFunctions: ['predicate'],
            contextWindow: 'בְּרֵאשִׁית בָּרָא אֱלֹהִים',
          }),
        ],
      }),
    )
    expect(prompt).toContain('**BHSA Discourse Highlights:**')
    expect(prompt).toContain('  Clause Domains: narrative')
    expect(prompt).toContain('  Clause Relations: continuation')
    expect(prompt).toContain('  Phrase Functions: predicate')
    expect(prompt).toContain('  Context Window: בְּרֵאשִׁית בָּרָא אֱלֹהִים')
  })

  it('keeps the lexicon fallback section, part of speech included', () => {
    const prompt = renderAivPrompt(
      input({
        words: [],
        context: {
          fallbackLexical: [
            {
              lemma: 'λόγος',
              strongsNumber: 'G3056',
              definition: 'a word',
              partOfSpeech: 'noun',
              semanticDomains: ['Communication'],
              frequency: 330,
            },
          ],
        },
      }),
    )
    expect(prompt).toContain('**Lexical Data from Greek Lexicon:**')
    expect(prompt).toContain('  Part of Speech: noun')
    expect(prompt).toContain('  Frequency in NT: 330 occurrences')
  })

  it('still asks for English output', () => {
    const prompt = renderAivPrompt(input())
    expect(prompt).toContain('Translate the following hebrew passage into English')
  })
})

describe('AIV prompt does not print import artefacts or placeholders', () => {
  it('strips the stored `[object Object]` artefact from a definition', () => {
    // 6,947 hebrew_words rows carried `Source: [object Object]` and 44 carried
    // `Usage: [object Object],[object Object]`, because the importer
    // stringified an XML node. The real source string is lost, so the field is
    // omitted rather than invented.
    expect(stripLexiconArtefacts('to be stupid, foolish Source: [object Object]')).toBe(
      'to be stupid, foolish',
    )
    expect(
      stripLexiconArtefacts('Usage: [object Object],[object Object] to afflict, oppress'),
    ).toBe('Usage: to afflict, oppress')
  })

  it('leaves a clean definition byte-identical, including BDB apparatus', () => {
    // The guard must not be a truncation: BDB distinguishes senses, and cutting
    // it can invert a word's meaning.
    const clean =
      'BDB:\n1) inner man, mind, will, heart\n  1a) inner part, midst\n2) (meton.) the man himself'
    expect(stripLexiconArtefacts(clean)).toBe(clean)
  })

  it('never lets the artefact reach the rendered prompt', () => {
    const prompt = renderAivPrompt(
      input({
        words: [
          hebrewWord(1, { definition: 'to be stupid Source: [object Object]' }),
          hebrewWord(2, {
            definition: 'Usage: [object Object],[object Object] to afflict',
          }),
        ],
      }),
    )
    expect(prompt).not.toContain('[object Object]')
    expect(prompt).toContain('  Definition: to be stupid')
    expect(prompt).toContain('  Definition: Usage: to afflict')
  })

  it('omits a definition line that is empty rather than printing `N/A`', () => {
    const prompt = renderAivPrompt(input({ words: [hebrewWord(1, { definition: '   ' })] }))
    expect(prompt).not.toContain('Definition: N/A')
    expect(prompt).not.toContain('N/A')
    // The entry itself survives: the lemma, number and domains are still useful.
    expect(prompt).toContain('- לֵב1 (H1001)')
  })

  it('omits a context line it cannot fill instead of printing `Unknown`', () => {
    // `Cultural Moment` read `Unknown` on every verse for its whole life,
    // because `get_historical_context` never returned `description`. A constant
    // placeholder is worse than no line: it spends prompt space and teaches the
    // model that context is unavailable.
    const prompt = renderAivPrompt(
      input({
        words: [hebrewWord(1)],
        context: {
          historical: { historical_period: 'Early Roman Empire' },
          political: { ruling_power: '' },
          passage: { book: 'Genesis' },
          culturalConcepts: [{ concept: 'patronage' }],
        },
      }),
    )
    expect(prompt).toContain('- Period: Early Roman Empire')
    expect(prompt).not.toContain('Unknown')
    expect(prompt).not.toContain('N/A')
    expect(prompt).not.toContain('- Writing Date:')
    expect(prompt).not.toContain('- Cultural Moment:')
    expect(prompt).not.toContain('**Political Context:**')
  })

  it('still prints Cultural Moment when a description was supplied', () => {
    // The line is not deleted, it is conditional: `historical_contexts.description`
    // now reaches the prompt through the table rather than the RPC.
    const prompt = renderAivPrompt(
      input({
        words: [hebrewWord(1)],
        context: {
          historical: {
            historical_period: 'Neo-Assyrian Crisis',
            cultural_moment: 'Judah pays tribute while Assyria consolidates the Levant',
          },
        },
      }),
    )
    expect(prompt).toContain('- Cultural Moment: Judah pays tribute while Assyria')
  })
})

/**
 * Size pins.
 *
 * These are the regression guard for the cost fix. The numbers move only when
 * the prompt moves; if a failure here is intended, bump `AIV_PROMPT_VERSION`
 * and update the pin in the same commit, so a cache row's `metadata` says which
 * prompt produced it.
 */
describe('AIV prompt size pins', () => {
  const HEBREW_FIXTURE = input({
    words: occurrences(12, (index) => hebrewWord(index)),
    wordIntelligence: occurrences(12, () => ({ sense: null, temporal: null })),
    context: {
      historical: {
        historical_period: 'Early Roman Empire',
        writing_date: 'AD 57',
        cultural_moment: 'Urban diaspora',
      },
      passage: { book: 'Romans', author: 'Paul' },
      semanticDomainsPresent: ['Heart', 'Mind'],
    },
  })

  const GREEK_FIXTURE = input({
    sourceLanguage: 'greek',
    style: 'theological',
    passage: 'John 1:1',
    originalText: 'ἐν ἀρχῇ ἦν ὁ λόγος',
    transliteration: 'en archē ēn ho logos',
    words: occurrences(12, (index) => greekWord(index)),
    wordIntelligence: occurrences(12, () => ({ sense: null, temporal: null })),
    context: {
      historical: { historical_period: '1st Century Palestine' },
      passage: { book: 'John', author: 'John' },
      semanticDomainsPresent: ['Communication'],
    },
  })

  it('keeps the Hebrew fixture at its deduplicated size', () => {
    const prompt = renderAivPrompt(HEBREW_FIXTURE)
    // 12 words x (header + definition + domains) + context + instructions.
    expect(prompt.length).toBe(HEBREW_FIXTURE_CHARS)
    expect(promptFingerprint(prompt)).toBe(HEBREW_FIXTURE_FINGERPRINT)
  })

  it('keeps the Greek fixture at its deduplicated size', () => {
    const prompt = renderAivPrompt(GREEK_FIXTURE)
    expect(prompt.length).toBe(GREEK_FIXTURE_CHARS)
  })

  it('stamps the current version and a fingerprint of the rendered bytes', () => {
    const result = buildAivPrompt(HEBREW_FIXTURE)
    expect(result.version).toBe(AIV_PROMPT_VERSION)
    expect(result.fingerprint).toBe(promptFingerprint(result.prompt))
    expect(result.chars).toBe(result.prompt.length)
  })
})

describe('AIV prompt provenance', () => {
  it('treats a missing or unusable stamp as legacy, without throwing', () => {
    for (const metadata of [undefined, null, {}, [], 'string', 7, { fallback: false }]) {
      expect(aivPromptProvenance(metadata)).toEqual({
        status: 'legacy',
        version: null,
        fingerprint: null,
      })
    }
  })

  it('treats a half stamp as legacy rather than guessing', () => {
    expect(aivPromptProvenance({ promptVersion: AIV_PROMPT_VERSION })).toEqual({
      status: 'legacy',
      version: null,
      fingerprint: null,
    })
    expect(aivPromptProvenance({ promptFingerprint: 'abc12345' })).toEqual({
      status: 'legacy',
      version: null,
      fingerprint: null,
    })
  })

  it("reads the translate box's own promptVersion as legacy, not as an AIV prompt", () => {
    // The column is shared: translate-box rows carry `promptVersion: 'box-v1'`.
    // That names a prompt, but not this one.
    expect(aivPromptProvenance({ promptVersion: 'box-v1', promptFingerprint: 'x' })).toEqual({
      status: 'legacy',
      version: null,
      fingerprint: null,
    })
  })

  it('reads a current stamp as current and an older one as superseded', () => {
    const stamp = aivPromptStamp({ version: AIV_PROMPT_VERSION, fingerprint: 'deadbeef' })
    expect(stamp).toEqual({ promptVersion: AIV_PROMPT_VERSION, promptFingerprint: 'deadbeef' })
    expect(aivPromptProvenance({ ...stamp, fallback: false })).toEqual({
      status: 'current',
      version: AIV_PROMPT_VERSION,
      fingerprint: 'deadbeef',
    })
    expect(aivPromptProvenance({ promptVersion: 'aiv-1', promptFingerprint: 'x' })).toEqual({
      status: 'superseded',
      version: 'aiv-1',
      fingerprint: 'x',
    })
  })

  it('distinguishes a legacy row from a current-prompt row', () => {
    const legacy = aivPromptProvenance({ fallback: false, verification: {} })
    const current = aivPromptProvenance(
      aivPromptStamp({ version: AIV_PROMPT_VERSION, fingerprint: 'cafebabe' }),
    )
    expect(legacy.status).not.toBe(current.status)
  })
})

/* Pinned values. Update together with `AIV_PROMPT_VERSION` when intended. */
// aiv-3: the Hebrew pin keeps its character count (the OT/NT label swap is
// length-neutral) but its fingerprint moves, because the bytes changed.
const HEBREW_FIXTURE_CHARS = 4082
const HEBREW_FIXTURE_FINGERPRINT = 'aff9f4b2'
// aiv-3: 3,684 -> 3,633. The fixture supplies `historical_period` only, so the
// two always-`Unknown` lines it used to print are gone: `- Writing Date:
// Unknown\n` (24) and `- Cultural Moment: Unknown\n` (27). Nothing the fixture
// supplied was dropped.
const GREEK_FIXTURE_CHARS = 3633
