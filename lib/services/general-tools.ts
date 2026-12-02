/**
 * The retrieval tools a general-mode turn may call.
 *
 * The general chat is not packet-primed. It reaches the corpus through these
 * five reads, and their results are the only scriptural evidence the reply may
 * quote. Every function fails soft — a missing client, a failed request or an
 * unparseable reference returns an empty result or a plain error payload — so
 * one broken source cannot turn a pastoral answer into a 500.
 *
 * Mapping (what it reads, what it returns, and the cap):
 * - `search_scripture` — `cached_translations` (the stored AIV English verse
 *   renderings, 31,289 rows). Keyword or phrase match, up to 8 verses, each
 *   clipped to 400 characters, labelled AIV.
 * - `read_passage` — `BibleDataService.getChapter` (public-domain chapter
 *   documents) then `getVerse` (the reader's chosen edition). One chapter
 *   capped at 10,000 characters, or one verse/range capped at 3,500.
 * - `find_cross_references` — `cross_references` (341,012 rows, 340,613 of
 *   them the OpenBible dataset). References only, up to 8, strongest first.
 * - `lookup_word` — `greek_words` / `hebrew_words` / `aramaic_words` through
 *   the packet builder's own matcher. Up to 6 entries.
 * - `search_church_writers` — `historical_texts` (10,440 public-domain rows).
 *   Up to 4 excerpts of 420 characters, named by writer and work.
 */
import { BIBLE_BOOKS } from '@/lib/constants/books'
import { canonicalBookKey } from '@/lib/bible/verse-text'
import { orderCrossReferences } from '@/lib/bible/cross-reference-context'
import { BibleDataService } from '@/lib/services/bible-data-service'
import { isQuarantinedRow } from '@/lib/services/aiv-cache'
import { namesRequestedEdition } from '@/lib/services/edition-verse-cache'
import { corpusClient, lookupLexiconEntries } from '@/lib/services/study-context'

export const GENERAL_TOOL_NAMES = [
  'search_scripture',
  'read_passage',
  'find_cross_references',
  'lookup_word',
  'search_church_writers',
] as const

export type GeneralToolName = (typeof GENERAL_TOOL_NAMES)[number]

export const SEARCH_RESULT_LIMIT = 8
export const SEARCH_RESULT_TEXT_CAP = 400
export const READ_CHAPTER_TEXT_CAP = 10_000
export const READ_VERSE_TEXT_CAP = 3_500
export const CROSS_REFERENCE_LIMIT = 8
export const LEXICON_RESULT_LIMIT = 6
export const HISTORICAL_RESULT_LIMIT = 4
export const HISTORICAL_EXCERPT_CAP = 420

/** A source as the answer may name it: a version, or a named dataset. */
export type GeneralSource = string

export interface GeneralEvidence {
  kind: 'passage' | 'verse-search' | 'cross-reference' | 'lexicon' | 'historical' | 'note'
  /** The reference the answer may cite, when the item names one. */
  reference?: string
  /** The version or dataset the text came from. */
  source: GeneralSource
  /** Text the answer may quote verbatim. Empty for references-only leads. */
  text: string
  /** Verse references this item evidences as readable text. */
  verses?: string[]
  /** Chapters this item read whole. */
  chapters?: string[]
  /** References this item evidences only as links, without text. */
  links?: string[]
  /** Lexicon entries this item evidences. */
  terms?: string[]
}

export interface GeneralToolOutcome {
  /** What the model sees, serialised as the tool message. */
  payload: unknown
  /** What the verifier may count as evidence. */
  evidence: GeneralEvidence[]
}

const BOOK_BY_KEY = new Map(
  BIBLE_BOOKS.map((book) => [canonicalBookKey(book.name), book] as const),
)

export interface NormalisedReference {
  book: string
  chapter: number
  verse: number | null
  endVerse: number | null
  reference: string
}

function clip(text: string, max: number): string {
  const trimmed = text.replace(/\s+/g, ' ').trim()
  if (trimmed.length <= max) return trimmed
  return `${trimmed.slice(0, max)}…`
}

