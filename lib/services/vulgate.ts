import { scriptureCode } from '@/lib/services/licensed-english'

const CHAPTER_URL = 'https://bible.helloao.org/api/lat_clv'

type ChapterPayload = {
  chapter?: {
    content?: Array<{
      type?: string
      number?: number
      content?: unknown[]
    }>
  }
}

function pieceText(piece: unknown): string {
  if (typeof piece === 'string') return piece
  if (piece && typeof piece === 'object' && 'text' in piece && typeof piece.text === 'string') return piece.text
  return ''
}

export function cleanVulgateText(content: unknown[] | undefined): string {
  const text = (content || [])
    .map(pieceText)
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim()
  return text.replace(/^\[+/, '').replace(/\]+$/, '').trim()
}

async function fetchChapter(reference: string): Promise<ChapterPayload['chapter'] | null> {
  const code = scriptureCode(reference.includes(':') ? reference.replace(/:\d+.*$/, '') : reference, 'chapter')
  if (!code) return null
  const [book, chapter] = code.split('.')
  const response = await fetch(`${CHAPTER_URL}/${book}/${chapter}.json`, { signal: AbortSignal.timeout(12_000) })
  if (!response.ok) return null
  const payload = (await response.json()) as ChapterPayload
  return payload.chapter || null
}

export async function fetchVulgateVerse(
  reference: string,
): Promise<{ reference: string; text: string; version: string } | null> {
  const parsed = scriptureCode(reference, 'verse')
  if (!parsed) return null
  const verseNumber = Number(parsed.split('.').pop())
  const chapter = await fetchChapter(reference)
  const verse = chapter?.content?.find((item) => item.type === 'verse' && item.number === verseNumber)
  const text = cleanVulgateText(verse?.content)
  if (!text) return null
  return { reference, text, version: 'VUL' }
}

export async function fetchVulgateChapter(
  reference: string,
): Promise<Array<{ verse: number; text: string }> | null> {
  const chapter = await fetchChapter(reference)
  if (!chapter?.content) return null
  const verses = chapter.content
    .filter((item) => item.type === 'verse' && typeof item.number === 'number')
    .map((item) => ({ verse: item.number as number, text: cleanVulgateText(item.content) }))
    .filter((item) => item.text.length > 0)
  return verses.length > 0 ? verses : null
}
