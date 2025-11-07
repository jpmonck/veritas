import { createClient } from '@supabase/supabase-js'
import { readFileSync, existsSync } from 'fs'
import { resolve, join } from 'path'
import * as dotenv from 'dotenv'

dotenv.config({ path: '.env.local' })

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Missing Supabase credentials. Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY')
  process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseKey)

import { createClient } from '@supabase/supabase-js'
import { readFileSync, existsSync } from 'fs'
import { resolve, join } from 'path'
import * as dotenv from 'dotenv'

dotenv.config({ path: '.env.local' })

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Missing Supabase credentials. Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY')
  process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseKey)

type BookName = string

const NODE_TYPE_RANGES: Array<{ type: string; start: number; end: number }> = [
  { type: 'word', start: 1, end: 426555 },
  { type: 'book', start: 426556, end: 426594 },
  { type: 'chapter', start: 426595, end: 427523 },
  { type: 'verse', start: 1417932, end: 1441144 },
]

const BHSA_BOOK_MAP: Record<string, BookName> = {
  Genesis: 'Genesis',
  Exodus: 'Exodus',
  Leviticus: 'Leviticus',
  Numeri: 'Numbers',
  Deuteronomium: 'Deuteronomy',
  Josua: 'Joshua',
  Judices: 'Judges',
  Samuel_I: '1 Samuel',
  Samuel_II: '2 Samuel',
  Reges_I: '1 Kings',
  Reges_II: '2 Kings',
  Chronica_I: '1 Chronicles',
  Chronica_II: '2 Chronicles',
  Esra: 'Ezra',
  Nehemia: 'Nehemiah',
  Esther: 'Esther',
  Iob: 'Job',
  Psalmi: 'Psalms',
  Proverbia: 'Proverbs',
  Ecclesiastes: 'Ecclesiastes',
  Canticum: 'Song of Songs',
  Jesaia: 'Isaiah',
  Jeremia: 'Jeremiah',
  Threni: 'Lamentations',
  Ezechiel: 'Ezekiel',
  Daniel: 'Daniel',
  Hosea: 'Hosea',
  Joel: 'Joel',
  Amos: 'Amos',
  Obadia: 'Obadiah',
  Jona: 'Jonah',
  Micha: 'Micah',
  Nahum: 'Nahum',
  Habakuk: 'Habakkuk',
  Zephania: 'Zephaniah',
  Haggai: 'Haggai',
  Sacharia: 'Zechariah',
  Maleachi: 'Malachi',
}

type SlotRange = [number, number]

function getNodeType(nodeId: number): string | undefined {
  return NODE_TYPE_RANGES.find(({ start, end }) => nodeId >= start && nodeId <= end)?.type
}

function loadWordFeature<T>(filePath: string, parser: (value: string) => T): T[] {
  const lines = readFileSync(filePath, 'utf8').split(/\r?\n/)
  const values: T[] = []
  let currentNode = 0

  for (const raw of lines) {
    if (!raw || raw.startsWith('@')) {
      continue
    }

    const line = raw.trim()
    if (!line) {
      continue
    }

    const explicitMatch = line.match(/^(\d+)\s+(.*)$/)
    let valueString: string

    if (explicitMatch) {
      currentNode = parseInt(explicitMatch[1], 10)
      valueString = explicitMatch[2].trim()
    } else {
      currentNode = currentNode === 0 ? 1 : currentNode + 1
      valueString = line
    }

    values[currentNode] = parser(valueString)
  }

  return values
}

function loadSectionFeature<T>(filePath: string, parser: (value: string) => T): Map<number, T> {
  const lines = readFileSync(filePath, 'utf8').split(/\r?\n/)
  const map = new Map<number, T>()
  let currentNode = 0

  for (const raw of lines) {
    if (!raw || raw.startsWith('@')) {
      continue
    }

    const line = raw.trim()
    if (!line) {
      continue
    }

    const explicitMatch = line.match(/^(\d+)\s+(.*)$/)
    let valueString: string

    if (explicitMatch) {
      currentNode = parseInt(explicitMatch[1], 10)
      valueString = explicitMatch[2].trim()
      map.set(currentNode, parser(valueString))
    } else {
      currentNode += 1
      map.set(currentNode, parser(line))
    }
  }

  return map
}

function loadNodeFeature(filePath: string): Map<number, string> {
  const lines = readFileSync(filePath, 'utf8').split(/\r?\n/)
  const map = new Map<number, string>()
  let currentNode = 0

  for (const raw of lines) {
    if (!raw || raw.startsWith('@')) {
      continue
    }

    const line = raw.trim()
    if (!line) {
      continue
    }

    const explicitMatch = line.match(/^(\d+)\s+(.*)$/)
    if (explicitMatch) {
      currentNode = parseInt(explicitMatch[1], 10)
      map.set(currentNode, explicitMatch[2].trim())
    } else {
      currentNode += 1
      map.set(currentNode, line)
    }
  }

  return map
}

function parseRanges(payload: string): SlotRange[] {
  const parts = payload.split(/\s+/).filter(Boolean)
  const ranges: SlotRange[] = []

  for (const part of parts) {
    if (part.includes('-')) {
      const [startStr, endStr] = part.split('-')
      ranges.push([parseInt(startStr, 10), parseInt(endStr, 10)])
    } else {
      const point = parseInt(part, 10)
      ranges.push([point, point])
    }
  }

  return ranges
}

function loadOslots(filePath: string): Map<number, SlotRange[]> {
  const lines = readFileSync(filePath, 'utf8').split(/\r?\n/)
  const ranges = new Map<number, SlotRange[]>()
  let currentNode: number | null = null

  for (const raw of lines) {
    if (!raw || raw.startsWith('@')) {
      continue
    }

    const line = raw.trim()
    if (!line) {
      continue
    }

    const explicitMatch = line.match(/^(\d+)\s+(.*)$/)

    if (explicitMatch) {
      currentNode = parseInt(explicitMatch[1], 10)
      const rest = explicitMatch[2].trim()
      ranges.set(currentNode, rest ? parseRanges(rest) : [])
    } else if (currentNode !== null) {
      currentNode += 1
      ranges.set(currentNode, parseRanges(line))
    }
  }

  return ranges
}

function assignFeatureToSlots(
  oslots: Map<number, SlotRange[]>,
  featureMap: Map<number, string>,
  allowedTypes: string[],
  valueFilter?: (value: string) => boolean,
): Map<number, string[]> {
  const assignments = new Map<number, string[]>()

  for (const [nodeId, value] of featureMap.entries()) {
    const nodeType = getNodeType(nodeId)
    if (!nodeType || !allowedTypes.includes(nodeType)) {
      continue
    }

    if (!value) {
      continue
    }

    if (valueFilter && !valueFilter(value)) {
      continue
    }

    const ranges = oslots.get(nodeId)
    if (!ranges) {
      continue
    }

    for (const [start, end] of ranges) {
      for (let slot = start; slot <= end; slot++) {
        if (!assignments.has(slot)) {
          assignments.set(slot, [])
        }
        const list = assignments.get(slot)!
        if (!list.includes(value)) {
          list.push(value)
        }
      }
    }
  }

  return assignments
}

