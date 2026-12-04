'use client'

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Clock, BookOpen, Users, Search, Loader2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { renderMarkdown } from '@/lib/utils/markdown';

export interface TimelineEvent {
  era: string;
  period: string;
  year?: number;
  events: string[];
  theologians: string[];
  quotes?: Array<{
    author: string;
    text: string;
    work: string;
  }>;
  /**
   * Sentences the corpus could not substantiate. They are the model's own
   * summary and are rendered without quotation marks or attribution.
   */
  summaries?: string[];
}

interface Props {
  passage?: string;
  era?: 'early-church' | 'medieval' | 'reformation' | 'modern' | 'all';
}

export function HistoricalTimeline({ passage: initialPassage = '', era: initialEra = 'all' }: Props) {
  const [inputPassage, setInputPassage] = useState(initialPassage);
  const [selectedEra, setSelectedEra] = useState<'early-church' | 'medieval' | 'reformation' | 'modern' | 'all'>(initialEra);
  const [timeline, setTimeline] = useState<TimelineEvent[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [elapsedTime, setElapsedTime] = useState(0);

  const fetchTimeline = async () => {
    if (!inputPassage.trim()) {
      setError('Please enter a Bible passage or topic');
      return;
    }

    setLoading(true);
    setError(null);
    setTimeline([]);
    setElapsedTime(0);
    const startTime = Date.now();

    // Update timer every second while loading
    const timerInterval = setInterval(() => {
      setElapsedTime(Math.floor((Date.now() - startTime) / 1000));
    }, 1000);

    try {
      const response = await fetch('/api/research/historical', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passage: inputPassage.trim(), era: selectedEra }),
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        let errorMsg = data.error || 'Failed to fetch historical analysis';
        if (response.status === 500) {
          errorMsg = 'Server error. Please try again in a moment.';
        } else if (response.status === 503) {
          errorMsg = 'Service temporarily unavailable. Please try again later.';
        } else if (response.status === 429) {
          errorMsg = 'Too many requests. Please wait a moment before trying again.';
        }
        throw new Error(errorMsg);
      }
      
      // Parse the AI response into timeline structure. A reply that does not
      // carry a timeline is reported as an error; it is never replaced with a
      // synthesised one, because every era, year, quotation and attribution in
      // this view must come from the model's own text.
      const parsed = parseHistoricalResponse(data.analysis);
      if (parsed.length === 0) {
        throw new Error('The historical analysis could not be read as a timeline. Please try again.');
      }
      setTimeline(parsed);
    } catch (error) {
      console.error('Historical timeline error:', error);
      setError(error instanceof Error ? error.message : 'Failed to load timeline');
    } finally {
      clearInterval(timerInterval);
      setLoading(false);
    }
  };

  // Auto-fetch if passage is provided on mount
  useEffect(() => {
    if (initialPassage && initialPassage.trim()) {
      fetchTimeline();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Only run on mount

  // Show input form if no passage and no timeline data
  if (!inputPassage.trim() && timeline.length === 0 && !loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 font-serif text-accent">
            <Clock className="h-5 w-5" />
            Historical Timeline
          </CardTitle>
          <p className="text-sm text-muted-foreground mt-2">
            Trace how a Bible passage or theological topic has been understood throughout church history
          </p>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              fetchTimeline();
            }}
            className="space-y-4"
          >
            <div>
              <Label htmlFor="passage">Bible Passage or Topic</Label>
              <Input
                id="passage"
                value={inputPassage}
                onChange={(e) => setInputPassage(e.target.value)}
                placeholder="e.g., John 3:16, grace, justification, Trinity"
                className="mt-1"
              />
              <p className="text-xs text-muted-foreground mt-1">
                Enter a verse reference or theological concept
              </p>
            </div>

            <div>
              <Label htmlFor="era">Historical Era (Optional)</Label>
              <select
                id="era"
                value={selectedEra}
                onChange={(e) => setSelectedEra(e.target.value as any)}
                className="mt-1 flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring"
              >
                <option value="all">All Eras</option>
                <option value="early-church">Early Church (100-500 AD)</option>
                <option value="medieval">Medieval (500-1500 AD)</option>
                <option value="reformation">Reformation (1500-1700 AD)</option>
                <option value="modern">Modern (1700-present)</option>
              </select>
            </div>

            <Button type="submit" disabled={loading || !inputPassage.trim()} className="w-full">
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Loading Timeline...
                </>
              ) : (
                <>
                  <Search className="mr-2 h-4 w-4" />
                  Generate Historical Timeline
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    );
  }

  if (loading) {
    return (
      <Card>
        <CardContent className="py-12">
          <div className="text-center space-y-3">
            <Clock className="h-8 w-8 animate-spin mx-auto text-accent" />
            <p className="text-muted-foreground">Loading historical timeline...</p>
            {elapsedTime > 0 && (
              <p className="text-xs text-muted-foreground font-mono">
                {elapsedTime}s elapsed
              </p>
            )}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <div className="space-y-4">
        <Card className="border-destructive">
          <CardContent className="pt-6">
            <p className="text-destructive">{error}</p>
          </CardContent>
        </Card>
        {/* Show input form again after error */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 font-serif text-accent">
              <Clock className="h-5 w-5" />
              Historical Timeline
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                fetchTimeline();
              }}
              className="space-y-4"
            >
              <div>
                <Label htmlFor="passage-error">Bible Passage or Topic</Label>
                <Input
                  id="passage-error"
                  value={inputPassage}
                  onChange={(e) => setInputPassage(e.target.value)}
                  placeholder="e.g., John 3:16, grace, justification"
                  className="mt-1"
                />
              </div>
              <Button type="submit" disabled={loading || !inputPassage.trim()} className="w-full">
                Try Again
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <HistoricalTimelineView
      passage={inputPassage}
      timeline={timeline}
      onReset={() => {
        setInputPassage('');
        setTimeline([]);
        setError(null);
      }}
    />
  );
}

