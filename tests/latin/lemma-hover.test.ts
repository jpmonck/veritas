import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, afterEach, vi } from 'vitest'
import {
  analyseLatin,
  latinHoverEnabled,
  latinHoverFor,
  latinReadings,
} from '@/lib/latin/lemmas'
import { buildTranslateLayers, type TranslateLayers } from '@/lib/bible/translate-layers'
import { latinKey } from '@/lib/services/latin-lexicon'
import { TranslateLayersView } from '@/components/translate-layers-view'
import type { TranslateViewPayload } from '@/lib/services/translate-view'

describe('latinKey', () => {
  it('folds case, ligatures, i/j and accents the way the built index does', () => {
    expect(latinKey('Verbum')).toBe('verbum')
    expect(latinKey('quæ')).toBe('quae')
    expect(latinKey('cœlum')).toBe('coelum')
    expect(latinKey('hujus')).toBe('huius')
    expect(latinKey('Abrahæ')).toBe('abrahae')
    expect(latinKey('in principio')).toBe('inprincipio')
  })
})

describe('latinReadings', () => {
  it('gives a noun its dictionary headword and a verb its principal parts', () => {
    const [verbum] = latinReadings('verbum')
    expect(verbum.lemma).toBe('verbum, verbi')
    expect(verbum.partOfSpeech).toBe('noun')
    expect(verbum.gloss.length).toBeGreaterThan(0)

    const [dixit] = latinReadings('dixit')
    expect(dixit.lemma).toBe('dico, dicere, dixi, dictus')
    expect(dixit.partOfSpeech).toBe('verb')
    expect(dixit.parse).toContain('perfect')
  })

  it('synthesises the irregular verb esse, which the dictionary file omits', () => {
    const [erat] = latinReadings('erat')
    expect(erat.lemma).toBe('sum, esse, fui, futurus')
    expect(erat.parse).toContain('imperfect')
  })

  it('marks a form it reached through an enclitic, and keeps the base lemma', () => {
    const [dixitque] = latinReadings('dixitque')
    expect(dixitque.lemma).toBe('dico, dicere, dixi, dictus')
    expect(dixitque.via).toBe('-que')
  })

  it('marks a syncopated perfect as inferred rather than attested', () => {
    const [audisset] = latinReadings('audisset')
    expect(audisset.lemma).toContain('audio')
    expect(audisset.via).toBe('syncope')
  })

  it('returns nothing for a proper name Latin did not translate', () => {
    expect(latinReadings('joseph')).toEqual([])
    expect(latinReadings('abimelech')).toEqual([])
  })
})

describe('analyseLatin', () => {
  const verse = 'In principio erat Verbum, et Verbum erat apud Deum, et Deus erat Verbum.'

  it('reproduces the verse exactly, punctuation and spacing included', () => {
    const hover = analyseLatin(verse)
    expect(hover.segments.map((segment) => segment.text).join('')).toBe(verse)
  })

  it('resolves every word of John 1:1 and leaves no gap', () => {
    const words = analyseLatin(verse).segments.filter((segment) => segment.readings)
    expect(words.map((segment) => segment.text)).toEqual([
      'In',
      'principio',
      'erat',
      'Verbum',
      'et',
      'Verbum',
      'erat',
      'apud',
      'Deum',
      'et',
      'Deus',
      'erat',
      'Verbum',
    ])
    expect(words.every((segment) => (segment.readings ?? []).length > 0)).toBe(true)
  })

  it('states its source and its coverage in the payload', () => {
    const hover = analyseLatin(verse)
    expect(hover.source).toContain("Whitaker's Words")
    expect(hover.coverage.formsAnalysed).toBeGreaterThan(40_000)
  })

  it('keeps an unreadable word as text rather than guessing a lemma', () => {
    const hover = analyseLatin('Et vocavit nomen eius Noë.')
    const noe = hover.segments.find((segment) => segment.text === 'Noë')
    expect(noe?.readings).toEqual([])
    expect(hover.segments.map((segment) => segment.text).join('')).toBe('Et vocavit nomen eius Noë.')
  })
})

describe('latinHoverEnabled', () => {
  const before = process.env.LATIN_LEMMA_HOVER
  afterEach(() => {
    if (before === undefined) delete process.env.LATIN_LEMMA_HOVER
    else process.env.LATIN_LEMMA_HOVER = before
  })

  it('is opt-in by flag and can be switched off explicitly', () => {
    process.env.LATIN_LEMMA_HOVER = '1'
    expect(latinHoverEnabled()).toBe(true)
    process.env.LATIN_LEMMA_HOVER = '0'
    expect(latinHoverEnabled()).toBe(false)
  })
})

describe('buildTranslateLayers with a Latin hover', () => {
  const base = {
    reference: 'John 1:1',
    sourceLanguage: 'latin' as const,
    unit: null,
    latinText: 'In principio erat Verbum.',
    published: null,
  }

  it('attaches the hover only to a Latin source', () => {
    const hover = analyseLatin('In principio erat Verbum.')
    const latin = buildTranslateLayers({ ...base, latinHover: hover })
    expect(latin.source.latinHover?.segments.length).toBeGreaterThan(0)

    const greek = buildTranslateLayers({
      ...base,
      sourceLanguage: 'greek',
      latinHover: hover,
    })
    expect(greek.source.latinHover).toBeUndefined()
  })

  it('leaves the layer unchanged when the flag is off', () => {
    const off = buildTranslateLayers(base)
    expect(off.source.latinHover).toBeUndefined()
    expect(off.source.text).toBe('In principio erat Verbum.')
  })
})

/* ---------------------------------------------------------------------------
 * The flag, both ways.
 * ------------------------------------------------------------------------- */

