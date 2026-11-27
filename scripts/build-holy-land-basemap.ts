/**
 * Builds `lib/data/holy-land-basemap.json`, the self-rendered physical basemap
 * the geography map uses when no tile service is configured.
 *
 * Why this exists: CARTO stopped serving anonymous raster tiles on
 * 2026-09-25 and now answers every keyless request with a watermark
 * placeholder (etag `wm-…`, one 2 KB image for every z/x/y). That broke the
 * basemap while the overlay pins stayed correct. Natural Earth is public
 * domain and reproduces from a documented source, so the map can draw its own
 * geography with no key, no rate limit and no third-party outage.
 *
 * Source: Natural Earth 1:50m vectors, public domain,
 * https://www.naturalearthdata.com/ (repo: github.com/nvkelso/natural-earth-vector).
 *
 * Usage:
 *   npx tsx scripts/build-holy-land-basemap.ts
 *   NE_SOURCE_DIR=/tmp/natural-earth-50m npx tsx scripts/build-holy-land-basemap.ts
 *
 * Only physical layers are kept. Modern political borders are deliberately
 * excluded: this is a biblical-period map and the app draws its own historical
 * boundaries on top. Coastlines and rivers are period-neutral.
 */
import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs'
import { dirname, join } from 'node:path'

/** [minLon, minLat, maxLon, maxLat] — the Levant plus the Mediterranean world. */
export const BASEMAP_BOUNDS: [number, number, number, number] = [-12, 15, 58, 52]

/** Douglas–Peucker tolerance in degrees (~1.1 km at the equator). */
const SIMPLIFY_TOLERANCE = 0.01
/** Coordinate precision written to the file; 3 dp is about 110 m. */
const COORD_PRECISION = 3
/** Islands smaller than this (degrees of bounding-box diagonal) are dropped. */
const MIN_RING_DIAGONAL = 0.08

const SOURCE_BASE =
  'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson'

const SOURCES = [
  { file: 'ne_50m_land.geojson', layer: 'land' as const },
  { file: 'ne_50m_lakes.geojson', layer: 'lake' as const },
  { file: 'ne_50m_rivers_lake_centerlines.geojson', layer: 'river' as const },
]

type Coord = [number, number]
type Line = Coord[]
type GeoFeature = {
  type: 'Feature'
  properties: { layer: string }
  geometry:
    | { type: 'Polygon'; coordinates: Line[] }
    | { type: 'MultiPolygon'; coordinates: Line[][] }
    | { type: 'LineString'; coordinates: Line }
    | { type: 'MultiLineString'; coordinates: Line[] }
}
type GeoCollection = { type: 'FeatureCollection'; features: GeoFeature[] }

/** Sutherland–Hodgman clip of one ring against the bounding rectangle. */
function clipRing(ring: Line): Line {
  const [minX, minY, maxX, maxY] = BASEMAP_BOUNDS
  const edges: Array<(p: Coord) => boolean> = [
    ([, y]) => y >= minY,
    ([, y]) => y <= maxY,
    ([x]) => x >= minX,
    ([x]) => x <= maxX,
  ]
  const intersect: Array<(a: Coord, b: Coord) => Coord> = [
    (a, b) => [a[0] + ((minY - a[1]) / (b[1] - a[1])) * (b[0] - a[0]), minY],
    (a, b) => [a[0] + ((maxY - a[1]) / (b[1] - a[1])) * (b[0] - a[0]), maxY],
    (a, b) => [minX, a[1] + ((minX - a[0]) / (b[0] - a[0])) * (b[1] - a[1])],
    (a, b) => [maxX, a[1] + ((maxX - a[0]) / (b[0] - a[0])) * (b[1] - a[1])],
  ]

  let output = ring
  for (let e = 0; e < edges.length && output.length > 0; e++) {
    const inside = edges[e]
    const cut = intersect[e]
    const input = output
    output = []
    for (let i = 0; i < input.length; i++) {
      const current = input[i]
      const previous = input[(i + input.length - 1) % input.length]
      const currentIn = inside(current)
      const previousIn = inside(previous)
      if (currentIn) {
        if (!previousIn) output.push(cut(previous, current))
        output.push(current)
      } else if (previousIn) {
        output.push(cut(previous, current))
      }
    }
  }
  return output
}

