import { describe, expect, it } from 'vitest'

import {
  normalizeLexiconForm,
  resolvePersonalLexicon,
  splitCoreGlosses,
  type CoreLexiconCandidate,
  type PersonalLexiconEntry,
} from '@/lib/services/personal-lexicon'

const HESED: CoreLexiconCandidate = {
  strongsNumber: 'H2617',
  lemma: 'חֶסֶד',
  language: 'hebrew',
  senses: ['mercy', 'steadfast love', 'kindness'],
}

const RACHAM: CoreLexiconCandidate = {
  strongsNumber: 'H7356',
  lemma: 'רַחַם',
  language: 'hebrew',
  senses: ['compassion', 'womb'],
}

function entry(overrides: Partial<PersonalLexiconEntry> = {}): PersonalLexiconEntry {
  const surfaceForm = overrides.surfaceForm ?? 'hesed'
  return {
    id: overrides.id ?? 'entry-1',
    userId: 'user-1',
    surfaceForm,
    normalizedForm: overrides.normalizedForm ?? normalizeLexiconForm(surfaceForm),
    phoneticKey: overrides.phoneticKey ?? '',
    language: overrides.language ?? null,
    strongsNumber: overrides.strongsNumber ?? null,
    lemma: overrides.lemma ?? null,
    gloss: overrides.gloss ?? null,
    rowKind: overrides.rowKind ?? 'gloss',
    suppressedGloss: overrides.suppressedGloss ?? null,
    createdAt: overrides.createdAt ?? '2026-01-01T00:00:00.000Z',
    updatedAt: overrides.updatedAt ?? '2026-01-01T00:00:00.000Z',
  }
}

describe('personal lexicon resolver precedence', () => {
  it('answers from the personal layer and tags every sense with its layer', () => {
    const resolution = resolvePersonalLexicon({
      core: [HESED],
      personal: [
        entry({
          id: 'personal-1',
          strongsNumber: 'h02617',
          gloss: 'covenant loyalty',
          language: 'english',
        }),
      ],
    })

    expect(resolution.layer).toBe('personal')
    expect(resolution.gloss).toBe('covenant loyalty')
    expect(resolution.senses).toEqual([
      {
        text: 'covenant loyalty',
        layer: 'personal',
        entryId: 'personal-1',
        strongsNumber: 'h02617',
        lemma: null,
      },
    ])
    expect(resolution.personalEntryIds).toEqual(['personal-1'])
    // Core is exposed unmerged as fallback context, not interleaved silently.
    expect(resolution.coreFallback.map((sense) => sense.text)).toEqual(HESED.senses)
    expect(resolution.suppressedCoreSenses).toEqual([])
  })

  it('falls back to the authoritative core when the user has no personal gloss', () => {
    const resolution = resolvePersonalLexicon({ core: [HESED], personal: [] })

    expect(resolution.layer).toBe('core')
    expect(resolution.gloss).toBe('mercy')
    expect(resolution.senses.map((sense) => sense.layer)).toEqual(['core', 'core', 'core'])
    expect(resolution.personalEntryIds).toEqual([])
  })

  it('uses the oldest personal gloss first and the UUID as a stable tiebreak', () => {
    const newer = entry({
      id: 'entry-b',
      strongsNumber: 'H2617',
      gloss: 'newer gloss',
      createdAt: '2026-02-01T00:00:00.000Z',
    })
    const older = entry({
      id: 'entry-c',
      strongsNumber: 'H2617',
      gloss: 'older gloss',
      createdAt: '2026-01-15T00:00:00.000Z',
    })
    const earlierId = entry({
      id: 'entry-a',
      strongsNumber: 'H2617',
      gloss: 'same instant, earlier id',
      createdAt: '2026-03-01T00:00:00.000Z',
    })
    const laterId = entry({
      id: 'entry-d',
      strongsNumber: 'H2617',
      gloss: 'same instant, later id',
      createdAt: '2026-03-01T00:00:00.000Z',
    })

    const resolution = resolvePersonalLexicon({
      core: [HESED],
      personal: [newer, laterId, older, earlierId],
    })

    expect(resolution.gloss).toBe('older gloss')
    expect(resolution.personalEntryIds).toEqual(['entry-c', 'entry-b', 'entry-a', 'entry-d'])
  })

  it('does not let a personal gloss for another Strong entry answer this one', () => {
    const resolution = resolvePersonalLexicon({
      core: [HESED],
      personal: [entry({ strongsNumber: 'H7356', gloss: 'unrelated' })],
    })

    expect(resolution.layer).toBe('core')
    expect(resolution.gloss).toBe('mercy')
  })

  it('keeps Hebrew and Aramaic entries with the same H-number apart', () => {
    const hebrewCore: CoreLexiconCandidate = {
      strongsNumber: 'H4430',
      lemma: 'אֱלָהּ',
      language: 'hebrew',
      senses: ['god (Hebrew)'],
    }
    const aramaicCore: CoreLexiconCandidate = {
      strongsNumber: 'H4430',
      lemma: 'אֱלָהּ',
      language: 'aramaic',
      senses: ['god (Aramaic)'],
    }
    const personal = [
      entry({
        id: 'hebrew-entry',
        strongsNumber: 'H4430',
        language: 'hebrew',
        gloss: 'Hebrew gloss',
      }),
      entry({
        id: 'aramaic-entry',
        strongsNumber: 'H4430',
        language: 'aramaic',
        gloss: 'Aramaic gloss',
      }),
    ]

    const aramaicLookup = resolvePersonalLexicon({
      core: [hebrewCore, aramaicCore],
      personal,
      lookup: { form: 'אלה', strongsNumber: 'H4430', language: 'aramaic' },
    })

    expect(aramaicLookup.layer).toBe('personal')
    expect(aramaicLookup.gloss).toBe('Aramaic gloss')
    expect(aramaicLookup.personalEntryIds).toEqual(['aramaic-entry'])

    // Attribution-only languages do not block: an English gloss for a Greek
    // word is legitimate and already covered by the first precedence test.
  })

  it('matches a personal lemma when no Strong number is stored, ignoring case and points', () => {
    const resolution = resolvePersonalLexicon({
      core: [HESED],
      personal: [entry({ lemma: 'חסד', gloss: 'loving-kindness' })],
    })

    expect(resolution.layer).toBe('personal')
    expect(resolution.gloss).toBe('loving-kindness')
  })

  it('answers a core-linked gloss from the lookup link even with no core candidate', () => {
    const resolution = resolvePersonalLexicon({
      core: [],
      personal: [entry({ id: 'personal-1', strongsNumber: 'H2617', gloss: 'my gloss' })],
      lookup: { form: 'chesed', strongsNumber: 'h02617' },
    })

    expect(resolution.layer).toBe('personal')
    expect(resolution.gloss).toBe('my gloss')
    expect(resolution.personalEntryIds).toEqual(['personal-1'])
  })
})

