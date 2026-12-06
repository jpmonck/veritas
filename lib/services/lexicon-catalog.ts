import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { BIBLE_BOOKS } from '@/lib/constants/books'
import { englishToHebrewVerse, hebrewToEnglishVerse } from '@/lib/bible/hebrew-versification'
import { englishToGreekVerse, greekToEnglishVerse } from '@/lib/bible/greek-versification'
import { BibleDataService } from '@/lib/services/bible-data-service'
import { hebrewStoredVerseCitation } from '@/lib/services/hebrew-citation'
import { isUsableVerse } from '@/lib/bible/verse-text'
import {
  LEXICON_RANK,
  compareRanked,
  rankLexiconEntry,
  strongsNumberQuery,
} from '@/lib/services/lexicon-ranking'
import { getLatinLexiconEntry, searchLatinLexicon } from '@/lib/services/latin-lexicon'
import type { LatinFormAnalysis } from '@/lib/latin/lemmas'
import { greekInflectedSpellings } from '@/lib/services/greek-inflection'
import { spokenReading } from '@/lib/services/spoken-reading'
import { mergeAramaicVerseRows } from '@/lib/services/occurrence-merge'
import { normalizeStrongsId, strongsLookupKey } from '@/lib/services/strongs'
import { bareStrongsNumber, cleanLexiconQuery } from '@/lib/lexicon/query'
import {
  attestedComposition,
  decomposeFusedForm,
  foldTransliteration,
  hebrewCoreAliasKeys,
  hebrewSpellingAliasKey,
  matchPrefixedKey,
  matchPrefixChains,
  type CompositionChain,
  type FusedDecomposition,
  type PrefixMatch,
} from '@/lib/services/transliteration-match'
import {
  loadPersonalLexiconEntries,
  resolvePersonalLexicon,
  splitCoreGlosses,
  type CoreLexiconCandidate,
  type PersonalLexiconLayer,
  type PersonalLexiconViewer,
} from '@/lib/services/personal-lexicon'

export const LEXICON_LANGUAGES = ['greek', 'hebrew', 'aramaic', 'latin'] as const
export type LexiconLanguage = (typeof LEXICON_LANGUAGES)[number]

/**
 * The letter each numbering writes before the digits.
 *
 * Aramaic rows are filed under the Hebrew numbers (`H4430`), so its lookup is
 * `A4430` and `strongsLookupKey` folds that to `H4430`. Latin has no Strong's
 * numbering at all; its catalogue is local and returns before this table is
 * consulted, so the empty letter is unreachable rather than a silent default.
 */
const NUMBERING_LETTER: Record<LexiconLanguage, string> = {
  hebrew: 'H',
  greek: 'G',
  aramaic: 'A',
  latin: '',
}

export interface LexiconEntry {
  language: LexiconLanguage
  strongsNumber: string
  lemma: string
  transliteration: string
  phonetic: string
  definition: string
  partOfSpeech: string
  frequency: number
  semanticDomain: string[]
  /**
   * Present only when the query reached this entry through a fused written
   * form (a bound prefix plus this entry's core). Absent on a plain entry
   * read, so nothing downstream has to guess whether a decomposition exists.
   */
  match?: LexiconSearchMatch
  /**
   * Latin only: true for the 40 hand-written records, false for an uncurated
   * Clementine form. Absent on Greek, Hebrew and Aramaic entries, which have no
   * such split, so the entry page keys `noindex` off `false` and never off an
   * absent value.
   */
  curated?: boolean
  /**
   * Latin only: Whitaker's Words readings for an uncurated form. Present with
   * an empty `readings` array when the analyser could not read the spelling.
   */
  latin?: LatinFormAnalysis
}

/**
 * How a transliteration query reached a lexicon entry.
 *
 * The entry is still the lexical core (H7225). `prefix` names the extra bound
 * morpheme the reader's spelling included, with its own number, so the result
 * can say "you matched H7225; this occurrence also carries the preposition
 * בְּ" instead of implying that the fused form is the headword.
 */
export interface LexiconSearchMatch {
  /** The folded key the typed query produced, e.g. `bereshit`. */
  queryKey: string
  kind: 'prefix'
  prefix: {
    strongsNumber: string
    role: string
    label: string
    gloss: string
    /** True when the key cannot tell two bound prefixes apart (article vs particle). */
    ambiguous: boolean
    candidates: string[]
  }
  /**
   * The attested occurrence that shows the stored segmentation. Absent when
   * no occurrence was read, in which case the result must not present a part
   * number it could not distinguish.
   */
  decomposition?: FusedDecomposition & { passage: string }
}

export interface LexiconOccurrenceWord {
  form: string
  phonetic: string
  /**
   * `backfill` marks a word restored from `hebrew_occurrences` for an Aramaic
   * verse; its pronunciation comes from `hebrew_words`. Absent means the
   * word came from the entry's own table.
   */
  origin?: 'primary' | 'backfill'
}

export interface LexiconOccurrence {
  passage: string
  book: string
  chapter: number | null
  verse: number | null
  form: string
  forms: string[]
  contextWindow: string
  words: LexiconOccurrenceWord[]
  english: string
  englishVersion: string
}

export interface LexiconOccurrenceRef {
  chapter: number
  verse: number
  passage: string
  forms: string[]
  count: number
}

export interface LexiconOccurrenceBook {
  book: string
  count: number
  verses: LexiconOccurrenceRef[]
}

/**
 * Which layer answered this entry's displayed definition. Present only when a
 * viewer was supplied, the personal table exists, and this user actually has a
 * row that affects this entry — so an anonymous or unaffected read is byte-for
 * -byte the payload it was before the personal layer existed.
 */
export interface LexiconGlossLayer {
  layer: PersonalLexiconLayer
  /** The authoritative definition, unmodified; never merged into `definition`. */
  coreDefinition: string
  /** Core senses this user hid. The UI must say so rather than silently swap. */
  suppressedSenses: string[]
  personalEntryIds: string[]
  suppressionEntryIds: string[]
}

export interface LexiconEntryDetail extends LexiconEntry {
  grammar: { label: string; value: string }[]
  cognates: string[]
  occurrences: LexiconOccurrence[]
  occurrenceBooks: LexiconOccurrenceBook[]
  personal?: LexiconGlossLayer
}

/**
 * Apply the viewer's personal layer to one finished entry.
 *
 * `definition` becomes the answering layer's text: the user's gloss when the
 * personal layer answered, the surviving core senses when a suppression hid
 * some, and otherwise untouched. The core text is preserved in
 * `personal.coreDefinition`, and hidden senses are listed, so nothing is
 * silently overwritten.
 */
async function withPersonalGlossLayer(
  detail: LexiconEntryDetail,
  viewer: PersonalLexiconViewer | null | undefined,
): Promise<LexiconEntryDetail> {
  if (!viewer) return detail
  const entries = await loadPersonalLexiconEntries(viewer)
  if (!entries || entries.length === 0) return detail

  const candidate: CoreLexiconCandidate = {
    strongsNumber: detail.strongsNumber,
    lemma: detail.lemma,
    language: detail.language,
    senses: splitCoreGlosses(detail.definition),
  }
  const resolution = resolvePersonalLexicon({
    core: [candidate],
    personal: entries,
    lookup: {
      form: detail.lemma,
      strongsNumber: detail.strongsNumber,
      lemma: detail.lemma,
      language: detail.language,
    },
  })

  if (
    resolution.personalEntryIds.length === 0 &&
    resolution.suppressionEntryIds.length === 0
  ) {
    return detail
  }

  const definition =
    resolution.layer === 'personal'
      ? resolution.gloss
      : resolution.suppressionEntryIds.length > 0
        ? resolution.coreFallback.map((sense) => sense.text).join(' | ')
        : detail.definition

  return {
    ...detail,
    definition,
    personal: {
      layer: resolution.layer,
      coreDefinition: detail.definition,
      suppressedSenses: resolution.suppressedCoreSenses.map((sense) => sense.text),
      personalEntryIds: resolution.personalEntryIds,
      suppressionEntryIds: resolution.suppressionEntryIds,
    },
  }
}

// A full reading line for every hit is readable up to a square of seven.
// Past that, the entry is a book index and one verse opens at a time.
export const OCCURRENCE_CARD_LIMIT = 49

const TABLES: Partial<
  Record<
    LexiconLanguage,
    {
      words: string
      occurrences: string
      wordId: string
      /** The full row, including the grammar fields the entry page renders. */
      select: string
      /** Only the columns `mapEntry` reads, for the cached catalogue. */
      catalogSelect: string
      positionedBy?: string
    }
  >