/** Liang–Barsky clip of a polyline; returns the visible sub-polyline parts. */
function clipLine(line: Line): Line[] {
  const [minX, minY, maxX, maxY] = BASEMAP_BOUNDS
  const parts: Line[] = []
  let current: Line = []

  const clipSegment = (a: Coord, b: Coord): [Coord, Coord] | null => {
    let t0 = 0
    let t1 = 1
    const dx = b[0] - a[0]
    const dy = b[1] - a[1]
    const checks: Array<[number, number]> = [
      [-dx, a[0] - minX],
      [dx, maxX - a[0]],
      [-dy, a[1] - minY],
      [dy, maxY - a[1]],
    ]
    for (const [p, q] of checks) {
      if (p === 0) {
        if (q < 0) return null
        continue
      }
      const r = q / p
      if (p < 0) {
        if (r > t1) return null
        if (r > t0) t0 = r
      } else {
        if (r < t0) return null
        if (r < t1) t1 = r
      }
    }
    // Reuse the original endpoints when no clipping happened, so contiguous
    // segments join exactly and the polyline stays one part.
    const start: Coord = t0 === 0 ? a : [a[0] + t0 * dx, a[1] + t0 * dy]
    const end: Coord = t1 === 1 ? b : [a[0] + t1 * dx, a[1] + t1 * dy]
    return [start, end]
  }

  for (let i = 1; i < line.length; i++) {
    const seg = clipSegment(line[i - 1], line[i])
    if (!seg) {
      if (current.length > 1) parts.push(current)
      current = []
      continue
    }
    if (current.length === 0) current.push(seg[0])
    else if (
      current[current.length - 1][0] !== seg[0][0] ||
      current[current.length - 1][1] !== seg[0][1]
    ) {
      if (current.length > 1) parts.push(current)
      current = [seg[0]]
    }
    current.push(seg[1])
  }
  if (current.length > 1) parts.push(current)
  return parts
}

/** Douglas–Peucker simplification, iterative. */
function simplify(points: Line, tolerance: number): Line {
  if (points.length < 3) return points
  const keep = new Uint8Array(points.length)
  keep[0] = 1
  keep[points.length - 1] = 1
  const stack: Array<[number, number]> = [[0, points.length - 1]]
  const sqTolerance = tolerance * tolerance

  while (stack.length) {
    const [first, last] = stack.pop()!
    let maxDistance = 0
    let index = -1
    const [x1, y1] = points[first]
    const [x2, y2] = points[last]
    const dx = x2 - x1
    const dy = y2 - y1
    const denominator = dx * dx + dy * dy

    for (let i = first + 1; i < last; i++) {
      const [px, py] = points[i]
      let distance: number
      if (denominator === 0) {
        distance = (px - x1) ** 2 + (py - y1) ** 2
      } else {
        const t = ((px - x1) * dx + (py - y1) * dy) / denominator
        const clamped = Math.max(0, Math.min(1, t))
        distance = (px - (x1 + clamped * dx)) ** 2 + (py - (y1 + clamped * dy)) ** 2
      }
      if (distance > maxDistance) {
        maxDistance = distance
        index = i
      }
    }

    if (maxDistance > sqTolerance && index !== -1) {
      keep[index] = 1
      stack.push([first, index], [index, last])
    }
  }

  return points.filter((_, i) => keep[i] === 1)
}

function ringDiagonal(ring: Line): number {
  let minX = Infinity
  let minY = Infinity
  let maxX = -Infinity
  let maxY = -Infinity
  for (const [x, y] of ring) {
    if (x < minX) minX = x
    if (x > maxX) maxX = x
    if (y < minY) minY = y
    if (y > maxY) maxY = y
  }
  return Math.hypot(maxX - minX, maxY - minY)
}

