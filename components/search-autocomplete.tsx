"use client"

import { useState, useEffect, useRef } from "react"
import { useRouter } from "next/navigation"
import { Clock, Book, Lightbulb, Users } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { getSearchSuggestions, type SearchSuggestion } from "@/lib/utils/search-suggestions"
import { searchHistory, type SearchHistoryItem } from "@/lib/utils/search-history"

interface Props {
  query: string
  onSelect: (query: string) => void
  show: boolean
  onClose: () => void
}

export function SearchAutocomplete({ query, onSelect, show, onClose }: Props) {
  const [suggestions, setSuggestions] = useState<SearchSuggestion[]>([])
  const [history, setHistory] = useState<SearchHistoryItem[]>([])
  const router = useRouter()
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!show) return

    // Get suggestions based on current input
    const newSuggestions = getSearchSuggestions(query)
    setSuggestions(newSuggestions)

    // Get search history
    const recentHistory = searchHistory.get().slice(0, 5)
    setHistory(recentHistory)
  }, [query, show])

  // Close on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        onClose()
      }
    }

    if (show) {
      document.addEventListener('mousedown', handleClickOutside)
      return () => document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [show, onClose])

  const handleSelect = (selectedQuery: string) => {
    onSelect(selectedQuery)
    searchHistory.add(selectedQuery)
    router.push(`/search?q=${encodeURIComponent(selectedQuery)}`)
    onClose()
  }

  if (!show) return null

  const hasContent = suggestions.length > 0 || history.length > 0

  return (
    <div ref={containerRef} className="absolute top-full left-0 right-0 mt-2 z-50">
      <Card className="shadow-xl border-2">
        <CardContent className="p-0">
          {hasContent ? (
            <div className="max-h-[400px] overflow-y-auto">
              {/* Search History */}
              {history.length > 0 && (
                <div className="border-b">
                  <div className="px-4 py-2 bg-muted/30 text-xs font-medium text-muted-foreground flex items-center gap-2">
                    <Clock className="h-3 w-3" />
                    Recent Searches
                  </div>
                  {history.map((item, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleSelect(item.query)}
                      className="w-full text-left px-4 py-2 hover:bg-accent/10 transition-colors flex items-center gap-2"
                    >
                      <Clock className="h-4 w-4 text-muted-foreground" />
                      <span className="flex-1">{item.query}</span>
                    </button>
                  ))}
                </div>
              )}

              {/* Suggestions */}
              {suggestions.length > 0 && (
                <div>
                  <div className="px-4 py-2 bg-muted/30 text-xs font-medium text-muted-foreground flex items-center gap-2">
                    <Lightbulb className="h-3 w-3" />
                    Suggestions
                  </div>
                  {suggestions.map((suggestion, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleSelect(suggestion.query)}
                      className="w-full text-left px-4 py-2 hover:bg-accent/10 transition-colors flex items-start gap-3"
                    >
                      {suggestion.type === 'verse' ? (
                        <Book className="h-4 w-4 text-accent mt-0.5" />
                      ) : suggestion.type === 'doctrine' ? (
                        <Users className="h-4 w-4 text-blue-500 mt-0.5" />
                      ) : (
                        <Lightbulb className="h-4 w-4 text-yellow-500 mt-0.5" />
                      )}
                      <div className="flex-1">
                        <div className="font-medium">{suggestion.query}</div>
                        {suggestion.description && (
                          <div className="text-xs text-muted-foreground">{suggestion.description}</div>
                        )}
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="px-4 py-8 text-center text-muted-foreground text-sm">
              No suggestions available
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

