import { readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it, vi } from 'vitest'
import {
  BASEMAP_BOUNDS,
  DEFAULT_MAP_TILE_SUBDOMAINS,
  DEFAULT_MAP_TILE_URL,
  resolveBasemapConfig,
  resolveBasemapMode,
  resolveMapTileSubdomains,
  resolveMapTileUrl,
  tileUrlNeedsKey,
} from '@/lib/geo/map-basemap'
import basemap from '@/lib/data/holy-land-basemap.json'
import pins from '../fixtures/geography-pins.json'

const [minLon, minLat, maxLon, maxLat] = BASEMAP_BOUNDS

type Feature = {
  type: 'Feature'
  properties: { layer: string }
  geometry: {
    type: 'Polygon' | 'MultiPoint' | 'LineString'
    coordinates: unknown
  }
}

const features = (basemap as { features: Feature[] }).features

function coordinatePairs(feature: Feature): Array<[number, number]> {
  const { type, coordinates } = feature.geometry
  if (type === 'Polygon') return (coordinates as Array<Array<[number, number]>>)[0]
  if (type === 'LineString') return coordinates as Array<[number, number]>
  return []
}

describe('map basemap configuration', () => {
  it('falls back to the documented CARTO tile URL', () => {
    expect(resolveMapTileUrl(undefined)).toBe(DEFAULT_MAP_TILE_URL)
    expect(resolveMapTileUrl('')).toBe(DEFAULT_MAP_TILE_URL)
    expect(resolveMapTileUrl('   ')).toBe(DEFAULT_MAP_TILE_URL)
    expect(DEFAULT_MAP_TILE_URL).toContain('basemaps.cartocdn.com/light_all/{z}/{x}/{y}')
  })

  it('takes the tile URL from NEXT_PUBLIC_MAP_TILE_URL', () => {
    const url = 'https://tiles.example.test/{z}/{x}/{y}.png?key=abc'
    expect(resolveMapTileUrl(url)).toBe(url)
    expect(resolveMapTileUrl(`  ${url}  `)).toBe(url)
  })

  it('reads the tile URL and subdomains from the environment by default', () => {
    vi.stubEnv('NEXT_PUBLIC_MAP_TILE_URL', 'https://env.example.test/{z}/{x}/{y}.png')
    vi.stubEnv('NEXT_PUBLIC_MAP_TILE_SUBDOMAINS', 'xy')
    try {
      expect(resolveMapTileUrl()).toBe('https://env.example.test/{z}/{x}/{y}.png')
      expect(resolveMapTileSubdomains()).toBe('xy')
    } finally {
      vi.unstubAllEnvs()
    }
  })

  it('falls back to the CARTO subdomain set', () => {
    expect(resolveMapTileSubdomains(undefined)).toBe(DEFAULT_MAP_TILE_SUBDOMAINS)
    expect(resolveMapTileSubdomains('')).toBe(DEFAULT_MAP_TILE_SUBDOMAINS)
  })

  it('defaults to the self-rendered basemap, not the broken tile endpoint', () => {
    // CARTO stopped serving anonymous raster tiles on 2026-09-25; leaving the
    // tile path as the default is what produced the reported blank basemap.
    expect(resolveBasemapMode(undefined, undefined)).toBe('natural-earth')
    expect(resolveBasemapMode('', '')).toBe('natural-earth')
    expect(resolveBasemapMode('natural-earth', undefined)).toBe('natural-earth')
    expect(resolveBasemapMode('geojson', undefined)).toBe('natural-earth')
  })

  it('switches to tiles when a tile URL is configured', () => {
    expect(resolveBasemapMode(undefined, 'https://tiles.example.test/{z}/{x}/{y}.png')).toBe('tiles')
    // An explicit mode wins over the implied one.
    expect(resolveBasemapMode('natural-earth', 'https://tiles.example.test/{z}/{x}/{y}.png')).toBe(
      'natural-earth',
    )
  })

  it('refuses the keyless CARTO endpoint instead of painting its watermark', () => {
    // `tiles` with no URL means DEFAULT_MAP_TILE_URL, which is CARTO and has no
    // key. `eb0d20b` showed the endpoint answers 200 with a blank placeholder.
    const config = resolveBasemapConfig('tiles', undefined)
    expect(config.mode).toBe('natural-earth')
    expect(config.warning).toContain('keyless')
    expect(resolveBasemapMode('tiles', undefined)).toBe('natural-earth')
    expect(resolveBasemapMode('raster', undefined)).toBe('natural-earth')
  })

  it('refuses a CARTO URL that omits key= even when a mode asks for tiles', () => {
    const carto = 'https://basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png'
    expect(tileUrlNeedsKey(carto)).toBe(true)
    expect(resolveBasemapConfig('tiles', carto)).toEqual({
      mode: 'natural-earth',
      warning: expect.stringContaining('watermark'),
    })
  })

  it('draws tiles when the CARTO URL carries a key', () => {
    const keyed = 'https://basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png?key=abc'
    expect(tileUrlNeedsKey(keyed)).toBe(false)
    expect(resolveBasemapConfig('tiles', keyed)).toEqual({ mode: 'tiles', warning: null })
  })

  it('trusts a non-CARTO provider URL, whose key policy is unknown here', () => {
    const other = 'https://tiles.example.test/{z}/{x}/{y}.png'
    expect(tileUrlNeedsKey(other)).toBe(false)
    expect(resolveBasemapConfig(undefined, other)).toEqual({ mode: 'tiles', warning: null })
  })
})