function roundRing(ring: Line): Line {
  const factor = 10 ** COORD_PRECISION
  const rounded: Line = []
  for (const [x, y] of ring) {
    const point: Coord = [Math.round(x * factor) / factor, Math.round(y * factor) / factor]
    const last = rounded[rounded.length - 1]
    if (!last || last[0] !== point[0] || last[1] !== point[1]) rounded.push(point)
  }
  if (rounded.length > 1) {
    const first = rounded[0]
    const last = rounded[rounded.length - 1]
    if (first[0] === last[0] && first[1] === last[1]) rounded.pop()
  }
  return rounded
}

function buildPolygon(ring: Line): Line | null {
  const clipped = clipRing(ring)
  if (clipped.length < 3) return null
  const simplified = simplify([...clipped, clipped[0]], SIMPLIFY_TOLERANCE)
  const rounded = roundRing(simplified)
  if (rounded.length < 3) return null
  if (ringDiagonal(rounded) < MIN_RING_DIAGONAL) return null
  return rounded
}

function buildLine(line: Line): Line[] {
  const out: Line[] = []
  for (const part of clipLine(line)) {
    if (part.length < 2) continue
    const simplified = roundRing(simplify(part, SIMPLIFY_TOLERANCE))
    if (simplified.length >= 2) out.push(simplified)
  }
  return out
}

function loadSource(dir: string, file: string): GeoCollection {
  const path = join(dir, file)
  if (!existsSync(path)) {
    throw new Error(`Missing ${path}; run with network access or set NE_SOURCE_DIR`)
  }
  return JSON.parse(readFileSync(path, 'utf8')) as GeoCollection
}

async function download(dir: string, file: string) {
  const response = await fetch(`${SOURCE_BASE}/${file}`)
  if (!response.ok) throw new Error(`${file}: HTTP ${response.status}`)
  const text = await response.text()
  writeFileSync(join(dir, file), text)
  console.log(`downloaded ${file} (${(text.length / 1024).toFixed(0)} KB)`)
}

async function main() {
  const sourceDir = process.env.NE_SOURCE_DIR ?? join(process.env.TMPDIR ?? '/tmp', 'natural-earth-50m')
  mkdirSync(sourceDir, { recursive: true })

  for (const { file } of SOURCES) {
    if (!existsSync(join(sourceDir, file))) await download(sourceDir, file)
  }

  const features: GeoFeature[] = []
  const stats: Record<string, { features: number; points: number }> = {}

  for (const { file, layer } of SOURCES) {
    const collection = loadSource(sourceDir, file)
    let count = 0
    let points = 0

    for (const feature of collection.features) {
      const { geometry } = feature
      if (layer === 'river') {
        const lines =
          geometry.type === 'LineString'
            ? [geometry.coordinates]
            : geometry.type === 'MultiLineString'
              ? geometry.coordinates
              : []
        for (const line of lines) {
          for (const part of buildLine(line)) {
            features.push({
              type: 'Feature',
              properties: { layer },
              geometry: { type: 'LineString', coordinates: part },
            })
            count++
            points += part.length
          }
        }
        continue
      }

      const polygons =
        geometry.type === 'Polygon'
          ? [geometry.coordinates]
          : geometry.type === 'MultiPolygon'
            ? geometry.coordinates
            : []
      for (const polygon of polygons) {
        const outer = polygon[0]
        if (!outer) continue
        const ring = buildPolygon(outer)
        if (!ring) continue
        features.push({
          type: 'Feature',
          properties: { layer },
          geometry: { type: 'Polygon', coordinates: [ring] },
        })
        count++
        points += ring.length
      }
    }

    stats[layer] = { features: count, points }
  }

  const collection: GeoCollection = { type: 'FeatureCollection', features }
  const outputPath = join(process.cwd(), 'lib', 'data', 'holy-land-basemap.json')
  mkdirSync(dirname(outputPath), { recursive: true })
  const json = JSON.stringify(collection)
  writeFileSync(outputPath, json)

  console.log('layers:', stats)
  console.log(
    `wrote ${outputPath} — ${(Buffer.byteLength(json) / 1024).toFixed(1)} KB, ${features.length} features`,
  )
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
