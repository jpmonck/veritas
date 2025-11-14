import * as dotenv from 'dotenv'
import { createClient } from '@supabase/supabase-js'
import * as fs from 'fs'

dotenv.config({ path: '.env.local' })
dotenv.config({ path: '.env' })

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

const supabase = createClient(supabaseUrl, supabaseKey)

async function debugMatching() {
  console.log('🔍 Debugging matching logic...\n')

  // Build cache like the script does
  const strongsCache = new Map<string, string>()
  
  let allWords: any[] = []
  let page = 0
  const pageSize = 1000
  
  while (true) {
    const { data, error } = await supabase
      .from('greek_words')
      .select('lemma, strongs_number')
      .range(page * pageSize, (page + 1) * pageSize - 1)
    
    if (error || !data || data.length === 0) break
    
    allWords = allWords.concat(data)
    if (data.length < pageSize) break
    page++
  }

  console.log(`📚 Loaded ${allWords.length} words from database`)

  // Build cache
  allWords.forEach((word: any) => {
    if (word.lemma && word.strongs_number) {
      const lemma = word.lemma.trim()
      if (!lemma) return
      
      strongsCache.set(lemma.toLowerCase(), word.strongs_number)
      strongsCache.set(lemma, word.strongs_number)
    }
  })

  console.log(`✅ Cache built with ${strongsCache.size} entries\n`)

  // Test with actual line from file
  const testLine = '010101 N- ----NSF- Βίβλος Βίβλος βίβλος βίβλος'
  console.log(`Testing line: ${testLine}\n`)

  const parts = testLine.trim().split(/\s+/)
  console.log(`Parts: ${parts.length}`)
  parts.forEach((p, i) => console.log(`  [${i}] = "${p}"`))

  // Extract candidates like the script does
  const candidates: string[] = []
  for (let i = 3; i < parts.length; i++) {
    const part = parts[i]?.trim().replace(/[.,;·]/g, '')
    if (part && part.length > 0) {
      candidates.push(part)
    }
  }

  const reversedCandidates = [...candidates].reverse()
  const allCandidates = [...reversedCandidates, ...candidates]

  console.log(`\nCandidates: ${candidates.join(', ')}`)
  console.log(`Reversed: ${reversedCandidates.join(', ')}`)
  console.log(`All candidates: ${allCandidates.join(', ')}\n`)

  // Try to match
  let found = false
  for (const candidate of allCandidates) {
    const clean = candidate.trim().toLowerCase()
    console.log(`Trying: "${candidate}" -> "${clean}"`)
    
    const strongs = strongsCache.get(clean)
    if (strongs) {
      console.log(`  ✅ FOUND! Strong's: ${strongs}`)
      found = true
      break
    } else {
      console.log(`  ❌ Not in cache`)
      // Check if similar exists
      const similar = Array.from(strongsCache.keys()).filter(k => 
        k.toLowerCase() === clean || k === clean
      )
      if (similar.length > 0) {
        console.log(`  ⚠️  But found similar: ${similar.slice(0, 3).join(', ')}`)
      }
    }
  }

  if (!found) {
    console.log(`\n❌ NO MATCH FOUND`)
    console.log(`\nSample cache keys containing 'β':`)
    const betaKeys = Array.from(strongsCache.keys())
      .filter(k => k.includes('β') || k.includes('Β'))
      .slice(0, 10)
    console.log(betaKeys.join(', '))
  }
}

debugMatching().catch(console.error)




