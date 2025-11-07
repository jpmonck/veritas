/**
 * 🦆 COMMUNITY INSIGHTS ENGINE
 * Provides community-driven insights and popular searches
 */

import { createClient } from '@/lib/supabase/client';
import { logger } from '@/lib/logger';

export interface PopularSearch {
  query: string;
  count: number;
  averageSimilarity: number;
  languages: string[];
}

export interface SimilarUser {
  userId: string;
  similarity: number;
  sharedInterests: string[];
}

export interface CommunityAnnotation {
  id: string;
  passage: string;
  userId: string;
  annotation: string;
  upvotes: number;
  downvotes: number;
  tags: string[];
  timestamp: number;
}

export class CommunityInsightsEngine {
  private supabase;

  constructor() {
    this.supabase = createClient();
  }

  /**
   * Get popular searches from the community
   */
  async getPopularSearches(limit: number = 10): Promise<PopularSearch[]> {
    try {
      if (!this.supabase) {
        return this.getDefaultPopularSearches(limit);
      }

      const { data, error } = await this.supabase
        .from('semantic_searches')
        .select('query_text, results, search_type')
        .order('created_at', { ascending: false })
        .limit(1000);

      if (error) {
        logger.error('Error fetching popular searches:', error);
        return this.getDefaultPopularSearches(limit);
      }

      // Aggregate searches
      const searchCounts = new Map<string, { count: number; similarities: number[]; languages: Set<string> }>();

      (data || []).forEach((search: any) => {
        const query = search.query_text.toLowerCase().trim();
        const current = searchCounts.get(query) || {
          count: 0,
          similarities: [],
          languages: new Set<string>()
        };

        current.count++;
        
        // Extract similarity scores from results
        if (search.results && Array.isArray(search.results)) {
          search.results.forEach((result: any) => {
            if (result.similarity) {
              current.similarities.push(result.similarity);
            }
            if (result.language) {
              current.languages.add(result.language);
            }
          });
        }

        searchCounts.set(query, current);
      });

      // Convert to PopularSearch array
      const popular: PopularSearch[] = Array.from(searchCounts.entries())
        .map(([query, data]) => ({
          query,
          count: data.count,
          averageSimilarity: data.similarities.length > 0
            ? data.similarities.reduce((sum, s) => sum + s, 0) / data.similarities.length
            : 0.7,
          languages: Array.from(data.languages)
        }))
        .sort((a, b) => b.count - a.count)
        .slice(0, limit);

      return popular;
    } catch (error) {
      logger.error('Error getting popular searches:', error);
      return this.getDefaultPopularSearches(limit);
    }
  }

  /**
   * Find similar users based on search patterns
   */
  async findSimilarUsers(userId: string, limit: number = 5): Promise<SimilarUser[]> {
    try {
      if (!this.supabase) return [];

      // Get current user profile
      const { data: currentUser } = await this.supabase
        .from('user_profiles')
        .select('theological_interests, search_patterns')
        .eq('user_id', userId)
        .single();

      if (!currentUser) return [];

      // Get other users
      const { data: otherUsers, error } = await this.supabase
        .from('user_profiles')
        .select('user_id, theological_interests, search_patterns')
        .neq('user_id', userId)
        .limit(100);

      if (error || !otherUsers) return [];

      // Calculate similarities
      const similar: SimilarUser[] = otherUsers
        .map((user: any) => {
          const similarity = this.calculateUserSimilarity(currentUser, user);
          const sharedInterests = this.getSharedInterests(
            currentUser.theological_interests || [],
            user.theological_interests || []
          );

          return {
            userId: user.user_id,
            similarity,
            sharedInterests
          };
        })
        .filter(user => user.similarity > 0.5) // Only show users with >50% similarity
        .sort((a, b) => b.similarity - a.similarity)
        .slice(0, limit);

      return similar;
    } catch (error) {
      logger.error('Error finding similar users:', error);
      return [];
    }
  }

  /**
   * Get community annotations for a passage
   */
  async getCommunityAnnotations(passage: string, limit: number = 5): Promise<CommunityAnnotation[]> {
    try {
      if (!this.supabase) return [];

      const { data, error } = await this.supabase
        .from('community_annotations')
        .select('*')
        .eq('passage', passage)
        .order('upvotes', { ascending: false })
        .order('created_at', { ascending: false })
        .limit(limit);

      if (error) {
        logger.error('Error fetching annotations:', error);
        return [];
      }

      return (data || []).map((annotation: any) => ({
        id: annotation.id,
        passage: annotation.passage,
        userId: annotation.user_id,
        annotation: annotation.annotation,
        upvotes: annotation.upvotes || 0,
        downvotes: annotation.downvotes || 0,
        tags: annotation.tags || [],
        timestamp: new Date(annotation.created_at).getTime()
      }));
    } catch (error) {
      logger.error('Error getting community annotations:', error);
      return [];
    }
  }

