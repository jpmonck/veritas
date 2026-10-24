'use client'

import { useEffect, useMemo, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Network, Loader2, Search, Maximize2, Minimize2, X } from 'lucide-react'

interface CrossRef {
  reference: string
  text: string
  connectionType: 'direct-quote' | 'allusion' | 'thematic' | 'parallel' | 'fulfillment'
  strength: 'strong' | 'moderate' | 'weak'
  /**
   * True only when someone verified the connection. The crossrefs route marks
   * generated rows false and older rows may omit the field, so a missing flag
   * is a lead, matching `exegetical-analysis-panel.tsx`.
   */
  verified?: boolean | null
}

interface GraphNode {
  id: string
  x: number
  y: number
  r: number
  type: 'seed' | 'reference'
  connectionType?: CrossRef['connectionType']
}

interface Props {
  seedReference?: string
}

export default function CrossReferenceGraphEnhanced({ seedReference = '' }: Props) {
  const [reference, setReference] = useState(seedReference)
  const [data, setData] = useState<CrossRef[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [selectedRef, setSelectedRef] = useState<string | null>(null)
  const [expanded, setExpanded] = useState(false)

  const fetchRefs = async (ref: string) => {
    setLoading(true)
    setError(null)
    setSelectedRef(null)
    try {
      const res = await fetch('/api/research/crossrefs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reference: ref }),
      })
      const json = await res.json()
      if (!res.ok) {
        throw new Error(json.error || 'Failed to fetch cross references')
      }
      setData(json.crossReferences || [])
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to fetch cross references')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (seedReference) {
      setReference(seedReference)
      fetchRefs(seedReference)
    }
  }, [seedReference])

  const connectionTypeColors: Record<string, { text: string; bg: string; border: string }> = {
    'direct-quote': {
      text: 'text-blue-700 dark:text-blue-300',
      bg: 'bg-blue-50 dark:bg-blue-950/20',
      border: 'border-blue-200 dark:border-blue-800',
    },
    'allusion': {
      text: 'text-purple-700 dark:text-purple-300',
      bg: 'bg-purple-50 dark:bg-purple-950/20',
      border: 'border-purple-200 dark:border-purple-800',
    },
    'thematic': {
      text: 'text-orange-700 dark:text-orange-300',
      bg: 'bg-orange-50 dark:bg-orange-950/20',
      border: 'border-orange-200 dark:border-orange-800',
    },
    'parallel': {
      text: 'text-green-700 dark:text-green-300',
      bg: 'bg-green-50 dark:bg-green-950/20',
      border: 'border-green-200 dark:border-green-800',
    },
    'fulfillment': {
      text: 'text-red-700 dark:text-red-300',
      bg: 'bg-red-50 dark:bg-red-950/20',
      border: 'border-red-200 dark:border-red-800',
    },
  }

  const graph = useMemo(() => {
    if (!reference || data.length === 0) return null

    const centerX = 200
    const centerY = 200
    const radius = 150
    const nodeRadius = 20

    const centerNode: GraphNode = {
      id: reference,
      x: centerX,
      y: centerY,
      r: nodeRadius,
      type: 'seed',
    }

    const nodes: GraphNode[] = [centerNode]
    const edges: Array<{ from: string; to: string; x1: number; y1: number; x2: number; y2: number; type: string }> = []

    data.forEach((cr, idx) => {
      const angle = (idx / data.length) * Math.PI * 2
      const x = centerX + Math.cos(angle) * radius
      const y = centerY + Math.sin(angle) * radius

      nodes.push({
        id: cr.reference,
        x,
        y,
        r: 15,
        type: 'reference',
        connectionType: cr.connectionType,
      })

      edges.push({
        from: reference,
        to: cr.reference,
        x1: centerX,
        y1: centerY,
        x2: x,
        y2: y,
        type: cr.connectionType,
      })
    })

    return { nodes, edges }
  }, [reference, data])

  if (loading) {
    return (
      <Card>
        <CardContent className="py-12">
          <div className="text-center space-y-4">
            <Loader2 className="h-8 w-8 animate-spin mx-auto text-accent" />
            <p className="text-muted-foreground">Loading cross-references...</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className={expanded ? 'fixed inset-4 z-50 overflow-auto' : ''}>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 font-serif text-accent">
            <Network className="h-5 w-5 text-accent" />
            Cross-Reference Network
          </CardTitle>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setExpanded(!expanded)}
          >
            {expanded ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
          </Button>
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault()
            if (reference.trim()) fetchRefs(reference)
          }}
          className="flex gap-2 mt-4"
        >
          <Input
            value={reference}
            onChange={(e) => setReference(e.target.value)}
            placeholder="Enter a verse (e.g., John 1:14)"
            disabled={loading}
          />
          <Button type="submit" disabled={loading || !reference.trim()}>
            <Search className="h-4 w-4 mr-2" />
            {loading ? 'Loading…' : 'Build Graph'}
          </Button>
        </form>
      </CardHeader>
      <CardContent>
        {error && (
          <div className="mb-4 p-3 rounded-md bg-destructive/10 border border-destructive/20">
            <p className="text-sm text-destructive">{error}</p>
          </div>
        )}

        {!loading && data.length > 0 && (
          <div className="grid lg:grid-cols-2 gap-6">
            {/* Interactive Graph */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-semibold">Interactive Network</h4>
                <Badge variant="outline" className="text-xs">
                  {data.length} connections
                </Badge>
              </div>
              <div className="border rounded-lg bg-card h-[400px] overflow-hidden relative">
                <svg viewBox="0 0 400 400" className="w-full h-full">
                  {/* Edges */}
                  {graph?.edges.map((edge, idx) => {
                    const colorMap: Record<string, string> = {
                      'direct-quote': '#3b82f6',
                      'thematic': '#f97316',
                      'parallel': '#22c55e',
                      'fulfillment': '#ef4444',
                      'allusion': '#a855f7',
                    }
                    return (
                      <line
                        key={idx}
                        x1={edge.x1}
                        y1={edge.y1}
                        x2={edge.x2}
                        y2={edge.y2}
                        stroke={colorMap[edge.type] || '#64748b'}
                        strokeWidth="2"
                        opacity="0.6"
                        className="transition-all hover:opacity-100"
                      />
                    )
                  })}

                  {/* Nodes */}
                  {graph?.nodes.map((node, idx) => {
                    const isSelected = selectedRef === node.id
                    const isSeed = node.type === 'seed'
                    return (
                      <g key={node.id}>
                        <circle
                          cx={node.x}
                          cy={node.y}
                          r={isSelected ? node.r + 2 : node.r}
                          fill={isSeed ? '#d4af37' : isSelected ? '#f4d03f' : '#64748b'}
                          stroke={isSeed ? '#f4d03f' : isSelected ? '#d4af37' : '#94a3b8'}
                          strokeWidth={isSelected ? 4 : isSeed ? 3 : 2}
                          className="cursor-pointer transition-all hover:opacity-80"
                          onClick={() => setSelectedRef(node.id)}
                        />
                        <text
                          x={node.x}
                          y={node.y}
                          textAnchor="middle"
                          dominantBaseline="middle"
                          fontSize={isSeed ? '10' : '8'}
                          fontWeight={isSeed ? 'bold' : 'normal'}
                          fill="white"
                          className="pointer-events-none select-none"
                        >
                          {node.id.split(' ').map((part, i) => (
                            <tspan key={i} x={node.x} dy={i === 0 ? 0 : 10}>
                              {part}
                            </tspan>
                          ))}
                        </text>
                      </g>
                    )
                  })}
                </svg>
              </div>
              <div className="text-xs text-muted-foreground space-y-1">
                <p>• Click nodes to explore connections</p>
                <p>• Color indicates connection type</p>
                <p>• Size indicates importance</p>
              </div>
            </div>

            {/* Connections List */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-semibold">Connections</h4>
                {selectedRef && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setSelectedRef(null)}
                    className="h-6 text-xs"
                  >
                    <X className="h-3 w-3 mr-1" />
                    Clear
                  </Button>
                )}
              </div>
              <ScrollArea className="h-[400px] pr-4">
                <div className="space-y-3">
                  {data.map((cr, idx) => {
                    const colors = connectionTypeColors[cr.connectionType] || connectionTypeColors.thematic
                    const isSelected = selectedRef === cr.reference
                    return (
                      <div
                        key={idx}
                        className={`p-4 rounded-lg border cursor-pointer transition-all hover:shadow-md ${
                          isSelected
                            ? `${colors.border} ${colors.bg} border-2`
                            : 'border-border bg-card hover:border-accent/50'
                        }`}
                        onClick={() => setSelectedRef(cr.reference)}
                      >
                        <div className="flex items-start justify-between gap-2 mb-2">
                          <div className="flex items-center gap-2 flex-wrap flex-1">
                            <span className={`font-medium ${isSelected ? colors.text : 'text-accent'}`}>
                              {cr.reference}
                            </span>
                            <Badge
                              variant="outline"
                              className={`text-xs ${colors.text} ${colors.border}`}
                            >
                              {cr.connectionType.replace('-', ' ')}
                            </Badge>
                            <Badge variant="secondary" className="text-xs">
                              {cr.strength}
                            </Badge>
                            {/* Same provenance convention as
                                `exegetical-analysis-panel.tsx`: text, not
                                colour alone, distinguishes evidence from a
                                machine-generated lead. */}
                            <Badge
                              variant="outline"
                              className={`text-xs ${
                                cr.verified === true
                                  ? 'border-emerald-300 text-emerald-800'
                                  : 'border-slate-300 text-slate-600'
                              }`}
                            >
                              {cr.verified === true ? 'Verified' : 'Unverified lead'}
                            </Badge>
                          </div>
                        </div>
                        <p className={`text-sm leading-relaxed line-clamp-3 ${
                          isSelected ? colors.text : 'text-muted-foreground'
                        }`}>
                          {cr.text}
                        </p>
                      </div>
                    )
                  })}
                </div>
              </ScrollArea>
            </div>
          </div>
        )}

        {!loading && data.length === 0 && reference && (
          <div className="text-center py-12 space-y-2">
            <Network className="h-12 w-12 mx-auto text-muted-foreground opacity-50" />
            <p className="text-muted-foreground">No cross-references found for {reference}</p>
            <p className="text-sm text-muted-foreground">
              Try another verse or expand the cross-reference database
            </p>
          </div>
        )}

        {!reference && (
          <div className="text-center py-12 space-y-2">
            <Network className="h-12 w-12 mx-auto text-muted-foreground opacity-50" />
            <p className="text-muted-foreground">Enter a verse to see its cross-references</p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
