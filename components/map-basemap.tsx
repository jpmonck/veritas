'use client'

import { GeoJSON } from 'react-leaflet'
import type { FeatureCollection, Geometry } from 'geojson'
import type { PathOptions } from 'leaflet'
import basemap from '@/lib/data/holy-land-basemap.json'
import { NATURAL_EARTH_ATTRIBUTION } from '@/lib/geo/map-basemap'

type BasemapLayer = 'land' | 'lake' | 'river'
type BasemapProperties = { layer: BasemapLayer }

const data = basemap as unknown as FeatureCollection<Geometry, BasemapProperties>

const LAYER_STYLE: Record<BasemapLayer, PathOptions> = {
  land: {
    stroke: true,
    color: '#c9bda6',
    weight: 0.7,
    opacity: 0.9,
    fill: true,
    fillColor: '#f4efe4',
    fillOpacity: 1,
  },
  lake: {
    stroke: true,
    color: '#a9c6d9',
    weight: 0.6,
    opacity: 0.9,
    fill: true,
    fillColor: '#cfe2ee',
    fillOpacity: 1,
  },
  river: {
    stroke: true,
    color: '#8fb6cf',
    weight: 1,
    opacity: 0.85,
    fill: false,
  },
}

/**
 * The self-rendered physical basemap: Natural Earth 1:50m land, lakes and
 * rivers clipped to the map extent, public domain, committed at
 * `lib/data/holy-land-basemap.json` and rebuilt by
 * `scripts/build-holy-land-basemap.ts`.
 *
 * It deliberately carries no modern political borders — this is a
 * biblical-period map, and the app draws its own historical boundaries above
 * this layer. Coastlines, lakes and rivers are the part of geography that does
 * not change between periods.
 */
export function NaturalEarthBasemap() {
  return (
    <GeoJSON
      data={data}
      attribution={NATURAL_EARTH_ATTRIBUTION}
      interactive={false}
      style={(feature) => {
        const layer = (feature?.properties as BasemapProperties | undefined)?.layer
        return layer && LAYER_STYLE[layer] ? LAYER_STYLE[layer] : {}
      }}
    />
  )
}
