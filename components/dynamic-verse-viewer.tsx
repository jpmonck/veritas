'use client'

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Loader2, AlertTriangle } from 'lucide-react';
import { BibleDataService, type VerseText } from '@/lib/services/bible-data-service';
import { isUsableVerse } from '@/lib/bible/verse-text';
import { servedEditionNoticeFor } from '@/lib/bible/edition-copy';
import { useI18n } from '@/components/i18n-provider';

interface Props {
  reference: string;
  onWordClick?: (word: string, verse: string, position?: number) => void;
  highlightWords?: string[]; // Words to highlight
}

export function DynamicVerseViewer({ reference, onWordClick, highlightWords = [] }: Props) {
  const [verse, setVerse] = useState<VerseText | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [version, setVersion] = useState<'ESV' | 'KJV' | 'NIV' | 'NASB'>('ESV')
  const { t } = useI18n();

  useEffect(() => {
    if (!reference) {
      setLoading(false);
      return;
    }

    const loadVerse = async () => {
      setLoading(true);
      setError(null);
      try {
        const service = new BibleDataService();
        const verseData = await service.getVerse(reference, version);
        if (!isUsableVerse(verseData)) {
          setVerse(null);
          setError(`Verse text is unavailable for ${reference}.`);
          return;
        }
        setVerse(verseData);
      } catch (error) {
        console.error('Failed to load verse:', error);
        setError(error instanceof Error ? error.message : 'Failed to load verse');
      } finally {
        setLoading(false);
      }
    };

    loadVerse();
  }, [reference, version]);

  if (loading) {
    return (
      <Card>
        <CardContent className="py-12">
          <div className="text-center">
            <Loader2 className="h-8 w-8 animate-spin mx-auto text-accent mb-4" />
            <p className="text-muted-foreground">Loading verse...</p>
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

  if (!verse) {
    return (
      <Card>
        <CardContent className="pt-6">
          <p className="text-muted-foreground">No verse to display</p>
        </CardContent>
      </Card>
    );
  }

  // Simple word extraction and highlighting
  const words = verse.text.split(/\s+/);
  // `verse.version` is the served edition, not the selected one. NASB (and an
  // ESV without a key) can be served from WEB, so say so instead of leaving a
  // bare `NASB*` badge to carry the whole disclosure.
  const editionNotice = servedEditionNoticeFor(verse.version, version, 'verse', t);
  const commonWords = new Set(['the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by', 'from', 'as', 'is', 'was', 'are', 'were', 'be', 'been', 'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'could', 'should', 'may', 'might', 'can', 'this', 'that', 'these', 'those', 'i', 'he', 'she', 'it', 'we', 'they', 'his', 'her', 'its', 'our', 'their']);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between gap-3">
          <CardTitle className="text-lg font-serif">{verse.reference}</CardTitle>
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="font-sans text-xs">
              {verse.version}
            </Badge>
            <select
              className="border rounded-md px-2 py-1 text-xs bg-background"
              value={version}
              onChange={(e) => setVersion(e.target.value as any)}
            >
              <option value="ESV">ESV</option>
              <option value="KJV">KJV</option>
              <option value="NIV">NIV</option>
              <option value="NASB">NASB</option>
            </select>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {editionNotice && (
          <div className="mb-4 flex items-start gap-2 rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <p>{editionNotice}</p>
          </div>
        )}
        <ScrollArea className="h-[500px] pr-4">
          <div className="space-y-4 font-serif text-base leading-relaxed">
            <p className="whitespace-pre-wrap">
              {words.map((word, idx) => {
                // Remove punctuation for comparison
                const cleanWord = word.replace(/[.,;:!?'"()[\]{}]/g, '');
                const isHighlightable = !commonWords.has(cleanWord.toLowerCase()) && cleanWord.length > 2;
                const shouldHighlight = highlightWords.length === 0 || highlightWords.some(h => 
                  cleanWord.toLowerCase().includes(h.toLowerCase()) || h.toLowerCase().includes(cleanWord.toLowerCase())
                );

                if (isHighlightable && shouldHighlight) {
                  return (
                    <span key={idx}>
                      <span
                        className="underline decoration-accent/50 decoration-2 underline-offset-4 cursor-pointer hover:decoration-accent transition-colors"
                        onClick={() => onWordClick?.(cleanWord, verse.reference, idx)}
                      >
                        {word}
                      </span>
                      {' '}
                    </span>
                  );
                }
                
                return <span key={idx}>{word} </span>;
              })}
            </p>
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
