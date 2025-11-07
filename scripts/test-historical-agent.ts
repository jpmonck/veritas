/**
 * Test Historical Agent Database Query
 * 
 * Tests the historical agent's database query functionality with imported texts.
 * This tests the core functionality without needing the full agent API.
 * 
 * Usage:
 *   npm run test:historical-agent
 */

import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Missing Supabase credentials. Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

// Simulate the tool's execute function
async function getChurchFatherCommentary(params: { topic: string; father?: string }) {
  try {
    // Build query (same as in historical-agent.ts)
    let query = supabase
      .from('historical_texts')
      .select('*')
      .limit(10);
    
    // Search by topic/keywords
    if (params.topic) {
      query = query.or(`full_text.ilike.%${params.topic}%,topics.cs.{${params.topic}}`);
    }
    
    // Filter by specific Church Father if provided
    if (params.father) {
      query = query.ilike('author', `%${params.father}%`);
    }
    
    const { data, error } = await query;
    
    if (error) {
      console.warn('Database query error:', error);
      return {
        success: false,
        commentaries: [],
        message: 'Database query failed',
      };
    }
    
    if (!data || data.length === 0) {
      return {
        success: true,
        commentaries: [],
        message: 'No historical texts found.',
      };
    }
    
    // Format results
    const commentaries = data.map((text: any) => ({
      author: text.author,
      work: text.work_title,
      quote: text.excerpt || text.full_text.substring(0, 500) + '...',
      century: text.century,
      era: text.era,
      book: text.book_number,
      chapter: text.chapter_number,
      section: text.section_number,
      textLength: text.full_text?.length || 0,
    }));
    
    return {
      success: true,
      commentaries,
    };
  } catch (error) {
    console.error('Error fetching historical texts:', error);
    return {
      success: false,
      commentaries: [],
      message: 'Error fetching historical texts',
    };
  }
}

async function testHistoricalAgent() {
  console.log('🧪 Testing Historical Agent Database Queries\n');
  console.log('='.repeat(60));
  
  // First, check total records
  const { count } = await supabase
    .from('historical_texts')
    .select('*', { count: 'exact', head: true });
  
  console.log(`\n📊 Total historical texts in database: ${count || 0}\n`);
  
  const testCases = [
    {
      name: 'Test 1: Search for "grace" in historical texts',
      topic: 'grace',
      father: undefined,
    },
    {
      name: 'Test 2: Search for "salvation"',
      topic: 'salvation',
      father: undefined,
    },
    {
      name: 'Test 3: Search Augustine specifically for "trinity"',
      topic: 'trinity',
      father: 'Augustine',
    },
    {
      name: 'Test 4: Search Calvin specifically for "justification"',
      topic: 'justification',
      father: 'Calvin',
    },
    {
      name: 'Test 5: Search Luther specifically for "faith"',
      topic: 'faith',
      father: 'Luther',
    },
    {
      name: 'Test 6: Search Bunyan for "pilgrim"',
      topic: 'pilgrim',
      father: 'Bunyan',
    },
  ];
  
  for (const testCase of testCases) {
    console.log(`\n${testCase.name}`);
    console.log('-'.repeat(60));
    
    try {
      const result = await getChurchFatherCommentary({
        topic: testCase.topic,
        father: testCase.father,
      });
      
      if (result.success) {
        console.log(`✅ Success! Found ${result.commentaries.length} commentary(ies)`);
        
        if (result.commentaries.length > 0) {
          console.log('\n📚 Results:');
          result.commentaries.forEach((commentary: any, index: number) => {
            console.log(`\n  ${index + 1}. ${commentary.author} - ${commentary.work}`);
            console.log(`     Era: ${commentary.era} (${commentary.century}th century)`);
            console.log(`     Text Length: ${commentary.textLength.toLocaleString()} chars`);
            console.log(`     Quote: ${commentary.quote.substring(0, 150)}...`);
          });
        } else {
          console.log(`⚠️  No commentaries found for "${testCase.topic}"${testCase.father ? ` by ${testCase.father}` : ''}`);
        }
      } else {
        console.error(`❌ Failed: ${result.message || 'Unknown error'}`);
      }
    } catch (error: any) {
      console.error(`❌ Error: ${error.message}`);
      console.error(error.stack);
    }
    
    // Small delay between tests
    await new Promise(resolve => setTimeout(resolve, 500));
  }
  
  // Test authors available
  console.log('\n\n📋 Testing Available Authors');
  console.log('='.repeat(60));
  
  const { data: authors } = await supabase
    .from('historical_texts')
    .select('author, work_title')
    .order('author');
  
  if (authors) {
    const authorMap = new Map<string, string[]>();
    authors.forEach((row: any) => {
      if (!authorMap.has(row.author)) {
        authorMap.set(row.author, []);
      }
      authorMap.get(row.author)!.push(row.work_title);
    });
    
    console.log(`\n✅ Found ${authorMap.size} author(s) with ${authors.length} work(s):\n`);
    authorMap.forEach((works, author) => {
      console.log(`  📚 ${author} (${works.length} work(s)):`);
      works.forEach((work, idx) => {
        console.log(`     ${idx + 1}. ${work}`);
      });
    });
  }
  
  console.log('\n\n✅ Testing complete!\n');
}

testHistoricalAgent().catch(console.error);

