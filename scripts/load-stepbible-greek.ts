/**
 * Replace greek_occurrences with one token per row from STEPBible TAGNT.
 *
 * The files stay on GitHub (CC BY 4.0). This script downloads them and does
 * not commit them. Source: https://github.com/STEPBible/STEPBible-Data
 *
 *   npx tsx scripts/load-stepbible-greek.ts --check
 *   npx tsx scripts/load-stepbible-greek.ts
 */
import { execSync } from 'node:child_process'
import { createWriteStream } from 'node:fs'
import { mkdir, readFile, stat } from 'node:fs/promises'
import { Readable } from 'node:stream'
import { pipeline } from 'node:stream/promises'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { readFileSync } from 'node:fs'
import { isTrOnlyVerseStream } from './lib/textus-receptus'

const FILES = [
  'TAGNT Mat-Jhn - Translators Amalgamated Greek NT - STEPBible.org CC-BY.txt',
  'TAGNT Act-Rev - Translators Amalgamated Greek NT - STEPBible.org CC-BY.txt',
]
const RAW_BASE = 'https://raw.githubusercontent.com/STEPBible/STEPBible-Data/master/Translators%20Amalgamated%20OT%2BNT'
const CACHE = new URL('../data/stepbible/', import.meta.url)

const BOOKS: Record<string, string> = {
  Mat: 'Matthew', Mrk: 'Mark', Luk: 'Luke', Jhn: 'John', Act: 'Acts', Rom: 'Romans',
  '1Co': '1 Corinthians', '2Co': '2 Corinthians', Gal: 'Galatians', Eph: 'Ephesians',
  Php: 'Philippians', Col: 'Colossians', '1Th': '1 Thessalonians', '2Th': '2 Thessalonians',
  '1Ti': '1 Timothy', '2Ti': '2 Timothy', Tit: 'Titus', Phm: 'Philemon', Heb: 'Hebrews',
  Jas: 'James', '1Pe': '1 Peter', '2Pe': '2 Peter', '1Jn': '1 John', '2Jn': '2 John',
  '3Jn': '3 John', Jud: 'Jude', Rev: 'Revelation',
}

/** An alternative reading printed at the same `#position`, with its editions. */
export interface TokenVariant {
  form: string
  /** Edition names from the variant's `in:` column, e.g. NA28, TR, Byz. */
  editions: string[]
}

export interface Token {
  book: string
  chapter: number
  verse: number
  position: number
  form: string
  strongs: string
  lemma: string
  morph: string
  nestle: boolean
  /**
   * Editions that print this headword at this position (`NA28+NA27+TR+Byz`…).
   * TAGNT's amalgamated `#position` stream is a union: a position may be filled
   * only by TR/Byz. This column is what lets the fidelity gate rebuild a single
   * edition's text instead of treating the union as one manuscript.
   */
  editions: string[]
  /** Readings other editions print at this position, from the variants column. */
  variants: TokenVariant[]
}

/**
 * TAGNT marks edition variants with `«n`/`»n` (a reading number within that
 * edition). The edition name is the part before the marker.
 */
function editionName(raw: string): string {
  return raw.replace(/[«»].*$/, '').trim()
}

export function editionNames(cell: string): string[] {
  return cell.split('+').map(editionName).filter(Boolean)
}

/**
 * The variants column lists one or more readings separated by `¦`, each shaped
 * `Greek (marker=translit) gloss - G####=grammar in: EDITION+EDITION`. Only the
 * Greek and the edition list matter here: they say which edition reads what.
 */
export function parseVariants(cell: string): TokenVariant[] {
  const variants: TokenVariant[] = []
  for (const chunk of cell.split('¦')) {
    const text = chunk.trim()
    if (!text) continue
    const at = text.lastIndexOf('in:')
    if (at < 0) continue
    const form = greekForm(text.split(' (')[0])
    if (!form) continue
    const editions = editionNames(text.slice(at + 3))
    if (editions.length) variants.push({ form, editions })
  }
  return variants
}