function buildSectionAssignments(
  ranges: Map<number, SlotRange[]>,
  values: Map<number, string | number>,
  mapper: (value: string | number) => string | number | undefined,
  numSlots: number,
): Array<string | number | undefined> {
  const assignments: Array<string | number | undefined> = new Array(numSlots + 1)

  for (const [nodeId, slotRanges] of ranges.entries()) {
    const nodeType = getNodeType(nodeId)
    if (!nodeType || (nodeType !== 'book' && nodeType !== 'chapter' && nodeType !== 'verse')) {
      continue
    }

    const rawValue = values.get(nodeId)
    if (rawValue === undefined) {
      continue
    }

    const mapped = mapper(rawValue)
    if (mapped === undefined) {
      continue
    }

    for (const [start, end] of slotRanges) {
      for (let slot = start; slot <= end; slot++) {
        assignments[slot] = mapped
      }
    }
  }

  return assignments
}

interface OccurrenceRow {
  id: string
  aramaic_word_id: string
  book: string
  chapter: number
  verse: number
  word_index: number | null
  passage: string
  form: string
}

interface BhsaWordData {
  slot: number
  book: string
  chapter: number
  verse: number
  wordIndex: number
  lexeme: string
  lexemeCons: string
  frequency: number | null
  sp: string
  pdp: string
  clauseDomains: string[]
  clauseRelations: string[]
  phraseFunctions: string[]
}

async function fetchAllOccurrences(): Promise<OccurrenceRow[]> {
  const results: OccurrenceRow[] = []
  const pageSize = 1000
  let page = 0

  while (true) {
    const from = page * pageSize
    const to = from + pageSize - 1
    const { data, error } = await supabase
      .from('aramaic_occurrences')
      .select('id, aramaic_word_id, book, chapter, verse, word_index, passage, form')
      .order('book', { ascending: true })
      .order('chapter', { ascending: true })
      .order('verse', { ascending: true })
      .order('word_index', { ascending: true, nullsFirst: false })
      .range(from, to)

    if (error) {
      throw new Error(`Failed to load aramaic_occurrences: ${error.message}`)
    }

    if (!data || data.length === 0) {
      break
    }

    results.push(...(data as OccurrenceRow[]))

    if (data.length < pageSize) {
      break
    }

    page += 1
  }

  return results
}

async function fetchAramaicWordDetails(ids: string[]): Promise<Map<string, Record<string, any>>> {
  const details = new Map<string, Record<string, any>>()
  const pageSize = 200

  for (let i = 0; i < ids.length; i += pageSize) {
    const chunk = ids.slice(i, i + pageSize)
    console.log(
      `   🔄 Fetching Aramaic word metadata chunk ${Math.floor(i / pageSize) + 1}/${Math.ceil(ids.length / pageSize)} (size ${chunk.length})`,
    )
    const { data, error } = await supabase
      .from('aramaic_words')
      .select(
        'id, strongs_number, lemma, definition, transliteration, phonetic, part_of_speech, gender, grammatical_number, state, stem, conjugation, semantic_domain, cognates',
      )
      .in('id', chunk)

    if (error) {
      throw new Error(`Failed to load Aramaic word metadata: ${error.message}`)
    }

    if (data) {
      for (const row of data) {
        details.set(row.id, row as Record<string, any>)
      }
    }
  }

  return details
}

