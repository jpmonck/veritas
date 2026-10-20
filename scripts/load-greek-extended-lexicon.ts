/**
 * Fill the greek_words gap for extended STEPBible TAGNT numbers, then link
 * the orphaned greek_occurrences rows.
 *
 * Source data is the cached TAGNT files in data/stepbible/ (CC BY 4.0,
 * STEPBible.org). This script reads them only; it never redistributes them.
 *
 *   npx tsx scripts/load-greek-extended-lexicon.ts           # dry run
 *   npx tsx scripts/load-greek-extended-lexicon.ts --apply   # write
 *
 * It only INSERTs missing greek_words rows (ON CONFLICT DO NOTHING) and only
 * UPDATEs greek_occurrences rows whose greek_word_id is null.
 */
import { execSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const FILES = [
  'TAGNT Mat-Jhn - Translators Amalgamated Greek NT - STEPBible.org CC-BY.txt',
  'TAGNT Act-Rev - Translators Amalgamated Greek NT - STEPBible.org CC-BY.txt',
]
const DATA_DIR = fileURLToPath(new URL('../data/stepbible/', import.meta.url))

interface OccurrenceRow {
  id: string
  strongs_number: string
  passage: string
  book: string
  chapter: number
  verse: number
  form: string
  position: number | null
}

interface LexiconRow {
  strongs_number: string
  lemma: string
  transliteration: string | null
  definition: string
  part_of_speech: string | null
  frequency: number
}

function loadEnv() {
  for (const line of readFileSync(new URL('../.env.local', import.meta.url), 'utf8').split('\n')) {
    const match = line.match(/^([A-Z0-9_]+)=(.*)$/)
    if (!match || process.env[match[1]]) continue
    process.env[match[1]] = match[2].replace(/^['"]|['"]$/g, '')
  }
}

function config() {
  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) throw new Error('Supabase URL or service role key is missing from .env.local')
  return { url, key, projectRef: new URL(url).hostname.split('.')[0] }
}

function headers(key: string) {
  return { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' }
}

async function restGet<T>(url: string, key: string, path: string): Promise<T[]> {
  const response = await fetch(`${url}/rest/v1/${path}`, { headers: headers(key) })
  const text = await response.text()
  if (!response.ok) throw new Error(`GET ${path.split('?')[0]} -> ${response.status}: ${text.slice(0, 300)}`)
  return JSON.parse(text) as T[]
}

async function restCount(url: string, key: string, path: string): Promise<number> {
  const response = await fetch(`${url}/rest/v1/${path}`, {
    headers: { ...headers(key), Prefer: 'count=exact', Range: '0-0' },
  })
  if (!response.ok) {
    const text = await response.text()
    throw new Error(`COUNT ${path} -> ${response.status}: ${text.slice(0, 300)}`)
  }
  const range = response.headers.get('content-range') || '*/0'
  return Number(range.split('/')[1])
}

async function allGreekWords(url: string, key: string) {
  const rows: Array<{ strongs_number: string; lemma: string; definition: string; frequency: number }> = []
  for (let offset = 0; ; offset += 1000) {
    const page = await restGet<{ strongs_number: string; lemma: string; definition: string; frequency: number }>(
      url,
      key,
      `greek_words?select=strongs_number,lemma,definition,frequency&order=strongs_number&limit=1000&offset=${offset}`,
    )
    rows.push(...page)
    if (page.length < 1000) break
  }
  return rows
}

function simpleStrongs(raw: string): string | null {
  const match = raw.trim().match(/^([GH])0*(\d+)/i)
  if (!match) return null
  return `${match[1].toUpperCase()}${Number(match[2])}`
}

function clean(value: string): string {
  return value.replace(/\s+/g, ' ').trim().replace(/[.,;:··]+$/u, '').trim()
}

const TRANSLIT: Record<string, string> = {
  α: 'a', β: 'b', γ: 'g', δ: 'd', ε: 'e', ζ: 'z', η: 'ē', θ: 'th', ι: 'i', κ: 'k', λ: 'l',
  μ: 'm', ν: 'n', ξ: 'x', ο: 'o', π: 'p', ρ: 'r', σ: 's', ς: 's', τ: 't', υ: 'y', φ: 'ph',
  χ: 'ch', ψ: 'ps', ω: 'ō',
}
const DIGRAPHS: Array<[string, string]> = [
  ['ου', 'ou'], ['αι', 'ai'], ['ει', 'ei'], ['οι', 'oi'], ['υι', 'ui'],
  ['αυ', 'au'], ['ευ', 'eu'], ['ηυ', 'ēu'], ['γγ', 'ng'], ['γκ', 'nk'], ['γξ', 'nx'], ['γχ', 'nch'],
]

/** Transliterate the lemma (not the inflected form) in the same style as greek_words. */
function transliterate(lemma: string): string {
  const original = lemma.trim()
  let nfd = original.normalize('NFD')
  const rough = nfd.includes('\u0314')
  nfd = nfd.replace(/\p{M}/gu, '')
  let text = nfd.toLowerCase()
  for (const [greek, latin] of DIGRAPHS) text = text.split(greek).join(latin)
  let out = ''
  for (const ch of text) out += TRANSLIT[ch] ?? ch
  if (rough) {
    if (out.startsWith('r')) out = `rh${out.slice(1)}`
    else if (/^[aeiouyēō]/.test(out)) out = `h${out}`
  }
  return /^\p{Lu}/u.test(original[0] || '') ? out.charAt(0).toUpperCase() + out.slice(1) : out
}

const POS: Record<string, string> = {
  N: 'noun',
  V: 'verb',
  A: 'adjective',
  ADV: 'adverb',
  PREP: 'preposition',
  CONJ: 'conjunction',
  COND: 'conjunction',
  PRT: 'particle',
  INJ: 'interjection',
  T: 'article',
  P: 'pronoun',
  D: 'pronoun',
  R: 'pronoun',
  C: 'pronoun',
  F: 'pronoun',
  I: 'pronoun',
  K: 'pronoun',
  Q: 'pronoun',
  S: 'pronoun',
  X: 'pronoun',
}

interface TagntEntry {
  lemma: string
  transliteration: string | null
  gloss: string
  partOfSpeech: string | null
}

function parseTagnt(): Map<string, TagntEntry> {
  const entries = new Map<string, TagntEntry>()
  // TAGNT gives a parsing code for every occurrence, not for the lemma. A headword
  // can appear as more than one class (e.g. a participle beside a finite verb), so
  // collect the codes and take the class that dominates the occurrences.
  const posCounts = new Map<string, Map<string, number>>()
  for (const name of FILES) {
    const text = readFileSync(`${DATA_DIR}${name}`, 'utf8')
    for (const line of text.split('\n')) {
      const parts = line.split('\t')
      // Tolerate the alternate-versification suffixes STEPBible appends, e.g.
      // `Act.19.41(19.40)`, `2Co.13.13[13.14]` and `Rom.16.25{14.24}`. The
      // leading chapter.verse is the primary reference; the suffix is only
      // another edition's numbering and is ignored here.
      if (!/^[1-3]?[A-Za-z]+\.\d+\.\d+(?:\([^()]*\)|\[[^\[\]]*\]|\{[^{}]*\})*#\d+=/.test(parts[0] || '')) continue
      const grammar = parts[3] || ''
      const number = simpleStrongs(parts[11] || '') || simpleStrongs(grammar.split('=')[0] || '')
      if (!number) continue
      const lemma = clean((parts[4] || '').split('=')[0]?.split(',')[0] || '')
      const gloss = clean((parts[2] || ''))
      if (!lemma || !gloss) continue
      const form = parts[1] || ''
      const translitMatch = form.match(/\(([^)]+)\)\s*$/)
      const morph = grammar.includes('=') ? grammar.slice(grammar.indexOf('=') + 1) : ''
      const posCode = morph.split('-')[0]
      if (posCode) {
        const counter = posCounts.get(number) ?? new Map<string, number>()
        counter.set(posCode, (counter.get(posCode) ?? 0) + 1)
        posCounts.set(number, counter)
      }
      const entry: TagntEntry = {
        lemma,
        transliteration: translitMatch ? translitMatch[1].trim() : null,
        gloss,
        partOfSpeech: null,
      }
      const existing = entries.get(number)
      // Keep the first complete entry; prefer one with a longer gloss if the first is a bare function word.
      if (!existing) entries.set(number, entry)
      else if (!existing.transliteration && entry.transliteration) entries.set(number, entry)
    }
  }
  for (const [number, entry] of entries) {
    const counter = posCounts.get(number)
    if (!counter) continue
    const [dominant] = [...counter.entries()].sort((left, right) => right[1] - left[1])
    entry.partOfSpeech = POS[dominant[0]] ?? null
  }
  return entries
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
  if (!response.ok) throw new Error(`Management SQL ${response.status}: ${body.slice(0, 400)}`)
  return body
}

async function main() {
  loadEnv()
  const apply = process.argv.includes('--apply')
  const { url, key, projectRef } = config()

  const [wordCountBefore, occurrenceCountBefore, orphans, existing] = await Promise.all([
    restCount(url, key, 'greek_words?select=id'),
    restCount(url, key, 'greek_occurrences?select=id'),
    restGet<OccurrenceRow>(
      url,
      key,
      'greek_occurrences?select=id,strongs_number,passage,book,chapter,verse,form,position&greek_word_id=is.null&order=strongs_number&limit=1000',
    ),
    allGreekWords(url, key),
  ])

  console.log(`Before: greek_words ${wordCountBefore}, greek_occurrences ${occurrenceCountBefore}`)
  console.log(`Orphaned occurrences: ${orphans.length}`)
  if (orphans.length === 0) {
    console.log('Nothing to link.')
    return
  }

  const byNumber = new Map<string, OccurrenceRow[]>()
  for (const row of orphans) {
    const list = byNumber.get(row.strongs_number) || []
    list.push(row)
    byNumber.set(row.strongs_number, list)
  }
  console.log(`Distinct numbers: ${byNumber.size}`)

  const existingNumbers = new Set(existing.map((row) => String(row.strongs_number)))
  const alreadyPresent = [...byNumber.keys()].filter((number) => existingNumbers.has(number))
  if (alreadyPresent.length > 0) {
    throw new Error(`Numbers already in greek_words (refusing to touch): ${alreadyPresent.join(', ')}`)
  }

  const tagnt = parseTagnt()
  const missing: string[] = []
  const rows: LexiconRow[] = []
  for (const [number, occurrences] of [...byNumber.entries()].sort()) {
    const entry = tagnt.get(number)
    if (!entry) {
      missing.push(number)
      continue
    }
    rows.push({
      strongs_number: number,
      lemma: entry.lemma,
      transliteration: transliterate(entry.lemma),
      definition: entry.gloss,
      part_of_speech: entry.partOfSpeech,
      frequency: occurrences.length,
    })
  }

  console.log(`Buildable rows: ${rows.length}; no TAGNT lexical content: ${missing.length}`)
  if (missing.length) console.log(`Left null: ${missing.join(', ')}`)
  for (const row of rows) {
    console.log(`${row.strongs_number}\t${row.lemma}\t${row.definition}\t${row.part_of_speech || '?'}\tfreq ${row.frequency}`)
  }

  if (!apply) {
    console.log('\nDry run. Re-run with --apply to write.')
    return
  }
  if (rows.length !== byNumber.size) {
    throw new Error('Refusing to write while some numbers could not be built')
  }

  // Single INSERT ... ON CONFLICT (strongs_number) DO NOTHING.
  const inserted = await fetch(`${url}/rest/v1/greek_words?on_conflict=strongs_number`, {
    method: 'POST',
    headers: { ...headers(key), Prefer: 'resolution=ignore-duplicates,return=representation' },
    body: JSON.stringify(rows),
  })
  const insertedBody = await inserted.text()
  if (!inserted.ok) throw new Error(`Insert greek_words -> ${inserted.status}: ${insertedBody.slice(0, 500)}`)
  const insertedRows = JSON.parse(insertedBody) as Array<{ strongs_number: string }>
  console.log(`Inserted greek_words rows: ${insertedRows.length}`)

  const afterInserts = await allGreekWords(url, key)
  const beforeByNumber = new Map(existing.map((row) => [row.strongs_number, row]))
  let changed = 0
  for (const row of afterInserts) {
    const prior = beforeByNumber.get(row.strongs_number)
    if (!prior) continue
    if (prior.lemma !== row.lemma || prior.definition !== row.definition || prior.frequency !== row.frequency) changed += 1
  }
  const wordCountAfterInsert = await restCount(url, key, 'greek_words?select=id')
  console.log(`After insert: greek_words ${wordCountAfterInsert} (delta ${wordCountAfterInsert - wordCountBefore})`)
  console.log(`Existing rows changed: ${changed}`)
  if (changed !== 0) throw new Error('An existing greek_words row changed; stopping before linking occurrences')
  if (wordCountAfterInsert !== wordCountBefore + insertedRows.length) {
    throw new Error('greek_words count delta does not match inserted rows')
  }

  // One UPDATE with a join for every missing number.
  const numberList = rows.map((row) => `'${row.strongs_number}'`).join(', ')
  const token = managementToken()
  const sql = `
    update greek_occurrences o
    set greek_word_id = w.id
    from greek_words w
    where o.greek_word_id is null
      and o.strongs_number = w.strongs_number
      and w.strongs_number in (${numberList});
  `
  await execSql(projectRef, token, sql)
  console.log('Linked occurrences with one UPDATE ... FROM join.')

  const remaining = await restCount(url, key, 'greek_occurrences?select=id&greek_word_id=is.null')
  const occurrenceCountAfter = await restCount(url, key, 'greek_occurrences?select=id')
  console.log(`After link: orphaned ${remaining}, greek_occurrences ${occurrenceCountAfter}`)
  if (occurrenceCountAfter !== occurrenceCountBefore) throw new Error('greek_occurrences row count changed')
  if (remaining !== 0) throw new Error('Some greek_occurrences rows are still unlinked')
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error)
  process.exit(1)
})