describe('latinHoverFor: the flag is the only way the field appears', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('is off in production when unset, and on when set to 1', () => {
    vi.stubEnv('NODE_ENV', 'production')
    vi.stubEnv('LATIN_LEMMA_HOVER', '')
    expect(latinHoverEnabled()).toBe(false)
    expect(latinHoverFor(true, 'In principio erat Verbum.')).toBeNull()

    vi.stubEnv('LATIN_LEMMA_HOVER', '1')
    expect(latinHoverEnabled()).toBe(true)
    expect(latinHoverFor(true, 'In principio erat Verbum.')?.segments.length).toBeGreaterThan(0)
  })

  it('stays off when explicitly switched off outside production', () => {
    vi.stubEnv('NODE_ENV', 'development')
    vi.stubEnv('LATIN_LEMMA_HOVER', '0')
    expect(latinHoverFor(true, 'In principio erat Verbum.')).toBeNull()
  })

  it('never attaches to a non-Latin source or an empty verse', () => {
    vi.stubEnv('LATIN_LEMMA_HOVER', '1')
    expect(latinHoverFor(false, 'In principio erat Verbum.')).toBeNull()
    expect(latinHoverFor(true, '')).toBeNull()
    expect(latinHoverFor(true, null)).toBeNull()
  })
})

/* ---------------------------------------------------------------------------
 * The card against its own data, and the off-state against today's markup.
 * ------------------------------------------------------------------------- */

const t = (key: string, fallback?: string) => fallback ?? key

function renderLayers(layers: TranslateLayers): string {
  const payload: TranslateViewPayload = {
    reference: 'Genesis 1:1',
    target: { language: 'en', nativeLabel: 'English', englishLabel: 'English', editionCode: null },
    versification: null,
    diagnostics: {
      readVersion: 'VUL',
      machineLatencyMs: null,
      machineModel: 'none',
      machineProvider: 'none',
      publishedServed: false,
    },
    layers,
  }
  return renderToStaticMarkup(createElement(TranslateLayersView, { payload, t }))
}

function latinLayers(text: string, hover = false): TranslateLayers {
  return buildTranslateLayers({
    reference: 'Genesis 1:1',
    sourceLanguage: 'latin',
    unit: null,
    latinText: text,
    latinHover: hover ? analyseLatin(text) : null,
    published: null,
  })
}

describe('the Latin verse with the flag off', () => {
  const verse = 'In principio creavit Deus caelum et terram.'

  it('carries no hover field at all', () => {
    const layers = latinLayers(verse)
    expect('latinHover' in layers.source).toBe(false)
  })

  it('renders the verse as one text node, byte-identical to the old surface', () => {
    const html = renderLayers(latinLayers(verse))
    expect(html).toContain(
      `<p class="font-serif text-xl italic leading-relaxed text-gray-900" lang="la" dir="ltr">${verse}</p>`,
    )
    expect(html).not.toContain('role="tooltip"')
    expect(html).not.toContain('Whitaker')
    expect(html).not.toContain('dictionary lemma it belongs to')
  })

  it('is unchanged whether the field is absent or explicitly undefined', () => {
    const layers = latinLayers(verse)
    const explicit = {
      ...layers,
      source: { ...layers.source, latinHover: undefined },
    }
    expect(renderLayers(explicit)).toBe(renderLayers(layers))
  })
})

describe('the Latin verse with the flag on', () => {
  const verse = 'In principio creavit Deus caelum et terram.'

  it('wraps resolved words in a card built from the payload', () => {
    const html = renderLayers(latinLayers(verse, true))
    expect((html.match(/role="tooltip"/g) ?? []).length).toBe(7)
    expect(html).toContain('principium, principi(i)')
    expect(html).toContain('noun, dative singular')
    expect(html).toContain('beginning;')
    // The citation is the data file's, not a string typed into the component.
    expect(html).toContain('Whitaker&#x27;s Words, a Latin dictionary (WORDS 1.97F)')
    expect(html).toContain('no Strong’s number')
    expect(html).toContain('the first is the commonest reading in the Vulgate')
  })

  it('leaves a proper name with no dictionary entry as plain text, with no empty card', () => {
    const html = renderLayers(latinLayers('Et vocavit nomen eius Noë.', true))
    expect(html).toContain('<span>Noë</span>')
    expect((html.match(/role="tooltip"/g) ?? []).length).toBe(4)
    expect(html).not.toContain('unknown')
    expect(html).not.toContain('translate.gloss.none')
  })

  it('shows a dictionary entry for a name Latin does carry, and nothing invented', () => {
    const html = renderLayers(latinLayers('Moyses et Joseph.', true))
    expect(html).toContain('Moyses, Moysis')
    expect(html).toContain('<span>Joseph</span>')
  })

  it('lists every ambiguous reading the payload holds, including the fourth', () => {
    const readings = latinReadings('abes')
    expect(readings.length).toBe(4)
    const html = renderLayers(latinLayers('abes', true))
    for (const reading of readings.slice(1)) expect(html).toContain(reading.lemma)
  })

  it('does not call a non-enclitic tackon an enclitic', () => {
    const html = renderLayers(latinLayers('mecum', true))
    expect(latinReadings('mecum')[0]?.via).toBe('-cum')
    expect(html).toContain('attached particle or suffix')
    expect(html).not.toContain('carries an enclitic')
  })

  it('prints a preposition’s headword without Whitaker’s POS marker', () => {
    const [in_] = latinReadings('in')
    expect(in_?.lemma).toBe('in')
    expect(in_?.partOfSpeech).toBe('preposition')
    const html = renderLayers(latinLayers('In principio.', true))
    expect(html).toContain('>in</span>')
    expect(html).not.toContain('in  PREP')
  })
})
