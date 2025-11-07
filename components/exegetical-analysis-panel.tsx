'use client'

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Languages, Book, History, Scale, Loader2 } from 'lucide-react';
import type { ExegeticalAnalysis } from '@/lib/schemas/theological';
import { renderMarkdown } from '@/lib/utils/markdown';
import { ExportResearch } from '@/components/export-research';
import { ExportErrorBoundary } from '@/components/error-boundary-wrapper';

interface Props {
  passage?: string;
  onAnalysisComplete?: (analysis: ExegeticalAnalysis) => void;
}

export function ExegeticalAnalysisPanel({ passage: initialPassage = '', onAnalysisComplete }: Props) {
  const [passage, setPassage] = useState(initialPassage);
  const [analysis, setAnalysis] = useState<ExegeticalAnalysis | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notes, setNotes] = useState<Array<{ title: string; content: string }>>([]);
  const [elapsedTime, setElapsedTime] = useState(0);

  useEffect(() => {
    const handler = (e: Event) => {
      const ce = e as CustomEvent<{ title: string; content: string }>
      if (ce.detail?.content) {
        setNotes(prev => [...prev, { title: ce.detail.title || 'Note', content: ce.detail.content }])
      }
    }
    window.addEventListener('research:add-note', handler as EventListener)
    return () => window.removeEventListener('research:add-note', handler as EventListener)
  }, [])

  const handleAnalyze = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!passage.trim()) return;

    setLoading(true);
    setError(null);
    setElapsedTime(0);
    const startTime = Date.now();

    // Update timer every second while loading
    const timerInterval = setInterval(() => {
      setElapsedTime(Math.floor((Date.now() - startTime) / 1000));
    }, 1000);

    try {
      const response = await fetch('/api/research/exegesis', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passage }),
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        // Provide helpful error messages
        let errorMsg = data.error || 'Failed to perform exegesis';
        if (response.status === 500) {
          errorMsg = 'Server error during analysis. Please try again in a moment.';
        } else if (response.status === 503) {
          errorMsg = 'Analysis service temporarily unavailable. Please try again later.';
        } else if (response.status === 429) {
          errorMsg = 'Too many requests. Please wait a moment before analyzing again.';
        }
        throw new Error(errorMsg);
      }
      
      if (data.success && data.analysis) {
        setAnalysis(data.analysis);
        onAnalysisComplete?.(data.analysis);
      }
    } catch (error) {
      console.error('Exegesis failed:', error);
      setError(error instanceof Error ? error.message : 'Failed to perform exegesis');
    } finally {
      clearInterval(timerInterval);
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Revelation Aramaic-Influenced Banner */}
      {passage.toLowerCase().includes('revelation') && (
        <Card className="border-purple-200 bg-gradient-to-r from-purple-50 to-blue-50">
          <CardHeader className="py-4">
            <CardTitle className="text-sm font-semibold text-purple-800">
              Aramaic-Influenced Greek
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <p className="text-sm text-purple-800/90">
              Revelation is written in Greek with Semitic (Aramaic/Hebrew) influence: lexical items (e.g., “Amen”),
              Semitic literary patterns (parallelism, symbolic numerology 7/12/144,000), and strong intertextual links to Daniel.
            </p>
          </CardContent>
        </Card>
      )}
      {/* Input Form */}
      <form onSubmit={handleAnalyze} className="flex gap-4">
        <Input
          value={passage}
          onChange={(e) => setPassage(e.target.value)}
          placeholder="Enter passage (e.g., John 1:14, Romans 8:28)"
          className="flex-1"
          disabled={loading}
        />
        <Button type="submit" disabled={loading || !passage.trim()}>
          {loading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Analyzing...
            </>
          ) : (
            'Perform Exegesis'
          )}
        </Button>
      </form>

      {/* Error Display */}
      {error && (
        <Card className="border-destructive">
          <CardContent className="pt-6">
            <p className="text-destructive">{error}</p>
          </CardContent>
        </Card>
      )}

      {/* Loading State */}
      {loading && (
        <Card>
          <CardContent className="py-12">
            <div className="text-center space-y-4">
              <Loader2 className="h-12 w-12 animate-spin mx-auto text-accent" />
              <p className="text-muted-foreground">
                Performing comprehensive exegetical analysis...
              </p>
              <p className="text-sm text-muted-foreground">
                This may take 10-30 seconds for thorough analysis
              </p>
              {elapsedTime > 0 && (
                <p className="text-xs text-muted-foreground font-mono">
                  {elapsedTime}s elapsed
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Results */}
      {analysis && !loading && (
        <div className="space-y-6">
          {/* Export Button */}
          <div className="flex justify-end">
            <ExportErrorBoundary>
              <ExportResearch
                data={{
                  verse: passage,
                  query: passage,
                  analysis: `# Exegetical Analysis: ${passage}\n\n## Grammatical Analysis\n${analysis.grammaticalAnalysis || ''}\n\n## Theological Significance\n${analysis.theologicalSignificance || ''}\n\n## Contextual Meaning\n${analysis.contextualMeaning || ''}\n\n## Historical Context\n${analysis.historicalContext || ''}`,
                  originalLanguage: analysis.originalLanguage,
                }}
                title={`Exegesis: ${passage}`}
              />
            </ExportErrorBoundary>
          </div>

          {/* Original Languages */}
          {analysis.originalLanguage && analysis.originalLanguage.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 font-serif text-accent">
                  <Languages className="h-5 w-5" />
                  Original Language Analysis
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[300px]">
                  <div className="space-y-4">
                    {analysis.originalLanguage.map((word, idx) => (
                      <div key={idx} className="bg-muted/50 p-4 rounded-lg border">
                        <div className="flex justify-between items-start mb-2">
                          <span className="text-2xl font-semibold">{word.word}</span>
                          <span className="text-xs text-muted-foreground uppercase">
                            {word.originalLanguage}
                          </span>
                        </div>
                        <p className="text-sm text-muted-foreground mb-1">
                          {word.transliteration}
                          {word.strongsNumber && (
                            <span className="ml-2">(Strong's: {word.strongsNumber})</span>
                          )}
                        </p>
                        <p className="text-sm mb-2">{word.definition}</p>
                        {word.parsing && (
                          <div className="mt-2 flex flex-wrap gap-1">
                            {Object.entries(word.parsing).map(([key, value]) => (
                              value && (
                                <span
                                  key={key}
                                  className="text-xs bg-background px-2 py-1 rounded"
                                >
                                  {key}: {value}
                                </span>
                              )
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          )}

          {/* Analysis Sections */}
          <div className="grid lg:grid-cols-2 gap-6">
            {/* Grammatical Analysis */}
            {analysis.grammaticalAnalysis && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Languages className="h-5 w-5 text-accent" />
                    Grammatical Analysis
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-[300px]">
                    <div
                      className="prose prose-sm dark:prose-invert max-w-none leading-relaxed text-sm"
                      dangerouslySetInnerHTML={{ __html: renderMarkdown(analysis.grammaticalAnalysis) }}
                    />
                  </ScrollArea>
                </CardContent>
              </Card>
            )}

            {/* Theological Significance */}
            {analysis.theologicalSignificance && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Scale className="h-5 w-5 text-accent" />
                    Theological Significance
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-[300px]">
                    <div
                      className="prose prose-sm dark:prose-invert max-w-none leading-relaxed text-sm"
                      dangerouslySetInnerHTML={{ __html: renderMarkdown(analysis.theologicalSignificance) }}
                    />
                  </ScrollArea>
                </CardContent>
              </Card>
            )}

            {/* Contextual Meaning */}
            {analysis.contextualMeaning && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <History className="h-5 w-5 text-accent" />
                    Contextual Meaning
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-[300px]">
                    <div
                      className="prose prose-sm dark:prose-invert max-w-none leading-relaxed text-sm"
                      dangerouslySetInnerHTML={{ __html: renderMarkdown(analysis.contextualMeaning) }}
                    />
                  </ScrollArea>
                </CardContent>
              </Card>
            )}

            {/* Historical Context */}
            {analysis.historicalContext && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <History className="h-5 w-5 text-accent" />
                    Historical Context
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-[300px]">
                    <div
                      className="prose prose-sm dark:prose-invert max-w-none leading-relaxed text-sm"
                      dangerouslySetInnerHTML={{ __html: renderMarkdown(analysis.historicalContext || '') }}
                    />
                  </ScrollArea>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Cross-References */}
          {analysis.crossReferences && analysis.crossReferences.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Book className="h-5 w-5 text-accent" />
                  Cross-References
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {analysis.crossReferences.map((ref, idx) => (
                    <div
                      key={idx}
                      className="bg-muted/50 p-3 rounded-lg border hover:border-accent cursor-pointer transition-colors"
                    >
                      <p className="font-medium text-accent">{ref.reference}</p>
                      <p className="text-sm text-muted-foreground mt-1">{ref.text}</p>
                      <span className="text-xs text-muted-foreground mt-1 inline-block">
                        {ref.connectionType}
                      </span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Recommended Commentaries */}
          {analysis.recommendedCommentaries && analysis.recommendedCommentaries.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Recommended Commentaries</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {analysis.recommendedCommentaries.map((commentary, idx) => (
                    <div
                      key={idx}
                      className="bg-muted/50 p-3 rounded-lg border"
                    >
                      <p className="text-sm">{commentary}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {notes.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Research Notes</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {notes.map((n, idx) => (
              <div key={idx} className="bg-muted/50 p-3 rounded border text-sm">
                <div className="font-medium mb-1">{n.title}</div>
                <div
                  className="prose prose-sm dark:prose-invert max-w-none"
                  dangerouslySetInnerHTML={{ __html: renderMarkdown(n.content) }}
                />
              </div>
            ))}
            <div className="pt-2">
              <Button variant="outline" onClick={() => setNotes([])}>Clear Notes</Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
