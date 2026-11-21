/**
 * Whole-chapter reads for the public-domain editions.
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
 * The module's name is historical: it now carries every public-domain edition
 * the reader offers from this host, including the Chinese Union Version in both
 * scripts, Louis Segond 1910, Reina Valera 1909 and the Douay-Rheims. Each id
 * below was verified on 2026-11-15 to be a 66-book text whose licence record
 * states `publicDomain: true` (see the edition table's attribution).
 *
 * Nothing here invents a verse: a chapter the provider does not return is
 * `null`, and the route reports it instead of assembling a short chapter.
 */
import {
  assembleVulgatePsalmChapter,
  vulgatePsalmPlan,
  type VulgatePsalmChapter,
} from '@/lib/bible/vulgate-versification'
import { scriptureCode } from './licensed-english'

const API = 'https://bible.helloao.org/api'

/**
 * The ids every public-domain edition is read from. NASB/CSB stand in with WEB.
 *
 * Latin is deliberately absent: `lib/services/vulgate.ts` is its established
 * path and the two must not diverge.
 */
export const PUBLIC_DOMAIN_TRANSLATION_IDS = {
  WEB: 'ENGWEBP',
  KJV: 'eng_kjv',
  DRA: 'eng_dra',
  CUVT: 'cmn_cuv',
  CUVS: 'cmn_cu1',
  LSG: 'fra_lsg',
  RV1909: 'spa_r09',
} as const

export type PublicDomainEditionCode = keyof typeof PUBLIC_DOMAIN_TRANSLATION_IDS

/**
 * The helloao document id for an edition table code, or `null`.
 *
 * The parameter is a `string` on purpose: callers hold the code from
 * `editionForCode`, and the edition table's `upstreamId` field is what declares
 * an edition as a helloao chapter read. A code with `upstreamId` but no id in
 * this map is a table/map disagreement, and answering `null` makes the caller
 * report an outage rather than inventing text.
 */
export function publicDomainTranslationId(code: string): string | null {
  return PUBLIC_DOMAIN_TRANSLATION_IDS[code as PublicDomainEditionCode] ?? null
}

/** Pre-2026-11-15 name, kept so existing imports keep compiling. */
export type PublicDomainEnglishCode = PublicDomainEditionCode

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

type ChapterRow = { verse: number; text: string }

/**
 * How long a chapter document may be reused, and how many are kept.
 *
 * A chapter is immutable published scripture, so the only reason for the TTL
 * is to pick up a provider correction. The cap keeps a long-lived server
 * instance from accumulating the whole canon; at most a couple of hundred
 * chapters (the reader's working set) are held.
 */
const CHAPTER_CACHE_TTL_MS = 5 * 60 * 1000
const CHAPTER_CACHE_MAX_ENTRIES = 200
const chapterCache = new Map<string, { rows: ChapterRow[]; cachedAt: number }>()
/** One request per chapter even when callers race (chapter + per-verse reads). */
const chapterInFlight = new Map<string, Promise<ChapterRow[] | null>>()
/**
 * A provider failure is not cached as a chapter, but it *is* remembered for a
 * few seconds. Otherwise a chapter read that falls back per verse would repeat
 * the same failing request N times (`fetchWebVerse` then tries its fallback
 * provider for every verse), which is the amplification this module exists to
 * avoid. Short enough that a provider recovering mid-read is retried.
 */
const CHAPTER_FAILURE_TTL_MS = 5_000
const chapterFailure = new Map<string, number>()

/** Drop every memoised chapter. Exported for tests and operational resets. */
export function clearPublicDomainChapterCache(): void {
  chapterCache.clear()
  chapterInFlight.clear()
  chapterFailure.clear()
}

function evictOldestChapters(): void {
  while (chapterCache.size >= CHAPTER_CACHE_MAX_ENTRIES) {
    const oldest = chapterCache.keys().next().value
    if (oldest === undefined) return
    chapterCache.delete(oldest)
  }
}

/**
 * One provider call for one whole chapter, or `null`.
 *
 * This is the raw, unversified read. A failure never enters `chapterCache` — a
 * 429 or timeout must not pin an empty chapter for the long TTL — but it is
 * remembered for a few seconds (`chapterFailure`) so a per-verse fallback does
 * not repeat the same failing request once per verse.
 *
 * The memo is what makes the ESV-without-a-key fallback affordable. That path
 * asks for a WEB verse once per verse; every call resolves to the same chapter
 * document, so a 176-verse psalm costs one upstream request instead of 176.
 * `fetchImpl` bypasses the memo: tests inject a fake fetch and must observe
 * their own call counts, not another test's chapter.
 */
