import { describe, expect, it, afterEach } from 'vitest'
import { analyseLatin, latinHoverEnabled, latinReadings } from '@/lib/latin/lemmas'
import { buildTranslateLayers } from '@/lib/bible/translate-layers'
import { latinKey } from '@/lib/services/latin-lexicon'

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