export function loadEnv() {
  for (const line of readFileSync(new URL('../.env.local', import.meta.url), 'utf8').split('\n')) {
    const match = line.match(/^([A-Z0-9_]+)=(.*)$/)
    if (!match || process.env[match[1]]) continue
    process.env[match[1]] = match[2].replace(/^['"]|['"]$/g, '')
  }
}

function inNestle(type: string): boolean {
  return /n/i.test(type.replace(/\([^)]*\)/g, ''))
}

function inNA28(editions: string): boolean {
  return editions.split('+').some((edition) => edition.trim() === 'NA28')
}

function simpleStrongs(raw: string): string | null {
  const match = raw.trim().match(/^([GH])0*(\d+)/i)
  if (!match) return null
  return `${match[1].toUpperCase()}${Number(match[2])}`
}

function greekForm(cell: string): string {
  return cell.split(' (')[0].replace(/[.,;:··]+$/u, '').trim()
}

/**
 * A TAGNT word line is `<Book>.<Chapter>.<Verse>[<alternates>]#<Position>=<type>`,
 * where `<alternates>` is zero or more bracketed references for other editions'
 * versification: `[ ]` for the KJV, `( )` for the NA editions, `{ }` for others
 * (see the "Reference:" header line in each TAGNT file). For example
 * `Act.19.41(19.40)` is Acts 19:41 in STEPBible's primary (NRSV-based)
 * numbering, and NRSV itself prints it as 19:40.
 *
 * The LEADING chapter.verse is always the primary reference and is the only
 * number this corpus keys on. The parenthesised/bracketed number is the
 * alternate versification of another edition; it is metadata, never a key.
 * Keying on it would file Acts 19:41 as Acts 19:40 and collide with the real
 * 19:40, which is why the loader strips the suffix and keeps the leading pair.
 */
const WORD_LINE = /^([1-3]?[A-Za-z]+)\.(\d+)\.(\d+)((?:\([^()]*\)|\[[^\[\]]*\]|\{[^{}]*\})*)#(\d+)=(.+)$/
const ALTERNATE = /^(?:\((\d+)\.(\d+)\)|\[(\d+)\.(\d+)\]|\{(\d+)\.(\d+)\})$/
const SUFFIX = /[(\[{][^)\]}]*[)\]}]/g

/**
 * Every TAGNT word line becomes a token. The `#<position>` numbering is shared
 * across the editions TAGNT amalgamates, so a position attested only by TR/Byz
 * still occupies a slot in the verse's sequence. Dropping those lines (the old
 * `!nestle && !inNA28` filter) left permanent holes in `greek_occurrences`:
 * Acts 10:1 lost ἦν at position 4, Acts 19:30 lost Τοῦ at position 1, Acts 2:31
 * lost ἡ ψυχὴ αὐτοῦ at 11-13, and 3,862 tokens went missing in all. Keep one
 * token per position and let `resolveCollisions` pick the reading when editions
 * share a slot.
 */
export function parseFile(text: string): {
  tokens: Token[]
  editionOnly: number
  unknownBooks: string[]
  unparsed: string[]
  unusable: string[]
} {
  const tokens: Token[] = []
  const unknown = new Set<string>()
  const unparsed: string[] = []
  const unusable: string[] = []
  let editionOnly = 0
  for (const line of text.split('\n')) {
    const parts = line.split('\t')
    const head = parts[0] || ''
    const match = head.match(WORD_LINE)
    // Every TAGNT word line carries `#<position>=`. A line shaped like one that
    // does not parse must not be skipped silently: that is how the Acts 19:41
    // tokens disappeared. Collect it and fail loudly below.
    if (!match) {
      if (/#\d+=/.test(head)) unparsed.push(head)
      continue
    }
    const [, code, chapter, verse, suffixes, position, type] = match
    if (suffixes && !(suffixes.match(SUFFIX) || []).every((alternate) => ALTERNATE.test(alternate))) {
      unparsed.push(head)
      continue
    }
    // Nestle/NA28 is the preferred reading when two editions share a position.
    // `inNestle` reads the type column (`N`, `N(k)O`, …); `inNA28` reads the
    // editions column, where a variant is tagged only by the NA editions.
    const nestle = inNestle(type) || inNA28(parts[5] || '')
    if (!nestle) editionOnly += 1
    const book = BOOKS[code]
    if (!book) {
      unknown.add(code)
      continue
    }
    const form = greekForm(parts[1] || '')
    const grammar = parts[3] || ''
    const dictionary = parts[4] || ''
    const strongs = simpleStrongs(parts[11] || '') || simpleStrongs(grammar.split('=')[0] || '')
    const morph = grammar.includes('=') ? grammar.slice(grammar.indexOf('=') + 1) : ''
    const lemma = dictionary.split('=')[0]?.split(',')[0]?.trim() || ''
    // A line with no form or no Strong's number would leave the same kind of
    // hole, so it is collected and fails loudly instead of being dropped.
    if (!form || !strongs) {
      unusable.push(head)
      continue
    }
    tokens.push({
      book,
      chapter: Number(chapter),
      verse: Number(verse),
      position: Number(position),
      form,
      strongs,
      lemma,
      morph,
      nestle,
      editions: editionNames(parts[5] || ''),
      variants: parseVariants(parts[6] || ''),
    })
  }
  return { tokens, editionOnly, unknownBooks: [...unknown], unparsed, unusable }
}

export function resolveCollisions(tokens: Token[]): Token[] {
  const kept = new Map<string, Token>()
  for (const token of tokens) {
    const key = `${token.book}|${token.chapter}|${token.verse}|${token.position}`
    const current = kept.get(key)
    if (!current || (token.nestle && !current.nestle)) kept.set(key, token)
  }
  return [...kept.values()]
}

function foldLemma(value: string): string {
  return value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/ς/g, 'σ')
}

