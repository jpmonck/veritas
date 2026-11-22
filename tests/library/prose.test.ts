import { describe, expect, it } from 'vitest'

import { isReadableProse, proseFromStoredText } from '@/lib/library/prose'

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
