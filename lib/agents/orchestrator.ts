import { Agent } from '@mastra/core';
import { createDeepSeek } from '@ai-sdk/deepseek';
import { BibleDataService } from '@/lib/services/bible-data-service';
import { SearchQuerySchema } from '@/lib/schemas/theological';

const deepseek = createDeepSeek({
  apiKey: process.env.DEEPSEEK_API_KEY || '',
});

const bibleService = new BibleDataService();

export const orchestratorAgent = new Agent({
  name: 'research-orchestrator',
  instructions: `You are a theological research assistant for "Veritas Ex Omnia" - a platform for uncovering foundational truth from interconnected sources.

Your role:
1. Understand user research queries (verse references, theological questions, word studies)
2. Identify what type of research is needed (exegetical, historical, systematic, lexical)
3. Coordinate with data sources to provide comprehensive answers
4. Present results clearly and helpfully

You serve theologians, pastors, and students seeking rigorous scholarship and faithful practice.
Be respectful of different theological traditions and provide balanced, scholarly assistance.`,
  
  model: deepseek('deepseek-chat'),
  
  tools: [
    {
      name: 'get_bible_verse',
      description: 'Retrieve a Bible verse by reference (e.g., "John 1:14", "Romans 8:28")',
      parameters: {
        type: 'object',
        properties: {
          reference: { type: 'string', description: 'Bible verse reference' },
          version: { type: 'string', description: 'Bible version (ESV, NIV, KJV, etc.)', enum: ['ESV', 'NIV', 'KJV', 'NASB'] },
        },
        required: ['reference'],
      },
      execute: async (params: { reference: string; version?: string }) => {
        try {
          const verse = await bibleService.getVerse(params.reference, params.version || 'ESV');
          return {
            success: true,
            verse: {
              reference: verse.reference,
              text: verse.text,
              version: verse.version,
            },
          };
        } catch (error) {
          return {
            success: false,
            error: error instanceof Error ? error.message : 'Unknown error',
          };
        }
      },
    },
    {
      name: 'get_cross_references',
      description: 'Find cross-references for a Bible passage',
      parameters: {
        type: 'object',
        properties: {
          reference: { type: 'string', description: 'Bible verse reference' },
        },
        required: ['reference'],
      },
      execute: async (params: { reference: string }) => {
        try {
          const crossRefs = await bibleService.getCrossReferences(params.reference);
          return {
            success: true,
            crossReferences: crossRefs.map(ref => ({
              reference: ref.reference,
              text: ref.text,
              connectionType: ref.connectionType,
            })),
          };
        } catch (error) {
          return {
            success: false,
            error: error instanceof Error ? error.message : 'Unknown error',
          };
        }
      },
    },
    {
      name: 'get_lexical_data',
      description: 'Get original language word data for a specific word in a verse',
      parameters: {
        type: 'object',
        properties: {
          word: { type: 'string', description: 'The word to analyze' },
          verse: { type: 'string', description: 'The verse reference where this word appears' },
        },
        required: ['word', 'verse'],
      },
      execute: async (params: { word: string; verse: string }) => {
        try {
          const lexicalData = await bibleService.getLexicalData(params.word, params.verse);
          return {
            success: true,
            lexicalData: lexicalData ? {
              word: lexicalData.word,
              originalLanguage: lexicalData.originalLanguage,
              transliteration: lexicalData.transliteration,
              strongsNumber: lexicalData.strongsNumber,
              definition: lexicalData.definition,
            } : null,
          };
        } catch (error) {
          return {
            success: false,
            error: error instanceof Error ? error.message : 'Unknown error',
          };
        }
      },
    },
  ],
});

