'use client'

import { useState, useEffect, useId, useRef } from 'react'
import { enhancedBibleService } from '@/lib/services/enhanced-bible-service'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ScrollArea } from '@/components/ui/scroll-area'
import { X, ChevronDown, ChevronUp, BookOpen } from 'lucide-react'
import { BHSADiscourseExplorer } from '@/components/bhsa-discourse-explorer'

interface WordStudy {
  word: string
  strongsNumber: string
  definition: string
  references: Array<{
    passage: string
    translation: string
    context: string
    semanticSimilarity: number
  }>
  relatedWords: string[]
}

interface WordStudyPanelProps {
  passage: string
  isOpen: boolean
  onClose: () => void
}

export function WordStudyPanel({ passage, isOpen, onClose }: WordStudyPanelProps) {
  const [wordStudies, setWordStudies] = useState<WordStudy[]>([])
  const [loading, setLoading] = useState(false)
  const [selectedWord, setSelectedWord] = useState<string | null>(null)
  const dialogRef = useRef<HTMLDivElement | null>(null)
  const restoreFocusRef = useRef<HTMLElement | null>(null)
  const titleId = useId()

  useEffect(() => {
    if (isOpen && passage) {
      loadWordStudies()
    }
  }, [isOpen, passage])

  /*
   * The overlay is visually modal, so it also has to be modal to the keyboard:
   * dialog semantics, focus moved inside, Tab held inside, Escape to close,
   * and focus returned to whatever opened it.
   */
  useEffect(() => {
    if (!isOpen) return
    restoreFocusRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null

    const focusables = () => {
      const dialog = dialogRef.current
      if (!dialog) return []
      return Array.from(
        dialog.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      )
    }

    const timer = window.setTimeout(() => focusables()[0]?.focus(), 0)

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
        return
      }
      if (event.key !== 'Tab') return
      const nodes = focusables()
      if (nodes.length === 0) return
      const first = nodes[0]
      const last = nodes[nodes.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', onKeyDown)
    return () => {
      window.clearTimeout(timer)
      document.removeEventListener('keydown', onKeyDown)
      restoreFocusRef.current?.focus()
    }
  }, [isOpen, onClose])

  async function loadWordStudies() {
    setLoading(true)
    try {
      const data = await enhancedBibleService.getPassageWithWordStudies(passage)
      setWordStudies(data.wordStudies.slice(0, 5)) // Show top 5 words
    } catch (error) {
      console.error('Failed to load word studies:', error)
    } finally {
      setLoading(false)
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="bg-card rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col border border-border"
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-accent/20 to-accent/10 p-6 border-b border-border">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle id={titleId} className="text-2xl font-serif text-foreground mb-1">
                Word Studies: {passage}
              </CardTitle>
              <p className="text-muted-foreground text-sm">
                Deep dive into original language and semantic connections
              </p>
            </div>
            <Button variant="ghost" size="icon" onClick={onClose} aria-label="Close word studies">
              <X className="h-5 w-5" aria-hidden="true" />
            </Button>
          </div>
        </div>

        {/* Content */}
        <ScrollArea className="flex-1 p-6">
          {loading ? (
            <div className="flex items-center justify-center py-12" role="status">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-accent" aria-hidden="true"></div>
              <span className="sr-only">Loading word studies…</span>
            </div>
          ) : (
            <div className="space-y-4">
              {wordStudies.map((study, index) => (
                <WordStudyCard
                  key={study.strongsNumber + index}
                  study={study}
                  isExpanded={selectedWord === study.strongsNumber}
                  onToggle={() =>
                    setSelectedWord(selectedWord === study.strongsNumber ? null : study.strongsNumber)
                  }
                />
              ))}

              {wordStudies.length === 0 && (
                <Card>
                  <CardContent className="text-center py-12">
                    <BookOpen className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                    <p className="text-muted-foreground">
                      No significant word studies found for this passage.
                    </p>
                  </CardContent>
                </Card>
              )}
            </div>
          )}
        </ScrollArea>
      </div>
    </div>
  )
}

function WordStudyCard({
  study,
  isExpanded,
  onToggle,
}: {
  study: WordStudy
  isExpanded: boolean
  onToggle: () => void
}) {
  return (
    <Card className="overflow-hidden">
      {/* Header */}
      <button
        onClick={onToggle}
        className="w-full p-4 text-left hover:bg-muted/50 transition-colors"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="bg-accent text-accent-foreground p-2 rounded-lg">
              <BookOpen className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-semibold text-foreground text-lg">
                {study.word} <span className="text-sm text-muted-foreground">({study.strongsNumber})</span>
              </h3>
              <p className="text-sm text-muted-foreground">{study.definition}</p>
            </div>
          </div>
          {isExpanded ? (
            <ChevronUp className="w-5 h-5 text-muted-foreground" />
          ) : (
            <ChevronDown className="w-5 h-5 text-muted-foreground" />
          )}
        </div>
      </button>

      {/* Expanded Content */}
      {isExpanded && (
        <CardContent className="p-4 pt-0 border-t border-border bg-muted/30">
          {/* References */}
          <div className="mb-4">
            <h4 className="font-semibold text-foreground mb-3">Biblical References</h4>
            <div className="space-y-2">
              {study.references.slice(0, 5).map((ref, index) => (
                <div key={index} className="flex items-start space-x-3 p-3 bg-card rounded-lg border border-border">
                  <div className="flex-shrink-0 w-2 h-2 bg-accent rounded-full mt-2"></div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-semibold text-foreground">{ref.passage}</span>
                      <span className="text-xs text-muted-foreground">
                        {Math.round(ref.semanticSimilarity * 100)}% match
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground">{ref.context}</p>
                    <p className="text-xs text-muted-foreground mt-1">Translation: "{ref.translation}"</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* BHSA discourse */}
          {study.strongsNumber?.startsWith('H') && (
            <BHSADiscourseExplorer strongsNumber={study.strongsNumber} />
          )}

          {/* Related Words */}
          {study.relatedWords.length > 0 && (
            <div>
              <h4 className="font-semibold text-foreground mb-3">Semantically Related Words</h4>
              <div className="flex flex-wrap gap-2">
                {study.relatedWords.map((word, index) => (
                  <span
                    key={index}
                    className="px-3 py-1 bg-accent/20 text-accent rounded-full text-sm font-medium border border-accent/30"
                  >
                    {word}
                  </span>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      )}
    </Card>
  )
}

