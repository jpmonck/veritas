# React Component Integration Guide

## Practical Steps to Connect Your Existing UI with Mastra Agents

Your beautiful React components are already built - here's how to make them intelligent with Mastra agents while keeping the UI unchanged.

---

## Step 1: Create Type-Safe Schemas

First, set up your Zod schemas that both React and agents will use:

\`\`\`typescript
// lib/schemas/theological.ts
import { z } from 'zod';

// Minimal schemas to get started
export const VerseSchema = z.object({
  reference: z.string(),
  text: z.string(),
  version: z.string(),
});

export const LexicalWordSchema = z.object({
  word: z.string(),
  originalLanguage: z.enum(['greek', 'hebrew', 'aramaic']),
  transliteration: z.string(),
  definition: z.string(),
  strongsNumber: z.string().optional(),
});

export const CrossReferenceSchema = z.object({
  reference: z.string(),
  text: z.string(),
  connectionType: z.string(),
});

export const CommentarySchema = z.object({
  text: z.string(),
  author: z.string(),
  work: z.string(),
  century: z.number(),
});
\`\`\`

---

## Step 2: Create API Routes

Set up Next.js API routes that your React components can call:

\`\`\`typescript
// app/api/research/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { SearchQuerySchema } from '@/lib/schemas/theological';
import { mastra } from '@/agents';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { query } = SearchQuerySchema.parse(body);
    
    // Call your orchestrator agent
    const result = await mastra.agents.orchestrator.generate({
      messages: [{ role: 'user', content: query }],
    });
    
    return NextResponse.json({ result: result.text });
  } catch (error) {
    return NextResponse.json({ error: 'Failed' }, { status: 500 });
  }
}
\`\`\`

\`\`\`typescript
// app/api/research/lexical/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { LexicalWordSchema } from '@/lib/schemas/theological';
import { mastra } from '@/agents';

export async function POST(req: NextRequest) {
  try {
    const { word, verse } = await req.json();
    
    // Call lexical agent
    const result = await mastra.agents.lexical.generate({
      messages: [{
        role: 'user',
        content: `Analyze the word "${word}" from ${verse}. Provide lexical data.`,
      }],
    });
    
    // Parse and validate response
    const lexicalData = LexicalWordSchema.parse(result.data);
    
    return NextResponse.json({ lexicalData });
  } catch (error) {
    return NextResponse.json({ error: 'Failed' }, { status: 500 });
  }
}
\`\`\`

---

## Step 3: Update Hero Section

Make the search bar functional:

\`\`\`typescript
// components/hero-section.tsx
'use client'

import { useState, FormEvent } from "react"
import { Search } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { useRouter } from 'next/navigation'

export function HeroSection() {
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const handleSearch = async (e: FormEvent) => {
    e.preventDefault()
    if (!query.trim()) return

    setLoading(true)
    try {
      // Navigate to results page with query
      router.push(`/search?q=${encodeURIComponent(query)}`)
    } catch (error) {
      console.error('Search error:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="relative min-h-[85vh] flex items-center justify-center px-4 py-20 texture-paper">
      {/* ... existing styling ... */}
      <form onSubmit={handleSearch} className="pt-8 max-w-3xl mx-auto">
        <div className="relative group">
          <div className="absolute inset-0 bg-accent/20 rounded-lg blur-xl group-hover:bg-accent/30 transition-all duration-300" />
          <div className="relative flex items-center gap-2 bg-card border-2 border-border rounded-lg p-2 shadow-lg glow-gold">
            <Search className="ml-3 h-5 w-5 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Search across Scripture, creeds, commentaries, and history..."
              className="flex-1 border-0 bg-transparent text-base focus-visible:ring-0 focus-visible:ring-offset-0 placeholder:text-muted-foreground/60"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              disabled={loading}
            />
            <Button 
              type="submit"
              size="lg" 
              className="bg-primary hover:bg-primary/90 text-primary-foreground font-medium"
              disabled={loading}
            >
              {loading ? 'Searching...' : 'Search'}
            </Button>
          </div>
        </div>
      </form>
      {/* ... rest of component ... */}
    </section>
  )
}
\`\`\`

---

## Step 4: Create Search Results Page

Create a new page that uses your InteractiveResultsPanel:

\`\`\`typescript
// app/search/page.tsx
'use client'

import { useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { InteractiveResultsPanel } from '@/components/interactive-results-panel'
import type { VerseSchema, LexicalWordSchema } from '@/lib/schemas/theological'

export default function SearchPage() {
  const searchParams = useSearchParams()
  const query = searchParams.get('q') || ''
  const [results, setResults] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!query) return

    const fetchResults = async () => {
      setLoading(true)
      try {
        const response = await fetch('/api/research', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ query }),
        })
        const data = await response.json()
        setResults(data)
      } catch (error) {
        console.error('Failed to fetch results:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchResults()
  }, [query])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Loading research results...</p>
      </div>
    )
  }

  return (
    <main className="min-h-screen">
      <InteractiveResultsPanel initialData={results} />
    </main>
  )
}
\`\`\`

---

## Step 5: Enhance Interactive Results Panel

Make word clicks actually call agents:

\`\`\`typescript
// components/interactive-results-panel.tsx
'use client'

import { useState, useEffect } from "react"
import { Book, History, Library, Languages, ChevronRight } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Badge } from "@/components/ui/badge"
import { LexicalWordSchema, CrossReferenceSchema, CommentarySchema } from '@/lib/schemas/theological'

interface PanelProps {
  initialData?: any
}

export function InteractiveResultsPanel({ initialData }: PanelProps) {
  const [selectedWord, setSelectedWord] = useState<string | null>(null)
  const [lexicalData, setLexicalData] = useState<any>(null)
  const [crossReferences, setCrossReferences] = useState<any[]>([])
  const [commentary, setCommentary] = useState<any>(null)
  const [loading, setLoading] = useState(false)

  // Fetch lexical data when word is clicked
  useEffect(() => {
    if (!selectedWord) return

    const fetchLexicalData = async () => {
      setLoading(true)
      try {
        const response = await fetch('/api/research/lexical', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ 
            word: selectedWord,
            verse: 'John 1:14' // Get from context
          }),
        })
        
        const data = await response.json()
        
        // Validate with Zod
        const validated = LexicalWordSchema.parse(data.lexicalData)
        setLexicalData(validated)
        
        // Also fetch cross-references and commentary
        // ... similar fetch calls
      } catch (error) {
        console.error('Failed to fetch lexical data:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchLexicalData()
  }, [selectedWord])

  const handleWordClick = (word: string) => {
    setSelectedWord(word)
  }

  return (
    <section className="py-24 px-4 bg-muted/30">
      {/* ... existing UI code ... */}
      
      {/* Center Panel - Update word clicks */}
      <Card className="lg:col-span-5 bg-card">
        <CardContent>
          <div className="space-y-4 font-serif text-base leading-relaxed">
            <p>
              <sup className="text-xs text-muted-foreground mr-1">14</sup>
              And the{" "}
              <span
                className="underline decoration-accent/50 decoration-2 underline-offset-4 cursor-pointer hover:decoration-accent transition-colors"
                onClick={() => handleWordClick("Word")}
              >
                Word
              </span>
              {" "}became{" "}
              <span
                className="underline decoration-accent/50 decoration-2 underline-offset-4 cursor-pointer hover:decoration-accent transition-colors"
                onClick={() => handleWordClick("flesh")}
              >
                flesh
              </span>{" "}
              and dwelt among us...
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Right Panel - Show loaded data */}
      <Card className="lg:col-span-4 bg-card">
        <CardContent>
          {loading && <p>Loading...</p>}
          {selectedWord && lexicalData && (
            <div className="space-y-6">
              <div className="space-y-3">
                <h4 className="text-sm font-semibold flex items-center gap-2">
                  <Languages className="h-4 w-4 text-accent" />
                  Lexical Data
                </h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Greek:</span>
                    <span className="font-medium">{lexicalData.word}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Transliteration:</span>
                    <span className="font-medium">{lexicalData.transliteration}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Strong's:</span>
                    <span className="font-medium">{lexicalData.strongsNumber}</span>
                  </div>
                  <p className="text-muted-foreground leading-relaxed pt-2">
                    <span className="font-medium text-foreground">Definition:</span> {lexicalData.definition}
                  </p>
                </div>
              </div>
              {/* Cross-references and commentary sections */}
            </div>
          )}
          {!selectedWord && (
            <div className="flex items-center justify-center h-full text-center text-muted-foreground">
              <p className="text-sm">Click on a highlighted word in the text to explore its connections</p>
            </div>
          )}
        </CardContent>
      </Card>
      {/* ... */}
    </section>
  )
}
\`\`\`

---

## Step 6: Add Loading States & Error Handling

\`\`\`typescript
// components/ui/loading-spinner.tsx
export function LoadingSpinner() {
  return (
    <div className="flex items-center justify-center">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-accent"></div>
    </div>
  )
}

// Add to your components:
{loading && <LoadingSpinner />}
\`\`\`

\`\`\`typescript
// lib/utils/error-handler.ts
export function handleApiError(error: unknown): string {
  if (error instanceof Error) {
    return error.message
  }
  return 'An unexpected error occurred'
}

// Use in components:
try {
  // API call
} catch (error) {
  const message = handleApiError(error)
  // Show error to user
}
\`\`\`

---

## Step 7: Add React Query for Better Data Management

\`\`\`typescript
// Install: npm install @tanstack/react-query

// lib/hooks/use-research.ts
import { useQuery, useMutation } from '@tanstack/react-query'

export function useResearchQuery(query: string) {
  return useQuery({
    queryKey: ['research', query],
    queryFn: async () => {
      const response = await fetch('/api/research', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query }),
      })
      return response.json()
    },
    enabled: !!query,
  })
}

export function useLexicalAnalysis(word: string, verse: string) {
  return useQuery({
    queryKey: ['lexical', word, verse],
    queryFn: async () => {
      const response = await fetch('/api/research/lexical', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ word, verse }),
      })
      return response.json()
    },
    enabled: !!word && !!verse,
  })
}
\`\`\`

Use in components:

\`\`\`typescript
const { data, isLoading, error } = useLexicalAnalysis(selectedWord, 'John 1:14')
\`\`\`

---

## Step 8: Add Optimistic Updates

For better UX, update UI immediately:

\`\`\`typescript
const handleWordClick = async (word: string) => {
  // Optimistically update UI
  setSelectedWord(word)
  setLexicalData({ word, loading: true }) // Show skeleton
  
  // Then fetch real data
  const data = await fetchLexicalData(word)
  setLexicalData(data)
}
\`\`\`

---

## Step 9: Add Toast Notifications

\`\`\`typescript
// Install: npm install sonner (already installed!)

import { toast } from 'sonner'

const handleWordClick = async (word: string) => {
  toast.loading('Analyzing word...', { id: 'lexical-analysis' })
  
  try {
    const data = await fetchLexicalData(word)
    toast.success('Analysis complete!', { id: 'lexical-analysis' })
    setLexicalData(data)
  } catch (error) {
    toast.error('Failed to analyze word', { id: 'lexical-analysis' })
  }
}
\`\`\`

---

## Step 10: Add Debouncing for Search

Prevent too many API calls:

\`\`\`typescript
// lib/hooks/use-debounce.ts
import { useEffect, useState } from 'react'

export function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value)

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value)
    }, delay)

    return () => {
      clearTimeout(handler)
    }
  }, [value, delay])

  return debouncedValue
}

// Use in search:
const [query, setQuery] = useState('')
const debouncedQuery = useDebounce(query, 500)

useEffect(() => {
  if (debouncedQuery) {
    // Perform search
  }
}, [debouncedQuery])
\`\`\`

---

## Quick Wins Summary

1. ✅ **Make search bar functional** → Navigate to results page
2. ✅ **Create API routes** → `/api/research` and `/api/research/lexical`
3. ✅ **Connect word clicks** → Call lexical API on click
4. ✅ **Add loading states** → Show spinners while fetching
5. ✅ **Add error handling** → Graceful error messages
6. ✅ **Use React Query** → Better data caching and management
7. ✅ **Add toast notifications** → User feedback
8. ✅ **Debounce search** → Better performance

---

## Testing Your Integration

\`\`\`typescript
// __tests__/components/hero-section.test.tsx
import { render, screen, fireEvent } from '@testing-library/react'
import { HeroSection } from '@/components/hero-section'

test('search bar submits query', () => {
  render(<HeroSection />)
  const input = screen.getByPlaceholderText(/search across scripture/i)
  fireEvent.change(input, { target: { value: 'John 1:14' } })
  fireEvent.submit(input.closest('form')!)
  
  // Assert navigation or API call
})
\`\`\`

---

## Next Steps

1. Set up your first agent (orchestrator)
2. Create API routes
3. Wire up React components
4. Test with real queries
5. Iterate based on UX

Your UI is beautiful - now make it intelligent! 🎉
