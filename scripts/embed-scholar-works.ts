#!/usr/bin/env tsx
import { promises as fs } from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import { createClient } from '@supabase/supabase-js'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const ROOT = path.resolve(__dirname, '..')
const PROCESSED_ROOT = path.join(ROOT, 'data', 'scholars', 'processed')

const MISTRAL_MODEL = process.env.SCHOLAR_EMBEDDING_MODEL || 'mistral-embed'
const SUPABASE_URL = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || ''
const SUPABASE_SERVICE_KEY =
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SERVICE_KEY || ''

const MISTRAL_API_KEY = process.env.MISTRAL_API_KEY || ''

if (!MISTRAL_API_KEY) {
  console.error('[embed-scholar-works] Missing MISTRAL_API_KEY.')
  process.exit(1)
}

if (!SUPABASE_URL || !SUPABASE_SERVICE_KEY) {
  console.error('[embed-scholar-works] Supabase credentials missing (SUPABASE_URL / SERVICE_ROLE).')
  process.exit(1)
}

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY)

interface Chunk {
  id: string
  scholarId: string
  workId: string
  workTitle: string
  chunkIndex: number
  content: string
  approxWordCount: number
}

interface ProcessedOutput {
  scholarId: string
  generatedAt: string
  works: Array<{
    workId: string
    title: string
    chunkCount: number
    chunks: Chunk[]
  }>
}

async function readProcessedFile(scholarId: string): Promise<ProcessedOutput | null> {
  const filePath = path.join(PROCESSED_ROOT, `${scholarId}.json`)
  try {
    const raw = await fs.readFile(filePath, 'utf8')
    const data = JSON.parse(raw) as ProcessedOutput
    return data
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
      console.warn(`[embed-scholar-works] Processed file missing for ${scholarId}.`)
      return null
    }
    throw error
  }
}

async function embedContent(content: string) {
  const response = await fetch('https://api.mistral.ai/v1/embeddings', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${MISTRAL_API_KEY}`,
    },
    body: JSON.stringify({
      model: MISTRAL_MODEL,
      input: content,
    }),
  })

  if (!response.ok) {
    const errorText = await response.text()
    throw new Error(`Mistral embedding error: ${response.status} - ${errorText}`)
  }

  const payload = await response.json()
  const embedding = payload.data?.[0]?.embedding

  if (!embedding) {
    throw new Error('DeepSeek embedding response missing embedding vector')
  }

  return embedding as number[]
}

async function upsertChunks(chunks: Chunk[]) {
  if (chunks.length === 0) return

  const rows = chunks.map((chunk) => ({
    scholar_id: chunk.scholarId,
    work_id: chunk.workId,
    work_title: chunk.workTitle,
    chunk_index: chunk.chunkIndex,
    content: chunk.content,
    approx_word_count: chunk.approxWordCount,
    metadata: {},
  }))

  // `defaultToNull` and `returning` were removed from postgrest-js: missing
  // columns are now sent as DEFAULT (the old `defaultToNull: false`) and a
  // chained `.select()` always requests the representation, so both options were
  // already no-ops on this version.
  const { data, error } = await supabase
    .from('scholar_works')
    .upsert(rows, { onConflict: 'scholar_id,work_id,chunk_index', ignoreDuplicates: false })
    .select('id, scholar_id, work_id, chunk_index')

  if (error) {
    throw new Error(`Failed inserting scholar_works: ${error.message}`)
  }

  const chunkIdMap = new Map<string, string>()
  for (const row of data ?? []) {
    chunkIdMap.set(`${row.scholar_id}:${row.work_id}:${row.chunk_index}`, row.id)
  }

  return chunkIdMap
}

async function upsertEmbeddings(chunkIdMap: Map<string, string>, chunks: Chunk[], embeddings: number[][]) {
  const rows = chunks.map((chunk, index) => {
    const key = `${chunk.scholarId}:${chunk.workId}:${chunk.chunkIndex}`
    const scholarWorkId = chunkIdMap.get(key)
    if (!scholarWorkId) {
      throw new Error(`Missing scholar_work row for ${key}`)
    }
    return {
      scholar_work_id: scholarWorkId,
      embedding: embeddings[index],
    }
  })

  const { error } = await supabase
    .from('scholar_works_embeddings')
    .upsert(rows, { onConflict: 'scholar_work_id' })

  if (error) {
    throw new Error(`Failed inserting embeddings: ${error.message}`)
  }
}

async function processScholar(scholarId: string) {
  const processed = await readProcessedFile(scholarId)
  if (!processed) return

  const allChunks = processed.works.flatMap((work) => work.chunks)
  if (allChunks.length === 0) {
    console.warn(`[embed-scholar-works] No chunks to embed for ${scholarId}.`)
    return
  }

  console.log(`[embed-scholar-works] Embedding ${allChunks.length} chunks for ${scholarId}...`)

  const chunkIdMap = await upsertChunks(allChunks)

  const embeddings: number[][] = []
  for (const chunk of allChunks) {
    const embedding = await embedContent(chunk.content)
    embeddings.push(embedding)
  }

  await upsertEmbeddings(chunkIdMap!, allChunks, embeddings)
  console.log(`[embed-scholar-works] Stored embeddings for ${scholarId}.`)
}

async function main() {
  const args = process.argv.slice(2)
  const scholarArg = args.find((arg) => arg.startsWith('--scholar='))
  if (!scholarArg) {
    console.error('Usage: npx tsx scripts/embed-scholar-works.ts --scholar=chrysostom[,basil,...]')
    process.exit(1)
  }

  const scholarIds = scholarArg
    .replace('--scholar=', '')
    .split(',')
    .map((id) => id.trim())
    .filter(Boolean)

  for (const scholarId of scholarIds) {
    try {
      await processScholar(scholarId)
    } catch (error) {
      console.error(`[embed-scholar-works] Failed for ${scholarId}:`, error)
    }
  }
}

void main().catch((error) => {
  console.error('[embed-scholar-works] Fatal error:', error)
  process.exit(1)
})

