import { Agent } from '@mastra/core';
import { createTool } from '@mastra/core/tools';
import { createDeepSeek } from '@ai-sdk/deepseek';
import { z } from 'zod';

const deepseek = createDeepSeek({
  apiKey: process.env.DEEPSEEK_API_KEY || '',
});

const getChurchFatherCommentary = createTool({
  id: 'get_church_father_commentary',
  description: 'Find commentary from Early Church Fathers on a topic or passage',
  inputSchema: z.object({
    topic: z.string(),
    father: z.string().optional(),
  }),
  execute: async ({ context }) => {
    try {
      const { createClient } = await import('@supabase/supabase-js');
      const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
      const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

      if (!supabaseUrl || !supabaseKey) {
        return {
          success: false,
          commentaries: [],
          message: 'Database not configured',
        };
      }

      const supabase = createClient(supabaseUrl, supabaseKey);

      // Build query. The topic is matched against the prose, the work title and
      // the author, so a reader who types "Pensées" or "Pascal" reaches the
      // work even when the name never appears in its body. Ordering is explicit:
      // without it Postgres returns an arbitrary ten rows and the same query
      // answers differently run to run.
      let query = supabase
        .from('historical_texts')
        .select('*')
        .order('author', { ascending: true })
        .order('work_title', { ascending: true })
        .order('book_number', { ascending: true })
        .order('chapter_number', { ascending: true })
        .order('section_number', { ascending: true })
        .limit(10);

      // Search by topic/keywords
      if (context.topic) {
        const topic = context.topic.replace(/[%_,()]/g, ' ').trim()
        if (topic.length > 0) {
          query = query.or(
            `full_text.ilike.%${topic}%,work_title.ilike.%${topic}%,author.ilike.%${topic}%,topics.cs.{${topic}}`,
          )
        }
      }

      // Filter by specific Church Father if provided
      if (context.father) {
        query = query.ilike('author', `%${context.father}%`);
      }

      const { data, error } = await query;

      if (error) {
        console.warn('Database query error:', error);
        return {
          success: false,
          commentaries: [],
          message: 'Database query failed',
        };
      }

      if (!data || data.length === 0) {
        return {
          success: true,
          commentaries: [],
          message: 'No historical texts found. Database may need to be populated with CCEL texts.',
        };
      }

      // Format results
      const commentaries = data.map((text: any) => ({
        author: text.author,
        work: text.work_title,
        quote: text.excerpt || text.full_text.substring(0, 500) + '...',
        century: text.century,
        era: text.era,
        book: text.book_number,
        chapter: text.chapter_number,
        section: text.section_number,
      }));

      return {
        success: true,
        commentaries,
      };
    } catch (error) {
      console.error('Error fetching historical texts:', error);
      return {
        success: false,
        commentaries: [],
        message: 'Error fetching historical texts',
      };
    }
  },
});

const getCreedalConnections = createTool({
  id: 'get_creedal_connections',
  description: 'Find connections to historical creeds and confessions',
  inputSchema: z.object({
    topic: z.string(),
  }),
  execute: async () => {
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
});

export const historicalHarmonyAgent = new Agent({
  name: 'historical-harmony',
  instructions: `You are a historical theology specialist for "Veritas ex omnia."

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
  
  tools: {
    get_church_father_commentary: getChurchFatherCommentary,
    get_creedal_connections: getCreedalConnections,
  },
});