async function readPublicDomainChapter(
  passage: string,
  translationId: string,
  options: { timeoutMs?: number; fetchImpl?: typeof fetch },
): Promise<ChapterRow[] | null> {
  const [book, chapter] = passage.split('.')
  const fetchImpl = options.fetchImpl ?? fetch
  const key = `${translationId}:${book}.${chapter}`

  if (options.fetchImpl) {
    return requestChapterDocument(fetchImpl, translationId, book, chapter, options.timeoutMs)
  }

  const cached = chapterCache.get(key)
  if (cached) {
    if (Date.now() - cached.cachedAt <= CHAPTER_CACHE_TTL_MS) return cached.rows
    chapterCache.delete(key)
  }

  const failedAt = chapterFailure.get(key)
  if (failedAt !== undefined) {
    if (Date.now() - failedAt <= CHAPTER_FAILURE_TTL_MS) return null
    chapterFailure.delete(key)
  }

  const pending = chapterInFlight.get(key)
  if (pending) return pending

  const request = requestChapterDocument(fetchImpl, translationId, book, chapter, options.timeoutMs)
    .then((rows) => {
      if (rows) {
        chapterFailure.delete(key)
        evictOldestChapters()
        chapterCache.set(key, { rows, cachedAt: Date.now() })
      } else {
        chapterFailure.set(key, Date.now())
      }
      return rows
    })
    .finally(() => {
      chapterInFlight.delete(key)
    })
  chapterInFlight.set(key, request)
  return request
}

async function requestChapterDocument(
  fetchImpl: typeof fetch,
  translationId: string,
  book: string | undefined,
  chapter: string | undefined,
  timeoutMs: number | undefined,
): Promise<ChapterRow[] | null> {
  if (!book || !chapter) return null
  try {
    const response = await fetchImpl(`${API}/${translationId}/${book}/${chapter}.json`, {
      signal: AbortSignal.timeout(timeoutMs ?? 15_000),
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

/**
 * The English psalm number a reference asks for, when that reference is a
 * psalm in a Vulgate-numbered edition. `null` for every other reference.
 *
 * Only `DRA` among the public-domain editions is Vulgate-numbered; the
 * Protestant editions keep English numbering and are read straight through.
 */
function vulgatePsalmNumber(reference: string, code: string): number | null {
  if (code !== 'DRA') return null

  const chapterReference = reference.includes(':')
    ? reference.replace(/:\d+.*$/, '')
    : reference
  const passage = scriptureCode(chapterReference, 'chapter')
  if (!passage) return null
  const [book, chapter] = passage.split('.')
  if (book !== 'PSA') return null
  const number = Number(chapter)
  return Number.isInteger(number) && number >= 1 && number <= 150 ? number : null
}

/**
 * The Douay-Rheims Psalter under English numbering.
 *
 * The Vulgate's Psalter is not a constant offset from the Hebrew/Protestant
 * one: chapters merge (English 9+10, 114+115), split (English 116, 147) and
 * shift their titles into verses. `vulgatePsalmPlan` carries the measured
 * coordinates and this function asks the provider for the Vulgate chapters
 * those coordinates name, then assembles the English-numbered chapter.
 *
 * Returns `null` when a source chapter could not be read at all. A partial
 * chapter is returned with `missing` populated so the caller can say which
 * verses are unavailable instead of showing the wrong verse under a reference.
 */
export async function fetchPublicDomainPsalmChapter(
  englishChapter: number,
  code: string,
  options: { timeoutMs?: number; fetchImpl?: typeof fetch } = {},
): Promise<VulgatePsalmChapter | null> {
  const translationId = publicDomainTranslationId(code)
  if (!translationId) return null
  const plan = vulgatePsalmPlan(englishChapter, 'DRA')
  if (!plan) return null

  return assembleVulgatePsalmChapter(plan, (chapter) =>
    readPublicDomainChapter(`PSA.${chapter}`, translationId, options),
  )
}

/**
 * One chapter read. For DRA psalms this is the versified read above; every
 * other reference is the provider's chapter document untouched.
 */
export async function fetchPublicDomainChapter(
  reference: string,
  code: string,
  options: { timeoutMs?: number; fetchImpl?: typeof fetch } = {},
): Promise<Array<{ verse: number; text: string }> | null> {
  const translationId = publicDomainTranslationId(code)
  if (!translationId) return null

  const psalm = vulgatePsalmNumber(reference, code)
  if (psalm) {
    const assembled = await fetchPublicDomainPsalmChapter(psalm, code, options)
    return assembled
      ? assembled.verses.map(({ verse, text }) => ({ verse, text }))
      : null
  }

  const chapterReference = reference.includes(':')
    ? reference.replace(/:\d+.*$/, '')
    : reference
  const passage = scriptureCode(chapterReference, 'chapter')
  if (!passage) return null
  return readPublicDomainChapter(passage, translationId, options)
}

/** One verse from the same single chapter call. */
export async function fetchPublicDomainVerse(
  reference: string,
  code: string,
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
