/**
 * Performance Monitoring
 * Benchmarks and optimizes semantic search performance
 */

import { semanticBibleSearch } from './semantic-bible-search';
import { logger } from '@/lib/logger';

interface BenchmarkResult {
  query: string;
  duration: number;
  resultCount: number;
  averageSimilarity: number;
  cacheHit: boolean;
}

interface PerformanceMetrics {
  averageResponseTime: number;
  p95ResponseTime: number;
  p99ResponseTime: number;
  cacheHitRate: number;
  errorRate: number;
  throughput: number;
}

export class PerformanceMonitor {
  private static benchmarkResults: BenchmarkResult[] = [];
  private static metricsHistory: PerformanceMetrics[] = [];

  /**
   * Run comprehensive benchmarks on semantic search
   */
  static async benchmarkSearch(searchMode: 'semantic' | 'cross-linguistic' | 'thematic-trajectory' = 'semantic') {
    // Guard for server-side rendering
    if (typeof performance === 'undefined') {
      logger.warn('Performance API not available');
      return null;
    }

    const testQueries = [
      'grace and mercy',
      'resurrection hope',
      'divine sovereignty',
      'covenant relationship',
      'divine love',
      'covenant faithfulness',
      'kingdom of God',
      'redemption sacrifice',
      'salvation through faith',
      'eternal life'
    ];

    logger.info('Starting semantic search benchmarks...');
    const results: BenchmarkResult[] = [];

    for (const query of testQueries) {
      try {
        const start = typeof performance !== 'undefined' ? performance.now() : Date.now();
        
        let searchResults: any[];
        switch (searchMode) {
          case 'semantic':
            searchResults = await semanticBibleSearch.semanticSearch({
              query,
              searchType: 'thematic',
              languages: ['greek', 'hebrew'],
              similarityThreshold: 0.7,
              maxResults: 10
            });
            break;
          case 'cross-linguistic':
            searchResults = await semanticBibleSearch.crossLinguisticSearch(query, 'greek');
            break;
          case 'thematic-trajectory':
            searchResults = await semanticBibleSearch.analyzeThematicDevelopment(query, 'testament');
            break;
        }

        const duration = typeof performance !== 'undefined' ? performance.now() - start : Date.now() - start;
        const averageSimilarity = searchResults.length > 0
          ? searchResults.reduce((sum, r) => sum + (r.similarity || 0), 0) / searchResults.length
          : 0;

        results.push({
          query,
          duration,
          resultCount: searchResults.length,
          averageSimilarity,
          cacheHit: false // TODO: Track cache hits
        });

        logger.info(`⚡ ${query}: ${duration.toFixed(2)}ms - ${searchResults.length} results (avg similarity: ${(averageSimilarity * 100).toFixed(1)}%)`);
        
        // Rate limiting
        await new Promise(resolve => setTimeout(resolve, 100));
      } catch (error) {
        logger.error(`❌ Benchmark failed for "${query}":`, error);
      }
    }

    this.benchmarkResults = results;
    return this.generateBenchmarkReport(results);
  }

  /**
   * Generate comprehensive benchmark report
   */
  private static generateBenchmarkReport(results: BenchmarkResult[]) {
    const durations = results.map(r => r.duration);
    const sortedDurations = [...durations].sort((a, b) => a - b);
    
    const p50 = sortedDurations[Math.floor(sortedDurations.length * 0.5)];
    const p95 = sortedDurations[Math.floor(sortedDurations.length * 0.95)];
    const p99 = sortedDurations[Math.floor(sortedDurations.length * 0.99)];

    const averageResponseTime = durations.reduce((sum, d) => sum + d, 0) / durations.length;
    const totalResults = results.reduce((sum, r) => sum + r.resultCount, 0);
    const averageSimilarity = results.reduce((sum, r) => sum + r.averageSimilarity, 0) / results.length;

    const report = {
      summary: {
        totalQueries: results.length,
        averageResponseTime: `${averageResponseTime.toFixed(2)}ms`,
        p50ResponseTime: `${p50.toFixed(2)}ms`,
        p95ResponseTime: `${p95.toFixed(2)}ms`,
        p99ResponseTime: `${p99.toFixed(2)}ms`,
        totalResults,
        averageResultsPerQuery: (totalResults / results.length).toFixed(1),
        averageSimilarity: `${(averageSimilarity * 100).toFixed(1)}%`
      },
      slowestQueries: results
        .sort((a, b) => b.duration - a.duration)
        .slice(0, 3)
        .map(r => ({ query: r.query, duration: `${r.duration.toFixed(2)}ms` })),
      fastestQueries: results
        .sort((a, b) => a.duration - b.duration)
        .slice(0, 3)
        .map(r => ({ query: r.query, duration: `${r.duration.toFixed(2)}ms` })),
      bestQualityResults: results
        .sort((a, b) => b.averageSimilarity - a.averageSimilarity)
        .slice(0, 3)
        .map(r => ({ 
          query: r.query, 
          averageSimilarity: `${(r.averageSimilarity * 100).toFixed(1)}%`,
          resultCount: r.resultCount
        }))
    };

    logger.info('📊 Benchmark Report:', JSON.stringify(report, null, 2));
    return report;
  }