describe('personal lexicon suppression', () => {
  it('hides exactly one core sense and names the row that hid it', () => {
    const resolution = resolvePersonalLexicon({
      core: [HESED],
      personal: [
        entry({
          id: 'suppression-1',
          rowKind: 'suppression',
          strongsNumber: 'H2617',
          suppressedGloss: 'Mercy',
        }),
      ],
    })

    expect(resolution.layer).toBe('core')
    expect(resolution.gloss).toBe('steadfast love')
    expect(resolution.senses.map((sense) => sense.text)).toEqual(['steadfast love', 'kindness'])
    expect(resolution.suppressedCoreSenses).toEqual([
      {
        text: 'mercy',
        strongsNumber: 'H2617',
        lemma: 'חֶסֶד',
        suppressedBy: 'suppression-1',
      },
    ])
    expect(resolution.suppressionEntryIds).toEqual(['suppression-1'])
  })

  it('suppresses the whole core entry when no sense is named', () => {
    const resolution = resolvePersonalLexicon({
      core: [HESED],
      personal: [
        entry({
          id: 'suppression-all',
          rowKind: 'suppression',
          strongsNumber: 'H2617',
          suppressedGloss: null,
        }),
      ],
    })

    expect(resolution.layer).toBe('suppression')
    expect(resolution.gloss).toBe('')
    expect(resolution.senses).toEqual([])
    expect(resolution.suppressedCoreSenses.map((sense) => sense.text)).toEqual(HESED.senses)
  })

  it('never suppresses a different core entry', () => {
    const resolution = resolvePersonalLexicon({
      core: [HESED, RACHAM],
      personal: [
        entry({
          id: 'suppression-hesed-only',
          rowKind: 'suppression',
          strongsNumber: 'H2617',
          suppressedGloss: null,
        }),
      ],
    })

    expect(resolution.layer).toBe('core')
    expect(resolution.senses.map((sense) => sense.text)).toEqual(['compassion', 'womb'])
    expect(resolution.suppressionEntryIds).toEqual(['suppression-hesed-only'])
  })

  it('never lets a Hebrew suppression hide the Aramaic sense with the same H-number', () => {
    const resolution = resolvePersonalLexicon({
      core: [
        {
          strongsNumber: 'H4430',
          lemma: 'אֱלָהּ',
          language: 'hebrew',
          senses: ['god (Hebrew)'],
        },
        {
          strongsNumber: 'H4430',
          lemma: 'אֱלָהּ',
          language: 'aramaic',
          senses: ['god (Aramaic)'],
        },
      ],
      personal: [
        entry({
          id: 'hebrew-suppression',
          rowKind: 'suppression',
          strongsNumber: 'H4430',
          language: 'hebrew',
        }),
      ],
    })

    expect(resolution.layer).toBe('core')
    expect(resolution.senses.map((sense) => sense.text)).toEqual(['god (Aramaic)'])
    expect(resolution.suppressionEntryIds).toEqual(['hebrew-suppression'])
  })

  it('still answers from a personal gloss when the core entry is fully suppressed', () => {
    const resolution = resolvePersonalLexicon({
      core: [HESED],
      personal: [
        entry({
          id: 'suppression-all',
          rowKind: 'suppression',
          strongsNumber: 'H2617',
        }),
        entry({
          id: 'personal-1',
          strongsNumber: 'H2617',
          gloss: 'my own gloss',
          createdAt: '2026-01-02T00:00:00.000Z',
        }),
      ],
    })

    expect(resolution.layer).toBe('personal')
    expect(resolution.gloss).toBe('my own gloss')
    expect(resolution.coreFallback).toEqual([])
    expect(resolution.suppressedCoreSenses).toHaveLength(3)
  })

  it('ignores a suppression row with no core link instead of hiding unrelated senses', () => {
    const resolution = resolvePersonalLexicon({
      core: [HESED],
      personal: [
        entry({
          id: 'stray-suppression',
          rowKind: 'suppression',
          surfaceForm: 'hesed',
        }),
      ],
    })

    expect(resolution.layer).toBe('core')
    expect(resolution.suppressedCoreSenses).toEqual([])
  })
})

