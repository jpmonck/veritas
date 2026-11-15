import {
  assembleVulgatePsalmChapter,
  vulgatePsalmPlan,
  type VulgatePsalmChapter,
} from '@/lib/bible/vulgate-versification'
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
  if (piece && typeof piece === 'object' && 'text' in piece && typeof piece.text === 'string')
    return piece.text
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

/**
 * The provider's chapter document, unversified. `passage` is a USFM code such
 * as `PSA.22`, never an English psalm number: Psalm reads must ask for the
 * Vulgate's own chapter and let `fetchVulgatePsalmChapter` renumber it.
 */
async function readChapter(
  passage: string,
): Promise<Array<{ verse: number; text: string }> | null> {
  const [book, chapter] = passage.split('.')
  const response = await fetch(`${CHAPTER_URL}/${book}/${chapter}.json`, {
    signal: AbortSignal.timeout(12_000),
  })
  if (!response.ok) return null
  const payload = (await response.json()) as ChapterPayload
  const content = payload.chapter?.content
  if (!Array.isArray(content)) return null
  const verses = content
    .filter((item) => item.type === 'verse' && typeof item.number === 'number')
    .map((item) => ({ verse: item.number as number, text: cleanVulgateText(item.content) }))
    .filter((item) => item.text.length > 0)
    .sort((left, right) => left.verse - right.verse)
  return verses.length > 0 ? verses : null
}

/** The English psalm number a reference asks for, or null for other books. */
function vulgatePsalmNumber(reference: string): number | null {
  const chapterReference = reference.includes(':')
    ? reference.replace(/:\d+.*$/, '')
    : reference
  const code = scriptureCode(chapterReference, 'chapter')
  if (!code) return null
  const [book, chapter] = code.split('.')
  if (book !== 'PSA') return null
  const number = Number(chapter)
  return Number.isInteger(number) && number >= 1 && number <= 150 ? number : null
}

/**
 * The Vulgate Psalter under English numbering.
 *
 * See `lib/bible/vulgate-versification.ts` for how the chapter ranges, title
 * verses and merge/split boundaries were measured. `null` means a source
 * chapter could not be read; a partial chapter reports its unavailable English
 * verses in `missing` rather than substituting a neighbour.
 */
export async function fetchVulgatePsalmChapter(
  englishChapter: number,
): Promise<VulgatePsalmChapter | null> {
  const plan = vulgatePsalmPlan(englishChapter, 'VUL')
  if (!plan) return null
  return assembleVulgatePsalmChapter(plan, (chapter) => readChapter(`PSA.${chapter}`))
}

export async function fetchVulgateVerse(
  reference: string,
): Promise<{ reference: string; text: string; version: string } | null> {
  const parsed = scriptureCode(reference, 'verse')
  if (!parsed) return null
  const verseNumber = Number(parsed.split('.').pop())
  const verses = await fetchVulgateChapter(reference)
  const verse = verses?.find((entry) => entry.verse === verseNumber)
  if (!verse) return null
  return { reference, text: verse.text, version: 'VUL' }
}

export async function fetchVulgateChapter(
  reference: string,
): Promise<Array<{ verse: number; text: string }> | null> {
  const psalm = vulgatePsalmNumber(reference)
  if (psalm) {
    const assembled = await fetchVulgatePsalmChapter(psalm)
    return assembled ? assembled.verses.map(({ verse, text }) => ({ verse, text })) : null
  }

  const chapterReference = reference.includes(':')
    ? reference.replace(/:\d+.*$/, '')
    : reference
  const code = scriptureCode(chapterReference, 'chapter')
  if (!code) return null
  return readChapter(code)
}