async function main() {
  console.log('🎯 BHSA-Enrichment for Aramaic Occurrences')
  console.log('═══════════════════════════════════════════════════\n')

  const baseDirArg = process.argv.find((arg) => arg.startsWith('--dir='))
  const baseDir = baseDirArg ? baseDirArg.replace('--dir=', '').trim() : resolve(process.cwd(), 'data', 'hebrew-raw')
  const tfDir = resolve(baseDir, 'bhsa')

  if (!existsSync(tfDir)) {
    console.error(`❌ BHSA Text-Fabric directory not found at ${tfDir}.`)
    process.exit(1)
  }

  console.log('📥 Loading BHSA word-level features...')
  const lexemes = loadWordFeature(join(tfDir, 'g_lex_utf8.tf'), (value) => value)
  const lexemesCons = loadWordFeature(join(tfDir, 'g_cons_utf8.tf'), (value) => value)
  const frequencies = loadWordFeature(join(tfDir, 'freq_lex.tf'), (value) => (value ? parseInt(value, 10) : null))
  const spTags = loadWordFeature(join(tfDir, 'sp.tf'), (value) => value)
  const pdpTags = loadWordFeature(join(tfDir, 'pdp.tf'), (value) => value)
  const clauseDomainFeature = loadNodeFeature(join(tfDir, 'domain.tf'))
  const clauseRelationFeature = loadNodeFeature(join(tfDir, 'rela.tf'))
  const phraseFunctionFeature = loadNodeFeature(join(tfDir, 'function.tf'))

  const numSlots = lexemes.reduce((max, value, index) => (value !== undefined ? Math.max(max, index) : max), 0)
  console.log(`   ✅ Loaded word features for ${numSlots.toLocaleString()} slots.`)

  console.log('📥 Loading BHSA section features (book/chapter/verse)...')
  const bookValues = loadSectionFeature(join(tfDir, 'book.tf'), (value) => value)
  const chapterValues = loadSectionFeature(join(tfDir, 'chapter.tf'), (value) => parseInt(value, 10))
  const verseValues = loadSectionFeature(join(tfDir, 'verse.tf'), (value) => parseInt(value, 10))
  const oslots = loadOslots(join(tfDir, 'oslots.tf'))

  const bookAssignments = buildSectionAssignments(
    oslots,
    bookValues,
    (value) => BHSA_BOOK_MAP[String(value)] ?? undefined,
    numSlots,
  )

  const chapterAssignments = buildSectionAssignments(
    oslots,
    chapterValues,
    (value) => (typeof value === 'number' ? value : parseInt(String(value), 10)),
    numSlots,
  )

  const verseAssignments = buildSectionAssignments(
    oslots,
    verseValues,
    (value) => (typeof value === 'number' ? value : parseInt(String(value), 10)),
    numSlots,
  )

  const clauseDomainAssignments = assignFeatureToSlots(
    oslots,
    clauseDomainFeature,
    ['clause'],
    (value) => value !== 'NA' && value !== '?',
  )
  const clauseRelationAssignments = assignFeatureToSlots(
    oslots,
    clauseRelationFeature,
    ['clause'],
    (value) => value !== 'NA' && value !== '?',
  )
  const phraseFunctionAssignments = assignFeatureToSlots(
    oslots,
    phraseFunctionFeature,
    ['phrase'],
    (value) => value !== 'NA',
  )

  const bhsaWords: BhsaWordData[] = []
  let lastKey = ''
  let wordIndex = 0

  for (let slot = 1; slot <= numSlots; slot++) {
    const book = bookAssignments[slot]
    const chapter = chapterAssignments[slot]
    const verse = verseAssignments[slot]

    if (!book || typeof chapter !== 'number' || typeof verse !== 'number') {
      continue
    }

    const key = `${book}|${chapter}|${verse}`
    if (key !== lastKey) {
      wordIndex = 1
      lastKey = key
    } else {
      wordIndex += 1
    }

    bhsaWords.push({
      slot,
      book,
      chapter,
      verse,
      wordIndex,
      lexeme: lexemes[slot] || '',
      lexemeCons: lexemesCons[slot] || '',
      frequency: frequencies[slot] ?? null,
      sp: spTags[slot] || '',
      pdp: pdpTags[slot] || '',
      clauseDomains: clauseDomainAssignments.get(slot) ?? [],
      clauseRelations: clauseRelationAssignments.get(slot) ?? [],
      phraseFunctions: phraseFunctionAssignments.get(slot) ?? [],
    })
  }

  console.log(`   ✅ Prepared ${bhsaWords.length.toLocaleString()} BHSA word records.`)

  console.log('\n📡 Fetching existing Aramaic occurrences from Supabase...')
  const occurrences = await fetchAllOccurrences()
  console.log(`   ✅ Retrieved ${occurrences.length.toLocaleString()} occurrences.`)

  const occurrenceMap = new Map<string, OccurrenceRow>()
  let missingWordIndexCount = 0

  for (const occurrence of occurrences) {
    if (occurrence.word_index == null) {
      missingWordIndexCount += 1
      continue
    }
    const key = `${occurrence.book}|${occurrence.chapter}|${occurrence.verse}|${occurrence.word_index}`
    occurrenceMap.set(key, occurrence)
  }

  if (missingWordIndexCount) {
    console.warn(`⚠️  ${missingWordIndexCount} occurrences lacked word_index and were skipped.`)
  }

  const updates: any[] = []
  const frequencyByWord = new Map<string, number>()
  let matched = 0
  let missingMatches = 0

  for (const word of bhsaWords) {
    const key = `${word.book}|${word.chapter}|${word.verse}|${word.wordIndex}`
    const occurrence = occurrenceMap.get(key)
    if (!occurrence) {
      missingMatches += 1
      continue
    }

    matched += 1
    updates.push({
      id: occurrence.id,
      passage: occurrence.passage,
      book: occurrence.book,
      chapter: occurrence.chapter,
      verse: occurrence.verse,
      form: occurrence.form,
      word_index: word.wordIndex,
      bhsa_slot: word.slot,
      bhsa_lexeme: word.lexeme,
      bhsa_lexeme_cons: word.lexemeCons,
      bhsa_sp: word.sp,
      bhsa_pdp: word.pdp,
      bhsa_frequency: word.frequency,
      bhsa_clause_domains: word.clauseDomains,
      bhsa_clause_relations: word.clauseRelations,
      bhsa_phrase_functions: word.phraseFunctions,
    })

    if (occurrence.aramaic_word_id) {
      frequencyByWord.set(
        occurrence.aramaic_word_id,
        (frequencyByWord.get(occurrence.aramaic_word_id) ?? 0) + 1,
      )
    }
  }

  console.log(`\n🔗 Matched BHSA data to ${matched.toLocaleString()} occurrences.`)
  if (missingMatches) {
    console.warn(`⚠️  ${missingMatches.toLocaleString()} BHSA word records could not be matched to Aramaic occurrences.`)
  }

  if (!updates.length) {
    console.log('ℹ️ No updates to apply.')
    return
  }

  console.log('\n💾 Updating aramaic_occurrences with BHSA features...')
  const batchSize = 1000
  for (let i = 0; i < updates.length; i += batchSize) {
    const batch = updates.slice(i, i + batchSize)
    const { error } = await supabase.from('aramaic_occurrences').upsert(batch, { onConflict: 'id' })

    if (error) {
      throw new Error(`Failed to upsert occurrences batch: ${error.message}`)
    }

    const progress = (((i + batch.length) / updates.length) * 100).toFixed(1)
    console.log(`   ✅ Updated ${batch.length} occurrences (${progress}%)`)
  }

  console.log('\n📈 Updating aramaic_words frequency counts...')
  const frequencyUpdates = Array.from(frequencyByWord.entries()).map(([id, frequency]) => ({ id, frequency }))

  if (frequencyUpdates.length) {
    const wordMeta = await fetchAramaicWordDetails(frequencyUpdates.map((item) => item.id))

    const enrichedUpdates = frequencyUpdates
      .map(({ id, frequency }) => {
        const meta = wordMeta.get(id)
        if (!meta) {
          return null
        }
        return {
          ...meta,
          frequency,
        }
      })
      .filter(Boolean) as Record<string, any>[]

    if (enrichedUpdates.length !== frequencyUpdates.length) {
      console.warn(
        `⚠️  Missing metadata for ${frequencyUpdates.length - enrichedUpdates.length} aramaic_words; frequency not updated for those entries.`,
      )
    }

    for (let i = 0; i < enrichedUpdates.length; i += batchSize) {
      const batch = enrichedUpdates.slice(i, i + batchSize)
      const { error } = await supabase.from('aramaic_words').upsert(batch, { onConflict: 'id' })

      if (error) {
        throw new Error(`Failed to upsert aramaic_words batch: ${error.message}`)
      }
    }
  }

  console.log('\n🎉 Aramaic BHSA enrichment complete!')
  console.log(`   → Updated occurrences: ${matched.toLocaleString()}`)
  console.log(`   → Updated lexeme frequencies: ${frequencyUpdates.length.toLocaleString()} words`)
}

main().catch((error) => {
  console.error('Unexpected error:', error)
  process.exit(1)
})


const NODE_TYPE_RANGES: Array<{ type: string; start: number; end: number }> = [
  { type: 'word', start: 1, end: 426555 },
  { type: 'book', start: 426556, end: 426594 },
  { type: 'chapter', start: 426595, end: 427523 },
  { type: 'verse', start: 1417932, end: 1441144 },
]

const BHSA_BOOK_MAP: Record<string, BookName> = {
  Genesis: 'Genesis',
  Exodus: 'Exodus',
  Leviticus: 'Leviticus',
  Numeri: 'Numbers',
  Deuteronomium: 'Deuteronomy',
  Josua: 'Joshua',
  Judices: 'Judges',
  Samuel_I: '1 Samuel',
  Samuel_II: '2 Samuel',
  Reges_I: '1 Kings',
  Reges_II: '2 Kings',
  Chronica_I: '1 Chronicles',
  Chronica_II: '2 Chronicles',
  Esra: 'Ezra',
  Nehemia: 'Nehemiah',
  Esther: 'Esther',
  Iob: 'Job',
  Psalmi: 'Psalms',
  Proverbia: 'Proverbs',
  Ecclesiastes: 'Ecclesiastes',
  Canticum: 'Song of Songs',
  Jesaia: 'Isaiah',
  Jeremia: 'Jeremiah',
  Threni: 'Lamentations',
  Ezechiel: 'Ezekiel',
  Daniel: 'Daniel',
  Hosea: 'Hosea',
  Joel: 'Joel',
  Amos: 'Amos',
  Obadia: 'Obadiah',
  Jona: 'Jonah',
  Micha: 'Micah',
  Nahum: 'Nahum',
  Habakuk: 'Habakkuk',
  Zephania: 'Zephaniah',
  Haggai: 'Haggai',
  Sacharia: 'Zechariah',
  Maleachi: 'Malachi',
}

