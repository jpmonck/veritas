# Starter Example: Simple Research Orchestrator

Here's a minimal example to get you started with your first Mastra agent.

## 1. Basic Mastra Setup

Create `agents/index.ts`:

\`\`\`typescript
import { Mastra } from '@mastra/core';
import { orchestratorAgent } from './orchestrator';

export const mastra = new Mastra({
  agents: {
    orchestrator: orchestratorAgent,
  },
});

// Export for use in API routes
export default mastra;
\`\`\`

## 2. Simple Orchestrator Agent

Create `agents/orchestrator/index.ts`:

\`\`\`typescript
import { Agent } from '@mastra/core';
import { openai } from '@ai-sdk/openai';
// or: import { anthropic } from '@ai-sdk/anthropic';

export const orchestratorAgent = new Agent({
  name: 'research-orchestrator',
  instructions: `You are a theological research assistant for "Veritas Ex Omnia."
    
Your role is to:
1. Understand user research queries
2. Identify what type of research is needed (exegetical, historical, systematic, lexical)
3. Provide helpful initial responses and suggest research pathways

You serve theologians, pastors, and students seeking to uncover foundational truth from interconnected sources.
Be respectful of different theological traditions and provide balanced, scholarly assistance.`,
  model: openai('gpt-4o-mini'), // or anthropic('claude-3-5-sonnet-20241022')
});
\`\`\`

## 3. Next.js API Route

Create `app/api/research/route.ts`:

\`\`\`typescript
import { mastra } from '@/agents';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const { query } = await req.json();
    
    if (!query) {
      return NextResponse.json(
        { error: 'Query is required' },
        { status: 400 }
      );
    }

    // Run the orchestrator agent
    const result = await mastra.agents.orchestrator.generate({
      messages: [
        {
          role: 'user',
          content: query,
        },
      ],
    });

    return NextResponse.json({
      response: result.text,
      query,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Research API error:', error);
    return NextResponse.json(
      { error: 'Failed to process research query' },
      { status: 500 }
    );
  }
}
\`\`\`

## 4. Connect to UI

Update `components/hero-section.tsx`:

\`\`\`typescript
'use client'

import { useState } from 'react'
import { Search } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"

export function HeroSection() {
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!query.trim()) return

    setLoading(true)
    try {
      const response = await fetch('/api/research', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query }),
      })
      
      const data = await response.json()
      console.log('Research results:', data)
      // TODO: Handle results (navigate to results view, update state, etc.)
    } catch (error) {
      console.error('Search error:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="relative min-h-[85vh] flex items-center justify-center px-4 py-20 texture-paper">
      {/* ... existing code ... */}
      <form onSubmit={handleSearch}>
        <div className="relative flex items-center gap-2 bg-card border-2 border-border rounded-lg p-2 shadow-lg glow-gold">
          <Search className="ml-3 h-5 w-5 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Search across Scripture, creeds, commentaries, and history..."
            className="flex-1 border-0 bg-transparent text-base focus-visible:ring-0 focus-visible:ring-offset-0 placeholder:text-muted-foreground/60"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            disabled={loading}
          />
          <Button 
            type="submit"
            size="lg" 
            className="bg-primary hover:bg-primary/90 text-primary-foreground font-medium"
            disabled={loading}
          >
            {loading ? 'Searching...' : 'Search'}
          </Button>
        </div>
      </form>
      {/* ... rest of code ... */}
    </section>
  )
}
\`\`\`

## 5. Environment Variables

Create `.env.local`:

\`\`\`env
DEEPSEEK_API_KEY=sk-your-key-here
# or
ANTHROPIC_API_KEY=sk-ant-your-key-here
\`\`\`

## Testing

1. Start your dev server: `npm run dev`
2. Type a query in the search bar (e.g., "What does John 1:14 mean?")
3. Check the browser console for the response
4. Check the server logs for agent execution details

## Next Steps

- Add tools to the agent (Bible lookup, cross-reference finder)
- Create specialized agents (exegetical, historical, etc.)
- Add memory/context to agents
- Implement result streaming for better UX
- Add error handling and user feedback
