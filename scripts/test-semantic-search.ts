/**
 * 🦆 SEMANTIC SEARCH TEST SUITE
 * Comprehensive test cases for nuclear semantic search
 */

import { semanticBibleSearch } from '../lib/services/semantic-bible-search';
import { PerformanceMonitor } from '../lib/services/performance-monitor';

interface TestCase {
  name: string;
  query: string;
  searchMode: 'semantic' | 'cross-linguistic' | 'thematic-trajectory';
  expectedLanguages?: ('greek' | 'hebrew' | 'aramaic')[];
  minResults?: number;
  minSimilarity?: number;
}

const testCases: TestCase[] = [
  {
    name: 'Divine Love - Should find agape concepts in Greek',
    query: 'divine love',
    searchMode: 'semantic',
    expectedLanguages: ['greek'],
    minResults: 3,
    minSimilarity: 0.7
  },
  {
    name: 'Covenant Faithfulness - Hebrew chesed + Greek pistis',
    query: 'covenant faithfulness',
    searchMode: 'semantic',
    expectedLanguages: ['hebrew', 'greek'],
    minResults: 3,
    minSimilarity: 0.75
  },
  {
    name: 'Kingdom of God - Thematic trajectory',
    query: 'kingdom of God',
    searchMode: 'thematic-trajectory',
    minResults: 3
  },
  {
    name: 'Redemption Sacrifice - Cross-linguistic',
    query: 'redemption sacrifice',
    searchMode: 'cross-linguistic',
    expectedLanguages: ['greek', 'hebrew'],
    minResults: 2,
    minSimilarity: 0.7
  },
  {
    name: 'Grace and Mercy - Semantic search',
    query: 'grace and mercy',
    searchMode: 'semantic',
    expectedLanguages: ['greek'],
    minResults: 3,
    minSimilarity: 0.75
  },
  {
    name: 'Resurrection Hope - Thematic',
    query: 'resurrection hope',
    searchMode: 'semantic',
    expectedLanguages: ['greek'],
    minResults: 2,
    minSimilarity: 0.7
  }
];

async function runTestSuite() {
  console.log('🦆 NUCLEAR SEMANTIC SEARCH TEST SUITE\n');
  console.log('='.repeat(60));

  let passed = 0;
  let failed = 0;
  const failures: string[] = [];

  for (const testCase of testCases) {
    console.log(`\n🧪 Testing: ${testCase.name}`);
    console.log(`   Query: "${testCase.query}"`);
    console.log(`   Mode: ${testCase.searchMode}`);

    try {
      const startTime = performance.now();
      let results: any[];

      switch (testCase.searchMode) {
        case 'semantic':
          results = await semanticBibleSearch.semanticSearch({
            query: testCase.query,
            searchType: 'thematic',
            languages: testCase.expectedLanguages || ['greek', 'hebrew'],
            similarityThreshold: testCase.minSimilarity || 0.7,
            maxResults: 10
          });
          break;

        case 'cross-linguistic':
          results = await semanticBibleSearch.crossLinguisticSearch(
            testCase.query,
            'greek'
          );
          break;

        case 'thematic-trajectory':
          results = await semanticBibleSearch.analyzeThematicDevelopment(
            testCase.query,
            'testament'
          );
          break;
      }

      const duration = typeof performance !== 'undefined' ? performance.now() - startTime : Date.now() - startTime;

      // Validate results
      const checks: string[] = [];

      // Check result count
      if (testCase.minResults) {
        if (results.length >= testCase.minResults) {
          checks.push(`✅ Results: ${results.length} >= ${testCase.minResults}`);
        } else {
          checks.push(`❌ Results: ${results.length} < ${testCase.minResults}`);
        }
      }

      // Check languages
      if (testCase.expectedLanguages && results.length > 0) {
        const resultLanguages = results
          .map(r => r.language)
          .filter(Boolean) as string[];
        
        const hasExpectedLanguage = testCase.expectedLanguages.some(lang =>
          resultLanguages.includes(lang)
        );

        if (hasExpectedLanguage) {
          checks.push(`✅ Found expected language`);
        } else {
          checks.push(`⚠️  Expected ${testCase.expectedLanguages.join('/')}, got ${resultLanguages.join('/') || 'none'}`);
        }
      }

      // Check similarity
      if (testCase.minSimilarity && results.length > 0) {
        const avgSimilarity = results.reduce((sum, r) => sum + (r.similarity || 0), 0) / results.length;
        if (avgSimilarity >= testCase.minSimilarity) {
          checks.push(`✅ Avg similarity: ${(avgSimilarity * 100).toFixed(1)}% >= ${(testCase.minSimilarity * 100)}%`);
        } else {
          checks.push(`⚠️  Avg similarity: ${(avgSimilarity * 100).toFixed(1)}% < ${(testCase.minSimilarity * 100)}%`);
        }
      }

      console.log(`   Duration: ${duration.toFixed(2)}ms`);
      checks.forEach(check => console.log(`   ${check}`));

      // Determine if test passed
      const passedTest = checks.every(check => check.startsWith('✅'));
      if (passedTest) {
        passed++;
        console.log(`   ✅ PASSED`);
      } else {
        failed++;
        failures.push(`${testCase.name}: ${checks.filter(c => !c.startsWith('✅')).join('; ')}`);
        console.log(`   ❌ FAILED`);
      }

      // Rate limiting
      await new Promise(resolve => setTimeout(resolve, 200));
    } catch (error: any) {
      failed++;
      failures.push(`${testCase.name}: ${error.message}`);
      console.log(`   ❌ ERROR: ${error.message}`);
    }
  }

  // Summary
  console.log('\n' + '='.repeat(60));
  console.log('📊 TEST SUMMARY\n');
  console.log(`✅ Passed: ${passed}`);
  console.log(`❌ Failed: ${failed}`);
  console.log(`📈 Success Rate: ${((passed / testCases.length) * 100).toFixed(1)}%`);

  if (failures.length > 0) {
    console.log('\n❌ FAILURES:');
    failures.forEach(failure => console.log(`   - ${failure}`));
  }

  // Performance benchmark
  console.log('\n⚡ PERFORMANCE BENCHMARK');
  await PerformanceMonitor.benchmarkSearch('semantic');
}

// Run tests
runTestSuite().catch(console.error);

