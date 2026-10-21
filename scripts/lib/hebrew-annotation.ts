/**
 * Shared resolver for recovering the curated Hebrew annotation.
 *
 * WHY THIS MODULE EXISTS
 *
 * hebrew_occurrences holds 74 unpositioned legacy rows (word_index IS NULL).
 * They are the only copy of the curated annotation that the phase-1 import
 * carried: syntax_role and context_window on all 74, grammatical_analysis on
 * 33, semantic_tags on none. The WLC importer regenerates the words but never
 * writes syntax_role or grammatical_analysis, and the two staged migrations
 * (20261021140000 and 20261021150000) move the annotation onto positioned
 * twins and then DELETE the source rows. Once they run there is no copy left in
 * the database.
 *
 * The recovery source is git, not a file on disk: fb02517 contains
 * data/phase1/hebrew-occurrences.json with 41 curated entries, and every entry
 * carries book, chapter, verse, passage, form, strongs_number, position,
 * syntax_role, context_window and grammatical_analysis. That is richer than
 * what survived in the database, so it is a complete restore source. The file
 * was deleted from the working tree in 7ef6949 and must be read with
 * `git show`, not copied back into the repo.
 *
 * THE TWO TRAPS
 *
 * 1. `position` is not a 1-indexed word position. Genesis 15:6 says 6 for
 *    צְדָקָה, which is WLC token 5; Genesis 2:7 says 10 for נֶפֶשׁ, token 15;
 *    Genesis 1:26 says 7 for אָדָם, token 4. It is a curator guess, sometimes
 *    0-indexed, sometimes simply wrong. It is reported as corroboration only
 *    and never used to select a row.
 *
 * 2. Consonantal matching conflates homographs. מֶלֶךְ (melek, H4428) and
 *    מָלַךְ (malak, H4427) both reduce to מלך. Psalm 47:8 is English
 *    numbering: Hebrew 47:8 token 2 is מֶלֶךְ and מָלַךְ is Hebrew 47:9 token
 *    1. Stripping niqqud would resolve the entry to the wrong word with
 *    complete confidence. Comparison here therefore keeps vowel points,
 *    dagesh and the shin/sin dot, and drops only cantillation, meteg and the
 *    WLC morpheme slash.
 *
 * English/Hebrew versification is not applied by book. WLC ships VerseMap.xml;
 * the literal reference and its mapped reading are both searched, and the
 * entry resolves only if exactly one of them contains a vowel-identical form.
 * That is why Psalm 36:8 resolves at Hebrew 36:9 while Psalm 51:7 resolves at
 * the literal Hebrew 51:7 (the curated reference there is already Hebrew
 * numbering) without a blanket "+1 for Psalms".
 *
 * Nothing in this module touches a database.
 */
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'

import { WLC_BOOKS } from './scripture-text'
import { loadOrderedVerseWords, type OrderedVerseWithLemma } from './wlc-word-forms'

export const DEFAULT_REVISION = 'fb02517'
export const DEFAULT_JSON_PATH = 'data/phase1/hebrew-occurrences.json'
export const DEFAULT_WLC_DIR = '/tmp/wlc'

export interface CuratedEntry {
  strongs_number: string
  passage: string
  book: string
  chapter: number
  verse: number
  form: string
  position: number
  syntax_role: string | null
  context_window: string | null
  grammatical_analysis: Record<string, unknown> | null
}

export interface WlcWord {
  wordIndex: number
  wlcId: string
  form: string
  strongs: string | null
}

export interface WlcVerse {
  book: string
  chapter: number
  verse: number
  osisID: string
  words: WlcWord[]
}

export interface WlcCorpus {
  dir: string
  books: number
  verses: Map<string, WlcVerse>
  byOsis: Map<string, WlcVerse>
  /** KJV/English OSIS reference -> WLC OSIS reference, from VerseMap.xml. */
  englishToSource: Map<string, string>
}

export interface TargetWord {
  book: string
  chapter: number
  verse: number
  wordIndex: number
  form: string
  strongs: string | null
  osisID: string
  wlcId: string
}

export interface StrongsCheck {
  curated: string
  target: string | null
  agrees: boolean
  source: 'WLC lemma' | 'supplied current-state export'
}

export interface ResolvedEntry {
  status: 'resolved'
  entry: CuratedEntry
  target: TargetWord
  match: 'exact' | 'prefix'
  versification: string | null
  position: {
    value: number
    agrees: boolean
    note: string
  }
  strongsCheck: StrongsCheck
}

