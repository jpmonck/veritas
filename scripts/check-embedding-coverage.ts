/**
 * Check embedding coverage for Greek and Hebrew words
 */

import { createClient } from '@supabase/supabase-js'
import * as dotenv from 'dotenv'

dotenv.config({ path: '.env.local' })

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

const supabase = createClient(supabaseUrl, supabaseKey)

async function checkCoverage() {
  console.log('📊 Checking embedding coverage...\n')

  // Check Greek words
  const { count: totalGreek } = await supabase
    .from('greek_words')
    .select('*', { count: 'exact', head: true })

  const { count: greekWithEmbeddings } = await supabase
    .from('word_embeddings')
    .select('*', { count: 'exact', head: true })
    .eq('language', 'greek')

  // Check Hebrew words
  const { count: totalHebrew } = await supabase
    .from('hebrew_words')
    .select('*', { count: 'exact', head: true })

  const { count: hebrewWithEmbeddings } = await supabase
    .from('word_embeddings')
    .select('*', { count: 'exact', head: true })
    .eq('language', 'hebrew')

  console.log('Greek Words:')
  console.log(`  Total: ${totalGreek?.toLocaleString() || 0}`)
  console.log(`  With embeddings: ${greekWithEmbeddings?.toLocaleString() || 0}`)
  console.log(`  Coverage: ${totalGreek ? ((greekWithEmbeddings || 0) / totalGreek * 100).toFixed(1) : 0}%\n`)

  console.log('Hebrew Words:')
  console.log(`  Total: ${totalHebrew?.toLocaleString() || 0}`)
  console.log(`  With embeddings: ${hebrewWithEmbeddings?.toLocaleString() || 0}`)
  console.log(`  Coverage: ${totalHebrew ? ((hebrewWithEmbeddings || 0) / totalHebrew * 100).toFixed(1) : 0}%\n`)

  const totalWords = (totalGreek || 0) + (totalHebrew || 0)
  const totalEmbeddings = (greekWithEmbeddings || 0) + (hebrewWithEmbeddings || 0)

  console.log('Overall:')
  console.log(`  Total words: ${totalWords.toLocaleString()}`)
  console.log(`  Total embeddings: ${totalEmbeddings.toLocaleString()}`)
  console.log(`  Coverage: ${totalWords ? (totalEmbeddings / totalWords * 100).toFixed(1) : 0}%\n`)

  // Check for missing embeddings
  if (totalWords && totalEmbeddings < totalWords) {
    const missing = totalWords - totalEmbeddings
    console.log(`⚠️  ${missing.toLocaleString()} words missing embeddings`)
    console.log(`   Run: npm run generate:embeddings\n`)
  } else {
    console.log('✅ All words have embeddings!\n')
  }
}

checkCoverage().catch(console.error)