> = {
  greek: {
    words: 'greek_words',
    occurrences: 'greek_occurrences',
    wordId: 'greek_word_id',
    select:
      'id, strongs_number, lemma, transliteration, phonetic, definition, part_of_speech, frequency, semantic_domain, gender, grammatical_case, grammatical_number, tense, voice, mood, person, cognates',
    // The catalogue is mapped into `LexiconEntry` and the raw row is
    // discarded, so the grammar columns and `cognates` were transferred and
    // thrown away on every page (measured: 41% of the Greek payload, 19% of
    // the Hebrew). The entry page still reads them through `select`.
    catalogSelect:
      'strongs_number, lemma, transliteration, phonetic, definition, part_of_speech, frequency, semantic_domain',
  },
  hebrew: {
    words: 'hebrew_words',
    occurrences: 'hebrew_occurrences',
    wordId: 'hebrew_word_id',
    // Legacy phase-1 rows have word_index IS NULL and duplicate a word that
    // already has a positioned row. Counting them or listing them adds the
    // same occurrence twice, and a verse reading can show the word twice.
    positionedBy: 'word_index',
    select:
      'id, strongs_number, lemma, transliteration, phonetic, definition, part_of_speech, frequency, semantic_domain, gender, grammatical_number, state, stem, conjugation, cognates',
    catalogSelect:
      'strongs_number, lemma, transliteration, phonetic, definition, part_of_speech, frequency, semantic_domain',
  },
  aramaic: {
    words: 'aramaic_words',
    occurrences: 'aramaic_occurrences',
    wordId: 'aramaic_word_id',
    // The same legacy unpositioned duplicates exist in the Aramaic table
    // (Daniel 2:4, 2:37, 3:25, 7:13; Ezra 4:8). Without this filter they are
    // counted and listed twice, and verse readings repeat the word.
    positionedBy: 'word_index',
    select: 'id, strongs_number, lemma, transliteration, phonetic, definition, part_of_speech, frequency, usage_context',
    catalogSelect:
      'strongs_number, lemma, transliteration, phonetic, definition, part_of_speech, frequency',
  },
}

// Legacy phase-1 rows (word_index IS NULL) are unpositioned duplicates of a
// word that already has a positioned row. Every occurrence query drops them so
// counts, lists and verse readings never contain the same token twice.
function positioned(query: any, table: { positionedBy?: string }): any {
  return table.positionedBy ? query.not(table.positionedBy, 'is', null) : query
}

const CATALOG_TTL_MS = 10 * 60 * 1000
/**
 * PostgREST's `db-max-rows` cap. A `Range` wider than this still answers with
 * one page of this size (measured: `Range: 0-19999` → 1,000 rows), so this is
 * the page size a catalogue read must use.
 */
const CATALOG_PAGE_SIZE = 1000

/** Folded core transliteration → the catalogue entries that read that way. */
type CoreKeyIndex = Map<string, LexiconEntry[]>

/**
 * Folded inflected spelling → the Greek entries whose lemma writes it
 * (`theou` → G2316). Greek only; Hebrew and Aramaic have no case endings.
 */
type InflectionIndex = Map<string, LexiconEntry[]>

interface CatalogCacheEntry {
  at: number
  words: LexiconEntry[]
  coreIndex: CoreKeyIndex
  inflectionIndex: InflectionIndex
}

const catalogCache = new Map<LexiconLanguage, CatalogCacheEntry>()

const GRAMMAR_LABELS: Record<string, string> = {
  part_of_speech: 'Part of speech',
  gender: 'Gender',
  grammatical_case: 'Case',
  grammatical_number: 'Number',
  tense: 'Tense',
  voice: 'Voice',
  mood: 'Mood',
  person: 'Person',
  state: 'State',
  stem: 'Stem',
  conjugation: 'Conjugation',
  usage_context: 'Where it appears',
}

function corpus(): SupabaseClient | null {
  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  if (!url || !key) return null
  return createClient(url, key)
}

/**
 * The corpus client, for callers that need the occurrence tables rather than
 * the catalogue (multi-word phrase search, see `lib/services/phrase-search.ts`).
 * Same credentials and same RLS as every catalogue read; nothing here widens
 * access.
 */
export function getLexiconCorpusClient(): SupabaseClient | null {
  return corpus()
}

/**
 * The cached catalogue rows for phrase search.
 *
 * Phrase search needs the same ~8,700 Hebrew / ~5,800 Greek rows single-word
 * search ranks, and it needs them with the same ten-minute lifetime. Returning
 * the cached array (rather than a copy) is deliberate: the phrase index is
 * keyed on the array's identity, so a new catalogue automatically gets a new
 * index and a dead one is collected.
 */
export async function loadCatalogForPhrase(
  language: 'hebrew' | 'greek',
): Promise<LexiconEntry[]> {
  const client = corpus()
  if (!client) return []
  const catalog = await loadCatalog(client, language)
  if (!catalog) {
    // Phrase search must not read an unreadable catalogue as "the phrase
    // occurs nowhere": its route catches a throw and answers 500 with a retry,
    // which is the honest answer when the candidates could not be read.
    throw new Error(`The ${language} lexicon catalogue could not be read.`)
  }
  return catalog.words
}

/**
 * The cached catalogue rows for the heard-word surface.
 *
 * It needs the same rows, the same ten-minute lifetime and the same identity
 * trick as phrase search: the heard-word index is keyed on the array's
 * identity, so a refreshed catalogue gets a fresh index and the old one is
 * collected. Aramaic is served from its own 674-row table, but every one of
 * those numbers also exists in `hebrew_words`; the heard-word surface therefore
 * scans Hebrew once and uses the Aramaic table only to label which entries are
 * Aramaic (see `heard-word-search.ts`).
 */
export async function loadCatalogForHeardWord(
  language: LexiconLanguage,
): Promise<LexiconEntry[]> {
  if (language === 'latin') return []
  const client = corpus()
  if (!client) return []
  const catalog = await loadCatalog(client, language)
  // The heard-word callers already distinguish an empty catalogue from a miss
  // (`corpus-unavailable` / `unavailable`), and `loadCatalog` has logged why
  // the read failed, so a failed read is reported rather than guessed at.
  return catalog?.words ?? []
}

// Re-exported for the server callers that have always imported it here; the
// implementation is pure and lives in `lib/lexicon/query.ts` so a client
// component can use the same normalisation without pulling the catalogue in.
export { cleanLexiconQuery }

export function languageForStrongs(strongs: string): LexiconLanguage {
  const prefix = strongs.trim().toUpperCase().charAt(0)
  if (prefix === 'G') return 'greek'
  if (prefix === 'A') return 'aramaic'
  if (prefix === 'L') return 'latin'
  return 'hebrew'
}

function asText(value: unknown): string {
  if (typeof value === 'string') return value.trim()
  if (Array.isArray(value)) return value.filter((item) => typeof item === 'string').join(', ')
  return ''
}

function asList(value: unknown): string[] {
  if (Array.isArray(value)) return value.filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
  return []
}

function asNumber(value: unknown): number {
  const parsed = typeof value === 'number' ? value : Number(value)
  return Number.isFinite(parsed) ? parsed : 0
}

function mapEntry(language: LexiconLanguage, row: Record<string, unknown>): LexiconEntry {
  return {
    language,
    strongsNumber: asText(row.strongs_number),
    lemma: asText(row.lemma),
    transliteration: asText(row.transliteration),
    phonetic: asText(row.phonetic),
    definition: asText(row.definition),
    partOfSpeech: asText(row.part_of_speech),
    frequency: typeof row.frequency === 'number' ? row.frequency : 0,
    semanticDomain: asList(row.semantic_domain),
  }
}

async function selectWords(
  client: SupabaseClient,
  language: LexiconLanguage,
  apply: (query: any) => any,
  options?: { count?: 'exact'; catalog?: boolean },
) {
  const table = TABLES[language]
  if (!table) return { data: null, error: { message: 'That language has no corpus table.' }, count: null }
  // `catalogSelect` is the per-language row `mapEntry` reads; `select` is the
  // full row the entry page renders from. Neither is narrowed on a retry: a
  // fallback that drops `phonetic` or `semantic_domain` makes a failed read
  // look like an entry that is simply missing those fields, and one that drops
  // the grammar columns empties an entry page's grammar block. The per-language
  // lists already omit only columns that language's projection does not use, so
  // retrying the same complete list is the one fallback that cannot lose data.
  const columns = options?.catalog ? table.catalogSelect : table.select
  const selectOptions = options?.count ? { count: options.count } : undefined
  const full = await apply(client.from(table.words).select(columns, selectOptions))
  if (!full.error) return full
  console.warn(
    `Lexicon ${table.words} read failed (${full.error.message}); retrying once with the same complete select.`,
  )
  return apply(client.from(table.words).select(columns, selectOptions))
}

/**
 * A query is treated as a transliteration when it has no digits (a Strong's
 * number) and enough letters to be a word. The folded key is what the prefix
 * composition is compared against; the existing lemma/gloss/phonetic ranks
 * still run first, so this only ever adds a tier below them.
 */
function transliterationNeedle(q: string): string {
  if (!q || /\d/.test(q)) return ''
  const key = foldTransliteration(q)
  return key.length >= 3 ? key : ''
}

/**
 * The bound-prefix reading of this entry, or `null` when the core alone is the
 * match (or when no prefix composition produces the typed key). The core's own
 * transliteration must not equal the needle, otherwise the entry already
 * matched directly and no decomposition claim is needed.
 */
