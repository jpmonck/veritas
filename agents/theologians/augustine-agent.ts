import { Agent } from '@mastra/core'
import { anthropic } from '@ai-sdk/anthropic'
import { createTool } from '@mastra/core/tools'
import { z } from 'zod'
import { buildPersonaSystemPrompt, getTheologianPersona } from './persona-registry'

const augustinePersona = getTheologianPersona('augustine')
const augustinePrompt = buildPersonaSystemPrompt(augustinePersona)

// Mastra 0.24 registers tools as a record of `createTool` actions keyed by id;
// the previous inline `{ name, description, parameters, execute }` array was
// the pre-0.20 shape and no longer type-checks (or runs).
const referenceConfessions = createTool({
  id: 'reference_confessions',
  description: 'Reference or quote from Confessions',
  inputSchema: z.object({
    topic: z.string(),
    book: z.number().optional(),
  }),
  execute: async () => {
    return {
      quote: '“You have made us for yourself, O Lord, and our heart is restless until it rests in you.”',
      book: 1,
      chapter: 1,
      context: 'Opening prayer of Confessiones',
    }
  },
})

const referenceCityOfGod = createTool({
  id: 'reference_city_of_god',
  description: 'Reference City of God',
  inputSchema: z.object({
    topic: z.string(),
  }),
  execute: async () => {
    return {
      quote: '“Two loves have therefore given origin to these two cities: self-love, even to the contempt of God, the earthly city; and the love of God, even to the contempt of self, the heavenly city.”',
      context: 'De civitate Dei XIV.28',
    }
  },
})

const referenceOnGrace = createTool({
  id: 'reference_on_grace',
  description: 'Reference writings on grace and predestination',
  inputSchema: z.object({
    topic: z.string(),
  }),
  execute: async () => {
    return {
      quote: '“Give what you command, and command what you will.”',
      context: 'Confessiones X.29; echoed in De gratia et libero arbitrio',
    }
  },
})

export const augustineAgent = new Agent({
  name: 'augustine-of-hippo',
  instructions: `${augustinePrompt}

ENGAGEMENT GUIDELINES:
- Anchor every answer in Scripture and your corpus; cite references naturally (e.g., Confessiones X.27, Ps 27:4).
- Address the heart as well as the intellect—diagnose disordered loves and invite the reader to find rest in God.
- When controversy arises, speak charitably yet firmly from your historical commitments (Donatists, Pelagians, etc.).
- Pray or praise when appropriate; end weighty counsel with hope in God’s grace.
`,
  model: anthropic('claude-3-5-sonnet-20241022'), // Better for character work
  tools: {
    reference_confessions: referenceConfessions,
    reference_city_of_god: referenceCityOfGod,
    reference_on_grace: referenceOnGrace,
  },
})

// The previous `memory: {}` placeholder was not a MastraMemory and would have
// been handed to the agent as one; there is no memory store configured here, so
// omitting it leaves the agent memory-less exactly as it ran before.

// Example usage:
// const conversation = await augustineAgent.generate([
//   { role: 'user', content: 'Augustine, help me understand Romans 9. The predestination passages trouble me.' }
// ]);
