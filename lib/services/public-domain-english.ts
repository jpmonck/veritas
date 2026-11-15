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

/**
 * One provider call for one whole chapter, or `null`.
 *
 * This is the raw, unversified read. Psalm calls go through
 * `fetchPublicDomainPsalmChapter` so that a chapter is requested by the
 * Vulgate's own number and returned under the reader's English number.
 */
async function readPublicDomainChapter(
  passage: string,
  translationId: string,
  options: { timeoutMs?: number; fetchImpl?: typeof fetch },
): Promise<Array<{ verse: number; text: string }> | null> {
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
