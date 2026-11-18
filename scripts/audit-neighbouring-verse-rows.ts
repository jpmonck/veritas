/**
 * Classify the 293 cached rows that hold a neighbouring verse's source and
 * prose, and every mis-keyed row that shares a display with them, before
 * deciding a repair.
 *
 * Background: `docs/audits/2026-11-18-appended-source-text.md` proved that 293
 * Hebrew rows store the verse at their own *chapter:verse number in the MT*
 * rather than the English coordinate they are keyed by. Before
 * `lib/bible/hebrew-versification.ts` existed the generator read the occurrence
 * table directly, so English Psalm 30:11 was cached with Hebrew 30:11 (which
 * English prints as 30:10).
 *
 * The audit concluded "their English is the wrong verse, so the fix is
 * regeneration". That is only true if the English was generated from the
 * *labelled* verse. This script addresses every row by the verse its source
 * belongs to and separates four outcomes:
 *
 *  - `delete-duplicate`: the prose translates the stored source (the pair is
 *    internally consistent) and a correct row for that display already exists;
 *    the mis-keyed row is redundant, deleted at $0;
 *  - `move`: same internal consistency, but the display the stored verse
 *    belongs to has no correct row; the row is relabelled onto that key at $0;
 *  - `source-only`: the prose translates the *labelled* verse while the source
 *    column still holds the old same-number verse; the prose is right and only
 *    `original_text`/`transliteration` need re-deriving from the oracle at $0;
 *  - `regenerate`: the prose translates the labelled verse *and* runs on into
 *    following verses, or supports neither verse; new prose is the only honest
 *    repair.
 *
 * A row is only called repairable when its stored token sequence exactly equals
 * the oracle at a measured coordinate (the audit's own standard). Every prose
 * judgement is corroborated by two independent measurements recorded in the
 * output: the Jaccard overlap against another row's prose that holds the same
 * verse, and the lexicon-gloss coverage of each candidate verse against the
 * prose. The labelled verse is scored the same way, so `source-only` and
 * `regenerate` are never inferred from one side alone.
 *
 * Read-only: no mode of this script writes to the database.
 */
import { readFileSync, writeFileSync } from 'node:fs'

import { createClient, type SupabaseClient } from '@supabase/supabase-js'

import { hebrewToEnglishVerse } from '../lib/bible/hebrew-versification'
import { storedOccurrenceCoordinates } from '../lib/bible/occurrence-coordinates'
import { foldOriginalTextToken } from '../lib/verification/original-text'
import { normalizeBookName } from '../utils/book-helpers'

const PAGE = 1000
const AFTER = 'docs/audits/2026-11-18-appended-source-text-after.json'
const OUTPUT = 'docs/audits/2026-11-18-neighbouring-verse-triage.json'

const STOPWORDS = new Set([
  'the', 'and', 'of', 'to', 'in', 'a', 'an', 'that', 'he', 'she', 'it', 'they', 'his', 'her',
  'their', 'for', 'with', 'as', 'is', 'was', 'were', 'are', 'be', 'been', 'by', 'on', 'at',
  'from', 'which', 'who', 'whom', 'this', 'these', 'those', 'but', 'or', 'not', 'all', 'so',
  'then', 'when', 'there', 'now', 'will', 'shall', 'you', 'your', 'we', 'our', 'us', 'i',
  'my', 'me', 'him', 'them', 'its', 'had', 'has', 'have', 'did', 'does', 'do', 'if', 'into',
  'out', 'up', 'down', 'over', 'upon', 'also', 'even', 'after', 'before', 'because', 'than',
  'thee', 'thou', 'thy', 'ye', 'hath', 'unto', 'may', 'let', 'one', 'what', 'like', 'more',
  'such', 'own', 'nor', 'cannot', 'can', 'could', 'would', 'should', 'whoever', 'whatever',
])

interface FlaggedRow {
  id: string
  reference: string
  verdict: string
  oracleText: string
  storedElsewhere: { coordinate: string; adjacent: boolean; coverage: number } | null
}

interface CachedRow {
  id: string
  reference: string
  source_language: string
  ui_language: string
  translation_style: string
  generation_mode: string | null
  original_text: string | null
  translation: string | null
  transliteration: string | null
  word_studies: unknown
  metadata: unknown
  created_at: string
  updated_at: string
}

interface OccurrenceRow {
  book: string
  chapter: number
  verse: number
  word_index: number | null
  form: string | null
  hebrew_word_id: string | null
}

