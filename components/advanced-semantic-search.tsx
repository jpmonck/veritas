'use client';

import { useState, useEffect } from 'react';
import { semanticBibleSearch } from '@/lib/services/semantic-bible-search';
import { personalizedAI } from '@/lib/services/user-learning-profile';
import { communityInsights } from '@/lib/services/community-insights';
import { PerformanceMonitor } from '@/lib/services/performance-monitor';
import { Loader2, Search, Sparkles, Globe, TrendingUp, TrendingDown, Users } from 'lucide-react';

type SearchMode = 'semantic' | 'cross-linguistic' | 'thematic-trajectory';

interface SearchResult {
  reference?: string;
  text?: string;
  passage?: string;
  translation?: string;
  word?: string;
  originalText?: string;
  similarity: number;
  thematicTags?: string[];
  linguisticFeatures?: string[];
  crossReferences?: string[];
  matchExplanation?: string;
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

export function AdvancedSemanticSearch() {
  const [query, setQuery] = useState('');
  const [searchMode, setSearchMode] = useState<SearchMode>('semantic');
  const [targetLanguage, setTargetLanguage] = useState<'greek' | 'hebrew'>('greek');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [popularSearches, setPopularSearches] = useState<Array<{ query: string; count: number }>>([]);
  const [recommendedSearches, setRecommendedSearches] = useState<string[]>([]);
  const [userId, setUserId] = useState<string | null>(null);

  // Get user ID on mount (if authenticated)
  useEffect(() => {
    const getUserId = async () => {
      try {
        const { createClient } = await import('@/lib/supabase/client');
        const supabase = createClient();
        if (supabase) {
          const { data: { user } } = await supabase.auth.getUser();
          if (user) {
            setUserId(user.id);
          }
        }
      } catch (error) {
        // Not authenticated or Supabase not configured
      }
    };

    getUserId();
  }, []);

  // Load popular searches and recommendations on mount
  useEffect(() => {
    const loadCommunityData = async () => {
      try {
        const popular = await communityInsights.getPopularSearches(5);
        setPopularSearches(popular.map(p => ({ query: p.query, count: p.count })));

        // Get user recommendations if authenticated
        if (userId) {
          try {
            const recommended = await personalizedAI.getRecommendedSearches(userId);
            setRecommendedSearches(recommended);
          } catch (err) {
            // Recommendations might fail if profile doesn't exist yet
            console.debug('Could not load recommendations:', err);
          }
        }
      } catch (error) {
        console.error('Error loading community data:', error);
        // No stored popular searches to show; never invent counts.
        setPopularSearches([]);
      }
    };

    loadCommunityData();
  }, [userId]);

  const handleSemanticSearch = async () => {
    if (!query.trim()) return;

    setLoading(true);
    setError(null);
    setResults([]);

    const startTime = typeof performance !== 'undefined' ? performance.now() : Date.now();

    try {
      let searchResults: SearchResult[] = [];

      switch (searchMode) {
        case 'semantic':
          searchResults = await semanticBibleSearch.semanticSearch({
            query,
            searchType: 'thematic',
            languages: ['greek', 'hebrew'],
            similarityThreshold: 0.75,
            maxResults: 20
          });
          break;

        case 'cross-linguistic':
          searchResults = await semanticBibleSearch.crossLinguisticSearch(query, targetLanguage);
          break;

        case 'thematic-trajectory':
          searchResults = await semanticBibleSearch.analyzeThematicDevelopment(query, 'testament');
          break;
      }

      // Personalize results if user is authenticated
      if (userId && searchResults.length > 0) {
        searchResults = await personalizedAI.getPersonalizedResults(userId, query, searchResults);
      }

      setResults(searchResults || []);

      // Track performance
      PerformanceMonitor.trackPerformance(
        query,
        startTime,
        searchResults.length
      );

      // Learn from search if authenticated
      if (userId) {
        await personalizedAI.learnFromSearch(userId, query, searchResults);
      }
    } catch (err: any) {
      console.error('Search failed:', err);
      setError(err.message || 'Search failed. Please try again.');
      
      // Track error
      PerformanceMonitor.trackPerformance(
        query,
        startTime,
        0,
        err
      );
    } finally {
      setLoading(false);
    }
  };

  const searchModes = [
    {
      id: 'semantic' as SearchMode,
      label: '🧠 Semantic Search',
      description: 'Find conceptually similar passages',
      icon: Sparkles
    },
    {
      id: 'cross-linguistic' as SearchMode,
      label: '🌍 Cross-Linguistic',
      description: 'Search across Greek/Hebrew/Aramaic',
      icon: Globe
    },
    {
      id: 'thematic-trajectory' as SearchMode,
      label: '📈 Thematic Trajectory',
      description: 'Track theme development across Scripture',
      icon: TrendingUp
    }
  ];

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8 text-center">
          <h1 className="text-5xl md:text-6xl font-serif font-bold text-foreground mb-4">
            Semantic Search
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto font-serif">
            Semantic AI-powered search across Greek, Hebrew, and Aramaic. Find concepts, not just keywords.
          </p>
        </div>

      {/* POPULAR SEARCHES & RECOMMENDATIONS */}
      {(popularSearches.length > 0 || recommendedSearches.length > 0) && (
        <div className="mb-6 flex flex-wrap gap-2 justify-center">
          {recommendedSearches.length > 0 && (
            <>
              <span className="text-sm text-muted-foreground font-semibold">Recommended:</span>
              {recommendedSearches.slice(0, 3).map((rec, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setQuery(rec);
                    handleSemanticSearch();
                  }}
                  className="bg-accent/20 text-accent-foreground px-3 py-1 rounded-full text-sm hover:bg-accent/30 transition-colors"
                >
                  {rec}
                </button>
              ))}
            </>
          )}
          {popularSearches.length > 0 && (
            <>
              <span className="text-sm text-muted-foreground font-semibold ml-4">Popular:</span>
              {popularSearches.slice(0, 3).map((pop, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setQuery(pop.query);
                    handleSemanticSearch();
                  }}
                  className="bg-secondary text-secondary-foreground px-3 py-1 rounded-full text-sm hover:opacity-80 transition-colors"
                >
                  {pop.query} ({pop.count})
                </button>
              ))}
            </>
          )}
        </div>
      )}

      {/* SEARCH MODE SELECTOR */}
      <div className="flex gap-4 justify-center mb-8 flex-wrap">
        {searchModes.map((mode) => {
          const Icon = mode.icon;
          return (
            <button
              key={mode.id}
              onClick={() => {
                setSearchMode(mode.id);
                setResults([]);
                setError(null);
              }}
              className={`px-6 py-3 rounded-xl font-semibold transition-all ${
                searchMode === mode.id
                  ? 'bg-accent text-accent-foreground shadow-lg'
                  : 'bg-card text-card-foreground border border-border hover:border-accent'
              }`}
            >
              <div className="flex items-center gap-2">
                <Icon className={`h-5 w-5 ${searchMode === mode.id ? 'text-accent-foreground' : 'text-muted-foreground'}`} />
                <span>{mode.label.replace(/🧠|🌍|📈/g, '').trim()}</span>
              </div>
            </button>
          );
        })}
      </div>

      {/* SEARCH INPUT */}
      <div className="max-w-4xl mx-auto mb-8">
        <div className="bg-card rounded-2xl shadow-lg p-2 border border-border">
          <div className="flex gap-2 flex-col sm:flex-row">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                searchMode === 'semantic'
                  ? "Search for theological concepts like 'covenant faithfulness' or 'divine sovereignty'..."
                  : searchMode === 'cross-linguistic'
                  ? "Find Greek/Hebrew equivalents for English concepts..."
                  : "Trace thematic development like 'kingdom of God' across Scripture..."
              }
              className="flex-1 px-6 py-4 text-lg bg-background border border-input rounded-lg focus:ring-2 focus:ring-accent focus:border-accent outline-none text-foreground placeholder:text-muted-foreground"
              onKeyPress={(e) => e.key === 'Enter' && handleSemanticSearch()}
            />
            {searchMode === 'cross-linguistic' && (
              <select
                value={targetLanguage}
                onChange={(e) => setTargetLanguage(e.target.value as 'greek' | 'hebrew')}
                className="px-4 py-4 border border-input rounded-lg focus:ring-2 focus:ring-accent focus:border-accent bg-background text-foreground"
              >
                <option value="greek">Greek</option>
                <option value="hebrew">Hebrew</option>
              </select>
            )}
            <button
              onClick={handleSemanticSearch}
              disabled={loading || !query.trim()}
              className="bg-accent text-accent-foreground px-8 py-4 rounded-xl font-semibold text-lg hover:opacity-90 transition-all disabled:opacity-50 disabled:cursor-not-allowed min-w-32 shadow-md"
            >
              {loading ? (
                <div className="flex items-center gap-2">
                  <Loader2 className="h-5 w-5 animate-spin" />
                  <span>Searching...</span>
                </div>
              ) : (
                'Search'
              )}
            </button>
          </div>
        </div>
      </div>

      {/* ERROR */}
      {error && (
        <div className="bg-destructive/10 border border-destructive/20 rounded-xl p-4 mb-6 max-w-4xl mx-auto">
          <p className="text-destructive">{error}</p>
        </div>
      )}

      {/* RESULTS */}
      {results.length > 0 && (
        <div className="max-w-6xl mx-auto space-y-6">
          <div className="text-center">
            <h2 className="text-3xl font-serif font-bold text-foreground mb-2">
              Search Results
            </h2>
            <p className="text-muted-foreground font-serif">
              Found {results.length} {results.length === 1 ? 'result' : 'results'}
            </p>
          </div>
          {results.map((result, index) => (
            <div key={index} className="bg-card rounded-2xl shadow-lg border border-border p-6 hover:shadow-xl transition-all">
              {/* Passage/Word Header */}
              <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
                <h3 className="text-xl font-serif font-bold text-foreground">
                  {result.reference || result.word || result.lemma || result.period || 'Passage'}
                </h3>
                <div className="flex items-center gap-2 flex-wrap">
                  {result.similarity !== undefined && (
                    <span className="bg-accent/20 text-accent-foreground px-3 py-1 rounded-full text-sm font-semibold">
                      {Math.min(100, Math.round(result.similarity * 100))}% Match
                    </span>
                  )}
                  {result.language && (
                    <span className="bg-secondary text-secondary-foreground px-3 py-1 rounded-full text-sm">
                      {result.language}
                    </span>
                  )}
                  {result.strongsNumber && (
                    <span className="bg-muted text-muted-foreground px-3 py-1 rounded-full text-sm">
                      {result.strongsNumber}
                    </span>
                  )}
                </div>
              </div>

              {/* Content */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Text/Definition */}
                <div>
                  <h4 className="font-serif font-semibold text-foreground mb-3">Content</h4>
                  <div className="bg-muted/50 rounded-lg p-4 border border-border">
                    {result.text ? (
                      <p className="text-card-foreground italic text-lg leading-relaxed font-serif">
                        “{result.text}”
                        {result.translation && (
                          <span className="ml-2 not-italic text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                            {result.translation}
                          </span>
                        )}
                      </p>
                    ) : result.definition ? (
                      <p className="text-card-foreground text-lg leading-relaxed font-serif">
                        {result.definition}
                      </p>
                    ) : (
                      <p className="text-muted-foreground text-sm">
                        This result carries no stored text or definition.
                      </p>
                    )}
                    {result.originalText && (
                      <p className="text-muted-foreground mt-3 text-sm">
                        <strong>Original:</strong> {result.originalText}
                      </p>
                    )}
                    {result.lemma && (
                      <p className="text-muted-foreground mt-2 text-sm">
                        <strong>Lemma:</strong> {result.lemma}
                      </p>
                    )}
                  </div>
                </div>

                {/* Why this matched — only what the search recorded */}
                {(result.matchExplanation ||
                  (result.thematicTags && result.thematicTags.length > 0) ||
                  (result.semanticDomain && result.semanticDomain.length > 0)) && (
                  <div>
                    <h4 className="font-serif font-semibold text-foreground mb-3">Why this matched</h4>
                    <div className="bg-secondary/50 rounded-lg p-4 border border-border">
                      {result.matchExplanation && (
                        <p className="text-card-foreground leading-relaxed">{result.matchExplanation}</p>
                      )}

                      {/* Thematic Tags */}
                      {result.thematicTags && result.thematicTags.length > 0 && (
                        <div className="mt-4">
                          <div className="flex flex-wrap gap-2">
                            {result.thematicTags.slice(0, 5).map((tag: string, tagIndex: number) => (
                              <span
                                key={tagIndex}
                                className="bg-accent/20 text-accent-foreground px-3 py-1 rounded-full text-sm"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Semantic Domain */}
                      {result.semanticDomain && result.semanticDomain.length > 0 && (
                        <div className="mt-3">
                          <div className="flex flex-wrap gap-1">
                            {result.semanticDomain.map((domain: string, domainIndex: number) => (
                              <span
                                key={domainIndex}
                                className="bg-indigo-100 text-indigo-800 px-2 py-1 rounded text-xs"
                              >
                                {domain}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Cross-Linguistic Matches */}
              {result.cross_linguistic_matches && result.cross_linguistic_matches.length > 0 && (
                <div className="mt-6 pt-6 border-t border-border">
                  <h4 className="font-serif font-semibold text-foreground mb-3">Cross-Linguistic Equivalents</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                    {result.cross_linguistic_matches.map((match: any, matchIndex: number) => (
                      <div
                        key={matchIndex}
                        className="bg-secondary/50 border border-border rounded-xl p-4 hover:shadow-md transition-all"
                      >
                        <div className="flex items-center justify-between mb-2">
                          <span className="bg-accent text-accent-foreground px-2 py-1 rounded text-xs font-semibold">
                            {match.language.toUpperCase()}
                          </span>
                          <span className="text-accent text-sm font-semibold">
                            {Math.round(match.similarity * 100)}%
                          </span>
                        </div>
                        <p className="font-serif font-semibold text-foreground text-lg">{match.word}</p>
                        {match.definition && (
                          <p className="text-muted-foreground text-sm mt-1">{match.definition}</p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Thematic Trajectory - Period */}
              {result.period && (
                <div className="mt-4 pt-4 border-t border-border">
                  <h4 className="font-serif font-semibold text-foreground mb-2">Period: {result.period}</h4>
                  {result.passages && result.passages.length > 0 && (
                    <div className="text-sm text-muted-foreground mb-2">
                      <strong>Passages:</strong> {result.passages.slice(0, 10).join(', ')}
                      {result.passages.length > 10 && ` (+${result.passages.length - 10} more)`}
                    </div>
                  )}
                  {result.key_themes && result.key_themes.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-2">
                      {result.key_themes.map((theme: string, themeIndex: number) => (
                        <span
                          key={themeIndex}
                          className="bg-accent/20 text-accent-foreground px-2 py-1 rounded text-xs"
                        >
                          {theme}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Empty State */}
      {!loading && results.length === 0 && query && !error && (
        <div className="max-w-2xl mx-auto text-center py-12">
          <Search className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
          <h3 className="text-2xl font-serif font-bold text-foreground mb-2">
            No results found
          </h3>
          <p className="text-muted-foreground font-serif">
            Try different search terms or another search mode.
          </p>
        </div>
      )}
      </div>
    </div>
  );
}