  /**
   * Add community annotation
   */
  async addAnnotation(
    userId: string,
    passage: string,
    annotation: string,
    tags: string[] = []
  ): Promise<boolean> {
    try {
      if (!this.supabase) return false;

      const { error } = await this.supabase
        .from('community_annotations')
        .insert({
          user_id: userId,
          passage,
          annotation,
          tags,
          upvotes: 0,
          downvotes: 0
        });

      if (error) {
        logger.error('Error adding annotation:', error);
        return false;
      }

      return true;
    } catch (error) {
      logger.error('Error adding annotation:', error);
      return false;
    }
  }

  /**
   * Get trending theological topics
   */
  async getTrendingTopics(days: number = 7, limit: number = 10): Promise<Array<{ topic: string; searches: number }>> {
    try {
      if (!this.supabase) return [];

      const since = new Date();
      since.setDate(since.getDate() - days);

      const { data, error } = await this.supabase
        .from('semantic_searches')
        .select('query_text, results')
        .gte('created_at', since.toISOString())
        .limit(500);

      if (error || !data) return [];

      // Extract topics from queries and results
      const topicCounts = new Map<string, number>();

      data.forEach((search: any) => {
        // Extract topics from query
        const query = search.query_text.toLowerCase();
        const topics = this.extractTopicsFromQuery(query);

        topics.forEach(topic => {
          topicCounts.set(topic, (topicCounts.get(topic) || 0) + 1);
        });

        // Extract topics from result tags
        if (search.results && Array.isArray(search.results)) {
          search.results.forEach((result: any) => {
            const tags = [...(result.thematicTags || []), ...(result.semanticDomain || [])];
            tags.forEach((tag: string) => {
              topicCounts.set(tag.toLowerCase(), (topicCounts.get(tag.toLowerCase()) || 0) + 1);
            });
          });
        }
      });

      return Array.from(topicCounts.entries())
        .map(([topic, searches]) => ({ topic, searches }))
        .sort((a, b) => b.searches - a.searches)
        .slice(0, limit);
    } catch (error) {
      logger.error('Error getting trending topics:', error);
      return [];
    }
  }

  // =======================
  // PRIVATE HELPER METHODS
  // =======================

  private getDefaultPopularSearches(limit: number): PopularSearch[] {
    return [
      { query: 'divine love', count: 42, averageSimilarity: 0.85, languages: ['greek', 'hebrew'] },
      { query: 'covenant faithfulness', count: 38, averageSimilarity: 0.82, languages: ['hebrew', 'greek'] },
      { query: 'grace and mercy', count: 35, averageSimilarity: 0.88, languages: ['greek'] },
      { query: 'kingdom of God', count: 31, averageSimilarity: 0.79, languages: ['greek', 'hebrew'] },
      { query: 'salvation through faith', count: 28, averageSimilarity: 0.86, languages: ['greek'] }
    ].slice(0, limit);
  }

  private calculateUserSimilarity(user1: any, user2: any): number {
    const interests1 = new Set(user1.theological_interests || []);
    const interests2 = new Set(user2.theological_interests || []);
    
    const shared = Array.from(interests1).filter(i => interests2.has(i)).length;
    const total = new Set([...interests1, ...interests2]).size;

    return total > 0 ? shared / total : 0;
  }

  private getSharedInterests(interests1: string[], interests2: string[]): string[] {
    const set1 = new Set(interests1);
    return interests2.filter(i => set1.has(i));
  }

  private extractTopicsFromQuery(query: string): string[] {
    // Extract theological topics from query
    const topics: string[] = [];
    
    const topicKeywords: { [key: string]: string } = {
      'love': 'agape',
      'grace': 'charis',
      'faith': 'pistis',
      'salvation': 'soteriology',
      'covenant': 'covenant',
      'kingdom': 'eschatology',
      'resurrection': 'eschatology',
      'redemption': 'soteriology',
      'mercy': 'theology',
      'forgiveness': 'soteriology'
    };

    Object.entries(topicKeywords).forEach(([keyword, topic]) => {
      if (query.includes(keyword)) {
        topics.push(topic);
      }
    });

    return topics;
  }
}

export const communityInsights = new CommunityInsightsEngine();

