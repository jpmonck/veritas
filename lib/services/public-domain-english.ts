/**
 * Whole-chapter reads for the public-domain English editions.
 *
 * WEB and KJV used to be fetched one verse at a time from bible-api.com. That
 * is an N-call request (Psalm 119 = 176 calls), and on 2026-11-14 the provider
 * answered 429 "Retry later" to every request from this machine, including a
 * single verse, which left WEB/KJV/NASB/CSB chapters half-empty or 503.
 *
 * bible.helloao.org serves the same public-domain editions as one chapter
 * document. Verified against the count map in `lib/bible/chapter-verse-counts.ts`
 * on 2026-11-14:
 *
 *   - ENGWEBP John 1 = 51 verses; Psalms 119 = 176 (one call).
 *   - ENGWEBP Romans 14 = 26, matching the WEB map (doxology at 14:24-26).
 *   - eng_kjv Romans 14 = 23 and Romans 16 = 27, matching the KJV overrides.
 *   - eng_kjv Matthew 17 = 27, so the Textus Receptus-only verse 21 is present.
 *
 * Nothing here invents a verse: a chapter the provider does not return is
 * `null`, and the route reports it instead of assembling a short chapter.
 */
import { scriptureCode } from './licensed-english'

const API = 'https://bible.helloao.org/api'

/** The two editions the repository itself serves. NASB/CSB stand in with WEB. */
export const PUBLIC_DOMAIN_TRANSLATION_IDS = {
  WEB: 'ENGWEBP',
  KJV: 'eng_kjv',
} as const

export type PublicDomainEnglishCode = keyof typeof PUBLIC_DOMAIN_TRANSLATION_IDS

type VersePiece = string | { text?: string; noteId?: unknown }

type ChapterPayload = {
  chapter?: {
    content?: Array<{
      type?: string
      number?: number
      content?: VersePiece[]
    }>
  }
}

function pieceText(piece: VersePiece): string {
  if (typeof piece === 'string') return piece
  if (piece && typeof piece === 'object' && typeof piece.text === 'string') return piece.text
  // Footnotes arrive as `{ noteId }` and line breaks as markers; neither is
  // scripture text and neither may become a word in the verse.
  return ''
}

export function helloaoVerseText(pieces: VersePiece[] | undefined): string {
  return (pieces ?? [])
    .map(pieceText)
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim()
}

/**
 * One provider call for one whole chapter, or `null`.
 *
 * A chapter reference (`John 1`) and a verse reference (`John 1:1`) both read
 * the chapter document; the caller picks the verse. That keeps a single-verse
 * read at one call instead of one call per verse.
 */
export async function fetchPublicDomainChapter(
  reference: string,
  code: PublicDomainEnglishCode,
  options: { timeoutMs?: number; fetchImpl?: typeof fetch } = {},
): Promise<Array<{ verse: number; text: string }> | null> {
  const translationId = PUBLIC_DOMAIN_TRANSLATION_IDS[code]
  if (!translationId) return null

  const chapterReference = reference.includes(':')
    ? reference.replace(/:\d+.*$/, '')
    : reference
  const passage = scriptureCode(chapterReference, 'chapter')
  if (!passage) return null
  const [book, chapter] = passage.split('.')

  const fetchImpl = options.fetchImpl ?? fetch
  try {
    const response = await fetchImpl(`${API}/${translationId}/${book}/${chapter}.json`, {
      signal: AbortSignal.timeout(options.timeoutMs ?? 15_000),
    })
    if (!response.ok) return null
    const payload = (await response.json()) as ChapterPayload
    const content = payload.chapter?.content
    if (!Array.isArray(content)) return null

    const verses = content
      .filter((item) => item.type === 'verse' && typeof item.number === 'number')
      .map((item) => ({ verse: item.number as number, text: helloaoVerseText(item.content) }))
      .filter((item) => item.text.length > 0)
      .sort((left, right) => left.verse - right.verse)

    return verses.length > 0 ? verses : null
  } catch {
    return null
  }
}

/** One verse from the same single chapter call. */
export async function fetchPublicDomainVerse(
  reference: string,
  code: PublicDomainEnglishCode,
  options: { timeoutMs?: number; fetchImpl?: typeof fetch } = {},
): Promise<{ reference: string; text: string; version: string } | null> {
  const match = reference.match(/:(\d+)\s*$/)
  if (!match) return null
  const verseNumber = Number(match[1])
  if (!Number.isInteger(verseNumber) || verseNumber < 1) return null

  const verses = await fetchPublicDomainChapter(reference, code, options)
  const verse = verses?.find((entry) => entry.verse === verseNumber)
  if (!verse) return null
  return { reference, text: verse.text, version: code }
}
