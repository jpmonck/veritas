/**
 * Reference lexicon entries and computed corpus statistics for one Strong's
 * number.
 *
 * Two different kinds of claim live here and they must never be blended:
 *
 * - `references` are ATTESTED text imported from a published lexicon, one
 *   group per source, each carrying the source's own entry reference, its
 *   attribution and its licence. Nothing in this module rewrites them.
 * - `corpus` is ARITHMETIC over `lexicon_corpus_tokens`, our own stored tokens.
 *   Every number below is returned by `public.lexicon_corpus_summary`, which
 *   aggregates the view; the UI must label it as computed and must not present
 *   it as a lexicon's statement.
 *
 * Both loaders fail soft. A missing table or a failed count must not turn a
 * working lexicon page into an error: the page shows the honest empty state
 * instead.
 */
import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { BIBLE_BOOKS } from '@/lib/constants/books'
import { BIBLE_EDITIONS, type BibleEdition } from '@/lib/bible/versions'
import { editionUnavailabilityForEnv } from '@/lib/bible/edition-availability'
import { normalizeStrongsId } from './strongs'

export const LEXICON_CORPUS_VIEW = 'lexicon_corpus_tokens'

export interface LexiconReferenceSource {
  id: string
  title: string
  shortTitle: string
  author: string | null
  year: number | null
  licence: string
  licenceUrl: string
  attribution: string
  sourceUrl: string
  notes: string | null
  covers: string[]
  /** How the source's entries were attached to a Strong's number. */
  alignmentMethod: string | null
  /** That rule in words, printed with the work so the match can be judged. */
  alignmentNote: string | null
}

export interface LexiconReferenceEntry {
  entryRef: string | null
  headword: string | null
  transliteration: string | null
  morphology: string | null
  gloss: string | null
  /** Plain text in the source's own lines and numbering. Never generated. */
  bodyText: string
}

export interface LexiconReferenceGroup {
  source: LexiconReferenceSource
  entries: LexiconReferenceEntry[]
}

export interface LexiconPlace {
  book: string
  chapter: number
  verse: number
  passage: string
  /** Set when this place exists only in the Textus Receptus stream. */
  textBase: 'na' | 'tr' | null
}

export interface LexiconBookCount {
  book: string
  count: number
}

export interface LexiconFormCount {
  form: string
  count: number
}

export interface LexiconCorpusStats {
  totalTokens: number
  totalVerses: number
  languages: { hebrew: number; aramaic: number; greek: number }
  criticalTokens: number
  trOnlyTokens: number
  books: LexiconBookCount[]
  forms: LexiconFormCount[]
  first: LexiconPlace | null
  /** Canonical first books, for the compact "top books" bar. */
  topBooks: LexiconBookCount[]
  /** Editions Veritas actually serves, from BIBLE_EDITIONS. */
  editions: {
    code: string
    name: string
    served: boolean
    servedFrom?: string
    notice?: string
    /** Why this edition cannot load on this deployment, when it cannot. */
    unavailableReason?: string
  }[]
  /** The query behind every number above, for the audit disclosure. */
  audit: string
}

function client(): SupabaseClient | null {
  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  if (!url || !key) return null
  return createClient(url, key, { auth: { persistSession: false } })
}

function asText(value: unknown): string {
  return typeof value === 'string' ? value : ''
}

function asNumber(value: unknown): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : 0
}

/** Reference entries are keyed in the Hebrew numbering space for Aramaic too. */
export function referenceKey(strongs: string): string {
  const normalized = normalizeStrongsId(strongs)
  return normalized.replace(/^A(?=\d)/, 'H')
}

function bookOrder(book: string): number {
  const index = BIBLE_BOOKS.findIndex((candidate) => candidate.name === book)
  return index === -1 ? BIBLE_BOOKS.length : index
}

function placeOf(row: Record<string, unknown>): LexiconPlace | null {
  const book = asText(row.book)
  const chapter = asNumber(row.chapter)
  const verse = asNumber(row.verse)
  if (!book || !chapter || !verse) return null
  const textBase = row.textBase === 'tr' ? 'tr' : row.textBase === 'na' ? 'na' : null
  return { book, chapter, verse, passage: `${book} ${chapter}:${verse}`, textBase }
}

/**
 * Every imported work, with the number of entries currently stored for it. Used
 * by `/credits`, so the attribution shown there is the same row the lexicon page
 * reads rather than a second hand-maintained copy.
 */
export async function getLexiconSources(): Promise<
  (LexiconReferenceSource & { entryCount: number })[]
