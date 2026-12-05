import { readFileSync } from 'fs'
import { join } from 'path'
import { analyseLatinForm, type LatinFormAnalysis } from '@/lib/latin/lemmas'
import { latinKey } from '@/lib/latin/latin-key'
import { bestPhoneticDistance, soundKey } from '@/lib/services/phonetic-match'

export { latinKey } from '@/lib/latin/latin-key'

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
  /**
   * True for the 40 hand-written records (`L0001`–`L0040`). False for an
   * attested Clementine surface form, whose page carries no curated definition
   * and is deliberately `noindex`.
   */
  curated: boolean
  /**
   * Whitaker's Words readings for an uncurated form. Absent on the curated
   * records, whose gloss is Veritas's own. Present with an empty `readings`
   * array when the analyser could not read the spelling, so the page can say
   * so instead of inventing a gloss.
   */
  latin?: LatinFormAnalysis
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
 * Can this record render a truthful page?
 *
 * The 2026-12-04 fix refused every uncurated form because the surface had been
 * answering with a constant placeholder for a definition. That refusal was
 * right about the placeholder and wrong about the word: the 46,215 uncurated
 * records are surface forms the Clementine text actually prints, with a real
 * occurrence count and real verse coordinates. They have no gloss, and 117 of
 * them carry a one-word gloss whose lemma is often the surface form (`tu`
 * glossed "to you", `is` glossed "him"), which the audit found unreliable.
 *
 * The old `isEntry` conflated "has an authored definition" with "is a word a
 * reader may look up". This asks the second question:
 *
 *   - a curated record needs its authored definition, because on that page the
 *     definition is the whole claim;
 *   - an uncurated record needs an occurrence or a recorded count, because its
 *     page claims only that the Clementine text prints the form and how often.
 *     It gets no definition, no phonetic and no Strong's number. Whitaker's
 *     Words may supply readings; when it cannot, the page says no published
 *     definition is imported rather than filling the gap.
 */
function isServableLatinRecord(word: LatinRecord): boolean {
  if (!word.id || !word.lemma.trim()) return false
  if (word.curated) return Boolean(word.definition.trim())
  return word.frequency > 0 || word.occurrences.length > 0
}

/** Every record the entry page may render. */
function entries(): LatinRecord[] {
  return load().filter(isServableLatinRecord)
}

/** The 40 hand-written records, the only ones the browse index and sitemap list. */
function curatedEntries(): LatinRecord[] {
  return entries().filter((word) => word.curated)
}

/** True when an id names one of the 40 curated records. */
export function isCuratedLatinId(id: string): boolean {
  const key = id.trim().toUpperCase()
  return curatedEntries().some((word) => word.id.toUpperCase() === key)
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

/** `Deuteronomy 26:19` → its three coordinates, so the page can link the verse. */
function parsePassage(passage: string): { book: string; chapter: number; verse: number } | null {
  const match = passage.trim().match(/^(.*\S)\s+(\d+):(\d+)$/)
  if (!match) return null
  const chapter = Number(match[2])
  const verse = Number(match[3])
  if (!Number.isFinite(chapter) || !Number.isFinite(verse)) return null
  return { book: match[1], chapter, verse }
}

function toEntry(word: LatinRecord): LatinLexiconEntry {
  const curated = Boolean(word.curated && word.definition.trim())
  // An uncurated record is a form, not a headword with a Veritas gloss. Its
  // only definition source is Whitaker's Words, read from the committed
  // dictionary file for the spelling the Clementine text prints. The 117
  // one-word glosses stored on uncurated rows are deliberately not shown: the
  // 2026-12-04 audit found their headword is often the surface form, and a
  // gloss may only come from the 40 curated records or Whitaker's Words.
  const printed = word.occurrences[0]?.form || word.transliteration || word.lemma
  const analysis = curated ? undefined : analyseLatinForm(printed)

  return {
    language: 'latin',
    strongsNumber: word.id,
    lemma: word.lemma,
    transliteration: word.transliteration,
    phonetic: curated ? word.phonetic : '',
    definition: curated ? word.definition : '',
    partOfSpeech: curated ? word.partOfSpeech : analysis?.readings[0]?.partOfSpeech || '',
    note: curated ? word.note : '',
    frequency: word.frequency,
    semanticDomain: curated ? ['Clementine Vulgate'] : [],
    grammar: [],
    cognates: word.cognates,
    curated,
    ...(analysis ? { latin: analysis } : {}),
    occurrences: word.occurrences.map((item) => {
      const place = parsePassage(item.passage)
      return {
        passage: item.passage,
        book: place?.book || '',
        chapter: place?.chapter ?? null,
        verse: place?.verse ?? null,
        form: item.form,
        forms: item.form ? [item.form] : [],
        contextWindow: item.context || '',
        words: latinContextWords(item.context || item.form),
        english: '',
        englishVersion: '',
      }
    }),
  }
}

function rank(word: LatinRecord, needle: string, needleSound: string): number {
  const compact = needle.toLowerCase().replace(/[^a-z0-9]/g, '')
  const lemma = word.lemma.toLowerCase()
  const transliteration = word.transliteration.toLowerCase()
  if (word.id.toLowerCase() === needle.toLowerCase() || lemma === needle.toLowerCase() || transliteration === compact) return 0
  if (needleSound && (soundKey(word.lemma) === needleSound || soundKey(word.transliteration) === needleSound)) return 1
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
    const needleSound = soundKey(q)
    chosen = all
      .map((word) => ({ word, rank: rank(word, q, needleSound) }))
      .filter((item) => item.rank < 9)
      // Curated first on an equal rank: a reader who types `verbum` reaches
      // the hand-written entry, not a same-spelling Vulgate form. The rank
      // still leads, so an exact uncurated form beats a fuzzy curated one.
      .sort(
        (a, b) =>
          a.rank - b.rank ||
          Number(b.word.curated) - Number(a.word.curated) ||
          b.word.frequency - a.word.frequency ||
          a.word.lemma.localeCompare(b.word.lemma),
      )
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
 * The ids the Latin browse hub and the sitemap advertise: the 40 hand-written
 * records, not the 46k forms imported from the Clementine text.
 *
 * Those forms are servable and searchable, but they are not listed here and
 * not in the sitemap; 46k thin pages would re-open the crawl-budget problem
 * documented in AGENTS.md. Their entry pages declare `noindex, follow`.
 */
export function curatedLatinIds(): string[] {
  return curatedEntries()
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
