/**
 * The verification note speaks the reader's language, in all five locales.
 *
 * Two lies are pinned here, because both were reachable only once the
 * interface was localised:
 *
 * 1. The note named "the English wording" as the unchecked item. A French or
 *    Chinese reader's payload is not English, and AIV now generates in the
 *    target language, so the label was false in every non-English locale and
 *    misleading in English. It must name the *translation's* wording.
 * 2. Every string in the note was an English literal. Localised chrome around
 *    an English verification badge is the defect this file exists to prevent.
 *
 * The status table is driven by `VERIFICATION_STATUSES`, which is derived from
 * a `satisfies Record<VerificationStatus, …>` map: adding a member to the union
 * without a label is a compile error, and adding one without a catalogue entry
 * fails the parity test below.
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { VerificationLedgerNoteView } from '@/components/verification-ledger'
import {
  VERIFICATION_COPY_KEYS,
  VERIFICATION_GRADES,
  VERIFICATION_STATUSES,
  verificationCategoryLabel,
  verificationGradeLabel,
  verificationGradeSummary,
  verificationStatusLabel,
  verificationUnverifiableSentence,
} from '@/lib/verification-copy'
import type { VerificationLedger } from '@/lib/verification/types'

const LOCALES = ['en', 'es', 'fr', 'zh', 'zh-Hant'] as const
type Locale = (typeof LOCALES)[number]

type Catalogue = Record<string, string>

function load(locale: Locale): Catalogue {
  return JSON.parse(
    readFileSync(join(process.cwd(), `locales/${locale}/components.json`), 'utf8'),
  ) as Catalogue
}

/** The real catalogue, read the way the provider reads it. */
function translator(locale: Locale) {
  const entries = load(locale)
  return (key: string, fallback?: string) => entries[key] ?? fallback ?? key
}

const RAW_KEY = /^[a-z][a-zA-Z0-9]*(?:\.[a-zA-Z0-9]+)+$/
const PLACEHOLDER = /\{([a-zA-Z]+)\}/g

function placeholders(value: string): string[] {
  return [...value.matchAll(PLACEHOLDER)].map((match) => match[1]).sort()
}

/**
 * Label keys must be translated; the separator is punctuation and may match.
 *
 * Derived from `VERIFICATION_COPY_KEYS` rather than re-spelling
 * `verification.grade.${grade}`: that interpolation silently pointed at the
 * legacy `verification.grade.contradicted` after the annotated key replaced
 * it, which is exactly the dead-key guard this file exists to prevent.
 */
const LABEL_KEYS = VERIFICATION_COPY_KEYS.filter(
  (key) =>
    key.startsWith('verification.status.') ||
    key.startsWith('verification.grade.') ||
    key.startsWith('verification.category.'),
)

function ledger(overrides: Partial<VerificationLedger> = {}): VerificationLedger {
  return {
    version: 1,
    grade: 'partially_verified',
    categories: {
      originalText: { checked: 2, matched: 1, strength: 'sound' },
      strongs: { checked: 1, matched: 1, strength: 'sound' },
      lemma: { checked: 0, matched: 0, strength: 'sound' },
      morphology: { checked: 0, matched: 0, strength: 'weak' },
      transliteration: { checked: 0, matched: 0, strength: 'weak' },
    },
    checked: 3,
    matched: 2,
    unresolved: 1,
    unverifiable: { rendering: 1, insights: 2, senses: 1, total: 4 },
    oracleRows: 17,
    minimumChecked: 2,
    ...overrides,
  }
}

function render(locale: Locale, value: VerificationLedger | null = ledger()): string {
  return renderToStaticMarkup(
    createElement(VerificationLedgerNoteView, { ledger: value, t: translator(locale) }),
  )
}

describe('verification statuses: the union that has labels', () => {
  it('covers every member of VerificationStatus, including partial and contradicted', () => {
    // Pinned literally so a future union member cannot be added silently: the
    // map would compile only after it gains an entry, and this expectation then
    // makes the author add the catalogue keys as well.
    expect([...VERIFICATION_STATUSES].sort()).toEqual(
      ['blocked', 'contradicted', 'partial', 'unverifiable', 'verified'].sort(),
    )
  })
})