> {
  const supabase = client()
  if (!supabase) return []
  try {
    const { data, error } = await supabase
      .from('lexicon_sources')
      .select('id, title, short_title, author, year, licence, licence_url, attribution, source_url, notes, covers, alignment_method, alignment_note')
      .order('id', { ascending: true })
      .limit(20)
    if (error || !data) return []

    const sources = (data as Record<string, unknown>[]).map((row) => ({
      id: asText(row.id),
      title: asText(row.title),
      shortTitle: asText(row.short_title),
      author: asText(row.author) || null,
      year: asNumber(row.year) || null,
      licence: asText(row.licence),
      licenceUrl: asText(row.licence_url),
      attribution: asText(row.attribution),
      sourceUrl: asText(row.source_url),
      notes: asText(row.notes) || null,
      covers: Array.isArray(row.covers) ? (row.covers as string[]) : [],
      alignmentMethod: asText(row.alignment_method) || null,
      alignmentNote: asText(row.alignment_note) || null,
    }))

    return await Promise.all(
      sources.map(async (source) => {
        const { count } = await supabase
          .from('lexicon_reference_entries')
          .select('id', { count: 'exact', head: true })
          .eq('source_id', source.id)
        return { ...source, entryCount: count ?? 0 }
      }),
    )
  } catch {
    return []
  }
}

/**
 * Presentation order only, and stable by construction.
 *
 * Full works come before the abridgements and compendia that derive from them,
 * so a reader meets BDB before TBESH's abridgement of it and meets Strong's
 * 1890 compendium last. A source this list does not name still renders — it is
 * placed after the known ones and ordered by id — so a new import cannot be
 * silently hidden from the page.
 */
const REFERENCE_SOURCE_ORDER = ['bdb', 'tbesh', 'gesenius', 'tbesg', 'strongs-h']

export function referenceSourceOrder(id: string): number {
  const index = REFERENCE_SOURCE_ORDER.indexOf(id)
  return index === -1 ? REFERENCE_SOURCE_ORDER.length : index
}

/**
 * Load every imported reference entry for a Strong's number, grouped by source
 * in `REFERENCE_SOURCE_ORDER`. Returns `[]` when nothing has been imported for
 * the number — which is a normal state, not an error.
 */
export async function getLexiconReferenceGroups(strongs: string): Promise<LexiconReferenceGroup[]> {
  const supabase = client()
  if (!supabase) return []
  const key = referenceKey(strongs)

  try {
    const [{ data: rows, error: entryError }, { data: sources, error: sourceError }] =
      await Promise.all([
        supabase
          .from('lexicon_reference_entries')
          .select('source_id, entry_ref, headword, transliteration, morphology, gloss, body_text, source_order')
          .eq('strongs_number', key)
          .order('source_order', { ascending: true })
          .limit(100),
        supabase
          .from('lexicon_sources')
          .select('id, title, short_title, author, year, licence, licence_url, attribution, source_url, notes, covers, alignment_method, alignment_note')
          .order('id', { ascending: true })
          .limit(20),
      ])
    if (entryError || sourceError || !rows || !sources) return []

    const sourceById = new Map<string, LexiconReferenceSource>()
    for (const row of sources as Record<string, unknown>[]) {
      sourceById.set(asText(row.id), {
        id: asText(row.id),
        title: asText(row.title),
        shortTitle: asText(row.short_title),
        author: asText(row.author) || null,
        year: asNumber(row.year) || null,
        licence: asText(row.licence),
        licenceUrl: asText(row.licence_url),
        attribution: asText(row.attribution),
        sourceUrl: asText(row.source_url),
        notes: asText(row.notes) || null,
        covers: Array.isArray(row.covers) ? (row.covers as string[]) : [],
        alignmentMethod: asText(row.alignment_method) || null,
        alignmentNote: asText(row.alignment_note) || null,
      })
    }

    const groups = new Map<string, LexiconReferenceGroup>()
    for (const row of rows as unknown as Record<string, unknown>[]) {
      const sourceId = asText(row.source_id)
      const source = sourceById.get(sourceId)
      if (!source) continue
      const group = groups.get(sourceId) ?? { source, entries: [] }
      group.entries.push({
        entryRef: asText(row.entry_ref) || null,
        headword: asText(row.headword) || null,
        transliteration: asText(row.transliteration) || null,
        morphology: asText(row.morphology) || null,
        gloss: asText(row.gloss) || null,
        bodyText: asText(row.body_text),
      })
      groups.set(sourceId, group)
    }
    return [...groups.values()]
      .filter((group) => group.entries.length > 0)
      .sort(
        (left, right) =>
          referenceSourceOrder(left.source.id) - referenceSourceOrder(right.source.id) ||
          left.source.id.localeCompare(right.source.id),
      )
  } catch {
    return []
  }
}

/**
 * Map the RPC answer to the page shape. Pure, so the ordering and empty-state
 * rules are testable without a database.
 *
 * `summary` is the jsonb returned by `lexicon_corpus_summary`. A missing or
 * malformed answer yields `null` (could not compute); a well-formed answer with
 * `totalTokens: 0` yields zeros (computed, and the answer is zero).
 */
