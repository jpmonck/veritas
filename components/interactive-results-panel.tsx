"use client"

import { useState, useEffect, useRef } from "react"
import { useRouter } from "next/navigation"
import { Book, History, Library, Languages, ChevronRight, BookOpen } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { LexicalWordSchema } from '@/lib/schemas/theological'
import type { LexicalWord } from '@/lib/schemas/theological'
import { DynamicVerseViewer } from './dynamic-verse-viewer'
import { getLanguageStyles, getLanguageName } from '@/lib/utils/language-styles'
import { requestDeduplicator } from '@/lib/utils/request-deduplication'
import { renderMarkdown } from '@/lib/utils/markdown'
import { ExportResearch } from '@/components/export-research'
import { ExportErrorBoundary } from '@/components/error-boundary-wrapper'
import { WordStudyPanel } from '@/components/word-study-panel'
import { TextBaseProvenance, type ProvenanceLanguage } from '@/components/text-base-provenance'
import type { TextBase } from '@/lib/bible/text-base'

interface Props {
  initialQuery?: string
  verseReference?: string
}

export function InteractiveResultsPanel({ initialQuery, verseReference }: Props) {
  const router = useRouter()
  const [selectedWord, setSelectedWord] = useState<string | null>(null)
  const [wordPosition, setWordPosition] = useState<number | undefined>(undefined)
  const [lexicalData, setLexicalData] = useState<LexicalWord | null>(null)
  const [loading, setLoading] = useState(false)
  const [verseText, setVerseText] = useState<string | null>(null)
  const [loadingVerse, setLoadingVerse] = useState(false)
  const [wordStudyOpen, setWordStudyOpen] = useState(false)
  const [historicalText, setHistoricalText] = useState<string | null>(null)
  const [systematicText, setSystematicText] = useState<string | null>(null)
  const [originalWords, setOriginalWords] = useState<any[] | null>(null)
  // Empty words can be a refusal, not an absence: a verse the critical text
  // omits has Greek, but only of another tradition. The API sends the reason;
  // without it the panel would show nothing and say nothing.
  const [originalNotice, setOriginalNotice] = useState<string | null>(null)
  // The served base text is provenance, not a warning, so it is rendered for
  // the ordinary NA/Hebrew/Aramaic case as well as the TR one.
  const [originalProvenance, setOriginalProvenance] = useState<{
    language: ProvenanceLanguage
    textBase: TextBase | null
  } | null>(null)
  const [scriptureText, setScriptureText] = useState<string | null>(null)
  const [sectionLoading, setSectionLoading] = useState<{ historical?: boolean; systematic?: boolean; original?: boolean; scripture?: boolean }>({})
  
  // Check if we're on landing page (no query/verse)
  const isLandingPage = !initialQuery && !verseReference

  // Fetch lexical data when word is clicked
  useEffect(() => {
    if (!selectedWord) {
      setLexicalData(null)
      return
    }

    const fetchLexicalData = async () => {
      setLoading(true)
      try {
        // Only fetch if we have a verse reference; on landing page use a sensible default
        const verseRef = (verseReference || initialQuery || (isLandingPage ? 'John 1:14' : '')).toString();
        if (!verseRef || verseRef.trim().length === 0) {
          setLexicalData(null);
          setLoading(false);
          return;
        }

        // Deduplicate requests - if same word/verse is requested quickly, reuse pending request
        const requestKey = `lexical-${selectedWord}-${verseRef}-${wordPosition ?? ''}`;
        const response = await requestDeduplicator.dedupe(requestKey, () =>
          fetch('/api/research/lexical', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
              word: selectedWord,
              verse: verseRef,
              position: wordPosition ?? undefined
            }),
          })
        )
        
        if (!response.ok) {
          // Handle 404 gracefully - word not found, not an error
          if (response.status === 404) {
            setLexicalData(null)
            return
          }
          throw new Error('Failed to fetch lexical data')
        }
        
        const data = await response.json()
        if (data.success && data.lexicalData) {
          const validated = LexicalWordSchema.parse(data.lexicalData)
          setLexicalData(validated)
        } else {
          // No data found - set to null
          setLexicalData(null)
        }
      } catch (error) {
        console.error('Failed to fetch lexical data:', error)
        setLexicalData(null)
      } finally {
        setLoading(false)
      }
    }

    fetchLexicalData()
  }, [selectedWord, verseReference, initialQuery, wordPosition])

  // Load verse if reference is provided
  useEffect(() => {
    if (verseReference) {
      const loadVerse = async () => {
        setLoadingVerse(true)
        try {
          // Fetch the text from the verse route, not `/api/research`. The
          // research route runs the agent (~34.7s measured 2026-11-14) and does
          // not return a `verse` field at all, so every search-page load paid
          // for a second agent run and then discarded the response.
          const response = await fetch(
            `/api/bible/verse?reference=${encodeURIComponent(verseReference)}&version=ESV`,
          )
          const data = await response.json()
          if (data.verse?.text) {
            setVerseText(data.verse.text)
          }
        } catch (error) {
          console.error('Failed to load verse:', error)
        } finally {
          setLoadingVerse(false)
        }
      }
      loadVerse()
    }
  }, [verseReference])

  const handleWordClick = (word: string, verse?: string, position?: number) => {
    setSelectedWord(word)
    setWordPosition(position)
  }

  return (
    <section className="py-24 px-4 bg-muted/30">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16 space-y-4">
          <h2 className="font-serif text-4xl md:text-5xl font-medium text-balance">The Research Experience</h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            A multi-dimensional view connecting text, context, and tradition
          </p>
        </div>

        <div className="grid lg:grid-cols-12 gap-6">
          {/* Left Panel - Source Explorer */}
          <Card className="lg:col-span-3 bg-card">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg font-serif text-accent">Source Explorer</CardTitle>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setWordStudyOpen(true)}
                  className="text-xs"
                >
                  <BookOpen className="h-3 w-3 mr-1" />
                  Word Studies
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[500px] pr-4">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm font-medium">
                      <Book className="h-4 w-4 text-accent" />
                      <span>Scripture</span>
                    </div>
                    <div className="ml-6 space-y-1 text-sm text-muted-foreground">
                      <div
                        className="hover:text-foreground cursor-pointer"
                        onClick={async () => {
                          if (isLandingPage) {
                            router.push('/search?q=Genesis+1:1')
                            return
                          }
                          setSectionLoading(s => ({ ...s, scripture: true }) as any)
                          setScriptureText(null)
                          try {
                            const response = await fetch('/api/research', {
                              method: 'POST',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify({
                                query: `Focus on Old Testament connections for: ${verseReference || initialQuery || ''}`,
                              }),
                            })
                            const data = await response.json()
                            if (response.ok && data.success) setScriptureText(data.response)
                          } finally {
                            setSectionLoading(s => ({ ...s, scripture: false }) as any)
                          }
                        }}
                      >
                        Old Testament
                      </div>
                      <div
                        className="hover:text-foreground cursor-pointer"
                        onClick={async () => {
                          if (isLandingPage) {
                            router.push('/search?q=John+3:16')
                            return
                          }
                          setSectionLoading(s => ({ ...s, scripture: true }) as any)
                          setScriptureText(null)
                          try {
                            const response = await fetch('/api/research', {
                              method: 'POST',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify({
                                query: `Focus on New Testament connections for: ${verseReference || initialQuery || ''}`,
                              }),
                            })
                            const data = await response.json()
                            if (response.ok && data.success) setScriptureText(data.response)
                          } finally {
                            setSectionLoading(s => ({ ...s, scripture: false }) as any)
                          }
                        }}
                      >
                        New Testament
                      </div>
                      <div 
                        className="hover:text-foreground cursor-pointer"
                        onClick={() => {
                          if (isLandingPage) {
                            router.push('/search?q=apocrypha')
                          }
                        }}
                      >
                        Apocrypha
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm font-medium">
                      <History className="h-4 w-4 text-accent" />
                      <span>Historical Theology</span>
                    </div>
                    <div className="ml-6 space-y-1 text-sm text-muted-foreground">
                      <div
                        className="hover:text-foreground cursor-pointer"
                        onClick={async () => {
                          if (isLandingPage) {
                            router.push('/search?q=John+1:14&tab=historical')
                            return
                          }
                          setSectionLoading(s => ({ ...s, historical: true }))
                          setHistoricalText(null)
                          try {
                            const response = await fetch('/api/research/historical', {
                              method: 'POST',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify({ passage: verseReference || initialQuery || '' }),
                            })
                            const data = await response.json()
                            if (response.ok && data.success) setHistoricalText(data.analysis)
                          } finally {
                            setSectionLoading(s => ({ ...s, historical: false }))
                          }
                        }}
                      >
                        Church Fathers
                      </div>
                      <div
                        className="hover:text-foreground cursor-pointer"
                        onClick={async () => {
                          if (isLandingPage) {
                            router.push('/search?q=Romans+8:28&tab=historical')
                            return
                          }
                          setSectionLoading(s => ({ ...s, historical: true }))
                          setHistoricalText(null)
                          try {
                            const response = await fetch('/api/research/historical', {
                              method: 'POST',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify({ passage: verseReference || initialQuery || '', era: 'medieval' }),
                            })
                            const data = await response.json()
                            if (response.ok && data.success) setHistoricalText(data.analysis)
                          } finally {
                            setSectionLoading(s => ({ ...s, historical: false }))
                          }
                        }}
                      >
                        Medieval Period
                      </div>
                      <div
                        className="hover:text-foreground cursor-pointer"
                        onClick={async () => {
                          if (isLandingPage) {
                            router.push('/search?q=Romans+8:28&tab=historical')
                            return
                          }
                          setSectionLoading(s => ({ ...s, historical: true }))
                          setHistoricalText(null)
                          try {
                            const response = await fetch('/api/research/historical', {
                              method: 'POST',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify({ passage: verseReference || initialQuery || '', era: 'reformation' }),
                            })
                            const data = await response.json()
                            if (response.ok && data.success) setHistoricalText(data.analysis)
                          } finally {
                            setSectionLoading(s => ({ ...s, historical: false }))
                          }
                        }}
                      >
                        Reformation
                      </div>
                      <div
                        className="hover:text-foreground cursor-pointer"
                        onClick={async () => {
                          if (isLandingPage) {
                            router.push('/search?q=Romans+8:28&tab=historical')
                            return
                          }
                          setSectionLoading(s => ({ ...s, historical: true }))
                          setHistoricalText(null)
                          try {
                            const response = await fetch('/api/research/historical', {
                              method: 'POST',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify({ passage: verseReference || initialQuery || '', era: 'modern' }),
                            })
                            const data = await response.json()
                            if (response.ok && data.success) setHistoricalText(data.analysis)
                          } finally {
                            setSectionLoading(s => ({ ...s, historical: false }))
                          }
                        }}
                      >
                        Modern Era
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm font-medium">
                      <Library className="h-4 w-4 text-accent" />
                      <span>Systematic Theology</span>
                    </div>
                    <div className="ml-6 space-y-1 text-sm text-muted-foreground">
                      <div
                        className="hover:text-foreground cursor-pointer"
                        onClick={async () => {
                          if (isLandingPage) {
                            router.push('/search?q=God+Trinity&tab=systematic')
                            return
                          }
                          setSectionLoading(s => ({ ...s, systematic: true }))
                          setSystematicText(null)
                          try {
                            const response = await fetch('/api/research/systematic', {
                              method: 'POST',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify({ passage: verseReference || initialQuery || '', focus: 'categories', category: 'Theology Proper' }),
                            })
                            const data = await response.json()
                            if (response.ok && data.success) setSystematicText(data.analysis)
                          } finally {
                            setSectionLoading(s => ({ ...s, systematic: false }))
                          }
                        }}
                      >
                        Theology Proper
                      </div>
                      <div
                        className="hover:text-foreground cursor-pointer"
                        onClick={async () => {
                          if (isLandingPage) {
                            router.push('/search?q=John+1:14&tab=systematic')
                            return
                          }
                          setSectionLoading(s => ({ ...s, systematic: true }))
                          setSystematicText(null)
                          try {
                            const response = await fetch('/api/research/systematic', {
                              method: 'POST',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify({ passage: verseReference || initialQuery || '', focus: 'categories', category: 'Christology' }),
                            })
                            const data = await response.json()
                            if (response.ok && data.success) setSystematicText(data.analysis)
                          } finally {
                            setSectionLoading(s => ({ ...s, systematic: false }))
                          }
                        }}
                      >
                        Christology
                      </div>
                      <div
                        className="hover:text-foreground cursor-pointer"
                        onClick={async () => {
                          if (isLandingPage) {
                            router.push('/search?q=salvation+grace&tab=systematic')
                            return
                          }
                          setSectionLoading(s => ({ ...s, systematic: true }))
                          setSystematicText(null)
                          try {
                            const response = await fetch('/api/research/systematic', {
                              method: 'POST',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify({ passage: verseReference || initialQuery || '', focus: 'categories', category: 'Soteriology' }),
                            })
                            const data = await response.json()
                            if (response.ok && data.success) setSystematicText(data.analysis)
                          } finally {
                            setSectionLoading(s => ({ ...s, systematic: false }))
                          }
                        }}
                      >
                        Soteriology
                      </div>
                      <div
                        className="hover:text-foreground cursor-pointer"
                        onClick={async () => {
                          setSectionLoading(s => ({ ...s, systematic: true }))
                          setSystematicText(null)
                          try {
                            const response = await fetch('/api/research/systematic', {
                              method: 'POST',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify({ passage: verseReference || initialQuery || '', focus: 'categories', category: 'Ecclesiology' }),
                            })
                            const data = await response.json()
                            if (response.ok && data.success) setSystematicText(data.analysis)
                          } finally {
                            setSectionLoading(s => ({ ...s, systematic: false }))
                          }
                        }}
                      >
                        Ecclesiology
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm font-medium">
                      <Languages className="h-4 w-4 text-accent" />
                      <span>Original Languages</span>
                    </div>
                    <div className="ml-6 space-y-1 text-sm text-muted-foreground">
                      <div
                        className="hover:text-foreground cursor-pointer"
                        onClick={async () => {
                          setSectionLoading(s => ({ ...s, original: true }))
                          setOriginalWords(null)
                          setOriginalNotice(null)
                          setOriginalProvenance(null)
                          try {
                            const response = await fetch('/api/research/original-language', {
                              method: 'POST',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify({ reference: verseReference || initialQuery || '', language: 'hebrew' }),
                            })
                            const data = await response.json()
                            if (response.ok && data.success) {
                              setOriginalWords(data.words)
                              setOriginalNotice(data.textBase?.notice ?? null)
                              if ((data.words ?? []).length > 0) {
                                setOriginalProvenance({ language: 'hebrew', textBase: null })
                              }
                            }
                          } finally {
                            setSectionLoading(s => ({ ...s, original: false }))
                          }
                        }}
                      >
                        Hebrew
                      </div>
                      <div
                        className="hover:text-foreground cursor-pointer"
                        onClick={async () => {
                          setSectionLoading(s => ({ ...s, original: true }))
                          setOriginalWords(null)
                          setOriginalNotice(null)
                          setOriginalProvenance(null)
                          try {
                            const response = await fetch('/api/research/original-language', {
                              method: 'POST',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify({ reference: verseReference || initialQuery || '', language: 'greek' }),
                            })
                            const data = await response.json()
                            if (response.ok && data.success) {
                              setOriginalWords(data.words)
                              setOriginalNotice(data.textBase?.notice ?? null)
                              const served = (data.textBase?.served ?? null) as TextBase | null
                              // A refused read has no served base; the notice
                              // explains why, and a badge saying "not recorded"
                              // would contradict it. An empty word list has no
                              // provenance to disclose either.
                              if ((data.words ?? []).length > 0 && served) {
                                setOriginalProvenance({ language: 'greek', textBase: served })
                              }
                            }
                          } finally {
                            setSectionLoading(s => ({ ...s, original: false }))
                          }
                        }}
                      >
                        Greek
                      </div>
                      <div
                        className="hover:text-foreground cursor-pointer"
                        onClick={async () => {
                          setSectionLoading(s => ({ ...s, original: true }))
                          setOriginalWords(null)
                          setOriginalNotice(null)
                          setOriginalProvenance(null)
                          try {
                            const response = await fetch('/api/research/original-language', {
                              method: 'POST',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify({ reference: verseReference || initialQuery || '', language: 'aramaic' }),
                            })
                            const data = await response.json()
                            if (response.ok && data.success) {
                              setOriginalWords(data.words)
                              setOriginalNotice(data.textBase?.notice ?? null)
                              if ((data.words ?? []).length > 0) {
                                setOriginalProvenance({ language: 'aramaic', textBase: null })
                              }
                            }
                          } finally {
                            setSectionLoading(s => ({ ...s, original: false }))
                          }
                        }}
                      >
                        Aramaic
                      </div>
                    </div>
                  </div>
                </div>
              </ScrollArea>
            </CardContent>
          </Card>

          {/* Center Panel - Primary Text Viewer */}
          <div className="lg:col-span-5">
            {verseReference ? (
              <DynamicVerseViewer
                reference={verseReference}
                onWordClick={handleWordClick}
                highlightWords={[]}
              />
            ) : (
              <Card className="bg-card">
                <CardHeader>
                  <CardTitle className="text-lg font-serif">John 1:1-14</CardTitle>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-[500px] pr-4">
                    <div className="space-y-4 font-serif text-base leading-relaxed">
                      <p>
                        <sup className="text-xs text-muted-foreground mr-1">1</sup>
                        In the beginning was the{" "}
                        <span
                          className="underline decoration-accent/50 decoration-2 underline-offset-4 cursor-pointer hover:decoration-accent transition-colors"
                          onClick={() => handleWordClick("Word")}
                        >
                          Word
                        </span>
                        , and the Word was with God, and the Word was God.
                      </p>

                      <p>
                        <sup className="text-xs text-muted-foreground mr-1">2</sup>
                        He was in the beginning with God.
                      </p>

                      <p>
                        <sup className="text-xs text-muted-foreground mr-1">3</sup>
                        All things were made through him, and without him was not any thing made that was made.
                      </p>

                      <p>
                        <sup className="text-xs text-muted-foreground mr-1">4</sup>
                        In him was{" "}
                        <span
                          className="underline decoration-accent/50 decoration-2 underline-offset-4 cursor-pointer hover:decoration-accent transition-colors"
                          onClick={() => handleWordClick("life")}
                        >
                          life
                        </span>
                        , and the life was the light of men.
                      </p>

                      <p>
                        <sup className="text-xs text-muted-foreground mr-1">5</sup>
                        The light shines in the darkness, and the darkness has not overcome it.
                      </p>

                      <p className="text-muted-foreground italic text-sm">[Verses 6-13 continue...]</p>

                      <p className="pt-4">
                        <sup className="text-xs text-muted-foreground mr-1">14</sup>
                        And the Word became{" "}
                        <span
                          className="underline decoration-accent/50 decoration-2 underline-offset-4 cursor-pointer hover:decoration-accent transition-colors"
                          onClick={() => handleWordClick("flesh")}
                        >
                          flesh
                        </span>{" "}
                        and dwelt among us, and we have seen his glory, glory as of the only Son from the Father, full of
                        grace and{" "}
                        <span
                          className="underline decoration-accent/50 decoration-2 underline-offset-4 cursor-pointer hover:decoration-accent transition-colors"
                          onClick={() => handleWordClick("truth")}
                        >
                          truth
                        </span>.
                      </p>
                    </div>
                  </ScrollArea>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Right Panel - Connections & Context */}
          <Card className="lg:col-span-4 bg-card">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg font-serif text-accent">
                {selectedWord ? `"${selectedWord}"` : "Connections & Context"}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[500px] pr-4">
                {loading && (
                  <div className="flex items-center justify-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-accent"></div>
                  </div>
                )}
                
                {!loading && selectedWord && !lexicalData && (
                  <div className="text-center py-8 text-muted-foreground">
                    <p className="text-sm">No lexical data available for "{selectedWord}"</p>
                    <p className="text-xs mt-2">This word may not be available in our database yet.</p>
                  </div>
                )}
                
                {!loading && selectedWord && lexicalData && (
                  <div className="space-y-6">
                    {/* Export Button */}
                    <div className="flex justify-end">
                      <ExportErrorBoundary>
                        <ExportResearch
                          data={{
                            verse: verseReference || initialQuery,
                            query: initialQuery || verseReference,
                            analysis: `Lexical analysis of "${selectedWord}" in ${verseReference || initialQuery || 'context'}`,
                            lexicalData: lexicalData,
                          }}
                          title={`Word Study: ${selectedWord}`}
                        />
                      </ExportErrorBoundary>
                    </div>

                    {/* Lexical Data */}
                    <div className="space-y-3">
                      <h4 className="text-sm font-semibold flex items-center gap-2">
                        <Languages className="h-4 w-4 text-accent" />
                        Lexical Data
                      </h4>
                      <div className={`p-4 rounded-lg border ${getLanguageStyles(lexicalData.originalLanguage).bg} ${getLanguageStyles(lexicalData.originalLanguage).border}`}>
                        <div className="flex items-center gap-2 mb-3">
                          <span className={`text-lg font-bold ${getLanguageStyles(lexicalData.originalLanguage).text}`}>
                            {getLanguageStyles(lexicalData.originalLanguage).icon}
                          </span>
                          <span className={`font-semibold ${getLanguageStyles(lexicalData.originalLanguage).text}`}>
                            {getLanguageName(lexicalData.originalLanguage)}
                          </span>
                        </div>
                        <div className="space-y-2 text-sm">
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Word:</span>
                            <span className={`font-medium ${getLanguageStyles(lexicalData.originalLanguage).text}`}>
                              {lexicalData.word}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Transliteration:</span>
                            <span className={`font-medium ${getLanguageStyles(lexicalData.originalLanguage).text}`}>
                              {lexicalData.transliteration}
                            </span>
                          </div>
                          {lexicalData.strongsNumber && (
                            <div className="flex justify-between">
                              <span className="text-muted-foreground">Strong's:</span>
                              <span className={`font-medium ${getLanguageStyles(lexicalData.originalLanguage).text}`}>
                                {lexicalData.strongsNumber}
                              </span>
                            </div>
                          )}
                          <p className="text-muted-foreground leading-relaxed pt-2">
                            <span className="font-medium text-foreground">Definition:</span> {lexicalData.definition}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Cross-References */}
                    <div className="space-y-3">
                      <h4 className="text-sm font-semibold flex items-center gap-2">
                        <Book className="h-4 w-4 text-accent" />
                        Cross-References
                      </h4>
                      <div className="space-y-2">
                        <div className="flex items-start gap-2 text-sm group cursor-pointer">
                          <ChevronRight className="h-4 w-4 text-accent mt-0.5 flex-shrink-0" />
                          <div>
                            <span className="font-medium group-hover:text-accent transition-colors">Genesis 1:1</span>
                            <p className="text-muted-foreground text-xs mt-1">Creation through divine speech</p>
                          </div>
                        </div>
                        <div className="flex items-start gap-2 text-sm group cursor-pointer">
                          <ChevronRight className="h-4 w-4 text-accent mt-0.5 flex-shrink-0" />
                          <div>
                            <span className="font-medium group-hover:text-accent transition-colors">Psalm 33:6</span>
                            <p className="text-muted-foreground text-xs mt-1">By the word of the LORD</p>
                          </div>
                        </div>
                        <div className="flex items-start gap-2 text-sm group cursor-pointer">
                          <ChevronRight className="h-4 w-4 text-accent mt-0.5 flex-shrink-0" />
                          <div>
                            <span className="font-medium group-hover:text-accent transition-colors">Hebrews 1:1-3</span>
                            <p className="text-muted-foreground text-xs mt-1">God has spoken by his Son</p>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Commentary */}
                    <div className="space-y-3">
                      <h4 className="text-sm font-semibold flex items-center gap-2">
                        <History className="h-4 w-4 text-accent" />
                        Historical Insight
                      </h4>
                      <div className="bg-muted/50 p-4 rounded-lg border border-border">
                        <p className="text-sm leading-relaxed text-muted-foreground italic">
                          "The Logos is not merely God's utterance, but God's very self-expression, the divine reason
                          incarnate. John bridges Greek philosophy and Hebrew revelation."
                        </p>
                        <p className="text-xs text-muted-foreground mt-3">
                          — Augustine of Hippo, <span className="italic">Tractates on John</span>
                        </p>
                      </div>
                    </div>
                    <div>
                      <button
                        className="text-xs underline text-accent"
                        onClick={() => {
                          window.dispatchEvent(new CustomEvent('research:add-note', {
                            detail: {
                              title: `Lexical: ${selectedWord}`,
                              content: `${lexicalData.word} (${lexicalData.transliteration}) — ${lexicalData.definition}`
                            }
                          }))
                        }}
                      >
                        Add to Exegesis Notes
                      </button>
                    </div>
                  </div>
                )}

                {/* Historical snippet from Source Explorer */}
                {sectionLoading.historical && (
                  <div className="py-4 text-sm text-muted-foreground">Loading historical context…</div>
                )}
                {!sectionLoading.historical && historicalText && (
                  <div className="space-y-3 mt-6">
                    <h4 className="text-sm font-semibold flex items-center gap-2">
                      <History className="h-4 w-4 text-accent" />
                      Historical Overview
                    </h4>
                    <div
                      className="prose prose-sm dark:prose-invert max-w-none bg-muted/50 p-4 rounded-lg border border-border text-sm leading-relaxed"
                      dangerouslySetInnerHTML={{ __html: renderMarkdown(historicalText || '') }}
                    />
                    <button
                      className="text-xs underline text-accent"
                      onClick={() => {
                        window.dispatchEvent(new CustomEvent('research:add-note', {
                          detail: { title: 'Historical Overview', content: historicalText || '' }
                        }))
                      }}
                    >
                      Add to Exegesis Notes
                    </button>
                  </div>
                )}

                {/* Systematic snippet from Source Explorer */}
                {sectionLoading.systematic && (
                  <div className="py-4 text-sm text-muted-foreground">Loading systematic connections…</div>
                )}
                {!sectionLoading.systematic && systematicText && (
                  <div className="space-y-3 mt-6">
                    <h4 className="text-sm font-semibold flex items-center gap-2">
                      <Library className="h-4 w-4 text-accent" />
                      Systematic Connections
                    </h4>
                    <div
                      className="prose prose-sm dark:prose-invert max-w-none bg-muted/50 p-4 rounded-lg border border-border text-sm leading-relaxed"
                      dangerouslySetInnerHTML={{ __html: renderMarkdown(systematicText || '') }}
                    />
                    <button
                      className="text-xs underline text-accent"
                      onClick={() => {
                        window.dispatchEvent(new CustomEvent('research:add-note', {
                          detail: { title: 'Systematic Connections', content: systematicText || '' }
                        }))
                      }}
                    >
                      Add to Exegesis Notes
                    </button>
                  </div>
                )}

                {/* Original language words from Source Explorer */}
                {sectionLoading.original && (
                  <div className="py-4 text-sm text-muted-foreground">Loading original language data…</div>
                )}
                {!sectionLoading.original && originalProvenance && (
                  <p className="mt-4" dir="ltr" lang="en">
                    <TextBaseProvenance
                      language={originalProvenance.language}
                      textBase={originalProvenance.textBase}
                    />
                  </p>
                )}
                {!sectionLoading.original && originalNotice && (
                  <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted-foreground">
                    {originalNotice}
                  </p>
                )}
                {!sectionLoading.original && originalWords && originalWords.length > 0 && (
                  <div className="space-y-3 mt-6">
                    <h4 className="text-sm font-semibold flex items-center gap-2">
                      <Languages className="h-4 w-4 text-accent" />
                      Original Language (Key Words)
                    </h4>
                    <div className="space-y-3 text-sm">
                      {originalWords.map((w, idx) => {
                        const semanticDomains: string[] = w.semanticDomains || w.semanticRange || []
                        const parsingBadges: Array<{ label: string; value: string }> = []
                        const bhsaBadges: Array<{ label: string; value: string }> = []

                        if (w.partOfSpeech) parsingBadges.push({ label: 'Part of Speech', value: w.partOfSpeech })
                        if (w.parsing?.stem) parsingBadges.push({ label: 'Stem', value: w.parsing.stem })
                        if (w.parsing?.state) parsingBadges.push({ label: 'State', value: w.parsing.state })
                        if (w.parsing?.number) parsingBadges.push({ label: 'Number', value: w.parsing.number })
                        if (w.parsing?.gender) parsingBadges.push({ label: 'Gender', value: w.parsing.gender })
                        if (w.morphologicalCode) parsingBadges.push({ label: 'Morph', value: w.morphologicalCode })
                        if (w.syntaxRole) parsingBadges.push({ label: 'Syntax', value: w.syntaxRole })

                        if (w.bhsaLexeme) bhsaBadges.push({ label: 'Lexeme', value: w.bhsaLexeme })
                        if (w.bhsaLexemeConsonantal) bhsaBadges.push({ label: 'Consonantal', value: w.bhsaLexemeConsonantal })
                        if (w.bhsaSp) bhsaBadges.push({ label: 'BHSA Part', value: w.bhsaSp })
                        if (w.bhsaPdp) bhsaBadges.push({ label: 'BHSA PDP', value: w.bhsaPdp })
                        if (typeof w.bhsaFrequency === 'number') bhsaBadges.push({ label: 'BHSA Freq', value: String(w.bhsaFrequency) })

                        const clauseDomains: string[] = w.bhsaClauseDomains || []
                        const clauseRelations: string[] = w.bhsaClauseRelations || []
                        const phraseFunctions: string[] = w.bhsaPhraseFunctions || []
                        const semanticTags: string[] = w.semanticTags || []

                        return (
                          <div key={`${w.word}-${idx}`} className="rounded-lg border border-border bg-muted/40 p-3 space-y-2">
                            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2">
                              <div>
                                <div className="text-base font-semibold text-foreground">
                                  {w.word}
                                  {w.transliteration && (
                                    <span className="ml-2 text-xs uppercase tracking-wide text-muted-foreground">
                                      {w.transliteration}
                                    </span>
                                  )}
                                </div>
                                <div className="text-xs text-muted-foreground">
                                  {getLanguageName(w.originalLanguage)}
                                  {w.strongsNumber && (
                                    <span className="ml-2 font-mono">Strong&apos;s {w.strongsNumber}</span>
                                  )}
                                  {typeof w.frequency === 'number' && w.frequency > 0 && (
                                    <span className="ml-2">• {w.frequency}×</span>
                                  )}
                                </div>
                              </div>
                              {typeof w.significanceScore === 'number' && (
                                <Badge variant="secondary" className="self-start">
                                  Significance {Math.round(w.significanceScore * 100)}%
                                </Badge>
                              )}
                            </div>

                            {parsingBadges.length > 0 && (
                              <div className="flex flex-wrap gap-2">
                                {parsingBadges.map(({ label, value }) => (
                                  <Badge key={`${label}-${value}`} variant="outline">
                                    {label}: {value}
                                  </Badge>
                                ))}
                              </div>
                            )}

                        {bhsaBadges.length > 0 && (
                          <div className="flex flex-wrap gap-2">
                            {bhsaBadges.map(({ label, value }) => (
                              <Badge key={`${label}-${value}`} variant="outline" className="border-purple-200 text-purple-700">
                                {label}: {value}
                              </Badge>
                            ))}
                          </div>
                        )}

                            {semanticDomains.length > 0 && (
                              <div className="flex flex-wrap gap-2">
                                {semanticDomains.map((domain) => (
                                  <Badge key={domain} className="bg-accent/20 text-accent border-accent/30">
                                    {domain}
                                  </Badge>
                                ))}
                              </div>
                            )}

                            {clauseDomains.length > 0 && (
                              <div className="flex flex-wrap gap-2 text-xs">
                                <span className="font-semibold text-muted-foreground">Clause:</span>
                                {clauseDomains.map((domain) => (
                                  <Badge key={domain} variant="outline" className="border-purple-200 text-purple-700">
                                    {domain}
                                  </Badge>
                                ))}
                              </div>
                            )}

                            {clauseRelations.length > 0 && (
                              <div className="flex flex-wrap gap-2 text-xs">
                                <span className="font-semibold text-muted-foreground">Relation:</span>
                                {clauseRelations.map((relation) => (
                                  <Badge key={relation} variant="outline" className="border-indigo-200 text-indigo-700">
                                    {relation}
                                  </Badge>
                                ))}
                              </div>
                            )}

                            {phraseFunctions.length > 0 && (
                              <div className="flex flex-wrap gap-2 text-xs">
                                <span className="font-semibold text-muted-foreground">Function:</span>
                                {phraseFunctions.map((fn) => (
                                  <Badge key={fn} variant="outline" className="border-[#e6cc83] text-[#8f6b16]">
                                    {fn}
                                  </Badge>
                                ))}
                              </div>
                            )}

                            {semanticTags.length > 0 && (
                              <div className="flex flex-wrap gap-2 text-xs">
                                <span className="font-semibold text-muted-foreground">Tags:</span>
                                {semanticTags.map((tag) => (
                                  <Badge key={tag} variant="outline" className="border-slate-200 text-slate-700">
                                    {tag}
                                  </Badge>
                                ))}
                              </div>
                            )}

                            {w.cognates && w.cognates.length > 0 && (
                              <div className="flex flex-wrap gap-2 text-xs">
                                <span className="font-semibold text-muted-foreground">Cognates:</span>
                                {w.cognates.map((cog: string) => (
                                  <Badge key={cog} variant="outline" className="border-emerald-200 text-emerald-700">
                                    {cog}
                                  </Badge>
                                ))}
                              </div>
                            )}

                            {w.contextWindow && (
                              <p className="text-xs text-muted-foreground italic border-l-2 border-border/60 pl-3">
                                {w.contextWindow}
                              </p>
                            )}
                          </div>
                        )
                      })}
                    </div>
                    <button
                      className="text-xs underline text-accent"
                      onClick={() => {
                        const content = originalWords
                          .map(w => {
                            const details: string[] = []
                            if (w.partOfSpeech) details.push(`POS: ${w.partOfSpeech}`)
                            if (w.parsing?.stem) details.push(`Stem: ${w.parsing.stem}`)
                            if (w.parsing?.state) details.push(`State: ${w.parsing.state}`)
                            if (w.parsing?.number) details.push(`Number: ${w.parsing.number}`)
                            if (w.morphologicalCode) details.push(`Morph: ${w.morphologicalCode}`)
                            if (w.bhsaClauseDomains?.length) details.push(`Clause: ${w.bhsaClauseDomains.join(', ')}`)
                            if (w.semanticDomains?.length) details.push(`Domains: ${w.semanticDomains.join(', ')}`)
                            if (typeof w.significanceScore === 'number') details.push(`Significance: ${Math.round(w.significanceScore * 100)}%`)
                            if (w.bhsaLexeme) details.push(`Lexeme: ${w.bhsaLexeme}`)
                            return `${w.originalLanguage}: ${w.word} (${w.transliteration})${w.strongsNumber ? ` — ${w.strongsNumber}` : ''}${details.length ? ` | ${details.join(' | ')}` : ''}`
                          })
                          .join('\n')
                        window.dispatchEvent(new CustomEvent('research:add-note', {
                          detail: { title: 'Original Language (Key Words)', content }
                        }))
                      }}
                    >
                      Add to Exegesis Notes
                    </button>
                  </div>
                )}

                {!selectedWord && (
                  <div className="flex items-center justify-center h-full text-center text-muted-foreground">
                    <p className="text-sm">Click on a highlighted word in the text to explore its connections</p>
                  </div>
                )}

                {/* Scripture scope snippet */}
                {sectionLoading.scripture && (
                  <div className="py-4 text-sm text-muted-foreground">Loading scripture connections…</div>
                )}
                {!sectionLoading.scripture && scriptureText && (
                  <div className="space-y-3 mt-6">
                    <h4 className="text-sm font-semibold flex items-center gap-2">
                      <Book className="h-4 w-4 text-accent" />
                      Scripture Scope
                    </h4>
                    <div
                      className="prose prose-sm dark:prose-invert max-w-none bg-muted/50 p-4 rounded-lg border border-border text-sm leading-relaxed"
                      dangerouslySetInnerHTML={{ __html: renderMarkdown(scriptureText || '') }}
                    />
                    <button
                      className="text-xs underline text-accent"
                      onClick={() => {
                        window.dispatchEvent(new CustomEvent('research:add-note', {
                          detail: { title: 'Scripture Scope', content: scriptureText || '' }
                        }))
                      }}
                    >
                      Add to Exegesis Notes
                    </button>
                  </div>
                )}
              </ScrollArea>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  )
}