/**
 * Resolve a model-written reference to the canon. A book the canon does not
 * carry, a chapter outside it, or a same-chapter range that runs backwards is
 * not normalised: it becomes an error instead of being passed to a provider
 * that would silently resolve it to a neighbour.
 */
export function normaliseReference(raw: string): NormalisedReference | null {
  const match = String(raw || '')
    .trim()
    .match(/^(.+?)\s+(\d{1,3})(?::(\d{1,3})(?:\s*[-–—]\s*(\d{1,3}))?)?$/)
  if (!match) return null
  const book = BOOK_BY_KEY.get(canonicalBookKey(match[1] ?? ''))
  if (!book) return null
  const chapter = Number(match[2])
  if (!Number.isInteger(chapter) || chapter < 1 || chapter > book.chapters) return null
  const verse = match[3] === undefined ? null : Number(match[3])
  const endVerse = match[4] === undefined ? null : Number(match[4])
  if (verse !== null && (!Number.isInteger(verse) || verse < 1)) return null
  if (endVerse !== null && (verse === null || endVerse < verse)) return null
  return {
    book: book.name,
    chapter,
    verse,
    endVerse,
    reference:
      verse === null
        ? `${book.name} ${chapter}`
        : `${book.name} ${chapter}:${verse}${endVerse !== null ? `-${endVerse}` : ''}`,
  }
}

/** Canonical verse keys for a reference, so a range covers its whole span. */
export function verseKeys(reference: NormalisedReference): string[] {
  if (reference.verse === null) return []
  const end = reference.endVerse ?? reference.verse
  const keys: string[] = []
  for (let verse = reference.verse; verse <= end; verse += 1) {
    keys.push(`${reference.book} ${reference.chapter}:${verse}`)
  }
  return keys
}

function bookOrder(reference: string): number {
  const match = reference.match(/^(.+?)\s+\d/)
  const canonical = match ? canonicalBookKey(match[1] ?? '') : ''
  const index = BIBLE_BOOKS.findIndex((book) => canonicalBookKey(book.name) === canonical)
  return index === -1 ? BIBLE_BOOKS.length : index
}

function verseOrder(reference: string): [number, number, number] {
  const parsed = normaliseReference(reference)
  if (!parsed) return [bookOrder(reference), 0, 0]
  return [bookOrder(reference), parsed.chapter, parsed.verse ?? 0]
}

