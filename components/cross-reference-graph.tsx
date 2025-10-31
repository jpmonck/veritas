'use client'

import { useEffect, useMemo, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'

interface CrossRef {
  reference: string
  text: string
  connectionType: string
}

interface Props {
  seedReference?: string
}

export default function CrossReferenceGraph({ seedReference = '' }: Props) {
  const [reference, setReference] = useState(seedReference)
  const [data, setData] = useState<CrossRef[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (seedReference) {
      setReference(seedReference)
      fetchRefs(seedReference)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seedReference])

  const fetchRefs = async (ref: string) => {
    setLoading(true)
    setError(null)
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

  const graph = useMemo(() => {
    // Build a simple node/edge list for visualization
    const nodes = [{ id: reference, label: reference, seed: true }]
    const edges: Array<{ from: string; to: string; type: string }> = []

    data.forEach((cr) => {
      nodes.push({ id: cr.reference, label: cr.reference, seed: false })
      edges.push({ from: reference, to: cr.reference, type: cr.connectionType })
    })

    return { nodes, edges }
  }, [reference, data])

  return (
    <Card>
      <CardHeader>
        <CardTitle>Cross-Reference Graph</CardTitle>
      </CardHeader>
      <CardContent>
        <form
          onSubmit={(e) => {
            e.preventDefault()
            if (reference.trim()) fetchRefs(reference)
          }}
          className="flex gap-2 mb-4"
        >
          <Input
            value={reference}
            onChange={(e) => setReference(e.target.value)}
            placeholder="Enter a verse (e.g., John 1:14)"
            disabled={loading}
          />
          <Button type="submit" disabled={loading || !reference.trim()}>
            {loading ? 'Loading…' : 'Build'}
          </Button>
        </form>

        {error && <p className="text-sm text-destructive mb-4">{error}</p>}

        {/* Simple graph: list + basic SVG spokes diagram */}
        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <h4 className="text-sm font-semibold mb-2">Connections</h4>
            <ul className="space-y-2 text-sm">
              {data.map((cr, idx) => (
                <li key={idx} className="p-3 rounded-md border">
                  <div className="font-medium">{cr.reference}</div>
                  <div className="text-muted-foreground mt-1">{cr.text}</div>
                  <div className="text-xs text-muted-foreground mt-1">{cr.connectionType}</div>
                </li>
              ))}
              {data.length === 0 && (
                <li className="text-muted-foreground">No cross references yet.</li>
              )}
            </ul>
          </div>

          <div className="overflow-hidden">
            <h4 className="text-sm font-semibold mb-2">Graph</h4>
            <svg viewBox="0 0 400 400" className="w-full h-[300px] border rounded-md bg-card">
              {/* center node */}
              <circle cx="200" cy="200" r="18" fill="currentColor" className="text-accent" />
              <text x="200" y="200" textAnchor="middle" dominantBaseline="middle" fontSize="10" className="fill-background">
                {reference || 'Seed'}
              </text>
              {graph.edges.map((edge, idx) => {
                const angle = (idx / Math.max(1, graph.edges.length)) * Math.PI * 2
                const x = 200 + Math.cos(angle) * 120
                const y = 200 + Math.sin(angle) * 120
                return (
                  <g key={idx}>
                    <line x1="200" y1="200" x2={x} y2={y} stroke="currentColor" strokeOpacity="0.3" />
                    <circle cx={x} cy={y} r="14" fill="currentColor" className="text-muted-foreground" />
                    <text x={x} y={y} textAnchor="middle" dominantBaseline="middle" fontSize="9" className="fill-background">
                      {graph.nodes[idx + 1]?.label?.replace(/\s+/g, '\n')}
                    </text>
                  </g>
                )
              })}
            </svg>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}


