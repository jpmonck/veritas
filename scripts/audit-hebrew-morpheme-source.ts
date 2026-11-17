/**
 * READ-ONLY assessment of the Hebrew AIV rows whose stored source predates the
 * morpheme backfill.
 *
 * The question is cost-first: when the stored `original_text` differs from the
 * re-derived oracle text only by morpheme boundaries and clitic material, is
 * the elided material semantically material? The English was generated before
 * the backfill landed, so it may be a translation of an incomplete source.
 *
 * The script does three things and nothing else:
 *   1. reads `cached_translations` (Hebrew, English) and the
 *      `hebrew_occurrences` / `hebrew_occurrence_morphemes` oracle;
 *   2. aligns each stored source to the oracle locally, allowing only
 *      mark/boundary differences and clitic-sized affixes;
 *   3. classifies each affected row by whether the English already carries the
 *      missing referent (b) or genuinely omits it (c).
 *
 * Every read goes through `readOnlyClient`, which removes the write verbs from
 * the object this script can reach. There is no writer in this process.
 *
 * Usage:
 *   node --env-file=.env.local node_modules/tsx/dist/cli.mjs \
 *     scripts/audit-hebrew-morpheme-source.ts [--sample=3] [--cache=/tmp/x.json]
 */
import { readFileSync, writeFileSync } from 'node:fs'

import { createClient, type SupabaseClient } from '@supabase/supabase-js'

import { readOnlyClient } from './lib/read-only-client'
import { storedOccurrenceCoordinates } from '../lib/bible/occurrence-coordinates'
import { getAllPossibleBookNames, normalizeBookName } from '../utils/book-helpers'

process.env.LOG_LEVEL = process.env.LOG_LEVEL || 'error'

const PAGE = 1_000
const REQUEST_TIMEOUT_MS = 60_000

interface CachedRow {
  id: string
  reference: string
  original_text: string | null
  translation: string
  transliteration: string | null
  metadata: Record<string, unknown> | null
}

interface OccurrenceRow {
  id: string
  book: string
  chapter: number
  verse: number
  word_index: number | null
  form: string | null
  hebrew_word_id: string | null
}

interface MorphemeRow {
  occurrence_id: string
  morpheme_index: number
  surface: string
  morph_code: string | null
  role: string
  state: string
  hebrew_word_id: string | null
}

interface Token {
  raw: string
  folded: string
  occurrence: OccurrenceRow | null
  morphemes: MorphemeRow[]
}

type Side = 'stored' | 'oracle'

interface Op {
  kind: 'same' | 'affix' | 'stored-only' | 'oracle-only' | 'mismatch'
  stored?: Token
  oracle?: Token
  /** Letters the oracle has and the stored text lacks (affix elision). */
  extra?: string
  /** Where the clitic sits on the word. */
  side?: 'prefix' | 'suffix'
  /** The stored token is longer than the oracle token: the oracle elides, not the cache. */
  storedLonger?: boolean
  /** True when the raw strings differ but the letters are identical. */
  cosmetic?: boolean
}

type RowClass = 'a' | 'b' | 'c' | 'excluded' | 'skip'

interface MissingUnit {
  kind: 'suffix_pronoun' | 'preposition' | 'preposition_suffix' | 'conjunction' | 'object_marker' | 'particle' | 'lexical' | 'unknown'
  surface: string
  person: string | null
  preposition: string | null
  rendered: boolean
  /**
   * For a preposition+suffix: is the *preposition's* sense on the page? The
   * class is driven by the pronoun; this flag separates "no loss of referent"
   * from "referent present but the preposition is not rendered".
   */
  preposition_rendered?: boolean | null
  evidence: string
}

interface RowReport {
  id: string
  reference: string
  stored: string | null
  oracle: string
  translation: string
  classification: RowClass
  reason: string
  missing_units: MissingUnit[]
  missing_raw: string[]
  alignment: Array<Pick<Op, 'kind' | 'extra' | 'side' | 'cosmetic'>>
  stored_tokens: number
  oracle_tokens: number
  has_source_text_hash: boolean
  has_verification: boolean
  has_derivation_marker: boolean
  /** The oracle positions form a contiguous 1..N run, so the live gate can use them. */
  live_positions_complete: boolean
}

function credentials(): { url: string; key: string } {
  const url = process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) throw new Error('SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY are required')
  return { url, key }
}

function boundedClient(url: string, key: string): SupabaseClient {
  return createClient(url, key, {
    auth: { persistSession: false },
    global: {
      fetch: async (input: RequestInfo | URL, init?: RequestInit) => {
        const controller = new AbortController()
        const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS)
        try {
          return await fetch(input, { ...init, signal: controller.signal })
        } finally {
          clearTimeout(timer)
        }
      },
    },
  })
}

function argvFlag(name: string): string | null {
  const argv = process.argv.slice(2)
  const withValue = argv.find((argument) => argument.startsWith(`--${name}=`))
  if (withValue) return withValue.slice(name.length + 3)
  return argv.includes(`--${name}`) ? '' : null
}

function fold(token: string): string {
  return token
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^\p{L}]/gu, '')
}

function splitTokens(text: string | null | undefined): string[] {
  const value = (text ?? '').trim()
  return value.length === 0 ? [] : value.split(/\s+/).filter(Boolean)
}

function multisetSubset(needle: ReadonlyArray<string>, haystack: ReadonlyArray<string>): boolean {
  const counts = new Map<string, number>()
  for (const token of haystack) counts.set(token, (counts.get(token) ?? 0) + 1)
  for (const token of needle) {
    const remaining = (counts.get(token) ?? 0) - 1
    if (remaining < 0) return false
    counts.set(token, remaining)
  }
  return true
}

/**
 * Would the live read path (`lib/verification/original-text.ts`,
 * `rederiveOriginalText`) rewrite this row's source text? Its gate is: the
 * oracle has at least as many tokens as the stored text, and every stored
 * folded token appears in the oracle folded multiset. A folded match is
 * recorded as `match` and does not rewrite; every other eligible row does.
 */
function positionsComplete(rows: ReadonlyArray<OccurrenceRow>): boolean {
  const positions = rows.map((row) => row.word_index)
  if (positions.some((position) => typeof position !== 'number' || !Number.isInteger(position))) return false
  const distinct = new Set(positions as number[])
  if (distinct.size !== rows.length) return false
  return distinct.has(1) && Math.max(...(positions as number[])) === rows.length
}

