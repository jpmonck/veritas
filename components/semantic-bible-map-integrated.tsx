'use client'

import { useState, useEffect } from 'react'
import { SemanticBibleMap3D } from './semantic-bible-map-3d'
import { SemanticBibleMap2D } from './semantic-bible-map-2d'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Loader2, X, Globe, Box, Boxes } from 'lucide-react'
import { BibleDataService } from '@/lib/services/bible-data-service'

interface VerseNode {
  reference: string
  text: string
  position: [number, number, number]
  cluster: string
  color: string
}

interface SemanticMapIntegratedProps {
  passage?: string
  theme?: string
}

// Generate sample verse data based on theme
function generateThemeVerses(theme: string, passage?: string): VerseNode[] {
  const themes: Record<string, Array<{ ref: string; text: string }>> = {
    logos: [
      { ref: 'John 1:1', text: 'In the beginning was the Word' },
      { ref: 'John 1:14', text: 'The Word became flesh' },
      { ref: 'Genesis 1:1', text: 'In the beginning God created' },
      { ref: 'Proverbs 8:22', text: 'The LORD brought me forth as the first of his works' },
      { ref: 'Colossians 1:16', text: 'All things were created through him' },
      { ref: 'Hebrews 1:3', text: 'He is the radiance of the glory of God' },
      { ref: 'Revelation 19:13', text: 'His name is called The Word of God' },
    ],
    covenant: [
      { ref: 'Genesis 9:9', text: 'I establish my covenant with you' },
      { ref: 'Genesis 15:18', text: 'On that day the LORD made a covenant' },
      { ref: 'Exodus 24:8', text: 'This is the blood of the covenant' },
      { ref: 'Jeremiah 31:31', text: 'Behold, the days are coming... new covenant' },
      { ref: 'Matthew 26:28', text: 'This is my blood of the covenant' },
      { ref: 'Hebrews 8:6', text: 'He is the mediator of a better covenant' },
      { ref: '2 Corinthians 3:6', text: 'He has made us competent... of a new covenant' },
    ],
    kingdom: [
      { ref: 'Matthew 6:10', text: 'Your kingdom come' },
      { ref: 'Mark 1:15', text: 'The kingdom of God is at hand' },
      { ref: 'Luke 17:21', text: 'The kingdom of God is within you' },
      { ref: 'Daniel 2:44', text: 'The God of heaven will set up a kingdom' },
      { ref: 'Revelation 11:15', text: 'The kingdom of the world has become the kingdom of our Lord' },
      { ref: 'Matthew 13:11', text: 'The secrets of the kingdom of heaven' },
    ],
    salvation: [
      { ref: 'John 3:16', text: 'God so loved the world that he gave' },
      { ref: 'Ephesians 2:8', text: 'By grace you have been saved' },
      { ref: 'Romans 3:24', text: 'Justified by his grace' },
      { ref: 'Titus 2:11', text: 'The grace of God has appeared, bringing salvation' },
      { ref: 'Acts 4:12', text: 'Salvation is found in no one else' },
      { ref: 'Hebrews 9:28', text: 'Christ was sacrificed once to take away the sins' },
    ],
    christology: [
      { ref: 'John 1:1', text: 'In the beginning was the Word' },
      { ref: 'Philippians 2:6', text: 'Christ Jesus, who being in very nature God' },
      { ref: 'Colossians 2:9', text: 'In Christ all the fullness of the Deity lives' },
      { ref: 'Hebrews 1:3', text: 'The exact representation of his being' },
      { ref: 'John 8:58', text: 'Before Abraham was, I am' },
      { ref: '1 Timothy 3:16', text: 'He appeared in a body, was vindicated by the Spirit' },
    ],
  }

  const verseList = themes[theme] || themes.logos

  // Generate 3D positions using a simple algorithm
  return verseList.map((verse, idx) => {
    const angle = (idx / verseList.length) * Math.PI * 2
    const radius = 10 + (idx % 3) * 2
    return {
      reference: verse.ref,
      text: verse.text,
      position: [
        Math.cos(angle) * radius,
        Math.sin(angle * 2) * 3,
        Math.sin(angle) * radius,
      ] as [number, number, number],
      cluster: theme,
      color: getThemeColor(theme),
    }
  })
}

function getThemeColor(theme: string): string {
  const colors: Record<string, string> = {
    logos: '#d4af37',
    covenant: '#8b4513',
    kingdom: '#4a90e2',
    salvation: '#e74c3c',
    christology: '#9b59b6',
  }
  return colors[theme] || '#d4af37'
}

function generateClusters(theme: string): any[] {
  return [
    {
      id: theme,
      name: theme.charAt(0).toUpperCase() + theme.slice(1),
      center: [0, 0, 0] as [number, number, number],
      color: getThemeColor(theme),
      verses: [],
    },
  ]
}

