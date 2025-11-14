/**
 * 🦆 USER LEARNING PROFILE SYSTEM
 * Tracks and learns from user behavior to personalize results
 */

import { createClient } from '@/lib/supabase/client';
import { logger } from '@/lib/logger';
import { DEFAULT_VOICE_ID } from '@/lib/constants/voice-options';

export type ExpertiseLevel = 'beginner' | 'intermediate' | 'scholar';
export type LanguagePreference = 'greek' | 'hebrew' | 'aramaic';

export interface UserLearningProfile {
  userId: string;
  searchPatterns: Map<string, number>; // query -> frequency
  preferredLanguages: LanguagePreference[];
  preferredUiLanguage: string;
  preferredVoiceId: string;
  authorialWindow: string;
  theologicalInterests: string[];
  expertiseLevel: ExpertiseLevel;
  denominationBackground?: string;
  clickedResults: Array<{
    passage?: string;
    lemma?: string;
    themes: string[];
    timestamp: number;
  }>;
  completedLessons: string[];
  lastActive: number;
  createdAt: number;
}

export class PersonalizedTheologicalAI {
  private supabase;

  constructor() {
    this.supabase = createClient();
  }

  /**
   * Get or create user profile
   */
  async getUserProfile(userId: string): Promise<UserLearningProfile> {
    try {
      if (!this.supabase) {
        return this.createDefaultProfile(userId);
      }

      const { data, error } = await this.supabase
        .from('user_profiles')
        .select('*')
        .eq('user_id', userId)
        .single();

      if (error || !data) {
        return this.createDefaultProfile(userId);
      }

      // Convert stored data to profile format
      return {
        userId: data.user_id,
        searchPatterns: new Map(Object.entries(data.search_patterns || {})),
        preferredLanguages: data.preferred_languages || ['greek', 'hebrew'],
        preferredUiLanguage: data.preferred_ui_language || 'en',
        preferredVoiceId: data.preferred_voice_id || DEFAULT_VOICE_ID,
        authorialWindow: data.authorial_window || '7d',
        theologicalInterests: data.theological_interests || [],
        expertiseLevel: data.expertise_level || 'intermediate',
        denominationBackground: data.denomination_background,
        clickedResults: data.clicked_results || [],
        completedLessons: data.completed_lessons || [],
        lastActive: data.last_active || Date.now(),
        createdAt: data.created_at || Date.now()
      };
    } catch (error) {
      logger.error('Error fetching user profile:', error);
      return this.createDefaultProfile(userId);
    }
  }

  /**
   * Learn from user search
   */
  async learnFromSearch(userId: string, query: string, results: any[], clickedResults?: any[]) {
    try {
      const profile = await this.getUserProfile(userId);

      // Update search patterns
      const currentFreq = profile.searchPatterns.get(query) || 0;
      profile.searchPatterns.set(query, currentFreq + 1);

      // Extract theological interests from results
      if (results.length > 0) {
        const themes = this.extractThemesFromResults(results);
        profile.theologicalInterests = this.mergeInterests(profile.theologicalInterests, themes);
      }

      // Learn from clicked results
      if (clickedResults && clickedResults.length > 0) {
        clickedResults.forEach(result => {
          profile.clickedResults.push({
            passage: result.passage,
            lemma: result.lemma,
            themes: result.thematicTags || result.semanticDomain || [],
            timestamp: Date.now()
          });
        });

        // Update preferred languages from clicked results
        const clickedLanguages = clickedResults
          .filter(r => r.language)
          .map(r => r.language) as LanguagePreference[];
        
        if (clickedLanguages.length > 0) {
          profile.preferredLanguages = this.updateLanguagePreferences(
            profile.preferredLanguages,
            clickedLanguages
          );
        }
      }

      // Assess expertise level
      profile.expertiseLevel = this.assessExpertiseLevel(query, profile);

      // Update last active
      profile.lastActive = Date.now();

      // Save profile
      await this.saveUserProfile(userId, profile);

      logger.debug(`Learned from search: ${query} for user ${userId}`);
    } catch (error) {
      logger.error('Error learning from search:', error);
    }
  }

  /**
   * Get personalized search results
   */
  async getPersonalizedResults(
    userId: string,
    query: string,
    baseResults: any[]
  ): Promise<any[]> {
    try {
      const profile = await this.getUserProfile(userId);

      // Personalize results
      const personalized = baseResults.map(result => ({
        ...result,
        personalizedRanking: this.calculatePersonalRelevance(result, profile),
        explanationLevel: this.adjustExplanationDepth(profile.expertiseLevel),
        recommendedTags: this.getRecommendedTags(profile)
      }));

      // Sort by personal relevance
      personalized.sort((a, b) => 
        (b.personalizedRanking || 0) - (a.personalizedRanking || 0)
      );

      return personalized;
    } catch (error) {
      logger.error('Error personalizing results:', error);
      return baseResults;
    }
  }

  /**
   * Get recommended searches based on user profile
   */
  async getRecommendedSearches(userId: string): Promise<string[]> {
    try {
      const profile = await this.getUserProfile(userId);

      // Generate recommendations based on interests and past searches
      const recommendations: string[] = [];

      // Add searches related to interests
      profile.theologicalInterests.slice(0, 3).forEach(interest => {
        recommendations.push(`${interest} in Scripture`);
        recommendations.push(`Biblical ${interest}`);
      });

      // Add similar searches to popular ones
      const topSearches = Array.from(profile.searchPatterns.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3)
        .map(([query]) => query);

      topSearches.forEach(query => {
        // Generate variations
        recommendations.push(`More about ${query}`);
      });

      return recommendations.slice(0, 5);
    } catch (error) {
      logger.error('Error generating recommendations:', error);
      return [];
    }
  }

