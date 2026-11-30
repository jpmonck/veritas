import { describe, expect, it } from 'vitest'
import {
  collectVisiblePoints,
  computeExtent,
  computeVisibleExtent,
  DEFAULT_MAP_CENTER,
  DEFAULT_MAP_ZOOM,
  MAX_FIT_ZOOM,
  MIN_FIT_ZOOM,
  SINGLE_POINT_ZOOM,
} from '@/lib/geo/bounds'
import { BIBLICAL_PERIODS, periodLabel } from '@/lib/geo/periods'
import { formatBookName, formatScriptureReference } from '@/lib/geo/references'

const JERUSALEM: [number, number] = [31.7683, 35.2137]
const ROME: [number, number] = [41.9028, 12.4964]
const JERICHO: [number, number] = [31.8707, 35.4437]

describe('geography map extent', () => {
  it('unions the enabled layers into one bounds', () => {
    const extent = computeVisibleExtent({
      places: [{ coordinates: JERUSALEM }],
      events: [{ coordinates: JERICHO }],
      boundaries: [{ coordinates: [ROME, [35, 40]] }],
      showPlaces: true,
      showEvents: true,
      showBoundaries: true,
    })

    expect(extent).toEqual({
      kind: 'bounds',
      bounds: [
        [31.7683, 12.4964], // south, west
        [41.9028, 40], // north, east
      ],
      maxZoom: MAX_FIT_ZOOM,
      minZoom: MIN_FIT_ZOOM,
    })
  })

  it('drops layers whose toggle is off', () => {
    // Events off: Rome must not widen the extent even though it is fetched.
    const extent = computeVisibleExtent({
      places: [{ coordinates: JERUSALEM }],
      events: [{ coordinates: ROME }],
      showPlaces: true,
      showEvents: false,
      showBoundaries: false,
    })

    expect(extent.kind).toBe('point')
    if (extent.kind === 'point') expect(extent.center).toEqual(JERUSALEM)
  })

  it('includes boundary vertices only when boundaries are enabled', () => {
    const boundaries = [{ coordinates: [ROME, [35, 40]] as Array<[number, number]> }]
    const withoutBoundaries = computeVisibleExtent({
      places: [{ coordinates: JERUSALEM }],
      boundaries,
      showBoundaries: false,
    })
    const withBoundaries = computeVisibleExtent({
      places: [{ coordinates: JERUSALEM }],
      boundaries,
      showBoundaries: true,
    })

    expect(withoutBoundaries.kind).toBe('point')
    expect(withBoundaries.kind).toBe('bounds')
  })

  it('returns empty when no enabled layer has a point', () => {
    expect(computeExtent([])).toEqual({ kind: 'empty' })
    expect(
      computeVisibleExtent({
        places: [{ coordinates: JERUSALEM }],
        events: [{ coordinates: ROME }],
        showPlaces: false,
        showEvents: false,
        showBoundaries: false,
      }),
    ).toEqual({ kind: 'empty' })
  })

  it('frames a single point with setView at a floor, never a zero-area fitBounds', () => {
    expect(computeExtent([JERUSALEM])).toEqual({
      kind: 'point',
      center: JERUSALEM,
      zoom: SINGLE_POINT_ZOOM,
    })
    expect(SINGLE_POINT_ZOOM).toBeLessThan(MAX_FIT_ZOOM + 1)
    expect(SINGLE_POINT_ZOOM).toBeGreaterThan(0)
  })

  it('treats several co-located points as one point', () => {
    // Three events at one city must not produce a degenerate fitBounds.
    expect(computeExtent([JERUSALEM, JERUSALEM, JERUSALEM])).toEqual({
      kind: 'point',
      center: JERUSALEM,
      zoom: SINGLE_POINT_ZOOM,
    })
  })

  it('keeps a tight cluster as bounds so the caller can cap the zoom', () => {
    const extent = computeExtent([
      [31.7683, 35.2137],
      [31.7701, 35.2151], // ~250 m away
    ])

    expect(extent.kind).toBe('bounds')
    if (extent.kind === 'bounds') {
      expect(extent.maxZoom).toBe(MAX_FIT_ZOOM)
      expect(extent.maxZoom).toBeLessThanOrEqual(10)
    }
  })

  it('ignores malformed or out-of-range coordinates', () => {
    const points = collectVisiblePoints({
      places: [
        { coordinates: JERUSALEM },
        { coordinates: [200, 35] as [number, number] },
        { coordinates: [Number.NaN, 35] as [number, number] },
      ],
    })

    expect(points).toEqual([JERUSALEM])
  })

  it('keeps the Jerusalem default and a national zoom for the empty case', () => {
    expect(DEFAULT_MAP_CENTER).toEqual([31.7683, 35.2137])
    expect(DEFAULT_MAP_ZOOM).toBe(7)
    expect(MIN_FIT_ZOOM).toBeLessThan(DEFAULT_MAP_ZOOM)
    expect(MIN_FIT_ZOOM).toBeGreaterThanOrEqual(3)
  })
})

describe('event popup labels', () => {
  it('maps a stored period to the dropdown label', () => {
    const nt = BIBLICAL_PERIODS.find((period) => period.value === 'nt')
    expect(nt).toBeDefined()
    expect(periodLabel('nt')).toBe(nt!.label)
    expect(periodLabel('exodus')).toBe(
      BIBLICAL_PERIODS.find((period) => period.value === 'exodus')!.label,
    )
  })

  it('falls back to the raw value for an unknown period and null for an absent one', () => {
    expect(periodLabel('new_period')).toBe('new_period')
    expect(periodLabel(undefined)).toBeNull()
    expect(periodLabel('')).toBeNull()
  })

  it('title-cases stored book slugs', () => {
    expect(formatBookName('joshua')).toBe('Joshua')
    expect(formatBookName('1 maccabees')).toBe('1 Maccabees')
    expect(formatBookName('song of solomon')).toBe('Song of Solomon')
  })

  it('renders the first reference as book and chapter', () => {
    expect(formatScriptureReference({ book: 'joshua', chapter: 6 })).toBe('Joshua 6')
    expect(formatScriptureReference({ book: '1 maccabees', chapter: 2, verse: 1 })).toBe(
      '1 Maccabees 2',
    )
    expect(formatScriptureReference({ book: 'joshua' })).toBe('Joshua')
    expect(formatScriptureReference(undefined)).toBeNull()
    expect(formatScriptureReference({ chapter: 6 })).toBeNull()
  })
})