type SlotRange = [number, number]

function getNodeType(nodeId: number): string | undefined {
  return NODE_TYPE_RANGES.find(({ start, end }) => nodeId >= start && nodeId <= end)?.type
}

function loadWordFeature<T>(filePath: string, parser: (value: string) => T): T[] {
  const lines = readFileSync(filePath, 'utf8').split(/\r?\n/)
  const values: T[] = []
  let currentNode = 0

  for (const raw of lines) {
    if (!raw || raw.startsWith('@')) {
      continue
    }

    const line = raw.trim()
    if (!line) {
      continue
    }

    const explicitMatch = line.match(/^(\d+)\s+(.*)$/)
    let valueString: string

    if (explicitMatch) {
      currentNode = parseInt(explicitMatch[1], 10)
      valueString = explicitMatch[2].trim()
    } else {
      currentNode = currentNode === 0 ? 1 : currentNode + 1
      valueString = line
    }

    values[currentNode] = parser(valueString)
  }

  return values
}

function loadSectionFeature<T>(filePath: string, parser: (value: string) => T): Map<number, T> {
  const lines = readFileSync(filePath, 'utf8').split(/\r?\n/)
  const map = new Map<number, T>()
  let currentNode = 0

  for (const raw of lines) {
    if (!raw || raw.startsWith('@')) {
      continue
    }

    const line = raw.trim()
    if (!line) {
      continue
    }

    const explicitMatch = line.match(/^(\d+)\s+(.*)$/)
    let valueString: string

    if (explicitMatch) {
      currentNode = parseInt(explicitMatch[1], 10)
      valueString = explicitMatch[2].trim()
      map.set(currentNode, parser(valueString))
    } else {
      currentNode += 1
      map.set(currentNode, parser(line))
    }
  }

  return map
}

function loadNodeFeature(filePath: string): Map<number, string> {
  const lines = readFileSync(filePath, 'utf8').split(/\r?\n/)
  const map = new Map<number, string>()
  let currentNode = 0

  for (const raw of lines) {
    if (!raw || raw.startsWith('@')) {
      continue
    }

    const line = raw.trim()
    if (!line) {
      continue
    }

    const explicitMatch = line.match(/^(\d+)\s+(.*)$/)
    if (explicitMatch) {
      currentNode = parseInt(explicitMatch[1], 10)
      map.set(currentNode, explicitMatch[2].trim())
    } else {
      currentNode += 1
      map.set(currentNode, line)
    }
  }

  return map
}

function parseRanges(payload: string): SlotRange[] {
  const parts = payload.split(/\s+/).filter(Boolean)
  const ranges: SlotRange[] = []

  for (const part of parts) {
    if (part.includes('-')) {
      const [startStr, endStr] = part.split('-')
      ranges.push([parseInt(startStr, 10), parseInt(endStr, 10)])
    } else {
      const point = parseInt(part, 10)
      ranges.push([point, point])
    }
  }

  return ranges
}

function loadOslots(filePath: string): Map<number, SlotRange[]> {
  const lines = readFileSync(filePath, 'utf8').split(/\r?\n/)
  const ranges = new Map<number, SlotRange[]>()
  let currentNode: number | null = null

  for (const raw of lines) {
    if (!raw || raw.startsWith('@')) {
      continue
    }

    const line = raw.trim()
    if (!line) {
      continue
    }

    const explicitMatch = line.match(/^(\d+)\s+(.*)$/)

    if (explicitMatch) {
      currentNode = parseInt(explicitMatch[1], 10)
      const rest = explicitMatch[2].trim()
      ranges.set(currentNode, rest ? parseRanges(rest) : [])
    } else if (currentNode !== null) {
      currentNode += 1
      ranges.set(currentNode, parseRanges(line))
    }
  }

  return ranges
}

function assignFeatureToSlots(
  oslots: Map<number, SlotRange[]>,
  featureMap: Map<number, string>,
  allowedTypes: string[],
  valueFilter?: (value: string) => boolean,
): Map<number, string[]> {
  const assignments = new Map<number, string[]>()

  for (const [nodeId, value] of featureMap.entries()) {
    const nodeType = getNodeType(nodeId)
    if (!nodeType || !allowedTypes.includes(nodeType)) {
      continue
    }

    if (!value) {
      continue
    }

    if (valueFilter && !valueFilter(value)) {
      continue
    }

    const ranges = oslots.get(nodeId)
    if (!ranges) {
      continue
    }

    for (const [start, end] of ranges) {
      for (let slot = start; slot <= end; slot++) {
        if (!assignments.has(slot)) {
          assignments.set(slot, [])
        }
        const list = assignments.get(slot)!
        if (!list.includes(value)) {
          list.push(value)
        }
      }
    }
  }

  return assignments
}

function buildSectionAssignments(
  ranges: Map<number, SlotRange[]>,
  values: Map<number, string | number>,
  mapper: (value: string | number) => string | number | undefined,
  numSlots: number,
): Array<string | number | undefined> {
  const assignments: Array<string | number | undefined> = new Array(numSlots + 1)

  for (const [nodeId, slotRanges] of ranges.entries()) {
    const nodeType = getNodeType(nodeId)
    if (!nodeType || (nodeType !== 'book' && nodeType !== 'chapter' && nodeType !== 'verse')) {
      continue
    }

    const rawValue = values.get(nodeId)
    if (rawValue === undefined) {
      continue
    }

    const mapped = mapper(rawValue)
    if (mapped === undefined) {
      continue
    }

    for (const [start, end] of slotRanges) {
      for (let slot = start; slot <= end; slot++) {
        assignments[slot] = mapped
      }
    }
  }

  return assignments
}

interface OccurrenceRow {
  id: string
  aramaic_word_id: string
  book: string
  chapter: number
  verse: number
  word_index: number | null
  passage: string
  form: string
}

interface BhsaWordData {
  slot: number
  book: string
  chapter: number
  verse: number
  wordIndex: number
  lexeme: string
  lexemeCons: string
  frequency: number | null
  sp: string
  pdp: string
  clauseDomains: string[]
  clauseRelations: string[]
  phraseFunctions: string[]
}

async function fetchAllOccurrences(): Promise<OccurrenceRow[]> {
  const results: OccurrenceRow[] = []
  const pageSize = 1000
  let page = 0

  while (true) {
    const from = page * pageSize
    const to = from + pageSize - 1
    const { data, error } = await supabase
      .from('aramaic_occurrences')
      .select('id, aramaic_word_id, book, chapter, verse, word_index, passage, form')
      .order('book', { ascending: true })
      .order('chapter', { ascending: true })
      .order('verse', { ascending: true })
      .order('word_index', { ascending: true, nullsFirst: false })
      .range(from, to)

    if (error) {
      throw new Error(`Failed to load aramaic_occurrences: ${error.message}`)
    }

    if (!data || data.length === 0) {
      break
    }

    results.push(...(data as OccurrenceRow[]))

    if (data.length < pageSize) {
      break
    }

    page += 1
  }

  return results
}

