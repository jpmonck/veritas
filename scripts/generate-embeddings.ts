/**
 * 🦆 NUCLEAR EMBEDDING GENERATION
 * Generates vector embeddings for words and passages
 */

import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
const mistralKey = process.env.MISTRAL_API_KEY || '';
const embeddingModel = process.env.WORD_EMBEDDING_MODEL || 'mistral-embed';

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Missing Supabase credentials');
  process.exit(1);
}

if (!mistralKey) {
  console.warn('⚠️  No MISTRAL_API_KEY found. Embedding generation will fail.');
}

const supabase = createClient(supabaseUrl, supabaseKey);
const MAX_CHUNK_CHARS = Number(process.env.WORD_EMBEDDING_CHUNK_CHARS || '3500');
const CHUNK_OVERLAP_CHARS = Number(process.env.WORD_EMBEDDING_CHUNK_OVERLAP || '200');
const REQUEST_DELAY_MS = Number(process.env.WORD_EMBEDDING_REQUEST_DELAY_MS || '150');
const PAGE_SIZE = Number(process.env.WORD_EMBEDDING_PAGE_SIZE || '1000');

function normalizeWhitespace(text: string) {
  return text.replace(/\s+/g, ' ').trim();
}

function chunkText(text: string, maxLen = MAX_CHUNK_CHARS, overlap = CHUNK_OVERLAP_CHARS) {
  const clean = normalizeWhitespace(text);
  if (!clean) return [];
  if (clean.length <= maxLen) return [clean];

  const chunks: string[] = [];
  let start = 0;

  while (start < clean.length) {
    let end = start + maxLen;

    if (end >= clean.length) {
      chunks.push(clean.slice(start));
      break;
    }

    const lastSpace = clean.lastIndexOf(' ', end);
    if (lastSpace > start + overlap) {
      end = lastSpace;
    }

    chunks.push(clean.slice(start, end));
    start = Math.max(end - overlap, start + 1);
  }

  return chunks.map((chunk) => chunk.trim()).filter(Boolean);
}

function averageVectors(vectors: number[][]) {
  if (!vectors.length) return [];
  const dims = vectors[0].length;
  const total = new Array(dims).fill(0);

  for (const vector of vectors) {
    for (let i = 0; i < dims; i++) {
      total[i] += vector[i];
    }
  }

  const count = vectors.length;
  for (let i = 0; i < dims; i++) {
    total[i] /= count;
  }

  return total;
}

async function generateEmbedding(text: string): Promise<number[]> {
  if (!mistralKey) {
    throw new Error('Mistral API key not configured');
  }

  const chunks = chunkText(text);
  if (!chunks.length) {
    throw new Error('No content to embed');
  }

  const vectors: number[][] = [];

  for (const chunk of chunks) {
    const response = await fetch('https://api.mistral.ai/v1/embeddings', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${mistralKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: embeddingModel, // mistral-embed returns 1024 dimensions
        input: chunk,
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Mistral API error: ${response.status} - ${error}`);
    }

    const data = await response.json();
    vectors.push(data.data[0].embedding);

    if (REQUEST_DELAY_MS > 0) {
      await new Promise((resolve) => setTimeout(resolve, REQUEST_DELAY_MS));
    }
  }

  return averageVectors(vectors);
}

async function generateWordEmbeddings() {
  console.log('🚀 Generating embeddings for Greek words...');
  
  let successCount = 0;
  let errorCount = 0;
  let processed = 0;
  let totalCount: number | null = null;
  let page = 0;

  while (true) {
    const rangeFrom = page * PAGE_SIZE;
    const rangeTo = rangeFrom + PAGE_SIZE - 1;

    const { data: greekWords, error: greekError, count } = await supabase
      .from('greek_words')
      .select('id, lemma, definition, strongs_number', { count: 'exact' })
      .range(rangeFrom, rangeTo);

    if (greekError) {
      console.error('❌ Error fetching Greek words:', greekError.message);
      break;
    }

    if (!totalCount) {
      totalCount = count ?? 0;
      console.log(`📊 Found ${totalCount.toLocaleString()} Greek words to process (paged)\n`);
    }

    if (!greekWords || greekWords.length === 0) {
      break;
    }

    for (const word of greekWords) {
      processed++;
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

        // Generate embedding from lemma + definition (chunked to respect token limits)
        const textToEmbed = normalizeWhitespace(
          [word.lemma ?? '', word.definition ?? ''].join(' ')
        );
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
      } catch (err: any) {
        console.error(`💥 Error processing ${word.lemma}:`, err.message);
        errorCount++;
      }
    }

    if (greekWords.length < PAGE_SIZE) {
      break;
    }

    page++;
  }

  console.log(`\n🎉 Greek word embedding generation complete!`);
  console.log(`✅ Success: ${successCount}`);
  console.log(`❌ Errors: ${errorCount}`);
  console.log(`📦 Total processed (attempted): ${processed.toLocaleString()}`);

  // Repeat for Hebrew
  console.log('\n🚀 Generating embeddings for Hebrew words...');
  
  successCount = 0;
  errorCount = 0;
  processed = 0;
  totalCount = null;
  page = 0;

  while (true) {
    const rangeFrom = page * PAGE_SIZE;
    const rangeTo = rangeFrom + PAGE_SIZE - 1;

    const { data: hebrewWords, error: hebrewError, count } = await supabase
      .from('hebrew_words')
      .select('id, lemma, definition, strongs_number', { count: 'exact' })
      .range(rangeFrom, rangeTo);

    if (hebrewError) {
      console.error('❌ Error fetching Hebrew words:', hebrewError.message);
      break;
    }

    if (!totalCount) {
      totalCount = count ?? 0;
      console.log(`📊 Found ${totalCount.toLocaleString()} Hebrew words to process (paged)\n`);
    }

    if (!hebrewWords || hebrewWords.length === 0) {
      break;
    }

    for (const word of hebrewWords) {
      processed++;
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

        const textToEmbed = normalizeWhitespace(
          [word.lemma ?? '', word.definition ?? ''].join(' ')
        );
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
      } catch (err: any) {
        console.error(`💥 Error processing ${word.lemma}:`, err.message);
        errorCount++;
      }
    }

    if (hebrewWords.length < PAGE_SIZE) {
      break;
    }

    page++;
  }

  console.log(`\n🎉 Hebrew word embedding generation complete!`);
  console.log(`✅ Success: ${successCount}`);
  console.log(`❌ Errors: ${errorCount}`);
  console.log(`📦 Total processed (attempted): ${processed.toLocaleString()}`);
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