function liveGateEligible(stored: string | null, oracle: string): boolean {
  const storedTokens = splitTokens(stored).map(fold)
  const oracleTokens = splitTokens(oracle).map(fold)
  if (storedTokens.length === 0 || oracleTokens.length === 0) return false
  if (storedTokens.some((token) => token.length === 0)) return false
  return storedTokens.length <= oracleTokens.length && multisetSubset(storedTokens, oracleTokens)
}

function verseKey(book: string, chapter: number, verse: number): string {
  return `${book.toLowerCase()}|${chapter}|${verse}`
}

function indexOccurrences(rows: ReadonlyArray<OccurrenceRow>): Map<string, OccurrenceRow[]> {
  const byVerse = new Map<string, OccurrenceRow[]>()
  for (const row of rows) {
    const key = verseKey(row.book, row.chapter, row.verse)
    const list = byVerse.get(key)
    if (list) list.push(row)
    else byVerse.set(key, [row])
  }
  for (const list of byVerse.values()) {
    list.sort((left, right) => (left.word_index ?? 0) - (right.word_index ?? 0))
  }
  return byVerse
}

function lookupVerse(
  byVerse: Map<string, OccurrenceRow[]>,
  book: string,
  chapter: number,
  verse: number,
): OccurrenceRow[] | null {
  for (const variant of getAllPossibleBookNames(book)) {
    const found = byVerse.get(verseKey(variant, chapter, verse))
    if (found) return found
  }
  return null
}

async function fetchCachedRows(client: SupabaseClient): Promise<CachedRow[]> {
  const rows: CachedRow[] = []
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await client
      .from('cached_translations')
      .select('id,reference,original_text,translation,transliteration,metadata')
      .eq('ui_language', 'en')
      .eq('source_language', 'hebrew')
      .order('id', { ascending: true })
      .range(from, from + PAGE - 1)
    if (error) throw new Error(`cached_translations ${from}: ${error.message}`)
    const batch = (data ?? []) as unknown as CachedRow[]
    rows.push(...batch)
    if (batch.length < PAGE) break
  }
  return rows
}

/** Keyset pagination on the uuid primary key; an OFFSET over 305k rows is slow. */
async function fetchOccurrences(client: SupabaseClient): Promise<OccurrenceRow[]> {
  const rows: OccurrenceRow[] = []
  let last: string | null = null
  /* eslint-disable no-constant-condition */
  while (true) {
    let request = client
      .from('hebrew_occurrences')
      .select('id,book,chapter,verse,word_index,form,hebrew_word_id')
      .not('word_index', 'is', null)
      .order('id', { ascending: true })
      .limit(PAGE)
    if (last) request = request.gt('id', last)
    const { data, error } = await request
    if (error) throw new Error(`hebrew_occurrences: ${error.message}`)
    const batch = (data ?? []) as unknown as OccurrenceRow[]
    rows.push(...batch)
    if (batch.length < PAGE) break
    last = batch[batch.length - 1].id
  }
  /* eslint-enable no-constant-condition */
  return rows
}

async function fetchMorphemes(client: SupabaseClient): Promise<MorphemeRow[]> {
  const rows: MorphemeRow[] = []
  let last: number | null = null
  /* eslint-disable no-constant-condition */
  while (true) {
    let request = client
      .from('hebrew_occurrence_morphemes')
      .select('id,occurrence_id,morpheme_index,surface,morph_code,role,state,hebrew_word_id')
      .order('id', { ascending: true })
      .limit(PAGE)
    if (last !== null) request = request.gt('id', last)
    const { data, error } = await request
    if (error) throw new Error(`hebrew_occurrence_morphemes: ${error.message}`)
    const batch = (data ?? []) as unknown as Array<MorphemeRow & { id: number }>
    rows.push(...batch)
    if (batch.length < PAGE) break
    last = batch[batch.length - 1].id
  }
  /* eslint-enable no-constant-condition */
  return rows
}

const PREFIX_LETTERS = new Set(['ו', 'ה', 'ב', 'ל', 'כ', 'מ', 'ש'])
const SUFFIX_PATTERNS: Array<{ pattern: RegExp; person: string }> = [
  { pattern: /^ו$/, person: 'Sp3ms' },
  { pattern: /^ה$/, person: 'Sp3fs' },
  { pattern: /^ך$/, person: 'Sp2ms' },
  { pattern: /^ם$/, person: 'Sp3mp' },
  { pattern: /^ן$/, person: 'Sp3fp' },
  { pattern: /^נו$/, person: 'Sp1cp' },
  { pattern: /^כם$/, person: 'Sp2mp' },
  { pattern: /^כן$/, person: 'Sp2fp' },
  { pattern: /^י$/, person: 'Sp1cs' },
  { pattern: /^יך$/, person: 'Sp2ms' },
  { pattern: /^יו$/, person: 'Sp3ms' },
  { pattern: /^יה$/, person: 'Sp3fs' },
  { pattern: /^יהם$/, person: 'Sp3mp' },
  { pattern: /^יכם$/, person: 'Sp2mp' },
  { pattern: /^יכן$/, person: 'Sp2fp' },
  { pattern: /^ינו$/, person: 'Sp1cp' },
  { pattern: /^יני$/, person: 'Sp1cs' },
]

function suffixPerson(extra: string): string | null {
  for (const entry of SUFFIX_PATTERNS) {
    if (entry.pattern.test(extra)) return entry.person
  }
  return null
}

/** A clitic-sized difference between two folded tokens, if there is one. */
function affix(short: string, long: string): { side: 'prefix' | 'suffix'; extra: string } | null {
  if (short.length === 0 || long.length <= short.length) return null
  const extra = long.length - short.length
  if (extra > 3) return null
  if (long.startsWith(short)) return { side: 'prefix', extra: long.slice(short.length) }
  if (long.endsWith(short)) return { side: 'suffix', extra: long.slice(0, extra) }
  return null
}

function isClitic(token: Token): boolean {
  if (!token.occurrence || token.occurrence.hebrew_word_id !== null) return false
  if (token.morphemes.length === 0) return token.folded.length <= 3
  return token.morphemes.every((morpheme) =>
    ['preposition', 'suffix_pronoun', 'conjunction', 'object_marker', 'particle'].includes(morpheme.role),
  )
}

