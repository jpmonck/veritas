import { Agent } from '@mastra/core';
import { createTool } from '@mastra/core/tools';
import { createDeepSeek } from '@ai-sdk/deepseek';
import { z } from 'zod';

const deepseek = createDeepSeek({
  apiKey: process.env.DEEPSEEK_API_KEY || '',
});

const findThematicConnections = createTool({
  id: 'find_thematic_connections',
  description: 'Find passages connected by shared themes',
  inputSchema: z.object({
    theme: z.string(),
    passage: z.string().optional(),
  }),
  execute: async ({ context }) => {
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
              .eq('theme', context.theme.toLowerCase())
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
          if (connections.length < 10 && context.passage) {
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
                        content: `Find 5-10 Bible passages connected to the theme "${context.theme}" starting from ${context.passage}. Return as JSON array: [{"reference": "John 3:16", "connection": "thematic", "explanation": "brief explanation"}]`,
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
                      theme: context.theme.toLowerCase(),
                      source_passage: context.passage || '',
                      connected_passage: conn.reference,
                      connection_type: conn.connection || 'thematic',
                      strength: 'moderate',
                      explanation: conn.explanation || '',
                      source: 'ai_generated',
                    }));
                    
                    try {
                      // PostgrestFilterBuilder is only PromiseLike, so `.catch`
                      // does not exist and the upsert never ran.
                      await supabase.from('thematic_connections').upsert(inserts, {
                        onConflict: 'theme,source_passage,connected_passage',
                      });
                    } catch (err) {
                      console.warn('Failed to save thematic connections:', err);
                    }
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
  
  tools: {
    find_thematic_connections: findThematicConnections,
  },
});
