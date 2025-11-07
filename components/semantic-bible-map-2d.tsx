'use client'

import { useEffect, useRef, useState } from 'react'

interface VerseNode {
  reference: string
  text: string
  position: [number, number]
  cluster: string
  color: string
}

interface Props {
  verses: VerseNode[]
  clusters: any[]
  onVerseClick: (reference: string) => void
  onNavigateTo: (reference: string) => void
}

export function SemanticBibleMap2D({ verses, clusters, onVerseClick, onNavigateTo }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [selectedVerse, setSelectedVerse] = useState<string | null>(null)
  const [hoveredVerse, setHoveredVerse] = useState<string | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    // Set canvas size
    const rect = canvas.getBoundingClientRect()
    canvas.width = rect.width
    canvas.height = rect.height

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height)

    // Calculate scale to fit all verses
    const padding = 80
    const minX = Math.min(...verses.map(v => v.position[0]))
    const maxX = Math.max(...verses.map(v => v.position[0]))
    const minY = Math.min(...verses.map(v => v.position[1]))
    const maxY = Math.max(...verses.map(v => v.position[1]))

    const rangeX = maxX - minX || 1
    const rangeY = maxY - minY || 1

    const scaleX = (canvas.width - padding * 2) / rangeX
    const scaleY = (canvas.height - padding * 2) / rangeY
    const scale = Math.min(scaleX, scaleY)

    const offsetX = (canvas.width - rangeX * scale) / 2
    const offsetY = (canvas.height - rangeY * scale) / 2

    const toCanvasPos = (pos: [number, number]): [number, number] => {
      return [
        (pos[0] - minX) * scale + offsetX,
        (pos[1] - minY) * scale + offsetY,
      ]
    }

    // Draw connections between verses in same cluster
    verses.forEach((verse, i) => {
      verses.slice(i + 1).forEach(otherVerse => {
        if (verse.cluster === otherVerse.cluster) {
          const [x1, y1] = toCanvasPos(verse.position)
          const [x2, y2] = toCanvasPos(otherVerse.position)

          ctx.strokeStyle = verse.color + '40'
          ctx.lineWidth = 1
          ctx.beginPath()
          ctx.moveTo(x1, y1)
          ctx.lineTo(x2, y2)
          ctx.stroke()
        }
      })
    })

    // Draw verse nodes
    verses.forEach(verse => {
      const [x, y] = toCanvasPos(verse.position)
      const isSelected = selectedVerse === verse.reference
      const isHovered = hoveredVerse === verse.reference

      // Draw circle
      ctx.beginPath()
      ctx.arc(x, y, isSelected ? 8 : isHovered ? 6 : 5, 0, Math.PI * 2)
      
      // Fill
      ctx.fillStyle = isSelected ? '#ffffff' : verse.color
      ctx.fill()
      
      // Stroke
      ctx.strokeStyle = isSelected ? verse.color : '#ffffff'
      ctx.lineWidth = isSelected ? 3 : isHovered ? 2 : 1.5
      ctx.stroke()

      // Draw label
      if (isSelected || isHovered) {
        ctx.fillStyle = '#ffffff'
        ctx.font = 'bold 10px sans-serif'
        ctx.textAlign = 'center'
        ctx.fillText(verse.reference, x, y - 12)
      }
    })

    // Draw cluster centers
    clusters.forEach(cluster => {
      const [cx, cy] = toCanvasPos([cluster.center[0], cluster.center[1]])
      
      ctx.beginPath()
      ctx.arc(cx, cy, 15, 0, Math.PI * 2)
      ctx.strokeStyle = cluster.color
      ctx.lineWidth = 2
      ctx.setLineDash([5, 5])
      ctx.stroke()
      ctx.setLineDash([])
    })

    // Handle mouse events
    const handleMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect()
      const mouseX = e.clientX - rect.left
      const mouseY = e.clientY - rect.top

      let found = false
      verses.forEach(verse => {
        const [x, y] = toCanvasPos(verse.position)
        const distance = Math.sqrt((mouseX - x) ** 2 + (mouseY - y) ** 2)
        
        if (distance < 10) {
          setHoveredVerse(verse.reference)
          canvas.style.cursor = 'pointer'
          found = true
        }
      })

      if (!found) {
        setHoveredVerse(null)
        canvas.style.cursor = 'default'
      }
    }

    const handleClick = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect()
      const mouseX = e.clientX - rect.left
      const mouseY = e.clientY - rect.top

      verses.forEach(verse => {
        const [x, y] = toCanvasPos(verse.position)
        const distance = Math.sqrt((mouseX - x) ** 2 + (mouseY - y) ** 2)
        
        if (distance < 10) {
          setSelectedVerse(verse.reference)
          onVerseClick(verse.reference)
        }
      })
    }

    canvas.addEventListener('mousemove', handleMouseMove)
    canvas.addEventListener('click', handleClick)

    return () => {
      canvas.removeEventListener('mousemove', handleMouseMove)
      canvas.removeEventListener('click', handleClick)
    }
  }, [verses, clusters, selectedVerse, hoveredVerse, onVerseClick])

  return (
    <div className="w-full h-[600px] relative bg-gradient-to-br from-muted/30 to-muted/10 rounded-lg border border-border overflow-hidden">
      <canvas
        ref={canvasRef}
        className="w-full h-full"
      />
      
      {/* Controls */}
      <div className="absolute top-4 left-4 bg-card/90 backdrop-blur p-4 rounded-lg border shadow-lg">
        <h3 className="font-serif text-lg mb-2">Semantic Bible Map (2D)</h3>
        <p className="text-sm text-muted-foreground mb-2">
          Navigate through the Bible in semantic space
        </p>
        <div className="space-y-1 text-xs">
          <p>• Hover to see verse references</p>
          <p>• Click verse to explore</p>
          <p>• Colors indicate thematic clusters</p>
        </div>
      </div>

      {/* Selected verse info */}
      {selectedVerse && (
        <div className="absolute bottom-4 left-4 bg-card/90 backdrop-blur p-4 rounded-lg border shadow-lg max-w-md">
          <h4 className="font-serif font-semibold mb-2">{selectedVerse}</h4>
          <p className="text-sm text-muted-foreground mb-3">
            {verses.find(v => v.reference === selectedVerse)?.text}
          </p>
          <button
            onClick={() => onNavigateTo(selectedVerse)}
            className="text-sm text-accent hover:underline font-medium"
          >
            Navigate to this passage →
          </button>
        </div>
      )}
    </div>
  )
}

