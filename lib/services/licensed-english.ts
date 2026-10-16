import type { LicensedVersion } from '@/lib/bible/versions'

/**
 * NIV, NLT, and NRSVue are copyrighted. Text is loaded only from API.Bible
 * with the caller's own API_BIBLE_API_KEY.
 *
 * Bible IDs are the public API.Bible identifiers for those editions.
 * NRSVue is resolved from the account's Bible list when the key is present.
 */

const DEFAULT_BIBLE_IDS: Record<'NIV' | 'NLT', string> = {
  NIV: '78a9f6124f344018-01',
  NLT: 'd6e14a625393b4da-01',
}

const USFM: Record<string, string> = {
  genesis: 'GEN',
  exodus: 'EXO',
  leviticus: 'LEV',
  numbers: 'NUM',
  deuteronomy: 'DEU',
  joshua: 'JOS',
  judges: 'JDG',
  ruth: 'RUT',
  '1 samuel': '1SA',
  '2 samuel': '2SA',
  '1 kings': '1KI',
  '2 kings': '2KI',
  '1 chronicles': '1CH',
  '2 chronicles': '2CH',
  ezra: 'EZR',
  nehemiah: 'NEH',
  esther: 'EST',
  job: 'JOB',
  psalm: 'PSA',
  psalms: 'PSA',
  proverbs: 'PRO',
  ecclesiastes: 'ECC',
  'song of songs': 'SNG',
  'song of solomon': 'SNG',
  isaiah: 'ISA',
  jeremiah: 'JER',
  lamentations: 'LAM',
  ezekiel: 'EZK',
  daniel: 'DAN',
  hosea: 'HOS',
  joel: 'JOL',
  amos: 'AMO',
  obadiah: 'OBA',
  jonah: 'JON',
  micah: 'MIC',
  nahum: 'NAM',
  habakkuk: 'HAB',
  zephaniah: 'ZEP',
  haggai: 'HAG',
  zechariah: 'ZEC',
  malachi: 'MAL',
  matthew: 'MAT',
  mark: 'MRK',
  luke: 'LUK',
  john: 'JHN',
  acts: 'ACT',
  romans: 'ROM',
  '1 corinthians': '1CO',
  '2 corinthians': '2CO',
  galatians: 'GAL',
  ephesians: 'EPH',
  philippians: 'PHP',
  colossians: 'COL',
  '1 thessalonians': '1TH',
  '2 thessalonians': '2TH',
  '1 timothy': '1TI',
  '2 timothy': '2TI',
  titus: 'TIT',
  philemon: 'PHM',
  hebrews: 'HEB',
  james: 'JAS',
  '1 peter': '1PE',
  '2 peter': '2PE',
  '1 john': '1JN',
  '2 john': '2JN',
  '3 john': '3JN',
  jude: 'JUD',
  revelation: 'REV',
}

const BOOK_NAMES = Object.keys(USFM).sort((a, b) => b.length - a.length)

export type LicensedFetchResult<T> =
  | { ok: true; data: T }
  | { ok: false; reason: 'missing-key' | 'unavailable' }

let nrsvueId: string | null | undefined

function apiBibleKey(): string {
  return process.env.API_BIBLE_API_KEY || process.env.SCRIPTURE_API_KEY || ''
}

function normalizeVersion(version: string): LicensedVersion | null {
  const value = version.trim()
  if (value.toUpperCase() === 'NLT') return 'NLT'
  if (value.toUpperCase() === 'NIV') return 'NIV'
  if (value.toUpperCase() === 'NRSVUE') return 'NRSVue'
  return null
}

export function parseScriptureReference(reference: string): {
  book: string
  chapter: number
  verse?: number
} | null {
  const cleaned = reference.trim().replace(/\s+/g, ' ')
  const lower = cleaned.toLowerCase()
  const book = BOOK_NAMES.find((name) => lower.startsWith(name))
  if (!book) return null
  const rest = cleaned.slice(book.length).trim()
  const match = rest.match(/^(\d+)(?::(\d+))?$/)
  if (!match) return null
  return {
    book,
    chapter: Number(match[1]),
    verse: match[2] ? Number(match[2]) : undefined,
  }
}

export function scriptureCode(reference: string, kind: 'verse' | 'chapter'): string | null {
  return passageId(reference, kind)
}

function passageId(reference: string, kind: 'verse' | 'chapter'): string | null {
  const parsed = parseScriptureReference(reference)
  if (!parsed) return null
  const code = USFM[parsed.book]
  if (!code) return null
  if (kind === 'chapter') return `${code}.${parsed.chapter}`
  if (!parsed.verse) return null
  return `${code}.${parsed.chapter}.${parsed.verse}`
}