describe.each(LOCALES)('verification copy: %s', (locale) => {
  it('has every key the note can ask for', () => {
    const entries = load(locale)
    const missing = VERIFICATION_COPY_KEYS.filter((key) => !(key in entries))
    expect(missing, `missing from ${locale}/components.json`).toEqual([])
  })

  it('has no empty or key-shaped value', () => {
    const entries = load(locale)
    for (const key of VERIFICATION_COPY_KEYS) {
      const value = entries[key]
      expect(value, `${locale} ${key}`).toBeTruthy()
      expect(value, `${locale} ${key} renders a raw key`).not.toMatch(RAW_KEY)
      expect(value, `${locale} ${key} is the bare key`).not.toBe(key)
    }
  })

  it('keeps the placeholders the English copy uses', () => {
    const entries = load(locale)
    const english = load('en')
    for (const key of VERIFICATION_COPY_KEYS) {
      expect(placeholders(entries[key]), `${locale} ${key}`).toEqual(
        placeholders(english[key]),
      )
    }
  })

  it('labels every status without rendering the raw enum', () => {
    const t = translator(locale)
    for (const status of VERIFICATION_STATUSES) {
      const label = verificationStatusLabel(status, t)
      expect(label, `${locale} ${status}`).toBeTruthy()
      expect(label, `${locale} ${status} is the raw enum`).not.toBe(status)
      expect(label, `${locale} ${status} renders a raw key`).not.toMatch(RAW_KEY)
    }
  })

  it('labels every grade and category, never the raw enum', () => {
    const t = translator(locale)
    for (const grade of VERIFICATION_GRADES) {
      expect(verificationGradeLabel(grade, t), `${locale} ${grade}`).not.toBe(grade)
    }
    for (const category of [
      'originalText',
      'strongs',
      'lemma',
      'morphology',
      'transliteration',
    ] as const) {
      expect(verificationCategoryLabel(category, t), `${locale} ${category}`).not.toBe(
        category,
      )
    }
  })

  it('gives an unknown grade its own sentence, not a status or a raw value', () => {
    const entries = load(locale)
    const t = translator(locale)
    expect(verificationGradeLabel('legacy_score', t)).toBe(entries['verification.grade.unknown'])
    expect(verificationGradeLabel('legacy_score', t)).not.toBe('legacy_score')
  })
})

describe.each(LOCALES.filter((locale) => locale !== 'en'))(
  'verification copy: %s is translated',
  (locale) => {
    it('no label is the English string', () => {
      const entries = load(locale)
      const english = load('en')
      const untranslated = LABEL_KEYS.filter((key) => entries[key] === english[key])
      expect(untranslated, `${locale} falls back to English`).toEqual([])
    })

    it('a status this build does not know still gets a translated sentence', () => {
      const label = verificationStatusLabel('quarantined', translator(locale))
      expect(label).toBe(load(locale)['verification.status.unknown'])
      expect(label).not.toBe('quarantined')
    })
  },
)

describe('verification note: the unchecked item is the translation, not English', () => {
  it.each(['en', 'fr', 'zh'] as const)(
    '%s never calls the unchecked wording English',
    (locale) => {
      const html = render(locale)
      // Strip tags so the assertion is about the sentence, not an attribute.
      const text = html.replace(/<[^>]+>/g, ' ')
      expect(text, 'the note names English').not.toMatch(/\bEnglish\b/i)
      expect(text, 'the note names anglais').not.toMatch(/anglais/i)
      expect(text, 'the note names 英文/英语/英語').not.toMatch(/英文|英语|英語/)
    },
  )

  it.each(['en', 'fr', 'zh'] as const)(
    '%s names the translation as the unchecked item',
    (locale) => {
      const entries = load(locale)
      const sentence = verificationUnverifiableSentence(ledger(), translator(locale))
      expect(sentence).toContain(entries['verification.unverifiable.rendering'])
      expect(sentence).toContain(entries['verification.unverifiable.insight.other'].replace('{count}', '2'))
    },
  )

  it('is still true when the payload has no ledger at all', () => {
    const entries = load('fr')
    const sentence = verificationUnverifiableSentence(null, translator('fr'))
    expect(sentence).toContain(entries['verification.unverifiable.all'])
    expect(sentence).not.toMatch(/\bEnglish\b|anglais/i)
  })
})

