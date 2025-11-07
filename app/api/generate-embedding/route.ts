import { NextRequest, NextResponse } from 'next/server';
import { logger } from '@/lib/logger';

/**
 * Embedding Generation API
 * 
 * Uses Mistral AI embeddings API (mistral-embed) for semantic search.
 * Falls back to DeepSeek if Mistral is unavailable (though DeepSeek doesn't provide embeddings).
 * NEVER uses OpenAI.
 */

const MISTRAL_API_KEY = process.env.MISTRAL_API_KEY || '';
const MISTRAL_EMBEDDING_MODEL = 'mistral-embed'; // Mistral's embedding model

export async function POST(request: NextRequest) {
  try {
    const { text } = await request.json();

    if (!text || typeof text !== 'string') {
      return NextResponse.json(
        { error: 'Text is required' },
        { status: 400 }
      );
    }

    // Priority 1: Mistral embeddings
    if (MISTRAL_API_KEY) {
      try {
        const response = await fetch('https://api.mistral.ai/v1/embeddings', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${MISTRAL_API_KEY}`,
          },
          body: JSON.stringify({
            model: MISTRAL_EMBEDDING_MODEL,
            input: text,
          }),
        });

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          throw new Error(`Mistral API error: ${response.status} - ${JSON.stringify(errorData)}`);
        }

        const data = await response.json();
        
        if (data.data && data.data[0] && data.data[0].embedding) {
          const embedding = data.data[0].embedding;
          logger.info(`Generated Mistral embedding (${embedding.length} dimensions)`);
          return NextResponse.json({ 
            embedding,
            provider: 'mistral',
            model: MISTRAL_EMBEDDING_MODEL,
          });
        }

        throw new Error('Invalid response format from Mistral API');
      } catch (error: any) {
        logger.warn('Mistral embedding failed, checking for backup options:', error.message);
        
        // Fallback: Return mock embedding with warning
        // Note: DeepSeek doesn't provide embeddings, so we can't use it as backup
        logger.error('No embedding provider available - Mistral failed and DeepSeek has no embeddings');
        const mockEmbedding = new Array(1024).fill(0); // Mistral-embed returns 1024 dimensions
        return NextResponse.json({ 
          embedding: mockEmbedding,
          provider: 'mock',
          warning: 'Mistral API unavailable - using mock embeddings. Semantic search will not work.',
        });
      }
    }

    // No API key configured
    logger.warn('MISTRAL_API_KEY not configured - using mock embeddings');
    const mockEmbedding = new Array(1024).fill(0);
    return NextResponse.json({ 
      embedding: mockEmbedding,
      provider: 'mock',
      warning: 'MISTRAL_API_KEY not set. Set it in .env.local to enable semantic search.',
    });
  } catch (error: any) {
    logger.error('Embedding generation error', error);
    return NextResponse.json(
      { error: 'Failed to generate embedding', message: error.message },
      { status: 500 }
    );
  }
}

