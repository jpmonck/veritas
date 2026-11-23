import { describe, expect, it } from 'vitest'

import {
  isReadableProse,
  proseFromStoredText,
  readableExcerpt,
  titleFromExcerpt,
} from '@/lib/library/prose'

describe('proseFromStoredText', () => {
  it('returns the whole stored text when prose_length is null', () => {
    expect(proseFromStoredText('abc\ndef', null)).toBe('abc\ndef')
  })

  it('returns the whole stored text when prose_length is absent or not a number', () => {
    expect(proseFromStoredText('abc\ndef', undefined)).toBe('abc\ndef')
    expect(proseFromStoredText('abc\ndef', Number.NaN)).toBe('abc\ndef')
    expect(proseFromStoredText('abc\ndef', '12')).toBe('abc\ndef')
  })

  it('truncates at a positive prose_length', () => {
    expect(proseFromStoredText('real prose\nfile:///junk', 10)).toBe('real prose')
  })

  it('returns nothing for a furniture-only row', () => {
    expect(proseFromStoredText('file:///junk', 0)).toBe('')
  })
})

describe('isReadableProse', () => {
  it('treats null, absent and positive lengths as readable', () => {
    expect(isReadableProse(null)).toBe(true)
    expect(isReadableProse(undefined)).toBe(true)
    expect(isReadableProse(120)).toBe(true)
  })

  it('treats a zero length as furniture', () => {
    expect(isReadableProse(0)).toBe(false)
  })
})

describe('titleFromExcerpt', () => {
  it('returns the first paragraph of an excerpt as the stored title', () => {
    expect(titleFromExcerpt('Of the adversaries of the name of Christ.\n\nBody text.')).toBe(
      'Of the adversaries of the name of Christ.',
    )
  })

  it('does not advertise a footnote marker as a title', () => {
    expect(titleFromExcerpt('[334] Abu Walid Mohammed Ibn Roschd (Averroes) …')).toBeNull()
    expect(titleFromExcerpt('* paresin hamartematon: [1523]1')).toBeNull()
  })

  it('does not advertise a raw link list as a title', () => {
    expect(titleFromExcerpt('file:///ccel/a/aquinas/gentiles/cache/gentiles.html3#v.xx')).toBeNull()
    expect(titleFromExcerpt('1. file:///ccel/a/aquinas/gentiles/cache/gentiles.html3')).toBeNull()
  })

  it('does not advertise an index heading or a rule line as a title', () => {
    expect(titleFromExcerpt('Indexes')).toBeNull()
    expect(titleFromExcerpt('INDEXES AND REFERENCES')).toBeNull()
    expect(titleFromExcerpt('References')).toBeNull()
    expect(titleFromExcerpt('_____')).toBeNull()
  })

  it('keeps a numbered prose paragraph as a title', () => {
    expect(titleFromExcerpt("3. Those propositions are most self-evident which are either identities …")).toBe(
      "3. Those propositions are most self-evident which are either identities …",
    )
  })

  it('returns null for absent or blank excerpts', () => {
    expect(titleFromExcerpt(null)).toBeNull()
    expect(titleFromExcerpt(undefined)).toBeNull()
    expect(titleFromExcerpt('   \n\nBody')).toBeNull()
  })
})

describe('readableExcerpt', () => {
  it('keeps a normal prose excerpt', () => {
    expect(readableExcerpt('  Of the adversaries of the name of Christ.\n\nBody  ')).toBe(
      'Of the adversaries of the name of Christ.\n\nBody',
    )
  })

  it('suppresses an excerpt that begins with apparatus', () => {
    expect(readableExcerpt('[334] Abu Walid Mohammed Ibn Roschd …')).toBeNull()
    expect(readableExcerpt('file:///ccel/a/aquinas/gentiles/cache/gentiles.html3')).toBeNull()
    expect(readableExcerpt('Indexes\n\n1. file:///ccel/…')).toBeNull()
  })

  it('returns null for absent or blank excerpts', () => {
    expect(readableExcerpt(null)).toBeNull()
    expect(readableExcerpt('   ')).toBeNull()
  })
})
