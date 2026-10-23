import { createClient } from '@/lib/supabase/client';
import { logger } from '@/lib/logger';

interface SemanticSearchRequest {
  query: string;
  searchType: 'thematic' | 'linguistic' | 'doctrinal' | 'cross-linguistic';
  languages?: ('greek' | 'hebrew' | 'aramaic')[];
  similarityThreshold?: number;
  maxResults?: number;
}

interface SemanticSearchResult {
  passage?: string;
  translation?: string;
  originalText?: string;
  similarity: number;
  thematicTags?: string[];
  linguisticFeatures?: string[];
  crossReferences?: string[];
  aiInsights?: string;
  // For word-level results
  lemma?: string;
  strongsNumber?: string;
  definition?: string;
  language?: string;
  semanticDomain?: string[];
  cross_linguistic_matches?: Array<{
    language: string;
    word: string;
    strongs_number?: string;
    similarity: number;
  }>;
  // For thematic trajectory
  period?: string;
  passages?: string[];
  key_themes?: string[];
  development_notes?: string;
}

export class SemanticBibleSearch {
  private supabase;

  constructor() {
    this.supabase = createClient();
  }

  private checkSupabase() {
    if (!this.supabase) {
      throw new Error('Supabase is not configured. Please set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in your environment variables.');
    }
    return true;
  }

  async semanticSearch(request: SemanticSearchRequest): Promise<SemanticSearchResult[]> {
    try {
      this.checkSupabase();
      
      // Try pure Supabase semantic search first (no embeddings needed)
      const supabaseResults = await this.pureSupabaseSemanticSearch(request);
      if (supabaseResults.length > 0) {
        return supabaseResults;
      }
      
      // Fallback to embedding-based search if available
      try {
        const queryEmbedding = await this.generateEmbedding(request.query);
        
        const searches = await Promise.all([
          this.searchPassagesBySemantics(queryEmbedding, request),
          this.searchWordsBySemantics(queryEmbedding, request),
        ]);

        const fusedResults = this.fuseAndRankResults(searches.flat(), request);
        const enhancedResults = await this.enhanceWithAIInsights(fusedResults, request.query);
        
        return enhancedResults;
      } catch (embeddingError) {
        logger.warn('Embedding search failed, returning Supabase results', embeddingError);
        return supabaseResults;
      }
    } catch (error) {
      logger.error('Semantic search error', error);
      throw error;
    }
  }

  /**
   * Pure Supabase semantic search using SQL functions (no embeddings)
   */
  private async pureSupabaseSemanticSearch(request: SemanticSearchRequest): Promise<SemanticSearchResult[]> {
    try {
      const { data, error } = await this.supabase.rpc('semantic_bible_search', {
        search_query: request.query,
        search_mode: request.searchType || 'thematic',
        max_results: request.maxResults || 20
      });

      if (error) {
        logger.warn('Pure Supabase search error (table may not exist yet)', error);
        return [];
      }

      return (data || []).map((item: any) => ({
        passage: item.passage,
        translation: item.translation,
        text_content: item.text_content,
        book: item.book,
        chapter: item.chapter,
        verse: item.verse,
        similarity: item.relevance_score / 100, // Normalize to 0-1
        thematicTags: item.matching_themes || [],
        aiInsights: item.explanation,
      })) as SemanticSearchResult[];
    } catch (error) {
      logger.warn('Pure Supabase search not available', error);
      return [];
    }
  }

  private async searchPassagesBySemantics(
    queryEmbedding: number[], 
    request: SemanticSearchRequest
  ): Promise<SemanticSearchResult[]> {
    try {
      const { data, error } = await this.supabase.rpc('search_similar_passages', {
        query_embedding: queryEmbedding,
        match_threshold: request.similarityThreshold || 0.7,
        match_count: request.maxResults || 10
      });

      if (error) {
        logger.error('Passage search error', error);
        return [];
      }

      return (data || []).map((item: any) => ({
        passage: item.passage,
        translation: item.translation,
        similarity: item.similarity,
        thematicTags: item.thematic_tags || [],
        book: item.book,
        chapter: item.chapter
      }));
    } catch (error) {
      logger.error('Error searching passages', error);
      return [];
    }
  }

  private async searchWordsBySemantics(
    queryEmbedding: number[],
    request: SemanticSearchRequest
  ): Promise<SemanticSearchResult[]> {
    try {
      // Search across Greek, Hebrew, Aramaic words
      const wordSearches = await Promise.all(
        (request.languages || ['greek', 'hebrew']).map(async (lang) => {
          try {
            const { data, error } = await this.supabase.rpc(
              `search_similar_${lang}_words` as any,
              {
                query_embedding: queryEmbedding,
                match_threshold: 0.8,
                match_count: 5
              }
            );

            if (error) {
              logger.warn(`Error searching ${lang} words`, error);
              return [];
            }

            return (data || []).map((item: any) => ({
              lemma: item.lemma,
              strongsNumber: item.strongs_number,
              definition: item.definition,
              similarity: item.similarity,
              semanticDomain: item.semantic_domain || [],
              language: lang
            }));
          } catch (error) {
            logger.error(`Error in ${lang} word search`, error);
            return [];
          }
        })
      );

      return wordSearches.flat();
    } catch (error) {
      logger.error('Error searching words', error);
      return [];
    }
  }