describe('verification note: rendered in each locale', () => {
  it('renders the French grade and details, not English literals', () => {
    const html = render('fr')
    expect(html).toContain('Partiellement vérifiées')
    expect(html).toContain('Détails de la vérification')
    expect(html).toContain('la formulation de la traduction')
    expect(html).not.toContain('Verification details')
    expect(html).not.toContain('Not machine-checked: the translation')
  })

  it('renders the Traditional Chinese grade and details', () => {
    const html = render('zh-Hant')
    expect(html).toContain('部分已核實')
    expect(html).toContain('核實詳情')
    expect(html).toContain('譯文的措辭')
    expect(html).not.toContain('Verification details')
  })

  it('keeps the English copy unchanged where the reader is English', () => {
    const html = render('en')
    expect(html).toContain('Partially verified')
    expect(html).toContain('2 of 3 checkable claims matched; 1 could not be settled.')
    expect(html).toContain('the translation’s wording')
  })

  it.each(['en', 'fr', 'zh', 'zh-Hant', 'es'] as const)(
    '%s renders no raw message key',
    (locale) => {
      expect(render(locale)).not.toMatch(/>verification\.[a-zA-Z.]+</)
    },
  )
})

describe('verification note: contradicted prose is annotated, not corrected', () => {
  it('lists both annotated keys as keys the module can ask for', () => {
    expect(VERIFICATION_COPY_KEYS).toContain('verification.grade.contradictedAnnotated')
    expect(VERIFICATION_COPY_KEYS).toContain('verification.summary.contradictedAnnotated')
    // The legacy keys described destructive stripping and are no longer asked for.
    expect(VERIFICATION_COPY_KEYS).not.toContain('verification.grade.contradicted')
    expect(VERIFICATION_COPY_KEYS).not.toContain('verification.summary.contradicted')
  })

  it.each(['es', 'fr', 'zh', 'zh-Hant'] as const)(
    '%s renders the contradicted label and summary from its catalogue',
    (locale) => {
      const entries = load(locale)
      const html = render(locale, ledger({ grade: 'contradicted' }))
      // The badge and the sentence are the catalogue's, not the English
      // fallback's: `translator()` returns the fallback only when the key is
      // missing, so either assertion fails if a catalogue entry disappears.
      expect(html).toContain(entries['verification.grade.contradictedAnnotated'])
      expect(html).toContain(entries['verification.summary.contradictedAnnotated'])
      expect(html).not.toContain('Contradicted, shown as written')
      expect(html).not.toContain('shown as written')
      expect(html).not.toContain('Corrections applied')
    },
  )

  it('has retired both legacy destructive keys', () => {
    for (const locale of LOCALES) {
      const entries = load(locale)
      expect(entries['verification.grade.contradicted'], locale).toBeUndefined()
      expect(entries['verification.summary.contradicted'], locale).toBeUndefined()
    }
  })
})

describe('verification note: the grade summary still reports the ledger', () => {
  it('renders the claims a partial row could not settle (`aiv-10`)', () => {
    // 303 stored rows said "Partially verified" with an empty annotation list
    // because their grade came from claims the oracle could not settle. The
    // badge must name them, and must not dress them as contradictions.
    const html = render(
      'en',
      ledger({
        unresolvedClaims: [
          {
            field: 'insights[0]',
            class: 'quote-occurrence',
            note: 'quotation is not in Acts 7:41; it may belong to an uncited passage',
            strength: 'sound',
          },
        ],
      }),
    )
    expect(html).toContain('data-verification-unresolved="sound"')
    expect(html).toContain('may belong to an uncited passage')
    expect(html).toContain('2 of 3 checkable claims matched; 1 could not be settled.')
    // Slate, not the rose/amber a contradiction carries.
    expect(html).not.toContain('border-rose-300 bg-rose-50/80')
    expect(html).not.toContain('data-verification-annotation')
  })

  it('does not outrank the ledger it describes', () => {
    const t = translator('en')
    expect(verificationGradeSummary(ledger({ grade: 'unverified' }), t)).toBe(
      'No checkable claim was confirmed for this verse.',
    )
    expect(verificationGradeSummary(ledger({ grade: 'contradicted' }), t)).toContain(
      'contradicts the source index',
    )
    expect(verificationGradeSummary(ledger({ grade: 'contradicted' }), t)).toContain(
      'shown as written',
    )
    expect(verificationGradeLabel('contradicted', t)).toBe('Contradicted, shown as written')
    expect(verificationGradeSummary(null, t)).toBe(
      'Verification could not run for this verse.',
    )
  })
})
