'use client'

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Clock, BookOpen, Users } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { renderMarkdown } from '@/lib/utils/markdown';

interface TimelineEvent {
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
}

interface Props {
  passage: string;
  era?: 'early-church' | 'medieval' | 'reformation' | 'modern' | 'all';
}

export function HistoricalTimeline({ passage, era = 'all' }: Props) {
  const [timeline, setTimeline] = useState<TimelineEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [elapsedTime, setElapsedTime] = useState(0);

  useEffect(() => {
    const fetchTimeline = async () => {
      setLoading(true);
      setError(null);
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
          body: JSON.stringify({ passage, era }),
        });
        
        const data = await response.json();
        
        if (!response.ok) {
          throw new Error(data.error || 'Failed to fetch historical analysis');
        }
        
        // Parse the AI response into timeline structure
        // In production, you'd have better parsing
        const parsed = parseHistoricalResponse(data.analysis, passage);
        setTimeline(parsed);
      } catch (error) {
        console.error('Historical timeline error:', error);
        setError(error instanceof Error ? error.message : 'Failed to load timeline');
      } finally {
        clearInterval(timerInterval);
        setLoading(false);
      }
    };

    if (passage) {
      fetchTimeline();
    }
  }, [passage, era]);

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
      <Card className="border-destructive">
        <CardContent className="pt-6">
          <p className="text-destructive">{error}</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5 text-accent" />
            Historical Harmony: {passage}
          </CardTitle>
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

function parseHistoricalResponse(text: string, passage: string): TimelineEvent[] {
  // Simplified parsing - in production you'd have better structure
  // For now, create placeholder timeline
  return [
    {
      era: 'Early Church',
      period: '100-500 AD',
      year: 325,
      events: [
        `Theological reflection on ${passage}`,
        'Formulation of key doctrines',
      ],
      theologians: ['Augustine', 'John Chrysostom', 'Gregory of Nazianzus'],
      quotes: [
        {
          author: 'Augustine of Hippo',
          text: `Early Church Fathers reflected deeply on passages like ${passage}...`,
          work: 'Various works',
        },
      ],
    },
    {
      era: 'Medieval Period',
      period: '500-1500 AD',
      year: 1100,
      events: [
        'Scholastic developments',
        'Monastic theological reflection',
      ],
      theologians: ['Thomas Aquinas', 'Anselm of Canterbury'],
    },
    {
      era: 'Reformation',
      period: '1500-1700 AD',
      year: 1540,
      events: [
        'Reformation emphasis on Scripture',
        'Confessional developments',
      ],
      theologians: ['John Calvin', 'Martin Luther', 'John Wesley'],
    },
    {
      era: 'Modern Era',
      period: '1700-present',
      year: 1900,
      events: [
        'Contemporary theological reflection',
        'Modern biblical scholarship',
      ],
      theologians: ['Karl Barth', 'Dietrich Bonhoeffer', 'Contemporary scholars'],
    },
  ];
}

