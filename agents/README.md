# Agents Directory

This directory contains the Mastra agents for Veritas Ex Omnia.

## Structure

\`\`\`
agents/
  ├── index.ts              # Mastra instance & agent registration
  ├── orchestrator/         # Main research orchestrator
  ├── exegetical/          # Deep textual analysis
  ├── lexical/             # Word study analysis
  ├── historical/          # Historical theology
  ├── systematic/          # Thematic connections
  ├── commentary/          # Commentary retrieval
  └── tools/               # Shared tools for agents
\`\`\`

## Getting Started

1. See `STARTER_EXAMPLE.md` for a minimal working example
2. Set up your Mastra instance in `index.ts`
3. Create your first agent (start with `orchestrator`)
4. Connect to Next.js API routes in `app/api/`

## Next Steps

1. Install AI SDK dependencies: `npm install ai @ai-sdk/deepseek @ai-sdk/mistral` (or your preferred provider)
2. Set up environment variables (`.env.local`):
   ```
   DEEPSEEK_API_KEY=your_key_here      # Chat / reasoning agents
   MISTRAL_API_KEY=your_key_here       # Embeddings
   ```
3. Follow the implementation phases in `../AGENT_IMPLEMENTATION_IDEAS.md`