  // =======================
  // PRIVATE HELPER METHODS
  // =======================

  private createDefaultProfile(userId: string): UserLearningProfile {
    return {
      userId,
      searchPatterns: new Map(),
      preferredLanguages: ['greek', 'hebrew'],
      preferredUiLanguage: 'en',
      preferredVoiceId: DEFAULT_VOICE_ID,
      authorialWindow: '7d',
      theologicalInterests: [],
      expertiseLevel: 'intermediate',
      clickedResults: [],
      completedLessons: [],
      lastActive: Date.now(),
      createdAt: Date.now()
    };
  }

  private async saveUserProfile(userId: string, profile: UserLearningProfile) {
    if (!this.supabase) return;

    try {
      await this.supabase
        .from('user_profiles')
        .upsert({
          user_id: userId,
          search_patterns: Object.fromEntries(profile.searchPatterns),
          preferred_languages: profile.preferredLanguages,
          preferred_ui_language: profile.preferredUiLanguage,
          preferred_voice_id: profile.preferredVoiceId,
          authorial_window: profile.authorialWindow,
          theological_interests: profile.theologicalInterests,
          expertise_level: profile.expertiseLevel,
          denomination_background: profile.denominationBackground,
          clicked_results: profile.clickedResults,
          completed_lessons: profile.completedLessons,
          last_active: profile.lastActive,
          updated_at: Date.now()
        }, {
          onConflict: 'user_id'
        });
    } catch (error) {
      logger.error('Error saving user profile:', error);
    }
  }

  private extractThemesFromResults(results: any[]): string[] {
    const themes = new Set<string>();

    results.forEach(result => {
      if (result.thematicTags) {
        result.thematicTags.forEach((tag: string) => themes.add(tag));
      }
      if (result.semanticDomain) {
        result.semanticDomain.forEach((domain: string) => themes.add(domain));
      }
    });

    return Array.from(themes);
  }

  private mergeInterests(current: string[], newThemes: string[]): string[] {
    const merged = new Set([...current, ...newThemes]);
    return Array.from(merged).slice(0, 20); // Keep top 20 interests
  }

  private updateLanguagePreferences(
    current: LanguagePreference[],
    clicked: LanguagePreference[]
  ): LanguagePreference[] {
    const preferences = new Map<LanguagePreference, number>();

    // Weight existing preferences
    current.forEach(lang => preferences.set(lang, 2));

    // Add weight for clicked languages
    clicked.forEach(lang => {
      preferences.set(lang, (preferences.get(lang) || 0) + 1);
    });

    // Sort by weight and return top languages
    return Array.from(preferences.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 2)
      .map(([lang]) => lang);
  }

  private assessExpertiseLevel(query: string, profile: UserLearningProfile): ExpertiseLevel {
    // Analyze query complexity
    const hasOriginalLanguage = /\b(λογος|charis|agape|chesed|berit)\b/i.test(query);
    const hasTechnicalTerms = /\b(exegesis|hermeneutics|soteriology|eschatology)\b/i.test(query);
    const queryLength = query.split(/\s+/).length;

    // Analyze profile activity
    const totalSearches = Array.from(profile.searchPatterns.values())
      .reduce((sum, freq) => sum + freq, 0);
    const hasAdvancedInterests = profile.theologicalInterests.some(interest =>
      ['soteriology', 'christology', 'pneumatology', 'eschatology'].includes(interest.toLowerCase())
    );

    // Determine level
    if (hasOriginalLanguage && hasTechnicalTerms && totalSearches > 50 && hasAdvancedInterests) {
      return 'scholar';
    } else if (totalSearches > 20 || hasOriginalLanguage || hasTechnicalTerms) {
      return 'intermediate';
    } else {
      return 'beginner';
    }
  }

  private calculatePersonalRelevance(result: any, profile: UserLearningProfile): number {
    let relevance = 0.5; // Base relevance

    // Boost if matches preferred language
    if (result.language && profile.preferredLanguages.includes(result.language)) {
      relevance += 0.2;
    }

    // Boost if matches theological interests
    const resultThemes = [
      ...(result.thematicTags || []),
      ...(result.semanticDomain || [])
    ];
    
    const matchingInterests = resultThemes.filter(theme =>
      profile.theologicalInterests.some(interest =>
        interest.toLowerCase().includes(theme.toLowerCase()) ||
        theme.toLowerCase().includes(interest.toLowerCase())
      )
    );

    relevance += matchingInterests.length * 0.15;

    // Boost if similar to clicked results
    const similarToClicked = profile.clickedResults.some(clicked => {
      if (result.passage && clicked.passage) {
        return result.passage === clicked.passage;
      }
      if (result.lemma && clicked.lemma) {
        return result.lemma === clicked.lemma;
      }
      return false;
    });

    if (similarToClicked) {
      relevance += 0.2;
    }

    return Math.min(relevance, 1.0); // Cap at 1.0
  }

  private adjustExplanationDepth(level: ExpertiseLevel): 'simple' | 'detailed' | 'scholarly' {
    switch (level) {
      case 'beginner':
        return 'simple';
      case 'intermediate':
        return 'detailed';
      case 'scholar':
        return 'scholarly';
      default:
        return 'detailed';
    }
  }

  private getRecommendedTags(profile: UserLearningProfile): string[] {
    return profile.theologicalInterests.slice(0, 5);
  }
}

export const personalizedAI = new PersonalizedTheologicalAI();

