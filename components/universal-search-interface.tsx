/**
 * Universal Search Interface
 * Comprehensive biblical search across all sacred texts
 */

'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { universalSearch, UniversalSearchResult, TemporalAnalysis } from '@/lib/services/universal-search';
import { Loader2, Sparkles, Clock, BookOpen, Globe } from 'lucide-react';

type SearchMode = 'universal' | 'temporal';

export function UniversalSearchInterface() {
  const [searchMode, setSearchMode] = useState<SearchMode>('universal');
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<UniversalSearchResult[]>([]);
  const [temporalResults, setTemporalResults] = useState<TemporalAnalysis | null>(null);
  
  // Temporal search settings
  const [timeline, setTimeline] = useState({ start: -2000, end: 2024 }); // 2000 BC to present
  
  // Search scope
  const [selectedScopes, setSelectedScopes] = useState<Array<'biblical' | 'apocryphal' | 'church-fathers' | 'historical'>>([
    'biblical', 'apocryphal', 'church-fathers', 'historical'
  ]);

  const handleUniversalSearch = async () => {
    if (!query.trim()) return;

    setLoading(true);
    setError(null);
    setResults([]);
    setTemporalResults(null);

    try {
      switch (searchMode) {
        case 'universal':
          const universalResults = await universalSearch.universalSearch({
            query,
            searchScope: selectedScopes,
            similarityThreshold: 0.7,
            maxResults: 30
          });
          setResults(universalResults);
          break;

        case 'temporal':
          const temporalAnalysis = await universalSearch.temporalSearch(query, timeline);
          setTemporalResults(temporalAnalysis);
          break;
      }
    } catch (err: any) {
      console.error('Universal search failed:', err);
      setError(err.message || 'Search failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const searchModes = [
    {
      id: 'universal' as SearchMode,
      label: 'Universal Search',
      description: 'Search the extra-biblical sources once they are loaded',
      icon: Sparkles
    },
    {
      id: 'temporal' as SearchMode,
      label: '🕰️ Temporal Search',
      description: 'Track themes across the loaded sources by period',
      icon: Clock
    }
  ];

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* HEADER */}
      <div className="text-center py-12 px-4">
        <h1 className="text-6xl md:text-7xl font-serif font-bold mb-4 text-foreground">
          Universal Search
        </h1>
        <p className="text-xl text-muted-foreground max-w-3xl mx-auto font-serif">
          Search beyond the biblical corpus: apocrypha, church fathers, and other traditions, with the same
          original-language tools.
        </p>
      </div>

      {/* HONEST STATE: the corpus behind this page has no rows yet. */}
      <div className="max-w-4xl mx-auto px-4 mb-8">
        <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-5">
          <h2 className="font-serif font-bold text-amber-700 dark:text-amber-400 mb-2">
            Preview: no extra-biblical texts are loaded
          </h2>
          <p className="text-sm text-amber-800 dark:text-amber-300">
            The repository this page searches is empty, so results stay empty until texts are loaded. An empty answer
            here means the data is absent, not that a term never appears. The biblical corpus is searchable from the{' '}
            <Link href="/search" className="underline">
              main search
            </Link>
            .
          </p>
        </div>
      </div>

      {/* SEARCH MODES */}
      <div className="max-w-6xl mx-auto px-4 mb-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {searchModes.map((mode) => {
            const Icon = mode.icon;
            return (
              <button
                key={mode.id}
                onClick={() => {
                  setSearchMode(mode.id);
                  setResults([]);
                  setTemporalResults(null);
                }}
                className={`p-6 rounded-2xl text-left transition-all ${
                  searchMode === mode.id
                    ? 'bg-accent/20 border-2 border-accent shadow-lg'
                    : 'bg-card border border-border hover:bg-muted/50'
                }`}
              >
                <div className="text-2xl mb-2">
                  <Icon className={`h-6 w-6 ${searchMode === mode.id ? 'text-accent' : 'text-muted-foreground'}`} />
                </div>
                <h3 className={`font-serif font-bold text-lg mb-2 ${searchMode === mode.id ? 'text-foreground' : 'text-muted-foreground'}`}>{mode.label}</h3>
                <p className="text-sm text-muted-foreground">{mode.description}</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* TIMELINE SLIDER (for temporal search) */}
      {searchMode === 'temporal' && (
        <div className="max-w-4xl mx-auto mb-8 px-4">
          <div className="p-6 bg-card rounded-2xl border border-border shadow-lg">
            <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
              <span className="text-sm font-semibold text-foreground">
                {timeline.start < 0 ? `${Math.abs(timeline.start)} BC` : `${timeline.start} AD`}
              </span>
              <span className="text-lg font-bold text-foreground">Temporal Range</span>
              <span className="text-sm font-semibold text-foreground">
                {timeline.end < 0 ? `${Math.abs(timeline.end)} BC` : `${timeline.end} AD`}
              </span>
            </div>
            <div className="space-y-4">
              <div>
                <label className="text-sm text-foreground mb-2 block font-semibold">Start Year</label>
                <input
                  type="range"
                  min="-4000"
                  max="2024"
                  value={timeline.start}
                  onChange={(e) => setTimeline({ ...timeline, start: parseInt(e.target.value) })}
                  className="w-full"
                />
                <div className="text-xs text-muted-foreground mt-1">
                  {timeline.start < 0 ? `${Math.abs(timeline.start)} BC` : `${timeline.start} AD`}
                </div>
              </div>
              <div>
                <label className="text-sm text-foreground mb-2 block font-semibold">End Year</label>
                <input
                  type="range"
                  min="-4000"
                  max="2024"
                  value={timeline.end}
                  onChange={(e) => setTimeline({ ...timeline, end: parseInt(e.target.value) })}
                  className="w-full"
                />
                <div className="text-xs text-muted-foreground mt-1">
                  {timeline.end < 0 ? `${Math.abs(timeline.end)} BC` : `${timeline.end} AD`}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SEARCH INPUT */}
      <div className="max-w-4xl mx-auto px-4 mb-6">
        <div className="bg-card rounded-2xl p-2 border border-border shadow-lg">
          <div className="flex gap-2 flex-col sm:flex-row">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                searchMode === 'universal'
                  ? 'Search the extra-biblical texts once they are loaded...'
                  : 'Track a theme across the loaded sources by period...'
              }
              className="flex-1 px-6 py-4 text-lg bg-background border border-input rounded-lg focus:ring-2 focus:ring-accent focus:border-accent text-foreground placeholder:text-muted-foreground"
              onKeyPress={(e) => e.key === 'Enter' && handleUniversalSearch()}
            />
            <button
              onClick={handleUniversalSearch}
              disabled={loading || !query.trim()}
              className="bg-accent text-accent-foreground px-8 py-4 rounded-xl font-bold text-lg hover:opacity-90 transition-all disabled:opacity-50 disabled:cursor-not-allowed min-w-32 shadow-md"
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

      {/* SOURCE FILTERS — same scope list the "universal" mode searches. */}
      {searchMode === 'universal' && (
        <div className="max-w-4xl mx-auto px-4 mb-8">
          <div className="flex flex-wrap gap-2 justify-center">
            {[
              { id: 'biblical', label: 'Biblical Texts', icon: BookOpen },
              { id: 'apocryphal', label: 'Apocrypha', icon: Globe },
              { id: 'church-fathers', label: 'Church Fathers', icon: Sparkles },
              { id: 'historical', label: 'Historical Context', icon: Clock }
            ].map((source) => {
              const Icon = source.icon;
              const isSelected = selectedScopes.includes(source.id as any);
              return (
                <label
                  key={source.id}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg cursor-pointer transition-all ${
                    isSelected
                      ? 'bg-yellow-400/20 border-2 border-yellow-400'
                      : 'bg-white/10 border border-white/20 hover:bg-white/15'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setSelectedScopes([...selectedScopes, source.id as any]);
                      } else {
                        setSelectedScopes(selectedScopes.filter(s => s !== source.id));
                      }
                    }}
                    className="rounded"
                  />
                  <Icon className="h-4 w-4" />
                  <span className="text-sm">{source.label}</span>
                </label>
              );
            })}
          </div>
        </div>
      )}

      {/* ERROR */}
      {error && (
        <div className="max-w-4xl mx-auto px-4 mb-6">
          <div className="bg-red-500/20 border border-red-400 rounded-xl p-4">
            <p className="text-red-200">{error}</p>
          </div>
        </div>
      )}

      {/* RESULTS */}
      {results.length > 0 && (
        <div className="max-w-6xl mx-auto px-4 space-y-6 pb-12">
          <div className="text-center">
            <h2 className="text-3xl font-serif font-bold mb-2 text-burgundy">
              Search Results
            </h2>
            <p className="text-gray-300">
              Found {results.length} {results.length === 1 ? 'result' : 'results'} across sacred texts
            </p>
          </div>

          {results.map((result, index) => (
            <div
              key={result.id || index}
              className="bg-card rounded-2xl border border-border p-6 hover:shadow-lg transition-all"
            >
              <div className="flex items-start justify-between mb-4 flex-wrap gap-2">
                <div>
                  <h3 className="text-xl font-serif font-bold text-foreground mb-1">
                    {result.sourceName}
                    {result.passageReference && (
                      <span className="text-sm text-muted-foreground ml-2">
                        {result.passageReference}
                      </span>
                    )}
                  </h3>
                  <div className="flex items-center gap-2 flex-wrap mt-2">
                    <span className="bg-purple-100 text-purple-800 px-3 py-1 rounded-full text-sm">
                      {result.sourceType}
                    </span>
                    <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm">
                      {result.sourceLanguage}
                    </span>
                    <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-semibold">
                      {Math.round(result.similarity * 100)}% Match
                    </span>
                  </div>
                </div>
              </div>

              <div className="bg-muted/50 rounded-lg p-4 mb-4 border border-border">
                <p className="text-card-foreground leading-relaxed text-lg font-serif">
                  {result.translationText || result.textContent}
                </p>
                {result.originalLanguageText && (
                  <p className="text-muted-foreground mt-3 text-sm italic">
                    <strong>Original:</strong> {result.originalLanguageText}
                  </p>
                )}
              </div>

              {result.theologicalTags && result.theologicalTags.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {result.theologicalTags.slice(0, 5).map((tag, tagIndex) => (
                    <span
                      key={tagIndex}
                      className="bg-accent/20 text-accent-foreground px-3 py-1 rounded-full text-xs"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}

              {result.timePeriod && (
                <div className="mt-3 text-sm text-muted-foreground">
                  <strong>Period:</strong>{' '}
                  {result.timePeriod.start < 0
                    ? `${Math.abs(result.timePeriod.start)} BC`
                    : `${result.timePeriod.start} AD`}{' '}
                  to{' '}
                  {result.timePeriod.end < 0
                    ? `${Math.abs(result.timePeriod.end)} BC`
                    : `${result.timePeriod.end} AD`}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* TEMPORAL RESULTS */}
      {temporalResults && (
        <div className="max-w-6xl mx-auto px-4 space-y-6 pb-12">
          <div className="text-center">
            <h2 className="text-3xl font-serif font-bold mb-2 text-foreground">
              Temporal Development
            </h2>
            <p className="text-muted-foreground font-serif">{temporalResults.evolutionNotes}</p>
          </div>

          {temporalResults.timeline.map((period, periodIndex) => (
            <div
              key={periodIndex}
              className="bg-card rounded-2xl border border-border p-6 shadow-lg"
            >
              <h3 className="text-2xl font-serif font-bold text-foreground mb-4">
                {period.period}
              </h3>

              {period.texts.length > 0 && (
                <div className="space-y-4 mb-4">
                  {period.texts.slice(0, 3).map((text, textIndex) => (
                    <div
                      key={textIndex}
                      className="bg-muted/50 rounded-lg p-4 border border-border"
                    >
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-sm font-semibold text-accent">
                          {text.sourceName}
                        </span>
                        {text.passageReference && (
                          <span className="text-xs text-muted-foreground">
                            {text.passageReference}
                          </span>
                        )}
                      </div>
                      <p className="text-card-foreground">{text.textContent.substring(0, 200)}...</p>
                    </div>
                  ))}
                </div>
              )}

              {period.keyFigures.length > 0 && (
                <div className="mb-2">
                  <strong className="text-foreground">Key Figures: </strong>
                  <span className="text-muted-foreground">{period.keyFigures.join(', ')}</span>
                </div>
              )}

              {period.developments.length > 0 && (
                <div>
                  <strong className="text-foreground">Key Developments:</strong>
                  <ul className="list-disc list-inside text-muted-foreground mt-1">
                    {period.developments.map((dev, devIndex) => (
                      <li key={devIndex} className="text-sm">{dev}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* EMPTY STATE */}
      {!loading && results.length === 0 && !temporalResults && query && !error && (
        <div className="max-w-2xl mx-auto text-center py-12 px-4">
          <BookOpen className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
          <h3 className="text-2xl font-serif font-bold mb-2 text-foreground">No extra-biblical texts are loaded</h3>
          <p className="text-muted-foreground font-serif">
            The query ran, but the repository behind this page has no rows. The empty result reflects missing data,
            not an absent term. The biblical corpus is available from the{' '}
            <Link href="/search" className="text-accent underline">
              main search
            </Link>
            .
          </p>
        </div>
      )}
    </div>
  );
}

