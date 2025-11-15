# Agents Playbook

This guide consolidates the scattered notes from `agents/README.md` and `STARTER_EXAMPLE.md` into one reference for building and operating Mastra agents inside Veritas.

## Directory Overview

```
agents/
  core.ts                   # Mastra instance + registry helpers
  index.ts                  # Legacy compatibility shim and exports
  adaptation/               # Content transformation agents/workflows
  theologians/              # Persona registry and prompt helpers
  utils/                    # Shared tool definitions
  workflows/                # Workflow definitions (commentary, adaptation, etc.)
```

## Getting Started

1. Review `agents/core.ts` to see how Mastra is initialised and how the legacy runtime wires agents + workflows together.
2. Add or edit agents under `agents/theologians` (personas) or `agents/adaptation` (content adapters). Use `defineAgent` from `@/agents/core`.
3. Register workflows in `agents/workflows/*.ts`. Each workflow becomes addressable via `mastra.getWorkflow('workflow-id')`.
4. Consume the agents or workflows from API routes (e.g. `app/api/commentary/[passage]/route.ts`).

## Minimal Orchestrator Example

### 1. Mastra Setup (`agents/index.ts`)

```ts
import { Mastra } from '@mastra/core'
import { orchestratorAgent } from './orchestrator'

export const mastra = new Mastra({
  agents: {
    orchestrator: orchestratorAgent,
  },
})

export default mastra
```

### 2. Simple Orchestrator Agent (`agents/orchestrator/index.ts`)

```ts
import { Agent } from '@mastra/core'
import { openai } from '@ai-sdk/openai'

export const orchestratorAgent = new Agent({
  name: 'research-orchestrator',
  instructions: `You are a theological research assistant for "Veritas ex Omnia."

Your role is to:
1. Understand user research queries
2. Identify what type of research is needed (exegetical, historical, systematic, lexical)
3. Provide helpful initial responses and suggest research pathways
4. Serve theologians, pastors, and students across traditions.`,
  model: openai('gpt-4o-mini'),
})
```

### 3. Next.js API Route (`app/api/research/route.ts`)

```ts
import { mastra } from '@/agents'
import { NextRequest, NextResponse } from 'next/server'

export async function POST(req: NextRequest) {
  try {
    const { query } = await req.json()
    if (!query) {
      return NextResponse.json({ error: 'Query is required' }, { status: 400 })
    }

    const result = await mastra.agents.orchestrator.generate({
      messages: [{ role: 'user', content: query }],
    })

    return NextResponse.json({
      response: result.text,
      query,
      timestamp: new Date().toISOString(),
    })
  } catch (error) {
    console.error('Research API error:', error)
    return NextResponse.json(
      { error: 'Failed to process research query' },
      { status: 500 },
    )
  }
}
```

### 4. UI Hookup (`components/hero-section.tsx`)

```tsx
'use client'
import { useState } from 'react'
import { Search } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'

export function HeroSection() {
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!query.trim()) return

    setLoading(true)
    try {
      await fetch('/api/research', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query }),
      })
    } finally {
      setLoading(false)
    }
  }

  return (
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
        <Button type="submit" size="lg" disabled={loading}>
          {loading ? 'Searching...' : 'Search'}
        </Button>
      </div>
    </form>
  )
}
```

### 5. Environment Variables (`.env.local`)

```env
DEEPSEEK_API_KEY=sk-your-key-here
# or alternative provider keys
```

## Next Steps

- Add tools (Bible lookup, lexical data, Supabase memory) using `agent.useTools(...)`.
- Build specialised agents (historical, systematic, adaptation) alongside orchestrator.
- Register workflows in `agents/workflows/*.ts` so API routes can invoke full pipelines (`mastra.getWorkflow('commentary-generation')`).
- Review the operational runbooks in `docs/README.md` for seeding scripts, API usage, and deployment practices.

