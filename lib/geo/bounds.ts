/**
 * The geography map's viewport is derived from the data it is about to draw.
 *
 * The map used to centre on whatever `biblical_places` row PostgREST returned
 * first — measured 2026-11-30 as Babylon, tagged `nt` — so the sixty seeded
 * events existed in the DOM while only five painted, and choosing the New
 * Testament period showed an empty-viewport map. The extent calculation lives
 * here, as a pure function, so it can be unit-tested without Leaflet and so the
 * client component only has to turn the result into a `fitBounds`/`setView`
 * call.
 *
 * Coordinates are Leaflet's `[lat, lng]` throughout.
 */

export type LatLng = [number, number]

export interface VisibleLayers {
  /** Places that would be drawn (already period/book filtered). */
  places?: ReadonlyArray<{ coordinates: LatLng }>
  /** Events that would be drawn (already period/book filtered). */
  events?: ReadonlyArray<{ coordinates: LatLng }>
  /** Polygon rings, one array of `[lat, lng]` vertices per boundary. */
  boundaries?: ReadonlyArray<{ coordinates: ReadonlyArray<LatLng> }>
  showPlaces?: boolean
  showEvents?: boolean
  showBoundaries?: boolean
}

export type MapExtent =
  | { kind: 'empty' }
  | { kind: 'point'; center: LatLng; zoom: number }
  | {
      kind: 'bounds'
      /** Leaflet's `[[south, west], [north, east]]`. */
      bounds: [[number, number], [number, number]]
      maxZoom: number
      minZoom: number
    }

/** Jerusalem: the historical default when nothing is selected or visible. */
export const DEFAULT_MAP_CENTER: LatLng = [31.7683, 35.2137]

/** A national view of the Levant, used when no layer has any visible point. */
export const DEFAULT_MAP_ZOOM = 7

/**
 * A single point (or many co-located points) cannot be framed by `fitBounds`:
 * that would zoom to `maxZoom`, i.e. street level. Use this fixed floor.
 */
export const SINGLE_POINT_ZOOM = 8

/**
 * A tight cluster would otherwise zoom to street level too. The basemap has no
 * detail past 1:50m, and the map is about regions, so cap the fit here.
 */
export const MAX_FIT_ZOOM = 9

/**
 * The widest view worth showing. A world view is roughly zoom 2–3; never let a
 * fit go past it even if the data (or a bad coordinate) spans the globe.
 */
export const MIN_FIT_ZOOM = 3

function isLatLng(value: unknown): value is LatLng {
  if (!Array.isArray(value) || value.length < 2) return false
  const [lat, lng] = value
  return (
    typeof lat === 'number' &&
    Number.isFinite(lat) &&
    lat >= -90 &&
    lat <= 90 &&
    typeof lng === 'number' &&
    Number.isFinite(lng) &&
    lng >= -180 &&
    lng <= 180
  )
}

function pushPoint(points: LatLng[], value: unknown) {
  if (isLatLng(value)) points.push([value[0], value[1]])
}

/**
 * Flatten the enabled layers into the points the map is about to draw. A layer
 * that is switched off contributes nothing, which is what makes the view track
 * the toggles instead of the fetched payload.
 */
export function collectVisiblePoints(layers: VisibleLayers): LatLng[] {
  const points: LatLng[] = []

  if (layers.showPlaces !== false) {
    for (const place of layers.places ?? []) pushPoint(points, place?.coordinates)
  }

  if (layers.showEvents !== false) {
    for (const event of layers.events ?? []) pushPoint(points, event?.coordinates)
  }

  if (layers.showBoundaries !== false) {
    for (const boundary of layers.boundaries ?? []) {
      for (const vertex of boundary?.coordinates ?? []) pushPoint(points, vertex)
    }
  }

  return points
}

/**
 * Turn visible points into a viewport instruction, handling the degenerate
 * cases explicitly:
 *
 * - no points        → `empty`; the caller keeps the Jerusalem default,
 * - one distinct point → `point`; `setView` at {@link SINGLE_POINT_ZOOM},
 * - a real extent    → `bounds`; `fitBounds` capped at {@link MAX_FIT_ZOOM} and
 *                      floored at {@link MIN_FIT_ZOOM}.
 *
 * Co-located points (several events at one city) count as one point, so they
 * take the `setView` path rather than a zero-area `fitBounds`.
 */
export function computeExtent(points: ReadonlyArray<LatLng>): MapExtent {
  let south = Infinity
  let north = -Infinity
  let west = Infinity
  let east = -Infinity
  let count = 0
  let firstLat = 0
  let firstLng = 0
  let hasSecondPoint = false

  for (const point of points) {
    if (!isLatLng(point)) continue
    const [lat, lng] = point

    if (count === 0) {
      firstLat = lat
      firstLng = lng
    } else if (lat !== firstLat || lng !== firstLng) {
      hasSecondPoint = true
    }

    count += 1
    south = Math.min(south, lat)
    north = Math.max(north, lat)
    west = Math.min(west, lng)
    east = Math.max(east, lng)
  }

  if (count === 0) return { kind: 'empty' }

  if (!hasSecondPoint) {
    return { kind: 'point', center: [firstLat, firstLng], zoom: SINGLE_POINT_ZOOM }
  }

  return {
    kind: 'bounds',
    bounds: [
      [south, west],
      [north, east],
    ],
    maxZoom: MAX_FIT_ZOOM,
    minZoom: MIN_FIT_ZOOM,
  }
}

/** Convenience wrapper: enabled layers → viewport instruction. */
export function computeVisibleExtent(layers: VisibleLayers): MapExtent {
  return computeExtent(collectVisiblePoints(layers))
}
