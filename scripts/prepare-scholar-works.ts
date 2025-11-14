#!/usr/bin/env tsx
import { promises as fs } from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import { createHash } from 'crypto'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const ROOT = path.resolve(__dirname, '..')
const RAW_ROOT = path.join(ROOT, 'data', 'scholars', 'raw')
const PROCESSED_ROOT = path.join(ROOT, 'data', 'scholars', 'processed')

interface RawWorkConfig {
  scholarId: string
  workId: string
  title: string
  sourceFiles: string[]
}

const WAVE_ONE_WORKS: RawWorkConfig[] = [
  {
    scholarId: 'chrysostom',
    workId: 'homilies-on-matthew',
    title: 'Homilies on the Gospel of Matthew',
    sourceFiles: ['homilies-on-matthew.txt'],
  },
  {
    scholarId: 'chrysostom',
    workId: 'homilies-on-john',
    title: 'Homilies on the Gospel of John',
    sourceFiles: ['homilies-on-john.txt'],
  },
  {
    scholarId: 'basil',
    workId: 'on-the-holy-spirit',
    title: 'On the Holy Spirit',
    sourceFiles: ['on-the-holy-spirit.txt'],
  },
  {
    scholarId: 'basil',
    workId: 'ascetical-rules',
    title: 'Ascetical Rules',
    sourceFiles: ['longer-rules.txt', 'shorter-rules.txt'],
  },
  {
    scholarId: 'irenaeus',
    workId: 'against-heresies',
    title: 'Against Heresies',
    sourceFiles: [
      'against-heresies-book1.txt',
      'against-heresies-book2.txt',
      'against-heresies-book3.txt',
      'against-heresies-book4.txt',
      'against-heresies-book5.txt',
    ],
  },
  {
    scholarId: 'irenaeus',
    workId: 'apostolic-preaching',
    title: 'Demonstration of the Apostolic Preaching',
    sourceFiles: ['demonstration-of-apostolic-preaching.txt'],
  },
  {
    scholarId: 'tertullian',
    workId: 'apology',
    title: 'Apology',
    sourceFiles: ['apology.txt'],
  },
  {
    scholarId: 'tertullian',
    workId: 'against-praxeas',
    title: 'Against Praxeas',
    sourceFiles: ['against-praxeas.txt'],
  },
]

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

const MAX_CHARS = 1400
const MIN_CHARS = 600

async function ensureDir(dir: string) {
  await fs.mkdir(dir, { recursive: true })
}

function normalizeWhitespace(input: string): string {
  return input
    .replace(/\r\n/g, '\n')
    .replace(/\t/g, ' ')
    .replace(/[ ]{2,}/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

function chunkContent(content: string): string[] {
  const paragraphs = content.split(/\n{2,}/).map((para) => para.trim()).filter(Boolean)
  const chunks: string[] = []
  let current = ''

  const pushCurrent = () => {
    if (current.trim().length > 0) {
      chunks.push(current.trim())
      current = ''
    }
  }

  for (const para of paragraphs) {
    if ((current + '\n\n' + para).length > MAX_CHARS) {
      if (current.length >= MIN_CHARS) {
        pushCurrent()
        current = para
        continue
      }
      if (para.length > MAX_CHARS) {
        const sentences = para.split(/(?<=\.)\s+/)
        let sub = ''
        for (const sentence of sentences) {
          if ((sub + ' ' + sentence).length > MAX_CHARS) {
            if (sub.trim().length > 0) {
              chunks.push(sub.trim())
            }
            sub = sentence
          } else {
            sub = sub ? `${sub} ${sentence}` : sentence
          }
        }
        if (sub.trim().length > 0) {
          chunks.push(sub.trim())
        }
        continue
      }
    }
    current = current ? `${current}\n\n${para}` : para
  }

  pushCurrent()
  return chunks
}

function createChunkId(scholarId: string, workId: string, index: number, content: string): string {
  const hash = createHash('sha1').update(`${scholarId}:${workId}:${index}:${content}`).digest('hex')
  return `${scholarId}-${workId}-${index}-${hash.slice(0, 6)}`
}

async function loadWork(config: RawWorkConfig): Promise<Chunk[]> {
  const baseDir = path.join(RAW_ROOT, config.scholarId)
  const chunks: Chunk[] = []
  let chunkIndex = 0

  for (const fileName of config.sourceFiles) {
    const filePath = path.join(baseDir, fileName)
    try {
      const raw = await fs.readFile(filePath, 'utf8')
      const normalized = normalizeWhitespace(raw)
      if (!normalized) {
        console.warn(`[prepare-scholar-works] ${filePath} empty after normalization, skipping.`)
        continue
      }
      const contentChunks = chunkContent(normalized)
      for (const chunk of contentChunks) {
        chunks.push({
          id: createChunkId(config.scholarId, config.workId, chunkIndex, chunk),
          scholarId: config.scholarId,
          workId: config.workId,
          workTitle: config.title,
          chunkIndex,
          content: chunk,
          approxWordCount: chunk.split(/\s+/).filter(Boolean).length,
        })
        chunkIndex += 1
      }
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
        console.warn(`[prepare-scholar-works] Missing file: ${filePath}`)
      } else {
        console.error(`[prepare-scholar-works] Failed to read ${filePath}`, error)
      }
    }
  }

  return chunks
}

async function buildScholarOutput(scholarId: string): Promise<ProcessedOutput | null> {
  const works = WAVE_ONE_WORKS.filter((work) => work.scholarId === scholarId)
  if (works.length === 0) {
    return null
  }

  const processedWorks: ProcessedOutput['works'] = []
  for (const work of works) {
    const chunks = await loadWork(work)
    if (chunks.length === 0) {
      console.warn(
        `[prepare-scholar-works] No chunks produced for ${scholarId} / ${work.workId}.`,
      )
      continue
    }
    processedWorks.push({
      workId: work.workId,
      title: work.title,
      chunkCount: chunks.length,
      chunks,
    })
  }

  if (processedWorks.length === 0) {
    return null
  }

  return {
    scholarId,
    generatedAt: new Date().toISOString(),
    works: processedWorks,
  }
}

async function main() {
  await ensureDir(PROCESSED_ROOT)
  const scholarIds = Array.from(new Set(WAVE_ONE_WORKS.map((work) => work.scholarId)))

  for (const scholarId of scholarIds) {
    const output = await buildScholarOutput(scholarId)
    if (!output) {
      console.warn(`[prepare-scholar-works] No output for scholar ${scholarId}, skipping file.`)
      continue
    }

    const outPath = path.join(PROCESSED_ROOT, `${scholarId}.json`)
    await fs.writeFile(outPath, JSON.stringify(output, null, 2), 'utf8')
    console.log(`[prepare-scholar-works] Wrote ${outPath}`)
  }
}

void main().catch((error) => {
  console.error('[prepare-scholar-works] Failed:', error)
  process.exit(1)
})