export function SemanticMapIntegrated({ 
  passage = 'John 1:1-14',
  theme = 'logos'
}: SemanticMapIntegratedProps) {
  const [viewMode, setViewMode] = useState<'2d' | '3d'>('2d')
  const [selectedTheme, setSelectedTheme] = useState(theme)
  const [loading, setLoading] = useState(true)
  const [verses, setVerses] = useState<VerseNode[]>([])
  const [clusters, setClusters] = useState<any[]>([])
  const bibleService = new BibleDataService()

  useEffect(() => {
    const loadMapData = async () => {
      setLoading(true)
      try {
        // Try to get real cross-references if we have a passage
        let crossRefs: any[] = []
        if (passage) {
          try {
            crossRefs = await bibleService.getCrossReferences(passage)
          } catch (error) {
            console.warn('Could not fetch cross-references, using theme data:', error)
          }
        }

        // If we have cross-references, use them; otherwise use theme data
        if (crossRefs && crossRefs.length > 0) {
          // Generate positions from cross-references
          const verseNodes: VerseNode[] = crossRefs.slice(0, 15).map((ref, idx) => {
            const angle = (idx / crossRefs.length) * Math.PI * 2
            const radius = 8 + (idx % 3) * 2
            return {
              reference: ref.reference || ref.target_reference || `Verse ${idx + 1}`,
              text: ref.text || ref.target_text || ref.source_text || '',
              position: [
                Math.cos(angle) * radius,
                Math.sin(angle * 2) * 3,
                Math.sin(angle) * radius,
              ] as [number, number, number],
              cluster: selectedTheme,
              color: getThemeColor(selectedTheme),
            }
          })
          setVerses(verseNodes)
          setClusters(generateClusters(selectedTheme))
        } else {
          // Fallback to theme-based data
          const themeVerses = generateThemeVerses(selectedTheme, passage)
          setVerses(themeVerses)
          setClusters(generateClusters(selectedTheme))
        }
      } catch (error) {
        console.error('Error loading map data:', error)
        // Fallback to theme data
        setVerses(generateThemeVerses(selectedTheme, passage))
        setClusters(generateClusters(selectedTheme))
      } finally {
        setLoading(false)
      }
    }

    loadMapData()
  }, [selectedTheme, passage, viewMode])

  const themes = [
    { id: 'logos', name: 'Logos Theology', description: 'Word and wisdom themes' },
    { id: 'covenant', name: 'Covenant', description: 'Biblical covenants development' },
    { id: 'kingdom', name: 'Kingdom of God', description: 'Kingdom themes across Scripture' },
    { id: 'salvation', name: 'Salvation History', description: 'Redemptive narrative' },
    { id: 'christology', name: 'Christology', description: 'Christological development' },
  ]

  const handleVerseClick = (reference: string) => {
    console.log('Verse clicked:', reference)
    // Could navigate to verse page
  }

  const handleNavigateTo = (reference: string) => {
    window.location.href = `/search?q=${encodeURIComponent(reference)}`
  }

  return (
    <Card className="bg-gradient-to-r from-accent/10 to-accent/5 border-accent/20">
      <CardContent className="p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <Globe className="h-6 w-6 text-accent" />
            <div>
              <h3 className="text-xl font-serif font-bold text-foreground">
                Semantic Bible Map
              </h3>
              <p className="text-muted-foreground text-sm">
                Visualize thematic connections across Scripture
              </p>
            </div>
          </div>
        </div>

        {/* Theme Selector & View Toggle */}
        <div className="flex flex-wrap items-center gap-4 mb-6">
          <div className="flex flex-wrap gap-2 flex-1">
            {themes.map((t) => (
              <Button
                key={t.id}
                variant={selectedTheme === t.id ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSelectedTheme(t.id)}
                className="text-xs"
              >
                {t.name}
              </Button>
            ))}
          </div>
          
          {/* View Mode Toggle */}
          <Tabs value={viewMode} onValueChange={(v) => setViewMode(v as '2d' | '3d')}>
            <TabsList>
              <TabsTrigger value="2d" className="gap-2">
                <Boxes className="h-4 w-4" />
                2D
              </TabsTrigger>
              <TabsTrigger value="3d" className="gap-2">
                <Box className="h-4 w-4" />
                3D
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        {/* Map Container */}
        <div className="relative min-h-[600px] bg-muted/30 rounded-lg border border-border overflow-hidden">
          {loading ? (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center space-y-3">
                <Loader2 className="h-8 w-8 animate-spin mx-auto text-accent" />
                <p className="text-muted-foreground text-sm">Generating map...</p>
              </div>
            </div>
          ) : (
            <>
              {viewMode === '2d' ? (
                <SemanticBibleMap2D
                  verses={verses.map(v => ({
                    reference: v.reference,
                    text: v.text,
                    position: [v.position[0], v.position[1]] as [number, number],
                    cluster: v.cluster,
                    color: v.color,
                  }))}
                  clusters={clusters}
                  onVerseClick={handleVerseClick}
                  onNavigateTo={handleNavigateTo}
                />
              ) : (
                <SemanticBibleMap3D
                  verses={verses}
                  clusters={clusters}
                  onVerseClick={handleVerseClick}
                  onNavigateTo={handleNavigateTo}
                />
              )}
            </>
          )}
        </div>

        {/* Info */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-6 text-sm pt-6 border-t border-border">
          <div>
            <h4 className="font-semibold text-foreground mb-2">Navigation</h4>
            <ul className="text-muted-foreground space-y-1 text-xs">
              <li>• {viewMode === '2d' ? 'Hover' : 'Click and drag'} to explore</li>
              <li>• {viewMode === '2d' ? 'Click' : 'Scroll'} to {viewMode === '2d' ? 'select' : 'zoom'}</li>
              <li>• Click nodes for details</li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-foreground mb-2">Legend</h4>
            <ul className="text-muted-foreground space-y-1 text-xs">
              <li>• Colors indicate thematic clusters</li>
              <li>• Connected nodes share themes</li>
              <li>• {passage && `Based on: ${passage}`}</li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-foreground mb-2">Data Sources</h4>
            <ul className="text-muted-foreground space-y-1 text-xs">
              <li>• Cross-reference data</li>
              <li>• Thematic analysis</li>
              <li>• Semantic relationships</li>
            </ul>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