function prefixedMatchFor(
  word: LexiconEntry,
  language: LexiconLanguage,
  needleKey: string,
): PrefixMatch | null {
  if (!needleKey) return null
  // Hebrew only: the H9000 prefix inventory and the BHSA segmentation this
  // path reads are Hebrew. Aramaic writes its article as a suffix (H9010),
  // so composing the same prefixes onto an Aramaic core would mislabel it.
  if (language !== 'hebrew') return null
  if (!word.transliteration) return null
  if (foldTransliteration(word.transliteration) === needleKey) return null
  // The documented spelling conventions already make this the entry's own
  // spelling (`aretz`/`erets`), so there is no composition to report.
  if (hebrewSpellingAliasKey(word.transliteration) === hebrewSpellingAliasKey(needleKey)) return null
  return matchPrefixedKey(word.transliteration, needleKey)
}

function buildCoreKeyIndex(words: readonly LexiconEntry[]): CoreKeyIndex {
  const index: CoreKeyIndex = new Map()
  for (const word of words) {
    if (!word.transliteration) continue
    // Every spelling the documented conventions allow, so the *typed* core can
    // be looked up by its alias key alone (`aretz` -> `arets`, the pausal key of
    // the stored `erets`). The index only proposes candidates; the occurrence
    // still has to attest the segmentation.
    for (const key of hebrewCoreAliasKeys(word.transliteration)) {
      if (!key) continue
      const list = index.get(key)
      if (list) {
        if (!list.includes(word)) list.push(word)
      } else {
        index.set(key, [word])
      }
    }
  }
  return index
}

/**
 * Every documented inflected spelling of every Greek lemma, folded, built once
 * per cached catalogue. Generation (not query stemming) is what keeps a hit an
 * exact claim about the entry; see `lib/services/greek-inflection.ts`.
 */
function buildGreekInflectionIndex(words: readonly LexiconEntry[]): InflectionIndex {
  const index: InflectionIndex = new Map()
  for (const word of words) {
    const source = word.transliteration || word.lemma
    if (!source) continue
    for (const key of greekInflectedSpellings(source)) {
      if (key.length < 3) continue
      const list = index.get(key)
      if (list) {
        if (!list.includes(word)) list.push(word)
      } else {
        index.set(key, [word])
      }
    }
  }
  return index
}

interface PrefixedSighting {
  word: LexiconEntry
  prefix: PrefixMatch
  /**
   * Every prefix chain that reaches this entry, one candidate list per written
   * segment. The occurrence only has to attest one of them.
   */
  chains: CompositionChain[]
}

/**
 * The folded spellings a core may be stored under, given the conventions the
 * reader may have used: the literal key plus the alias key (`aretz` → `erets`).
 * The alias only widens the *lookup*; the occurrence still has to attest the
 * segmentation, so a core no stored form writes stays rejected.
 */
function coreLookupKeys(core: string): string[] {
  const alias = hebrewSpellingAliasKey(core)
  return alias && alias !== core ? [core, alias] : [core]
}

/**
 * Read the typed key backwards instead of generating every prefixed spelling
 * of all ~8,700 entries on every request. Each bound-prefix chain is tried as
 * leading syllables; the remainder must be an entry's *own* core key, so the
 * work per query is a handful of map lookups, not ~160k folds.
 *
 * A chain is one logical reading of the leading syllables (`ve` + `ha` for
 * `veha'aretz`), not one number: the article and the interrogative particle
 * both read `ha`, so several numbers can produce the same chain. The stored
 * occurrence — not the query — decides which one it is.
 */
function findPrefixedEntries(
  catalog: { coreIndex: CoreKeyIndex },
  needleKey: string,
): PrefixedSighting[] {
  if (!needleKey) return []
  const sightings = new Map<string, PrefixedSighting>()
  for (const chain of matchPrefixChains(needleKey)) {
    const cores = new Map<string, LexiconEntry>()
    for (const key of coreLookupKeys(chain.coreKey)) {
      for (const word of catalog.coreIndex.get(key) ?? []) {
        cores.set(word.strongsNumber, word)
      }
    }
    // The card names the bound part nearest the core: the article in
    // `veha'aretz`, the preposition in `ba'aretz`.
    const last = chain.options.length - 1
    const candidates = chain.candidates[last]
    const prefix = chain.options[last][0]
    const prefixMatch: PrefixMatch = {
      prefix,
      ambiguous: candidates.length > 1,
      candidates,
    }
    const prefixChain: CompositionChain = chain.candidates
    for (const word of cores.values()) {
      const existing = sightings.get(word.strongsNumber)
      if (existing) {
        existing.chains.push(prefixChain)
        continue
      }
      sightings.set(word.strongsNumber, { word, prefix: prefixMatch, chains: [prefixChain] })
    }
  }
  return [...sightings.values()]
}

/**
 * How many composed readings are checked against the corpus before ranking. A
 * short key can compose at most a handful (the prefix inventory is nine
 * readings, and each must leave a real core key), so this is a safety cap, not
 * a page size.
 */
const PREFIX_ATTESTATION_LIMIT = 12

/**
 * The shortest typed key that may match a Hebrew core's own elided/construct
 * spelling (`brit`, `kvod`, `bnei`). Below four letters the string is an
 * ordinary English word about as often as an elided Hebrew core (`bar`, `lev`),
 * and those are already handled by the exact-spelling band.
 */
const CORE_ALIAS_MIN_LENGTH = 4

/**
 * A common word can have thousands of stored occurrences; the read is capped
 * and sorted canonically afterwards. If the cap excludes a matching written
 * form, the card simply shows no attested form (and therefore no part number),
 * rather than inventing one.
 */
const PREFIX_OCCURRENCE_READ_LIMIT = 1000

/**
 * The attested occurrence that backs this composition, or `null`.
 *
 * Two independent claims are made here, and both have to hold:
 *
 *  · **morpheme** — the stored morphology of *this* occurrence gives the
 *    prefix one of the numbers the typed key implies. There is no role-only
 *    fallback: H772's card used to claim the preposition H9003 while the
 *    passage it cited (Jeremiah 10:11) carries H9006 "from", and H690 claimed a
 *    number with no attested decomposition at all.
 *  · **reference** — the cited verse really prints the stored form, in the
 *    numbering the reader reads. `hebrewStoredVerseCitation` derives the
 *    English reference from the stored coordinate and checks it against the
 *    measured versification table; the stored `passage` column is never
 *    printed (see `hebrew-citation.ts` for the Nehemiah 10:32 case).
 *
 * Saying nothing is better than naming a morpheme or a verse the text does not
 * support. When the composition is attested but no occurrence has a verifiable
 * English reference, the decomposition is returned with an empty `passage`.
 */
async function loadAttestedDecomposition(
  client: SupabaseClient,
  language: LexiconLanguage,
  word: LexiconEntry,
  match: PrefixMatch,
  chains: readonly CompositionChain[] = [[match.candidates]],
): Promise<(FusedDecomposition & { passage: string }) | null> {
  const table = TABLES[language]
  if (!table || language !== 'hebrew') return null

  const { data: rows, error } = await client
    .from(table.words)
    .select('id')
    .eq('strongs_number', word.strongsNumber)
    .limit(1)
  if (error) return null
  const wordId = asText(((rows || []) as Record<string, unknown>[])[0]?.id)
  if (!wordId) return null

  const query = positioned(
    client
      .from(table.occurrences)
      // `passage` is deliberately not selected: it is the stored numbering, and
      // nothing on a card may print it.
      .select('book, chapter, verse, word_index, form, morphological_code')
      .eq(table.wordId, wordId)
      .like('form', '%/%'),
    table,
  )
  const { data, error: readError } = await query.limit(PREFIX_OCCURRENCE_READ_LIMIT)
  if (readError) return null

  const occurrences = ((data || []) as Record<string, unknown>[]).sort(
    (left, right) =>
      bookOrder(asText(left.book)) - bookOrder(asText(right.book)) ||
      (Number(left.chapter) || 0) - (Number(right.chapter) || 0) ||
      (Number(left.verse) || 0) - (Number(right.verse) || 0) ||
      (Number(left.word_index) || 0) - (Number(right.word_index) || 0),
  )

  // Attestation and citation are separate claims. The form either carries the
  // composition or it does not; the citation is only shown when the reader's
  // own verse numbering confirms that the cited reference prints this stored
  // verse. A stored coordinate is never printed as if it were the English
  // reference: the card used to cite Nehemiah 10:32 for a form the reader's
  // Nehemiah 10 prints at verse 31.
  let attested: FusedDecomposition | null = null
  for (const occurrence of occurrences) {
    const decomposition = decomposeFusedForm({
      form: asText(occurrence.form),
      morphologicalCode: asText(occurrence.morphological_code) || null,
      coreStrongsNumber: word.strongsNumber,
    })
    if (!chains.some((chain) => attestedComposition(decomposition, chain))) continue
    if (!attested) attested = decomposition!

    const passage = hebrewStoredVerseCitation({
      book: asText(occurrence.book),
      chapter: (occurrence.chapter as number | null) ?? null,
      verse: (occurrence.verse as number | null) ?? null,
    })
    // An occurrence whose English reference cannot be verified (a psalm title
    // verse) is not cited, but a later occurrence of the same composition may
    // be: keep looking.
    if (passage) return { ...decomposition!, passage }
  }

  return attested ? { ...attested, passage: '' } : null
}

/**
 * A composed reading the corpus actually writes, with the occurrence that
 * proves it.
 */
interface AttestedSighting extends PrefixedSighting {
  decomposition: FusedDecomposition & { passage: string }
}

