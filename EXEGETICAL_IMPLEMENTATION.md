# Complete Exegetical Implementation Workflow

## Overview

This guide shows you how to transform your beautiful UI into a powerful exegetical research platform using:
- ✅ Free Bible APIs
- ✅ DeepSeek for AI analysis
- ✅ Mastra for agent orchestration
- ✅ Your existing React components

---

## Step 1: Set Up Schemas

\`\`\`typescript
// lib/schemas/exegetical.ts
import { z } from 'zod';

export const OriginalLanguageWordSchema = z.object({
  text: z.string(),
  transliteration: z.string(),
  language: z.enum(['greek', 'hebrew', 'aramaic']),
  parsing: z.object({
    tense: z.string().optional(),
    voice: z.string().optional(),
    mood: z.string().optional(),
    case: z.string().optional(),
    gender: z.string().optional(),
    number: z.string().optional(),
    person: z.string().optional(),
  }).optional(),
  strongsNumber: z.string().optional(),
  definition: z.string(),
  semanticRange: z.array(z.string()).optional(),
});

export const ExegeticalAnalysisSchema = z.object({
  passage: z.string(),
  originalLanguage: z.array(OriginalLanguageWordSchema),
  grammaticalAnalysis: z.string(),
  semanticDomain: z.string(),
  contextualMeaning: z.string(),
  historicalContext: z.string().optional(),
  theologicalSignificance: z.string(),
  crossReferences: z.array(z.object({
    reference: z.string(),
    text: z.string(),
    connectionType: z.enum(['direct-quote', 'allusion', 'thematic', 'parallel']),
  })),
  recommendedCommentaries: z.array(z.string()),
  interpretiveNotes: z.string().optional(),
});

export type ExegeticalAnalysis = z.infer<typeof ExegeticalAnalysisSchema>;
export type OriginalLanguageWord = z.infer<typeof OriginalLanguageWordSchema>;
\`\`\`

---

## Step 2: Create Data Services

\`\`\`typescript
// lib/services/bible-data.ts
import { OriginalLanguageWordSchema } from '@/lib/schemas/exegetical';

export class BibleDataService {
  // From FREE_RESOURCES_GUIDE.md - implements UnifiedBibleDataService
  async getVerse(reference: string, version: string = 'ESV') { /* ... */ }
  async getOriginalLanguageData(reference: string) { /* ... */ }
  async getCrossReferences(reference: string) { /* ... */ }
}
\`\`\`

---

## Step 3: Create DeepSeek Service

\`\`\`typescript
// lib/services/deepseek-exegesis.ts
import { ExegeticalAnalysisSchema } from '@/lib/schemas/exegetical';

export class DeepSeekExegesisService {
  // From DEEPSEEK_EXEGESIS_GUIDE.md
  async performComprehensiveExegesis(passage: string, context?: string) {
    // Returns validated ExegeticalAnalysis
  }
  
  async performWordStudy(word: string, context: string) { /* ... */ }
  async performGrammaticalAnalysis(passage: string) { /* ... */ }
}
\`\`\`

---

## Step 4: Create Mastra Agent

\`\`\`typescript
// lib/agents/exegetical-agent.ts
import { Agent } from '@mastra/core';
import { openai } from '@ai-sdk/openai';
import { DeepSeekExegesisService } from '@/lib/services/deepseek-exegesis';
import { BibleDataService } from '@/lib/services/bible-data';

export const exegeticalAgent = new Agent({
  name: 'exegetical-research',
  instructions: `You are an exegetical research assistant. You coordinate between:
1. Free Bible APIs for data
2. DeepSeek for analysis
3. Synthesize comprehensive exegesis`,
  model: openai('gpt-4o-mini'),
  tools: [
    {
      name: 'get_bible_data',
      description: 'Fetch verse and original language data from free APIs',
      execute: async (params: { passage: string }) => {
        const service = new BibleDataService();
        const [verse, originalLang, crossRefs] = await Promise.all([
          service.getVerse(params.passage),
          service.getOriginalLanguageData(params.passage),
          service.getCrossReferences(params.passage),
        ]);
        return { verse, originalLang, crossRefs };
      },
    },
    {
      name: 'perform_deep_exegesis',
      description: 'Use DeepSeek for comprehensive exegetical analysis',
      execute: async (params: { passage: string; context?: string }) => {
        const service = new DeepSeekExegesisService();
        return await service.performComprehensiveExegesis(
          params.passage,
          params.context
        );
      },
    },
  ],
});
\`\`\`

---

## Step 5: Create API Route

\`\`\`typescript
// app/api/research/exegetical/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { exegeticalAgent } from '@/lib/agents/exegetical-agent';
import { ExegeticalAnalysisSchema } from '@/lib/schemas/exegetical';

export async function POST(req: NextRequest) {
  try {
    const { passage } = await req.json();
    
    if (!passage) {
      return NextResponse.json(
        { error: 'Passage is required' },
        { status: 400 }
      );
    }

    // Use agent to coordinate research
    const result = await exegeticalAgent.generate({
      messages: [{
        role: 'user',
        content: `Perform comprehensive exegetical analysis of ${passage}. 
        
        Steps:
        1. Get verse text and original language data
        2. Get cross-references
        3. Perform DeepSeek analysis
        4. Synthesize comprehensive exegesis`,
      }],
    });

    // Validate response
    const analysis = ExegeticalAnalysisSchema.parse(result.data || result);

    return NextResponse.json({ success: true, analysis });
  } catch (error) {
    console.error('Exegetical analysis error:', error);
    return NextResponse.json(
      { error: 'Failed to perform exegesis' },
      { status: 500 }
    );
  }
}
\`\`\`

---

## Step 6: Update React Components

### Enhance Interactive Results Panel

\`\`\`typescript
// components/interactive-results-panel.tsx
'use client'

import { useState, useEffect } from "react";
import { ExegeticalAnalysisPanel } from './exegetical-analysis-panel';

export function InteractiveResultsPanel() {
  const [selectedWord, setSelectedWord] = useState<string | null>(null);
  const [exegesis, setExegesis] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  
  // ... existing code ...

  const handlePerformExegesis = async (passage: string) => {
    setLoading(true);
    try {
      const response = await fetch('/api/research/exegetical', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passage }),
      });
      
      const data = await response.json();
      setExegesis(data.analysis);
    } catch (error) {
      console.error('Exegesis failed:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="py-24 px-4 bg-muted/30">
      {/* ... existing UI ... */}
      
      {/* Add new Exegetical Analysis section */}
      <Card className="mt-8">
        <CardHeader>
          <CardTitle>Exegetical Analysis</CardTitle>
        </CardHeader>
        <CardContent>
          <ExegeticalAnalysisPanel 
            onAnalyze={handlePerformExegesis}
            analysis={exegesis}
            loading={loading}
          />
        </CardContent>
      </Card>
    </section>
  );
}
\`\`\`

### Create New Exegetical Analysis Panel

\`\`\`typescript
// components/exegetical-analysis-panel.tsx
'use client'

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Languages, Book, History, Scale } from 'lucide-react';
import type { ExegeticalAnalysis } from '@/lib/schemas/exegetical';

interface Props {
  onAnalyze: (passage: string) => Promise<void>;
  analysis: ExegeticalAnalysis | null;
  loading: boolean;
}

export function ExegeticalAnalysisPanel({ onAnalyze, analysis, loading }: Props) {
  const [passage, setPassage] = useState('John 1:14');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onAnalyze(passage);
  };

  return (
    <div className="space-y-6">
      {/* Input Form */}
      <form onSubmit={handleSubmit} className="flex gap-4">
        <Input
          value={passage}
          onChange={(e) => setPassage(e.target.value)}
          placeholder="Enter passage (e.g., John 1:14, Romans 8:28)"
          className="flex-1"
        />
        <Button type="submit" disabled={loading}>
          {loading ? 'Analyzing...' : 'Perform Exegesis'}
        </Button>
      </form>

      {/* Loading State */}
      {loading && (
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-accent mx-auto"></div>
          <p className="mt-4 text-muted-foreground">
            Gathering data from free APIs and performing DeepSeek analysis...
          </p>
        </div>
      )}

      {/* Results */}
      {analysis && (
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Original Languages */}
          {analysis.originalLanguage.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Languages className="h-5 w-5 text-accent" />
                  Original Languages
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[400px]">
                  <div className="space-y-4">
                    {analysis.originalLanguage.map((word, idx) => (
                      <div key={idx} className="bg-muted/50 p-4 rounded-lg border">
                        <div className="flex justify-between items-start mb-2">
                          <span className="text-2xl font-semibold">{word.text}</span>
                          <span className="text-xs text-muted-foreground uppercase">
                            {word.language}
                          </span>
                        </div>
                        <p className="text-sm text-muted-foreground mb-1">
                          {word.transliteration}
                        </p>
                        <p className="text-sm mb-2">{word.definition}</p>
                        {word.strongsNumber && (
                          <p className="text-xs text-muted-foreground">
                            Strong's: {word.strongsNumber}
                          </p>
                        )}
                        {word.parsing && (
                          <div className="mt-2 flex flex-wrap gap-1">
                            {Object.entries(word.parsing).map(([key, value]) => (
                              <span
                                key={key}
                                className="text-xs bg-background px-2 py-1 rounded"
                              >
                                {key}: {value}
                              </span>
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
          <div className="space-y-6">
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
                  <p className="text-sm leading-relaxed">{analysis.grammaticalAnalysis}</p>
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
                  <p className="text-sm leading-relaxed">{analysis.theologicalSignificance}</p>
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
                  <p className="text-sm leading-relaxed">{analysis.contextualMeaning}</p>
                </CardContent>
              </Card>
            )}

            {/* Cross-References */}
            {analysis.crossReferences.length > 0 && (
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
                        <p className="text-xs text-muted-foreground mt-1">{ref.text}</p>
                        <span className="text-xs text-muted-foreground mt-1 inline-block">
                          {ref.connectionType}
                        </span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
\`\`\`

---

## Step 7: Environment Setup

\`\`\`bash
# .env.local
DEEPSEEK_API_KEY=your_deepseek_key_here

# Optional backups
ANTHROPIC_API_KEY=your_claude_key_here

# Free APIs (most don't need keys, but ESV does if you use it)
ESV_API_KEY=your_esv_key_if_using
\`\`\`

---

## Step 8: Update Hero Search

Make search route to exegetical analysis:

\`\`\`typescript
// components/hero-section.tsx
// ... existing code ...

const handleSearch = async (e: FormEvent) => {
  e.preventDefault();
  if (!query.trim()) return;

  // Navigate to search page, which will trigger exegesis
  router.push(`/search?q=${encodeURIComponent(query)}&mode=exegesis`);
};
\`\`\`

---

## Step 9: Add Search Page with Exegesis

\`\`\`typescript
// app/search/page.tsx
'use client'

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { InteractiveResultsPanel } from '@/components/interactive-results-panel';
import { ExegeticalAnalysisPanel } from '@/components/exegetical-analysis-panel';

export default function SearchPage() {
  const searchParams = useSearchParams();
  const query = searchParams.get('q') || '';
  const mode = searchParams.get('mode') || 'basic';

  return (
    <main className="min-h-screen">
      <div className="container mx-auto py-12 px-4">
        <h1 className="text-4xl font-serif mb-8">
          Research Results: {query}
        </h1>
        
        {mode === 'exegesis' && (
          <ExegeticalAnalysisPanel
            // Pass props for handling analysis
          />
        )}
        
        <InteractiveResultsPanel />
      </div>
    </main>
  );
}
\`\`\`

---

## Complete Flow

1. **User searches** → Hero section
2. **Navigates to search page** → `/search?q=John1:14`
3. **Click "Perform Exegesis"** → Calls `/api/research/exegetical`
4. **Agent orchestrates**:
   - Fetches verse from free Bible API
   - Gets original language data from STEP Bible
   - Gets cross-references from Open Bible
   - Requests DeepSeek analysis
5. **Results displayed** → Beautiful UI with exegetical insights

---

## Cost Estimate

**Per Exegetical Analysis**:
- Bible APIs: **$0** (free)
- DeepSeek: ~$0.01-0.02 (very affordable)
- **Total: ~$0.02 per comprehensive analysis**

**Monthly Estimate** (1000 analyses): **$20**

---

## Next Enhancements

1. **Caching**: Cache common passages
2. **Streaming**: Stream DeepSeek responses
3. **Batch Analysis**: Analyze multiple passages together
4. **Historical Integration**: Add CCEL commentary snippets
5. **Comparative Analysis**: Compare different passages/themes

---

## Testing Checklist

- [ ] Free APIs return data
- [ ] DeepSeek service connects
- [ ] Agent orchestrates correctly
- [ ] API route validates and returns
- [ ] React components display results
- [ ] Error handling works
- [ ] Loading states show
- [ ] Type safety maintained

---

This transforms your UI into a genuine exegetical research platform! 🎉