export interface AmbiguousEntry {
  status: 'ambiguous'
  entry: CuratedEntry
  reason: string
  nearMisses: string[]
}

export type EntryResolution = ResolvedEntry | AmbiguousEntry

const BOOK_NAMES = new Set(Object.values(WLC_BOOKS))
const BOOK_CODES: Record<string, string> = Object.fromEntries(
  Object.entries(WLC_BOOKS).map(([code, name]) => [name, code]),
)

/** Curated files use "Psalm"; hebrew_occurrences uses "Psalms". */
const BOOK_ALIASES: Record<string, string> = {
  Psalm: 'Psalms',
  'Song of Solomon': 'Song of Songs',
}

/**
 * Cantillation (U+0591-U+05AF), meteg (U+05BD), paseq/sof-pasuq, the masoretic
 * circle and geresh/gershayim are punctuation, not part of the word. Vowel
 * points (U+05B0-U+05BC), rafe, the shin/sin dot and qamats qatan are kept.
 */
const NON_VOWEL_MARKS = /[\u0591-\u05AF\u05BD\u05C0\u05C3\u05C6\u05F3\u05F4]/g

/** Vowels, dagesh and shin/sin dot removed; consonants only. Diagnostics only. */
const POINTS_AND_MARKS = /[\u0591-\u05C7]/g

/**
 * Compare curated against WLC morphemes. WLC writes proclitics as their own
 * morpheme (`וְ/רוּחַ`, `לְ/עָבְדָ֖/הּ`), so a curated form may omit every
 * leading proclitic. Nothing else may be dropped: removing a lexical prefix
 * would turn a different word into a match.
 */
const PROCLITICS = new Set(['ו', 'ב', 'ה', 'כ', 'ל', 'מ', 'ש'])

export function canonicalBookName(book: string): string | null {
  const trimmed = book.trim().replace(/\s+/g, ' ')
  const aliased = BOOK_ALIASES[trimmed] ?? trimmed
  return BOOK_NAMES.has(aliased) ? aliased : null
}

export function normalizeStrong(value: string | undefined | null): string | null {
  if (!value) return null
  const digits = value.match(/\d+/g)
  if (!digits || !digits.length) return null
  return `H${parseInt(digits[digits.length - 1], 10)}`
}

/** The curated JSON, read from git history so no copy lives in the repo. */
export function loadCuratedEntries(
  options: {
    revision?: string
    jsonPath?: string
    cwd?: string
  } = {},
): CuratedEntry[] {
  const revision = options.revision ?? DEFAULT_REVISION
  const jsonPath = options.jsonPath ?? DEFAULT_JSON_PATH
  const cwd = options.cwd ?? process.cwd()

  let raw: string
  try {
    raw = execFileSync('git', ['show', `${revision}:${jsonPath}`], {
      cwd,
      encoding: 'utf8',
      maxBuffer: 32 * 1024 * 1024,
    })
  } catch {
    throw new Error(
      `cannot read ${revision}:${jsonPath} from git. The curated annotation lives only in history; ` +
        'run this inside the repository with the object still present.',
    )
  }

  let parsed: unknown
  try {
    parsed = JSON.parse(raw)
  } catch {
    throw new Error(`${revision}:${jsonPath} is not valid JSON`)
  }
  if (!Array.isArray(parsed) || parsed.length === 0) {
    throw new Error(`${revision}:${jsonPath} did not contain a non-empty array`)
  }

  const required = [
    'strongs_number',
    'passage',
    'book',
    'chapter',
    'verse',
    'form',
    'position',
    'syntax_role',
    'context_window',
    'grammatical_analysis',
  ] as const
  const entries = parsed as CuratedEntry[]
  entries.forEach((entry, index) => {
    for (const field of required) {
      if (!(field in entry)) {
        throw new Error(
          `${revision}:${jsonPath} entry ${index} (${String(entry.passage ?? '?')}) has no field "${field}"`,
        )
      }
    }
    if (!Number.isInteger(entry.chapter) || !Number.isInteger(entry.verse)) {
      throw new Error(`${revision}:${jsonPath} entry ${index} has a non-integer chapter/verse`)
    }
    if (typeof entry.form !== 'string' || !entry.form.trim()) {
      throw new Error(`${revision}:${jsonPath} entry ${index} has an empty form`)
    }
  })
  return entries
}

