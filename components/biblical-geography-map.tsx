'use client'

import { useEffect, useState } from 'react'
import dynamic from 'next/dynamic'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Loader2, MapPin, Calendar, Layers } from 'lucide-react'
// Dynamically import the map client to avoid SSR issues (Leaflet requires window)
const MapClient = dynamic(
  () => import('./biblical-geography-map-client').then((mod) => ({ default: mod.BiblicalGeographyMapClient })),
  { 
    ssr: false,
    loading: () => (
      <div className="flex items-center justify-center h-full">
        <div className="text-center space-y-3">
          <Loader2 className="h-8 w-8 animate-spin mx-auto text-accent" />
          <p className="text-muted-foreground text-sm">Loading map...</p>
        </div>
      </div>
    )
  }
)

interface BiblicalPlace {
  id: string
  name: string
  alternate_names: string[]
  coordinates: [number, number] // [lat, lng]
  place_type: string
  country?: string
  historical_periods: string[]
  first_mentioned?: string
  ot_mentions: number
  nt_mentions: number
  book_references?: Array<{ book: string; chapters: number[] }>
  significance?: string
  kingdom?: string
  empire?: string
}

interface HistoricalBoundary {
  id: string
  name: string
  boundary_type: string
  period_start?: number
  period_end?: number
  coordinates: [number, number][] // Array of [lat, lng] pairs forming polygon
  color: string
  description?: string
  biblical_period?: string
}

interface BiblicalEvent {
  id: string
  event_name: string
  description?: string
  coordinates: [number, number]
  approximate_year?: number
  biblical_period?: string
  book_references?: Array<{ book: string; chapter: number; verse: number }>
  event_type?: string
}

interface Props {
  book?: string
  passage?: string
  showBoundaries?: boolean
  showEvents?: boolean
  timePeriod?: string
}


