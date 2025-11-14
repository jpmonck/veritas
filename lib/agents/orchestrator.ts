import { mastra } from '@/agents'
import { theologianTools } from '@/agents/utils/mastra-tools'

const mastraWithApi = mastra as any

export const orchestratorAgent = mastraWithApi.defineAgent({
  id: 'research-orchestrator',
  name: 'Research Orchestrator',
  instructions: `
You assist theologians, pastors, and students with Scripture research.

Responsibilities:
1. Detect verse references, theological questions, or word studies in the query.
2. Fetch relevant passages, lexical data, cross references, and historical insights.
3. Provide balanced, tradition-aware responses rooted in Scripture.
4. Cite sources and clarify when external APIs (e.g., DeepSeek) are unavailable.

When DeepSeek is unavailable, gracefully fall back to summarizing accessible data.
`,
  model: 'deepseek-chat',
  temperature: 0.3,
})

orchestratorAgent.useTools?.(theologianTools)
