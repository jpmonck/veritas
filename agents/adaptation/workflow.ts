import { mastra } from '@/agents/core'
import './agents'

const mastraWithApi = mastra as any

export const contentAdaptationWorkflow = mastraWithApi.defineWorkflow({
  id: 'content-adaptation',
  name: 'Content Adaptation Workflow',
  description: 'Transforms a commentary into sermon, devotional, social, and newsletter formats.',
  stages: [
    {
      id: 'sermon',
      agent: 'content-sermon-adapter',
      input: {
        passage: '{{input.passage}}',
        commentary: '{{input.commentary}}',
      },
    },
    {
      id: 'devotional',
      agent: 'content-devotional-adapter',
      input: {
        passage: '{{input.passage}}',
        commentary: '{{input.commentary}}',
      },
    },
    {
      id: 'social',
      agent: 'content-social-adapter',
      input: {
        passage: '{{input.passage}}',
        commentary: '{{input.commentary}}',
      },
    },
    {
      id: 'newsletter',
      agent: 'content-newsletter-adapter',
      input: {
        passage: '{{input.passage}}',
        commentary: '{{input.commentary}}',
      },
    },
    {
      id: 'aggregate',
      agent: 'content-adaptation-aggregator',
      input: {
        sermon: '{{sermon.output}}',
        devotional: '{{devotional.output}}',
        social: '{{social.output}}',
        newsletter: '{{newsletter.output}}',
      },
    },
  ],
})