export function corpusStatsFromSummary(
  strongs: string,
  summary: unknown,
  /** Editions that cannot serve in this deployment, keyed by code, with a reason. */
  unserved: Record<string, string> = {},
): LexiconCorpusStats | null {
  if (!summary || typeof summary !== 'object') return null
  const data = summary as Record<string, unknown>
  const languages = (data.languages ?? {}) as Record<string, unknown>
  const rawBooks = Array.isArray(data.books) ? (data.books as Record<string, unknown>[]) : []
  const books = rawBooks
    .map((row) => ({ book: asText(row.book), count: asNumber(row.count) }))
    .filter((row) => row.book && row.count > 0)
  const earliest = Array.isArray(data.earliest)
    ? (data.earliest as Record<string, unknown>[])
    : []
  const first = earliest
    .map(placeOf)
    .filter((place): place is LexiconPlace => place !== null)
    .sort(
      (left, right) =>
        bookOrder(left.book) - bookOrder(right.book) ||
        left.chapter - right.chapter ||
        left.verse - right.verse,
    )[0] ?? null

  const editionList: readonly BibleEdition[] = BIBLE_EDITIONS
  const editions = editionList
    // The model-generated edition is not a published edition and has no place
    // in a section about the translations a reader can consult.
    .filter((edition) => !edition.unavailable && !edition.aiGenerated && edition.language === 'en').map((edition) => {
      const reason = unserved[edition.code]
      return {
        code: edition.code,
        name: edition.name,
        // A key-gated edition that has no key in this deployment cannot serve,
        // whatever the static catalogue says. Never advertise it as available.
        served: edition.served && !reason,
        ...(edition.servedFrom ? { servedFrom: edition.servedFrom } : {}),
        ...(edition.disclosure ? { notice: edition.disclosure } : {}),
        ...(reason ? { unavailableReason: reason } : {}),
      }
    })

  return {
    totalTokens: asNumber(data.totalTokens),
    totalVerses: asNumber(data.totalVerses),
    languages: {
      hebrew: asNumber(languages.hebrew),
      aramaic: asNumber(languages.aramaic),
      greek: asNumber(languages.greek),
    },
    criticalTokens: asNumber(data.criticalTokens),
    trOnlyTokens: asNumber(data.trOnlyTokens),
    books,
    forms: Array.isArray(data.forms)
      ? (data.forms as Record<string, unknown>[])
          .map((row) => ({ form: asText(row.form), count: asNumber(row.count) }))
          .filter((row) => row.form && row.count > 0)
      : [],
    first,
    topBooks: books.slice(0, 6),
    editions,
    audit: auditSql(referenceKey(strongs)),
  }
}

/**
 * Read the computed corpus summary. `null` means "the count could not be
 * computed"; an object with `totalTokens: 0` means "computed, and the answer is
 * zero". The two states are different and the page says so.
 */
export async function getLexiconCorpusStats(strongs: string): Promise<LexiconCorpusStats | null> {
  const supabase = client()
  if (!supabase) return null
  const key = referenceKey(strongs)

  try {
    const { data, error } = await supabase.rpc('lexicon_corpus_summary', { p_strongs: key })
    if (error) return null
    return corpusStatsFromSummary(strongs, data, editionUnavailabilityForEnv(process.env))
  } catch {
    return null
  }
}

/**
 * The exact statement behind the numbers, shown in the page's audit disclosure.
 * It is a copy of the view definition's source tables, not a re-statement of
 * the result, so a reader can run it and compare.
 */
export function auditSql(strongs: string): string {
  return `-- token census (the view behind every number)
select language, book, chapter, verse, form
from public.lexicon_corpus_tokens
where strongs_number = '${strongs}';

-- totals, language split, books, forms, first place
select public.lexicon_corpus_summary('${strongs}');`
}

/* ---------------------------------------------------------------------------
 * Computed corpus synthesis
 *
 * Everything below is arithmetic over `public.lexicon_corpus_tokens`. None of
 * it asserts meaning, and none of it is allowed to reach the page without its
 * parameters and its minimum support. The positioning sentence is exported so
 * the UI and the tests use the same fixed wording.
 * ------------------------------------------------------------------------- */

export const DISTRIBUTIONAL_POSITIONING =
  'A distributional observation in this corpus, not a statement of meaning.'

export type CorpusLanguage = 'hebrew' | 'aramaic' | 'greek'

export const CORPUS_LANGUAGES: readonly CorpusLanguage[] = ['hebrew', 'aramaic', 'greek']

export function isCorpusLanguage(value: string | null | undefined): value is CorpusLanguage {
  return value === 'hebrew' || value === 'aramaic' || value === 'greek'
}

/** Minimum verse-level support for a pair to be reported at all. */
export const DEFAULT_COLLOCATION_MIN_JOINT = 5
export const DEFAULT_COLLOCATION_LIMIT = 12

export interface LexiconCollocation {
  collocate: string
  /** Verses containing both numbers. Always >= the stated minimum support. */
  joint: number
  targetVerses: number
  collocateVerses: number
  corpusVerses: number
  /** log2(observed / expected) verse co-occurrence. */
  pmi: number
  /** joint / sqrt(targetVerses * collocateVerses). */
  cosine: number
}

export interface LexiconCollocationSet {
  language: CorpusLanguage
  minJoint: number
  limit: number
  targetVerses: number
  corpusVerses: number
  rows: LexiconCollocation[]
  /** The statement behind the rows, printed beside them. */
  audit: string
}