async function fetchAramaicWordDetails(ids: string[]): Promise<Map<string, Record<string, any>>> {
  const details = new Map<string, Record<string, any>>()
  const pageSize = 200

  for (let i = 0; i < ids.length; i += pageSize) {
    const chunk = ids.slice(i, i + pageSize)
    console.log(
      `   🔄 Fetching Aramaic word metadata chunk ${Math.floor(i / pageSize) + 1}/${Math.ceil(ids.length / pageSize)} (size ${chunk.length})`,
    )
    const { data, error } = await supabase
      .from('aramaic_words')
      .select(
        'id, strongs_number, lemma, definition, transliteration, phonetic, part_of_speech, gender, grammatical_number, state, stem, conjugation, semantic_domain, cognates',
      )
      .in('id', chunk)

    if (error) {
      throw new Error(`Failed to load Aramaic word metadata: ${error.message}`)
    }

    if (data) {
      for (const row of data) {
        details.set(row.id, row as Record<string, any>)
      }
    }
  }

  return details
}

async function main() {
  console.log('🎯 BHSA-Enrichment for Aramaic Occurrences')
  console.log('═══════════════════════════════════════════════════\n')

  const baseDirArg = process.argv.find((arg) => arg.startsWith('--dir='))
  const baseDir = baseDirArg ? baseDirArg.replace('--dir=', '').trim() : resolve(process.cwd(), 'data', 'hebrew-raw')
  const tfDir = resolve(baseDir, 'bhsa')

  if (!existsSync(tfDir)) {
    console.error(`❌ BHSA Text-Fabric directory not found at ${tfDir}.`)
    process.exit(1)
  }

  console.log('📥 Loading BHSA word-level features...')
  const wordForms = loadWordFeature(join(tfDir, 'g_word_utf8.tf'), (value) => value)
  const lexemes = loadWordFeature(join(tfDir, 'g_lex_utf8.tf'), (value) => value)
  const lexemesCons = loadWordFeature(join(tfDir, 'g_cons_utf8.tf'), (value) => value)
  const frequencies = loadWordFeature(join(tfDir, 'freq_lex.tf'), (value) => (value ? parseInt(value, 10) : null))
  const spTags = loadWordFeature(join(tfDir, 'sp.tf'), (value) => value)
  const pdpTags = loadWordFeature(join(tfDir, 'pdp.tf'), (value) => value)
  const clauseDomainFeature = loadNodeFeature(join(tfDir, 'domain.tf'))
  const clauseRelationFeature = loadNodeFeature(join(tfDir, 'rela.tf'))
  const phraseFunctionFeature = loadNodeFeature(join(tfDir, 'function.tf'))

  const numSlots = wordForms.reduce((max, value, index) => (value !== undefined ? Math.max(max, index) : max), 0)
  console.log(`   ✅ Loaded word features for ${numSlots.toLocaleString()} slots.`)

  console.log('📥 Loading BHSA section features (book/chapter/verse)...')
  const bookValues = loadSectionFeature(join(tfDir, 'book.tf'), (value) => value)
  const chapterValues = loadSectionFeature(join(tfDir, 'chapter.tf'), (value) => parseInt(value, 10))
  const verseValues = loadSectionFeature(join(tfDir, 'verse.tf'), (value) => parseInt(value, 10))
  const oslots = loadOslots(join(tfDir, 'oslots.tf'))

  const bookAssignments = buildSectionAssignments(
    oslots,
    bookValues,
    (value) => BHSA_BOOK_MAP[String(value)] ?? undefined,
    numSlots,
  )

  const chapterAssignments = buildSectionAssignments(
    oslots,
    chapterValues,
    (value) => (typeof value === 'number' ? value : parseInt(String(value), 10)),
    numSlots,
  )

  const verseAssignments = buildSectionAssignments(
    oslots,
    verseValues,
    (value) => (typeof value === 'number' ? value : parseInt(String(value), 10)),
    numSlots,
  )

  const clauseDomainAssignments = assignFeatureToSlots(oslots, clauseDomainFeature, ['clause'], (value) => value !== 'NA' && value !== '?')
  const clauseRelationAssignments = assignFeatureToSlots(oslots, clauseRelationFeature, ['clause'], (value) => value !== 'NA' && value !== '?')
  const phraseFunctionAssignments = assignFeatureToSlots(oslots, phraseFunctionFeature, ['phrase'], (value) => value !== 'NA')

  const bhsaWords: BhsaWordData[] = []
  let lastKey = ''
  let wordIndex = 0

  for (let slot = 1; slot <= numSlots; slot++) {
    const book = bookAssignments[slot]
    const chapter = chapterAssignments[slot]
    const verse = verseAssignments[slot]

    if (!book || typeof chapter !== 'number' || typeof verse !== 'number') {
      continue
    }

    const key = `${book}|${chapter}|${verse}`
    if (key !== lastKey) {
      wordIndex = 1
      lastKey = key
    } else {
      wordIndex += 1
    }

    bhsaWords.push({
      slot,
      book,
      chapter,
      verse,
      wordIndex,
      lexeme: lexemes[slot] || '',
      lexemeCons: lexemesCons[slot] || '',
      frequency: frequencies[slot] ?? null,
      sp: spTags[slot] || '',
      pdp: pdpTags[slot] || '',
      clauseDomains: clauseDomainAssignments.get(slot) ?? [],
      clauseRelations: clauseRelationAssignments.get(slot) ?? [],
      phraseFunctions: phraseFunctionAssignments.get(slot) ?? [],
    })
  }

  console.log(`   ✅ Prepared ${bhsaWords.length.toLocaleString()} BHSA word records.`)

  console.log('\n📡 Fetching existing Aramaic occurrences from Supabase...')
  const occurrences = await fetchAllOccurrences()
  console.log(`   ✅ Retrieved ${occurrences.length.toLocaleString()} occurrences.`)

  const occurrenceMap = new Map<string, OccurrenceRow>()
  let missingWordIndexCount = 0

  for (const occurrence of occurrences) {
    if (occurrence.word_index == null) {
      missingWordIndexCount += 1
      continue
    }
    const key = `${occurrence.book}|${occurrence.chapter}|${occurrence.verse}|${occurrence.word_index}`
    occurrenceMap.set(key, occurrence)
  }

  if (missingWordIndexCount) {
    console.warn(`⚠️  ${missingWordIndexCount} occurrences lacked word_index and were skipped.`)
  }

  const updates: any[] = []
  const frequencyByWord = new Map<string, number>()
  let matched = 0
  let missingMatches = 0

  for (const word of bhsaWords) {
    const key = `${word.book}|${word.chapter}|${word.verse}|${word.wordIndex}`
    const occurrence = occurrenceMap.get(key)
    if (!occurrence) {
      missingMatches += 1
      continue
    }

    matched += 1
    updates.push({
      id: occurrence.id,
      passage: occurrence.passage,
      book: occurrence.book,
      chapter: occurrence.chapter,
      verse: occurrence.verse,
      form: occurrence.form,
      word_index: word.wordIndex,
      bhsa_slot: word.slot,
      bhsa_lexeme: word.lexeme,
      bhsa_lexeme_cons: word.lexemeCons,
      bhsa_sp: word.sp,
      bhsa_pdp: word.pdp,
      bhsa_frequency: word.frequency,
      bhsa_clause_domains: word.clauseDomains,
      bhsa_clause_relations: word.clauseRelations,
      bhsa_phrase_functions: word.phraseFunctions,
    })

    if (occurrence.aramaic_word_id) {
      frequencyByWord.set(
        occurrence.aramaic_word_id,
        (frequencyByWord.get(occurrence.aramaic_word_id) ?? 0) + 1,
      )
    }
  }

  console.log(`\n🔗 Matched BHSA data to ${matched.toLocaleString()} occurrences.`)
  if (missingMatches) {
    console.warn(`⚠️  ${missingMatches.toLocaleString()} BHSA word records could not be matched to Aramaic occurrences.`)
  }

  if (!updates.length) {
    console.log('ℹ️ No updates to apply.')
    return
  }

  console.log('\n💾 Updating aramaic_occurrences with BHSA features...')
  const batchSize = 1000
  for (let i = 0; i < updates.length; i += batchSize) {
    const batch = updates.slice(i, i + batchSize)
    const { error } = await supabase.from('aramaic_occurrences').upsert(batch, { onConflict: 'id' })

    if (error) {
      throw new Error(`Failed to upsert occurrences batch: ${error.message}`)
    }

    const progress = (((i + batch.length) / updates.length) * 100).toFixed(1)
    console.log(`   ✅ Updated ${batch.length} occurrences (${progress}%)`)
  }

  console.log('\n📈 Updating aramaic_words frequency counts...')
  const frequencyUpdates = Array.from(frequencyByWord.entries()).map(([id, frequency]) => ({ id, frequency }))

  if (frequencyUpdates.length) {
    const wordMeta = await fetchAramaicWordDetails(frequencyUpdates.map((item) => item.id))

    const enrichedUpdates = frequencyUpdates
      .map(({ id, frequency }) => {
        const meta = wordMeta.get(id)
        if (!meta) {
          return null
        }
        return {
          ...meta,
          frequency,
        }
      })
      .filter(Boolean) as Record<string, any>[]

    if (enrichedUpdates.length !== frequencyUpdates.length) {
      console.warn(
        `⚠️  Missing metadata for ${frequencyUpdates.length - enrichedUpdates.length} aramaic_words; frequency not updated for those entries.`,
      )
    }

    for (let i = 0; i < enrichedUpdates.length; i += batchSize) {
      const batch = enrichedUpdates.slice(i, i + batchSize)
      const { error } = await supabase.from('aramaic_words').upsert(batch, { onConflict: 'id' })

      if (error) {
        throw new Error(`Failed to upsert aramaic_words batch: ${error.message}`)
      }
    }
  }

  console.log('\n🎉 Aramaic BHSA enrichment complete!')
  console.log(`   → Updated occurrences: ${matched.toLocaleString()}`)
  console.log(`   → Updated lexeme frequencies: ${frequencyUpdates.length.toLocaleString()} words`)
}

