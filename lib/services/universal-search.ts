/**
 * Universal Search Engine
 * Search across ALL sacred texts, apocrypha, church fathers, and historical sources
 */

import { createClient } from '@/lib/supabase/client';
import { logger } from '@/lib/logger';

export type SearchScope = 'biblical' | 'historical' | 'theological' | 'universal' | 'apocryphal' | 'church-fathers';
export type SourceLanguage = 'greek' | 'hebrew' | 'aramaic' | 'latin' | 'coptic' | 'syriac' | 'geez' | 'english';

export interface UniversalSearchRequest {
  query: string;
  searchScope: SearchScope[];
  sources?: string[];
  languages?: SourceLanguage[];
  timePeriod?: { start: number; end: number };
  similarityThreshold?: number;
  maxResults?: number;
}

export interface UniversalSearchResult {
  id: string;
  sourceName: string;
  sourceType: string;
  sourceLanguage: string;
  textContent: string;
  passageReference?: string;
  originalLanguageText?: string;
  translationText?: string;
  similarity: number;
  theologicalTags?: string[];
  timePeriod?: {
    start: number;
    end: number;
    era: 'BC' | 'AD';
  };
  author?: string;
  crossReferences?: Array<{
    target: string;
    type: string;
    similarity: number;
  }>;
}

export interface TemporalAnalysis {
  theme: string;
  timeline: Array<{
    period: string;
    texts: UniversalSearchResult[];
    keyFigures: string[];
    developments: string[];
  }>;
  evolutionNotes: string;
}

export class UniversalSearch {
  private supabase;

  constructor() {
    this.supabase = createClient();
  }

  /**
   * Universal search across all ingested texts
   */
  async universalSearch(request: UniversalSearchRequest): Promise<UniversalSearchResult[]> {
    try {
      logger.info(`Universal search: "${request.query}" across ${request.searchScope.join(', ')}`);

      // Generate embedding for query
      const queryEmbedding = await this.generateEmbedding(request.query);

      // Map search scope to source types
      const sourceTypes = this.mapScopeToSourceTypes(request.searchScope);

      // Search across all sources
      const searchResults = await Promise.all([
        this.searchUniversalTexts(queryEmbedding, {
          sourceTypes,
          languages: request.languages,
          threshold: request.similarityThreshold || 0.7,
          maxResults: request.maxResults || 20
        }),
        this.searchThematicUniverse(request.query, queryEmbedding, request.maxResults || 10)
      ]);

      // Fuse and rank results
      const universalResults = this.fuseResults(searchResults.flat(), request);

      // Enhance with AI insights
      const enhancedResults = await this.addDivineInsights(universalResults, request.query);

      return enhancedResults;
    } catch (error) {
      logger.error('Universal search failed:', error);
      throw error;
    }
  }

  /**
   * Temporal search across millennia
   */
  async temporalSearch(
    query: string,
    timeline: { start: number; end: number }
  ): Promise<TemporalAnalysis> {
    try {
      logger.info(`🕰️ Temporal search: "${query}" from ${timeline.start} to ${timeline.end}`);

      const queryEmbedding = await this.generateEmbedding(query);

      if (!this.supabase) {
        throw new Error('Supabase not configured');
      }

      const { data: temporalResults, error } = await this.supabase.rpc('search_temporal_cosmic', {
        query_embedding: queryEmbedding,
        start_year: timeline.start,
        end_year: timeline.end,
        match_threshold: 0.6,
        match_count: 50
      });

      if (error) {
        logger.error('Temporal search error:', error);
        throw error;
      }

      // Analyze temporal development
      const analysis = await this.analyzeTemporalDevelopment(temporalResults || [], query);

      return analysis;
    } catch (error) {
      logger.error('Temporal search failed:', error);
      throw error;
    }
  }

  /**
   * Predictive theological analysis
   */
  async predictTheologicalDevelopment(
    theme: string,
    years: number = 50
  ): Promise<{
    currentState: any;
    predictedTrends: Array<{
      timeframe: string;
      probability: number;
      description: string;
    }>;
    keyFactors: string[];
    historicalPrecedents: UniversalSearchResult[];
  }> {
    try {
      logger.info(`🔮 Predictive analysis for "${theme}" (${years} years)`);

      // Get historical theme data
      const historicalData = await this.getHistoricalThemeData(theme);

      // Analyze current trends
      const currentTrends = await this.analyzeCurrentTrends(theme);

      // Generate forecast
      const forecast = await this.generateTheologicalForecast(historicalData, currentTrends, years);

      return forecast;
    } catch (error) {
      logger.error('Predictive analysis failed:', error);
      throw error;
    }
  }

