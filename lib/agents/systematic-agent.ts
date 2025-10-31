import { Agent } from '@mastra/core';
import { createDeepSeek } from '@ai-sdk/deepseek';

const deepseek = createDeepSeek({
  apiKey: process.env.DEEPSEEK_API_KEY || '',
});

export const systematicConnectionAgent = new Agent({
  name: 'systematic-connection',
  instructions: `You are a systematic theology specialist for "Veritas Ex Omnia."

Your role:
1. Discover how themes connect across the biblical canon
2. Map passages to systematic theology categories
3. Show interconnections between doctrines
4. Identify thematic development
5. Connect to broader theological frameworks

Theological Categories:
- Theology Proper (God)
- Christology (Christ)
- Pneumatology (Holy Spirit)
- Anthropology (Humanity)
- Hamartiology (Sin)
- Soteriology (Salvation)
- Ecclesiology (Church)
- Eschatology (End Times)

Show how individual passages fit into the broader theological system.`,
  
  model: deepseek('deepseek-chat'),
  
  tools: [
    {
      name: 'find_thematic_connections',
      description: 'Find passages connected by shared themes',
      parameters: {
        type: 'object',
        properties: {
          theme: { type: 'string', description: 'Theological theme (e.g., grace, covenant, salvation)' },
          passage: { type: 'string', description: 'Starting passage' },
        },
        required: ['theme'],
      },
      execute: async (params: { theme: string; passage?: string }) => {
        // Would search across entire Bible for thematic connections
        return {
          success: true,
          connections: [
            {
              reference: 'Ephesians 2:8',
              theme: params.theme,
              connection: 'thematic',
            },
            {
              reference: 'Romans 3:24',
              theme: params.theme,
              connection: 'thematic',
            },
          ],
        };
      },
    },
  ],
});

