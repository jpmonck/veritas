import { readFileSync } from 'fs'
import { join } from 'path'
import { bestPhoneticDistance, soundKey } from '@/lib/services/phonetic-match'

type LatinOccurrence = { passage: string; form: string; context?: string }

type LatinRecord = {
  id: string
  lemma: string
  transliteration: string
  phonetic: string
  definition: string
  partOfSpeech: string
  note: string
  frequency: number
  cognates: string[]
  curated: boolean
  occurrences: LatinOccurrence[]
}

export type LatinLexiconEntry = {
  language: 'latin'
  strongsNumber: string
  lemma: string
  transliteration: string
  phonetic: string
  definition: string
  partOfSpeech: string
  note: string
  frequency: number
  semanticDomain: string[]
  grammar: { label: string; value: string }[]
  cognates: string[]
  occurrences: Array<{
    passage: string
    book: string
    chapter: number | null
    verse: number | null
    form: string
    forms: string[]
    contextWindow: string
    words: { form: string; phonetic: string }[]
    english: string
    englishVersion: string
  }>
}

let records: LatinRecord[] | null = null

function load(): LatinRecord[] {
  if (records) return records
  const file = join(process.cwd(), 'lib/data/latin-clementine.json')
  const payload = JSON.parse(readFileSync(file, 'utf8')) as { words: Array<Partial<LatinRecord>> }
  records = payload.words.map((word) => ({
    id: String(word.id || ''),
    lemma: String(word.lemma || ''),
    transliteration: String(word.transliteration || word.lemma || ''),
    phonetic: String(word.phonetic || ''),
    definition: String(word.definition || ''),
    partOfSpeech: String(word.partOfSpeech || ''),
    note: String(word.note || ''),
    frequency: typeof word.frequency === 'number' ? word.frequency : 0,
    cognates: Array.isArray(word.cognates) ? word.cognates.map(String) : [],
    curated: Boolean(word.curated),
    occurrences: Array.isArray(word.occurrences) ? word.occurrences : [],
  }))
  return records
}

/**
 * A row may be served as a lexicon entry only when it is curated and has a real
 * headword and a real gloss. The 46,215 uncurated forms imported from the
 * Clementine text are not entries: 117 carry a one-word gloss whose lemma is
 * often the surface form (`tu` glossed "to you", `is` glossed "him"), and the
 * rest have no gloss at all. They stay in `latinAttestedForms()` (where "this
 * form is attested" is the whole claim) and never become `/lexicon/L####` pages.
 */
function isEntry(word: LatinRecord): boolean {
  return Boolean(word.curated && word.id && word.lemma.trim() && word.definition.trim())
}

function entries(): LatinRecord[] {
  return load().filter(isEntry)
}

/**
 * The fold every Latin lookup in the app uses: case, the ligatures, i/j, and
 * accents removed, letters only. `scripts/build-latin-lemmas.py` has to apply
 * exactly this fold; it is exported so the two cannot drift.
 */
export function latinKey(value: string): string {
  const text = value.toLowerCase().replace(/æ/g, 'ae').replace(/œ/g, 'oe').replace(/j/g, 'i')
  return text.normalize('NFD').replace(/\p{M}/gu, '').replace(/[^a-z]/g, '')
}

let latinSounds: Map<string, string> | null = null

function soundMap(): Map<string, string> {
  if (latinSounds) return latinSounds
  const map = new Map<string, string>()
  for (const word of load()) {
    if (!word.phonetic) continue
    const listed = word.definition.match(/Forms in this edition: ([^.]+)/)
    const forms = listed ? listed[1].split(',').map((item) => item.trim()) : []
    for (const form of [word.lemma, word.transliteration, ...forms]) {
      const key = latinKey(form)
      if (key && !map.has(key)) map.set(key, word.phonetic)
    }
  }
  latinSounds = map
  return map
}

function latinContextWords(context: string): { form: string; phonetic: string }[] {
  const sounds = soundMap()
  return context
    .split(/\s+/)
    .filter(Boolean)
    .map((form) => ({ form, phonetic: sounds.get(latinKey(form)) || latinKey(form) }))
}

function toEntry(word: LatinRecord): LatinLexiconEntry {
  return {
    language: 'latin',
    strongsNumber: word.id,
    lemma: word.lemma,
    transliteration: word.transliteration,
    phonetic: word.phonetic,
    definition: word.definition,
    partOfSpeech: word.partOfSpeech,
    note: word.note,
    frequency: word.frequency,
    semanticDomain: word.curated ? ['Clementine Vulgate'] : [],
    grammar: [],
    cognates: word.cognates,
    occurrences: word.occurrences.map((item) => ({
      passage: item.passage,
      book: '',
      chapter: null,
      verse: null,
      form: item.form,
      forms: item.form ? [item.form] : [],
      contextWindow: item.context || '',
      words: latinContextWords(item.context || item.form),
      english: '',
      englishVersion: '',
    })),
  }
}

