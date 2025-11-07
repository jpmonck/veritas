/**
 * 🦆 NUCLEAR EMBEDDING GENERATION
 * Generates vector embeddings for words and passages
 */

import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
const openaiKey = process.env.OPENAI_API_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Missing Supabase credentials');
  process.exit(1);
}

if (!openaiKey) {
  console.warn('⚠️  No OPENAI_API_KEY found. Embedding generation will fail.');
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function generateEmbedding(text: string): Promise<number[]> {
  if (!openaiKey) {
    throw new Error('OpenAI API key not configured');
  }

  const response = await fetch('https://api.openai.com/v1/embeddings', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${openaiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'text-embedding-3-small', // 1536 dimensions
      input: text,
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`OpenAI API error: ${response.status} - ${error}`);
  }

  const data = await response.json();
  return data.data[0].embedding;
}

async function generateWordEmbeddings() {
  console.log('🚀 Generating embeddings for Greek words...');
  
  const { data: greekWords, error: greekError } = await supabase
    .from('greek_words')
    .select('id, lemma, definition, strongs_number');

  if (greekError) {
    console.error('❌ Error fetching Greek words:', greekError);
    return;
  }

  console.log(`📊 Found ${greekWords?.length || 0} Greek words to process\n`);

  let successCount = 0;
  let errorCount = 0;

  for (const word of greekWords || []) {
    try {
      // Check if embedding already exists
      const { data: existing } = await supabase
        .from('word_embeddings')
        .select('id')
        .eq('word_id', word.id)
        .eq('language', 'greek')
        .single();

      if (existing) {
        console.log(`⏭️  Skipping ${word.lemma} (embedding exists)`);
        continue;
      }

      // Generate embedding from lemma + definition
      const textToEmbed = `${word.lemma} ${word.definition}`;
      const embedding = await generateEmbedding(textToEmbed);

      // Insert embedding
      const { error: insertError } = await supabase
        .from('word_embeddings')
        .insert({
          word_id: word.id,
          language: 'greek',
          embedding: `[${embedding.join(',')}]`, // Convert array to PostgreSQL vector format
        });

      if (insertError) {
        console.error(`❌ Failed to insert embedding for ${word.lemma}:`, insertError.message);
        errorCount++;
      } else {
        console.log(`✅ Generated embedding for ${word.lemma} (${word.strongs_number})`);
        successCount++;
      }

      // Rate limiting - OpenAI allows 3,000 requests/minute
      await new Promise(resolve => setTimeout(resolve, 100));
    } catch (err: any) {
      console.error(`💥 Error processing ${word.lemma}:`, err.message);
      errorCount++;
    }
  }

  console.log(`\n🎉 Greek word embedding generation complete!`);
  console.log(`✅ Success: ${successCount}`);
  console.log(`❌ Errors: ${errorCount}`);

  // Repeat for Hebrew
  console.log('\n🚀 Generating embeddings for Hebrew words...');
  
  const { data: hebrewWords, error: hebrewError } = await supabase
    .from('hebrew_words')
    .select('id, lemma, definition, strongs_number');

  if (hebrewError) {
    console.error('❌ Error fetching Hebrew words:', hebrewError);
    return;
  }

  console.log(`📊 Found ${hebrewWords?.length || 0} Hebrew words to process\n`);

  successCount = 0;
  errorCount = 0;

  for (const word of hebrewWords || []) {
    try {
      const { data: existing } = await supabase
        .from('word_embeddings')
        .select('id')
        .eq('word_id', word.id)
        .eq('language', 'hebrew')
        .single();

      if (existing) {
        console.log(`⏭️  Skipping ${word.lemma} (embedding exists)`);
        continue;
      }

      const textToEmbed = `${word.lemma} ${word.definition}`;
      const embedding = await generateEmbedding(textToEmbed);

      const { error: insertError } = await supabase
        .from('word_embeddings')
        .insert({
          word_id: word.id,
          language: 'hebrew',
          embedding: `[${embedding.join(',')}]`,
        });

      if (insertError) {
        console.error(`❌ Failed to insert embedding for ${word.lemma}:`, insertError.message);
        errorCount++;
      } else {
        console.log(`✅ Generated embedding for ${word.lemma} (${word.strongs_number})`);
        successCount++;
      }

      await new Promise(resolve => setTimeout(resolve, 100));
    } catch (err: any) {
      console.error(`💥 Error processing ${word.lemma}:`, err.message);
      errorCount++;
    }
  }

  console.log(`\n🎉 Hebrew word embedding generation complete!`);
  console.log(`✅ Success: ${successCount}`);
  console.log(`❌ Errors: ${errorCount}`);
}

async function generatePassageEmbeddings() {
  console.log('🚀 Generating embeddings for passages...');
  console.log('⚠️  This requires passage data to be loaded first.');
  console.log('📝 You can use the Bible API to fetch passages and then generate embeddings.\n');
  
  // TODO: Implement passage embedding generation
  // This would:
  // 1. Fetch passages from your Bible service
  // 2. Generate embeddings for each passage
  // 3. Store in passage_embeddings table
}

// Main execution
async function main() {
  console.log('🦆 NUCLEAR EMBEDDING GENERATION STARTED\n');
  
  try {
    await generateWordEmbeddings();
    // await generatePassageEmbeddings();
  } catch (error) {
    console.error('💥 Fatal error:', error);
    process.exit(1);
  }
}

main();