/**
 * The successful timeline. Kept as its own export so the "no quotations
 * survives verification" state is rendered by a test rather than asserted from
 * the source: an event whose `quotes` array is empty prints no quotation block
 * and no attribution.
 */
export function HistoricalTimelineView({
  passage,
  timeline,
  onReset,
}: {
  passage: string;
  timeline: TimelineEvent[];
  onReset: () => void;
}) {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1">
              <CardTitle className="flex items-center gap-2 font-serif text-accent">
                <Clock className="h-5 w-5" />
                Historical Harmony: {passage}
              </CardTitle>
              <p className="text-xs text-muted-foreground mt-1">
                Quotations are checked against Veritas&rsquo;s library of Christian
                writings. Text the library does not contain appears as the model&rsquo;s
                summary, not as a quotation.
              </p>
            </div>
            <Button variant="outline" size="sm" onClick={onReset}>
              New Search
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="relative">
            {/* Timeline line */}
            <div className="absolute left-8 top-0 bottom-0 w-0.5 bg-accent/20"></div>

            <div className="space-y-8">
              {timeline.map((event, idx) => (
                <div key={idx} className="relative pl-20">
                  {/* Timeline dot */}
                  <div className="absolute left-6 w-4 h-4 rounded-full bg-accent border-4 border-background"></div>

                  {/* Event content */}
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Badge variant="outline">{event.period}</Badge>
                      {event.year && (
                        <span className="text-sm text-muted-foreground">{event.year} AD</span>
                      )}
                    </div>

                    <h3 className="font-serif text-lg font-medium">{event.era}</h3>

                    {event.events.length > 0 && (
                      <div className="space-y-1">
                        <p className="text-sm font-semibold">Key Events:</p>
                        <ul className="list-disc list-inside text-sm text-muted-foreground space-y-1">
                          {event.events.map((e, i) => (
                            <li key={i}>{e}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {event.theologians.length > 0 && (
                      <div className="space-y-1">
                        <p className="text-sm font-semibold flex items-center gap-1">
                          <Users className="h-4 w-4" />
                          Key Voices:
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {event.theologians.map((theologian, i) => (
                            <Badge key={i} variant="secondary" className="text-xs">
                              {theologian}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}

                    {event.summaries && event.summaries.length > 0 && (
                      <div className="space-y-1 mt-4">
                        <p className="text-sm font-semibold">Model summary</p>
                        {event.summaries.map((summary, i) => (
                          <p key={i} className="text-sm text-muted-foreground">
                            {summary}
                          </p>
                        ))}
                      </div>
                    )}

                    {event.quotes && event.quotes.length > 0 && (
                      <div className="space-y-2 mt-4">
                        {event.quotes.map((quote, i) => (
                          <div key={i} className="bg-muted/50 p-3 rounded-lg border">
                            <div
                              className="text-sm italic mb-1"
                              dangerouslySetInnerHTML={{ __html: renderMarkdown(quote.text) }}
                            />
                            <p className="text-xs text-muted-foreground">
                              — {quote.author}, <em>{quote.work}</em>
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function parseHistoricalResponse(text: string): TimelineEvent[] {
  // Try to extract JSON from the response
  try {
    // Look for JSON object in the response
    const jsonMatch = text.match(/\{[\s\S]*"timeline"[\s\S]*\}/);
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]);
      if (parsed.timeline && Array.isArray(parsed.timeline)) {
        return parsed.timeline.map((event: any) => ({
          era: event.era || 'Unknown Era',
          period: event.period || '',
          year: event.year,
          events: Array.isArray(event.events) ? event.events : [],
          theologians: Array.isArray(event.theologians) ? event.theologians : [],
          quotes: Array.isArray(event.quotes) ? event.quotes : [],
          summaries: Array.isArray(event.summaries) ? event.summaries : [],
        }));
      }
    }
  } catch (e) {
    console.warn('Could not parse JSON from historical response:', e);
  }

  // No fallback timeline is synthesised. Eras, years, quotations and
  // attributions are the model's output; if the reply carries none, the caller
  // shows an error rather than an invented harmony.
  return [];
}

