import * as dotenv from 'dotenv'
import { createClient } from '@supabase/supabase-js'

dotenv.config({ path: '.env.local' })
dotenv.config({ path: '.env' })

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

if (!supabaseUrl || !supabaseKey) {
  throw new Error('Missing Supabase credentials')
}

const supabase = createClient(supabaseUrl, supabaseKey)

// Test with known good data
const testOccurrences = [
  {
    strongs_number: 'G976',
    book: 'Matthew',
    chapter: 1,
    verse: 1,
    verse_text: 'βίβλος',
    form: 'βίβλος',
    morphological_code: 'N-NSF',
    context_tags: ['gospel', 'introduction'],
    significance_score: 0.7,
    passage: 'Matthew 1:1',
  },
  {
    strongs_number: 'G1078',
    book: 'Matthew',
    chapter: 1,
    verse: 1,
    verse_text: 'γένεσις',
    form: 'γένεσις',
    morphological_code: 'N-GSF',
    context_tags: ['gospel', 'genealogy'],
    significance_score: 0.6,
    passage: 'Matthew 1:1',
  },
]

async function testPipeline() {
  console.log('🧪 Testing greek_occurrences pipeline...\n')

  // Test 1: Check if table exists and is accessible
  console.log('1️⃣ Testing table access...')
  const { data: existing, error: checkError } = await supabase
    .from('greek_occurrences')
    .select('count', { count: 'exact', head: true })

  if (checkError) {
    console.log(`   ❌ Error accessing table: ${checkError.message}`)
    return
  }
  console.log(`   ✅ Table accessible (current count: ${existing || 0})`)

  // Test 2: Insert test data
  console.log('\n2️⃣ Testing insert...')
  const { error: insertError } = await supabase
    .from('greek_occurrences')
    .upsert(testOccurrences, {
      onConflict: 'strongs_number,book,chapter,verse',
    })

  if (insertError) {
    console.log(`   ❌ Insert error: ${insertError.message}`)
    console.log(`   Details: ${JSON.stringify(insertError, null, 2)}`)
    return
  }
  console.log(`   ✅ Successfully inserted ${testOccurrences.length} test occurrences`)

  // Test 3: Verify the data
  console.log('\n3️⃣ Verifying inserted data...')
  const { data: inserted, error: verifyError } = await supabase
    .from('greek_occurrences')
    .select('*')
    .eq('book', 'Matthew')
    .eq('chapter', 1)
    .eq('verse', 1)

  if (verifyError) {
    console.log(`   ❌ Verify error: ${verifyError.message}`)
    return
  }

  console.log(`   ✅ Found ${inserted?.length || 0} occurrences for Matthew 1:1`)
  if (inserted && inserted.length > 0) {
    console.log(`   Sample: ${inserted[0].verse_text} (${inserted[0].strongs_number})`)
  }

  // Test 4: Check if we can query by Strong's number
  console.log('\n4️⃣ Testing Strong\'s number lookup...')
  const { data: byStrongs, error: strongsError } = await supabase
    .from('greek_occurrences')
    .select('*')
    .eq('strongs_number', 'G976')
    .limit(5)

  if (strongsError) {
    console.log(`   ❌ Strong's lookup error: ${strongsError.message}`)
  } else {
    console.log(`   ✅ Found ${byStrongs?.length || 0} occurrences of G976`)
  }

  console.log('\n✅ Pipeline test complete!')
  console.log('\n💡 If all tests passed, the issue is with data matching, not the pipeline.')
}

testPipeline().catch(console.error)

