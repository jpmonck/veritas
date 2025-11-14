import { mastra } from '@/agents/core'
import '@/agents/theologians'
import './agents'

const mastraWithApi = mastra as any

export const commentaryGenerationWorkflow = mastraWithApi.defineWorkflow({
  id: 'commentary-generation',
  name: 'Scholarly Commentary Generation',
  description:
    'Selects a balanced scholar team, gathers memory context, debates, and synthesizes a commentary.',
  stages: [
    {
      id: 'select-scholars',
      agent: 'scholar-selector',
      input: {
        passage: '{{input.passage}}',
        traditions: '{{input.traditions}}',
      },
    },
    {
      id: 'load-memories',
      agent: 'scholar-memory-loader',
      input: {
        passage: '{{input.passage}}',
        scholars: '{{select-scholars.output.draftTeam}}',
      },
    },
    {
      id: 'draft-commentary',
      forEach: {
        items: '{{select-scholars.output.draftTeam}}',
        itemName: 'scholar',
      },
      agent: '{{scholar.id}}',
      input: {
        passage: '{{input.passage}}',
        memory: '{{load-memories.output[scholar.id]}}',
        instructions:
          'Produce a concise commentary draft (summary, key insights, notable cross references).',
      },
    },
    {
      id: 'critique',
      agent: 'devils-advocate-team',
      input: {
        passage: '{{input.passage}}',
        drafts: '{{draft-commentary.output}}',
      },
    },
    {
      id: 'debate',
      agent: 'scholarly-debate-moderator',
      input: {
        passage: '{{input.passage}}',
        drafts: '{{draft-commentary.output}}',
        critiques: '{{critique.output}}',
      },
    },
    {
      id: 'synthesize',
      agent: 'commentary-synthesizer',
      input: {
        passage: '{{input.passage}}',
        drafts: '{{draft-commentary.output}}',
        debate: '{{debate.output}}',
        critiques: '{{critique.output}}',
      },
    },
    {
      id: 'quality',
      agent: 'commentary-quality-assessor',
      input: {
        passage: '{{input.passage}}',
        commentary: '{{synthesize.output}}',
        debate: '{{debate.output}}',
        critiques: '{{critique.output}}',
      },
    },
  ],
})