/**
 * Map `lexicon_collocations` rows to the page shape. The minimum support is
 * re-applied here as well as in SQL: a row below `minJoint` is dropped rather
 * than shown as a weak signal, whatever the RPC returned (`p_limit` misuse, a
 * future signature change, a hand-written query).
 */
export function collocationSetFromRows(
  params: { language: CorpusLanguage; strongs: string; minJoint?: number; limit?: number },
  rows: unknown,
  corpusVerses: number,
): LexiconCollocationSet | null {
  if (!Array.isArray(rows)) return null
  const minJoint = Math.max(1, Math.trunc(params.minJoint ?? DEFAULT_COLLOCATION_MIN_JOINT))
  const limit = Math.max(1, Math.min(Math.trunc(params.limit ?? DEFAULT_COLLOCATION_LIMIT), 100))
  const target = referenceKey(params.strongs)

  const mapped = (rows as Record<string, unknown>[])
    .map((row) => ({
      collocate: asText(row.collocate),
      joint: asNumber(row.joint),
      targetVerses: asNumber(row.target_verses),
      collocateVerses: asNumber(row.collocate_verses),
      corpusVerses: asNumber(row.corpus_verses) || corpusVerses,
      pmi: typeof row.pmi === 'number' && Number.isFinite(row.pmi) ? row.pmi : Number.NaN,
      cosine:
        typeof row.cosine === 'number' && Number.isFinite(row.cosine) ? row.cosine : Number.NaN,
    }))
    .filter(
      (row) =>
        row.collocate &&
        row.collocate !== target &&
        row.joint >= minJoint &&
        row.collocateVerses >= minJoint &&
        Number.isFinite(row.pmi) &&
        Number.isFinite(row.cosine),
    )
    .slice(0, limit)

  return {
    language: params.language,
    minJoint,
    limit,
    targetVerses: mapped[0]?.targetVerses ?? 0,
    corpusVerses,
    rows: mapped,
    audit: collocationAuditSql(params.strongs, params.language, minJoint, limit),
  }
}

export function collocationAuditSql(
  strongs: string,
  language: CorpusLanguage,
  minJoint: number,
  limit: number,
): string {
  return `-- Verse-level collocates, minimum support n = ${minJoint} verses.
-- pmi = log2( (joint * corpusVerses) / (targetVerses * collocateVerses) )
-- cosine = joint / sqrt(targetVerses * collocateVerses)
select *
from public.lexicon_collocations(
  '${referenceKey(strongs)}', '${language}', ${minJoint}, ${limit}
);
-- corpusVerses = select public.lexicon_corpus_verses('${language}');`
}

export interface LexiconConcentration {
  totalTokens: number
  totalVerses: number
  books: number
  topBook: string | null
  topBookTokens: number
  topBookShare: number
  /** Shannon entropy of the book distribution, in bits. */
  entropyBits: number
  /** log2(books), for comparison without the UI doing arithmetic. */
  maxEntropyBits: number
  audit: string
}

export function concentrationFromJson(strongs: string, value: unknown): LexiconConcentration | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null
  const data = value as Record<string, unknown>
  if (asNumber(data.totalTokens) <= 0) return null
  return {
    totalTokens: asNumber(data.totalTokens),
    totalVerses: asNumber(data.totalVerses),
    books: asNumber(data.books),
    topBook: asText(data.topBook) || null,
    topBookTokens: asNumber(data.topBookTokens),
    topBookShare: asNumber(data.topBookShare),
    entropyBits: asNumber(data.entropyBits),
    maxEntropyBits: asNumber(data.maxEntropyBits),
    audit: concentrationAuditSql(strongs),
  }
}

export function concentrationAuditSql(strongs: string): string {
  return `-- Book distribution, Shannon entropy over books (bits)
select public.lexicon_concentration('${referenceKey(strongs)}');`
}

export async function getLexiconCollocations(
  strongs: string,
  language: CorpusLanguage,
  minJoint: number = DEFAULT_COLLOCATION_MIN_JOINT,
  limit: number = DEFAULT_COLLOCATION_LIMIT,
): Promise<LexiconCollocationSet | null> {
  const supabase = client()
  if (!supabase) return null
  const key = referenceKey(strongs)
  try {
    const [rows, corpus] = await Promise.all([
      supabase.rpc('lexicon_collocations', {
        p_strongs: key,
        p_language: language,
        p_min_joint: minJoint,
        p_limit: limit,
      }),
      supabase.rpc('lexicon_corpus_verses', { p_language: language }),
    ])
    if (rows.error) return null
    return collocationSetFromRows(
      { language, strongs: key, minJoint, limit },
      rows.data,
      asNumber(corpus.data),
    )
  } catch {
    return null
  }
}

export async function getLexiconConcentration(strongs: string): Promise<LexiconConcentration | null> {
  const supabase = client()
  if (!supabase) return null
  try {
    const { data, error } = await supabase.rpc('lexicon_concentration', {
      p_strongs: referenceKey(strongs),
    })
    if (error) return null
    return concentrationFromJson(strongs, data)
  } catch {
    return null
  }
}