export function BiblicalGeographyMap({
  book,
  passage,
  showBoundaries: initialShowBoundaries = true,
  showEvents: initialShowEvents = true,
  timePeriod,
}: Props) {
  const [places, setPlaces] = useState<BiblicalPlace[]>([])
  const [boundaries, setBoundaries] = useState<HistoricalBoundary[]>([])
  const [events, setEvents] = useState<BiblicalEvent[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedPeriod, setSelectedPeriod] = useState<string>(timePeriod || 'all')
  const [selectedBook, setSelectedBook] = useState<string>(book || 'all')
  const [mapCenter, setMapCenter] = useState<[number, number]>([31.7683, 35.2137]) // Jerusalem
  const [mapZoom, setMapZoom] = useState(7)
  const [showPlaces, setShowPlaces] = useState(true)
  const [showBoundaries, setShowBoundaries] = useState(initialShowBoundaries)
  const [showEvents, setShowEvents] = useState(initialShowEvents)

  const biblicalPeriods = [
    { value: 'all', label: 'All Periods' },
    { value: 'patriarchal', label: 'Patriarchal Period (~2000-1400 BC)' },
    { value: 'exodus', label: 'Exodus & Conquest (~1400-1200 BC)' },
    { value: 'judges', label: 'Period of Judges (~1200-1050 BC)' },
    { value: 'united_kingdom', label: 'United Kingdom (~1050-930 BC)' },
    { value: 'divided_kingdom', label: 'Divided Kingdom (~930-586 BC)' },
    { value: 'exile', label: 'Babylonian Exile (~586-538 BC)' },
    { value: 'post_exilic', label: 'Post-Exilic Period (~538-400 BC)' },
    { value: 'intertestamental', label: 'Intertestamental Period (~400 BC - AD 1)' },
    { value: 'nt', label: 'New Testament Period (~AD 1-100)' },
  ]

  const books = [
    { value: 'all', label: 'All Books' },
    { value: 'genesis', label: 'Genesis' },
    { value: 'exodus', label: 'Exodus' },
    { value: 'leviticus', label: 'Leviticus' },
    { value: 'numbers', label: 'Numbers' },
    { value: 'deuteronomy', label: 'Deuteronomy' },
    { value: 'joshua', label: 'Joshua' },
    { value: 'judges', label: 'Judges' },
    { value: 'ruth', label: 'Ruth' },
    { value: '1 samuel', label: '1 Samuel' },
    { value: '2 samuel', label: '2 Samuel' },
    { value: '1 kings', label: '1 Kings' },
    { value: '2 kings', label: '2 Kings' },
    { value: '1 chronicles', label: '1 Chronicles' },
    { value: '2 chronicles', label: '2 Chronicles' },
    { value: 'ezra', label: 'Ezra' },
    { value: 'nehemiah', label: 'Nehemiah' },
    { value: 'esther', label: 'Esther' },
    { value: 'job', label: 'Job' },
    { value: 'psalms', label: 'Psalms' },
    { value: 'proverbs', label: 'Proverbs' },
    { value: 'ecclesiastes', label: 'Ecclesiastes' },
    { value: 'song of solomon', label: 'Song of Solomon' },
    { value: 'isaiah', label: 'Isaiah' },
    { value: 'jeremiah', label: 'Jeremiah' },
    { value: 'lamentations', label: 'Lamentations' },
    { value: 'ezekiel', label: 'Ezekiel' },
    { value: 'daniel', label: 'Daniel' },
    { value: 'hosea', label: 'Hosea' },
    { value: 'joel', label: 'Joel' },
    { value: 'amos', label: 'Amos' },
    { value: 'obadiah', label: 'Obadiah' },
    { value: 'jonah', label: 'Jonah' },
    { value: 'micah', label: 'Micah' },
    { value: 'nahum', label: 'Nahum' },
    { value: 'habakkuk', label: 'Habakkuk' },
    { value: 'zephaniah', label: 'Zephaniah' },
    { value: 'haggai', label: 'Haggai' },
    { value: 'zechariah', label: 'Zechariah' },
    { value: 'malachi', label: 'Malachi' },
    { value: 'matthew', label: 'Matthew' },
    { value: 'mark', label: 'Mark' },
    { value: 'luke', label: 'Luke' },
    { value: 'john', label: 'John' },
    { value: 'acts', label: 'Acts' },
    { value: 'romans', label: 'Romans' },
    { value: '1 corinthians', label: '1 Corinthians' },
    { value: '2 corinthians', label: '2 Corinthians' },
    { value: 'galatians', label: 'Galatians' },
    { value: 'ephesians', label: 'Ephesians' },
    { value: 'philippians', label: 'Philippians' },
    { value: 'colossians', label: 'Colossians' },
    { value: '1 thessalonians', label: '1 Thessalonians' },
    { value: '2 thessalonians', label: '2 Thessalonians' },
    { value: '1 timothy', label: '1 Timothy' },
    { value: '2 timothy', label: '2 Timothy' },
    { value: 'titus', label: 'Titus' },
    { value: 'philemon', label: 'Philemon' },
    { value: 'hebrews', label: 'Hebrews' },
    { value: 'james', label: 'James' },
    { value: '1 peter', label: '1 Peter' },
    { value: '2 peter', label: '2 Peter' },
    { value: '1 john', label: '1 John' },
    { value: '2 john', label: '2 John' },
    { value: '3 john', label: '3 John' },
    { value: 'jude', label: 'Jude' },
    { value: 'revelation', label: 'Revelation' },
  ]

  useEffect(() => {
    const fetchMapData = async () => {
      setLoading(true)
      try {
        // Fetch places, boundaries, and events from API
        const [placesRes, boundariesRes, eventsRes] = await Promise.all([
          fetch('/api/geography/places?' + new URLSearchParams({
            period: selectedPeriod,
            book: selectedBook,
            passage: passage || '',
          })),
          showBoundaries
            ? fetch('/api/geography/boundaries?' + new URLSearchParams({
                period: selectedPeriod,
              }))
            : Promise.resolve({ ok: false, json: async () => [] }),
          showEvents
            ? fetch('/api/geography/events?' + new URLSearchParams({
                period: selectedPeriod,
                // book filter done client-side
              }))
            : Promise.resolve({ ok: false, json: async () => [] }),
        ])

        const placesData = placesRes.ok ? await placesRes.json() : { places: [] }
        const boundariesData = boundariesRes.ok ? await boundariesRes.json() : { boundaries: [] }
        const eventsData = eventsRes.ok ? await eventsRes.json() : { events: [] }

        console.log('[Map] Places data:', placesData.places?.length || 0, 'places')
        console.log('[Map] Boundaries data:', boundariesData.boundaries?.length || 0, 'boundaries for period:', selectedPeriod)
        if (boundariesData.boundaries && boundariesData.boundaries.length > 0) {
          console.log('[Map] Sample boundary:', boundariesData.boundaries[0])
        }
        console.log('[Map] Events data:', eventsData.events?.length || 0, 'events')

        // Filter places by book client-side if needed (server-side JSONB filtering is complex)
        let filteredPlaces = placesData.places || []
        if (selectedBook !== 'all') {
          filteredPlaces = filteredPlaces.filter((place: BiblicalPlace) => {
            if (!place.book_references || !Array.isArray(place.book_references)) return false
            return place.book_references.some((ref: any) => 
              ref.book && ref.book.toLowerCase() === selectedBook.toLowerCase()
            )
          })
        }

        // Filter events by book client-side if needed
        let filteredEvents = eventsData.events || []
        if (selectedBook !== 'all') {
          filteredEvents = filteredEvents.filter((event: BiblicalEvent) => {
            if (!event.book_references || !Array.isArray(event.book_references)) return false
            return event.book_references.some((ref: any) => 
              ref.book && ref.book.toLowerCase() === selectedBook.toLowerCase()
            )
          })
        }

        setPlaces(filteredPlaces)
        setBoundaries(boundariesData.boundaries || [])
        setEvents(filteredEvents)

        // Center map on first place or default
        if (filteredPlaces.length > 0) {
          setMapCenter(filteredPlaces[0].coordinates)
          setMapZoom(8)
        } else if (placesData.places && placesData.places.length > 0) {
          // If filtered result is empty, center on all places
          setMapCenter(placesData.places[0].coordinates)
          setMapZoom(8)
        } else {
          // No places - center on Jerusalem
          setMapCenter([31.7683, 35.2137])
          setMapZoom(7)
        }
      } catch (error) {
        console.error('Error fetching geography data:', error)
        // Use sample data for now
        setPlaces([
          {
            id: '1',
            name: 'Jerusalem',
            alternate_names: ['City of David', 'Zion'],
            coordinates: [31.7683, 35.2137],
            place_type: 'city',
            country: 'Israel',
            historical_periods: ['united_kingdom', 'divided_kingdom', 'exile', 'post_exilic', 'nt'],
            first_mentioned: 'Genesis 14:18',
            ot_mentions: 811,
            nt_mentions: 144,
            significance: 'Capital of Israel and Judah, site of the Temple',
            kingdom: 'Judah',
          },
          {
            id: '2',
            name: 'Bethlehem',
            alternate_names: ['Ephrathah'],
            coordinates: [31.7054, 35.2024],
            place_type: 'city',
            country: 'West Bank',
            historical_periods: ['patriarchal', 'judges', 'united_kingdom', 'nt'],
            first_mentioned: 'Genesis 35:19',
            ot_mentions: 44,
            nt_mentions: 8,
            significance: 'Birthplace of David and Jesus',
          },
        ])
      } finally {
        setLoading(false)
      }
    }

    fetchMapData()
  }, [selectedPeriod, selectedBook, passage, showBoundaries, showEvents, showPlaces])

  return (
    <Card className="w-full">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <MapPin className="h-5 w-5" />
              Biblical Geography Map
            </CardTitle>
            <p className="text-sm text-muted-foreground mt-1">
              Interactive map of biblical places, historical boundaries, and events
            </p>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {/* Controls */}
        <div className="mb-4 space-y-4" style={{ zIndex: 1000, position: 'relative' }}>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Time Period</label>
              <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent style={{ zIndex: 1001 }}>
                  {biblicalPeriods.map((period) => (
                    <SelectItem key={period.value} value={period.value}>
                      {period.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">Book</label>
              <Select value={selectedBook} onValueChange={setSelectedBook}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent style={{ zIndex: 1001 }}>
                  {books.map((b) => (
                    <SelectItem key={b.value} value={b.value}>
                      {b.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-end gap-2">
              <Button
                variant={showPlaces ? 'default' : 'outline'}
                onClick={() => setShowPlaces(!showPlaces)}
                className="flex-1"
              >
                <MapPin className="h-4 w-4 mr-2" />
                Places
              </Button>
              <Button
                variant={showBoundaries ? 'default' : 'outline'}
                onClick={() => setShowBoundaries(!showBoundaries)}
                className="flex-1"
              >
                <Layers className="h-4 w-4 mr-2" />
                Boundaries
              </Button>
              <Button
                variant={showEvents ? 'default' : 'outline'}
                onClick={() => setShowEvents(!showEvents)}
                className="flex-1"
              >
                <Calendar className="h-4 w-4 mr-2" />
                Events
              </Button>
            </div>
          </div>
        </div>

        {/* Map */}
        <div className="w-full h-[600px] rounded-lg border border-border overflow-hidden" style={{ position: 'relative' }}>
          {loading ? (
            <div className="flex items-center justify-center h-full">
              <div className="text-center space-y-3">
                <Loader2 className="h-8 w-8 animate-spin mx-auto text-accent" />
                <p className="text-muted-foreground text-sm">Loading map data...</p>
              </div>
            </div>
          ) : (
            <MapClient
              key={`${selectedPeriod}-${selectedBook}-${showPlaces}-${showBoundaries}-${showEvents}`}
              places={places}
              boundaries={boundaries}
              events={events}
              showPlaces={showPlaces}
              showBoundaries={showBoundaries}
              showEvents={showEvents}
              center={mapCenter}
              zoom={mapZoom}
            />
          )}
        </div>

        {/* Legend */}
        <div className="mt-4 p-4 bg-muted/30 rounded-lg border border-border">
          <h4 className="font-semibold mb-3 text-sm">Legend</h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <MapPin className="h-4 w-4" />
                <span className="font-medium">Places</span>
              </div>
              <p className="text-muted-foreground">Cities, regions, and locations</p>
            </div>
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Layers className="h-4 w-4" />
                <span className="font-medium">Boundaries</span>
              </div>
              <p className="text-muted-foreground">Historical kingdoms and empires</p>
            </div>
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Calendar className="h-4 w-4" />
                <span className="font-medium">Events</span>
              </div>
              <p className="text-muted-foreground">Battles, journeys, and significant events</p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