export async function download(): Promise<string[]> {
  await mkdir(CACHE, { recursive: true })
  const paths: string[] = []
  for (const name of FILES) {
    const path = fileURLToPath(new URL(name, CACHE))
    paths.push(path)
    const existing = await stat(path).catch(() => null)
    if (existing && existing.size > 1_000_000) continue
    const response = await fetch(`${RAW_BASE}/${encodeURIComponent(name)}`)
    if (!response.ok || !response.body) throw new Error(`Download failed for ${name}: ${response.status}`)
    await pipeline(Readable.fromWeb(response.body as import('stream/web').ReadableStream), createWriteStream(path))
  }
  return paths
}

function managementToken(): string {
  const raw = execSync('security find-generic-password -s "Supabase CLI" -a supabase -w', { encoding: 'utf8' }).trim()
  const encoded = raw.startsWith('go-keyring-base64:') ? raw.slice('go-keyring-base64:'.length) : raw
  return Buffer.from(encoded, 'base64').toString('utf8')
}

async function execSql(projectRef: string, token: string, query: string) {
  const response = await fetch(`https://api.supabase.com/v1/projects/${projectRef}/database/query`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ query }),
  })
  const body = await response.text()
  if (!response.ok) throw new Error(`SQL ${response.status}: ${body.slice(0, 500)}`)
}

export async function wordIds(db: SupabaseClient): Promise<{ ids: Map<string, string>; lemmas: Map<string, Array<{ id: string; strongs: string }>> }> {
  const ids = new Map<string, string>()
  const lemmas = new Map<string, Array<{ id: string; strongs: string }>>()
  for (let from = 0; from < 20000; from += 1000) {
    const { data, error } = await db.from('greek_words').select('id, strongs_number, lemma').range(from, from + 999)
    if (error) throw new Error(error.message)
    if (!data || data.length === 0) break
    for (const row of data) {
      const strongs = String(row.strongs_number)
      const id = String(row.id)
      ids.set(strongs, id)
      const key = foldLemma(String(row.lemma || ''))
      if (!key) continue
      const list = lemmas.get(key) || []
      list.push({ id, strongs })
      lemmas.set(key, list)
    }
    if (data.length < 1000) break
  }
  return { ids, lemmas }
}

export function linkToken(token: Pick<Token, 'strongs' | 'lemma'>, ids: Map<string, string>, lemmas: Map<string, Array<{ id: string; strongs: string }>>): { id: string | null; strongs: string } {
  const direct = ids.get(token.strongs)
  if (direct) return { id: direct, strongs: token.strongs }
  const matches = lemmas.get(foldLemma(token.lemma)) || []
  const standard = matches
    .map((match) => ({ ...match, number: Number(match.strongs.replace(/\D/g, '')) }))
    .filter((match) => match.number > 0 && match.number <= 5624)
    .sort((a, b) => a.number - b.number)
  const chosen = standard[0]
  if (!chosen) return { id: null, strongs: token.strongs }
  return { id: chosen.id, strongs: chosen.strongs }
}

async function fixStrayPsalmRows(db: SupabaseClient) {
  const { data, error } = await db.from('hebrew_occurrences').select('id, chapter, verse, form').eq('book', 'Psalm')
  if (error) throw new Error(error.message)
  let removed = 0
  let renamed = 0
  for (const row of data || []) {
    const { data: present, error: presentError } = await db
      .from('hebrew_occurrences')
      .select('id')
      .eq('book', 'Psalms')
      .eq('chapter', row.chapter)
      .eq('verse', row.verse)
      .eq('form', row.form)
      .limit(1)
    if (presentError) throw new Error(presentError.message)
    if (present && present.length > 0) {
      const { error: deleteError } = await db.from('hebrew_occurrences').delete().eq('id', row.id)
      if (deleteError) throw new Error(deleteError.message)
      removed += 1
    } else {
      const { error: updateError } = await db.from('hebrew_occurrences').update({ book: 'Psalms' }).eq('id', row.id)
      if (updateError) throw new Error(updateError.message)
      renamed += 1
    }
  }
  console.log(`Psalm book name: removed ${removed} duplicate rows, renamed ${renamed}`)
}