/**
 * Minimal-cost alignment. A stored token may match an oracle token exactly, or
 * be a clitic-sized prefix/suffix of it. An oracle-only token is free only when
 * it is a known unlinked clitic occurrence; anything else is a real difference
 * and excludes the row from the "morpheme-only" set.
 */
function align(stored: ReadonlyArray<Token>, oracle: ReadonlyArray<Token>): { ops: Op[]; cost: number } {
  const rows = stored.length
  const columns = oracle.length
  const cost = Array.from({ length: rows + 1 }, () => new Array<number>(columns + 1).fill(0))
  for (let i = 1; i <= rows; i += 1) cost[i][0] = cost[i - 1][0] + 4
  for (let j = 1; j <= columns; j += 1) cost[0][j] = cost[0][j - 1] + (isClitic(oracle[j - 1]) ? 0.5 : 4)

  for (let i = 1; i <= rows; i += 1) {
    for (let j = 1; j <= columns; j += 1) {
      const left = stored[i - 1].folded
      const right = oracle[j - 1].folded
      // A non-affix substitution costs more than delete + clitic insert (4 +
      // 0.5), so the alignment never silently drops two unrelated words on one
      // diagonal. It is still cheaper than delete + non-clitic insert (8), and
      // it is recorded as a mismatch so the row is excluded.
      const substitution = left === right ? 0 : affix(left, right) || affix(right, left) ? 0.25 : 6
      const diagonal = cost[i - 1][j - 1] + substitution
      const insertion = cost[i][j - 1] + (isClitic(oracle[j - 1]) ? 0.5 : 4)
      const deletion = cost[i - 1][j] + 4
      cost[i][j] = Math.min(diagonal, insertion, deletion)
    }
  }

  const ops: Op[] = []
  let i = rows
  let j = columns
  while (i > 0 || j > 0) {
    if (i > 0 && j > 0) {
      const left = stored[i - 1].folded
      const right = oracle[j - 1].folded
      const substitution = left === right ? 0 : affix(left, right) || affix(right, left) ? 0.25 : 6
      if (Math.abs(cost[i][j] - (cost[i - 1][j - 1] + substitution)) < 1e-9) {
        if (left === right) {
          ops.push({
            kind: 'same',
            stored: stored[i - 1],
            oracle: oracle[j - 1],
            cosmetic: stored[i - 1].raw !== oracle[j - 1].raw,
          })
        } else {
          const forward = affix(left, right)
          const backward = affix(right, left)
          if (forward) {
            ops.push({
              kind: 'affix',
              stored: stored[i - 1],
              oracle: oracle[j - 1],
              side: forward.side,
              extra: forward.extra,
            })
          } else if (backward) {
            // The stored token carries a clitic the oracle token does not: the
            // cache is not the elided side, so this row is not in scope.
            ops.push({
              kind: 'affix',
              stored: stored[i - 1],
              oracle: oracle[j - 1],
              side: backward.side,
              extra: backward.extra,
              storedLonger: true,
            })
          } else {
            ops.push({ kind: 'mismatch', stored: stored[i - 1], oracle: oracle[j - 1] })
          }
        }
        i -= 1
        j -= 1
        continue
      }
    }
    if (j > 0 && Math.abs(cost[i][j] - (cost[i][j - 1] + (isClitic(oracle[j - 1]) ? 0.5 : 4))) < 1e-9) {
      ops.push({ kind: 'oracle-only', oracle: oracle[j - 1] })
      j -= 1
      continue
    }
    ops.push({ kind: 'stored-only', stored: stored[i - 1] })
    i -= 1
  }
  ops.reverse()
  return { ops, cost: cost[rows][columns] }
}

/**
 * Object/oblique pronouns are the right test for a missing preposition+suffix:
 * "to him" is rendered by "him", not by the possessive "his" somewhere else in
 * the verse. The `any` table is used for a bare suffix on a noun or verb, where
 * a possessive is a legitimate rendering.
 */
const PRONOUN_OBJECT_WORDS: Record<string, Set<string>> = {
  // A 3ms suffix on a thing is "it" in English ("wait for it", "eat of it").
  Sp3ms: new Set(['him', 'himself', 'it', 'itself']),
  Sp3fs: new Set(['her', 'herself', 'it', 'itself']),
  Sp3mp: new Set(['them', 'themselves']),
  Sp3fp: new Set(['them', 'themselves']),
  Sp1cs: new Set(['me', 'myself']),
  Sp1cp: new Set(['us', 'ourselves']),
  Sp2ms: new Set(['you', 'yourself', 'yourselves', 'thee', 'thyself']),
  Sp2fs: new Set(['you', 'yourself', 'yourselves', 'thee', 'thyself']),
  Sp2mp: new Set(['you', 'yourself', 'yourselves']),
  Sp2fp: new Set(['you', 'yourself', 'yourselves']),
}

const PRONOUN_ANY_WORDS: Record<string, Set<string>> = {
  Sp3ms: new Set(['him', 'his', 'he', 'himself', 'it', 'its', 'itself']),
  Sp3fs: new Set(['her', 'hers', 'she', 'herself', 'it', 'its', 'itself']),
  Sp3mp: new Set(['them', 'their', 'theirs', 'they', 'themselves']),
  Sp3fp: new Set(['them', 'their', 'theirs', 'they', 'themselves']),
  Sp1cs: new Set(['me', 'my', 'mine', 'i', 'myself']),
  Sp1cp: new Set(['us', 'our', 'ours', 'we', 'ourselves']),
  Sp2ms: new Set(['you', 'your', 'yours', 'yourself', 'yourselves', 'thee', 'thy', 'thine', 'thyself']),
  Sp2fs: new Set(['you', 'your', 'yours', 'yourself', 'yourselves', 'thee', 'thy', 'thine', 'thyself']),
  Sp2mp: new Set(['you', 'your', 'yours', 'yourself', 'yourselves']),
  Sp2fp: new Set(['you', 'your', 'yours', 'yourself', 'yourselves']),
}

/**
 * Possessive determiners/independent forms. A dative "לִי לְעֶבֶד" is rendered
 * by "my servant", and "וְהָיוּ לִי" by "they shall be Mine"; those need no
 * object pronoun. A subject pronoun ("I") is not enough, which is why this set
 * is separate from `PRONOUN_ANY_WORDS`.
 */
