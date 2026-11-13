/**
 * What the lexicon page shows for the two phase-2 row kinds.
 *
 * The server tests prove the resolver's output; these render the presentational
 * halves and prove the output is *distinguishable on screen*. An override must
 * label each field (personal vs core, and an addition as an addition), and a
 * split must show every sense in order with its core citation, not only the
 * first gloss the catalog happens to put in `definition`.
 */
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { LexiconFieldProvenance } from '@/components/personal-lexicon/lexicon-field-badges'
import { PersonalSplitSenses } from '@/components/personal-lexicon/personal-split-senses'
import type {
  ResolvedLexiconField,
  ResolvedLexiconSense,
} from '@/lib/services/personal-lexicon'

function field(overrides: Partial<ResolvedLexiconField>): ResolvedLexiconField {
  return {
    field: 'transliteration',
    value: '',
    layer: 'core',
    coreValue: '',
    addedToCore: false,
    entryId: null,
    ...overrides,
  }
}

function sense(overrides: Partial<ResolvedLexiconSense>): ResolvedLexiconSense {
  return {
    text: '',
    layer: 'personal',
    entryId: 'entry-1',
    strongsNumber: 'H2617',
    lemma: 'חסד',
    ...overrides,
  }
}

function renderFields(fields: ResolvedLexiconField[], hideCore = false): string {
  return renderToStaticMarkup(
    createElement(LexiconFieldProvenance, {
      fields,
      hideCore,
      exclude: hideCore ? ['gloss'] : undefined,
    }),
  )
}

function renderSenses(senses: ResolvedLexiconSense[]): string {
  return renderToStaticMarkup(createElement(PersonalSplitSenses, { senses }))
}

describe('field-level override provenance', () => {
  const fields = [
    field({
      field: 'transliteration',
      value: 'chesed',
      layer: 'personal',
      coreValue: 'hesed',
      entryId: 'override-1',
    }),
    field({
      field: 'part_of_speech',
      value: 'noun',
      layer: 'core',
      coreValue: 'noun',
    }),
    field({
      field: 'gloss',
      value: 'covenant love',
      layer: 'personal',
      coreValue: '',
      addedToCore: true,
      entryId: 'override-1',
    }),
  ]

  it('labels every field separately instead of one blanket badge', () => {
    const html = renderFields(fields)

    // The value the user typed, and the field it belongs to.
    expect(html).toContain('transliteration')
    expect(html).toContain('chesed')
    // The explanation still quotes what core says, so core is not overwritten.
    expect(html).toContain('The core lexicon still says: hesed')

    // The untouched field is called core, not personal.
    expect(html).toContain('part of speech')
    expect(html).toContain('aria-label="part of speech: core.')
    expect(html).toContain('data-field="part_of_speech" data-field-layer="core"')

    // A field core cannot supply is an addition, never core text.
    expect(html).toContain('covenant love')
    expect(html).toContain('yours \u00b7 new')
    expect(html).toContain('data-field="gloss" data-field-layer="personal" data-field-added="true"')
  })

  it('can show only the user’s own fields for a compact row', () => {
    const html = renderFields(fields, true)

    expect(html).toContain('transliteration')
    expect(html).not.toContain('part of speech')
    // The gloss is rendered next to the definition, so it is excluded here.
    expect(html).not.toContain('covenant love')
    expect(html).not.toContain('>core<')
  })

  it('renders nothing when no override applies', () => {
    expect(renderFields([])).toBe('')
  })
})

describe('split sense rendering', () => {
  it('renders every sense in array (resolver) order with its core citation', () => {
    const html = renderSenses([
      sense({
        text: 'mercy',
        position: 0,
        derivedFrom: { index: 0, text: 'mercy' },
      }),
      sense({
        text: 'loyalty',
        position: 1,
        derivedFrom: { index: 1, text: 'steadfast love' },
      }),
    ])

    expect(html).toContain('data-personal-senses')
    // Both senses survive: the second is not dropped by a single-definition view.
    expect(html).toContain('mercy')
    expect(html).toContain('loyalty')
    expect(html.indexOf('mercy')).toBeLessThan(html.indexOf('loyalty'))

    // Positions are explicit attributes, not inferred from insertion order.
    expect(html).toContain('data-sense-position="0"')
    expect(html).toContain('data-sense-position="1"')

    // The citation quotes the core sense it came from; identical text is not
    // repeated as a pointless "from core: mercy".
    expect(html).toContain('from core: steadfast love')
    expect(html.match(/from core: mercy/g)).toBeNull()
  })

  it('never renders a sense the resolver did not mark personal', () => {
    const html = renderSenses([
      sense({ text: 'surviving core sense', layer: 'core', entryId: null }),
    ])
    expect(html).toBe('')
  })

  it('renders nothing for an entry with no split or gloss sense', () => {
    expect(renderSenses([])).toBe('')
  })
})