async function main() {
  loadEnv()
  const checkOnly = process.argv.includes('--check')
  const paths = await download()
  const parsed = []
  for (const path of paths) parsed.push(parseFile(await readFile(path, 'utf8')))
  const editionOnly = parsed.reduce((sum, file) => sum + file.editionOnly, 0)
  const unknown = [...new Set(parsed.flatMap((file) => file.unknownBooks))]
  const unparsed = [...new Set(parsed.flatMap((file) => file.unparsed))]
  if (unparsed.length > 0) {
    throw new Error(
      `Unparsed TAGNT reference${unparsed.length === 1 ? '' : 's'} (${unparsed.length}). ` +
        `Every word line must be accounted for; refusing to continue so no token disappears silently:\n  ${unparsed
          .slice(0, 25)
          .join('\n  ')}${unparsed.length > 25 ? `\n  … and ${unparsed.length - 25} more` : ''}`,
    )
  }
  const unusable = [...new Set(parsed.flatMap((file) => file.unusable))]
  if (unusable.length > 0) {
    throw new Error(
      `TAGNT word line${unusable.length === 1 ? '' : 's'} without a form or Strong's number (${unusable.length}). ` +
        `Skipping one would leave a hole in the verse's position sequence:\n  ${unusable.slice(0, 25).join('\n  ')}`,
    )
  }
  const tokens = resolveCollisions(parsed.flatMap((file) => file.tokens))
  const dropped = parsed.reduce((sum, file) => sum + file.tokens.length, 0) - tokens.length

  const john = tokens
    .filter((token) => token.book === 'John' && token.chapter === 1 && token.verse === 1)
    .sort((a, b) => a.position - b.position)
  const articles = john.filter((token) => token.form.normalize('NFC') === 'ὁ'.normalize('NFC') || token.form === 'ὁ')
  const books = new Set(tokens.map((token) => token.book))
  const coverage = ['Mark', 'Luke', 'Ephesians', 'Jude'].map((book) => {
    const rows = tokens.filter((token) => token.book === book)
    const chapters = new Set(rows.map((token) => token.chapter))
    return `${book} chapters ${[...chapters].sort((a, b) => a - b).length} tokens ${rows.length}`
  })
  console.log(
    `Tokens ${tokens.length} (${editionOnly} attested only by a non-Nestle edition, kept), position collisions kept Nestle ${dropped}`,
  )
  console.log(coverage.join('\n'))
  const mark16 = tokens.filter((token) => token.book === 'Mark' && token.chapter === 16).map((token) => token.verse)
  console.log(`Mark 16 verses ${mark16.length ? Math.min(...mark16) : 0}-${mark16.length ? Math.max(...mark16) : 0}`)
  console.log('John 1:1', john.map((token) => `${token.position}:${token.form}/${token.strongs}`).join(' '))
  if (unknown.length > 0) throw new Error(`Unknown book codes: ${unknown.join(', ')}`)
  if (books.size !== 27) throw new Error(`Expected 27 books, found ${books.size}`)
  if (!articles.length || articles.some((token) => token.strongs !== 'G3588')) {
    throw new Error(`John 1:1 article is not G3588: ${articles.map((token) => token.strongs).join(',')}`)
  }
  if (checkOnly) return

  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) throw new Error('Supabase service role is not configured')
  const db = createClient(url, key, { auth: { persistSession: false } })
  const { ids, lemmas } = await wordIds(db)
  const linked = new Map<string, { id: string | null; strongs: string }>()
  const missing = new Map<string, number>()
  for (const token of tokens) {
    const key = `${token.book}|${token.chapter}|${token.verse}|${token.position}`
    const match = linkToken(token, ids, lemmas)
    linked.set(key, match)
    if (!match.id) missing.set(token.strongs, (missing.get(token.strongs) || 0) + 1)
  }
  const missingTokens = [...missing.values()].reduce((sum, count) => sum + count, 0)
  console.log(`Strong's numbers not in the lexicon: ${missing.size} numbers, ${missingTokens} tokens`)
  if (missingTokens / tokens.length > 0.02) {
    throw new Error('Too many tokens do not match a lexicon headword. Nothing was replaced.')
  }

  await fixStrayPsalmRows(db)

  const projectRef = new URL(url).hostname.split('.')[0]
  const token = managementToken()
  console.log('Replacing greek_occurrences')
  await execSql(projectRef, token, `
    alter table greek_occurrences drop constraint if exists greek_occurrences_strongs_book_chapter_verse_key;
    drop index if exists greek_occurrences_verse_position_key;
    truncate table greek_occurrences;
  `)

  const byVerse = new Map<string, Token[]>()
  for (const token of tokens) {
    const key = `${token.book}|${token.chapter}|${token.verse}`
    const list = byVerse.get(key) || []
    list.push(token)
    byVerse.set(key, list)
  }
  const context = new Map<string, string>()
  for (const [key, verse] of byVerse) {
    context.set(key, verse.sort((a, b) => a.position - b.position).map((token) => token.form).join(' '))
  }

  // A verse whose whole stream is non-Nestle is a verse no critical edition
  // prints: exactly the sixteen KJV-only verses. Tag it `tr` so a reload cannot
  // silently relabel Textus Receptus text as critical text; the column is added
  // by 20261025130000_greek_occurrences_text_base.sql.
  const trOnlyVerses = new Set(
    [...byVerse.entries()]
      .filter(([, verseTokens]) => isTrOnlyVerseStream(verseTokens))
      .map(([key]) => key),
  )
  console.log(
    `Textus Receptus-only verses: ${trOnlyVerses.size} (${[...trOnlyVerses].join(', ')})`,
  )

  const rows = tokens.map((token) => {
    const match = linked.get(`${token.book}|${token.chapter}|${token.verse}|${token.position}`)
    return {
      greek_word_id: match?.id || null,
      passage: `${token.book} ${token.chapter}:${token.verse}`,
      book: token.book,
      chapter: token.chapter,
      verse: token.verse,
      form: token.form,
      position: token.position,
      strongs_number: match?.strongs || token.strongs,
      morphological_code: token.morph || null,
      verse_text: token.form,
      context_window: context.get(`${token.book}|${token.chapter}|${token.verse}`) || token.form,
      text_base: trOnlyVerses.has(`${token.book}|${token.chapter}|${token.verse}`) ? 'tr' : 'na',
    }
  })

  const batchSize = 400
  for (let index = 0; index < rows.length; index += batchSize) {
    const batch = rows.slice(index, index + batchSize)
    const { error } = await db.from('greek_occurrences').insert(batch)
    if (error) throw new Error(`Insert at ${index}: ${error.message}`)
    if (index % 8000 === 0) console.log(`Inserted ${Math.min(index + batch.length, rows.length)} / ${rows.length}`)
  }

  await execSql(projectRef, token, `
    create unique index if not exists greek_occurrences_verse_position_key
      on greek_occurrences (book, chapter, verse, position);
    update greek_words g
    set frequency = sub.n
    from (
      select strongs_number, count(*)::int as n
      from greek_occurrences
      where strongs_number is not null
      group by strongs_number
    ) sub
    where g.strongs_number = sub.strongs_number;
    update greek_words g
    set frequency = 0
    where not exists (
      select 1 from greek_occurrences o where o.strongs_number = g.strongs_number
    );
  `)

  const { data: check, error: checkError } = await db
    .from('greek_occurrences')
    .select('position, form, strongs_number')
    .eq('book', 'John')
    .eq('chapter', 1)
    .eq('verse', 1)
    .order('position', { ascending: true })
  if (checkError) throw new Error(checkError.message)
  console.log('Stored John 1:1', (check || []).map((row) => `${row.position}:${row.form}/${row.strongs_number}`).join(' '))
  const { count } = await db.from('greek_occurrences').select('id', { count: 'exact', head: true }).eq('strongs_number', 'G3588')
  const { count: wrong } = await db.from('greek_occurrences').select('id', { count: 'exact', head: true }).eq('strongs_number', 'G3801')
  console.log(`G3588 rows ${count}, G3801 rows ${wrong}`)
}

// Keep the parsing helpers importable (the repair script reuses parseFile) while
// still running the loader when this file is executed directly.
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().then(() => process.exit(0)).catch((error) => {
    console.error(error instanceof Error ? error.message : error)
    process.exit(1)
  })
}
