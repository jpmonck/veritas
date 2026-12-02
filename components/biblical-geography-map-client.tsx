'use client'

import { useEffect, useState } from 'react'
import { MapContainer, TileLayer, Marker, Popup, Polygon, useMap, Circle } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { NaturalEarthBasemap } from './map-basemap'
import {
  BASEMAP_MAX_BOUNDS,
  CARTO_ATTRIBUTION,
  resolveBasemapConfig,
  resolveMapTileSubdomains,
  resolveMapTileUrl,
} from '@/lib/geo/map-basemap'
import { computeVisibleExtent, MIN_FIT_ZOOM } from '@/lib/geo/bounds'
import { periodLabel } from '@/lib/geo/periods'
import { formatScriptureReference } from '@/lib/geo/references'

// A module-level flag keeps the refusal to one warning: the map remounts on
// every period or layer change, and each mount re-resolves the configuration.
let basemapWarningLogged = false

// Fix for default marker icons in Next.js - must be done client-side only
if (typeof window !== 'undefined') {
  delete (L.Icon.Default.prototype as any)._getIconUrl
  L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
  })
}

interface BiblicalPlace {
  id: string
  name: string
  alternate_names: string[]
  coordinates: [number, number]
  place_type: string
  country?: string
  historical_periods: string[]
  first_mentioned?: string
  ot_mentions: number
  nt_mentions: number
  significance?: string
  book_references?: Array<{ book: string; chapters: number[] }>
  source_language_name?: string // Greek or Hebrew name
  source_language?: 'greek' | 'hebrew' | 'aramaic' // Which language the original name is in
}

// Mirrors the payload of /api/geography/boundaries, which returns these
// three columns alongside the geometry.
interface HistoricalBoundary {
  id: string
  name: string
  coordinates: [number, number][]
  color: string
  description?: string
  empire?: string
  kingdom?: string
  biblical_period?: string
}

interface BiblicalEvent {
  id: string
  event_name: string
  description?: string
  coordinates: [number, number]
  approximate_year?: number
  biblical_period?: string
  book_references?: Array<{ book: string; chapter: number; verse?: number }>
}

interface MapClientProps {
  places: BiblicalPlace[]
  boundaries: HistoricalBoundary[]
  events: BiblicalEvent[]
  showPlaces: boolean
  showBoundaries: boolean
  showEvents: boolean
  center: [number, number]
  zoom: number
}

/**
 * Frame the data that is actually visible.
 *
 * The old controller took a point `center` and a fixed `zoom`, which the caller
 * derived from the first database row (Babylon, 2026-11-30). The extent is now
 * the union of the enabled layers' points, recomputed whenever the layers or
 * the period filter change, so `nt` frames the NT events instead of leaving
 * them off-screen. The `center`/`zoom` props remain the initial view and the
 * empty-layer fallback.
 */
function MapController({
  places,
  events,
  boundaries,
  showPlaces,
  showEvents,
  showBoundaries,
  center,
  zoom,
}: {
  places: BiblicalPlace[]
  events: BiblicalEvent[]
  boundaries: HistoricalBoundary[]
  showPlaces: boolean
  showEvents: boolean
  showBoundaries: boolean
  center: [number, number]
  zoom: number
}) {
  const map = useMap()

  useEffect(() => {
    const extent = computeVisibleExtent({
      places,
      events,
      boundaries,
      showPlaces,
      showEvents,
      showBoundaries,
    })

    switch (extent.kind) {
      case 'empty':
        // Nothing is selected or visible: keep the Jerusalem national view.
        map.setView(center, zoom)
        break
      case 'point':
        // A zero-area fitBounds would zoom to the map maximum; use a floor.
        map.setView(extent.center, extent.zoom)
        break
      case 'bounds':
        map.fitBounds(extent.bounds, {
          padding: [24, 24],
          maxZoom: extent.maxZoom,
        })
        break
    }
  }, [map, places, events, boundaries, showPlaces, showEvents, showBoundaries, center, zoom])

  return null
}