/** A ranked hit carrying the composition it was found through, if any. */
interface RankedEntry {
  word: LexiconEntry
  rank: number
  prefix: PrefixMatch | null
  decomposition?: FusedDecomposition & { passage: string }
  /** True when the direct spelling was a convention alias, not a literal one. */
  alias?: boolean
}

/**
 * Check each composed reading against the corpus and keep only the ones a
 * stored occurrence attests. Composition alone is not evidence: `b` + `ara`
 * composes onto H772, but the corpus never writes that two-part token.
 */
async function attestedSightings(
  client: SupabaseClient,
  language: LexiconLanguage,
  sightings: readonly PrefixedSighting[],
): Promise<AttestedSighting[]> {
  const attested: AttestedSighting[] = []
  for (const sighting of sightings.slice(0, PREFIX_ATTESTATION_LIMIT)) {
    const decomposition = await loadAttestedDecomposition(
      client,
      language,
      sighting.word,
      sighting.prefix,
      sighting.chains,
    )
    if (decomposition) attested.push({ ...sighting, decomposition })
  }
  return attested
}

/**
 * Attach the prefix match to the page. The decomposition was read before
 * ranking (so an unattested composition could not be ranked at all), and the
 * same occurrence is cited here — the card names only a morpheme the passage
 * carries.
 */
function attachPrefixMatches(
  ranked: ReadonlyArray<RankedEntry>,
  words: LexiconEntry[],
  needleKey: string,
): void {
  if (!needleKey) return
  for (let index = 0; index < ranked.length; index += 1) {
    const { prefix, decomposition } = ranked[index]
    if (!prefix) continue
    const match: LexiconSearchMatch = {
      queryKey: needleKey,
      kind: 'prefix',
      prefix: {
        strongsNumber: prefix.prefix.strongsNumber,
        role: prefix.prefix.role,
        label: prefix.prefix.label,
        gloss: prefix.prefix.gloss,
        ambiguous: prefix.ambiguous,
        candidates: prefix.candidates,
      },
    }
    if (decomposition) match.decomposition = decomposition
    words[index].match = match
  }
}

export async function searchLexiconCatalog(options: {
  language: LexiconLanguage
  q?: string
  letter?: string
  offset?: number
  limit?: number
}): Promise<{ words: LexiconEntry[]; error?: string }> {
  const client = corpus()
  if (!client) return { words: [], error: 'Supabase is not configured' }

  const limit = Math.min(Math.max(options.limit ?? 40, 1), 80)
  const offset = Math.max(options.offset ?? 0, 0)
  const q = cleanLexiconQuery(options.q || '')
  const letter = (options.letter || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 1)
  // A bare numeral names one number in every numbering, so one language's
  // answer is the row whose id is that number with this language's letter.
  // Computed once: the cached path and the literal fallback both need it.
  const bare = bareStrongsNumber(q)

  if (options.language === 'latin') {
    return searchLatinLexicon({ q, letter, offset, limit })
  }

  if (q) {
    const catalog = await loadCatalog(client, options.language)
    if (!catalog) {
      // A bare numeral is an exact id read in the literal branch below and does
      // not need the ranked catalogue, so it still answers. Everything else
      // would be a subset dressed as a complete search, which is reported
      // through the route's error channel (a cross-language fan-out marks this
      // language `failed`).
      if (!bare) {
        return { words: [], error: 'The lexicon catalogue could not be read. Try again.' }
      }
    } else if (catalog.words.length > 0) {
      const needle = q.toLowerCase()

      // A typed Strong's number names one entry. Short-circuit before any
      // fuzzy matching: the phonetic path must never append neighbours to an
      // exact number, and a number that no row carries is a miss rather than
      // a licence to return lookalikes.
      const strongsQuery = strongsNumberQuery(q)
      if (strongsQuery) {
        const wanted = strongsLookupKey(options.language, strongsQuery)
        const exact = catalog.words.filter(
          (word) => normalizeStrongsId(word.strongsNumber) === wanted,
        )
        return {
          words: exact.slice(offset, offset + limit).map((word) => ({ ...word })),
        }
      }

      // A bare numeral has no language letter to say which numbering it means,
      // so the cross-language read calls this once per numbering and each call
      // keeps only the exact id: `430` is H430 here and G430 in Greek, and
      // every entry that number names is returned, not one chosen favourite.
      // The comparison is `normalizeStrongsId` equality, so H431 can never
      // appear as a neighbour of H430, and a number no row carries is a miss.
      if (bare) {
        const wanted = strongsLookupKey(options.language, `${NUMBERING_LETTER[options.language]}${bare}`)
        const exact = catalog.words.filter(
          (word) => normalizeStrongsId(word.strongsNumber) === wanted,
        )
        return {
          words: exact.slice(offset, offset + limit).map((word) => ({ ...word })),
        }
      }

      const needleKey = transliterationNeedle(q)
      const byStrongs = new Map<string, RankedEntry>()
      for (const word of catalog.words) {
        const explanation = rankLexiconEntry(word, needle)
        if (explanation.tier < LEXICON_RANK.none) {
          byStrongs.set(word.strongsNumber, {
            word,
            rank: explanation.tier,
            prefix: null,
            alias: explanation.alias,
          })
        }
      }

      // A typed Greek form that is one of a lemma's documented inflections
      // (`theou`, `christou`, `patros`, `somatos`) names that lemma's entry.
      // The index is generated from each entry's own lemma, so this is an exact
      // spelling claim about one entry, never a prefix or sound-alike sweep; it
      // sits in the band below identity so a literal spelling or gloss still
      // leads. `nomos` is reachable from `nomou`/`nomon`, and `nom` matches
      // nothing at all.
      if (options.language === 'greek' && needleKey) {
        for (const word of catalog.inflectionIndex.get(needleKey) ?? []) {
          const existing = byStrongs.get(word.strongsNumber)
          if (existing && existing.rank <= LEXICON_RANK.inflected) continue
          byStrongs.set(word.strongsNumber, {
            word,
            rank: LEXICON_RANK.inflected,
            prefix: null,
            alias: true,
          })
        }
      }

      // A typed Hebrew core in its own construct or elided spelling (`brit`,
      // `kvod`, `dvar`, `bnei`, `shnei`) is the entry's spelling, not a
      // composition: the entry is named directly, no bound morpheme is claimed,
      // and therefore no card is produced. Only the documented core keys are
      // consulted (`hebrewCoreAliasKeys`), never a consonant skeleton, so a
      // vowel-less neighbour cannot match; and a key shorter than four letters
      // is left to the exact/gloss bands, because a three-letter string is an
      // ordinary English word far more often than it is an elided Hebrew core.
      if (options.language === 'hebrew' && needleKey.length >= CORE_ALIAS_MIN_LENGTH) {
        for (const word of catalog.coreIndex.get(needleKey) ?? []) {
          const existing = byStrongs.get(word.strongsNumber)
          if (existing && existing.rank <= LEXICON_RANK.inflected) continue
          byStrongs.set(word.strongsNumber, {
            word,
            rank: LEXICON_RANK.inflected,
            prefix: null,
            alias: true,
          })
        }
      }

      // The fused spelling is read backwards against the cached core keys, and
      // each composed reading is then checked against a stored occurrence. An
      // attested composition is a real reading of the token, but it is still a
      // composition, so it never outranks an exact whole-form match: it takes
      // its own band below identity.
      if (options.language === 'hebrew') {
        const composed = await attestedSightings(
          client,
          options.language,
          findPrefixedEntries(catalog, needleKey),
        )
        for (const sighting of composed) {
          const existing = byStrongs.get(sighting.word.strongsNumber)
          byStrongs.set(sighting.word.strongsNumber, {
            word: sighting.word,
            rank: Math.min(existing?.rank ?? LEXICON_RANK.none, LEXICON_RANK.prefixed),
            prefix: sighting.prefix,
            decomposition: sighting.decomposition,
            alias: existing?.alias,
          })
        }
      }
      const ranked = [...byStrongs.values()]
        .sort(compareRanked)
        .slice(offset, offset + limit)

      // Copy before attaching `match`: the catalogue array is cached for ten
      // minutes and must never carry one reader's query on it.
      const words = ranked.map((item) => ({ ...item.word }))
      attachPrefixMatches(ranked, words, needleKey)
      return { words }
    }
  }

  const { data, error } = await selectWords(client, options.language, (query) => {
    let next = query
    if (bare) {
      // The cached catalogue could not be read. Keep the number exact rather
      // than letting the literal `.or` scan below return H1430 as a neighbour
      // of H430: a numeral is an id, never a substring.
      next = next.eq(
        'strongs_number',
        strongsLookupKey(options.language, `${NUMBERING_LETTER[options.language]}${bare}`),
      )
    } else if (q) {
      const phonetic = options.language === 'aramaic' ? '' : `,phonetic.ilike.%${q}%`
      next = next.or(
        `lemma.ilike.%${q}%,transliteration.ilike.%${q}%,definition.ilike.%${q}%,strongs_number.ilike.%${q}%${phonetic}`,
      )
    } else if (letter) {
      next = next.ilike('transliteration', `${letter}%`)
    }
    return next.order('frequency', { ascending: false }).range(offset, offset + limit - 1)
  }, { catalog: true })

  if (error) return { words: [], error: error.message }
  const needle = q.toLowerCase()
  const needleKey = transliterationNeedle(q)
  const matched: RankedEntry[] = ((data || []) as Record<string, unknown>[])
    .map((row) => mapEntry(options.language, row))
    .filter((word) => word.strongsNumber)
    .map((word) => ({
      word,
      prefix: prefixedMatchFor(word, options.language, needleKey),
      rank: 0,
    }))

  // The fallback read only knows the rows that literally contain the query, so
  // a composition found here is checked against the corpus like any other. A
  // reading no occurrence attests is dropped; the row keeps whatever rank its
  // own text earns.
  const claimed = matched.filter((item) => item.prefix)
  if (claimed.length > 0) {
    const attested = await attestedSightings(
      client,
      options.language,
      claimed.map((item) => ({
        word: item.word,
        prefix: item.prefix!,
        chains: [[item.prefix!.candidates]],
      })),
    )
    const byNumber = new Map(attested.map((item) => [item.word.strongsNumber, item.decomposition]))
    for (const item of claimed) {
      const decomposition = byNumber.get(item.word.strongsNumber)
      if (decomposition) item.decomposition = decomposition
      else item.prefix = null
    }
  }
  for (const item of matched) {
    if (item.prefix) {
      item.rank = LEXICON_RANK.prefixed
      item.alias = undefined
      continue
    }
    if (!needle) {
      item.rank = LEXICON_RANK.identity
      continue
    }
    const explanation = rankLexiconEntry(item.word, needle)
    item.rank = explanation.tier
    item.alias = explanation.alias
  }

  const visible = matched
    .filter((item) => {
      if (!needle) return true
      if (item.rank < LEXICON_RANK.none) return true
      const haystack = [item.word.lemma, item.word.transliteration, item.word.phonetic, item.word.definition, item.word.strongsNumber]
        .join(' ')
        .toLowerCase()
      return haystack.includes(needle)
    })
    .sort(compareRanked)

  const words = visible.map((item) => ({ ...item.word }))
  attachPrefixMatches(visible, words, needleKey)
  return { words }
}

