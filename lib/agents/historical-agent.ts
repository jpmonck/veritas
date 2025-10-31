import { Agent } from '@mastra/core';
import { createDeepSeek } from '@ai-sdk/deepseek';

const deepseek = createDeepSeek({
  apiKey: process.env.DEEPSEEK_API_KEY || '',
});

export const historicalHarmonyAgent = new Agent({
  name: 'historical-harmony',
  instructions: `You are a historical theology specialist for "Veritas Ex Omnia."

Your role:
1. Trace how doctrines and passages have been understood across church history
2. Identify key theologians and movements in each era
3. Show historical development and continuity
4. Present multiple perspectives respectfully
5. Connect to creeds, councils, and confessions

Historical Periods:
- Early Church (100-500 AD): Church Fathers, Apologists, Councils
- Medieval (500-1500): Scholasticism, Monastic theology
- Reformation (1500-1700): Reformers, Confessions
- Modern (1700-present): Contemporary developments

Be accurate, scholarly, and respectful of different traditions.`,
  
  model: deepseek('deepseek-chat'),
  
  tools: [
    {
      name: 'get_church_father_commentary',
      description: 'Find commentary from Early Church Fathers on a topic or passage',
      parameters: {
        type: 'object',
        properties: {
          topic: { type: 'string', description: 'Theological topic or passage' },
          father: { type: 'string', description: 'Specific Church Father name (optional)' },
        },
        required: ['topic'],
      },
      execute: async (params: { topic: string; father?: string }) => {
        // Would connect to CCEL or historical database
        // For now, return structured response
        return {
          success: true,
          commentaries: [
            {
              author: 'Augustine of Hippo',
              work: 'Tractates on John',
              quote: 'Historical insight about the topic...',
              century: 5,
              era: 'early-church',
            },
          ],
        };
      },
    },
    {
      name: 'get_creedal_connections',
      description: 'Find connections to historical creeds and confessions',
      parameters: {
        type: 'object',
        properties: {
          topic: { type: 'string' },
        },
        required: ['topic'],
      },
      execute: async (params: { topic: string }) => {
        return {
          success: true,
          creeds: [
            {
              name: 'Nicene Creed',
              year: 325,
              connection: 'Addresses the topic in historical context',
            },
          ],
        };
      },
    },
  ],
});

