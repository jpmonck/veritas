import { Agent } from '@mastra/core';
import { createDeepSeek } from '@ai-sdk/deepseek';

const deepseek = createDeepSeek({
  apiKey: process.env.DEEPSEEK_API_KEY || '',
});

export const systematicConnectionAgent = new Agent({
  name: 'systematic-connection',
  instructions: `You are a systematic theology specialist for "Veritas ex omnia."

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
        try {
          // 1. Check database for existing thematic connections
          const { createClient } = await import('@supabase/supabase-js');
          const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
          const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
          
          let connections: any[] = [];
          
          if (supabaseUrl && supabaseKey) {
            const supabase = createClient(supabaseUrl, supabaseKey);
            
            // Query existing connections
            const { data: existing } = await supabase
              .from('thematic_connections')
              .select('*')
              .eq('theme', params.theme.toLowerCase())
              .limit(20);
            
            if (existing && existing.length > 0) {
              connections = existing.map((conn: any) => ({
                reference: conn.connected_passage,
                theme: conn.theme,
                connection: conn.connection_type,
                strength: conn.strength,
                explanation: conn.explanation,
              }));
            }
          }
          
          // 2. If no database results or need more, generate with AI
          if (connections.length < 10 && params.passage) {
            const DEEPSEEK_API_KEY = process.env.DEEPSEEK_API_KEY;
            if (DEEPSEEK_API_KEY) {
              try {
                const response = await fetch('https://api.deepseek.com/v1/chat/completions', {
                  method: 'POST',
                  headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${DEEPSEEK_API_KEY}`,
                  },
                  body: JSON.stringify({
                    model: 'deepseek-chat',
                    messages: [
                      {
                        role: 'system',
                        content: 'You are a systematic theology expert. Return JSON only.',
                      },
                      {
                        role: 'user',
                        content: `Find 5-10 Bible passages connected to the theme "${params.theme}" starting from ${params.passage}. Return as JSON array: [{"reference": "John 3:16", "connection": "thematic", "explanation": "brief explanation"}]`,
                      },
                    ],
                    response_format: { type: 'json_object' },
                  }),
                });
                
                if (response.ok) {
                  const data = await response.json();
                  const aiConnections = JSON.parse(data.choices[0].message.content || '[]');
                  
                  // Add AI-generated connections
                  connections.push(...aiConnections);
                  
                  // Save to database (async)
                  if (supabaseUrl && supabaseKey) {
                    const supabase = createClient(supabaseUrl, supabaseKey);
                    const inserts = aiConnections.map((conn: any) => ({
                      theme: params.theme.toLowerCase(),
                      source_passage: params.passage || '',
                      connected_passage: conn.reference,
                      connection_type: conn.connection || 'thematic',
                      strength: 'moderate',
                      explanation: conn.explanation || '',
                      source: 'ai_generated',
                    }));
                    
                    supabase.from('thematic_connections').upsert(inserts, {
                      onConflict: 'theme,source_passage,connected_passage',
                    }).catch(err => console.warn('Failed to save thematic connections:', err));
                  }
                }
              } catch (error) {
                console.warn('AI generation failed:', error);
              }
            }
          }
          
          return {
            success: true,
            connections: connections.slice(0, 20), // Limit to 20
          };
        } catch (error) {
          console.error('Error finding thematic connections:', error);
          return {
            success: false,
            connections: [],
          };
        }
      },
    },
  ],
});