main().catch((error) => {
  console.error('Unexpected error:', error)
  process.exit(1)
})


const NODE_TYPE_RANGES: Array<{ type: string; start: number; end: number }> = [
  { type: 'word', start: 1, end: 426555 },
  { type: 'book', start: 426556, end: 426594 },
  { type: 'chapter', start: 426595, end: 427523 },
  { type: 'verse', start: 1417932, end: 1441144 },
]

const BHSA_BOOK_MAP: Record<string, BookName> = {
  Genesis: 'Genesis',
  Exodus: 'Exodus',
  Leviticus: 'Leviticus',
  Numeri: 'Numbers',
  Deuteronomium: 'Deuteronomy',
  Josua: 'Joshua',
  Judices: 'Judges',
  Samuel_I: '1 Samuel',
  Samuel_II: '2 Samuel',
  Reges_I: '1 Kings',
  Reges_II: '2 Kings',
  Chronica_I: '1 Chronicles',
  Chronica_II: '2 Chronicles',
  Esra: 'Ezra',
  Nehemia: 'Nehemiah',
  Esther: 'Esther',
  Iob: 'Job',
  Psalmi: 'Psalms',
  Proverbia: 'Proverbs',
  Ecclesiastes: 'Ecclesiastes',
  Canticum: 'Song of Songs',
  Jesaia: 'Isaiah',
  Jeremia: 'Jeremiah',
  Threni: 'Lamentations',
  Ezechiel: 'Ezekiel',
  Daniel: 'Daniel',
  Hosea: 'Hosea',
  Joel: 'Joel',
  Amos: 'Amos',
  Obadia: 'Obadiah',
  Jona: 'Jonah',
  Micha: 'Micah',
  Nahum: 'Nahum',
  Habacuc: 'Habakkuk',
  Sophonia: 'Zephaniah',
  Aggaeus: 'Haggai',
  Zacharias: 'Zechariah',
  Malachias: 'Malachi',
}

function getNodeType(node: number): string | undefined {
  for (const range of NODE_TYPE_RANGES) {
    if (node >= range.start && node <= range.end) {
      return range.type
    }
  }
  return undefined
}

function loadWordFeature<T>(filePath: string, transform: (value: string) => T): Array<T | undefined> {
  const lines = readFileSync(filePath, 'utf8').split(/\r?\n/)
  const values: Array<T | undefined> = []

  for (const raw of lines) {
    if (!raw || raw.startsWith('@')) {
      continue
    }
    const line = raw.trim()
    if (!line) {
      continue
    }
    values.push(transform(line))
  }

  return values
}

function loadNodeFeature(filePath: string): Map<number, string> {
  const lines = readFileSync(filePath, 'utf8').split(/\r?\n/)
  const map = new Map<number, string>()

  for (const raw of lines) {
    if (!raw || raw.startsWith('@')) {
      continue
    }

    const line = raw.trim()
    if (!line) {
      continue
    }

    const [nodeIdStr, value] = line.split('\t')
    const nodeId = parseInt(nodeIdStr, 10)
    if (!Number.isNaN(nodeId) && value) {
      map.set(nodeId, value)
    }
  }

  return map
}

function loadSectionFeature<T>(filePath: string, transform: (value: string) => T | undefined): Map<number, T> {
  const lines = readFileSync(filePath, 'utf8').split(/\r?\n/)
  const map = new Map<number, T>()
  let nodeId = 0

  for (const raw of lines) {
    if (!raw || raw.startsWith('@')) {
      continue
    }

    const line = raw.trim()
    if (!line) {
      continue
    }

    nodeId += 1
    const transformed = transform(line)
    if (transformed !== undefined) {
      map.set(nodeId, transformed)
    }
  }

  return map
}

type SlotRange = [number, number]

function loadOslots(filePath: string): Map<number, SlotRange[]> {
  const lines = readFileSync(filePath, 'utf8').split(/\r?\n/)
  const ranges = new Map<number, SlotRange[]>()
  let currentNode: number | null = null

  for (const raw of lines) {
    if (!raw || raw.startsWith('@')) {
      continue
    }

    const line = raw.trim()
    if (!line) {
      continue
    }

    const explicitMatch = line.match(/^(\d+)\s+(.*)$/)

    if (explicitMatch) {
      currentNode = parseInt(explicitMatch[1], 10)
      const rest = explicitMatch[2].trim()
      ranges.set(currentNode, rest ? parseRanges(rest) : [])
    } else if (currentNode !== null) {
      currentNode += 1
      ranges.set(currentNode, parseRanges(line))
    }
  }

  return ranges
}

