# Veritas Ex Omnia - Architecture Ideas

## Hybrid Architecture: React UI + Mastra Agents + Zod Validation

Since you have a beautiful Next.js/React UI already built, we'll enhance it with Mastra agents while maintaining type safety through Zod schemas. This gives you the best of both worlds.

---

## 1. Data Layer with Zod Schemas

Create shared type-safe schemas that both your React components and Mastra agents use:

\`\`\`typescript
// lib/schemas/theological.ts
import { z } from 'zod';

// Search & Query Schemas
export const SearchQuerySchema = z.object({
  query: z.string().min(1).max(500),
  filters: z.object({
    sources: z.array(z.enum(['scripture', 'historical', 'systematic', 'lexical'])).optional(),
    timePeriod: z.enum(['early-church', 'medieval', 'reformation', 'modern']).optional(),
    tradition: z.enum(['catholic', 'orthodox', 'protestant', 'all']).optional(),
  }).optional(),
});

export type SearchQuery = z.infer<typeof SearchQuerySchema>;

// Biblical Text Schemas
export const VerseReferenceSchema = z.object({
  book: z.string(),
  chapter: z.number().int().positive(),
  verse: z.number().int().positive(),
  endVerse: z.number().int().positive().optional(), // For verse ranges
});

export const BiblicalTextSchema = z.object({
  reference: z.string(), // e.g., "John 1:14"
  text: z.string(),
  version: z.enum(['ESV', 'NIV', 'KJV', 'NASB', 'Greek', 'Hebrew']),
  language: z.enum(['original', 'translation']),
  context: z.object({
    book: z.string(),
    chapter: z.number(),
    surroundingVerses: z.string().optional(),
  }).optional(),
});

export type BiblicalText = z.infer<typeof BiblicalTextSchema>;

// Lexical Analysis Schemas
export const LexicalWordSchema = z.object({
  word: z.string(),
  originalLanguage: z.enum(['greek', 'hebrew', 'aramaic']),
  transliteration: z.string(),
  strongsNumber: z.string().optional(), // e.g., "G3056"
  definition: z.string(),
  semanticRange: z.array(z.string()), // Different meanings/uses
  usageFrequency: z.object({
    total: z.number(),
    inNewTestament: z.number().optional(),
    inOldTestament: z.number().optional(),
  }).optional(),
});

export type LexicalWord = z.infer<typeof LexicalWordSchema>;

// Commentary Schemas
export const CommentarySnippetSchema = z.object({
  text: z.string(),
  author: z.string(),
  work: z.string(),
  century: z.number().int().min(1).max(21),
  era: z.enum(['early-church', 'medieval', 'reformation', 'modern']),
  reference: z.string().optional(), // Original source reference
  relevanceScore: z.number().min(0).max(1).optional(),
});

export type CommentarySnippet = z.infer<typeof CommentarySnippetSchema>;

// Cross-Reference Schemas
export const CrossReferenceSchema = z.object({
  reference: z.string(),
  text: z.string(),
  connectionType: z.enum([
    'direct-quote',
    'allusion',
    'thematic',
    'parallel',
    'fulfillment',
  ]),
  strength: z.enum(['strong', 'moderate', 'weak']),
});

export type CrossReference = z.infer<typeof CrossReferenceSchema>;

// Research Context Schema (Main State)
export const ResearchContextSchema = z.object({
  activeText: BiblicalTextSchema,
  activeWord: z.string().optional(),
  lexicalData: LexicalWordSchema.optional(),
  crossReferences: z.array(CrossReferenceSchema).optional(),
  commentaries: z.array(CommentarySnippetSchema).optional(),
  historicalContext: z.object({
    timeline: z.array(z.object({
      era: z.string(),
      events: z.array(z.string()),
      voices: z.array(CommentarySnippetSchema),
    })).optional(),
  }).optional(),
  systematicConnections: z.object({
    themes: z.array(z.string()),
    categories: z.array(z.string()), // e.g., ["Christology", "Theology Proper"]
    relatedPassages: z.array(CrossReferenceSchema),
  }).optional(),
  researchSessionId: z.string().uuid().optional(),
});

export type ResearchContext = z.infer<typeof ResearchContextSchema>;

// Agent Response Schemas
export const AgentResponseSchema = z.object({
  success: z.boolean(),
  data: z.any(), // Flexible based on agent
  confidence: z.number().min(0).max(1).optional(),
  sources: z.array(z.string()).optional(),
  timestamp: z.string().datetime(),
});

export type AgentResponse = z.infer<typeof AgentResponseSchema>;

// Research Journey Schema
export const ResearchJourneyStepSchema = z.object({
  step: z.number().int().positive(),
  node: z.string(),
  type: z.enum(['scripture', 'historical-theology', 'creed', 'systematic', 'commentary']),
  connection: z.string(),
  content: z.string(),
  references: z.array(z.string()).optional(),
});

export const ResearchJourneySchema = z.object({
  id: z.string().uuid(),
  title: z.string(),
  startingPoint: z.string(),
  steps: z.array(ResearchJourneyStepSchema),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

export type ResearchJourney = z.infer<typeof ResearchJourneySchema>;
\`\`\`

---

## 2. Type-Safe Agent Tools

Define tools that Mastra agents can use, with Zod validation:

\`\`\`typescript
// lib/agents/tools/bible-tools.ts
import { z } from 'zod';
import { VerseReferenceSchema, BiblicalTextSchema } from '@/lib/schemas/theological';

export const getVerseTool = {
  name: 'get_verse',
  description: 'Retrieve a Bible verse by reference',
  parameters: z.object({
    reference: z.string(), // "John 1:14"
    version: z.enum(['ESV', 'NIV', 'KJV', 'NASB']).default('ESV'),
    includeContext: z.boolean().default(false), // Include surrounding verses
  }),
  execute: async (params: z.infer<typeof getVerseTool.parameters>) => {
    // Your Bible API integration here
    // Returns BiblicalTextSchema
  },
};

export const findCrossReferencesTool = {
  name: 'find_cross_references',
  description: 'Find cross-references for a given verse',
  parameters: z.object({
    reference: z.string(),
    connectionType: z.enum(['all', 'direct-quote', 'thematic', 'parallel']).default('all'),
    limit: z.number().int().positive().max(20).default(10),
  }),
  execute: async (params) => {
    // Returns array of CrossReferenceSchema
  },
};

export const lookupLexicalDataTool = {
  name: 'lookup_lexical_data',
  description: 'Look up original language word data',
  parameters: z.object({
    word: z.string(),
    language: z.enum(['greek', 'hebrew', 'aramaic']),
    verse: z.string().optional(), // Context helps disambiguate
  }),
  execute: async (params) => {
    // Returns LexicalWordSchema
  },
};
\`\`\`

---

## 3. State Management Strategies

### Option A: React Context + Zod Validation

\`\`\`typescript
// contexts/ResearchContext.tsx
'use client'

import { createContext, useContext, useState, useCallback } from 'react';
import { ResearchContextSchema, type ResearchContext } from '@/lib/schemas/theological';

interface ResearchContextType {
  context: ResearchContext | null;
  setContext: (context: ResearchContext) => void;
  updateContext: (updates: Partial<ResearchContext>) => void;
  clearContext: () => void;
}

const ResearchContext = createContext<ResearchContextType | null>(null);

export function ResearchProvider({ children }: { children: React.ReactNode }) {
  const [context, setContextState] = useState<ResearchContext | null>(null);

  const setContext = useCallback((newContext: ResearchContext) => {
    // Validate with Zod
    const validated = ResearchContextSchema.parse(newContext);
    setContextState(validated);
  }, []);

  const updateContext = useCallback((updates: Partial<ResearchContext>) => {
    if (!context) return;
    const updated = { ...context, ...updates };
    const validated = ResearchContextSchema.parse(updated);
    setContextState(validated);
  }, [context]);

  const clearContext = useCallback(() => {
    setContextState(null);
  }, []);

  return (
    <ResearchContext.Provider value={{ context, setContext, updateContext, clearContext }}>
      {children}
    </ResearchContext.Provider>
  );
}

export function useResearch() {
  const context = useContext(ResearchContext);
  if (!context) throw new Error('useResearch must be used within ResearchProvider');
  return context;
}
\`\`\`

### Option B: Mastra Memory + React State Sync

\`\`\`typescript
// lib/agents/memory/research-memory.ts
import { Memory } from '@mastra/core';

export const researchMemory = new Memory({
  // Stores research sessions
  // Can sync with React state
});

// In your React component:
const syncWithMastraMemory = async (researchContext: ResearchContext) => {
  await researchMemory.set('current-research', researchContext);
};
\`\`\`

---

## 4. API Routes with Zod Validation

\`\`\`typescript
// app/api/research/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { SearchQuerySchema } from '@/lib/schemas/theological';
import { mastra } from '@/agents';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    
    // Validate input with Zod
    const validatedQuery = SearchQuerySchema.parse(body);
    
    // Run orchestrator agent
    const result = await mastra.agents.orchestrator.generate({
      messages: [
        {
          role: 'user',
          content: validatedQuery.query,
        },
      ],
    });

    // Validate agent response matches expected schema
    const response = AgentResponseSchema.parse({
      success: true,
      data: result,
      timestamp: new Date().toISOString(),
    });

    return NextResponse.json(response);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid request', details: error.errors },
        { status: 400 }
      );
    }
    
    return NextResponse.json(
      { error: 'Failed to process research query' },
      { status: 500 }
    );
  }
}
\`\`\`

---

## 5. React Component Integration

Update your existing React components to use type-safe schemas:

\`\`\`typescript
// components/interactive-results-panel.tsx (enhanced)
'use client'

import { useState, useEffect } from 'react';
import { useResearch } from '@/contexts/ResearchContext';
import { LexicalWordSchema, CrossReferenceSchema, CommentarySnippetSchema } from '@/lib/schemas/theological';
import type { LexicalWord, CrossReference, CommentarySnippet } from '@/lib/schemas/theological';

export function InteractiveResultsPanel() {
  const { context, updateContext } = useResearch();
  const [loading, setLoading] = useState(false);

  const handleWordClick = async (word: string, verse: string) => {
    setLoading(true);
    try {
      // Call lexical agent
      const response = await fetch('/api/research/lexical', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ word, verse }),
      });
      
      const data = await response.json();
      
      // Zod validates the response
      const lexicalData = LexicalWordSchema.parse(data.lexicalData);
      const crossRefs = data.crossReferences?.map((ref: unknown) => 
        CrossReferenceSchema.parse(ref)
      ) || [];
      const commentaries = data.commentaries?.map((comm: unknown) =>
        CommentarySnippetSchema.parse(comm)
      ) || [];

      // Update context with validated data
      updateContext({
        activeWord: word,
        lexicalData,
        crossReferences: crossRefs,
        commentaries,
      });
    } catch (error) {
      console.error('Failed to fetch lexical data:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="py-24 px-4 bg-muted/30">
      {/* Your existing UI, now with type-safe data */}
      {context?.lexicalData && (
        <div>
          <h4>Lexical Data for "{context.activeWord}"</h4>
          <p>{context.lexicalData.word} - {context.lexicalData.definition}</p>
        </div>
      )}
      {/* ... */}
    </section>
  );
}
\`\`\`

---

## 6. Agent-to-Agent Communication with Type Safety

\`\`\`typescript
// lib/agents/orchestrator/index.ts
import { Agent } from '@mastra/core';
import { openai } from '@ai-sdk/openai';
import { SearchQuerySchema, ResearchContextSchema } from '@/lib/schemas/theological';
import { exegeticalAgent } from '../exegetical';
import { historicalAgent } from '../historical';

export const orchestratorAgent = new Agent({
  name: 'research-orchestrator',
  instructions: `You coordinate theological research by:
