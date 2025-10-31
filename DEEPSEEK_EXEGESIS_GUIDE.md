# DeepSeek Exegetical Analysis Integration Guide

## Why DeepSeek for Theological Research?

**DeepSeek** is perfectly suited for exegetical analysis:
- **Affordable**: $0.14 per 1M tokens (much cheaper than GPT-4)
- **High Quality**: Excellent for analytical, scholarly tasks
- **Long Context**: Can process entire chapters for comprehensive analysis
- **Fast**: Quick response times
- **Reliable**: Consistent performance

---

## DeepSeek Integration Architecture

### 1. DeepSeek Service Layer

\`\`\`typescript
// lib/services/deepseek-exegesis.ts
import { z } from 'zod';
import { ExegeticalAnalysisSchema } from '@/lib/schemas/theological';

export class DeepSeekExegesisService {
  private apiKey: string;
  private baseURL = 'https://api.deepseek.com/v1';
  
  constructor() {
    this.apiKey = process.env.DEEPSEEK_API_KEY || '';
    if (!this.apiKey) {
      console.warn('DeepSeek API key not found. Some features will be unavailable.');
    }
  }

  async performComprehensiveExegesis(
    passage: string,
    context?: string
  ): Promise<z.infer<typeof ExegeticalAnalysisSchema>> {
    const prompt = this.buildComprehensivePrompt(passage, context);
    const response = await this.callDeepSeek(prompt, {
      temperature: 0.3, // Lower for more consistent, scholarly analysis
      max_tokens: 4000,
      systemPrompt: this.getSystemPrompt(),
    });

    return this.parseAndValidateResponse(response, passage);
  }

  async performWordStudy(word: string, context: string): Promise<any> {
    const prompt = this.buildWordStudyPrompt(word, context);
    const response = await this.callDeepSeek(prompt, {
      temperature: 0.2, // Very precise for word studies
      max_tokens: 2000,
    });

    return this.parseWordStudyResponse(response);
  }

  async performGrammaticalAnalysis(passage: string): Promise<string> {
    const prompt = `Analyze the grammatical structure of ${passage} in the original language. 
    Include: syntax, sentence structure, clause relationships, and grammatical nuances.`;
    
    const response = await this.callDeepSeek(prompt, {
      temperature: 0.2,
      max_tokens: 1500,
    });

    return response;
  }

  private async callDeepSeek(
    userPrompt: string,
    options: {
      temperature?: number;
      max_tokens?: number;
      systemPrompt?: string;
    } = {}
  ): Promise<string> {
    const response = await fetch(`${this.baseURL}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify({
        model: 'deepseek-chat',
        messages: [
          ...(options.systemPrompt ? [{
            role: 'system' as const,
            content: options.systemPrompt,
          }] : []),
          {
            role: 'user' as const,
            content: userPrompt,
          },
        ],
        temperature: options.temperature ?? 0.7,
        max_tokens: options.max_tokens ?? 2000,
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`DeepSeek API error: ${error}`);
    }

    const data = await response.json();
    return data.choices[0]?.message?.content || '';
  }

  private getSystemPrompt(): string {
    return `You are an expert biblical scholar specializing in exegetical analysis. Your role is to:

1. **Linguistic Precision**: Analyze original languages (Greek, Hebrew, Aramaic) with scholarly accuracy
2. **Grammatical Depth**: Provide detailed grammatical analysis including syntax, morphology, and semantics
3. **Historical Context**: Consider historical, cultural, and literary context
4. **Theological Insight**: Draw out doctrinal and theological significance while remaining objective
5. **Academic Rigor**: Use scholarly language and cite when appropriate
6. **Accessibility**: Make complex concepts understandable without oversimplifying

Always:
- Distinguish between exegetical fact and interpretive possibility
- Present multiple perspectives where legitimate differences exist
- Ground analysis in original language data
- Connect to broader biblical and theological themes

Never:
- Speculate beyond scholarly consensus without noting it
- Impose theological bias on exegetical analysis
- Overstate certainty where legitimate debate exists`;
  }

  private buildComprehensivePrompt(passage: string, context?: string): string {
    return `Perform a comprehensive exegetical analysis of ${passage}.

${context ? `CONTEXT: ${context}` : ''}

Provide analysis in the following JSON structure:

{
  "originalLanguage": [
    {
      "word": "Greek/Hebrew text",
      "transliteration": "transliterated form",
      "language": "greek|hebrew|aramaic",
      "parsing": {
        "tense": "present|aorist|etc",
        "voice": "active|passive|middle",
        "mood": "indicative|subjunctive|etc",
        "case": "nominative|genitive|etc",
        "gender": "masculine|feminine|neuter",
        "number": "singular|plural",
        "person": "first|second|third"
      },
      "strongsNumber": "G#### or H####",
      "definition": "primary definition and semantic range"
    }
  ],
  "grammaticalAnalysis": "Detailed analysis of sentence structure, syntax, clause relationships",
  "semanticDomain": "Key semantic domains and word field relationships",
  "contextualMeaning": "Meaning within immediate and broader literary context",
  "historicalContext": "Historical and cultural background",
  "theologicalSignificance": "Doctrinal and theological implications",
  "crossReferences": ["related passages"],
  "recommendedCommentaries": ["scholarly works for further study"],
  "interpretiveNotes": "Important interpretive considerations and scholarly debates"
}`;
  }

  private buildWordStudyPrompt(word: string, context: string): string {
    return `Perform a detailed word study of "${word}" in the context of ${context}.

Analyze:
1. Original language forms and occurrences
2. Semantic range and usage patterns
3. Grammatical functions in this context
4. Theological significance
5. Cross-references where this word appears with similar meaning
6. Key scholarly insights

Provide comprehensive analysis suitable for exegetical research.`;
  }

  private parseAndValidateResponse(
    response: string,
    passage: string
  ): z.infer<typeof ExegeticalAnalysisSchema> {
    try {
      // Try to extract JSON from response
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        return ExegeticalAnalysisSchema.parse({
          ...parsed,
          passage,
        });
      }

      // Fallback: Parse structured text
      return this.parseStructuredText(response, passage);
    } catch (error) {
      console.error('Error parsing DeepSeek response:', error);
      return this.createFallbackAnalysis(passage);
    }
  }

  private parseStructuredText(text: string, passage: string) {
    // Extract sections from structured text response
    const sections = {
      grammaticalAnalysis: this.extractSection(text, 'Grammatical Analysis', 'Semantic'),
      semanticDomain: this.extractSection(text, 'Semantic Domain', 'Contextual'),
      contextualMeaning: this.extractSection(text, 'Contextual Meaning', 'Theological'),
      theologicalSignificance: this.extractSection(text, 'Theological Significance', 'Cross'),
    };

    return ExegeticalAnalysisSchema.parse({
      passage,
      originalLanguage: [],
      grammaticalAnalysis: sections.grammaticalAnalysis || text.substring(0, 500),
      semanticDomain: sections.semanticDomain || '',
      contextualMeaning: sections.contextualMeaning || '',
      theologicalSignificance: sections.theologicalSignificance || '',
      crossReferences: [],
      recommendedCommentaries: [],
    });
  }

  private extractSection(text: string, startMarker: string, endMarker: string): string {
    const startIndex = text.indexOf(startMarker);
    if (startIndex === -1) return '';

    const endIndex = text.indexOf(endMarker, startIndex);
    const sectionText = endIndex !== -1
      ? text.substring(startIndex + startMarker.length, endIndex)
      : text.substring(startIndex + startMarker.length);

    return sectionText.trim();
  }

  private createFallbackAnalysis(passage: string) {
    return ExegeticalAnalysisSchema.parse({
      passage,
      originalLanguage: [],
      grammaticalAnalysis: 'Analysis in progress...',
      semanticDomain: '',
      contextualMeaning: '',
      theologicalSignificance: '',
      crossReferences: [],
      recommendedCommentaries: [],
    });
  }

  private parseWordStudyResponse(response: string): any {
    // Parse word study response
    // Similar parsing logic tailored for word studies
    return {
      analysis: response,
      parsed: this.parseStructuredText(response, ''),
    };
  }
}
\`\`\`

---

## 2. Multi-Agent Exegesis Orchestration

Combine DeepSeek with data from free APIs:

\`\`\`typescript
// lib/agents/exegetical-orchestrator.ts
import { Agent } from '@mastra/core';
import { openai } from '@ai-sdk/openai';
import { DeepSeekExegesisService } from '@/lib/services/deepseek-exegesis';
import { UnifiedBibleDataService } from '@/lib/services/bible-data-service';

export class ExegeticalOrchestrator {
  private deepSeekService: DeepSeekExegesisService;
  private bibleService: UnifiedBibleDataService;
  private agent: Agent;

  constructor() {
    this.deepSeekService = new DeepSeekExegesisService();
    this.bibleService = new UnifiedBibleDataService();
    
    this.agent = new Agent({
      name: 'exegetical-orchestrator',
      instructions: `Coordinate exegetical research by:
1. Gathering data from multiple free Bible APIs
2. Requesting DeepSeek analysis
3. Synthesizing results into comprehensive exegesis`,
      model: openai('gpt-4o-mini'), // Small orchestrator, DeepSeek does heavy lifting
      tools: [
        {
          name: 'gather_original_language_data',
          execute: async (params: { passage: string }) => {
            return await this.bibleService.getOriginalLanguageData(params.passage);
          },
        },
        {
          name: 'perform_deep_exegesis',
          execute: async (params: { passage: string; context?: string }) => {
            return await this.deepSeekService.performComprehensiveExegesis(
              params.passage,
              params.context
            );
          },
        },
        {
          name: 'get_cross_references',
          execute: async (params: { passage: string }) => {
            return await this.bibleService.getCrossReferences(params.passage);
          },
        },
      ],
    });
  }

  async performExegesis(passage: string): Promise<any> {
    // 1. Gather data from free APIs in parallel
    const [verseData, originalLang, crossRefs] = await Promise.all([
      this.bibleService.getVerse(passage),
      this.bibleService.getOriginalLanguageData(passage),
      this.bibleService.getCrossReferences(passage),
    ]);

    // 2. Prepare context for DeepSeek
    const context = `Translation: ${verseData.text}\nOriginal Language Words: ${JSON.stringify(originalLang)}\nCross-References: ${crossRefs.map((ref: any) => ref.reference).join(', ')}`;

    // 3. Get DeepSeek analysis
    const deepSeekAnalysis = await this.deepSeekService.performComprehensiveExegesis(
      passage,
      context
    );

    // 4. Synthesize results
    return {
      passage,
      verse: verseData,
      originalLanguage: originalLang,
      crossReferences: crossRefs,
      deepSeekAnalysis,
      synthesized: {
        ...deepSeekAnalysis,
        originalLanguageData: originalLang, // Enhance with API data
        crossReferences: crossRefs, // Add API cross-refs
      },
    };
  }
}
\`\`\`

---

## 3. Specialized DeepSeek Analysis Types

### A. Comparative Analysis

\`\`\`typescript
async performComparativeAnalysis(
  passages: string[],
  focus: 'thematic' | 'linguistic' | 'theological'
): Promise<string> {
  const prompt = `Compare these passages: ${passages.join(', ')}.

