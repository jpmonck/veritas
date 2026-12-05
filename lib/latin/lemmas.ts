/**
 * Latin lemma hover data.
 *
 * `lib/data/latin-lemmas.json` is built offline by `scripts/build-latin-lemmas.py`
 * from William Whitaker's WORDS — a public-domain Latin dictionary and
 * morphological analyser — and committed, so nothing is analysed at request
 * time and no model produces a lemma or a gloss.
 *
 * What a reading means:
 *   - `lemma`  the dictionary headword the inflected form resolves to
 *   - `gloss`  the first sense printed in that dictionary entry, verbatim
 *   - `parse`  the morphology of this particular reading
 *   - `via`    how the form reached the lemma (`direct`, an enclitic, a
 *              syncope rewrite, or a prefix). Anything but `direct` is an
 *              inference and the card says so.
 *
 * Latin has no Strong's number. There is no canonical anchoring numeral for a
 * Latin word, so a reading can never link to the canon-wide index the way a
 * Greek or Hebrew chip does. This file is the honest maximum: a lemma, a part
 * of speech, a parse and a published dictionary sense.
 */
import { readFileSync } from 'fs'
import { join } from 'path'
import { latinKey } from '@/lib/latin/latin-key'

type LemmaRow = { h: string; p: string; g: string }

type Payload = {
  source: string
  licence: string
  attribution: string
  sourceUrl: string
  generatedBy: string
  lemmas: LemmaRow[]
  /** Distinct parse strings, referenced by index from each form row. */
  parses: string[]
  /** Distinct `via` markers, referenced by index from each form row. */
  vias: string[]
  /** latinKey(form) -> [[lemmaIndex, parseIndex, viaIndex], ...], best first. */
  forms: Record<string, number[][]>
  lemmaWeights?: number[]
  parseWeights?: number[]
  counts: { formsAnalysed: number; formsUnresolved: number; lemmas: number }
}

export type LatinReading = {
  lemma: string
  partOfSpeech: string
  gloss: string
  parse: string
  via: string
}

/** One run of the verse text: a word (with readings) or the text between them. */
export type LatinSegment = {
  text: string
  /** Present only for word runs; empty when the dictionary could not read it. */
  readings?: LatinReading[]
}

export type LatinHover = {
  source: string
  attribution: string
  sourceUrl: string
  licence: string
  coverage: { formsAnalysed: number; formsUnresolved: number; lemmas: number }
  segments: LatinSegment[]
}

let payload: Payload | null = null

function load(): Payload {
  if (payload) return payload
  const file = join(process.cwd(), 'lib/data/latin-lemmas.json')
  payload = JSON.parse(readFileSync(file, 'utf8')) as Payload
  return payload
}

/**
 * Whether the Latin hover card is served at all.
 *
 * Opt-in, because a card that states a lemma is a stronger claim than plain
 * text, and the flag is how the claim is withdrawn without a deploy.
 */
export function latinHoverEnabled(): boolean {
  const value = (process.env.LATIN_LEMMA_HOVER ?? '').trim()
  if (value === '1' || value.toLowerCase() === 'true') return true
  if (value === '0' || value.toLowerCase() === 'false') return false
  return process.env.NODE_ENV !== 'production'
}

const PART_OF_SPEECH: Record<string, string> = {
  N: 'noun',
  V: 'verb',
  ADJ: 'adjective',
  ADV: 'adverb',
  PRON: 'pronoun',
  PACK: 'pronoun',
  PREP: 'preposition',
  CONJ: 'conjunction',
  INTERJ: 'interjection',
  NUM: 'numeral',
  VPAR: 'participle',
  SUPINE: 'supine',
}

const WORD_RUN = /[A-Za-zÀ-ÿÆæŒœ]+/g

/**
 * The headword as it should read in the card.
 *
 * For an indeclinable preposition the builder prints Whitaker's own part-of-
 * speech marker after the stem (`in  PREP`, 49 entries). The card prints the
 * part of speech on the next line, so the marker is dropped here rather than
 * shown twice. Nothing else is rewritten: the stems and endings are the
 * dictionary's.
 */
function displayHeadword(value: string): string {
  return value.replace(/\s+/g, ' ').replace(/\s+PREP$/, '').trim()
}

function readingsFor(key: string): LatinReading[] {
  const data = load()
  const rows = data.forms[key]
  if (!rows) return []
  const readings: LatinReading[] = []
  for (const [lemmaIndex, parseIndex, viaIndex] of rows) {
    const lemma = data.lemmas[lemmaIndex]
    if (!lemma) continue
    const reading: LatinReading = {
      lemma: displayHeadword(lemma.h),
      partOfSpeech: PART_OF_SPEECH[lemma.p] ?? lemma.p.toLowerCase(),
      gloss: lemma.g,
      parse: data.parses[parseIndex] ?? '',
      via: data.vias[viaIndex] ?? 'direct',
    }
    if (readings.some((other) => other.lemma === reading.lemma && other.parse === reading.parse)) continue
    readings.push(reading)
  }
  return readings
}

/**
 * Split the verse into the runs it already has, and give each word its readings.
 *
 * The text is never re-punctuated, re-cased or re-spaced: a segment's `text` is
 * the original slice, so the rendered verse is byte-identical to the Vulgate
 * line when the hover is off.
 */
export function analyseLatin(text: string): LatinHover {
  const data = load()
  const segments: LatinSegment[] = []
  const source = text ?? ''
  let cursor = 0
  for (const match of source.matchAll(WORD_RUN)) {
    const start = match.index ?? 0
    if (start > cursor) segments.push({ text: source.slice(cursor, start) })
    segments.push({ text: match[0], readings: readingsFor(latinKey(match[0])) })
    cursor = start + match[0].length
  }
  if (cursor < source.length) segments.push({ text: source.slice(cursor) })
  return {
    source: data.source,
    attribution: data.attribution,
    sourceUrl: data.sourceUrl,
    licence: data.licence,
    coverage: data.counts,
    segments,
  }
}

/** Readings for a single word, for tests and for the word-study surface. */
export function latinReadings(form: string): LatinReading[] {
  return readingsFor(latinKey(form))
}

/**
 * One form's dictionary readings plus the attribution they must carry.
 *
 * The lexicon entry page uses this, not `latinReadings`, so the page and the
 * hover card print the same source sentence and the same licence — both read
 * the committed payload instead of typing the attribution into a component.
 * `readings` is empty when Whitaker's Words cannot read the spelling; the
 * caller states that rather than inventing a gloss.
 */
export type LatinFormAnalysis = {
  form: string
  readings: LatinReading[]
  source: string
  attribution: string
  licence: string
  sourceUrl: string
}

export function analyseLatinForm(form: string): LatinFormAnalysis {
  const data = load()
  return {
    form,
    readings: readingsFor(latinKey(form)),
    source: data.source,
    attribution: data.attribution,
    licence: data.licence,
    sourceUrl: data.sourceUrl,
  }
}

/**
 * The hover payload for a Latin verse, or nothing.
 *
 * Exported so the flag's two outcomes can be tested without a database: with
 * `LATIN_LEMMA_HOVER` off this returns null, `buildTranslateLayers` omits the
 * field entirely, and the rendered verse is byte-identical to the pre-hover
 * surface.
 */
export function latinHoverFor(
  latin: boolean,
  latinText: string | null | undefined,
): LatinHover | null {
  return latin && latinText && latinHoverEnabled() ? analyseLatin(latinText) : null
}