async function apiBible(path: string): Promise<unknown | null> {
  const key = apiBibleKey()
  if (!key) return null
  const response = await fetch(`https://rest.api.bible/v1/${path}`, {
    headers: { 'api-key': key },
    signal: AbortSignal.timeout(12_000),
  })
  if (!response.ok) return null
  return response.json()
}

async function resolveBibleId(version: LicensedVersion): Promise<string | null> {
  if (version === 'NIV') return process.env.API_BIBLE_NIV_ID || DEFAULT_BIBLE_IDS.NIV
  if (version === 'NLT') return process.env.API_BIBLE_NLT_ID || DEFAULT_BIBLE_IDS.NLT
  if (process.env.API_BIBLE_NRSVUE_ID) return process.env.API_BIBLE_NRSVUE_ID
  if (nrsvueId !== undefined) return nrsvueId

  const payload = (await apiBible('bibles?language=eng&name=Updated')) as {
    data?: Array<{ id?: string; name?: string; abbreviation?: string }>
  } | null
  const match = payload?.data?.find((bible) => {
    const name = `${bible.name || ''} ${bible.abbreviation || ''}`.toLowerCase()
    return name.includes('nrsvue') || (name.includes('revised') && name.includes('updated'))
  })
  nrsvueId = match?.id || null
  return nrsvueId
}

function plainText(value: string): string {
  return value
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim()
}

export function parseNumberedChapter(content: string): Array<{ verse: number; text: string }> {
  const html = content || ''
  const spanVerses = [
    ...html.matchAll(/<(?:span|sup)[^>]*(?:class="[^"]*\bv\b[^"]*"|data-number="(\d+)")[^>]*>(?:(\d+))?<\/(?:span|sup)>([\s\S]*?)(?=<(?:span|sup)[^>]*(?:class="[^"]*\bv\b[^"]*"|data-number=")|$)/gi),
  ]
  if (spanVerses.length > 0) {
    return spanVerses
      .map((match) => ({
        verse: Number(match[1] || match[2]),
        text: plainText(match[3] || ''),
      }))
      .filter((row) => row.verse > 0 && row.text.length > 0)
  }

  const bracketed = [...html.matchAll(/\[(\d+)\]\s*([\s\S]*?)(?=\[\d+\]|$)/g)]
  if (bracketed.length > 0) {
    return bracketed
      .map((match) => ({ verse: Number(match[1]), text: plainText(match[2] || '') }))
      .filter((row) => row.verse > 0 && row.text.length > 0)
  }

  const lines = plainText(html)
    .split(/(?:^|\s)(?=\d{1,3}\s+[A-Z“"(])/)
    .map((line) => line.trim())
    .filter(Boolean)
  const numbered = lines
    .map((line) => {
      const match = line.match(/^(\d{1,3})\s+([\s\S]+)$/)
      if (!match) return null
      return { verse: Number(match[1]), text: match[2].trim() }
    })
    .filter((row): row is { verse: number; text: string } => Boolean(row && row.text))

  return numbered
}

export async function fetchLicensedVerse(
  version: string,
  reference: string,
): Promise<LicensedFetchResult<string>> {
  const normalized = normalizeVersion(version)
  if (!normalized) return { ok: false, reason: 'unavailable' }
  if (!apiBibleKey()) return { ok: false, reason: 'missing-key' }

  const id = await resolveBibleId(normalized)
  const verseId = passageId(reference, 'verse')
  if (!id || !verseId) return { ok: false, reason: 'unavailable' }

  const payload = (await apiBible(
    `bibles/${id}/verses/${verseId}?content-type=text&include-notes=false&include-titles=false&include-chapter-numbers=false&include-verse-numbers=false`,
  )) as { data?: { content?: string } } | null

  const text = plainText(payload?.data?.content || '')
  if (!text) return { ok: false, reason: 'unavailable' }
  return { ok: true, data: text }
}

export async function fetchLicensedChapter(
  version: string,
  reference: string,
): Promise<LicensedFetchResult<Array<{ verse: number; text: string }>>> {
  const normalized = normalizeVersion(version)
  if (!normalized) return { ok: false, reason: 'unavailable' }
  if (!apiBibleKey()) return { ok: false, reason: 'missing-key' }

  const id = await resolveBibleId(normalized)
  const chapterId = passageId(reference, 'chapter')
  if (!id || !chapterId) return { ok: false, reason: 'unavailable' }

  const payload = (await apiBible(
    `bibles/${id}/chapters/${chapterId}?content-type=html&include-notes=false&include-titles=false&include-chapter-numbers=false&include-verse-numbers=true`,
  )) as { data?: { content?: string } } | null

  const verses = parseNumberedChapter(payload?.data?.content || '')
  if (verses.length === 0) return { ok: false, reason: 'unavailable' }
  return { ok: true, data: verses }
}