/** One language's computed analysis, as the entry page needs it. */
export interface LexiconWordAnalysis {
  language: CorpusLanguage
  collocations: LexiconCollocationSet | null
  concentration: LexiconConcentration | null
}

/**
 * Per-language analysis for one number. The languages come from the census, not
 * from the entry's display language, so a number stored in both Hebrew and
 * Aramaic gets each computed against its own corpus rather than blended.
 */
export async function getLexiconWordAnalyses(
  strongs: string,
  stats: LexiconCorpusStats | null,
  options: { minJoint?: number; limit?: number } = {},
): Promise<LexiconWordAnalysis[]> {
  if (!stats) return []
  const languages = CORPUS_LANGUAGES.filter((language) => stats.languages[language] > 0)
  return Promise.all(
    languages.map(async (language) => {
      const [collocations, concentration] = await Promise.all([
        getLexiconCollocations(strongs, language, options.minJoint, options.limit),
        getLexiconConcentration(strongs),
      ])
      return { language, collocations, concentration }
    }),
  )
}

/* ---------------------------------------------------------------------------
 * Distributional clustering
 *
 * Deterministic k-medoids over cosine similarity of verse-presence vectors.
 * There is no random seed: the initialisation is farthest-first from the
 * highest-degree number, and every tie is broken by (degree, vocabulary index),
 * so the same matrix and the same parameters always produce the same clusters.
 *
 * A cluster is never named. Its label is the top three members by internal
 * co-occurrence weight, joined mechanically.
 * ------------------------------------------------------------------------- */

export interface ClusterParameters {
  language: CorpusLanguage
  minTokens: number
  top: number
  minJoint: number
  k: number
  maxIterations: number
}

export const DEFAULT_CLUSTER_PARAMETERS: ClusterParameters = {
  language: 'hebrew',
  minTokens: 30,
  top: 120,
  minJoint: 2,
  k: 6,
  maxIterations: 50,
}

export interface ClusterMember {
  strongs: string
  tokens: number
  verses: number
  /** Sum of cosine similarity to the cluster's other members. */
  weight: number
}

export interface LexiconCluster {
  /** Position after sorting by size, then by initial vocabulary order. */
  id: number
  /** Mechanical: the top three members by weight. Never an interpretive name. */
  label: string
  size: number
  members: ClusterMember[]
}

export interface ClusterResult {
  clusters: LexiconCluster[]
  iterations: number
  /** Vocabulary members left out because no medoid shared a verse with them. */
  unassigned: number
  vocabularySize: number
}

function mechanicalLabel(members: ClusterMember[]): string {
  return members
    .slice(0, 3)
    .map((member) => member.strongs)
    .join(' · ')
}

/**
 * Pure, deterministic. The input is exactly what the published queries return:
 * the vocabulary (with verse counts) and the sparse co-occurrence pairs.
 */