const POSSESSIVE_WORDS: Record<string, Set<string>> = {
  Sp3ms: new Set(['his', 'its']),
  Sp3fs: new Set(['her', 'hers', 'its']),
  Sp3mp: new Set(['their', 'theirs']),
  Sp3fp: new Set(['their', 'theirs']),
  Sp1cs: new Set(['my', 'mine']),
  Sp1cp: new Set(['our', 'ours']),
  Sp2ms: new Set(['your', 'yours', 'thy', 'thine']),
  Sp2fs: new Set(['your', 'yours', 'thy', 'thine']),
  Sp2mp: new Set(['your', 'yours']),
  Sp2fp: new Set(['your', 'yours']),
}

const PREPOSITION_WORDS: Record<string, Set<string>> = {
  ל: new Set(['to', 'for', 'of', 'toward', 'towards', 'unto']),
  ב: new Set(['in', 'on', 'at', 'by', 'with', 'among', 'within', 'through', 'into', 'upon']),
  מ: new Set(['from', 'out', 'of', 'off', 'since', 'because']),
  כ: new Set(['like', 'as', 'according']),
  ה: new Set(['the', 'this', 'that', 'those', 'these']),
  ו: new Set(['and', 'but', 'or', 'so', 'then', 'yet']),
}

/** Locative renderings of a missing ב/מ + pronoun ("in it" -> "there"). */
const LOCATIVE_WORDS = new Set(['there', 'where', 'therein', 'whence'])
const WHICH_WORDS = new Set(['which', 'whom'])

/**
 * Hebrew's dative of possession / result ("וַיְהִי־לוֹ" = "he had",
 * "הַנַּעַר לוֹ לְכֹהֵן" = "the young man became his priest") renders a
 * ל + pronoun with a subject or possessive, not an object pronoun. Those are
 * the constructions the strict object test would misread as missing content.
 */
const DATIVE_WORDS = new Set([
  'had',
  'has',
  'have',
  'hadst',
  'owned',
  'possessed',
  'belong',
  'belongs',
  'belonged',
  'became',
  'become',
  'becomes',
])

const CONNECTIVE_WORDS = new Set(['and', 'but', 'or', 'so', 'then', 'yet', 'also', 'now'])