describe('committed Natural Earth basemap', () => {
  const path = join(process.cwd(), 'lib', 'data', 'holy-land-basemap.json')

  it('stays small enough to ship without a tile request', () => {
    const bytes = statSync(path).size
    expect(bytes).toBeGreaterThan(10_000)
    expect(bytes).toBeLessThan(300 * 1024)
  })

  it('parses as a FeatureCollection of physical layers only', () => {
    expect(basemap.type).toBe('FeatureCollection')
    expect(features.length).toBeGreaterThan(100)
    const layers = new Set(features.map((feature) => feature.properties.layer))
    expect([...layers].sort()).toEqual(['lake', 'land', 'river'])
    // Modern political borders must not appear: the app draws its own
    // historical boundaries on top.
    expect(features.some((feature) => /boundar|admin/i.test(feature.properties.layer))).toBe(false)
  })

  it('keeps every coordinate inside the declared extent', () => {
    for (const feature of features) {
      for (const [lon, lat] of coordinatePairs(feature)) {
        expect(Number.isFinite(lon)).toBe(true)
        expect(Number.isFinite(lat)).toBe(true)
        expect(lon).toBeGreaterThanOrEqual(minLon)
        expect(lon).toBeLessThanOrEqual(maxLon)
        expect(lat).toBeGreaterThanOrEqual(minLat)
        expect(lat).toBeLessThanOrEqual(maxLat)
      }
    }
  })

  it('covers every place pin and boundary vertex the map draws', () => {
    const points = [...pins.places, ...pins.boundaryVertices] as Array<[number, number]>
    expect(points.length).toBeGreaterThan(100)
    for (const [lat, lon] of points) {
      expect(lon, `longitude ${lon} is outside the basemap extent`).toBeGreaterThanOrEqual(minLon)
      expect(lon, `longitude ${lon} is outside the basemap extent`).toBeLessThanOrEqual(maxLon)
      expect(lat, `latitude ${lat} is outside the basemap extent`).toBeGreaterThanOrEqual(minLat)
      expect(lat, `latitude ${lat} is outside the basemap extent`).toBeLessThanOrEqual(maxLat)
    }
  })

  it('is reproducible from a documented public-domain source', () => {
    const script = readFileSync(join(process.cwd(), 'scripts', 'build-holy-land-basemap.ts'), 'utf8')
    expect(script).toContain('naturalearthdata.com')
    expect(script).toContain('Natural Earth 1:50m')
    expect(script).toContain('BASEMAP_BOUNDS')
  })
})