Focus: ${focus}

Analyze:
- Similarities and differences
- Linguistic connections
- Thematic development
- Theological progression`;

  return await this.callDeepSeek(prompt, {
    temperature: 0.3,
    max_tokens: 3000,
  });
}
\`\`\`

### B. Historical Development Analysis

\`\`\`typescript
async analyzeHistoricalDevelopment(
  theme: string,
  passages: string[]
): Promise<string> {
  const prompt = `Trace the development of the theme "${theme}" through these passages: ${passages.join(', ')}.

Analyze:
1. Initial presentation
2. Development and refinement
3. Culmination or fulfillment
4. Theological significance of the progression`;

  return await this.callDeepSeek(prompt, {
    temperature: 0.3,
    max_tokens: 3000,
  });
}
\`\`\`

### C. Syntactical Flow Analysis

\`\`\`typescript
async analyzeSyntacticalFlow(
  passage: string,
  originalLanguage: 'greek' | 'hebrew'
): Promise<string> {
  const prompt = `Analyze the syntactical flow and structure of ${passage} in ${originalLanguage}.

Focus on:
- Main clauses and subordinate clauses
- Grammatical relationships
- Emphasis and word order
- Rhetorical structure
- How syntax affects meaning`;

  return await this.callDeepSeek(prompt, {
    temperature: 0.2, // Very precise for syntax
    max_tokens: 2000,
  });
}
\`\`\`

---

## 4. React Integration

\`\`\`typescript
// app/api/exegesis/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { ExegeticalOrchestrator } from '@/lib/agents/exegetical-orchestrator';
import { ResearchQuerySchema } from '@/lib/schemas/theological';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { passage, analysisType } = ResearchQuerySchema.parse(body);

    const orchestrator = new ExegeticalOrchestrator();
    const result = await orchestrator.performExegesis(passage);

    return NextResponse.json({ success: true, data: result });
  } catch (error) {
    console.error('Exegesis error:', error);
    return NextResponse.json(
      { error: 'Failed to perform exegesis' },
      { status: 500 }
    );
  }
}
\`\`\`

\`\`\`typescript
// components/exegetical-analysis-panel.tsx
'use client'

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export function ExegeticalAnalysisPanel() {
  const [passage, setPassage] = useState('John 1:1');
  const [analysis, setAnalysis] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const handleAnalyze = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/exegesis', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passage, analysisType: 'comprehensive' }),
      });
      
      const data = await response.json();
      setAnalysis(data.data);
    } catch (error) {
      console.error('Analysis failed:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex gap-4">
        <Input
          value={passage}
          onChange={(e) => setPassage(e.target.value)}
          placeholder="Enter passage (e.g., John 1:1)"
        />
        <Button onClick={handleAnalyze} disabled={loading}>
          {loading ? 'Analyzing...' : 'Perform Exegesis'}
        </Button>
      </div>

      {loading && (
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-accent mx-auto"></div>
          <p className="mt-4 text-muted-foreground">
            DeepSeek is performing comprehensive exegetical analysis...
          </p>
        </div>
      )}

      {analysis && (
        <div className="space-y-6">
          {/* Display analysis results */}
          <div>
            <h3 className="text-xl font-serif mb-3">Theological Significance</h3>
            <div className="bg-card p-4 rounded-lg border">
              <p>{analysis.deepSeekAnalysis.theologicalSignificance}</p>
            </div>
          </div>
          
          {/* More sections... */}
        </div>
      )}
    </div>
  );
}
\`\`\`

---

## 5. Cost Optimization

### Streaming Responses
\`\`\`typescript
// Stream DeepSeek responses to save tokens on user abandons
async streamExegesis(passage: string) {
  // Use streaming API
  // User can stop if not needed
  // Only charge for tokens used
}
\`\`\`

### Caching Strategy
\`\`\`typescript
// Cache common passages
const cache = new Map<string, ExegeticalAnalysis>();

async performExegesis(passage: string) {
  const cached = cache.get(passage);
  if (cached) return cached;
  
  const analysis = await this.deepSeekService.performComprehensiveExegesis(passage);
  cache.set(passage, analysis);
  return analysis;
}
\`\`\`

### Batch Processing
\`\`\`typescript
// Process multiple passages in one call
async batchExegesis(passages: string[]) {
  const prompt = `Analyze these passages together: ${passages.join(', ')}`;
  // Single DeepSeek call for multiple passages
  // More efficient than individual calls
}
\`\`\`

---

## 6. Quality Assurance

### Response Validation
\`\`\`typescript
// Always validate DeepSeek responses with Zod
const validated = ExegeticalAnalysisSchema.parse(deepSeekResponse);
\`\`\`

### Multi-Model Verification (Optional)
\`\`\`typescript
// Compare DeepSeek with Claude for critical analysis
const [deepSeekResult, claudeResult] = await Promise.all([
  deepSeekService.analyze(passage),
  claudeService.analyze(passage),
]);

// Check for consistency
// If divergent, flag for review
\`\`\`

---

This architecture transforms Veritas Ex Omnia into a genuine exegetical research platform powered by affordable, high-quality AI analysis combined with free biblical data sources!