function parseRanges(payload: string): SlotRange[] {
  const parts = payload.split(/\s+/).filter(Boolean)
  const ranges: SlotRange[] = []
  for (const part of parts) {
    if (part.includes('-')) {
      const [startStr, endStr] = part.split('-')
      ranges.push([parseInt(startStr, 10), parseInt(endStr, 10)])
    } else {
      const point = parseInt(part, 10)
      ranges.push([point, point])
    }
  }
  return ranges
}

function assignFeatureToSlots(
  oslots: Map<number, SlotRange[]>,
  feature: Map<number, string>,
  allowedNodeTypes: string[],
  valueFilter?: (value: string) => boolean
): Map<number, string[]> {
  const assignments = new Map<number, string[]>()

  for (const [nodeId, value] of feature.entries()) {
    const nodeType = getNodeType(nodeId)
    if (!nodeType || !allowedNodeTypes.includes(nodeType)) {
      continue
    }

    if (!value) {
      continue
    }

    if (valueFilter && !valueFilter(value)) {
      continue
    }

    const ranges = oslots.get(nodeId)
    if (!ranges) {
      continue
    }

    for (const [start, end] of ranges) {
      for (let slot = start; slot <= end; slot++) {
        if (!assignments.has(slot)) {
          assignments.set(slot, [])
        }
        const list = assignments.get(slot)!
        if (!list.includes(value)) {
          list.push(value)
        }
      }
    }
  }

  return assignments
}

function buildSectionAssignments(
  ranges: Map<number, SlotRange[]>,
  values: Map<number, string | number>,
  mapper: (value: string | number) => string | number | undefined,
  numSlots: number
): Array<string | number | undefined> {
  const assignments: Array<string | number | undefined> = new Array(numSlots + 1)

  for (const [nodeId, slotRanges] of ranges.entries()) {
    const nodeType = getNodeType(nodeId)
    if (!nodeType || (nodeType !== 'book' && nodeType !== 'chapter' && nodeType !== 'verse')) {
      continue
    }

    const rawValue = values.get(nodeId)
    if (rawValue === undefined) {
      continue
    }

    const mapped = mapper(rawValue)
    if (mapped === undefined) {
      continue
    }

    for (const [start, end] of slotRanges) {
      for (let slot = start; slot <= end; slot++) {
        assignments[slot] = mapped
      }
    }
  }

  return assignments
}

interface OccurrenceRow {
  id: string
  aramaic_word_id: string | null
  book: string
  chapter: number
  verse: number
  word_index: number | null
  passage: string
  form: string
}

interface BhsaWordData {
  slot: number
  book: string
  chapter: number
  verse: number
  wordIndex: number
  lexeme: string
  lexemeCons: string
  frequency: number | null
  sp: string
  pdp: string
  clauseDomains: string[]
  clauseRelations: string[]
  phraseFunctions: string[]
}

async function fetchAllOccurrences(): Promise<OccurrenceRow[]> {
  const results: OccurrenceRow[] = []
  const pageSize = 1000
  let page = 0

  while (true) {
    const from = page * pageSize
    const to = from + pageSize - 1
    const { data, error } = await supabase
      .from('aramaic_occurrences')
      .select('id, aramaic_word_id, book, chapter, verse, word_index, passage, form')
      .order('book', { ascending: true })
      .order('chapter', { ascending: true })
      .order('verse', { ascending: true })
      .order('word_index', { ascending: true, nullsFirst: false })
      .range(from, to)

    if (error) {
      throw new Error(`Failed to load aramaic_occurrences: ${error.message}`)
    }

    if (!data || data.length === 0) {
      break
    }

    results.push(...(data as OccurrenceRow[]))

    if (data.length < pageSize) {
      break
    }

    page += 1
  }

  return results
}

async function fetchAramaicWordDetails(ids: string[]): Promise<Map<string, Record<string, any>>> {
  const details = new Map<string, Record<string, any>>()
  const pageSize = 200

  for (let i = 0; i < ids.length; i += pageSize) {
    const chunk = ids.slice(i, i + pageSize)
    console.log(`   🔄 Fetching aramaic word metadata chunk ${Math.floor(i / pageSize) + 1}/${Math.ceil(ids.length / pageSize)} (size ${chunk.length})`)
    const { data, error } = await supabase
      .from('aramaic_words')
      .select(
        'id, strongs_number, lemma, definition, transliteration, phonetic, part_of_speech, gender, grammatical_number, state, stem, conjugation, semantic_domain, cognates'
      )
      .in('id', chunk)

    if (error) {
      throw new Error(`Failed to load aramaic word metadata: ${error.message}`)
    }

    if (data) {
      for (const row of data) {
        details.set(row.id, row as Record<string, any>)
      }
    }
  }

  return details
}