  // =======================
  // PRIVATE METHODS
  // =======================

  private async searchUniversalTexts(
    embedding: number[],
    options: {
      sourceTypes: string[];
      languages?: SourceLanguage[];
      threshold: number;
      maxResults: number;
    }
  ): Promise<UniversalSearchResult[]> {
    if (!this.supabase) {
      return [];
    }

    const { data, error } = await this.supabase.rpc('search_cosmic_texts', {
      query_embedding: embedding,
      source_types: options.sourceTypes.length > 0 ? options.sourceTypes : null,
      source_languages: options.languages || null,
      match_threshold: options.threshold,
      match_count: options.maxResults
    });

    if (error) {
      logger.error('Error searching universal texts:', error);
      return [];
    }

    return (data || []).map((text: any) => ({
      id: text.id,
      sourceName: text.source_name,
      sourceType: text.source_type,
      sourceLanguage: text.source_language,
      textContent: text.text_content,
      passageReference: text.passage_reference,
      similarity: text.similarity,
      theologicalTags: text.theological_tags,
      timePeriod: text.time_period
    }));
  }

  private async searchThematicUniverse(
    query: string,
    embedding: number[],
    maxResults: number
  ): Promise<UniversalSearchResult[]> {
    if (!this.supabase) {
      return [];
    }

    // Search for related themes
    const { data: themes, error } = await this.supabase
      .from('cosmic_thematic_universe')
      .select('*')
      .limit(maxResults);

    if (error) {
      logger.warn('Error searching thematic universe:', error);
      return [];
    }

    // Find themes with similar embeddings
    const relatedThemes = (themes || [])
      .filter((theme: any) => theme.theme_embedding)
      .map((theme: any) => ({
        ...theme,
        similarity: this.cosineSimilarity(embedding, theme.theme_embedding)
      }))
      .sort((a: any, b: any) => b.similarity - a.similarity)
      .slice(0, 5);

    // For each theme, get key passages
    const results: UniversalSearchResult[] = [];
    for (const theme of relatedThemes) {
      const { data: passages } = await this.supabase
        .from('cosmic_text_repository')
        .select('*')
        .in('passage_reference', theme.key_passages || [])
        .limit(3);

      (passages || []).forEach((passage: any) => {
        results.push({
          id: passage.id,
          sourceName: passage.source_name,
          sourceType: passage.source_type,
          sourceLanguage: passage.source_language,
          textContent: passage.text_content,
          passageReference: passage.passage_reference,
          similarity: theme.similarity * 0.9, // Slightly lower than direct match
          theologicalTags: [theme.theme_name, ...(passage.theological_tags || [])],
          timePeriod: passage.time_period
        });
      });
    }

    return results;
  }

  private mapScopeToSourceTypes(scope: SearchScope[]): string[] {
    const mapping: Record<SearchScope, string[]> = {
      'biblical': ['biblical'],
      'apocryphal': ['apocryphal'],
      'church-fathers': ['church-fathers'],
      'historical': ['historical'],
      'theological': ['biblical', 'church-fathers'],
      'universal': ['biblical', 'apocryphal', 'church-fathers', 'historical', 'dead-sea-scrolls', 'ancient-versions']
    };

    return Array.from(new Set(scope.flatMap(s => mapping[s] || [])));
  }

  private fuseResults(
    results: UniversalSearchResult[],
    request: UniversalSearchRequest
  ): UniversalSearchResult[] {
    // Remove duplicates
    const unique = new Map<string, UniversalSearchResult>();
    
    results.forEach(result => {
      const key = `${result.sourceName}-${result.passageReference || result.id}`;
      if (!unique.has(key) || unique.get(key)!.similarity < result.similarity) {
        unique.set(key, result);
      }
    });

    // Sort by similarity and relevance
    return Array.from(unique.values())
      .sort((a, b) => {
        // Boost results matching requested sources
        const aSourceMatch = request.sources?.includes(a.sourceName) ? 1.1 : 1;
        const bSourceMatch = request.sources?.includes(b.sourceName) ? 1.1 : 1;
        
        return (b.similarity * bSourceMatch) - (a.similarity * aSourceMatch);
      })
      .slice(0, request.maxResults || 20);
  }