function safeLikeTerm(raw: string): string {
  return raw
    .replace(/[%_\\,()"']/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

/** One stored English verse, unclipped, as the shared read returns it. */
export interface StoredVerseHit {
  reference: string
  text: string
}

/**
 * The one read of the stored AIV English verses, shared by the general-mode
 * `search_scripture` tool and the packet's topic retrieval.
 *
 * `rawQuery` is one term or several: a single term is the tool's keyword or
 * phrase, while the packet passes a subject plus a pastoral theme (`['jesus',
 * 'born']`) and gets the verses that contain **both**. Several terms are ANDed
 * over the whole verse, not as an adjacent phrase, so a theme read does not
 * depend on the words happening to sit next to each other. One SQL path, so
 * the two modes cannot disagree about what the corpus contains.
 *
 * `limit` is the caller's own ceiling — the general tool passes 200 so a common
 * word cannot page the whole table, and the packet's topic read asks for more
 * candidates because ranking needs to see a topic's whole distribution before
 * it chooses eight. The read returns whole verse text, unclipped, because the
 * two callers pack differently: the tool clips each verse to 400 characters for
 * its payload, while the packet admits whole verses until its own budget is
 * full. Clipping here would hand the packet a fragment.
 *
 * `null` means the read failed or was not configured; an empty `hits` array
 * means the query is well formed and simply matches nothing.
 */
export interface StoredVerseReadOptions {
  /**
   * Match a verse that contains **any** of the terms instead of all of them.
   * The packet's promise arm reads one curated vocabulary (a dozen assurance
   * formulae) in one statement rather than one read per formula; the terms are
   * still re-checked here, so the containment test is the same code path the
   * AND read uses.
   */
  any?: boolean
}

export async function readStoredVerses(
  rawQuery: string | readonly string[],
  limit = 200,
  options: StoredVerseReadOptions = {},
): Promise<{ query: string; hits: StoredVerseHit[] } | null> {
  const terms = (typeof rawQuery === 'string' ? [rawQuery] : rawQuery)
    .map((term) => safeLikeTerm(term))
    .filter((term) => term.length > 0)
  const client = corpusClient()
  if (terms.length === 0 || !client) return null
  const any = options.any === true && terms.length > 1

  let request = client
    .from('cached_translations')
    .select('reference, translation, source_language, metadata')
    .eq('ui_language', 'en')
    .eq('translation_style', 'theological')
    .eq('generation_mode', 'auto')
  if (any) {
    request = request.or(terms.map((term) => `translation.ilike.%${term}%`).join(','))
  } else {
    for (const term of terms) request = request.ilike('translation', `%${term}%`)
  }
  const { data, error } = await request.limit(Math.min(Math.max(limit, 1), 1000))

  if (error || !data) return null

  const seen = new Set<string>()
  const hits = (data as Array<Record<string, unknown>>)
    .filter((row) => !isQuarantinedRow(row.metadata))
    .map((row) => ({
      reference: String(row.reference || '').trim(),
      text: String(row.translation || '').replace(/\s+/g, ' ').trim(),
    }))
    .filter((row) => {
      if (!row.reference || !row.text || seen.has(row.reference)) return false
      const lower = row.text.toLowerCase()
      const matches = any
        ? terms.some((term) => lower.includes(term.toLowerCase()))
        : terms.every((term) => lower.includes(term.toLowerCase()))
      if (!matches) return false
      seen.add(row.reference)
      return Boolean(normaliseReference(row.reference))
    })
  return { query: terms.join(any ? ' | ' : ' '), hits }
}

/**
 * The displayed text and citation label for the verses `search_scripture`
 * chose, in the reader's edition.
 *
 * The keyword ranking stays over `cached_translations` (AIV): it is the stored
 * corpus and the only index the tool has. Display is a second concern, and it
 * is the reader's choice. This is the same policy the topic packet applies —
 * one batched `getVerses` round through the edition cache, an AIV fallback for
 * a verse the edition cannot supply, and never a silent swap (an answer whose
 * own `version` names another edition is refused, not relabelled).
 *
 * At `AIV` no second read is issued and every label is `AIV`, so the default
 * path is unchanged.
 */
interface SearchDisplay {
  reference: string
  text: string
  version: string
  fallback: boolean
}

async function displaySearchHits(
  hits: readonly StoredVerseHit[],
  version: string,
): Promise<SearchDisplay[]> {
  if (version === 'AIV' || hits.length === 0) {
    return hits.map((hit) => ({
      reference: hit.reference,
      text: hit.text,
      version: 'AIV',
      fallback: false,
    }))
  }

  const answers = await bible().getVerses(hits.map((hit) => hit.reference), version)
  return hits.map((hit, index) => {
    const verse = answers?.[index] ?? null
    const text =
      verse && verse.text.trim() && namesRequestedEdition(verse.version || '', version)
        ? clip(verse.text.replace(/^\s*\[\d+\]\s*/, ''), SEARCH_RESULT_TEXT_CAP)
        : ''
    return text
      ? {
          reference: hit.reference,
          text,
          version: verse?.version || version,
          fallback: false,
        }
      : { reference: hit.reference, text: hit.text, version: 'AIV', fallback: true }
  })
}

/**
 * Keyword or phrase search over the stored AIV English verses. The read is
 * bounded at 200 candidate rows before ranking, so a common word cannot make
 * one tool call page the whole table.
 */
export async function searchScripture(
  rawQuery: string,
  limit = SEARCH_RESULT_LIMIT,
  version = 'AIV',
): Promise<GeneralToolOutcome> {
  const query = safeLikeTerm(rawQuery)
  if (!query || !corpusClient()) {
    return {
      payload: { error: 'A search needs a keyword or a short phrase.' },
      evidence: [],
    }
  }
  const read = await readStoredVerses(rawQuery, 200)
  if (!read) {
    return { payload: { error: 'The verse search could not be read.' }, evidence: [] }
  }
  return searchOutcome(read.hits, rawQuery, limit, version)
}

/**
 * Turn stored hits into the tool's payload and evidence. Separated from the
 * read so the display rule — AIV for the search index, the reader's edition
 * for display, and a labelled AIV fallback for a verse the edition cannot
 * serve — is testable without a database.
 */
export async function searchOutcome(
  hits: readonly StoredVerseHit[],
  rawQuery: string,
  limit = SEARCH_RESULT_LIMIT,
  version = 'AIV',
): Promise<GeneralToolOutcome> {
  const query = safeLikeTerm(rawQuery)
  const selected = hits
    .map((hit) => ({ reference: hit.reference, text: clip(hit.text, SEARCH_RESULT_TEXT_CAP) }))
    .sort((a, b) => {
      const left = verseOrder(a.reference)
      const right = verseOrder(b.reference)
      return left[0] - right[0] || left[1] - right[1] || left[2] - right[2]
    })
    .slice(0, Math.min(Math.max(limit, 1), SEARCH_RESULT_LIMIT))

  if (selected.length === 0) {
    return {
      payload: {
        results: [],
        query,
        note: `No stored English verse contains "${query}". Try a shorter keyword or a different word.`,
      },
      evidence: [],
    }
  }

  const displayed = await displaySearchHits(selected, version)
  const fallbacks = displayed.filter((item) => item.fallback).map((item) => item.reference)
  const served = displayed.filter((item) => !item.fallback).map((item) => item.version)
  const mixed = fallbacks.length > 0 && served.length > 0
  const atAiv = version === 'AIV'

  return {
    payload: {
      results: displayed.map((item) => ({
        reference: item.reference,
        text: item.text,
        version: item.version,
      })),
      query,
      ...(atAiv ? {} : { requestedVersion: version }),
      ...(fallbacks.length > 0 ? { aivFallbackVerses: fallbacks } : {}),
      ...(mixed ? { mixedVersion: true } : {}),
      note: atAiv
        ? `Showing ${displayed.length} stored verses matching "${query}", in canonical order. Quote them as AIV.`
        : `Showing ${displayed.length} stored verses matching "${query}", in canonical order. Each result names the version that actually served it; quote each verse with that version. A verse in the AIV list is AIV, not ${version}.`,
    },
    evidence: displayed.map((item) => ({
      kind: 'verse-search' as const,
      reference: item.reference,
      source: item.version,
      text: item.text,
      verses: [item.reference],
    })),
  }
}

let bibleService: BibleDataService | null = null

function bible(): BibleDataService {
  if (!bibleService) bibleService = new BibleDataService()
  return bibleService
}

/**
 * Read one chapter or one verse/range in the edition the reader chose. The
 * public-domain chapter document answers first; every other edition (including
 * the licensed ones) keeps the verse path, which returns a whole chapter when
 * asked for one.
 */
export async function readPassage(
  rawReference: string,
  version: string,
): Promise<GeneralToolOutcome> {
  const reference = normaliseReference(rawReference)
  if (!reference) {
    return {
      payload: { error: `"${rawReference}" is not a book, chapter and verse in the Bible.` },
      evidence: [],
    }
  }

  if (reference.verse === null) {
    const chapter = await bible().getChapter(reference.reference, version)
    if (chapter && chapter.length > 0) {
      const text = clip(
        chapter.map((verse) => `[${verse.verse}] ${verse.text.replace(/\s+/g, ' ').trim()}`).join(' '),
        READ_CHAPTER_TEXT_CAP,
      )
      return {
        payload: { reference: reference.reference, version, text },
        evidence: [
          {
            kind: 'passage',
            reference: reference.reference,
            source: version,
            text,
            chapters: [reference.reference],
          },
        ],
      }
    }
  }

  const verse = await bible().getVerse(reference.reference, version)
  if (!verse || !verse.text.trim()) {
    return {
      payload: {
        error: `No text is available for ${reference.reference} in ${version}. Try another edition, or search for the passage by topic.`,
      },
      evidence: [],
    }
  }

  const served = verse.version || version
  const cap = reference.verse === null ? READ_CHAPTER_TEXT_CAP : READ_VERSE_TEXT_CAP
  const text = clip(verse.text, cap)
  const evidence: GeneralEvidence = {
    kind: 'passage',
    reference: reference.reference,
    source: served,
    text,
    ...(reference.verse === null
      ? { chapters: [reference.reference] }
      : { verses: verseKeys(reference) }),
  }
  return {
    payload: { reference: reference.reference, version: served, text },
    evidence: [evidence],
  }
}

/**
 * The related passages stored for a verse or a chapter, strongest first. The
 * rows are references, not text: the answer may name one as a lead, and must
 * read it before quoting it. OpenBible rows are unverified.
 */
export async function findCrossReferences(
  rawReference: string,
  limit = CROSS_REFERENCE_LIMIT,
): Promise<GeneralToolOutcome> {
  const reference = normaliseReference(rawReference)
  const client = corpusClient()
  if (!reference || !client) {
    return {
      payload: { error: `"${rawReference}" is not a book, chapter and verse in the Bible.` },
      evidence: [],
    }
  }

  const columns = 'source_reference, target_reference, target_text, connection_type, strength, source, verified'
  const base = client.from('cross_references').select(columns)
  const { data, error } =
    reference.verse === null
      ? await base.like('source_reference', `${reference.book} ${reference.chapter}:%`).limit(120)
      : await base.eq('source_reference', `${reference.book} ${reference.chapter}:${reference.verse}`).limit(60)

  if (error || !data) {
    return { payload: { error: 'The cross-references could not be read.' }, evidence: [] }
  }

  const seen = new Set<string>()
  const rows = orderCrossReferences(
    (data as Array<Record<string, unknown>>).map((row) => ({
      reference: String(row.target_reference || '').trim(),
      strength: typeof row.strength === 'string' ? row.strength : null,
      verified: row.verified === true,
      source: typeof row.source === 'string' ? row.source : null,
      connectionType: String(row.connection_type || 'thematic'),
    })),
  )
    .filter((row) => {
      if (!row.reference || seen.has(row.reference)) return false
      seen.add(row.reference)
      return Boolean(normaliseReference(row.reference))
    })
    .slice(0, Math.min(Math.max(limit, 1), CROSS_REFERENCE_LIMIT))

  if (rows.length === 0) {
    return {
      payload: {
        references: [],
        note: `No stored cross-references for ${reference.reference}.`,
      },
      evidence: [],
    }
  }

  return {
    payload: {
      reference: reference.reference,
      references: rows.map((row) => ({
        reference: row.reference,
        strength: row.strength,
        source: row.source,
        verified: row.verified,
      })),
      note: 'These are references only, not text. Read a passage before quoting it. They are unverified leads, mostly from the OpenBible dataset; do not call them verified.',
    },
    evidence: rows.map((row) => ({
      kind: 'cross-reference' as const,
      reference: row.reference,
      source: 'OpenBible cross-references',
      text: '',
      links: [row.reference],
    })),
  }
}

/** A lexicon lookup by Strong's number, transliteration, lemma or gloss. */
export async function lookupWord(term: string): Promise<GeneralToolOutcome> {
  const rows = await lookupLexiconEntries(term, true)
  if (rows.length === 0) {
    return {
      payload: {
        entries: [],
        note: `No lexicon entry matched "${term}".`,
      },
      evidence: [],
    }
  }

  const entries = rows.slice(0, LEXICON_RESULT_LIMIT)
  return {
    payload: {
      entries: entries.map((row) => ({
        language: row.language,
        strongs: row.strongsNumber || null,
        lemma: row.lemma,
        transliteration: row.transliteration || null,
        gloss: row.gloss,
        frequency: row.frequency ?? null,
      })),
    },
    evidence: entries.map((row) => ({
      kind: 'lexicon' as const,
      reference: [row.strongsNumber, row.lemma].filter(Boolean).join(' '),
      source: `${row.language} lexicon`,
      text: `${row.lemma}${row.transliteration ? ` (${row.transliteration})` : ''}: ${row.gloss}`,
      terms: [[row.strongsNumber, row.lemma].filter(Boolean).join(' ')],
    })),
  }
}

/** A bounded keyword read over the public-domain historical Christian corpus. */
export async function searchChurchWriters(
  rawQuery: string,
  limit = HISTORICAL_RESULT_LIMIT,
): Promise<GeneralToolOutcome> {
  const query = safeLikeTerm(rawQuery)
  const client = corpusClient()
  if (!query || !client) {
    return { payload: { error: 'A search needs a keyword or a short phrase.' }, evidence: [] }
  }

  const { data, error } = await client
    .from('historical_texts')
    .select('author, work_title, chapter_number, section_number, full_text')
    .ilike('full_text', `%${query}%`)
    .limit(12)

  if (error || !data) {
    return { payload: { error: 'The historical writings could not be searched.' }, evidence: [] }
  }

  const results = (data as Array<Record<string, unknown>>)
    .map((row) => {
      const body = String(row.full_text || '')
      const at = body.toLowerCase().indexOf(query.toLowerCase())
      const start = Math.max(0, at - 120)
      return {
        author: String(row.author || ''),
        work: String(row.work_title || ''),
        chapter: row.chapter_number === null || row.chapter_number === undefined ? null : Number(row.chapter_number),
        section: row.section_number === null || row.section_number === undefined ? null : Number(row.section_number),
        excerpt: clip(body.slice(start, start + HISTORICAL_EXCERPT_CAP), HISTORICAL_EXCERPT_CAP),
      }
    })
    .filter((row) => row.author && row.work && row.excerpt)
    .slice(0, Math.min(Math.max(limit, 1), HISTORICAL_RESULT_LIMIT))

  if (results.length === 0) {
    return {
      payload: { results: [], note: `Nothing in the historical writings matched "${query}".` },
      evidence: [],
    }
  }

  return {
    payload: {
      results,
      note: 'These are historical Christian writings, not Scripture. Name the writer and work, and say plainly that it is not the Bible.',
    },
    evidence: results.map((row) => ({
      kind: 'historical' as const,
      source: `${row.author}, ${row.work}`,
      reference: [row.author, row.work].filter(Boolean).join(', '),
      text: row.excerpt,
    })),
  }
}

/** Dispatch one model tool call. Unknown names and bad JSON are answered plainly. */
export async function executeGeneralTool(
  name: string,
  args: Record<string, unknown>,
  context: { version: string },
): Promise<GeneralToolOutcome> {
  switch (name) {
    case 'search_scripture':
      return searchScripture(
        String(args.query || ''),
        Number(args.limit) || SEARCH_RESULT_LIMIT,
        context.version,
      )
    case 'read_passage':
      return readPassage(String(args.reference || ''), context.version)
    case 'find_cross_references':
      return findCrossReferences(
        String(args.reference || ''),
        Number(args.limit) || CROSS_REFERENCE_LIMIT,
      )
    case 'lookup_word':
      return lookupWord(String(args.term || ''))
    case 'search_church_writers':
      return searchChurchWriters(
        String(args.query || ''),
        Number(args.limit) || HISTORICAL_RESULT_LIMIT,
      )
    default:
      return {
        payload: { error: `There is no tool named ${name}.` },
        evidence: [],
      }
  }
}