async function main() {
  console.log('🎯 BHSA Enrichment for Aramaic Occurrences')
  console.log('═══════════════════════════════════════════════════\n')

  const baseDirArg = process.argv.find((arg) => arg.startsWith('--dir='))
  const baseDir = baseDirArg ? baseDirArg.replace('--dir=', '').trim() : resolve(process.cwd(), 'data', 'hebrew-raw')
  const tfDir = resolve(baseDir, 'bhsa')

  if (!existsSync(tfDir)) {
    console.error(`❌ BHSA Text-Fabric directory not found at ${tfDir}.`)
    process.exit(1)
  }

  console.log('📥 Loading BHSA word-level features...')
  const wordForms = loadWordFeature(join(tfDir, 'g_word_utf8.tf'), (value) => value)
  const lexemes = loadWordFeature(join(tfDir, 'g_lex_utf8.tf'), (value) => value)
  const lexemesCons = loadWordFeature(join(tfDir, 'g_cons_utf8.tf'), (value) => value)
  const frequencies = loadWordFeature(join(tfDir, 'freq_lex.tf'), (value) => (value ? parseInt(value, 10) : null))
  const spTags = loadWordFeature(join(tfDir, 'sp.tf'), (value) => value)
  const pdpTags = loadWordFeature(join(tfDir, 'pdp.tf'), (value) => value)
  const clauseDomainFeature = loadNodeFeature(join(tfDir, 'domain.tf'))
  const clauseRelationFeature = loadNodeFeature(join(tfDir, 'rela.tf'))
  const phraseFunctionFeature = loadNodeFeature(join(tfDir, 'function.tf'))

  const numSlots = wordForms.reduce((max, value, index) => (value !== undefined ? Math.max(max, index) : max), 0)
  console.log(`   ✅ Loaded word features for ${numSlots.toLocaleString()} slots.`)

  console.log('📥 Loading BHSA section features (book/chapter/verse)...')
  const bookValues = loadSectionFeature(join(tfDir, 'book.tf'), (value) => value)
  const chapterValues = loadSectionFeature(join(tfDir, 'chapter.tf'), (value) => parseInt(value, 10))
  const verseValues = loadSectionFeature(join(tfDir, 'verse.tf'), (value) => parseInt(value, 10))
  const oslots = loadOslots(join(tfDir, 'oslots.tf'))

  const clauseDomainAssignments = assignFeatureToSlots(oslots, clauseDomainFeature, ['clause'], (value) => value !== 'NA')
  const clauseRelationAssignments = assignFeatureToSlots(oslots, clauseRelationFeature, ['clause'], (value) => value !== 'NA' && value !== '?')
  const phraseFunctionAssignments = assignFeatureToSlots(oslots, phraseFunctionFeature, ['phrase'], (value) => value !== 'NA')

  const bookAssignments = buildSectionAssignments(
    oslots,
    bookValues,
    (value) => BHSA_BOOK_MAP[String(value)] ?? undefined,
    numSlots
  )

  const chapterAssignments = buildSectionAssignments(
    oslots,
    chapterValues,
    (value) => (typeof value === 'number' ? value : parseInt(String(value), 10)),
    numSlots
  )

  const verseAssignments = buildSectionAssignments(
    oslots,
    verseValues,
    (value) => (typeof value === 'number' ? value : parseInt(String(value), 10)),
    numSlots
  )

  const bhsaWords: BhsaWordData[] = []
  let lastKey = ''
  let wordIndex = 0

  for (let slot = 1; slot <= numSlots; slot++) {
    const book = bookAssignments[slot]
    const chapter = chapterAssignments[slot]
    const verse = verseAssignments[slot]

    if (!book || typeof chapter !== 'number' || typeof verse !== 'number') {
      continue
    }

    const key = `${book}|${chapter}|${verse}`
    if (key !== lastKey) {
      wordIndex = 1
      lastKey = key
    } else {
      wordIndex += 1
    }

    bhsaWords.push({
      slot,
      book,
      chapter,
      verse,
      wordIndex,
      lexeme: lexemes[slot] || '',
      lexemeCons: lexemesCons[slot] || '',
      frequency: frequencies[slot] ?? null,
      sp: spTags[slot] || '',
      pdp: pdpTags[slot] || '',
      clauseDomains: clauseDomainAssignments.get(slot) ?? [],
      clauseRelations: clauseRelationAssignments.get(slot) ?? [],
      phraseFunctions: phraseFunctionAssignments.get(slot) ?? [],
    })
  }

  console.log(`   ✅ Prepared ${bhsaWords.length.toLocaleString()} BHSA word records.`)

  console.log('\n📡 Fetching existing aramaic occurrences from Supabase...')
  const occurrences = await fetchAllOccurrences()
  console.log(`   ✅ Retrieved ${occurrences.length.toLocaleString()} occurrences.`)

  const occurrenceMap = new Map<string, OccurrenceRow>()
  let missingWordIndexCount = 0

  for (const occurrence of occurrences) {
    if (occurrence.word_index == null) {
      missingWordIndexCount += 1
      continue
    }
    const key = `${occurrence.book}|${occurrence.chapter}|${occurrence.verse}|${occurrence.word_index}`
    occurrenceMap.set(key, occurrence)
  }

  if (missingWordIndexCount) {
    console.warn(`⚠️  ${missingWordIndexCount} occurrences lacked word_index and were skipped.`)
  }

  const updates: any[] = []
  const frequencyByWord = new Map<string, number>()
  let matched = 0
  let missingMatches = 0

  for (const word of bhsaWords) {
    const key = `${word.book}|${word.chapter}|${word.verse}|${word.wordIndex}`
    const occurrence = occurrenceMap.get(key)
    if (!occurrence) {
      missingMatches += 1
      continue
    }

    matched += 1
    updates.push({
      id: occurrence.id,
      passage: occurrence.passage,
      book: occurrence.book,
      chapter: occurrence.chapter,
      verse: occurrence.verse,
      form: occurrence.form,
      word_index: word.wordIndex,
      bhsa_slot: word.slot,
      bhsa_lexeme: word.lexeme,
      bhsa_lexeme_cons: word.lexemeCons,
      bhsa_sp: word.sp,
      bhsa_pdp: word.pdp,
      bhsa_frequency: word.frequency,
      bhsa_clause_domains: word.clauseDomains,
      bhsa_clause_relations: word.clauseRelations,
      bhsa_phrase_functions: word.phraseFunctions,
    })

    if (occurrence.aramaic_word_id) {
      frequencyByWord.set(
        occurrence.aramaic_word_id,
        (frequencyByWord.get(occurrence.aramaic_word_id) ?? 0) + 1
      )
    }
  }

  console.log(`\n🔗 Matched BHSA data to ${matched.toLocaleString()} occurrences.`)
  if (missingMatches) {
    console.warn(`⚠️  ${missingMatches.toLocaleString()} BHSA word records could not be matched.`)
  }

  if (!updates.length) {
    console.log('ℹ️ No updates to apply.')
    return
  }

  console.log('\n💾 Updating aramaic_occurrences with BHSA features...')
  const batchSize = 1000
  for (let i = 0; i < updates.length; i += batchSize) {
    const batch = updates.slice(i, i + batchSize)
    const { error } = await supabase
      .from('aramaic_occurrences')
      .upsert(batch, { onConflict: 'id' })

    if (error) {
      throw new Error(`Failed to upsert occurrences batch: ${error.message}`)
    }

    const progress = (((i + batch.length) / updates.length) * 100).toFixed(1)
    console.log(`   ✅ Updated ${batch.length} occurrences (${progress}%)`)
  }

  console.log('\n📈 Updating aramaic_words frequency counts...')
  const frequencyUpdates = Array.from(frequencyByWord.entries()).map(([id, frequency]) => ({
    id,
    frequency,
  }))

  if (frequencyUpdates.length) {
    const wordMeta = await fetchAramaicWordDetails(frequencyUpdates.map((item) => item.id))

    const enrichedUpdates = frequencyUpdates
      .map(({ id, frequency }) => {
        const meta = wordMeta.get(id)
        if (!meta) {
          return null
        }
        return {
          ...meta,
          frequency,
        }
      })
      .filter(Boolean) as Record<string, any>[]

    if (enrichedUpdates.length !== frequencyUpdates.length) {
      console.warn(
        `⚠️  Missing metadata for ${frequencyUpdates.length - enrichedUpdates.length} aramaic_words; frequency not updated for those entries.`
      )
    }

    for (let i = 0; i < enrichedUpdates.length; i += batchSize) {
      const batch = enrichedUpdates.slice(i, i + batchSize)
      const { error } = await supabase
        .from('aramaic_words')
        .upsert(batch, { onConflict: 'id' })

      if (error) {
        throw new Error(`Failed to upsert aramaic_words batch: ${error.message}`)
      }
    }
  }

  console.log('\n🎉 Aramaic BHSA enrichment complete!')
  console.log(`   → Updated occurrences: ${matched.toLocaleString()}`)
  console.log(`   → Updated lexeme frequencies: ${frequencyUpdates.length.toLocaleString()} words`)
}

main().catch((error) => {
  console.error('Unexpected error:', error)
  process.exit(1)
})