function englishWords(text: string): string[] {
  return text.toLowerCase().match(/[a-z]+(?:'[a-z]+)?/g) ?? []
}

function anyOf(words: ReadonlyArray<string>, set: ReadonlySet<string> | undefined): boolean {
  if (!set) return false
  return words.some((word) => set.has(word))
}

/** Are a word from `left` and a word from `right` at most `window` words apart? */
function nearby(
  words: ReadonlyArray<string>,
  left: ReadonlySet<string> | undefined,
  right: ReadonlySet<string> | undefined,
  window = 4,
): boolean {
  if (!left || !right) return false
  for (let index = 0; index < words.length; index += 1) {
    if (!left.has(words[index])) continue
    const from = Math.max(0, index - window)
    const to = Math.min(words.length - 1, index + window)
    for (let cursor = from; cursor <= to; cursor += 1) {
      if (right.has(words[cursor])) return true
    }
  }
  return false
}

/**
 * Is a word from `right` at most `window` words *after* a word from `left`?
 * English renders an indirect object as "to him", not "him ... to"; the
 * direction is what stops "I will take you to another place" from satisfying a
 * missing "to me".
 */
function nearbyAfter(
  words: ReadonlyArray<string>,
  left: ReadonlySet<string> | undefined,
  right: ReadonlySet<string> | undefined,
  window = 3,
): boolean {
  if (!left || !right) return false
  for (let index = 0; index < words.length; index += 1) {
    if (!left.has(words[index])) continue
    const to = Math.min(words.length - 1, index + window)
    for (let cursor = index + 1; cursor <= to; cursor += 1) {
      if (right.has(words[cursor])) return true
    }
  }
  return false
}

function prepositionLetter(surface: string): string | null {
  const folded = fold(surface)
  const first = folded[0]
  return first && first in PREPOSITION_WORDS ? first : null
}

function missingUnitsFromOccurrence(token: Token): MissingUnit[] {
  const units: MissingUnit[] = []
  const morphemes = token.morphemes
  if (morphemes.length === 0) {
    return [{ kind: 'unknown', surface: token.raw, person: null, preposition: null, rendered: false, evidence: 'unlinked occurrence with no morpheme rows' }]
  }
  const preposition = morphemes.find((morpheme) => morpheme.role === 'preposition')
  const suffix = morphemes.find((morpheme) => morpheme.role === 'suffix_pronoun')
  const conjunction = morphemes.find((morpheme) => morpheme.role === 'conjunction')
  const objectMarker = morphemes.find((morpheme) => morpheme.role === 'object_marker')
  const particle = morphemes.find((morpheme) => morpheme.role === 'particle')
  const lexical = morphemes.find((morpheme) => morpheme.role === 'lexical')
  if (preposition && suffix) {
    units.push({
      kind: 'preposition_suffix',
      surface: token.raw,
      person: suffix.morph_code,
      preposition: prepositionLetter(preposition.surface),
      rendered: false,
      evidence: '',
    })
  } else if (suffix) {
    units.push({ kind: 'suffix_pronoun', surface: token.raw, person: suffix.morph_code, preposition: null, rendered: false, evidence: '' })
  } else if (preposition) {
    units.push({ kind: 'preposition', surface: token.raw, person: null, preposition: prepositionLetter(preposition.surface), rendered: false, evidence: '' })
  }
  if (conjunction) units.push({ kind: 'conjunction', surface: token.raw, person: null, preposition: null, rendered: false, evidence: '' })
  if (objectMarker) units.push({ kind: 'object_marker', surface: token.raw, person: null, preposition: null, rendered: false, evidence: '' })
  if (particle) units.push({ kind: 'particle', surface: token.raw, person: null, preposition: null, rendered: false, evidence: '' })
  if (lexical) units.push({ kind: 'lexical', surface: token.raw, person: null, preposition: null, rendered: false, evidence: '' })
  return units
}

function judgeUnit(unit: MissingUnit, translation: string): MissingUnit {
  const words = englishWords(translation)
  if (unit.kind === 'object_marker') {
    return { ...unit, rendered: true, evidence: 'direct-object marker has no English content' }
  }
  if (unit.kind === 'conjunction') {
    const rendered = anyOf(words, CONNECTIVE_WORDS)
    return { ...unit, rendered, evidence: rendered ? 'a coordinating connective is present' : 'no coordinating connective in the English' }
  }
  if (unit.kind === 'preposition') {
    const rendered = anyOf(words, unit.preposition ? PREPOSITION_WORDS[unit.preposition] : undefined)
    return {
      ...unit,
      rendered,
      preposition_rendered: rendered,
      evidence: rendered ? `preposition ${unit.preposition} rendered` : `preposition ${unit.preposition} absent`,
    }
  }
  if (unit.kind === 'suffix_pronoun') {
    const person = unit.person ?? ''
    const rendered = anyOf(words, PRONOUN_ANY_WORDS[person])
    return {
      ...unit,
      rendered,
      preposition_rendered: null,
      evidence: rendered ? `suffix pronoun ${person} present` : `suffix pronoun ${person} absent`,
    }
  }
  if (unit.kind === 'preposition_suffix') {
    const person = unit.person ?? ''
    const objectPronoun = anyOf(words, PRONOUN_OBJECT_WORDS[person])
    const possessive = anyOf(words, POSSESSIVE_WORDS[person])
    const prepWords = unit.preposition ? PREPOSITION_WORDS[unit.preposition] : undefined
    const prepRendered = anyOf(words, prepWords)
    const thirdPerson = person.startsWith('Sp3')
    // Locative "there"/"where" is a rendering of ב/מ + a 3rd-person suffix
    // without an overt pronoun. "Which" counts only as a relative object of a
    // locative preposition ("the land on which you labored"), never on its own.
    const locative =
      thirdPerson && (anyOf(words, LOCATIVE_WORDS) || nearbyAfter(words, prepWords, WHICH_WORDS, 2))
    // Dative possession: "he had", "became his priest". The pronoun and the
    // possession verb must be near each other, or every verse with "he" and
    // "had" somewhere would read as a match.
    const dative = nearby(words, DATIVE_WORDS, PRONOUN_ANY_WORDS[person])
    // "Zelophehad had no sons" renders "לֹא הָיוּ־לוֹ בָנִים": the possession
    // verb itself carries the dative, and the subject names the referent, so
    // no pronoun is needed.
    const possessionVerb =
      unit.preposition === 'ל' && thirdPerson && anyOf(words, DATIVE_WORDS)
    // A preposition followed within three words by an *object* pronoun of the
    // right person. Subject pronouns are excluded: "to him, 'I am ...'" is not
    // a rendering of "to me".
    const prepositional = nearbyAfter(words, prepWords, PRONOUN_OBJECT_WORDS[person])
    const rendered = objectPronoun || possessive || locative || dative || possessionVerb || prepositional
    return {
      ...unit,
      rendered,
      preposition_rendered: prepRendered,
      evidence: rendered
        ? `pronoun ${person} present${objectPronoun ? ' (object)' : ''}${possessive ? ' (possessive)' : ''}${locative ? ' (locative)' : ''}${dative ? ' (dative construction)' : ''}${possessionVerb ? ' (possession verb)' : ''}${prepositional ? ' (preposition adjacent)' : ''}`
        : `pronoun ${person} absent${prepRendered ? `, preposition ${unit.preposition} present elsewhere` : ''}`,
    }
  }
  if (unit.kind === 'particle' || unit.kind === 'lexical' || unit.kind === 'unknown') {
    return { ...unit, rendered: false, evidence: `${unit.kind} content has no mechanical English check` }
  }
  return unit
}

function classifyRow(
  row: CachedRow,
  oracleRows: OccurrenceRow[],
  morphemesByOccurrence: Map<string, MorphemeRow[]>,
): RowReport {
  const oracleTokens: Token[] = oracleRows.map((occurrence) => ({
    raw: (occurrence.form ?? '').trim(),
    folded: fold(occurrence.form ?? ''),
    occurrence,
    morphemes: morphemesByOccurrence.get(occurrence.id) ?? [],
  }))
  const storedTokens: Token[] = splitTokens(row.original_text).map((raw) => ({
    raw,
    folded: fold(raw),
    occurrence: null,
    morphemes: [],
  }))
  const oracleText = oracleTokens.map((token) => token.raw).join(' ')
  const base = {
    id: row.id,
    reference: row.reference,
    stored: row.original_text,
    oracle: oracleText,
    translation: row.translation,
    stored_tokens: storedTokens.length,
    oracle_tokens: oracleTokens.length,
    has_source_text_hash: !!row.metadata && 'sourceTextHash' in row.metadata,
    has_verification: !!row.metadata && 'verification' in row.metadata,
    has_derivation_marker: !!row.metadata && 'originalTextDerivation' in row.metadata,
    live_positions_complete: positionsComplete(oracleRows),
  }

  if (storedTokens.length === 0) {
    return { ...base, classification: 'excluded', reason: 'stored source is empty', missing_units: [], missing_raw: [], alignment: [] }
  }

  // A pure boundary/mark difference: the verse's letters are identical, only
  // the whitespace, slash or maqqef placement differs. Nothing is missing, so
  // the English is a faithful translation of the full source.
  const storedLetters = storedTokens.map((token) => token.folded).join('')
  const oracleLetters = oracleTokens.map((token) => token.folded).join('')
  if (storedLetters === oracleLetters) {
    const rawSame = storedTokens.map((token) => token.raw).join(' ') === oracleTokens.map((token) => token.raw).join(' ')
    return {
      ...base,
      classification: rawSame ? 'skip' : 'a',
      reason: rawSame ? 'stored source already matches the oracle' : 'same letters, only marks/boundaries/whitespace differ',
      missing_units: [],
      missing_raw: [],
      alignment: [],
    }
  }

  const { ops } = align(storedTokens, oracleTokens)
  const storedOnly = ops.filter((op) => op.kind === 'stored-only')
  const mismatches = ops.filter((op) => op.kind === 'mismatch')
  const storedLonger = ops.filter((op) => op.kind === 'affix' && op.storedLonger)
  const nonCliticInsertions = ops.filter((op) => op.kind === 'oracle-only' && !isClitic(op.oracle!))
  if (storedOnly.length > 0 || mismatches.length > 0 || storedLonger.length > 0 || nonCliticInsertions.length > 0) {
    const reason =
      storedOnly.length > 0
        ? `${storedOnly.length} stored token(s) have no counterpart in the oracle (not a morpheme-only difference)`
        : mismatches.length > 0
          ? `${mismatches.length} stored token(s) differ by a non-clitic substitution (not the same verse read)`
          : storedLonger.length > 0
            ? `${storedLonger.length} stored token(s) carry a clitic the oracle lacks (the cache is not the elided side)`
            : `${nonCliticInsertions.length} oracle token(s) are not clitic-sized (not a morpheme-only difference)`
    return {
      ...base,
      classification: 'excluded',
      reason,
      missing_units: [],
      missing_raw: [],
      alignment: ops.map((op) => ({ kind: op.kind, extra: op.extra, side: op.side, cosmetic: op.cosmetic })),
    }
  }

  const missingUnits: MissingUnit[] = []
  const missingRaw: string[] = []
  for (const op of ops) {
    if (op.kind === 'oracle-only') {
      missingRaw.push(op.oracle!.raw)
      missingUnits.push(...missingUnitsFromOccurrence(op.oracle!))
    } else if (op.kind === 'affix' && op.extra) {
      // The oracle token carries letters the stored token lacks. This happens
      // when the old form omitted a clitic that is part of the same word.
      missingRaw.push(op.extra)
      if (op.side === 'suffix') {
        missingUnits.push({
          kind: 'suffix_pronoun',
          surface: op.extra,
          person: suffixPerson(op.extra),
          preposition: null,
          rendered: false,
          evidence: '',
        })
      } else {
        const extra = op.extra
        const conjunction = /^ו/.test(extra)
        missingUnits.push({
          kind: conjunction ? 'conjunction' : 'preposition',
          surface: extra,
          person: null,
          preposition: prepositionLetter(extra),
          rendered: false,
          evidence: '',
        })
      }
    }
  }

  const judged = missingUnits.map((unit) => judgeUnit(unit, row.translation))
  if (missingUnits.length === 0) {
    // No morpheme is missing: only marks / slashes / maqqef differ.
    const cosmetic = ops.some((op) => op.kind === 'same' && op.cosmetic)
    return {
      ...base,
      classification: cosmetic ? 'a' : 'skip',
      reason: cosmetic ? 'same letters, only marks or morpheme boundaries differ' : 'stored source already matches the oracle',
      missing_units: [],
      missing_raw: [],
      alignment: ops.map((op) => ({ kind: op.kind, extra: op.extra, side: op.side, cosmetic: op.cosmetic })),
    }
  }

  const material = judged.filter((unit) => !unit.rendered)
  return {
    ...base,
    classification: material.length === 0 ? 'b' : 'c',
    reason:
      material.length === 0
        ? 'every missing clitic is already carried by the English'
        : `${material.length} missing morpheme(s) are not carried by the English`,
    missing_units: judged,
    missing_raw: missingRaw,
    alignment: ops.map((op) => ({ kind: op.kind, extra: op.extra, side: op.side, cosmetic: op.cosmetic })),
  }
}

function tally<T>(items: ReadonlyArray<T>, key: (item: T) => string): Array<[string, number]> {
  const counts = new Map<string, number>()
  for (const item of items) {
    const value = key(item)
    counts.set(value, (counts.get(value) ?? 0) + 1)
  }
  return [...counts].sort((left, right) => right[1] - left[1])
}

function printExamples(reports: ReadonlyArray<RowReport>, perClass: number): void {
  for (const cls of ['a', 'b', 'c'] as const) {
    const sample = reports.filter((report) => report.classification === cls).slice(0, perClass)
    for (const report of sample) {
      process.stdout.write(`\n--- class ${cls}: ${report.reference} (${report.id})\n`)
      process.stdout.write(`stored: ${report.stored ?? ''}\n`)
      process.stdout.write(`oracle: ${report.oracle}\n`)
      process.stdout.write(`english: ${report.translation}\n`)
      process.stdout.write(
        `missing: ${report.missing_raw.join(' | ') || 'none'} | units: ${report.missing_units
          .map((unit) => `${unit.kind}/${unit.person ?? '-'}/${unit.preposition ?? '-'}=${unit.rendered}`)
          .join(', ') || 'none'}\n`,
      )
    }
  }
}

async function main(): Promise<void> {
  const sample = Number(argvFlag('sample') ?? 2)
  const cachePath = argvFlag('cache')
  const { url, key } = credentials()
  const client = readOnlyClient(boundedClient(url, key))

  let dataset: { cached: CachedRow[]; occurrences: OccurrenceRow[]; morphemes: MorphemeRow[] } | null = null
  if (cachePath) {
    try {
      dataset = JSON.parse(readFileSync(cachePath, 'utf8')) as typeof dataset
      process.stdout.write(`using cache ${cachePath}\n`)
    } catch {
      dataset = null
    }
  }
  if (!dataset) {
    process.stdout.write('reading cache and Hebrew oracle (read-only)...\n')
    const [cached, occurrences, morphemes] = await Promise.all([
      fetchCachedRows(client),
      fetchOccurrences(client),
      fetchMorphemes(client),
    ])
    dataset = { cached, occurrences, morphemes }
    if (cachePath) writeFileSync(cachePath, JSON.stringify(dataset))
    process.stdout.write(`rows ${cached.length}, occurrences ${occurrences.length}, morphemes ${morphemes.length}\n`)
  }

  const byVerse = indexOccurrences(dataset.occurrences)
  const morphemesByOccurrence = new Map<string, MorphemeRow[]>()
  for (const morpheme of dataset.morphemes) {
    const list = morphemesByOccurrence.get(morpheme.occurrence_id)
    if (list) list.push(morpheme)
    else morphemesByOccurrence.set(morpheme.occurrence_id, [morpheme])
  }
  for (const list of morphemesByOccurrence.values()) {
    list.sort((left, right) => left.morpheme_index - right.morpheme_index)
  }

  const reports: RowReport[] = []
  const skipped: Array<{ id: string; reference: string; reason: string }> = []
  for (const row of dataset.cached) {
    const match = row.reference.match(/^(.+?)\s+(\d+):(\d+)$/)
    if (!match) {
      skipped.push({ id: row.id, reference: row.reference, reason: 'reference is not a passage coordinate' })
      continue
    }
    const book = normalizeBookName(match[1])
    const chapter = Number(match[2])
    const verse = Number(match[3])
    const mapped = storedOccurrenceCoordinates(book, chapter, verse, 'hebrew')
    if (mapped.unresolved) {
      skipped.push({ id: row.id, reference: row.reference, reason: 'English verse has no stored Hebrew verse' })
      continue
    }
    if (mapped.combined) {
      skipped.push({ id: row.id, reference: row.reference, reason: 'English verse prints more than one stored Hebrew verse' })
      continue
    }
    const oracleRows = lookupVerse(byVerse, book, mapped.chapter, mapped.verse)
    if (!oracleRows || oracleRows.length === 0) {
      skipped.push({ id: row.id, reference: row.reference, reason: 'no hebrew_occurrences rows' })
      continue
    }
    reports.push(classifyRow(row, oracleRows, morphemesByOccurrence))
  }

  const counts = tally(reports, (report) => report.classification)
  process.stdout.write(`\nclassified ${reports.length} rows, skipped ${skipped.length}\n`)
  for (const [cls, count] of counts) process.stdout.write(`  ${cls}: ${count}\n`)
  const affected = reports.filter((report) => report.classification === 'a' || report.classification === 'b' || report.classification === 'c')
  process.stdout.write(`affected (a+b+c): ${affected.length}\n`)

  const missingKinds = tally(
    affected.flatMap((report) => report.missing_units),
    (unit) => `${unit.kind}:${unit.person ?? '-'}:${unit.preposition ?? '-'}`,
  )
  process.stdout.write('missing morpheme kinds:\n')
  for (const [kind, count] of missingKinds.slice(0, 30)) process.stdout.write(`  ${kind.padEnd(36)} ${count}\n`)

  const unrendered = tally(
    affected.flatMap((report) => report.missing_units.filter((unit) => !unit.rendered)),
    (unit) => `${unit.kind}:${unit.person ?? '-'}:${unit.preposition ?? '-'}`,
  )
  process.stdout.write('unrendered morpheme kinds:\n')
  if (unrendered.length === 0) process.stdout.write('  none\n')
  for (const [kind, count] of unrendered.slice(0, 30)) process.stdout.write(`  ${kind.padEnd(36)} ${count}\n`)

  const hashCounts = tally(affected, (report) => (report.has_source_text_hash ? 'has sourceTextHash' : 'legacy (no hash)'))
  process.stdout.write('provenance of affected rows:\n')
  for (const [kind, count] of hashCounts) process.stdout.write(`  ${kind}: ${count}\n`)

  const classC = affected.filter((report) => report.classification === 'c')
  const cLocative = classC.filter((report) => {
    const material = report.missing_units.filter((unit) => !unit.rendered)
    return (
      material.length > 0 &&
      material.every(
        (unit) =>
          unit.kind === 'preposition_suffix' &&
          (unit.preposition === 'ב' || unit.preposition === 'מ') &&
          (unit.person ?? '').startsWith('Sp3'),
      )
    )
  })
  process.stdout.write(`class c: ${classC.length}; locative-only (redundant "in it/from it"): ${cLocative.length}; other material: ${classC.length - cLocative.length}\n`)

  const classB = affected.filter((report) => report.classification === 'b')
  const weakB = classB.filter((report) =>
    report.missing_units.some((unit) => !unit.evidence.includes('(object)')),
  )
  process.stdout.write(`class b: ${classB.length}; rendered only by a non-object construction: ${weakB.length}\n`)

  if (sample > 0) printExamples(affected, sample)

  const cSampleCount = Number(argvFlag('c-sample') ?? 0)
  if (cSampleCount > 0 && classC.length > 0) {
    const step = Math.max(1, Math.floor(classC.length / cSampleCount))
    process.stdout.write(`\nclass c sample (every ${step}th row):\n`)
    for (let index = 0; index < classC.length && index < cSampleCount * step; index += step) {
      const report = classC[index]
      process.stdout.write(`\n[C] ${report.reference} (${report.id})\n`)
      process.stdout.write(`stored: ${report.stored ?? ''}\n`)
      process.stdout.write(`oracle: ${report.oracle}\n`)
      process.stdout.write(`english: ${report.translation}\n`)
      process.stdout.write(
        `missing: ${report.missing_units
          .filter((unit) => !unit.rendered)
          .map((unit) => `${unit.surface} [${unit.kind} ${unit.person ?? '-'} ${unit.preposition ?? '-'}]`)
          .join(' | ')}\n`,
      )
    }
  }

  // Cosmetic-only rows: the stored text differs from the oracle but every
  // folded token is identical, so the difference can only be niqqud, maqqef,
  // slash placement or punctuation. There is no missing morpheme to translate.
  const cosmeticOnly = reports.filter(
    (report) => report.classification === 'skip' && report.stored !== report.oracle,
  )
  const alreadyIdentical = reports.filter(
    (report) => report.classification === 'skip' && report.stored === report.oracle,
  )
  const excluded = reports.filter((report) => report.classification === 'excluded')

  const liveGate = (subset: ReadonlyArray<RowReport>): number =>
    subset.filter(
      (report) => report.live_positions_complete && liveGateEligible(report.stored, report.oracle),
    ).length

  // A 30-row systematic sample of class (c), adjudicated by hand on
  // 2026-11-17. "material" = the English changes the proposition; "minor" =
  // a referent or dative is recoverable from context but is not written;
  // "complete" = an idiomatic recasting already carries the morpheme
  // (resumptive pronoun, named referent, gender-neutral pronoun), so this is a
  // false positive of the mechanical rule.
  const MANUAL_REVIEW: Record<string, 'material' | 'minor' | 'complete'> = {
    'Numbers 23:27': 'material',
    'Ezekiel 30:9': 'complete',
    '2 Samuel 18:20': 'minor',
    '2 Kings 9:1': 'minor',
    'Daniel 5:30': 'complete',
    '1 Samuel 30:26': 'minor',
    'Ezekiel 10:13': 'complete',
    'Psalms 35:8': 'complete',
    'Psalms 125:2': 'complete',
    'Psalms 122:8': 'minor',
    '2 Chronicles 10:3': 'complete',
    'Isaiah 44:1': 'complete',
    'Judges 8:2': 'material',
    'Exodus 35:10': 'minor',
    'Jeremiah 23:12': 'minor',
    'Exodus 37:27': 'minor',
    '2 Chronicles 23:3': 'minor',
    '2 Samuel 20:10': 'minor',
    'Malachi 3:23': 'minor',
    '2 Chronicles 13:21': 'complete',
    'Isaiah 45:24': 'complete',
    'Isaiah 30:22': 'minor',
    'Ezekiel 5:16': 'complete',
    'Leviticus 21:18': 'complete',
    'Isaiah 33:14': 'complete',
    'Exodus 13:8': 'minor',
    'Psalms 105:27': 'complete',
    '2 Chronicles 6:34': 'complete',
    '1 Samuel 12:12': 'minor',
    'Proverbs 18:16': 'complete',
  }
  const sampleStep = Math.max(1, Math.floor(classC.length / 30))
  const manualSample = classC
    .filter((_, index) => index % sampleStep === 0)
    .slice(0, 30)
    .map((report) => ({
      reference: report.reference,
      missing: report.missing_units.filter((unit) => !unit.rendered).map((unit) => unit.surface),
      english: report.translation,
      verdict: MANUAL_REVIEW[report.reference] ?? 'unreviewed',
    }))
  const manualCounts = tally(manualSample, (entry) => entry.verdict)
  const completeShare = (manualCounts.find(([key]) => key === 'complete')?.[1] ?? 0) / manualSample.length
  const estimatedTrueC = Math.round(classC.length * (1 - completeShare))
  const rate = 0.00227

  const payload = {
    audited_at: new Date().toISOString(),
    project_id: 'quxkresmbyfgfzaemadj',
    read_only: true,
    method: {
      oracle: 'public.hebrew_occurrences, ordered by word_index, with public.hebrew_occurrence_morphemes',
      alignment:
        'local token alignment; exact or clitic-sized affix pairs align; oracle-only tokens are admitted only when they are unlinked clitic occurrences (hebrew_word_id is null and every morpheme role is preposition/suffix_pronoun/conjunction/object_marker/particle); a non-affix substitution excludes the row',
      english_test:
        'a missing unit is rendered when the English carries the matching object pronoun, possessive determiner, locative, dative-of-possession construction, or a preposition followed by the pronoun within three words',
      scope_note:
        'class (a) is cosmetic only; class (b) is a missing clitic the English already renders; class (c) is a missing clitic the English does not render',
    },
    totals: {
      hebrew_rows: dataset.cached.length,
      classified: reports.length,
      skipped: skipped.length,
      affected: affected.length,
      counts: Object.fromEntries(counts),
      class_a_cosmetic: cosmeticOnly.length,
      already_identical: alreadyIdentical.length,
      excluded_lexical: excluded.length,
      class_c_locative_only: cLocative.length,
      class_c_other_material: classC.length - cLocative.length,
      class_b_weak_only: weakB.length,
    },
    live_read_path: {
      rule: 'oracle positions are a contiguous 1..N run, oracle token count >= stored token count, and every stored folded token is in the oracle folded multiset; a folded match is not rewritten',
      rows_the_route_will_rewrite:
        liveGate(classB) + liveGate(classC) + liveGate(excluded),
      class_b: liveGate(classB),
      class_c: liveGate(classC),
      excluded: liveGate(excluded),
      affected_positions_incomplete: affected.filter((report) => !report.live_positions_complete).length,
      already_match_no_rewrite: alreadyIdentical.length,
    },
    costs: {
      rate_usd_per_row: rate,
      class_b_source_only: 0,
      class_b_if_regenerated: Number((classB.length * rate).toFixed(5)),
      class_c_all: Number((classC.length * rate).toFixed(5)),
      class_c_estimated_true: Number((estimatedTrueC * rate).toFixed(5)),
      all_affected: Number((affected.length * rate).toFixed(5)),
      whole_hebrew_table: Number((reports.length * rate).toFixed(2)),
    },
    manual_review: {
      sample_size: manualSample.length,
      sample_step: sampleStep,
      counts: Object.fromEntries(manualCounts),
      estimated_true_class_c: estimatedTrueC,
      estimated_material_only: Math.round(
        classC.length * ((manualCounts.find(([key]) => key === 'material')?.[1] ?? 0) / manualSample.length),
      ),
      sample: manualSample,
    },
    provenance: Object.fromEntries(hashCounts),
    provenance_detail: {
      affected_with_source_text_hash: affected.filter((report) => report.has_source_text_hash).length,
      affected_with_verification: affected.filter((report) => report.has_verification).length,
      affected_with_derivation_marker: affected.filter((report) => report.has_derivation_marker).length,
      whole_table_with_source_text_hash: dataset.cached.filter((row) => {
        const metadata = row.metadata
        return !!metadata && typeof metadata === 'object' && typeof (metadata as Record<string, unknown>).sourceTextHash === 'string'
      }).length,
    },
    missing_morpheme_kinds: Object.fromEntries(missingKinds),
    unrendered_morpheme_kinds: Object.fromEntries(unrendered),
    skipped,
    // The 16,848 byte-identical rows and the 379 excluded rows are counted
    // above; retaining all of their alignments would make this file tens of
    // megabytes without adding evidence. Affected rows are kept in full
    // (minus the per-token alignment), plus the excluded references.
    rows: {
      // The full stored/oracle/English strings live in `cached_translations`
      // and are quoted in the companion markdown. Keeping them for all 4,409
      // rows would add megabytes without adding evidence, so the JSON is a
      // remediation index: the IDs to regenerate, why, and which morphemes.
      affected: affected.map((report) => ({
        id: report.id,
        reference: report.reference,
        classification: report.classification,
        reason: report.reason,
        stored_tokens: report.stored_tokens,
        oracle_tokens: report.oracle_tokens,
        missing_units: report.missing_units,
        missing_raw: report.missing_raw,
        live_positions_complete: report.live_positions_complete,
        has_source_text_hash: report.has_source_text_hash,
        has_verification: report.has_verification,
        has_derivation_marker: report.has_derivation_marker,
      })),
      excluded: excluded.map((report) => ({
        id: report.id,
        reference: report.reference,
        reason: report.reason,
      })),
      identical_count: alreadyIdentical.length,
      cosmetic_count: cosmeticOnly.length,
    },
  }
  const outPath = 'docs/audits/2026-11-17-hebrew-morpheme-source-assessment.json'
  writeFileSync(outPath, `${JSON.stringify(payload, null, 2)}\n`)
  process.stdout.write(`\nwrote ${outPath}\n`)
}

main().catch((error: unknown) => {
  process.stderr.write(`${error instanceof Error ? (error.stack ?? error.message) : String(error)}\n`)
  process.exitCode = 1
})
