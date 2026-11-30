import { describe, expect, it } from 'vitest'
import { dbPoint, parseDbPoint } from '@/lib/geo/point'

describe('Postgres point coordinates', () => {
  it('serialises longitude before latitude', () => {
    // Jericho: 31.8707 N, 35.4437 E. The column stores (x, y) = (lng, lat).
    expect(dbPoint(35.4437, 31.8707)).toBe('(35.4437,31.8707)')
    expect(dbPoint(35.4437, 31.8707)).not.toBe('(31.8707,35.4437)')
  })

  it('parses the PostgREST point string as [lat, lng], not [lng, lat]', () => {
    expect(parseDbPoint('(35.4437,31.8707)')).toEqual([31.8707, 35.4437])

    // A deliberately transposed input must come back transposed, which proves
    // the parser is flipping x/y rather than guessing from the magnitudes.
    expect(parseDbPoint('(31.8707,35.4437)')).toEqual([35.4437, 31.8707])
  })

  it('parses a latitude-dominant place (Rome) as [lat, lng]', () => {
    // Rome is lat 41.9028 / lng 12.4964, so latitude magnitude exceeds
    // longitude — the magnitude heuristic the places route used to run would
    // have transposed it. The stored point is still (lng, lat).
    expect(parseDbPoint('(12.4964,41.9028)')).toEqual([41.9028, 12.4964])
    expect(parseDbPoint('(12.4964,41.9028)')).not.toEqual([12.4964, 41.9028])
  })

  it('round-trips a point without moving it', () => {
    const [lat, lng] = parseDbPoint(dbPoint(35.4437, 31.8707))!
    expect(lat).toBeCloseTo(31.8707, 10)
    expect(lng).toBeCloseTo(35.4437, 10)
    expect(dbPoint(lng, lat)).toBe('(35.4437,31.8707)')
  })

  it('accepts the object form PostgREST may return', () => {
    expect(parseDbPoint({ x: 35.4437, y: 31.8707 })).toEqual([31.8707, 35.4437])
  })

  it('rejects malformed, absent or out-of-range points', () => {
    expect(parseDbPoint(null)).toBeNull()
    expect(parseDbPoint(undefined)).toBeNull()
    expect(parseDbPoint('')).toBeNull()
    expect(parseDbPoint('(,31.8)')).toBeNull()
    expect(parseDbPoint('POINT(35.44 31.87)')).toBeNull()
    expect(parseDbPoint({ x: '35.44', y: 31.87 })).toBeNull()
    expect(parseDbPoint('(200,31.8)')).toBeNull()
    expect(parseDbPoint('(35.44,100)')).toBeNull()
  })
})