function rank(word: LatinRecord, needle: string): number {
  const compact = needle.toLowerCase().replace(/[^a-z0-9]/g, '')
  const lemma = word.lemma.toLowerCase()
  const transliteration = word.transliteration.toLowerCase()
  if (word.id.toLowerCase() === needle.toLowerCase() || lemma === needle.toLowerCase() || transliteration === compact) return 0
  if (soundKey(needle) && (soundKey(word.lemma) === soundKey(needle) || soundKey(word.transliteration) === soundKey(needle))) return 1
  const distance = bestPhoneticDistance(needle, [word.lemma, word.transliteration, word.phonetic])
  if (distance === 0) return 1
  const head = word.definition.split('.')[0]?.toLowerCase() || ''
  if (compact.length >= 3 && head.split(/[^a-z]+/).includes(compact)) return 2
  if (distance === 1) return 4
  if (needle.length >= 3 && word.definition.toLowerCase().includes(needle.toLowerCase())) return 5
  return 9
}

export function searchLatinLexicon(options: {
  q?: string
  letter?: string
  offset?: number
  limit?: number
}): { words: LatinLexiconEntry[] } {
  const limit = Math.min(Math.max(options.limit ?? 40, 1), 80)
  const offset = Math.max(options.offset ?? 0, 0)
  const q = (options.q || '').trim()
  const letter = (options.letter || '').toLowerCase().replace(/[^a-z]/g, '').slice(0, 1)
  const all = entries()

  let chosen: LatinRecord[]
  if (q) {
    chosen = all
      .map((word) => ({ word, rank: rank(word, q) }))
      .filter((item) => item.rank < 9)
      .sort((a, b) => a.rank - b.rank || b.word.frequency - a.word.frequency || a.word.lemma.localeCompare(b.word.lemma))
      .map((item) => item.word)
  } else if (letter) {
    chosen = all
      .filter((word) => word.transliteration.toLowerCase().startsWith(letter))
      .sort((a, b) => b.frequency - a.frequency || a.lemma.localeCompare(b.lemma))
  } else {
    chosen = all.sort((a, b) => b.frequency - a.frequency)
  }

  return { words: chosen.slice(offset, offset + limit).map(toEntry) }
}

export function getLatinLexiconEntry(id: string): LatinLexiconEntry | null {
  const key = id.trim().toUpperCase()
  const word = entries().find((item) => item.id.toUpperCase() === key)
  return word ? toEntry(word) : null
}

/**
 * The entries the Latin lexicon shows when you open it with no query: the
 * hand-curated words, not the 46k forms imported from the Clementine text.
 * The sitemap uses this to advertise only pages with a real entry behind them.
 */
export function curatedLatinIds(): string[] {
  return entries()
    .map((word) => word.id)
    .filter(Boolean)
}

/**
 * One attested Vulgate surface form, for the heard-word surface.
 *
 * Latin has no lexicon entry to attach a sound to in the Hebrew/Greek sense:
 * the corpus stores the Clementine *text*, and this file is the 46k-form
 * vocabulary imported from it. So a heard-word match here can only say "this
 * form is attested in the Vulgate", never "this is what it means".
 *
 * `frequency` is the form's own recorded count for a corpus form. It is `null`
 * for an inflected form listed under a curated entry, because the curated
 * record's frequency counts the whole headword and attributing it to one
 * inflection would be a false count.
 */
export interface LatinAttestedForm {
  form: string
  frequency: number | null
  example: string | null
  curatedId: string | null
}

let attested: LatinAttestedForm[] | null = null

/**
 * Every surface form this corpus records, deduplicated by folded spelling.
 *
 * Two records can carry the same spelling (the import split one headword across
 * several rows — `sum` appears six times). The merged row keeps the highest
 * recorded count and the first example, so the card never shows one spelling
 * twice with two different counts.
 */
export function latinAttestedForms(): LatinAttestedForm[] {
  if (attested) return attested
  const merged = new Map<string, LatinAttestedForm>()
  const remember = (candidate: LatinAttestedForm): void => {
    const key = latinKey(candidate.form)
    if (!key) return
    const existing = merged.get(key)
    if (!existing) {
      merged.set(key, candidate)
      return
    }
    merged.set(key, {
      form: existing.form.length <= candidate.form.length ? existing.form : candidate.form,
      frequency:
        candidate.frequency === null
          ? existing.frequency
          : existing.frequency === null
            ? candidate.frequency
            : Math.max(existing.frequency, candidate.frequency),
      example: existing.example ?? candidate.example,
      curatedId: existing.curatedId ?? candidate.curatedId,
    })
  }

  for (const word of load()) {
    if (word.curated) {
      // A curated entry knows its own inflected forms and the verse each was
      // read in, so those forms are attested even though the corpus vocabulary
      // list does not enumerate every one of them.
      const forms = word.occurrences.length > 0
        ? word.occurrences.map((item) => ({ form: item.form, example: item.passage }))
        : [{ form: word.lemma, example: null }]
      for (const item of forms) {
        remember({
          form: item.form,
          frequency: null,
          example: item.example,
          curatedId: word.id || null,
        })
      }
    } else {
      remember({
        form: word.lemma,
        frequency: word.frequency,
        example: word.occurrences[0]?.passage ?? null,
        curatedId: null,
      })
    }
  }

  attested = [...merged.values()]
  return attested
}