describe('personal terms with no core link', () => {
  it('answers for exactly the form the user wrote', () => {
    const resolution = resolvePersonalLexicon({
      core: [],
      personal: [entry({ id: 'own-term', surfaceForm: 'Chesed', gloss: 'my term' })],
      lookup: { form: 'CHESED' },
    })

    expect(resolution.layer).toBe('personal')
    expect(resolution.gloss).toBe('my term')
    expect(resolution.personalEntryIds).toEqual(['own-term'])
  })

  it('does not answer for an unrelated form', () => {
    const resolution = resolvePersonalLexicon({
      core: [],
      personal: [entry({ id: 'own-term', surfaceForm: 'Chesed', gloss: 'my term' })],
      lookup: { form: 'agape' },
    })

    expect(resolution.layer).toBe('none')
    expect(resolution.gloss).toBe('')
  })

  it('answers for a core candidate whose lemma is the term', () => {
    const resolution = resolvePersonalLexicon({
      core: [HESED],
      personal: [entry({ id: 'own-term', surfaceForm: 'חסד', gloss: 'my term' })],
    })

    expect(resolution.layer).toBe('personal')
    expect(resolution.gloss).toBe('my term')
  })
})

describe('form normalization and core splitting', () => {
  it('folds case, whitespace, accents, points and the Greek final sigma', () => {
    expect(normalizeLexiconForm('  CHESED  ')).toBe('chesed')
    expect(normalizeLexiconForm('ḥesed')).toBe('hesed')
    expect(normalizeLexiconForm('חֶסֶד')).toBe('חסד')
    expect(normalizeLexiconForm('λόγος')).toBe('λογοσ')
    expect(normalizeLexiconForm('λόγος,')).toBe('λογοσ')
    expect(normalizeLexiconForm('!!!')).toBe('')
  })

  it('splits a stored core definition on the core corpus separator only', () => {
    expect(splitCoreGlosses('mercy | steadfast love|kindness')).toEqual([
      'mercy',
      'steadfast love',
      'kindness',
    ])
    expect(splitCoreGlosses('mercy, not a separator; here')).toEqual([
      'mercy, not a separator; here',
    ])
    expect(splitCoreGlosses(null)).toEqual([])
  })
})