const CATALOG_MAX_ROWS = 20000

/**
 * One page of catalogue rows.
 *
 * `count: 'exact'` makes PostgREST return the table total in `content-range`,
 * which is the only extra work a page carries and costs one cheap aggregate on
 * a table of a few thousand rows. It is asked for on the first page only, so
 * the read learns how many pages exist without a separate request.
 */
async function readCatalogPage(
  client: SupabaseClient,
  language: LexiconLanguage,
  from: number,
  count?: 'exact',
) {
  return selectWords(
    client,
    language,
    (query) => query.order('strongs_number', { ascending: true }).range(from, from + CATALOG_PAGE_SIZE - 1),
    count ? { count, catalog: true } : { catalog: true },
  )
}

function appendCatalogRows(
  language: LexiconLanguage,
  data: unknown[] | null,
  words: LexiconEntry[],
): void {
  if (!data) return
  for (const row of data as Record<string, unknown>[]) {
    const entry = mapEntry(language, row)
    if (entry.strongsNumber) words.push(entry)
  }
}

/**
 * The original read: page after page, each one waiting for the last. Kept for
 * a server that does not answer the count.
 *
 * Returns `null` when any page fails. It must not return the rows read before
 * the failure: `loadCatalog` caches a successful list for ten minutes, so a
 * short list here would be served as a complete catalogue to every caller. A
 * genuinely empty table is `[]`; a short page without an error is the end of
 * the table.
 */
async function readCatalogSequentially(
  client: SupabaseClient,
  language: LexiconLanguage,
): Promise<LexiconEntry[] | null> {
  const words: LexiconEntry[] = []
  for (let from = 0; from < CATALOG_MAX_ROWS; from += CATALOG_PAGE_SIZE) {
    const { data, error } = await readCatalogPage(client, language, from)
    if (error) return null
    if (!data) return null
    appendCatalogRows(language, data, words)
    if (data.length < CATALOG_PAGE_SIZE) return words
  }
  // Every page was full, so the table reaches the safety cap and the read has
  // not seen its end. Returning the rows read so far would be the same
  // truncation this function must never publish.
  return null
}

/**
 * The first page asks for the table total; every remaining page is then read
 * in parallel and concatenated in page order. The rows and their order are
 * identical to the sequential read — only the round trips overlap.
 *
 * Returns `null` (never a partial list) when the count is absent or any page
 * fails, so the caller can fall back to the sequential read instead of caching
 * a truncated catalogue. A genuinely empty table is `[]`, not `null`.
 */
async function readCatalogInParallel(
  client: SupabaseClient,
  language: LexiconLanguage,
): Promise<LexiconEntry[] | null> {
  const first = await readCatalogPage(client, language, 0, 'exact')
  if (first.error) return null
  if (typeof first.count !== 'number') return null
  if (first.count === 0) return []
  if (!first.data?.length) return null
  // A table larger than the safety cap cannot be read completely in one
  // catalogue, and a capped page count would look like the whole table.
  if (first.count > CATALOG_MAX_ROWS) return null

  const pageCount = Math.ceil(first.count / CATALOG_PAGE_SIZE)
  const rest = await Promise.all(
    Array.from({ length: pageCount - 1 }, (_, index) =>
      readCatalogPage(client, language, (index + 1) * CATALOG_PAGE_SIZE),
    ),
  )
  if (rest.some((page) => page.error)) return null

  const words: LexiconEntry[] = []
  appendCatalogRows(language, first.data, words)
  for (const page of rest) appendCatalogRows(language, page.data, words)
  return words
}

async function loadCatalog(
  client: SupabaseClient,
  language: LexiconLanguage,
): Promise<{ words: LexiconEntry[]; coreIndex: CoreKeyIndex; inflectionIndex: InflectionIndex } | null> {
  const cached = catalogCache.get(language)
  if (cached && Date.now() - cached.at < CATALOG_TTL_MS) return cached

  const words =
    (await readCatalogInParallel(client, language)) ?? (await readCatalogSequentially(client, language))
  if (words === null) {
    // A failed catalogue is never cached and never returned as an empty one:
    // callers decide whether to throw, report a read failure, or mark the
    // surface unavailable. The warning names the language so a server log says
    // which read degraded.
    console.warn(`Lexicon catalogue for ${language} could not be read; not caching a partial list.`)
    return null
  }

  // Built once per cached catalogue (ten minutes), never per request.
  const coreIndex = buildCoreKeyIndex(words)
  // Greek only: the case-ending index is a few thousand entries and no
  // Hebrew/Aramaic row has a case.
  const inflectionIndex = language === 'greek' ? buildGreekInflectionIndex(words) : new Map()
  if (words.length > 0) catalogCache.set(language, { at: Date.now(), words, coreIndex, inflectionIndex })
  return { words, coreIndex, inflectionIndex }
}

const BOOK_ORDER = new Map<string, number>(BIBLE_BOOKS.map((book, index) => [book.name, index]))
for (const [alias, canonical] of [
  ['Song of Solomon', 'Song of Songs'],
  ['Psalm', 'Psalms'],
  ['Revelation of John', 'Revelation'],
] as const) {
  const index = BOOK_ORDER.get(canonical)
  if (index !== undefined) BOOK_ORDER.set(alias, index)
}

function bookOrder(name: string): number {
  return BOOK_ORDER.get(name) ?? 1000
}

function parsePassage(passage: string): { book: string; chapter: number; verse: number } | null {
  const match = passage.trim().match(/^(.*\S)\s+(\d+):(\d+)$/)
  if (!match) return null
  const chapter = Number(match[2])
  const verse = Number(match[3])
  if (!Number.isFinite(chapter) || !Number.isFinite(verse)) return null
  return { book: match[1], chapter, verse }
}

function locateLine(line: LexiconOccurrence): LexiconOccurrence {
  if (line.book && line.chapter && line.verse) return line
  const parsed = parsePassage(line.passage)
  return parsed ? { ...line, ...parsed } : line
}

/**
 * The occurrence tables that keep corpus numbering instead of the English
 * numbering every caller speaks. Hebrew and Aramaic keep Leningrad/MT
 * numbering; Greek keeps TAGNT's NRSV numbering, which differs in 38 NT
 * chapters. Latin has no versification and never moves.
 */
function usesStoredNumbering(language: LexiconLanguage): boolean {
  return language === 'hebrew' || language === 'aramaic' || language === 'greek'
}

function toStoredVerse(
  language: LexiconLanguage,
  book: string,
  chapter: number,
  verse: number,
): { chapter: number; verse: number; unresolved?: true } {
  return language === 'greek'
    ? englishToGreekVerse(book, chapter, verse)
    : englishToHebrewVerse(book, chapter, verse)
}

function toEnglishVerse(
  language: LexiconLanguage,
  book: string,
  chapter: number,
  verse: number,
): { chapter: number; verse: number } {
  return language === 'greek'
    ? greekToEnglishVerse(book, chapter, verse)
    : hebrewToEnglishVerse(book, chapter, verse)
}

function englishPassage(language: LexiconLanguage, line: LexiconOccurrence): LexiconOccurrence {
  if (!usesStoredNumbering(language) || !line.book || line.chapter == null || line.verse == null) return line
  const shown = toEnglishVerse(language, line.book, line.chapter, line.verse)
  if (shown.chapter === line.chapter && shown.verse === line.verse) return line
  return { ...line, chapter: shown.chapter, verse: shown.verse, passage: `${line.book} ${shown.chapter}:${shown.verse}` }
}