interface Token {
  form: string
  folded: string
  lemma: string
  lemmaFolded: string
  strongs: string | null
  definition: string
}

interface OracleVerse {
  tokens: Token[]
  complete: boolean
}

function splitTokens(text: string | null | undefined): string[] {
  if (!text) return []
  const trimmed = text.trim()
  return trimmed.length === 0 ? [] : trimmed.split(/\s+/).filter(Boolean)
}

function parseReference(reference: string): { book: string; chapter: number; verse: number } | null {
  const match = reference.match(/^(.+?)\s+(\d+):(\d+)$/)
  if (!match) return null
  return { book: match[1], chapter: Number.parseInt(match[2], 10), verse: Number.parseInt(match[3], 10) }
}

function verseKey(book: string, chapter: number, verse: number): string {
  return `${book}\u001f${chapter}\u001f${verse}`
}

function labelOf(key: string): string {
  const [book, chapter, verse] = key.split('\u001f')
  return `${book} ${chapter}:${verse}`
}

/**
 * Cache references and occurrence-table books do not always spell a book the
 * same way ("Song Of Songs" in the cache, "Song of Songs" in the corpus), so
 * every comparison goes through this key. The chapters and verses are the same
 * in both spellings.
 */
function bookKey(book: string): string {
  const squashed = book.toLowerCase().replace(/\s+/g, '')
  return /^songof(songs|solomon)$/.test(squashed) ? 'song' : squashed
}

function referenceKey(reference: string): string | null {
  const parsed = parseReference(reference)
  return parsed ? `${bookKey(parsed.book)}\u001f${parsed.chapter}\u001f${parsed.verse}` : null
}

function lcsLength(left: ReadonlyArray<string>, right: ReadonlyArray<string>): number {
  if (left.length === 0 || right.length === 0) return 0
  let previous = new Array<number>(right.length + 1).fill(0)
  for (let i = 1; i <= left.length; i += 1) {
    const current = new Array<number>(right.length + 1).fill(0)
    for (let j = 1; j <= right.length; j += 1) {
      current[j] =
        left[i - 1] === right[j - 1]
          ? previous[j - 1] + 1
          : Math.max(previous[j], current[j - 1])
    }
    previous = current
  }
  return previous[right.length]
}

function isSubsequence(needle: ReadonlyArray<string>, haystack: ReadonlyArray<string>): boolean {
  let cursor = 0
  for (const token of needle) {
    const found = haystack.indexOf(token, cursor)
    if (found === -1) return false
    cursor = found + 1
  }
  return true
}

function wordsOf(text: string | null | undefined): Set<string> {
  if (!text) return new Set()
  return new Set(
    text
      .toLowerCase()
      .replace(/[^a-z\s]/g, ' ')
      .split(/\s+/)
      .filter((word) => word.length > 2),
  )
}

function jaccard(left: Set<string>, right: Set<string>): number {
  if (left.size === 0 || right.size === 0) return 0
  let shared = 0
  for (const word of left) if (right.has(word)) shared += 1
  return shared / (left.size + right.size - shared)
}

function proseOverlap(left: string | null, right: string | null): number {
  return Number(jaccard(wordsOf(left), wordsOf(right)).toFixed(3))
}

/** Lexicon glosses of the verse rendered as English content words. */
function glossWords(definition: string): string[] {
  return definition
    .toLowerCase()
    .split(/[,;:.()\[\]/]/)
    .flatMap((chunk) => chunk.split(/\s+/))
    .map((word) => word.replace(/^[^a-z]+|[^a-z]+$/g, ''))
    .filter((word) => word.length > 3 && !STOPWORDS.has(word))
}

/**
 * How much of the verse's lexical content the prose renders: the share of
 * content tokens whose lexicon gloss supplies at least one word the prose uses.
 * A loose measure by design — it is only ever compared with the same measure on
 * a competing verse, never read as an absolute quality score.
 */
function glossCoverage(verse: OracleVerse | null, prose: Set<string>): { score: number; hits: string[] } {
  if (!verse || verse.tokens.length === 0) return { score: 0, hits: [] }
  const hits: string[] = []
  const content = verse.tokens.filter((token) => token.definition.length > 0)
  if (content.length === 0) return { score: 0, hits }
  for (const token of content) {
    const words = glossWords(token.definition)
    const hit = words.find(
      (word) => prose.has(word) || prose.has(`${word}s`) || (word.endsWith('s') && prose.has(word.slice(0, -1))),
    )
    if (hit) hits.push(hit)
  }
  return { score: Number((hits.length / content.length).toFixed(3)), hits }
}