export function clusterCooccurrence(input: {
  vocabulary: { strongs: string; tokens: number; verses: number }[]
  pairs: { a: string; b: string; joint: number }[]
  /** Verses in the language: the denominator of the NPMI normalisation. */
  corpusVerses: number
  k: number
  maxIterations: number
}): ClusterResult | null {
  const vocabulary = input.vocabulary.filter((entry) => entry.strongs && entry.verses > 0)
  const n = vocabulary.length
  if (n < 2 || !(input.corpusVerses > 0)) return null

  const indexOf = new Map<string, number>()
  vocabulary.forEach((entry, index) => indexOf.set(entry.strongs, index))

  const similarity: Map<number, number>[] = Array.from({ length: n }, () => new Map<number, number>())
  const link = (i: number, j: number, weight: number) => {
    if (!(weight > 0)) return
    similarity[i].set(j, weight)
    similarity[j].set(i, weight)
  }
  for (const pair of input.pairs) {
    const i = indexOf.get(pair.a)
    const j = indexOf.get(pair.b)
    if (i === undefined || j === undefined || i === j) continue
    if (!(pair.joint > 0)) continue
    const expected = (vocabulary[i].verses * vocabulary[j].verses) / input.corpusVerses
    if (!(expected > 0)) continue
    const pmi = Math.log2(pair.joint / expected)
    const pJoint = pair.joint / input.corpusVerses
    // NPMI: PMI normalised by the information content of the joint event, so a
    // ubiquitous pair cannot reach 1 merely by being frequent. A pair that fills
    // the corpus is maximal by definition.
    const normaliser = pJoint >= 0.999_999 ? 0 : -Math.log2(pJoint)
    const npmi = normaliser > 0 ? pmi / normaliser : 1
    link(i, j, Math.min(1, Math.max(-1, npmi)))
  }

  const degree = vocabulary.map((_, i) => {
    let total = 0
    for (const weight of similarity[i].values()) total += weight
    return total
  })
  const sim = (i: number, j: number): number => (i === j ? 1 : (similarity[i].get(j) ?? 0))
  /** Higher degree first, then earlier vocabulary position. */
  const better = (a: number, b: number): boolean =>
    degree[a] > degree[b] + 1e-12 || (Math.abs(degree[a] - degree[b]) <= 1e-12 && a < b)

  const k = Math.max(2, Math.min(Math.trunc(input.k) || 2, n))
  const maxIterations = Math.max(1, Math.min(Math.trunc(input.maxIterations) || 1, 200))

  // Farthest-first initialisation: each new medoid is the node least similar to
  // every medoid already chosen (equivalently, the one whose closest medoid is
  // furthest away). The first medoid is the highest-degree node.
  let medoids: number[] = [degree.reduce((best, value, i) => (better(i, best) ? i : best), 0)]
  while (medoids.length < k) {
    const chosen = new Set(medoids)
    let candidate = -1
    let candidateScore = Number.POSITIVE_INFINITY
    for (let i = 0; i < n; i += 1) {
      if (chosen.has(i)) continue
      let closest = 0
      for (const medoid of medoids) closest = Math.max(closest, sim(i, medoid))
      if (
        closest < candidateScore - 1e-12 ||
        (Math.abs(closest - candidateScore) <= 1e-12 && (candidate === -1 || better(i, candidate)))
      ) {
        candidate = i
        candidateScore = closest
      }
    }
    if (candidate === -1) break
    medoids.push(candidate)
  }

  let assignments = new Array<number>(n).fill(-1)
  let iterations = 0
  for (let round = 0; round < maxIterations; round += 1) {
    iterations = round + 1
    const nextAssignments = new Array<number>(n).fill(-1)
    for (let i = 0; i < n; i += 1) {
      let best = -1
      let bestScore = 0
      for (let m = 0; m < medoids.length; m += 1) {
        const score = sim(i, medoids[m])
        if (score > bestScore + 1e-12) {
          bestScore = score
          best = m
        }
      }
      // No shared verse with any medoid: left unassigned rather than forced in.
      nextAssignments[i] = bestScore > 0 ? best : -1
    }

    const updated: number[] = []
    for (let m = 0; m < medoids.length; m += 1) {
      const members = nextAssignments
        .map((assignment, i) => (assignment === m ? i : -1))
        .filter((i) => i >= 0)
      if (members.length === 0) {
        updated.push(medoids[m])
        continue
      }
      let chosen = members[0]
      let chosenInfluence = -1
      for (const candidate of members) {
        let influence = 0
        for (const other of members) if (other !== candidate) influence += sim(candidate, other)
        if (
          influence > chosenInfluence + 1e-12 ||
          (Math.abs(influence - chosenInfluence) <= 1e-12 && better(candidate, chosen))
        ) {
          chosen = candidate
          chosenInfluence = influence
        }
      }
      updated.push(chosen)
    }

    const stable =
      updated.length === medoids.length &&
      updated.every((medoid, position) => medoid === medoids[position]) &&
      nextAssignments.every((assignment, i) => assignment === assignments[i])
    medoids = updated
    assignments = nextAssignments
    if (stable) break
  }

  // Final assignment against the converged medoids.
  const finalAssignments = new Array<number>(n).fill(-1)
  for (let i = 0; i < n; i += 1) {
    let best = -1
    let bestScore = 0
    for (let m = 0; m < medoids.length; m += 1) {
      const score = sim(i, medoids[m])
      if (score > bestScore + 1e-12) {
        bestScore = score
        best = m
      }
    }
    finalAssignments[i] = bestScore > 0 ? best : -1
  }

  const groups: number[][] = medoids.map(() => [])
  let unassigned = 0
  finalAssignments.forEach((assignment, i) => {
    if (assignment >= 0) groups[assignment].push(i)
    else unassigned += 1
  })

  const clusters: { medoid: number; members: ClusterMember[] }[] = []
  groups.forEach((members, m) => {
    if (members.length < 2) {
      unassigned += members.length
      return
    }
    const built = members.map((i) => {
      let weight = 0
      for (const other of members) if (other !== i) weight += sim(i, other)
      return {
        strongs: vocabulary[i].strongs,
        tokens: vocabulary[i].tokens,
        verses: vocabulary[i].verses,
        weight,
      }
    })
    built.sort(
      (left, right) =>
        right.weight - left.weight ||
        right.verses - left.verses ||
        left.strongs.localeCompare(right.strongs, 'en', { numeric: true }),
    )
    clusters.push({ medoid: medoids[m], members: built })
  })

  clusters.sort(
    (left, right) =>
      right.members.length - left.members.length ||
      left.medoid - right.medoid,
  )

  return {
    clusters: clusters.map((cluster, position) => ({
      id: position + 1,
      label: mechanicalLabel(cluster.members),
      size: cluster.members.length,
      members: cluster.members,
    })),
    iterations,
    unassigned,
    vocabularySize: n,
  }
}