function comparePlaces(left: LexiconOccurrence, right: LexiconOccurrence): number {
  const book = bookOrder(left.book) - bookOrder(right.book) || left.book.localeCompare(right.book)
  if (book !== 0) return book
  return (left.chapter || 0) - (right.chapter || 0) || (left.verse || 0) - (right.verse || 0)
}

function groupOccurrenceBooks(language: LexiconLanguage, lines: LexiconOccurrence[]): LexiconOccurrenceBook[] {
  const books = new Map<string, Map<string, LexiconOccurrenceRef>>()
  for (const line of lines) {
    if (!line.book || line.chapter == null || line.verse == null) continue
    const shown = usesStoredNumbering(language) ? toEnglishVerse(language, line.book, line.chapter, line.verse) : { chapter: line.chapter, verse: line.verse }
    const passage = `${line.book} ${shown.chapter}:${shown.verse}`
    const key = `${shown.chapter}:${shown.verse}`
    let verses = books.get(line.book)
    if (!verses) {
      verses = new Map()
      books.set(line.book, verses)
    }
    const existing = verses.get(key)
    if (existing) {
      existing.count += 1
      if (line.form && !existing.forms.includes(line.form)) existing.forms.push(line.form)
    } else {
      verses.set(key, {
        chapter: shown.chapter,
        verse: shown.verse,
        passage,
        forms: line.form ? [line.form] : [],
        count: 1,
      })
    }
  }

  return [...books.entries()]
    .sort((left, right) => bookOrder(left[0]) - bookOrder(right[0]) || left[0].localeCompare(right[0]))
    .map(([book, verses]) => {
      const list = [...verses.values()].sort((left, right) => left.chapter - right.chapter || left.verse - right.verse)
      return { book, count: list.reduce((sum, item) => sum + item.count, 0), verses: list }
    })
}

async function presentOccurrences(
  client: SupabaseClient | null,
  language: LexiconLanguage,
  lines: LexiconOccurrence[],
): Promise<{ occurrences: LexiconOccurrence[]; occurrenceBooks: LexiconOccurrenceBook[] }> {
  const located = lines.map(locateLine)
  if (located.length <= OCCURRENCE_CARD_LIMIT) {
    const ordered = [...located].sort(comparePlaces)
    const sounded = client && language !== 'latin' ? await addSounds(client, language, ordered) : ordered
    return { occurrences: await addEnglish(sounded.map((line) => englishPassage(language, line))), occurrenceBooks: [] }
  }
  return { occurrences: [], occurrenceBooks: groupOccurrenceBooks(language, located) }
}

function occurrenceLine(item: Record<string, unknown>): LexiconOccurrence {
  const form = asText(item.form)
  return {
    passage: asText(item.passage) || [asText(item.book), item.chapter, item.verse].filter(Boolean).join(' '),
    book: asText(item.book),
    chapter: typeof item.chapter === 'number' ? item.chapter : null,
    verse: typeof item.verse === 'number' ? item.verse : null,
    form,
    forms: form ? [form] : [],
    contextWindow: asText(item.context_window),
    words: [],
    english: '',
    englishVersion: '',
  }
}

async function loadOccurrenceLines(
  client: SupabaseClient,
  language: LexiconLanguage,
  wordId: string,
  total: number,
): Promise<LexiconOccurrence[]> {
  const table = TABLES[language]
  if (!table) return []
  if (total <= OCCURRENCE_CARD_LIMIT) {
    const { data } = await positioned(
      client
        .from(table.occurrences)
        .select('passage, book, chapter, verse, form, context_window')
        .eq(table.wordId, wordId),
      table,
    ).limit(OCCURRENCE_CARD_LIMIT)
    return ((data || []) as Record<string, unknown>[]).map(occurrenceLine)
  }

  const lines: LexiconOccurrence[] = []
  const page = 1000
  for (let from = 0; from < total; from += page) {
    const { data, error } = await positioned(
      client
        .from(table.occurrences)
        .select('book, chapter, verse, form')
        .eq(table.wordId, wordId),
      table,
    )
      .order('id', { ascending: true })
      .range(from, from + page - 1)
    if (error || !data?.length) break
    lines.push(...(data as Record<string, unknown>[]).map(occurrenceLine))
    if (data.length < page) break
  }
  return lines
}

/**
 * One lexicon entry for display.
 *
 * `viewer` is the signed-in reader's cookie-scoped client. Omitting it (the
 * anonymous path, or any server caller that has no session) reads exactly what
 * this function read before the personal layer existed. When supplied, the
 * personal layer is resolved first for that user and the layer that answered
 * is reported in `detail.personal`; a missing personal table degrades to
 * core-only with no error.
 */
export async function getLexiconEntry(
  strongs: string,
  hint?: string | null,
  viewer?: PersonalLexiconViewer | null,
): Promise<LexiconEntryDetail | null> {
  const client = corpus()
  if (!client) return null

  const normalized = normalizeStrongsId(strongs)
  const requested = LEXICON_LANGUAGES.find((language) => language === hint)
  if (normalized.startsWith('L') || requested === 'latin') {
    const latin = getLatinLexiconEntry(normalized)
    if (latin) {
      const presented = await presentOccurrences(null, 'latin', latin.occurrences)
      return withPersonalGlossLayer({ ...latin, ...presented }, viewer)
    }
    if (requested === 'latin') return null
  }
  const preferred = requested ?? languageForStrongs(normalized)
  const order: LexiconLanguage[] = [
    preferred,
    ...LEXICON_LANGUAGES.filter((language) => language !== preferred && language !== 'latin'),
  ]

  for (const language of order) {
    const table = TABLES[language]
    if (!table) continue
    const { data, error } = await selectWords(client, language, (query) =>
      query.eq('strongs_number', strongsLookupKey(language, normalized)).limit(1),
    )
    const row = ((data || []) as Record<string, unknown>[])[0]
    if (error || !row) continue

    const entry = mapEntry(language, row)
    const noun = entry.partOfSpeech.toLowerCase() === 'noun'
    const hiddenForNoun = new Set(['stem', 'conjugation', 'tense', 'voice', 'mood', 'person'])
    const grammar = Object.entries(GRAMMAR_LABELS)
      .map(([key, label]) => ({ label, value: asText(row[key]) }))
      .filter((item) => item.value && item.label !== 'Part of speech')
      .filter((item) => !(noun && hiddenForNoun.has(item.label.toLowerCase())))

    const counted = await positioned(
      client
        .from(table.occurrences)
        .select('id', { count: 'exact', head: true })
        .eq(table.wordId, row.id as string),
      table,
    )
    const total = counted.count ?? OCCURRENCE_CARD_LIMIT
    const lines = await loadOccurrenceLines(client, language, row.id as string, total)
    const presented = await presentOccurrences(client, language, lines)

    return withPersonalGlossLayer(
      {
        ...entry,
        grammar,
        cognates: asList(row.cognates),
        ...presented,
      },
      viewer,
    )
  }

  return null
}

/**
 * The entry as a server render can show it, before any occurrence is loaded.
 *
 * `getLexiconEntry` counts occurrences, pages their verse text and presents
 * each one; for a word like H430 that is several round trips and roughly
 * 400 KB of JSON, of which 347 KB is the per-book verse index. A crawler needs
 * none of that to describe the page: the headword, its transliteration, its
 * gloss, its form and its cognates are one indexed row.
 *
 * So this reads that row alone (plus the curated Latin table, which is local)
 * and returns the same shape with empty occurrence lists. Latin is the one
 * exception: its occurrences are local fields of the Clementine record, so the
 * summary keeps them and the server render can show the verse coordinates.
 * The page uses it for
 * `<title>`, the server-rendered header and the `DefinedTerm` markup; the
 * interactive reader still calls the full read. It is deliberately NOT a
 * variant of `getLexiconEntry` with a flag, because that function's occurrence
 * count is also its "does this entry exist" answer, and a read that skipped it
 * would have to guess.
 *
 * A null answer is a genuine absence: same table, same lookup key, same
 * language order as the full read. `null` on a Supabase outage is the one
 * ambiguity, and callers treat it as "cannot serve this page now".
 */