  private async searchThematicClusters(
    queryEmbedding: number[],
    request: SemanticSearchRequest
  ): Promise<SemanticSearchResult[]> {
    try {
      const { data, error } = await this.supabase.rpc('find_similar_themes', {
        query_embedding: queryEmbedding,
        match_threshold: 0.75
      });

      if (error) {
        logger.error('Theme search error', error);
        return [];
      }

      return (data || []).map((item: any) => ({
        passage: item.theme,
        passages: item.passages || [],
        similarity: item.similarity
      }));
    } catch (error) {
      logger.error('Error searching themes', error);
      return [];
    }
  }

  // CROSS-LINGUISTIC SEMANTIC SEARCH - THE HOLY GRAIL!
  async crossLinguisticSearch(
    query: string, 
    targetLanguage: 'greek' | 'hebrew'
  ): Promise<SemanticSearchResult[]> {
    try {
      this.checkSupabase();
      const queryEmbedding = await this.generateEmbedding(query);
      
      const { data, error } = await this.supabase.rpc('cross_linguistic_semantic_search', {
        query_embedding: queryEmbedding,
        target_language: targetLanguage,
        match_threshold: 0.7,
        match_count: 10
      });

      if (error) {
        logger.error('Cross-linguistic search error', error);
        return [];
      }

      return (data || []).map((item: any) => ({
        word: item.word,
        language: item.language,
        strongsNumber: item.strongs_number,
        definition: item.definition,
        similarity: item.similarity,
        cross_linguistic_matches: item.cross_linguistic_matches || []
      }));
    } catch (error) {
      logger.error('Cross-linguistic search failed', error);
      return [];
    }
  }

  // THEMATIC TRAJECTORY ANALYSIS
  async analyzeThematicDevelopment(
    theme: string, 
    across: 'testament' | 'corpus' = 'testament'
  ): Promise<any[]> {
    try {
      this.checkSupabase();
      const themeEmbedding = await this.generateEmbedding(theme);
      
      const { data, error } = await this.supabase.rpc('analyze_thematic_trajectory', {
        theme_embedding: themeEmbedding,
        scope: across
      });

      if (error) {
        logger.error('Thematic trajectory error', error);
        return [];
      }

      return data || [];
    } catch (error) {
      logger.error('Thematic trajectory analysis failed', error);
      return [];
    }
  }

  private async generateEmbedding(text: string): Promise<number[]> {
    try {
      // Use OpenAI or local embedding model via API route
      const response = await fetch('/api/generate-embedding', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text })
      });
      
      if (!response.ok) {
        throw new Error(`Embedding generation failed: ${response.status}`);
      }

      const { embedding } = await response.json();
      return embedding;
    } catch (error) {
      logger.error('Error generating embedding', error);
      throw error;
    }
  }

  private fuseAndRankResults(
    results: any[], 
    request: SemanticSearchRequest
  ): SemanticSearchResult[] {
    // Advanced result fusion algorithm
    // Sort by similarity, remove duplicates, and limit
    const seen = new Set<string>();
    const unique = results.filter((result) => {
      const key = result.passage || result.lemma || result.word || '';
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });

    return unique
      .sort((a, b) => (b.similarity || 0) - (a.similarity || 0))
      .slice(0, request.maxResults || 10);
  }

  private async enhanceWithAIInsights(
    results: SemanticSearchResult[], 
    query: string
  ): Promise<SemanticSearchResult[]> {
    // Add AI-generated insights to each result
    // For now, we'll add a placeholder - you can enhance this with actual AI calls
    return results.map((result) => ({
      ...result,
      aiInsights: this.generateBasicInsight(result, query)
    }));
  }

  private generateBasicInsight(result: SemanticSearchResult, query: string): string {
    if (result.passage) {
      return `This passage semantically relates to "${query}" with ${Math.round((result.similarity || 0) * 100)}% similarity. The connection may involve shared theological themes or conceptual relationships.`;
    } else if (result.lemma) {
      // `SemanticSearchResult` has no `word` field; word-level rows are keyed by
      // `lemma`, so the old `result.word` branch was unreachable.
      return `The ${result.language} word "${result.lemma}" (${result.strongsNumber}) semantically connects to "${query}" with ${Math.round((result.similarity || 0) * 100)}% similarity.`;
    }
    return `Semantically related to "${query}"`;
  }
}

export const semanticBibleSearch = new SemanticBibleSearch();