export interface LexiconClusterAnalysis extends ClusterResult {
  parameters: ClusterParameters
  vocabulary: { strongs: string; tokens: number; verses: number }[]
  pairCount: number
  corpusVerses: number
  audit: string
  algorithm: string
}

/** The deterministic algorithm, stated in words beside its parameters. */
export function clusterAlgorithmNote(parameters: ClusterParameters): string {
  return [
    `k-medoids, k=${parameters.k}, max ${parameters.maxIterations} iterations.`,
    'Input vectors: verse presence (a number counts once per verse).',
    'Similarity: normalised pointwise mutual information, NPMI = PMI / -log2(jointVerses / corpusVerses), where PMI = log2(jointVerses × corpusVerses / (aVerses × bVerses)); a pair absent from the matrix has similarity 0.',
    'Initialisation: farthest-first from the highest-degree number; no random seed.',
    'Assignment: nearest medoid by NPMI; a number sharing no verse, or only a below-expectation pair, with every medoid is left unassigned.',
    'Update: the member with the highest total NPMI to its cluster-mates becomes the medoid.',
    'Every tie is broken by (degree, vocabulary position), so the result is reproducible.',
    'Labels are the three highest-weight members. They are not names.',
  ].join(' ')
}

export async function getLexiconClusterAnalysis(
  overrides: Partial<ClusterParameters> = {},
): Promise<LexiconClusterAnalysis | null> {
  const parameters: ClusterParameters = {
    ...DEFAULT_CLUSTER_PARAMETERS,
    ...overrides,
  }
  const supabase = client()
  if (!supabase) return null
  try {
    const [seeds, matrix, corpusVerses] = await Promise.all([
      supabase.rpc('lexicon_cluster_seeds', {
        p_language: parameters.language,
        p_min_tokens: parameters.minTokens,
        p_limit: parameters.top,
      }),
      supabase.rpc('lexicon_cooccurrence_matrix', {
        p_language: parameters.language,
        p_min_tokens: parameters.minTokens,
        p_top: parameters.top,
        p_min_joint: parameters.minJoint,
      }),
      supabase.rpc('lexicon_corpus_verses', { p_language: parameters.language }),
    ])
    if (seeds.error || matrix.error || !Array.isArray(seeds.data)) return null
    const corpusVerseCount = asNumber(corpusVerses.data)

    const vocabulary = (seeds.data as Record<string, unknown>[])
      .map((row) => ({
        strongs: asText(row.strongs_number),
        tokens: asNumber(row.tokens),
        verses: asNumber(row.verses),
      }))
      .filter((row) => row.strongs && row.tokens >= parameters.minTokens)

    const rawPairs = Array.isArray(matrix.data) ? (matrix.data as unknown[]) : []
    const pairs: { a: string; b: string; joint: number }[] = []
    for (const raw of rawPairs) {
      if (!Array.isArray(raw) || raw.length < 3) continue
      const a = asText(raw[0])
      const b = asText(raw[1])
      const joint = asNumber(raw[2])
      if (!a || !b || joint <= 0) continue
      pairs.push({ a, b, joint })
    }

    const result = clusterCooccurrence({
      vocabulary,
      pairs,
      corpusVerses: corpusVerseCount,
      k: parameters.k,
      maxIterations: parameters.maxIterations,
    })
    if (!result) return null

    return {
      ...result,
      parameters,
      vocabulary,
      pairCount: pairs.length,
      corpusVerses: corpusVerseCount,
      audit: clusterAuditSql(parameters),
      algorithm: clusterAlgorithmNote(parameters),
    }
  } catch {
    return null
  }
}

export function clusterAuditSql(parameters: ClusterParameters): string {
  return `-- 0. The verse denominator used by the NPMI normalisation.
select public.lexicon_corpus_verses('${parameters.language}');

-- 1. The vocabulary, in a fixed order (tokens desc, then number).
select * from public.lexicon_cluster_seeds(
  '${parameters.language}', ${parameters.minTokens}, ${parameters.top}
);

-- 2. The sparse verse co-occurrence matrix: the only input to the clustering.
--    joint = verses containing both numbers; na/nb = verses containing each.
select * from public.lexicon_cooccurrence_matrix(
  '${parameters.language}', ${parameters.minTokens}, ${parameters.top}, ${parameters.minJoint}
);`
}

/* ---------------------------------------------------------------------------
 * Corpus-wide concentration outliers
 * ------------------------------------------------------------------------- */

export interface LexiconConcentrationOutlier {
  strongs: string
  tokens: number
  verses: number
  books: number
  topBook: string | null
  topBookTokens: number
  topBookShare: number
  entropyBits: number
}

export const DEFAULT_OUTLIER_MIN_TOKENS = 30
export const DEFAULT_OUTLIER_MAX_BOOKS = 3
export const DEFAULT_OUTLIER_LIMIT = 15

export function outlierAuditSql(
  language: CorpusLanguage,
  minTokens: number,
  maxBooks: number,
  limit: number,
): string {
  return `-- Numbers with at least ${minTokens} tokens whose tokens sit in at most ${maxBooks} books.
select * from public.lexicon_concentration_outliers(
  '${language}', ${minTokens}, ${maxBooks}, ${limit}
);`
}