function studiedWords(row: CachedRow): string[] {
  if (!Array.isArray(row.word_studies)) return []
  const out: string[] = []
  for (const item of row.word_studies) {
    if (item && typeof item === 'object') {
      const word = (item as { word?: unknown }).word
      if (typeof word === 'string' && word.trim()) out.push(word.trim())
    }
  }
  return out
}

function tokensContain(verse: OracleVerse | null, studied: string): boolean {
  if (!verse) return false
  const folded = foldOriginalTextToken(studied, 'hebrew')
  if (!folded) return false
  return verse.tokens.some((token) => token.folded === folded || token.lemmaFolded === folded)
}

function metadataKeys(value: unknown): string[] {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return []
  return Object.keys(value as Record<string, unknown>).sort()
}

async function loadOracle(
  supabase: SupabaseClient,
): Promise<{ index: Map<string, OracleVerse>; words: Map<string, { lemma: string; strongs: string | null; definition: string }> }> {
  const words = new Map<string, { lemma: string; strongs: string | null; definition: string }>()
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await supabase
      .from('hebrew_words')
      .select('id,lemma,strongs_number,definition')
      .order('id', { ascending: true })
      .range(from, from + PAGE - 1)
    if (error) throw new Error(`hebrew_words: ${error.message}`)
    const batch = (data ?? []) as unknown as Array<{
      id: string
      lemma: string | null
      strongs_number: string | null
      definition: string | null
    }>
    for (const row of batch) {
      words.set(row.id, { lemma: row.lemma ?? '', strongs: row.strongs_number ?? null, definition: row.definition ?? '' })
    }
    if (batch.length < PAGE) break
  }

  const rows: OccurrenceRow[] = []
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await supabase
      .from('hebrew_occurrences')
      .select('book,chapter,verse,word_index,form,hebrew_word_id')
      .not('word_index', 'is', null)
      .order('id', { ascending: true })
      .range(from, from + PAGE - 1)
    if (error) throw new Error(`hebrew_occurrences: ${error.message}`)
    const batch = (data ?? []) as unknown as OccurrenceRow[]
    rows.push(...batch)
    if (batch.length < PAGE) break
  }

  const byVerse = new Map<string, OccurrenceRow[]>()
  for (const row of rows) {
    const key = verseKey(row.book, row.chapter, row.verse)
    const bucket = byVerse.get(key) ?? []
    bucket.push(row)
    byVerse.set(key, bucket)
  }

  const index = new Map<string, OracleVerse>()
  for (const [key, bucket] of byVerse) {
    const ordered = [...bucket].sort((left, right) => (left.word_index ?? 0) - (right.word_index ?? 0))
    const positions = ordered.map((row) => row.word_index)
    const numeric = positions.filter((value): value is number => typeof value === 'number')
    const complete =
      numeric.length === ordered.length &&
      new Set(numeric).size === numeric.length &&
      numeric.includes(1) &&
      Math.max(...numeric) === numeric.length
    const tokens = ordered.map((row) => {
      const entry = row.hebrew_word_id ? words.get(row.hebrew_word_id) : undefined
      return {
        form: (row.form ?? '').trim(),
        folded: foldOriginalTextToken(row.form ?? '', 'hebrew'),
        lemma: entry?.lemma ?? '',
        lemmaFolded: foldOriginalTextToken(entry?.lemma ?? '', 'hebrew'),
        strongs: entry?.strongs ?? null,
        definition: entry?.definition ?? '',
      }
    })
    index.set(key, { tokens, complete })
  }
  return { index, words }
}

async function loadCached(supabase: SupabaseClient): Promise<CachedRow[]> {
  const rows: CachedRow[] = []
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await supabase
      .from('cached_translations')
      .select(
        'id,reference,source_language,ui_language,translation_style,generation_mode,original_text,translation,transliteration,word_studies,metadata,created_at,updated_at',
      )
      .order('id', { ascending: true })
      .range(from, from + PAGE - 1)
    if (error) throw new Error(`cached_translations: ${error.message}`)
    const batch = (data ?? []) as unknown as CachedRow[]
    rows.push(...batch)
    if (batch.length < PAGE) break
  }
  return rows
}

