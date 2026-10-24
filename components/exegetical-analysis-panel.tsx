'use client'

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Languages, Book, History, Scale, Loader2, Sparkles, Target, TrendingUp, ArrowRight } from 'lucide-react';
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
          {analysis.predictiveInsights && (
            <Card className="border-accent/40 shadow-sm">
              <CardHeader className="flex flex-col gap-3">
                <div className="flex items-start justify-between gap-4">
                  <CardTitle className="flex items-center gap-2 font-serif text-accent">
                    <Sparkles className="h-5 w-5" />
                    Predictive Exegesis Engine
                  </CardTitle>
                  <Badge variant="secondary" className="bg-accent/10 text-accent border-accent/30">
                    Confidence {Math.round((analysis.predictiveInsights.overallConfidence ?? 0) * 100)}%
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {analysis.predictiveInsights.summary}
                </p>
                {analysis.predictiveInsights.supportingInsights && (
                  <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
                    <span>
                      Signal Coverage:{' '}
                      {Math.round((analysis.predictiveInsights.supportingInsights.coverage ?? 0) * 100)}%
                    </span>
                    <span>
                      Languages:{' '}
                      {analysis.predictiveInsights.supportingInsights.dominantLanguages.join(', ')}
                    </span>
                    <span>
                      Samples: {analysis.predictiveInsights.supportingInsights.totalWords} lexical units
                    </span>
                  </div>
                )}
              </CardHeader>
              <CardContent className="space-y-5 text-sm">
                {analysis.predictiveInsights.focusAreas.length > 0 && (
                  <div className="space-y-2">
                    <h4 className="flex items-center gap-2 text-sm font-semibold text-accent">
                      <Target className="h-4 w-4" />
                      Dominant Focus Areas
                    </h4>
                    <div className="grid gap-3 md:grid-cols-2">
                      {analysis.predictiveInsights.focusAreas.map((area, idx) => (
                        <div
                          key={idx}
                          className="rounded-md border border-accent/20 bg-accent/5 p-3 space-y-2"
                        >
                          <div className="flex items-center justify-between text-xs text-accent">
                            <span className="font-semibold uppercase tracking-wide">{area.label}</span>
                            <span>{Math.round(area.score * 100)}%</span>
                          </div>
                          <p className="text-sm text-accent/80 leading-relaxed">{area.summary}</p>
                          {area.keyWords.length > 0 && (
                            <p className="text-xs text-muted-foreground">
                              Key words: {area.keyWords.slice(0, 4).join(', ')}
                            </p>
                          )}
                          {area.recommendedQuestions && (
                            <ul className="text-xs text-muted-foreground list-disc pl-4 space-y-1">
                              {area.recommendedQuestions.slice(0, 2).map((question, qIdx) => (
                                <li key={qIdx}>{question}</li>
                              ))}
                            </ul>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {analysis.predictiveInsights.exegeticalMoves.length > 0 && (
                  <div className="space-y-2">
                    <h4 className="flex items-center gap-2 text-sm font-semibold text-accent">
                      <ArrowRight className="h-4 w-4" />
                      Suggested Exegetical Movements
                    </h4>
                    <div className="grid gap-3 md:grid-cols-3">
                      {analysis.predictiveInsights.exegeticalMoves.map((move, idx) => (
                        <div
                          key={idx}
                          className="rounded-md border border-border bg-background/80 p-3 space-y-2"
                        >
                          <div className="flex items-center justify-between text-xs text-muted-foreground uppercase tracking-wide">
                            <span>{move.stage}</span>
                            <span>{Math.round(move.confidence * 100)}%</span>
                          </div>
                          <p className="text-sm font-medium leading-tight">{move.focus}</p>
                          <p className="text-xs text-muted-foreground leading-relaxed">
                            {move.rationale}
                          </p>
                          {move.supportingWords && move.supportingWords.length > 0 && (
                            <p className="text-xs text-muted-foreground">
                              Signals: {move.supportingWords.join(', ')}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {analysis.predictiveInsights.wordHighlights.length > 0 && (
                  <div className="space-y-2">
                    <h4 className="flex items-center gap-2 text-sm font-semibold text-accent">
                      <TrendingUp className="h-4 w-4" />
                      High-Significance Lexical Signals
                    </h4>
                    <div className="grid gap-3 md:grid-cols-2">
                      {analysis.predictiveInsights.wordHighlights.map((highlight, idx) => (
                        <div
                          key={`${highlight.word}-${idx}`}
                          className="rounded-md border border-border/60 bg-muted/40 p-3 space-y-1"
                        >
                          <div className="flex items-center justify-between text-xs text-muted-foreground uppercase tracking-wide">
                            <span>{highlight.language}</span>
                            <span>{Math.round(highlight.score * 100)}%</span>
                          </div>
                          <p className="font-semibold text-sm">
                            {highlight.word}
                            {highlight.strongsNumber && (
                              <span className="ml-2 font-mono text-xs text-muted-foreground">
                                {highlight.strongsNumber}
                              </span>
                            )}
                          </p>
                          {highlight.notes && (
                            <ul className="text-xs text-muted-foreground list-disc pl-4 space-y-1">
                              {highlight.notes.slice(0, 2).map((note, noteIdx) => (
                                <li key={noteIdx}>{note}</li>
                              ))}
                            </ul>
                          )}
                          {highlight.contextWindow && (
                            <p className="text-xs text-muted-foreground italic">
                              {highlight.contextWindow}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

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
                    {analysis.originalLanguage.map((word, idx) => {
                      const semanticDomains = word.semanticDomains || word.semanticRange || []
                      const bhsaClauseDomains = word.bhsaClauseDomains || []
                      const bhsaClauseRelations = word.bhsaClauseRelations || []
                      const bhsaPhraseFunctions = word.bhsaPhraseFunctions || []
                      const semanticTags = word.semanticTags || []
                      const cognates = word.cognates || []
                      const parsingEntries = word.parsing
                        ? Object.entries(word.parsing).filter(([, value]) => Boolean(value))
                        : []

                      return (
                        <div key={idx} className="bg-muted/50 p-4 rounded-lg border space-y-3">
                          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2">
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="text-2xl font-semibold">{word.word}</span>
                                <span className="text-xs text-muted-foreground uppercase tracking-wide">
                                  {word.originalLanguage}
                                </span>
                              </div>
                              <p className="text-sm text-muted-foreground">
                                {word.transliteration}
                                {word.strongsNumber && (
                                  <span className="ml-2">(Strong&apos;s {word.strongsNumber})</span>
                                )}
                                {typeof word.frequency === 'number' && word.frequency > 0 && (
                                  <span className="ml-2">• {word.frequency}×</span>
                                )}
                              </p>
                            </div>
                            {typeof word.significanceScore === 'number' && (
                              <Badge variant="secondary" className="self-start">
                                Significance {Math.round(word.significanceScore * 100)}%
                              </Badge>
                            )}
                          </div>

                          <p className="text-sm leading-relaxed">{word.definition}</p>

                          <div className="flex flex-wrap gap-2">
                            {word.partOfSpeech && (
                              <Badge variant="outline">Part of Speech: {word.partOfSpeech}</Badge>
                            )}
                            {word.morphologicalCode && (
                              <Badge variant="outline">Morph: {word.morphologicalCode}</Badge>
                            )}
                            {word.syntaxRole && (
                              <Badge variant="outline">Syntax: {word.syntaxRole}</Badge>
                            )}
                            {word.bhsaLexeme && (
                              <Badge variant="outline">BHSA Lexeme: {word.bhsaLexeme}</Badge>
                            )}
                            {word.bhsaLexemeConsonantal && (
                              <Badge variant="outline">Consonantal: {word.bhsaLexemeConsonantal}</Badge>
                            )}
                            {word.bhsaSp && (
                              <Badge variant="outline">BHSA Part: {word.bhsaSp}</Badge>
                            )}
                            {word.bhsaPdp && (
                              <Badge variant="outline">BHSA PDP: {word.bhsaPdp}</Badge>
                            )}
                            {typeof word.bhsaFrequency === 'number' && (
                              <Badge variant="outline">BHSA Freq: {word.bhsaFrequency}</Badge>
                            )}
                          </div>

                          {parsingEntries.length > 0 && (
                            <div className="flex flex-wrap gap-2">
                              {parsingEntries.map(([key, value]) => (
                                <Badge key={key} variant="secondary">
                                  {key}: {String(value)}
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

                          {cognates.length > 0 && (
                            <div className="flex flex-wrap gap-2 text-xs">
                              <span className="font-semibold text-muted-foreground">Cognates:</span>
                              {cognates.map((cog) => (
                                <Badge key={cog} variant="outline" className="border-emerald-200 text-emerald-700">
                                  {cog}
                                </Badge>
                              ))}
                            </div>
                          )}

                          {bhsaClauseDomains.length > 0 && (
                            <div className="flex flex-wrap gap-2 text-xs">
                              <span className="font-semibold text-muted-foreground">Clause:</span>
                              {bhsaClauseDomains.map((domain) => (
                                <Badge key={domain} variant="outline" className="border-purple-200 text-purple-700">
                                  {domain}
                                </Badge>
                              ))}
                            </div>
                          )}

                          {bhsaClauseRelations.length > 0 && (
                            <div className="flex flex-wrap gap-2 text-xs">
                              <span className="font-semibold text-muted-foreground">Relation:</span>
                              {bhsaClauseRelations.map((relation) => (
                                <Badge key={relation} variant="outline" className="border-indigo-200 text-indigo-700">
                                  {relation}
                                </Badge>
                              ))}
                            </div>
                          )}

                          {bhsaPhraseFunctions.length > 0 && (
                            <div className="flex flex-wrap gap-2 text-xs">
                              <span className="font-semibold text-muted-foreground">Function:</span>
                              {bhsaPhraseFunctions.map((fn) => (
                                <Badge key={fn} variant="outline" className="border-[#e6cc83] text-[#8f6b16]">
                                  {fn}
                                </Badge>
                              ))}
                            </div>
                          )}

                          {word.contextWindow && (
                            <p className="text-xs text-muted-foreground italic border-l-2 border-border/60 pl-3">
                              {word.contextWindow}
                            </p>
                          )}

                          {word.verseText && (
                            <p className="text-xs text-muted-foreground italic">
                              {word.verseText}
                            </p>
                          )}
                        </div>
                      )
                    })}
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
                  {analysis.crossReferences.map((ref, idx) => {
                    // `verified === true` is evidence; anything else, including
                    // a missing flag, is a machine-generated lead. Same rule
                    // the semantic map uses for its nodes.
                    const isVerified = ref.verified === true;
                    return (
                      <div
                        key={idx}
                        className="bg-muted/50 p-3 rounded-lg border hover:border-accent cursor-pointer transition-colors"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <p className="font-medium text-accent">{ref.reference}</p>
                          <Badge
                            variant="outline"
                            className={
                              isVerified
                                ? 'border-emerald-300 text-emerald-800'
                                : 'border-slate-300 text-slate-600'
                            }
                          >
                            {isVerified ? 'Verified' : 'Unverified lead'}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground mt-1">{ref.text}</p>
                        <span className="text-xs text-muted-foreground mt-1 inline-block">
                          {ref.connectionType}
                        </span>
                      </div>
                    );
                  })}
                </div>
                {analysis.crossReferences.some((ref) => ref.verified !== true) && (
                  <p className="pt-3 text-xs text-muted-foreground">
                    Unverified leads are machine-generated hypotheses, not established support.
                  </p>
                )}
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