  /**
   * Monitor real-time performance metrics
   */
  static async trackPerformance(query: string, startTime: number, resultCount: number, error?: Error) {
    // Guard for server-side rendering
    if (typeof performance === 'undefined') {
      return;
    }
    
    const duration = performance.now() - startTime;
    
    const metrics = {
      query,
      // `performance_metrics.timestamp` is `timestamptz`. The epoch
      // milliseconds `Date.now()` returned were rejected by PostgREST with
      // 22008, so the insert never happened.
      timestamp: new Date().toISOString(),
      duration,
      // Snake case like every other column. PostgREST answered the camelCase
      // `resultCount` with PGRST204 ("Could not find the 'resultCount' column")
      // and dropped the row without a visible error.
      result_count: resultCount,
      success: !error,
      error: error?.message
    };

    // Store in Supabase for analytics (if configured)
    try {
      const { createClient } = await import('@/lib/supabase/client');
      const supabase = createClient();
      
      if (supabase) {
        // PostgrestFilterBuilder is only PromiseLike (`then`), so it has no
        // `.catch`: calling one threw a TypeError that the outer catch swallowed,
        // so no metric was ever inserted. Await inside this try instead; a
        // missing table surfaces as an error response and is ignored the same
        // way.
        await supabase.from('performance_metrics').insert([metrics]);
      }
    } catch {
      // Supabase not configured - log locally
      logger.debug('Performance metric:', metrics);
    }

    // Update metrics history
    this.updateMetricsHistory(duration, !error);
  }

  /**
   * Update rolling metrics history
   */
  private static updateMetricsHistory(duration: number, success: boolean) {
    const recentMetrics = this.metricsHistory.slice(-100); // Keep last 100
    
    const durations = [...recentMetrics.map(m => m.averageResponseTime), duration];
    const sortedDurations = [...durations].sort((a, b) => a - b);

    const metrics: PerformanceMetrics = {
      averageResponseTime: durations.reduce((sum, d) => sum + d, 0) / durations.length,
      p95ResponseTime: sortedDurations[Math.floor(sortedDurations.length * 0.95)],
      p99ResponseTime: sortedDurations[Math.floor(sortedDurations.length * 0.99)],
      cacheHitRate: 0, // TODO: Calculate from cache metrics
      errorRate: recentMetrics.length > 0 
        ? recentMetrics.filter(m => m.errorRate > 0).length / recentMetrics.length
        : success ? 0 : 1,
      throughput: durations.length / 60 // queries per minute
    };

    this.metricsHistory.push(metrics);
    if (this.metricsHistory.length > 1000) {
      this.metricsHistory.shift(); // Keep only last 1000
    }
  }

  /**
   * Get current performance metrics
   */
  static getCurrentMetrics(): PerformanceMetrics | null {
    if (this.metricsHistory.length === 0) return null;
    
    const recent = this.metricsHistory.slice(-10); // Last 10 measurements
    return {
      averageResponseTime: recent.reduce((sum, m) => sum + m.averageResponseTime, 0) / recent.length,
      p95ResponseTime: recent.reduce((sum, m) => sum + m.p95ResponseTime, 0) / recent.length,
      p99ResponseTime: recent.reduce((sum, m) => sum + m.p99ResponseTime, 0) / recent.length,
      cacheHitRate: recent.reduce((sum, m) => sum + m.cacheHitRate, 0) / recent.length,
      errorRate: recent.reduce((sum, m) => sum + m.errorRate, 0) / recent.length,
      throughput: recent.reduce((sum, m) => sum + m.throughput, 0) / recent.length
    };
  }

  /**
   * Identify performance bottlenecks
   */
  static async identifyBottlenecks() {
    const bottlenecks: string[] = [];

    // Check embedding generation time
    const embeddingStart = performance.now();
    try {
      await fetch('/api/generate-embedding', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: 'test query' })
      });
      const embeddingTime = performance.now() - embeddingStart;
      if (embeddingTime > 1000) {
        bottlenecks.push(`Embedding generation slow: ${embeddingTime.toFixed(2)}ms`);
      }
    } catch {
      bottlenecks.push('Embedding API not responding');
    }

    // Check database query time
    // TODO: Add database performance checks

    return bottlenecks;
  }
}