export async function getLexiconEntrySummary(
  strongs: string,
  hint?: string | null,
): Promise<LexiconEntryDetail | null> {
  const normalized = normalizeStrongsId(strongs)
  const requested = LEXICON_LANGUAGES.find((language) => language === hint)

  if (normalized.startsWith('L') || requested === 'latin') {
    const latin = getLatinLexiconEntry(normalized)
    // The Latin occurrences are fields of the local Clementine record, not a
    // table read, so the summary keeps them: the server render can show the
    // verse coordinates without JavaScript, and the client read replaces them
    // with the same rows. The Strong's tables still return empty lists.
    if (latin) return { ...latin, occurrenceBooks: [] }
    if (requested === 'latin') return null
  }

  const client = corpus()
  if (!client) return null

  const preferred = requested ?? languageForStrongs(normalized)
  const order: LexiconLanguage[] = [
    preferred,
    ...LEXICON_LANGUAGES.filter((language) => language !== preferred && language !== 'latin'),
  ]

  for (const language of order) {
    const table = TABLES[language]
    if (!table) continue
    const { data, error } = await selectWords(client, language, (query) =>
      query.eq('strongs_number', strongsLookupKey(language, normalized)).limit(1),
    )
    const row = ((data || []) as Record<string, unknown>[])[0]
    if (error || !row) continue

    const entry = mapEntry(language, row)
    const noun = entry.partOfSpeech.toLowerCase() === 'noun'
    const hiddenForNoun = new Set(['stem', 'conjugation', 'tense', 'voice', 'mood', 'person'])
    const grammar = Object.entries(GRAMMAR_LABELS)
      .map(([key, label]) => ({ label, value: asText(row[key]) }))
      .filter((item) => item.value && item.label !== 'Part of speech')
      .filter((item) => !(noun && hiddenForNoun.has(item.label.toLowerCase())))

    return {
      ...entry,
      grammar,
      cognates: asList(row.cognates),
      occurrences: [],
      occurrenceBooks: [],
    }
  }

  return null
}

/**
 * One verse where a lexicon number is attested, with English numbering.
 *
 * `chapter`/`verse` are the numbers the passage page uses, not the stored
 * coordinates: the chapter route's anchor is `#v<english verse>`, so a Psalm
 * whose stored 30:11 prints as English 30:10 must link to `#v10`.
 */
export interface LexiconPassageVerse {
  book: string
  chapter: number
  verse: number
  /** Display reference, e.g. `Psalms 30:10`. */
  passage: string
  /** Token occurrences of the number in this verse. */
  count: number
}

export interface LexiconPassageIndex {
  strongsNumber: string
  language: LexiconLanguage
  /** Linked tokens in the whole corpus, when the caller supplied totals. */
  totalTokens: number | null
  /** Distinct linked verses in the whole corpus, when supplied. */
  totalVerses: number | null
  /** Up to `limit` verses, in canon order. */
  verses: LexiconPassageVerse[]
  /**
   * `read-failed` is not "no occurrences": the page must not tell a reader a
   * word never occurs when the index could not be read.
   */
  status: 'ok' | 'read-failed'
  /** Token rows actually read from the live census. */
  scannedTokens: number
  /**
   * True when every row for the word was read. False only for a read failure
   * or a word larger than the safety cap (none in the current corpus).
   */
  complete: boolean
}

/** One page of the live occurrence census, injectable for tests. */
export type LexiconPassagePageReader = (
  from: number,
  to: number,
) => Promise<{ rows: Record<string, unknown>[]; error: string | null }>

/**
 * Fold census rows to distinct verses and cut the displayed page.
 *
 * Pure and exported so the pagination, dedupe, English-numbering and canon
 * order can be tested without a database.
 */
export function foldLexiconPassageRows(
  rows: readonly Record<string, unknown>[],
  language: LexiconLanguage,
  limit: number,
): { verses: LexiconPassageVerse[]; scannedTokens: number } {
  const byVerse = new Map<string, LexiconPassageVerse>()
  let scannedTokens = 0

  for (const row of rows) {
    const book = asText(row.book)
    const chapter = asNumber(row.chapter)
    const verse = asNumber(row.verse)
    if (!book || chapter < 1 || verse < 1) continue
    scannedTokens += 1
    const shown = toEnglishVerse(language, book, chapter, verse)
    if (shown.chapter < 1 || shown.verse < 1) continue
    const key = `${book}\u0000${shown.chapter}:${shown.verse}`
    const existing = byVerse.get(key)
    if (existing) {
      existing.count += 1
      continue
    }
    byVerse.set(key, {
      book,
      chapter: shown.chapter,
      verse: shown.verse,
      passage: `${book} ${shown.chapter}:${shown.verse}`,
      count: 1,
    })
  }

  return {
    verses: [...byVerse.values()]
      .sort(
        (left, right) =>
          bookOrder(left.book) - bookOrder(right.book) ||
          left.chapter - right.chapter ||
          left.verse - right.verse,
      )
      .slice(0, limit),
    scannedTokens,
  }
}

/**
 * The whole word's census, read in pages and folded to its first verses.
 *
 * A common word has more tokens than PostgREST returns in one response
 * (G3588 has 20,754 rows; H853 has 10,978), and ordering by chapter alone would
 * return a thousand rows of chapter 1 rather than the first sixty verses. The
 * read therefore pages the **whole** word in a deterministic order, then sorts
 * the distinct verses canonically. `SAFETY_CAP` is above the largest current
 * word (20,754), so `complete` is true for every entry today; a future word
 * larger than the cap is disclosed rather than silently sliced.
 */
/**
 * The verses a lexicon entry occurs in, capped and canonically ordered.
 *
 * This is the server half of the entry → chapter link. It reads
 * `lexicon_corpus_tokens` (the same linked census `/lexicon/analysis` uses), so
 * the list and the page's corpus arithmetic agree on what "an occurrence" is.
 * Unlinked bound morphemes are absent from both, and the page can say so.
 *
 * The cap is not cosmetic: H853 has 10,978 tokens. Ten thousand anchors in one
 * HTML document is a payload problem for a reader and a crawl-budget problem
 * for a crawler, so the query reads a bounded window, dedupes to verses and
 * returns the first `limit`. Totals come from the caller's corpus stats when
 * available, so "and N more" is a real count, not an extrapolation.
 */
const PASSAGE_PAGE_SIZE = 1_000
const PASSAGE_SAFETY_CAP = 24_000

export async function getLexiconPassageLinks(
  strongs: string,
  hint?: string | null,
  options: {
    limit?: number
    totals?: { totalTokens: number; totalVerses: number } | null
    /** The entry the caller already read, to avoid a second word-table lookup. */
    entry?: { language: LexiconLanguage; strongsNumber: string } | null
    /** Test seam; the page never supplies it. */
    readPage?: LexiconPassagePageReader
  } = {},
): Promise<LexiconPassageIndex | null> {
  const summary = options.entry ?? (await getLexiconEntrySummary(strongs, hint))
  if (!summary || summary.language === 'latin') return null

  const limit = Math.max(1, Math.min(options.limit ?? 60, 200))
  const rows: Record<string, unknown>[] = []
  let complete = false
  let readFailed = false

  const readPage: LexiconPassagePageReader =
    options.readPage ??
    (async (from, to) => {
      const client = corpus()
      if (!client) return { rows: [], error: 'The corpus client is not configured.' }
      const { data, error } = await client
        .from('lexicon_corpus_tokens')
        .select('book, chapter, verse')
        .eq('strongs_number', summary.strongsNumber)
        .eq('language', summary.language)
        // A unique key last makes paging stable; the returned rows are sorted
        // canonically in JS afterwards, so this order is only for pagination.
        .order('book', { ascending: true })
        .order('chapter', { ascending: true })
        .order('verse', { ascending: true })
        .order('position', { ascending: true })
        .order('occurrence_id', { ascending: true })
        .range(from, to)
        .returns<Record<string, unknown>[]>()
      return { rows: data ?? [], error: error?.message ?? null }
    })

  for (let from = 0; from < PASSAGE_SAFETY_CAP; from += PASSAGE_PAGE_SIZE) {
    const page = await readPage(from, from + PASSAGE_PAGE_SIZE - 1)
    if (page.error) {
      readFailed = true
      break
    }
    rows.push(...page.rows)
    if (page.rows.length < PASSAGE_PAGE_SIZE) {
      complete = true
      break
    }
  }

  if (readFailed) {
    console.warn(`Lexicon passage read failed for ${summary.strongsNumber}`)
    return {
      strongsNumber: summary.strongsNumber,
      language: summary.language,
      totalTokens: options.totals?.totalTokens ?? null,
      totalVerses: options.totals?.totalVerses ?? null,
      verses: [],
      status: 'read-failed',
      scannedTokens: rows.length,
      complete: false,
    }
  }

  const folded = foldLexiconPassageRows(rows, summary.language, limit)
  return {
    strongsNumber: summary.strongsNumber,
    language: summary.language,
    totalTokens: options.totals?.totalTokens ?? null,
    totalVerses: options.totals?.totalVerses ?? null,
    verses: folded.verses,
    status: 'ok',
    scannedTokens: folded.scannedTokens,
    complete,
  }
}