1. Analyzing user queries to determine research type
2. Dispatching to specialized agents (exegetical, historical, systematic)
3. Synthesizing results into coherent research context`,
  model: openai('gpt-4o-mini'),
  tools: [
    {
      name: 'dispatch_to_exegetical',
      description: 'Send research task to exegetical agent',
      execute: async (params: { query: string; reference?: string }) => {
        // Validate input
        const validated = z.object({
          query: z.string(),
          reference: z.string().optional(),
        }).parse(params);
        
        // Call exegetical agent
        const result = await exegeticalAgent.generate({
          messages: [{ role: 'user', content: validated.query }],
        });
        
        // Validate and return
        return ResearchContextSchema.partial().parse(result);
      },
    },
    // More dispatch tools...
  ],
});
\`\`\`

---

## 7. Data Source Integration Patterns

### Pattern 1: Static/Pre-processed Data (Fast)
\`\`\`typescript
// lib/data/static-bible-data.ts
import { BiblicalTextSchema } from '@/lib/schemas/theological';

// Pre-processed verse data (could be from a database or file)
const verseCache = new Map<string, z.infer<typeof BiblicalTextSchema>>();

export async function getVerse(reference: string): Promise<BiblicalText> {
  const cached = verseCache.get(reference);
  if (cached) return BiblicalTextSchema.parse(cached);
  
  // Fetch from API if not cached
  const verse = await fetchVerseFromAPI(reference);
  const validated = BiblicalTextSchema.parse(verse);
  verseCache.set(reference, validated);
  return validated;
}
\`\`\`

### Pattern 2: API Integration with Validation
\`\`\`typescript
// lib/data/bible-api.ts
export async function fetchVerse(reference: string, version: string) {
  const response = await fetch(`https://api.bibleapi.com/verse/${reference}?version=${version}`);
  const data = await response.json();
  
  // Always validate API responses
  return BiblicalTextSchema.parse(data);
}
\`\`\`

### Pattern 3: RAG System with Vector Search
\`\`\`typescript
// lib/agents/rag/theological-rag.ts
import { createRetrievalChain } from '@mastra/core';

export const theologicalRAG = createRetrievalChain({
  // Vector database with theological corpus
  // Returns relevant passages with source attribution
});
\`\`\`

---

## 8. Caching & Performance Strategy

\`\`\`typescript
// lib/cache/research-cache.ts
import { ResearchContextSchema } from '@/lib/schemas/theological';

// Cache frequently accessed data
const cache = new Map<string, {
  data: z.infer<typeof ResearchContextSchema>;
  timestamp: number;
}>();

export function getCachedResearch(key: string, ttl = 3600000) {
  const cached = cache.get(key);
  if (!cached) return null;
  
  const age = Date.now() - cached.timestamp;
  if (age > ttl) {
    cache.delete(key);
    return null;
  }
  
  // Re-validate on retrieval
  return ResearchContextSchema.parse(cached.data);
}

export function setCachedResearch(key: string, data: z.infer<typeof ResearchContextSchema>) {
  const validated = ResearchContextSchema.parse(data);
  cache.set(key, {
    data: validated,
    timestamp: Date.now(),
  });
}
\`\`\`

---

## 9. Error Handling with Zod

\`\`\`typescript
// lib/utils/agent-error-handler.ts
import { z } from 'zod';

export function handleAgentError(error: unknown): { error: string; status: number } {
  if (error instanceof z.ZodError) {
    return {
      error: 'Data validation failed',
      status: 400,
      details: error.errors, // Log but don't expose to user
    };
  }
  
  // Handle other errors...
  return {
    error: 'An unexpected error occurred',
    status: 500,
  };
}
\`\`\`

---

## 10. Testing with Zod Schemas

\`\`\`typescript
// __tests__/agents/orchestrator.test.ts
import { SearchQuerySchema } from '@/lib/schemas/theological';

test('orchestrator validates search queries', () => {
  const validQuery = { query: 'John 1:14' };
  expect(SearchQuerySchema.parse(validQuery)).toEqual(validQuery);
  
  const invalidQuery = { query: '' };
  expect(() => SearchQuerySchema.parse(invalidQuery)).toThrow();
});
\`\`\`

---

## Benefits of This Architecture

1. **Type Safety End-to-End**: From API input → Agent processing → React UI
2. **Runtime Validation**: Zod catches errors before they hit production
3. **Developer Experience**: Autocomplete and type checking in IDE
4. **Maintainability**: Changes to schemas propagate via TypeScript
5. **Documentation**: Zod schemas serve as living documentation
6. **Testing**: Easy to generate test data and validate responses

---

## Next Steps

1. Create the Zod schemas in `lib/schemas/theological.ts`
2. Set up React Context for state management
3. Create type-safe API routes
4. Build agents with validated tools
5. Connect React components to agents via API routes
6. Add caching layer for performance

This hybrid approach gives you the beautiful React UI you already have, enhanced with type-safe, agent-powered intelligence!