export async function getLexiconConcentrationOutliers(
  language: CorpusLanguage,
  minTokens: number = DEFAULT_OUTLIER_MIN_TOKENS,
  maxBooks: number = DEFAULT_OUTLIER_MAX_BOOKS,
  limit: number = DEFAULT_OUTLIER_LIMIT,
): Promise<{ rows: LexiconConcentrationOutlier[]; audit: string } | null> {
  const supabase = client()
  if (!supabase) return null
  try {
    const { data, error } = await supabase.rpc('lexicon_concentration_outliers', {
      p_language: language,
      p_min_tokens: minTokens,
      p_max_books: maxBooks,
      p_limit: limit,
    })
    if (error || !Array.isArray(data)) return null
    return {
      rows: (data as Record<string, unknown>[])
        .map((row) => ({
          strongs: asText(row.strongs_number),
          tokens: asNumber(row.tokens),
          verses: asNumber(row.verses),
          books: asNumber(row.books),
          topBook: asText(row.top_book) || null,
          topBookTokens: asNumber(row.top_book_tokens),
          topBookShare: asNumber(row.top_book_share),
          entropyBits: asNumber(row.entropy_bits),
        }))
        .filter((row) => row.strongs && row.tokens >= minTokens),
      audit: outlierAuditSql(language, minTokens, maxBooks, limit),
    }
  } catch {
    return null
  }
}

/* ---------------------------------------------------------------------------
 * Hebrew / Aramaic boundary
 * ------------------------------------------------------------------------- */

export interface LexiconAramaicSummary {
  hebrewTokens: number
  aramaicTokens: number
  aramaicVerses: number
  mixedVerses: number
  corpusVerses: number
  /**
   * A-coded tokens with no lexicon link. They are excluded from the census
   * above and from every analysis panel, so the page states them separately
   * instead of folding them into a denominator the figures do not use.
   */
  unlinkedAramaicTokens: number
}

export async function getLexiconAramaicSummary(): Promise<LexiconAramaicSummary | null> {
  const supabase = client()
  if (!supabase) return null
  try {
    const { data, error } = await supabase.rpc('lexicon_aramaic_summary')
    if (error || !data || typeof data !== 'object') return null
    const row = data as Record<string, unknown>
    const aramaicVerses = asNumber(row.aramaicVerses)
    if (aramaicVerses <= 0) return null
    return {
      hebrewTokens: asNumber(row.hebrewTokens),
      aramaicTokens: asNumber(row.aramaicTokens),
      aramaicVerses,
      mixedVerses: asNumber(row.mixedVerses),
      corpusVerses: asNumber(row.corpusVerses),
      unlinkedAramaicTokens: asNumber(row.unlinkedAramaicTokens),
    }
  } catch {
    return null
  }
}

export interface LexiconVerseToken {
  wordIndex: number
  form: string
  language: 'hebrew' | 'aramaic'
  morphologicalCode: string | null
  strongsNumber: string | null
}

export interface LexiconMixedVerse {
  book: string
  chapter: number
  verse: number
  passage: string
  tokens: LexiconVerseToken[]
}

export function boundaryAuditSql(): string {
  return `-- Verses with both H-coded and A-coded tokens, in canonical order.
select * from public.lexicon_mixed_language_verses();

-- Ordered tokens of one verse (unlinked tokens included).
select * from public.lexicon_verse_tokens('Daniel', 2, 4);`
}

export async function getLexiconBoundary(
  limit = 8,
): Promise<{ verses: LexiconMixedVerse[]; audit: string } | null> {
  const supabase = client()
  if (!supabase) return null
  try {
    const { data, error } = await supabase.rpc('lexicon_mixed_language_verses')
    if (error || !Array.isArray(data)) return null
    const places = (data as Record<string, unknown>[])
      .map((row) => ({
        book: asText(row.book),
        chapter: asNumber(row.chapter),
        verse: asNumber(row.verse),
      }))
      .filter((row) => row.book && row.chapter && row.verse)
      .slice(0, Math.max(1, Math.min(limit, 20)))

    const verses = await Promise.all(
      places.map(async (place) => {
        const tokens = await supabase.rpc('lexicon_verse_tokens', {
          p_book: place.book,
          p_chapter: place.chapter,
          p_verse: place.verse,
        })
        return {
          ...place,
          passage: `${place.book} ${place.chapter}:${place.verse}`,
          tokens: Array.isArray(tokens.data)
            ? (tokens.data as Record<string, unknown>[]).map((row) => ({
                wordIndex: asNumber(row.word_index),
                form: asText(row.form),
                language: row.language === 'aramaic' ? 'aramaic' : 'hebrew',
                morphologicalCode: asText(row.morphological_code) || null,
                strongsNumber: asText(row.strongs_number) || null,
              }))
            : [],
        } satisfies LexiconMixedVerse
      }),
    )
    return { verses, audit: boundaryAuditSql() }
  } catch {
    return null
  }
}