/**
 * Every `<verse>` in every OSIS book, with words in document order so
 * word_index is 1-based into the same sequence the WLC importer stored.
 */
export function loadWlcCorpus(dir: string = DEFAULT_WLC_DIR): WlcCorpus {
  if (!existsSync(dir)) {
    throw new Error(
      `WLC corpus not found at ${dir}. It is required: matching is done against the pointed ` +
        'source text, never against the derived lexicon JSON. Mount the morphhb WLC there or pass --wlc=<dir>.',
    )
  }
  if (!statSync(dir).isDirectory()) throw new Error(`${dir} is not a directory`)

  const files = readdirSync(dir).filter((name) => name.endsWith('.xml') && name !== 'VerseMap.xml')
  if (!files.length) throw new Error(`no WLC XML books found in ${dir}`)

  const verses = new Map<string, WlcVerse>()
  const byOsis = new Map<string, WlcVerse>()
  let books = 0

  for (const file of files) {
    const code = file.replace(/\.xml$/, '')
    const book = WLC_BOOKS[code]
    if (!book) continue
    books += 1

    let parsed: OrderedVerseWithLemma[]
    try {
      parsed = loadOrderedVerseWords(readFileSync(join(dir, file), 'utf8'))
    } catch (error) {
      throw new Error(`failed to parse ${join(dir, file)}: ${(error as Error).message}`)
    }

    for (const verse of parsed) {
      const parts = verse.osisID.split('.')
      if (parts.length < 3) continue
      const chapter = Number(parts[1])
      const number = Number(parts[2])
      if (!Number.isFinite(chapter) || !Number.isFinite(number)) continue
      const words: WlcWord[] = verse.words.map((word, index) => ({
        wordIndex: index + 1,
        wlcId: word.wlcId,
        form: word.form,
        strongs: normalizeStrong(word.lemma),
      }))
      const record: WlcVerse = { book, chapter, verse: number, osisID: verse.osisID, words }
      verses.set(`${book}|${chapter}|${number}`, record)
      byOsis.set(verse.osisID, record)
    }
  }

  if (books < 39) {
    throw new Error(
      `WLC corpus at ${dir} exposed ${books} recognised books, expected 39. Refusing to guess from a partial corpus.`,
    )
  }

  return { dir, books, verses, byOsis, englishToSource: loadVerseMap(dir) }
}

/** KJV -> WLC verse map. Partial verses are skipped: they are not a whole-verse offset. */
function loadVerseMap(dir: string): Map<string, string> {
  const map = new Map<string, string>()
  const path = join(dir, 'VerseMap.xml')
  if (!existsSync(path)) return map
  const xml = readFileSync(path, 'utf8')
  for (const match of xml.matchAll(/<verse\b([^>]*)\/>/g)) {
    const attrs: Record<string, string> = {}
    for (const attr of match[1].matchAll(/([A-Za-z]+)="([^"]*)"/g)) attrs[attr[1]] = attr[2]
    if (!attrs.wlc || !attrs.kjv) continue
    if (attrs.type && attrs.type !== 'full') continue
    map.set(attrs.kjv, attrs.wlc)
  }
  return map
}

/**
 * NFD first: the same word can arrive with dagesh before or after holam
 * (U+05BC ccc 21, U+05B9 ccc 19). Canonical ordering makes the comparison
 * independent of which producer wrote it.
 */
