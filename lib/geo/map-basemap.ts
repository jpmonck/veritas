/**
 * Basemap configuration for the biblical-geography map.
 *
 * Two basemaps are supported:
 *
 * - `natural-earth` (default) — the committed, self-rendered GeoJSON under
 *   `lib/data/holy-land-basemap.json`, built from Natural Earth 1:50m public
 *   domain vectors by `scripts/build-holy-land-basemap.ts`. No key, no tile
 *   requests, no third-party outage, reproducible offline.
 * - `tiles` — a raster tile layer. CARTO stopped serving anonymous raster
 *   tiles on 2026-09-25 and answers keyless requests with a watermark
 *   placeholder, which is what broke this map; CARTO's free key is the only
 *   policy-compliant way to use that URL and it is set through
 *   `NEXT_PUBLIC_MAP_TILE_URL` (append `?key=…`). Any other provider's URL can
 *   be supplied the same way.
 *
 * Choosing a basemap is a config change:
 *   NEXT_PUBLIC_MAP_BASEMAP=tiles            # force tiles
 *   NEXT_PUBLIC_MAP_TILE_URL=…               # implies `tiles` when the mode
 *                                            # variable is unset
 *   NEXT_PUBLIC_MAP_TILE_SUBDOMAINS=abcd     # optional, default `abcd`
 */

export const DEFAULT_MAP_TILE_URL =
  'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png'

export const DEFAULT_MAP_TILE_SUBDOMAINS = 'abcd'

export const CARTO_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'

export const NATURAL_EARTH_ATTRIBUTION =
  'Basemap: <a href="https://www.naturalearthdata.com/">Natural Earth</a> (public domain)'

export type BasemapMode = 'natural-earth' | 'tiles'

/**
 * `[minLon, minLat, maxLon, maxLat]` — must match `BASEMAP_BOUNDS` in
 * `scripts/build-holy-land-basemap.ts` and the extent of the committed
 * dataset. Every place and boundary coordinate in the corpus falls inside it;
 * `tests/lib/map-basemap.test.ts` pins that.
 */
export const BASEMAP_BOUNDS: [number, number, number, number] = [-12, 15, 58, 52]

/** Leaflet wants `[[lat, lng], [lat, lng]]` for `maxBounds`. */
export const BASEMAP_MAX_BOUNDS: [[number, number], [number, number]] = [
  [BASEMAP_BOUNDS[1], BASEMAP_BOUNDS[0]],
  [BASEMAP_BOUNDS[3], BASEMAP_BOUNDS[2]],
]

/**
 * Resolve the basemap mode. An explicit `NEXT_PUBLIC_MAP_BASEMAP` wins; setting
 * a tile URL implies tiles, so one variable is enough to go back to a working
 * provider.
 */
export function resolveBasemapMode(
  mode: string | undefined = process.env.NEXT_PUBLIC_MAP_BASEMAP,
  tileUrl: string | undefined = process.env.NEXT_PUBLIC_MAP_TILE_URL,
): BasemapMode {
  const value = mode?.trim().toLowerCase()
  if (value === 'tiles' || value === 'raster' || value === 'tile') return 'tiles'
  if (value === 'natural-earth' || value === 'geojson' || value === 'vector') return 'natural-earth'
  return tileUrl?.trim() ? 'tiles' : 'natural-earth'
}

/** Resolve the tile URL template, falling back to the CARTO Positron URL. */
export function resolveMapTileUrl(
  value: string | undefined = process.env.NEXT_PUBLIC_MAP_TILE_URL,
): string {
  const trimmed = value?.trim()
  return trimmed ? trimmed : DEFAULT_MAP_TILE_URL
}

/** Resolve the tile subdomain set; only used when the template contains `{s}`. */
export function resolveMapTileSubdomains(
  value: string | undefined = process.env.NEXT_PUBLIC_MAP_TILE_SUBDOMAINS,
): string {
  const trimmed = value?.trim()
  return trimmed ? trimmed : DEFAULT_MAP_TILE_SUBDOMAINS
}
