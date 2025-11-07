import * as dotenv from 'dotenv'
import { createClient } from '@supabase/supabase-js'

dotenv.config({ path: '.env.local' })
dotenv.config({ path: '.env' })

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

const supabase = createClient(supabaseUrl, supabaseKey)

// Test words from MorphGNT
const testWords = [
  'βίβλος',
  'γένεσις',
  'Ἰησοῦς',
  'Χριστός',
  'υἱός',
  'Δαυίδ',
  'Ἀβραάμ',
  'ἐγέννησεν',
]

async function testMatching() {
  console.log('🔍 Testing lemma matching...\n')

  for (const word of testWords) {
    console.log(`Testing: "${word}"`)
    
    // Try exact match
    const { data: exact } = await supabase
      .from('greek_words')
      .select('lemma, strongs_number')
      .ilike('lemma', word)
      .limit(5)
    
    if (exact && exact.length > 0) {
      console.log(`  ✅ Exact match: ${exact.map(w => `${w.lemma} (${w.strongs_number})`).join(', ')}`)
    } else {
      // Try normalized
      const normalized = word
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
      
      const { data: norm } = await supabase
        .from('greek_words')
        .select('lemma, strongs_number')
        .limit(100)
      
      if (norm) {
        const matches = norm.filter(w => {
          const wNorm = w.lemma
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .toLowerCase()
          return wNorm === normalized
        })
        
        if (matches.length > 0) {
          console.log(`  ✅ Normalized match: ${matches.map(w => `${w.lemma} (${w.strongs_number})`).join(', ')}`)
        } else {
          console.log(`  ❌ No match found`)
          console.log(`     Normalized: "${normalized}"`)
          console.log(`     Sample lemmas in DB: ${norm.slice(0, 3).map(w => w.lemma).join(', ')}`)
        }
      }
    }
    console.log('')
  }
}

testMatching().catch(console.error)