export function BiblicalGeographyMapClient({
  places,
  boundaries,
  events,
  showPlaces,
  showBoundaries,
  showEvents,
  center,
  zoom,
}: MapClientProps) {
  const [isClient, setIsClient] = useState(false)
  // Basemap choice is configuration, not code: see lib/geo/map-basemap.ts.
  // A keyless tile request is refused there, so the fallback is the committed
  // GeoJSON rather than a watermark; the warning is logged once below.
  const basemap = resolveBasemapConfig()
  const basemapMode = basemap.mode
  const tileUrl = resolveMapTileUrl()
  const tileSubdomains = resolveMapTileSubdomains()

  useEffect(() => {
    setIsClient(true)
  }, [])

  useEffect(() => {
    if (!basemap.warning || basemapWarningLogged) return
    basemapWarningLogged = true
    // The decision is made in the browser, so this is the only place it can be
    // reported; keep it to development builds to avoid a console warning on
    // every production visit to the geography tab.
    if (process.env.NODE_ENV !== 'production') console.warn(basemap.warning)
  }, [basemap.warning])

  if (!isClient) {
    return (
      <div className="flex items-center justify-center h-full bg-muted/20">
        <p className="text-muted-foreground">Loading map...</p>
      </div>
    )
  }

  return (
    <div style={{ height: '600px', width: '100%', position: 'relative', zIndex: 0 }}>
      <MapContainer
        center={center}
        zoom={zoom}
        style={{ height: '100%', width: '100%', zIndex: 0, background: '#dbe7ef' }}
        scrollWheelZoom={true}
        maxBounds={basemapMode === 'natural-earth' ? BASEMAP_MAX_BOUNDS : undefined}
        maxBoundsViscosity={basemapMode === 'natural-earth' ? 1 : 0.2}
        minZoom={basemapMode === 'natural-earth' ? 4 : MIN_FIT_ZOOM}
        maxZoom={basemapMode === 'natural-earth' ? 11 : undefined}
      >
      <MapController
        places={places}
        events={events}
        boundaries={boundaries}
        showPlaces={showPlaces}
        showEvents={showEvents}
        showBoundaries={showBoundaries}
        center={center}
        zoom={zoom}
      />
      {/*
        Basemap. `natural-earth` (default) draws the committed public-domain
        GeoJSON, so the map needs no tile service. `tiles` is opt-in through
        NEXT_PUBLIC_MAP_TILE_URL; the CARTO URL below no longer serves
        anonymous tiles (since 2026-09-25 it answers with a watermark
        placeholder) and needs CARTO's free key appended as `?key=…`.
      */}
      {basemapMode === 'natural-earth' ? (
        <NaturalEarthBasemap />
      ) : (
        <TileLayer
          attribution={CARTO_ATTRIBUTION}
          url={tileUrl}
          subdomains={tileSubdomains}
        />
      )}
      {showBoundaries && boundaries.length > 0 && (
        <>
          {boundaries.map((boundary) => {
            // Use different colors for different empire/kingdom types
            const getBoundaryColor = () => {
              if (boundary.color) return boundary.color
              if (boundary.empire?.toLowerCase().includes('roman')) return '#dc2626' // Red
              if (boundary.empire?.toLowerCase().includes('greek')) return '#2563eb' // Blue
              if (boundary.empire?.toLowerCase().includes('persian')) return '#059669' // Green
              if (boundary.empire?.toLowerCase().includes('babylonian')) return '#7c3aed' // Purple
              if (boundary.empire?.toLowerCase().includes('assyrian')) return '#ea580c' // Orange
              if (boundary.kingdom?.toLowerCase().includes('israel')) return '#0284c7' // Cyan
              if (boundary.kingdom?.toLowerCase().includes('judah')) return '#ca8a04' // Yellow
              return '#3b82f6' // Default blue
            }
            
            const boundaryColor = getBoundaryColor()
            
            return (
              <Polygon
                key={boundary.id}
                positions={boundary.coordinates}
                pathOptions={{
                  color: boundaryColor,
                  fillColor: boundaryColor,
                  fillOpacity: 0.15,
                  weight: 2.5,
                  opacity: 0.8,
                }}
              >
                <Popup>
                  <div className="min-w-[200px]">
                    <h3 className="font-semibold mb-1">{boundary.name}</h3>
                    {boundary.empire && (
                      <p className="text-xs text-muted-foreground mb-1">
                        Empire: {boundary.empire}
                      </p>
                    )}
                    {boundary.kingdom && (
                      <p className="text-xs text-muted-foreground mb-1">
                        Kingdom: {boundary.kingdom}
                      </p>
                    )}
                    {boundary.description && (
                      <p className="text-sm text-muted-foreground mt-1">{boundary.description}</p>
                    )}
                    {boundary.biblical_period && (
                      <p className="text-xs text-muted-foreground mt-1">
                        Period: {boundary.biblical_period}
                      </p>
                    )}
                  </div>
                </Popup>
              </Polygon>
            )
          })}
        </>
      )}

      {showPlaces && places.length > 0 && (
        <>
          {places.map((place) => {
          // Determine source language based on book references
          const isOT = place.ot_mentions > 0
          const isNT = place.nt_mentions > 0
          const sourceLang = isNT && !isOT ? 'greek' : isOT ? 'hebrew' : 'greek' // Default to Greek if both
          
          return (
            <Marker key={place.id} position={place.coordinates}>
              <Popup>
                <div className="min-w-[200px]">
                  <h3 className="font-semibold mb-1">
                    {place.name}
                    {place.source_language_name && (
                      <span className="ml-2 text-sm font-normal text-muted-foreground">
                        ({place.source_language_name})
                      </span>
                    )}
                  </h3>
                  {place.alternate_names && place.alternate_names.length > 0 && (
                    <p className="text-xs text-muted-foreground mb-2">
                      Also: {place.alternate_names.join(', ')}
                    </p>
                  )}
                  <div className="space-y-1 text-xs">
                    <p>
                      <span className="font-medium">Type:</span> {place.place_type}
                    </p>
                    {place.country && (
                      <p>
                        <span className="font-medium">Country:</span> {place.country}
                      </p>
                    )}
                    {place.first_mentioned && (
                      <p>
                        <span className="font-medium">First mentioned:</span> {place.first_mentioned}
                      </p>
                    )}
                    <p>
                      <span className="font-medium">OT:</span> {place.ot_mentions} |{' '}
                      <span className="font-medium">NT:</span> {place.nt_mentions}
                    </p>
                    {place.significance && (
                      <p className="mt-2 text-muted-foreground">{place.significance}</p>
                    )}
                  </div>
                </div>
              </Popup>
            </Marker>
          )
          })}
        </>
      )}
      
      {showPlaces && places.length === 0 && (
        <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', zIndex: 1000, background: 'white', padding: '1rem', borderRadius: '8px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
          <p className="text-sm text-muted-foreground">No places found for selected filters</p>
        </div>
      )}

      {showEvents &&
        events.map((event) => {
          const period = periodLabel(event.biblical_period)
          const reference = formatScriptureReference(event.book_references?.[0])
          return (
            <Circle
              key={event.id}
              center={event.coordinates}
              radius={5000}
              pathOptions={{
                color: '#ef4444',
                fillColor: '#ef4444',
                fillOpacity: 0.1,
                weight: 2,
              }}
            >
              <Popup>
                <div>
                  <h3 className="font-semibold mb-1">{event.event_name}</h3>
                  {event.description && (
                    <p className="text-sm text-muted-foreground mb-2">{event.description}</p>
                  )}
                  {period && <p className="text-xs text-muted-foreground">Period: {period}</p>}
                  {reference && (
                    <p className="text-xs text-muted-foreground">Reference: {reference}</p>
                  )}
                  {event.approximate_year && (
                    <p className="text-xs text-muted-foreground">
                      Year: {Math.abs(event.approximate_year)}{' '}
                      {event.approximate_year > 0 ? 'AD' : 'BC'}
                    </p>
                  )}
                </div>
              </Popup>
            </Circle>
          )
        })}
      </MapContainer>
    </div>
  )
}