  private async addDivineInsights(
    results: UniversalSearchResult[],
    query: string
  ): Promise<UniversalSearchResult[]> {
    // Enhance results with AI-generated insights
    // In production, this would call DeepSeek API with context
    return results.map(result => ({
      ...result,
      crossReferences: [] // Would be populated by AI analysis
    }));
  }

  private async analyzeTemporalDevelopment(
    results: any[],
    query: string
  ): Promise<TemporalAnalysis> {
    // Group results by time period
    const periodGroups = new Map<string, any[]>();
    
    results.forEach(result => {
      const period = result.time_period 
        ? `${result.time_period.start}-${result.time_period.end}${result.time_period.era}`
        : 'unknown';
      
      if (!periodGroups.has(period)) {
        periodGroups.set(period, []);
      }
      periodGroups.get(period)!.push(result);
    });

    // Build timeline
    const timeline = Array.from(periodGroups.entries())
      .map(([period, texts]) => ({
        period,
        texts: texts.map(this.mapToCosmicResult),
        keyFigures: this.extractKeyFigures(texts),
        developments: this.extractDevelopments(texts, query)
      }))
      .sort((a, b) => {
        // Sort by period (handle BC/AD)
        const aNum = parseInt(a.period.split('-')[0]) * (a.period.includes('BC') ? -1 : 1);
        const bNum = parseInt(b.period.split('-')[0]) * (b.period.includes('BC') ? -1 : 1);
        return aNum - bNum;
      });

    return {
      theme: query,
      timeline,
      evolutionNotes: `Temporal development of "${query}" across ${timeline.length} periods`
    };
  }

  private async getHistoricalThemeData(theme: string): Promise<any[]> {
    if (!this.supabase) return [];

    const { data } = await this.supabase
      .from('cosmic_temporal_development')
      .select('*')
      .ilike('theme_name', `%${theme}%`)
      .limit(10);

    return data || [];
  }

  private async analyzeCurrentTrends(theme: string): Promise<any> {
    // Placeholder - would analyze recent searches, publications, etc.
    return {
      popularity: 'high',
      trending: true,
      recentDiscussions: []
    };
  }

  private async generateTheologicalForecast(
    historical: any[],
    trends: any,
    years: number
  ): Promise<any> {
    // Placeholder - would use AI to predict theological developments
    return {
      currentState: { popularity: trends.popularity },
      predictedTrends: [
        {
          timeframe: `Next ${years} years`,
          probability: 0.75,
          description: 'Continued theological development expected'
        }
      ],
      keyFactors: ['Historical precedent', 'Current cultural trends'],
      historicalPrecedents: []
    };
  }

  private async generateEmbedding(text: string): Promise<number[]> {
    const response = await fetch('/api/generate-embedding', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text })
    });

    if (!response.ok) {
      throw new Error(`Failed to generate embedding: ${response.statusText}`);
    }

    const { embedding } = await response.json();
    return embedding;
  }

  private mapToCosmicResult(result: any): UniversalSearchResult {
    return {
      id: result.id,
      sourceName: result.source_name,
      sourceType: result.source_type,
      sourceLanguage: result.source_language,
      textContent: result.text_content,
      passageReference: result.passage_reference,
      similarity: result.similarity,
      theologicalTags: result.theological_tags,
      timePeriod: result.time_period
    };
  }

  private extractKeyFigures(texts: any[]): string[] {
    const figures = new Set<string>();
    texts.forEach(text => {
      if (text.author) figures.add(text.author);
      if (text.historical_context?.key_figures) {
        text.historical_context.key_figures.forEach((f: string) => figures.add(f));
      }
    });
    return Array.from(figures);
  }

  private extractDevelopments(texts: any[], query: string): string[] {
    // Placeholder - would use AI to identify key developments
    return texts
      .filter(t => t.theological_tags?.includes(query.toLowerCase()))
      .map(t => t.text_content.substring(0, 100) + '...')
      .slice(0, 3);
  }

  private cosineSimilarity(vec1: number[], vec2: number[]): number {
    if (vec1.length !== vec2.length) return 0;
    
    let dotProduct = 0;
    let norm1 = 0;
    let norm2 = 0;
    
    for (let i = 0; i < vec1.length; i++) {
      dotProduct += vec1[i] * vec2[i];
      norm1 += vec1[i] * vec1[i];
      norm2 += vec2[i] * vec2[i];
    }
    
    return dotProduct / (Math.sqrt(norm1) * Math.sqrt(norm2));
  }
}

export const universalSearch = new UniversalSearch();