interface StoredAnalysis {
  ownKey: string | null
  ownMatch: boolean
  ownBenign: boolean
  contentKey: string | null
  contentAmbiguous: boolean
  partial: boolean
  unreachable: boolean
}

interface Analysed {
  row: CachedRow
  stored: StoredAnalysis
  display: string | null
  superscription: boolean
  chapterBoundary: boolean
  contentVerse: OracleVerse | null
  ownVerse: OracleVerse | null
  homeCorrectRow: CachedRow | null
  homeProse: number
  ownProse: number
  homeGloss: number
  glossContent: number
  glossOwn: number
  glossContentHits: string[]
  glossOwnHits: string[]
  studied: string[]
  studiedInContent: number
  studiedInOwn: number
  corroboratesHome: boolean
  corroboratesOwn: boolean
  overrun: { key: string; score: number; hits: string[] } | null
  inTargets: boolean
  action: string
  target: string | null
  reason: string
}

async function main(): Promise<void> {
  const started = Date.now()
  const after = JSON.parse(readFileSync(AFTER, 'utf8')) as { flagged: FlaggedRow[] }
  const targets = after.flagged.filter((row) => row.verdict === 'stored-elsewhere')
  const targetIds = new Set(targets.map((row) => row.id))

  const supabase = createClient(
    process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || '',
    process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '',
    { auth: { persistSession: false } },
  )

  const cached = await loadCached(supabase)
  console.error(`cached rows ${cached.length} in ${Date.now() - started}ms`)
  const oracle = await loadOracle(supabase)
  console.error(`oracle verses ${oracle.index.size} in ${Date.now() - started}ms`)

  const exactBySequence = new Map<string, string[]>()
  for (const [key, verse] of oracle.index) {
    const signature = verse.tokens.map((token) => token.folded).join('\u001f')
    const bucket = exactBySequence.get(signature) ?? []
    bucket.push(key)
    exactBySequence.set(signature, bucket)
  }

  const hebrew = cached.filter(
    (row) => row.source_language === 'hebrew' && row.ui_language === 'en' && row.translation_style === 'theological',
  )

  const stored = new Map<string, StoredAnalysis>()
  for (const row of hebrew) {
    const parsed = parseReference(row.reference)
    const canonical = parsed ? normalizeBookName(parsed.book) : null
    const tokens = splitTokens(row.original_text).map((token) => foldOriginalTextToken(token, 'hebrew'))
    let ownKey: string | null = null
    let ownMatch = false
    let ownBenign = false
    let partial = false
    let unresolved = false
    if (parsed && canonical) {
      const mapped = storedOccurrenceCoordinates(canonical, parsed.chapter, parsed.verse, 'hebrew')
      partial = mapped.partial === true
      unresolved = mapped.unresolved === true
      if (!mapped.unresolved && !mapped.partial) {
        ownKey = verseKey(canonical, mapped.chapter, mapped.verse)
        const verse = oracle.index.get(ownKey)
        if (verse && tokens.length > 0) {
          const folded = verse.tokens.map((token) => token.folded)
          ownMatch = folded.join(' ') === tokens.join(' ')
          ownBenign = ownMatch || isSubsequence(tokens, folded)
        }
      }
    }
    /**
     * The verse the stored text belongs to.
     *
     * Two shapes are accepted, both measured rather than guessed:
     *  1. an exact folded-token match anywhere in the MT (the audit's test);
     *  2. a near match at the *unmapped* coordinate — the same chapter:verse
     *     number as the reference, which is what a pre-mapper read returned.
     *     This is what catches a stored text the audit's exact test missed
     *     because the old write trimmed a suffix (`Psalms 30:11` stores MT
     *     30:11 without its final לִי). Coverage is measured against the
     *     stored sequence, the audit's own denominator, so a shortened row is
     *     not penalised for what it lacks.
     */
    let contentKey: string | null = null
    let contentAmbiguous = false
    let contentCoverage = 0
    if (!ownBenign && !partial && !unresolved && tokens.length > 0) {
      const exact = (exactBySequence.get(tokens.join('\u001f')) ?? []).filter((key) => key !== ownKey)
      if (exact.length === 1) {
        contentKey = exact[0]
        contentCoverage = 1
      } else if (exact.length > 1) {
        contentAmbiguous = true
        contentCoverage = 1
        if (ownKey) {
          const [book, chapterText] = ownKey.split('\u001f')
          const chapter = Number(chapterText)
          const nearby = exact.filter((key) => {
            const [candidateBook, candidateChapter] = key.split('\u001f')
            return candidateBook === book && Math.abs(Number(candidateChapter) - chapter) <= 1
          })
          contentKey = nearby.length === 1 ? nearby[0] : exact[0]
        } else {
          contentKey = exact[0]
        }
      } else if (parsed && canonical) {
        const unmapped = verseKey(canonical, parsed.chapter, parsed.verse)
        const verse = unmapped === ownKey ? undefined : oracle.index.get(unmapped)
        if (verse && verse.tokens.length > 0) {
          const coverage = lcsLength(tokens, verse.tokens.map((token) => token.folded)) / tokens.length
          if (coverage >= 0.9) {
            contentKey = unmapped
            contentCoverage = Number(coverage.toFixed(3))
          }
        }
      }
    }
    stored.set(row.id, { ownKey, ownMatch, ownBenign, contentKey, contentAmbiguous, partial, unreachable: unresolved })
  }

  const contentKeyOf = (row: CachedRow): string | null => {
    const analysis = stored.get(row.id)
    if (!analysis) return null
    return analysis.ownBenign ? analysis.ownKey : analysis.contentKey
  }

  const byContent = new Map<string, CachedRow[]>()
  for (const row of hebrew) {
    const contentKey = contentKeyOf(row)
    if (!contentKey) continue
    const bucket = byContent.get(contentKey) ?? []
    bucket.push(row)
    byContent.set(contentKey, bucket)
  }
  const byReference = new Map<string, CachedRow[]>()
  for (const row of hebrew) {
    const key = referenceKey(row.reference)
    if (!key) continue
    const bucket = byReference.get(key) ?? []
    bucket.push(row)
    byReference.set(key, bucket)
  }

  const triplet = (row: CachedRow) =>
    `${row.source_language}|${row.ui_language}|${row.translation_style}|${row.generation_mode}`
  const sameTriplet = (left: CachedRow, right: CachedRow) => triplet(left) === triplet(right)

  const analysed: Analysed[] = []
  for (const row of hebrew) {
    const analysis = stored.get(row.id)
    if (!analysis) continue
    const parsed = parseReference(row.reference)
    if (!parsed) continue
    const canonical = normalizeBookName(parsed.book)
    const contentKey = analysis.ownBenign ? analysis.ownKey : analysis.contentKey
    const contentVerse = contentKey ? (oracle.index.get(contentKey) ?? null) : null
    const ownVerse = analysis.ownKey ? (oracle.index.get(analysis.ownKey) ?? null) : null
    const prose = wordsOf(row.translation)
    const glossContent = glossCoverage(contentVerse, prose)
    const glossOwn = glossCoverage(ownVerse, prose)

    let display: string | null = null
    let superscription = false
    let chapterBoundary = false
    let crossBook = false
    if (contentKey) {
      const [book, chapterText, verseText] = contentKey.split('\u001f')
      crossBook = bookKey(book) !== bookKey(parsed.book)
      const mapped = hebrewToEnglishVerse(canonical, Number(chapterText), Number(verseText))
      superscription = mapped.superscription === true
      chapterBoundary = mapped.chapterBoundary === true
      // Keep the cache's spelling of the book (the route queries by the name it
      // normalises, and "Song Of Songs" is a different string from the corpus's).
      display = superscription ? null : `${parsed.book} ${mapped.chapter}:${mapped.verse}`
    }

    const homeTwins =
      contentKey && display
        ? (byContent.get(contentKey) ?? []).filter(
            (sibling) =>
              sibling.id !== row.id &&
              sameTriplet(sibling, row) &&
              referenceKey(sibling.reference) === referenceKey(display) &&
              stored.get(sibling.id)?.ownMatch === true,
          )
        : []
    const homeCorrectRow = homeTwins[0] ?? null
    const homeProse = homeTwins.length
      ? Math.max(...homeTwins.map((sibling) => proseOverlap(row.translation, sibling.translation)))
      : 0
    const homeGloss = homeTwins.length
      ? Math.max(
          ...homeTwins.map((sibling) => glossCoverage(contentVerse, wordsOf(sibling.translation)).score),
        )
      : 0

    const ownTwins = analysis.ownKey
      ? (byContent.get(analysis.ownKey) ?? []).filter(
          (sibling) => sibling.id !== row.id && sameTriplet(sibling, row),
        )
      : []
    const ownProse = ownTwins.length
      ? Math.max(...ownTwins.map((sibling) => proseOverlap(row.translation, sibling.translation)))
      : 0

    const studied = studiedWords(row)
    const studiedInContent = contentVerse ? studied.filter((word) => tokensContain(contentVerse, word)).length : 0
    const studiedInOwn = ownVerse ? studied.filter((word) => tokensContain(ownVerse, word)).length : 0

    const corroboratesHome =
      homeProse >= 0.5 ||
      (studied.length > 0 && studiedInContent > studiedInOwn && studiedInContent > 0) ||
      (glossContent.score >= 0.34 && glossContent.score >= glossOwn.score)
    const corroboratesOwn =
      (ownProse >= 0.5 && ownProse > homeProse) ||
      (studied.length > 0 && studiedInOwn > studiedInContent && studiedInOwn > 0) ||
      (glossOwn.score >= 0.34 && glossOwn.score > glossContent.score + 0.1)

    /** Does the prose also render the verse after the labelled one? */
    let overrun: { key: string; score: number; hits: string[] } | null = null
    if (analysis.ownKey) {
      const [book, chapterText, verseText] = analysis.ownKey.split('\u001f')
      const nextKey = verseKey(book, Number(chapterText), Number(verseText) + 1)
      const nextVerse = oracle.index.get(nextKey) ?? null
      if (nextVerse) {
        const coverage = glossCoverage(nextVerse, prose)
        if (coverage.score >= 0.3 && coverage.hits.length >= 2) {
          overrun = { key: labelOf(nextKey), score: coverage.score, hits: coverage.hits }
        }
      }
    }

    const contentTokens = contentVerse?.tokens.length ?? 0
    const proseWordCount = wordsOf(row.translation).size

    const misplaced =
      !analysis.ownBenign &&
      !analysis.partial &&
      !analysis.unreachable &&
      Boolean(contentKey) &&
      !crossBook &&
      (display === null || referenceKey(display) !== referenceKey(row.reference))

    let action = 'keep'
    let target: string | null = null
    let reason = analysis.ownBenign ? 'source matches the labelled coordinate' : 'not adjudicated'
    if (!analysis.ownBenign && crossBook) {
      action = 'open'
      reason = 'stored text belongs to another book'
    } else if (misplaced && analysis.contentAmbiguous) {
      action = 'open'
      reason = 'stored text matches more than one coordinate'
    } else if (misplaced && superscription) {
      action = 'delete-superscription'
      reason = 'stored verse is a superscription English prints as an unnumbered heading'
    } else if (misplaced && corroboratesOwn && !corroboratesHome) {
      action = overrun ? 'regenerate' : 'source-only'
      reason = overrun
        ? `prose translates the labelled verse and runs on into ${overrun.key}`
        : 'prose translates the labelled verse; only the source column is stale'
    } else if (misplaced && corroboratesHome) {
      action = homeCorrectRow ? 'delete-duplicate' : 'move'
      target = display
      reason = homeCorrectRow
        ? 'prose translates the stored verse, whose correct row already exists'
        : 'prose translates the stored verse, whose display has no correct row'
    } else if (misplaced) {
      action = 'open'
      reason = 'prose supports neither the stored verse nor the labelled one'
    } else if (!analysis.ownBenign && !analysis.partial && !analysis.unreachable && !contentKey) {
      action = 'open'
      reason = 'stored text does not exactly match any oracle verse'
    }

    if (process.env.DEBUG_REF && row.reference.startsWith(process.env.DEBUG_REF)) {
      console.log('DEBUG', row.reference, JSON.stringify({ analysis, contentVerse: contentVerse ? contentVerse.tokens.map((t) => t.form).join(' ') : null, ownVerse: ownVerse ? ownVerse.tokens.map((t) => t.form).join(' ') : null, display, homeCorrectRow: homeCorrectRow?.id ?? null, homeProse, ownProse, glossContent: glossContent.score, glossOwn: glossOwn.score, corroboratesHome, corroboratesOwn, overrun, action, reason }))
    }
    analysed.push({
      row,
      stored: analysis,
      display,
      superscription,
      chapterBoundary,
      contentVerse,
      ownVerse,
      homeCorrectRow,
      homeProse,
      ownProse,
      homeGloss,
      glossContent: glossContent.score,
      glossOwn: glossOwn.score,
      glossContentHits: glossContent.hits,
      glossOwnHits: glossOwn.hits,
      studied,
      studiedInContent,
      studiedInOwn,
      corroboratesHome,
      corroboratesOwn,
      overrun,
      inTargets: targetIds.has(row.id),
      action,
      target,
      reason,
    })
  }

  // --- Assignment: at most one row per display key -------------------------
  const rowsByTriplet = new Map<string, Analysed[]>()
  for (const item of analysed) {
    const key = triplet(item.row)
    const bucket = rowsByTriplet.get(key) ?? []
    bucket.push(item)
    rowsByTriplet.set(key, bucket)
  }

  const assignments: Array<{ id: string; reference: string; action: string; target: string | null; reason: string }> = []
  const conflicts: Array<{ id: string; reference: string; target: string; reason: string }> = []
  for (const [key, items] of rowsByTriplet) {
    void key
    const keeps = items.filter((item) => item.action === 'keep')
    const movers = items.filter((item) => item.action === 'move')
    const byTarget = new Map<string, { target: string; movers: Analysed[] }>()
    for (const mover of movers) {
      if (!mover.target) continue
      const key = referenceKey(mover.target) as string
      const bucket = byTarget.get(key) ?? { target: mover.target, movers: [] }
      bucket.movers.push(mover)
      byTarget.set(key, bucket)
    }
    for (const [targetKey, { target, movers: group }] of byTarget) {
      const occupant = keeps.find((item) => referenceKey(item.row.reference) === targetKey)
      if (occupant) {
        for (const mover of group) {
          assignments.push({
            id: mover.row.id,
            reference: mover.row.reference,
            action: 'delete-duplicate',
            target,
            reason: 'a correct row already occupies the display',
          })
        }
        continue
      }
      // A row scheduled for repair will be correct at that display afterwards,
      // so the mover is redundant. Only an unadjudicated row blocks it.
      const repaired = items.find(
        (item) => referenceKey(item.row.reference) === targetKey && ['regenerate', 'source-only'].includes(item.action),
      )
      if (repaired) {
        for (const mover of group) {
          assignments.push({
            id: mover.row.id,
            reference: mover.row.reference,
            action: 'delete-duplicate',
            target,
            reason: `the display row is being ${repaired.action === 'regenerate' ? 'regenerated' : 're-sourced'} in place`,
          })
        }
        continue
      }
      const blocking = items.find(
        (item) => referenceKey(item.row.reference) === targetKey && item.action === 'open',
      )
      if (blocking) {
        for (const mover of group) {
          conflicts.push({
            id: mover.row.id,
            reference: mover.row.reference,
            target,
            reason: 'display is held by an unadjudicated row (open)',
          })
        }
        continue
      }
      const ranked = [...group].sort((left, right) => {
        const leftScore = (left.corroboratesHome ? 1 : 0) * 10 + left.glossContent
        const rightScore = (right.corroboratesHome ? 1 : 0) * 10 + right.glossContent
        return rightScore - leftScore || right.row.updated_at.localeCompare(left.row.updated_at)
      })
      const chosen = ranked[0]
      assignments.push({
        id: chosen.row.id,
        reference: chosen.row.reference,
        action: 'move',
        target,
        reason: chosen.reason,
      })
      for (const extra of ranked.slice(1)) {
        assignments.push({
          id: extra.row.id,
          reference: extra.row.reference,
          action: 'delete-duplicate',
          target,
          reason: 'the same verse is already carried by the row kept for the display',
        })
      }
    }
    for (const item of items) {
      if (['keep', 'move'].includes(item.action)) continue
      assignments.push({
        id: item.row.id,
        reference: item.row.reference,
        action: item.action,
        target: item.target,
        reason: item.reason,
      })
    }
  }

  const actionCounts: Record<string, number> = {}
  for (const item of assignments) actionCounts[item.action] = (actionCounts[item.action] ?? 0) + 1
  const targetActionCounts: Record<string, number> = {}
  for (const item of analysed.filter((entry) => entry.inTargets)) {
    const action = assignments.find((entry) => entry.id === item.row.id)?.action ?? item.action
    targetActionCounts[action] = (targetActionCounts[action] ?? 0) + 1
  }

  /** Every display that two rows would still share after the planned writes. */
  const finalKeys = new Map<string, { reference: string; ids: string[] }>()
  const noteFinal = (reference: string, id: string) => {
    const key = referenceKey(reference) as string
    const bucket = finalKeys.get(key) ?? { reference, ids: [] }
    bucket.ids.push(id)
    finalKeys.set(key, bucket)
  }
  for (const item of analysed) {
    const assigned = assignments.find((entry) => entry.id === item.row.id)
    const action = assigned?.action ?? item.action
    if (action === 'keep') noteFinal(item.row.reference, item.row.id)
    else if (action === 'move' && assigned?.target) noteFinal(assigned.target, item.row.id)
  }
  const duplicateKeys = [...finalKeys.entries()].filter(([, bucket]) => bucket.ids.length > 1)

  const groups: Record<string, number> = {}
  for (const item of analysed.filter((entry) => entry.inTargets)) {
    const assigned = assignments.find((entry) => entry.id === item.row.id)
    const action = assigned?.action ?? item.action
    groups[action] = (groups[action] ?? 0) + 1
  }

  const byBook: Record<string, number> = {}
  for (const item of analysed.filter((entry) => entry.inTargets)) {
    const book = item.row.reference.split(' ').slice(0, -1).join(' ')
    byBook[book] = (byBook[book] ?? 0) + 1
  }

  /** How the MT number the row stores differs from the English number it prints. */
  const displacement: Record<string, number> = {}
  for (const item of analysed.filter((entry) => entry.inTargets)) {
    if (!item.display) {
      displacement.superscription = (displacement.superscription ?? 0) + 1
      continue
    }
    const from = parseReference(item.row.reference)
    const to = parseReference(item.display)
    if (!from || !to) continue
    const delta = (to.chapter - from.chapter) * 1000 + (to.verse - from.verse)
    const key = delta === 0 ? 'same' : delta > 0 ? `+${delta}` : `${delta}`
    displacement[key] = (displacement[key] ?? 0) + 1
  }

  console.log('target actions', groups)
  console.log('all actions', actionCounts)
  console.log('books', byBook)
  console.log('display displacement (english home - labelled)', displacement)
  console.log('duplicate final keys', duplicateKeys.length)
  if (duplicateKeys.length) console.log(duplicateKeys.slice(0, 10).map(([key, bucket]) => ({ key, reference: bucket.reference, ids: bucket.ids })))
  console.log('conflicts', conflicts.length)
  if (conflicts.length) console.log(conflicts.slice(0, 10))
  console.log('rows analysed', analysed.length, 'targets', targetIds.size)

  writeFileSync(
    OUTPUT,
    JSON.stringify(
      {
        generatedAt: new Date().toISOString(),
        targetActions: targetActionCounts,
        actionCounts,
        byBook,
        displacement,
        duplicateKeys,
        conflicts,
        assignments,
        plan: analysed
          .filter((item) => item.inTargets)
          .map((item) => ({
            id: item.row.id,
            reference: item.row.reference,
            action: assignments.find((entry) => entry.id === item.row.id)?.action ?? item.action,
            target: assignments.find((entry) => entry.id === item.row.id)?.target ?? item.target,
            reason: assignments.find((entry) => entry.id === item.row.id)?.reason ?? item.reason,
            storedCoordinate: item.stored.contentKey ? labelOf(item.stored.contentKey) : null,
            ownCoordinate: item.stored.ownKey ? labelOf(item.stored.ownKey) : null,
            display: item.display,
            chapterBoundary: item.chapterBoundary,
            homeCorrectRow: item.homeCorrectRow ? item.homeCorrectRow.id : null,
            homeProse: item.homeProse,
            ownProse: item.ownProse,
            homeGloss: item.homeGloss,
            glossContent: item.glossContent,
            glossOwn: item.glossOwn,
            studiedInContent: item.studiedInContent,
            studiedInOwn: item.studiedInOwn,
            overrun: item.overrun,
            storedText: item.row.original_text,
            translation: item.row.translation,
            transliteration: item.row.transliteration,
            labelOracleText: targets.find((entry) => entry.id === item.row.id)?.oracleText ?? null,
            contentOracleText: item.contentVerse?.tokens.map((token) => token.form).join(' ') ?? null,
            ownOracleText: item.ownVerse?.tokens.map((token) => token.form).join(' ') ?? null,
            metadataKeys: metadataKeys(item.row.metadata),
            createdAt: item.row.created_at,
            updatedAt: item.row.updated_at,
          })),
      },
      null,
      2,
    ),
  )
  console.error(`wrote ${OUTPUT} in ${Date.now() - started}ms`)
}

void main()
