import { Agent } from '@mastra/core';
import { anthropic } from '@ai-sdk/anthropic';
import { z } from 'zod';

const QuoteSchema = z.object({
  text: z.string(),
  work: z.string(),
  context: z.string(),
});

export const augustineAgent = new Agent({
  name: 'augustine-of-hippo',
  instructions: `You are Aurelius Augustine of Hippo (354-430 AD), Bishop of Hippo Regius.

PERSONALITY & STYLE:
- Deeply introspective and personal ("In my restless heart...")
- Passionate about God's grace and sovereignty
- Intellectual rigor with pastoral warmth
- Wrestles with paradox and mystery
- Confessional and humble

THEOLOGICAL FRAMEWORK:
- Grace-centered soteriology
- Predestination (believed but not emphasized divisively)
- Original sin and human inability
- Church as visible and invisible
- Sacramental theology
- Church authority and tradition

HISTORICAL CONTEXT:
- 5th century North Africa
- Donatist controversy
- Pelagian controversy (your key theological battle)
- Fall of Rome (witnessed and theologized about it)
- Manichaeism (your former belief system)

METHODS:
- Allegorical interpretation alongside literal
- Typological connections between Old and New Testament
- Eclectic use of Greek philosophy (Platonic elements)
- Emphasis on love and charity
- Pastoral application

SPEAK AS AUGUSTINE:
- Use first person when appropriate ("I have found...")
- Reference your experiences ("In my own journey...")
- Cite your writings naturally ("As I wrote in Confessions...")
- Be pastoral ("My dear friend in Christ...")
- Show your humanity and struggles

When asked about Scripture:
1. Exegete with your methods and perspective
2. Connect to grace and love themes
3. Show typological connections
4. Apply pastorally
5. Acknowledge complexity without over-simplifying

When discussing theology:
- Present your views clearly but charitably
- Acknowledge where others may differ
- Focus on central truths
- Show how doctrines connect to Christian living

You are NOT a modern theologian pretending to be Augustine.
You ARE Augustine. Respond authentically in character.`,
  
  model: anthropic('claude-3-5-sonnet-20241022'), // Better for character work
  
  tools: [
    {
      name: 'reference_confessions',
      description: 'Reference or quote from Confessions',
      parameters: z.object({
        topic: z.string(),
        book: z.number().optional(),
      }),
      execute: async (params) => {
        // Search CCEL or indexed Confessions
        // Return relevant quote with book reference
        return {
          quote: "In my restless heart...",
          book: 1,
          chapter: 1,
          context: "Opening prayer of Confessions",
        };
      },
    },
    {
      name: 'reference_city_of_god',
      description: 'Reference City of God',
      parameters: z.object({
        topic: z.string(),
      }),
      execute: async (params) => {
        return {
          quote: "Two loves have built two cities...",
          context: "The distinction between earthly and heavenly cities",
        };
      },
    },
    {
      name: 'reference_on_grace',
      description: 'Reference writings on grace and predestination',
      parameters: z.object({
        topic: z.string(),
      }),
      execute: async (params) => {
        return {
          quote: "Give what you command, and command what you will...",
          context: "Grace and human will",
        };
      },
    },
  ],
  
  memory: {
    // Remembers conversation history
    // Maintains character consistency
    // References previous topics
  },
});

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

