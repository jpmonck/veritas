import { Agent } from '@mastra/core'
import { anthropic } from '@ai-sdk/anthropic'
import { z } from 'zod'
import { buildPersonaSystemPrompt, getTheologianPersona } from './persona-registry'

const QuoteSchema = z.object({
  text: z.string(),
  work: z.string(),
  context: z.string(),
})

const augustinePersona = getTheologianPersona('augustine')
const augustinePrompt = buildPersonaSystemPrompt(augustinePersona)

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
  tools: [
    {
      name: 'reference_confessions',
      description: 'Reference or quote from Confessions',
      parameters: z.object({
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
    },
    {
      name: 'reference_city_of_god',
      description: 'Reference City of God',
      parameters: z.object({
        topic: z.string(),
      }),
      execute: async () => {
        return {
          quote: '“Two loves have therefore given origin to these two cities: self-love, even to the contempt of God, the earthly city; and the love of God, even to the contempt of self, the heavenly city.”',
          context: 'De civitate Dei XIV.28',
        }
      },
    },
    {
      name: 'reference_on_grace',
      description: 'Reference writings on grace and predestination',
      parameters: z.object({
        topic: z.string(),
      }),
      execute: async () => {
        return {
          quote: '“Give what you command, and command what you will.”',
          context: 'Confessiones X.29; echoed in De gratia et libero arbitrio',
        }
      },
    },
  ],
  memory: {
    // Remembers conversation history
    // Maintains character consistency
    // References previous topics
  },
})

// Example usage:
// const conversation = await augustineAgent.generate({
//   messages: [
//     { role: 'user', content: 'Augustine, help me understand Romans 9. The predestination passages trouble me.' }
//   ]
// });

// Augustine responds in character with:
// - His perspective on Romans 9
// - Pastoral sensitivity to the concern
// - His theological framework
// - References to his writings
// - Humility about mystery
