/**
 * PostgreSQL `point` helpers for the geography overlays.
 *
 * `biblical_places.coordinates` and `biblical_events.coordinates` are the
 * built-in `point` type, not PostGIS geometry: PostgREST serialises them as the
 * string `"(x,y)"`, where **x is longitude and y is latitude** because
 * `point(lng, lat)` is the convention every importer in this repo uses.
 * Leaflet wants `[lat, lng]`, so the two must be flipped in exactly one place.
 *
 * Keeping the flip here means the events route and the seeding script cannot
 * disagree about it, and a transposed pair is caught by a unit test instead of
 * silently putting Jericho in the Indian Ocean.
 */

export type LatLng = [number, number]

const POINT_STRING = /^\(\s*(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)\s*\)$/

/**
 * Serialise a longitude/latitude pair for insertion into a Postgres `point`.
 * Longitude comes first — this is the ordering the column already stores.
 */
export function dbPoint(lng: number, lat: number): string {
  if (!Number.isFinite(lng) || !Number.isFinite(lat)) {
    throw new Error(`Cannot serialise a non-finite point: lng=${lng}, lat=${lat}`)
  }
  if (lng < -180 || lng > 180 || lat < -90 || lat > 90) {
    throw new Error(`Point outside the geographic range: lng=${lng}, lat=${lat}`)
  }
  return `(${lng},${lat})`
}

/**
 * Convert whatever PostgREST returned for a `point` into Leaflet's `[lat, lng]`.
 * Accepts the `"(x,y)"` string form and the `{ x, y }` object form that some
 * PostgREST versions emit. Returns `null` for anything it cannot read, so a
 * malformed row is dropped rather than rendered at `[NaN, NaN]`.
 */
export function parseDbPoint(value: unknown): LatLng | null {
  let lng: number
  let lat: number

  if (typeof value === 'string') {
    const match = POINT_STRING.exec(value.trim())
    if (!match) return null
    lng = Number(match[1])
    lat = Number(match[2])
  } else if (value && typeof value === 'object' && !Array.isArray(value)) {
    const candidate = value as { x?: unknown; y?: unknown }
    if (typeof candidate.x !== 'number' || typeof candidate.y !== 'number') return null
    lng = candidate.x
    lat = candidate.y
  } else {
    return null
  }

  if (!Number.isFinite(lng) || !Number.isFinite(lat)) return null
  if (lng < -180 || lng > 180 || lat < -90 || lat > 90) return null

  // x is longitude, y is latitude; Leaflet takes latitude first.
  return [lat, lng]
}