export function vowelSensitiveKey(value: string): string {
  return value
    .normalize('NFD')
    .replace(NON_VOWEL_MARKS, '')
    .replace(/\//g, '')
    .replace(/\s+/g, '')
}

/** Consonants only. Used solely to explain a failed match, never to resolve one. */
export function consonantalKey(value: string): string {
  return value
    .normalize('NFD')
    .replace(POINTS_AND_MARKS, '')
    .replace(/\//g, '')
    .replace(/\s+/g, '')
}

function morphemeKeys(value: string): string[] {
  return value
    .split('/')
    .map(vowelSensitiveKey)
    .filter(Boolean)
}

/** `exact` means the whole token; `prefix` means only leading proclitics were dropped. */
export function matchVowelSensitive(curated: string, wlcForm: string): 'exact' | 'prefix' | null {
  const target = vowelSensitiveKey(curated)
  if (!target) return null
  const parts = morphemeKeys(wlcForm)
  if (!parts.length) return null
  if (parts.join('') === target) return 'exact'
  for (let dropped = 1; dropped < parts.length; dropped += 1) {
    if (!parts.slice(0, dropped).every((part) => PROCLITICS.has(consonantalKey(part)))) return null
    if (parts.slice(dropped).join('') === target) return 'prefix'
  }
  return null
}

function describeReference(book: string, chapter: number, verse: number): string {
  return `${book} ${chapter}:${verse}`
}

export function resolveEntry(entry: CuratedEntry, corpus: WlcCorpus): EntryResolution {
  const book = canonicalBookName(entry.book)
  if (!book) {
    return {
      status: 'ambiguous',
      entry,
      reason: `unknown book "${entry.book}"`,
      nearMisses: [],
    }
  }
  const code = BOOK_CODES[book]
  const literalOsis = `${code}.${entry.chapter}.${entry.verse}`
  const mappedOsis = corpus.englishToSource.get(literalOsis)
  const candidates = mappedOsis && mappedOsis !== literalOsis ? [literalOsis, mappedOsis] : [literalOsis]

  const hits: { target: TargetWord; match: 'exact' | 'prefix'; osisID: string }[] = []
  const present: string[] = []
  const nearMisses: string[] = []

  for (const osisID of candidates) {
    const verse = corpus.byOsis.get(osisID)
    if (!verse) continue
    present.push(osisID)
    for (const word of verse.words) {
      const match = matchVowelSensitive(entry.form, word.form)
      if (match) {
        hits.push({
          match,
          osisID,
          target: {
            book: verse.book,
            chapter: verse.chapter,
            verse: verse.verse,
            wordIndex: word.wordIndex,
            form: word.form,
            strongs: word.strongs,
            osisID: verse.osisID,
            wlcId: word.wlcId,
          },
        })
      }
    }
  }

  if (hits.length === 0) {
    const curatedConsonants = consonantalKey(entry.form)
    for (const osisID of present) {
      const verse = corpus.byOsis.get(osisID)!
      for (const word of verse.words) {
        const consonants = consonantalKey(word.form)
        if (
          consonants.length >= 2 &&
          curatedConsonants.length >= 2 &&
          (consonants.endsWith(curatedConsonants) || curatedConsonants.endsWith(consonants))
        ) {
          nearMisses.push(
            `${osisID}#${word.wordIndex} ${word.form}${word.strongs ? ` (${word.strongs})` : ''}`,
          )
        }
      }
    }
    const why =
      present.length === 0
        ? `no WLC verse for ${candidates.join(' or ')}`
        : `no vowel-identical form for ${entry.form} in ${present.join(' or ')}`
    return {
      status: 'ambiguous',
      entry,
      reason: why,
      nearMisses: [...new Set(nearMisses)],
    }
  }

  if (hits.length > 1) {
    return {
      status: 'ambiguous',
      entry,
      reason: `${hits.length} vowel-identical candidates: ${hits
        .map((hit) => `${hit.osisID}#${hit.target.wordIndex} ${hit.target.form}`)
        .join(', ')}`,
      nearMisses: hits.map(
        (hit) =>
          `${hit.osisID}#${hit.target.wordIndex} ${hit.target.form}${hit.target.strongs ? ` (${hit.target.strongs})` : ''}`,
      ),
    }
  }

  const hit = hits[0]
  const versification =
    hit.osisID === literalOsis
      ? null
      : `curated reference is English numbering: ${literalOsis} -> WLC ${hit.osisID} ` +
        `(${describeReference(hit.target.book, hit.target.chapter, hit.target.verse)})`

  return {
    status: 'resolved',
    entry,
    target: hit.target,
    match: hit.match,
    versification,
    position: {
      value: entry.position,
      agrees: entry.position === hit.target.wordIndex,
      note:
        entry.position === hit.target.wordIndex
          ? `curated position ${entry.position} corroborates word_index ${hit.target.wordIndex}`
          : `curated position ${entry.position} disagrees with word_index ${hit.target.wordIndex}; position ignored`,
    },
    strongsCheck: {
      curated: entry.strongs_number,
      target: hit.target.strongs,
      agrees: hit.target.strongs === entry.strongs_number,
      source: 'WLC lemma',
    },
  }
}

export function resolveAll(entries: CuratedEntry[], corpus: WlcCorpus): EntryResolution[] {
  return entries.map((entry) => resolveEntry(entry, corpus))
}
