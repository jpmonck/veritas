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
 * A keyless CARTO URL is **refused**, not drawn: asking for tiles without a key
 * falls back to the committed Natural Earth GeoJSON and reports one warning.
 * The earlier version only documented the watermark, which left a reader
 * looking at a silently blank map (`eb0d20b`).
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

/** The mode the operator asked for, before the keyless-tile refusal. */
function requestedBasemapMode(
  mode: string | undefined,
  tileUrl: string | undefined,
): BasemapMode {
  const value = mode?.trim().toLowerCase()
  if (value === 'tiles' || value === 'raster' || value === 'tile') return 'tiles'
  if (value === 'natural-earth' || value === 'geojson' || value === 'vector') return 'natural-earth'
  return tileUrl?.trim() ? 'tiles' : 'natural-earth'
}

/**
 * `true` only for a tile URL known to answer keyless requests with a watermark.
 *
 * CARTO's raster endpoint is the one measured to do this (`eb0d20b`): since
 * 2026-09-25 it returns `HTTP 200` with a 2 KB placeholder. A custom,
 * non-CARTO provider URL is trusted to be configured correctly, because the
 * helper has no way to know its terms; an empty URL is the built-in CARTO
 * default and therefore needs a key too.
 */
export function tileUrlNeedsKey(url: string): boolean {
  const trimmed = url.trim()
  if (!trimmed) return true
  return /cartocdn\.com/i.test(trimmed) && !/[?&]key=/i.test(trimmed)
}

export interface BasemapConfig {
  /** The basemap actually drawn. */
  mode: BasemapMode
  /** A single warning when the configuration was overridden, else `null`. */
  warning: string | null
}

/**
 * Resolve what the map should draw, refusing a keyless tile request instead of
 * painting CARTO's watermark. An explicit `NEXT_PUBLIC_MAP_BASEMAP` wins;
 * setting a tile URL implies tiles, so one variable is enough to go back to a
 * working provider.
 */
export function resolveBasemapConfig(
  mode: string | undefined = process.env.NEXT_PUBLIC_MAP_BASEMAP,
  tileUrl: string | undefined = process.env.NEXT_PUBLIC_MAP_TILE_URL,
): BasemapConfig {
  if (requestedBasemapMode(mode, tileUrl) === 'natural-earth') {
    return { mode: 'natural-earth', warning: null }
  }

  const url = resolveMapTileUrl(tileUrl)
  if (!tileUrlNeedsKey(url)) return { mode: 'tiles', warning: null }

  return {
    mode: 'natural-earth',
    warning:
      'NEXT_PUBLIC_MAP_BASEMAP asks for tiles, but the tile URL is the keyless ' +
      'CARTO endpoint, which answers with a watermark instead of a map. ' +
      'Drawing the committed Natural Earth basemap instead. Add `?key=…` to ' +
      'NEXT_PUBLIC_MAP_TILE_URL to use tiles.',
  }
}

/**
 * Resolve the basemap mode after the same refusal. Kept as the small accessor
 * callers already use; `resolveBasemapConfig` is the one that also carries the
 * warning.
 */
export function resolveBasemapMode(
  mode: string | undefined = process.env.NEXT_PUBLIC_MAP_BASEMAP,
  tileUrl: string | undefined = process.env.NEXT_PUBLIC_MAP_TILE_URL,
): BasemapMode {
  return resolveBasemapConfig(mode, tileUrl).mode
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
