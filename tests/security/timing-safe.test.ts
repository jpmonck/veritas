import { describe, expect, it } from 'vitest'
import { readBearerToken, safeCompare } from '@/lib/security/timing-safe'

describe('safeCompare', () => {
  it('accepts an exact match', () => {
    expect(safeCompare('correct-horse-battery-staple', 'correct-horse-battery-staple')).toBe(true)
  })

  it('rejects a same-length mismatch', () => {
    expect(safeCompare('correct-horse-battery-staplf', 'correct-horse-battery-staple')).toBe(false)
  })

  it('rejects a different-length value without throwing', () => {
    expect(safeCompare('short', 'a-much-longer-secret')).toBe(false)
    expect(safeCompare('', 'secret')).toBe(false)
  })
})

describe('readBearerToken', () => {
  it('reads a bearer token case-insensitively', () => {
    expect(readBearerToken('Bearer abc123')).toBe('abc123')
    expect(readBearerToken('bearer  abc123')).toBe('abc123')
  })

  it('rejects a missing or non-bearer authorization header', () => {
    expect(readBearerToken(null)).toBeNull()
    expect(readBearerToken('')).toBeNull()
    expect(readBearerToken('Basic abc123')).toBeNull()
    expect(readBearerToken('Bearer')).toBeNull()
  })
})