export async function getLexiconOccurrenceVerse(
  strongs: string,
  hint: string | null,
  book: string,
  chapter: number,
  verse: number,
): Promise<LexiconOccurrence | null> {
  const place = book.trim()
  if (!place || !Number.isFinite(chapter) || !Number.isFinite(verse)) return null
  const normalized = normalizeStrongsId(strongs)
  const requested = LEXICON_LANGUAGES.find((language) => language === hint)
  const passage = `${place} ${chapter}:${verse}`

  if (normalized.startsWith('L') || requested === 'latin') {
    const latin = getLatinLexiconEntry(normalized)
    if (latin) {
      const matches = latin.occurrences
        .map(locateLine)
        .filter((line) => line.passage === passage || (line.book === place && line.chapter === chapter && line.verse === verse))
      if (matches.length === 0) return null
      const [first] = matches
      const forms = [...new Set(matches.map((line) => line.form).filter(Boolean))]
      const [reading] = await addEnglish([{ ...first, passage, book: place, chapter, verse, form: forms[0] || first.form, forms }])
      return reading
    }
    if (requested === 'latin') return null
  }

  const client = corpus()
  if (!client) return null
  const preferred = requested ?? languageForStrongs(normalized)
  const order: LexiconLanguage[] = [preferred, ...LEXICON_LANGUAGES.filter((language) => language !== preferred && language !== 'latin')]

  for (const language of order) {
    const table = TABLES[language]
    if (!table) continue
    const { data, error } = await selectWords(client, language, (query) =>
      query.eq('strongs_number', strongsLookupKey(language, normalized)).limit(1),
    )
    const row = ((data || []) as Record<string, unknown>[])[0]
    if (error || !row) continue

    const stored = usesStoredNumbering(language)
      ? toStoredVerse(language, place, chapter, verse)
      : { chapter, verse }
    if ('unresolved' in stored && stored.unresolved) {
      // The English verse has no verse in the stored text; the stored
      // coordinate names the following verse, so no occurrence for this
      // language may be returned.
      continue
    }
    const { data: rows } = await positioned(
      client
        .from(table.occurrences)
        .select('passage, book, chapter, verse, form, context_window')
        .eq(table.wordId, row.id as string)
        .eq('book', place)
        .eq('chapter', stored.chapter)
        .eq('verse', stored.verse),
      table,
    )
    const matches = ((rows || []) as Record<string, unknown>[]).map(occurrenceLine)
    if (matches.length === 0) continue
    const context = matches.reduce((best, line) => (line.contextWindow.length > best.length ? line.contextWindow : best), '')
    const forms = [...new Set(matches.map((line) => line.form).filter(Boolean))]
    const sounded = await addSounds(client, language, [
      { ...matches[0], contextWindow: context || matches[0].contextWindow, form: forms[0] || matches[0].form, forms },
    ])
    const [reading] = await addEnglish(sounded.map((line) => ({ ...englishPassage(language, line), passage, book: place, chapter, verse })))
    return reading
  }

  return null
}

function contextTokens(context: string): string[] {
  return context.split(/\s+/).filter(Boolean)
}

function consonantShape(value: string): string {
  return value.replace(/[\u0591-\u05C7\u0300-\u036f/־\s]/g, '')
}

function alignSounds(context: string, verseWords: LexiconOccurrenceWord[]): LexiconOccurrenceWord[] {
  const pool = [...verseWords]
  return contextTokens(context).map((token) => {
    const exact = pool.findIndex((word) => word.form === token)
    const shaped = consonantShape(token)
    const index = exact >= 0 ? exact : pool.findIndex((word) => shaped.length > 0 && consonantShape(word.form) === shaped)
    if (index < 0) return { form: token, phonetic: '' }
    const [match] = pool.splice(index, 1)
    return { form: token, phonetic: match.phonetic, origin: match.origin }
  })
}

function linkedPhonetic(row: Record<string, unknown>, wordsTable: string): string {
  const linked = row[wordsTable]
  const record = (Array.isArray(linked) ? linked[0] : linked) as Record<string, unknown> | null
  return record ? asText(record.phonetic) || asText(record.transliteration) : ''
}

function groupSoundRows(data: unknown): Map<string, Record<string, unknown>[]> {
  const grouped = new Map<string, Record<string, unknown>[]>()
  for (const row of (data || []) as Record<string, unknown>[]) {
    const passage = asText(row.passage)
    if (!passage) continue
    const list = grouped.get(passage) || []
    list.push(row)
    grouped.set(passage, list)
  }
  return grouped
}

function rowIndex(value: unknown): number | null {
  return typeof value === 'number' && Number.isInteger(value) ? value : null
}

async function addSounds(
  client: SupabaseClient,
  language: LexiconLanguage,
  lines: LexiconOccurrence[],
): Promise<LexiconOccurrence[]> {
  if (language === 'latin' || lines.length === 0) return lines
  const table = TABLES[language]
  if (!table) return lines
  const passages = [...new Set(lines.map((line) => line.passage).filter(Boolean))]
  const byPassage = new Map<string, LexiconOccurrenceWord[]>()

  for (let index = 0; index < passages.length; index += 15) {
    const chunk = passages.slice(index, index + 15)

    if (language === 'aramaic') {
      // The context window can contain words the Aramaic table never stored
      // (Ezra 4:9 keeps 7 of its 17). Union the verse with the Hebrew
      // companion so those words still get a pronunciation, and keep the
      // origin on each word instead of dropping it.
      const [aramaicResult, hebrewResult] = await Promise.all([
        positioned(
          client
            .from(table.occurrences)
            .select(`passage, word_index, form, ${table.words}(phonetic, transliteration)`)
            .in('passage', chunk),
          table,
        ).limit(4000),
        client
          .from('hebrew_occurrences')
          .select('passage, word_index, form, hebrew_words(phonetic, transliteration)')
          .in('passage', chunk)
          .not('word_index', 'is', null)
          .limit(4000),
      ])

      const aramaicByPassage = groupSoundRows(aramaicResult.data)
      const hebrewByPassage = groupSoundRows(hebrewResult.data)

      for (const passage of chunk) {
        const merged = mergeAramaicVerseRows(
          (aramaicByPassage.get(passage) || []).map((row) => ({ ...row, word_index: rowIndex(row.word_index) })),
          (hebrewByPassage.get(passage) || []).map((row) => ({ ...row, word_index: rowIndex(row.word_index) })),
        )
        if (merged.length === 0) continue
        byPassage.set(
          passage,
          merged.map(({ row, origin }) => {
            const source = row as Record<string, unknown>
            return {
              form: asText(source.form),
              // A backfilled word has no `aramaic_words` row; its phonetic is
              // the Hebrew lexicon's, which is the lexicon that supplied it.
              phonetic: linkedPhonetic(source, origin === 'backfill' ? 'hebrew_words' : table.words),
              origin,
            }
          }),
        )
      }
      continue
    }

    const { data } = await positioned(
      client
        .from(table.occurrences)
        .select(`passage, form, ${table.words}(phonetic, transliteration)`)
        .in('passage', chunk),
      table,
    ).limit(2000)
    for (const row of (data || []) as unknown as Record<string, unknown>[]) {
      const passage = asText(row.passage)
      const list = byPassage.get(passage) || []
      list.push({ form: asText(row.form), phonetic: linkedPhonetic(row, table.words) })
      byPassage.set(passage, list)
    }
  }

  const drafted = lines.map((line) => {
    const aligned = alignSounds(line.contextWindow, byPassage.get(line.passage) || [])
    const words =
      aligned.length > 0 ? aligned : contextTokens(line.contextWindow).map((form) => ({ form, phonetic: '' }))
    return { ...line, words }
  })

  const missing = [...new Set(drafted.flatMap((line) => line.words.filter((word) => !word.phonetic).map((word) => word.form)))]
  const fallback = new Map<string, string>()
  const sources = [
    { occurrences: table.occurrences, words: table.words },
    ...(language === 'aramaic'
      ? [{ occurrences: 'hebrew_occurrences', words: 'hebrew_words' }]
      : []),
  ]
  for (const source of sources) {
    for (let index = 0; index < missing.length; index += 20) {
      const chunk = missing.slice(index, index + 20)
      let query = client
        .from(source.occurrences)
        .select(`form, ${source.words}(phonetic, transliteration)`)
        .in('form', chunk)
      // Greek stores its position in `position`; Hebrew and Aramaic legacy
      // rows without a position duplicate a form that is already positioned.
      if (source.occurrences !== 'greek_occurrences') {
        query = query.not('word_index', 'is', null)
      }
      const { data } = await query.limit(400)
      for (const row of (data || []) as unknown as Record<string, unknown>[]) {
        const form = asText(row.form)
        if (!form || fallback.has(form)) continue
        const phonetic = linkedPhonetic(row, source.words)
        if (phonetic) fallback.set(form, phonetic)
      }
    }
  }

  return drafted.map((line) => ({
    ...line,
    words: line.words.map((word) => {
      const phonetic = word.phonetic || fallback.get(word.form) || ''
      return { ...word, phonetic: spokenReading(language, word.form, phonetic) }
    }),
  }))
}

async function addEnglish(lines: LexiconOccurrence[]): Promise<LexiconOccurrence[]> {
  const bible = new BibleDataService()
  const cache = new Map<string, { text: string; version: string }>()
  const passages = [...new Set(lines.map((line) => line.passage).filter(Boolean))]
  let cursor = 0
  async function worker() {
    while (cursor < passages.length) {
      const passage = passages[cursor]
      cursor += 1
      try {
        const verse = await bible.getVerse(passage, 'ESV')
        if (!isUsableVerse(verse)) continue
        const text = verse.text.replace(/^\s*\[\d+\]\s*/, '').replace(/\s+/g, ' ').trim()
        if (!text) continue
        cache.set(passage, { text: text.slice(0, 420), version: verse.version || 'ESV' })
      } catch {
        continue
      }
    }
  }
  await Promise.all(Array.from({ length: Math.min(2, passages.length) }, () => worker()))
  return lines.map((line) => {
    const english = cache.get(line.passage)
    return english ? { ...line, english: english.text, englishVersion: english.version } : line
  })
}
