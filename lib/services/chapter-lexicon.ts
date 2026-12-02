import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { BIBLE_BOOKS } from '@/lib/constants/books'
import { englishChapterSources } from '@/lib/bible/hebrew-versification'
import { spokenReading } from '@/lib/services/spoken-reading'
import type { LexiconLanguage } from '@/lib/services/lexicon-catalog'
import type { OccurrenceRowOrigin } from '@/lib/services/occurrence-merge'
import { fetchMorphemesForOccurrences } from '@/lib/services/hebrew-morphemes'
import type { HebrewMorphemeReading } from '@/lib/schemas/theological'
import {
  asTextBase,
  isMissingTextBaseColumn,
  type TextBase,
} from '@/lib/bible/text-base'
import {
  loadPersonalLexiconEntries,
  resolveLexicalGloss,
  type LexicalGlossResolution,
  type PersonalLexiconViewer,
} from '@/lib/services/personal-lexicon'

export interface ChapterLexiconWord {
  form: string
  phonetic: string
  strongsNumber: string
  lemma: string
  gloss: string
  /**
   * Set when `gloss` is the curated reference work's entry for this number
   * rather than a head read out of `word.definition`, whose stored shape was a
   * fragment. The card cites the work by name.
   */
  glossSource?: 'tbesg'
  /**
   * The source lexicon's stored occurrence count for the lemma, when the entry
   * carries one. This is the figure the entry page publishes ("N occurrences
   * in the source lexicon"); it is read from the row, not counted here.
   */
  frequency?: number
  /**
   * Related forms named by the source lexicon's own entry. They are stored
   * lemmas without a number of their own here, so a reply may name them as
   * related but may not gloss or number them.
   */
  cognates?: string[]
  language: LexiconLanguage
  /**
   * The lexicon entry's own part of speech, when the source row carries one.
   * The topic word slice uses it to drop closed-class entries (pronouns,
   * particles, conjunctions, prepositions, the article) rather than guessing
   * from an English gloss. The Aramaic union view does not expose the column,
   * so those rows read it from `aramaic_words` beside the pronunciation.
   */
  partOfSpeech?: string
  /**
   * `backfill` means the word is absent from `aramaic_occurrences` and was
   * restored from `hebrew_occurrences`; its gloss and lemma therefore come
   * from `hebrew_words`, not `aramaic_words`. The language stays the verse's
   * language so the reader's script and screen-reader tag do not change.
   */
  origin: OccurrenceRowOrigin
  /**
   * Which Greek tradition the word's verse belongs to. `null` for Hebrew and
   * Aramaic (the distinction is Greek-only), and for a verse whose rows
   * disagree, which the importer never writes.
   */
  textBase: TextBase | null
  /**
   * Present only when the caller supplied a viewer and that user has a
   * personal row affecting this word. `gloss` above is then the layer that
   * answered, and this records which layer it was so the reader can label it.
   */
  personal?: LexicalGlossResolution
  /**
   * Present only when the occurrence has no single `hebrew_word_id` and the
   * child table stores its split. Each component is rendered on its own, and
   * `gloss` above is then the composition of the parts (`to/for me`), not a
   * dictionary sense: a fused form has no one lemma.
   */
  morphemes?: HebrewMorphemeReading[]
}

export interface ChapterLexiconVerse {
  verse: number
  language: LexiconLanguage
  ordered: boolean
  /** Set when every word in the verse shares one Greek base. */
  textBase: TextBase | null
  words: ChapterLexiconWord[]
}

export interface ChapterLexicon {
  book: string
  chapter: number
  verses: ChapterLexiconVerse[]
}

const ARAMAIC_CHAPTERS: Record<string, number[]> = {
  Ezra: [4, 5, 6, 7],
  Daniel: [2, 3, 4, 5, 6, 7],
  Jeremiah: [10],
}

interface RawWord {
  verse: number
  form: string
  index: number | null
  context: string
  strongsNumber: string
  lemma: string
  phonetic: string
  gloss: string
  glossSource?: 'tbesg'
  frequency?: number
  cognates?: string[]
  partOfSpeech?: string
  language: LexiconLanguage
  textBase: TextBase | null
  origin?: OccurrenceRowOrigin
  occurrenceId?: string
  /** True when the occurrence has no `hebrew_word_id` and needs its child rows. */
  needsMorphemes?: boolean
  morphemes?: HebrewMorphemeReading[]
}

// One client per database, so the knowledge that `text_base` is absent can be
// cached for the client's lifetime instead of every chapter paying for a
// failed round-trip.
const corpusClients = new Map<string, SupabaseClient>()

/**
 * Clients already seen to lack `greek_occurrences.text_base`, i.e. ones talking
 * to a database where the TR migration has not been applied. This is only set
 * from an actual unknown-column response; once the column exists the flag is
 * never consulted, so TR rows are not silently served as NA.
 */
const clientsWithoutTextBase = new WeakSet<SupabaseClient>()

function corpus(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  if (!url || !key) return null
  const cached = corpusClients.get(url)
  if (cached) return cached
  const client = createClient(url, key, { auth: { persistSession: false } })
  corpusClients.set(url, client)
  return client
}

function asText(value: unknown): string {
  return typeof value === 'string' ? value.trim() : ''
}

function asIndex(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? value : null
}

/**
 * A stored definition's fields, as the Strong's-derived records concatenate
 * them: the sense, then the KJV renderings, then the derivation. Only the first
 * field is a gloss.
 */
const DEFINITION_FIELD_LABEL = /^(?:KJV|Derivation|Usage|BDB|Strong's Definition)\s*:/i

/**
 * A clause that names where a word comes from rather than what it means.
 *
 * Greek records sometimes open with the tail of that clause ("compare G5316
 * (φαίνω)); luminousness …"), which has to be dropped before the sense. The
 * lead-in is what tells the two apart: a gloss of one's own can also end in
 * "(…);" ("a neighbour (as adjoining one's ground); by implication, a friend"),
 * and cutting there threw the head sense away.
 */
const DERIVATION_CLAUSE =
  /^(?:from|of\b|akin|compare|perhaps|prob(?:ably)?|possibly|causative|caus\.|a\s+(?:prolonged|primary|derivative|diminutive|strengthened|compound|root|form)|apparently|probably|by\s+analogy|derivation)\b/i

/**
 * A head that continues a clause instead of starting one: the record lost its
 * opening ("figuratively, a magistrate; by Hebraism, very" for G2316, whose
 * sense is "a deity … the supreme Divinity").
 */
const TAIL_CLAUSE =
  /^(?:figuratively|literally|by\s+implication|by\s+extension|by\s+analogy|specially|especially|i\.e\.|while|used|also|compare|akin|perhaps\s+(?:akin|by|rather|from)|prob(?:ably)?\s+akin)\b/i

/**
 * Apparatus a fused-form component's head line can still carry.
 *
 * The Hebrew prefix records are the measured case: their definition is a head
 * sense, then a morphology note, then a cross-reference tail
 * (`in/on/with\n\nPrefix beth: in, among, with, Variants: - H9003 = ⇒ H9003`).
 * `cutGloss` already stops at the head *line*; these clauses sit on that line,
 * so a morpheme that skipped them published `Variants: …` and the Strong's/BDB
 * field dump beside the part's surface.
 */
const MORPHEME_APPARATUS = /\s+(?:Variants|Strong's Definition|Usage|BDB)\s*:.*$/i

/** "Aramaic equivalent: …", "Hebrew of …": a cognate note, not the sense. */
const MORPHEME_EQUIVALENT = /\s+(?:Aramaic|Hebrew)\s+(?:equivalent|of)\b.*$/i

/** Numbered sub-senses ("1) … 1a) …"), the same cut `cutGloss` makes. */
const MORPHEME_NUMBERED = /\s+\d+[a-z]?\).*$/i

/**
 * Apparatus that sits *inside* the head line, not under it.
 *
 * Most records put the cross-reference tail on its own line, where reading the
 * head line already excludes it. A minority write the whole entry on one line:
 * the object marker (`H853`, 464 characters of cognate note, `Variants:`,
 * `Strong's Definition:`, `Usage:` and `BDB:` after a 118-character sense) and
 * the part records `H9008`–`H9019` (`Prefix hé article: "the" … Variants: -
 * H9009 = ⇒ H9009`). `cutGloss` reads one line and the `|` field boundary, so
 * those thirteen Hebrew rows published the dump as the card's gloss — the same
 * defect `morphemeGloss` was added for, one level up. Census 2026-11-18: 13 of
 * 8,724 Hebrew rows, 0 of 5,699 Greek, 0 of 641 Aramaic; no row blanks, because
 * every one of them keeps its sense before the first marker.
 *
 * The leading `(?:^|\s)` lets one expression serve both the "cut from here"
 * search and the "this line opens with apparatus" check.
 */
const INLINE_APPARATUS =
  /(?:^|\s)(?:Aramaic|Hebrew)\s+(?:equivalent|of)\b|(?:^|\s)(?:Variants|Strong's Definition|Usage|BDB)\s*:/i

/**
 * The chapter chip's gloss: the headword sense, cut to six words, with the
 * lexicon's apparatus and an unclosed bracket removed. Use `fullGloss` for a
 * surface that is not budget-bound by the chapter payload.
 *
 * Exported because the `chapter-unit` route stores the same text in a different
 * contract (`lib/bible/verse-unit.ts`) and must not invent a second, subtly
 * different truncation rule.
 *
 * The stored `definition` is a field dump, so three shapes have to be read
 * before a gloss can come out of it:
 *
 * - The head sense is the **first `|` field**. `KJV:` and `Derivation:` are not
 *   glosses. Slicing the whole string and taking `[0]` after an etymology cut
 *   could land inside those fields and publish "KJV: I, me" as a gloss.
 * - A leading derivation clause is dropped **only when it reads like one**.
 *   The unconditional `indexOf(');')` cut this replaces erased the gloss of
 *   3,931 of 5,699 Greek words on 2026-11-17 — every record short enough for
 *   its closing "(…);" to sit within the first 160 characters — which is the
 *   reader's "no gloss stored" card. It also chopped 255 more heads midway
 *   ("a neighbour (as adjoining one's ground)" became "by implication, a
 *   friend"), a silent wrong answer rather than a blank one.
 * - A gloss may itself open with a parenthesis ("(properly, an adjective used
 *   as a noun) death"). Cutting inside an opener at position 0 used to delete
 *   the whole gloss; the stray opener is dropped instead.
 */
export function shortGloss(definition: string): string {
  return cutGloss(definition, 6)
}

/**
 * The same head sense, uncut, for the surface that has room to read it.
 *
 * `shortGloss`'s six-word cap is a chapter-payload budget, not an editorial
 * boundary: cutting "a brother (literally or figuratively) near or remote" at
 * six words publishes "…near", which reads as a machine error rather than a
 * short gloss. The chip list still takes `shortGloss`; the hover card takes
 * this, which stops at the same field, clause and bracket boundaries and only
 * omits the word count.
 */
export function fullGloss(definition: string): string {
  return cutGloss(definition, 0)
}

/**
 * The gloss for one component of a fused form (`hebrew_occurrence_morphemes`).
 *
 * A component's `definition` is the joined `hebrew_words` row for the part, so
 * it carries the same apparatus as every other stored definition — and it is
 * read on a surface that is smaller than either chip or card: the part's own
 * line under the word, plus the hover card's list. `shortGloss`'s six-word
 * budget cuts a real morphology note mid-phrase ("Prefix hé article: \"the\"
 * for a subject, not object" becomes "… for a"), so the part needs the head
 * sense whole rather than the chip's cut.
 *
 * `cutGloss` now removes the apparatus clauses that sit *on* the head line, so
 * this shape and the card's differ only in the six-word budget and in the
 * brackets a part skips (`[the]` opens the article record; `cutGloss` already
 * skips it). The line-level pass below stays because `withMorphemeGloss` is
 * also applied to rows a future serialiser builds itself, and because the
 * fallbacks must be explicit: a part with stored text is never blanked.
 *
 * Every published word is in the stored record — nothing is paraphrased or
 * invented.
 *
 * A record whose head is a bare reference ("Kue; hope; collection") keeps it:
 * the Strong's number is right and the entry really is that thin.
 */
export function morphemeGloss(definition: string): string {
  const tidied = definition
    .split('\n')
    .map((line) =>
      line
        .replace(MORPHEME_EQUIVALENT, '')
        .replace(MORPHEME_APPARATUS, '')
        .replace(MORPHEME_NUMBERED, '')
        .replace(/\s+/g, ' ')
        .trim(),
    )
    .filter(Boolean)
    .join('\n')
  const gloss = cutGloss(tidied, 0)
  if (gloss) return gloss
  // Never blank a part that has stored text: an apparatus tail is a defect,
  // while a blank beside a real component reads as "this part means nothing".
  // Fall back to the untidied head, then to the record's own first line.
  const head = cutGloss(definition, 0)
  if (head) return head
  return (
    definition
      .split('\n')
      .map((line) => line.replace(/\s+/g, ' ').trim())
      .find(Boolean) ?? ''
  )
}

/**
 * The same shape for a whole stored split, so each serialiser applies it in one
 * place. Only `linked` parts carry a definition at all; the honest states keep
 * every lexicon field null and are passed through untouched.
 */
export function withMorphemeGloss(
  morphemes: readonly HebrewMorphemeReading[],
): HebrewMorphemeReading[] {
  return morphemes.map((morpheme) => {
    const definition = (morpheme.definition ?? '').trim()
    if (!definition) return morpheme
    const gloss = morphemeGloss(definition)
    return gloss === definition ? morpheme : { ...morpheme, definition: gloss }
  })
}

/** The marker a component with no entry contributes to a composed gloss. */
const MORPHEME_GAP = '—'

/** The fields a composition reads: what the part is, and what it is glossed. */
export interface MorphemeGlossPart {
  /** 1-based position inside the word, so a composition reads left to right. */
  index: number
  role: string
  state: string
  definition: string | null
}

/**
 * One line for a fused form, read from the parts the source itself names.
 *
 * The chapter panel and the hover card already render the parts one by one, so
 * they answer "what is each piece". This answers the reader's actual question,
 * "what does the whole word mean", without a second query and without a new
 * definition: every word in it is a stored gloss of a component the source
 * split out of this very occurrence.
 *
 * Two shapes, and neither is blank when the source named a part:
 *
 * - a part the lexicon numbers and glosses contributes its gloss (`לִ/י` =
 *   H9005 "to/for" + H9030 "me" → `to/for me`);
 * - a part with no entry contributes an em dash, so the line names *which*
 *   piece is missing instead of claiming the whole word is unknown
 *   (`לָ֨/ךְ` → `— you`: the Aramaic accusative particle is not numbered, the
 *   suffix is).
 *
 * Returns '' only when there is no part to compose, so a caller can tell "the
 * source named no parts" from "the source named parts and none is glossed"
 * (which composes to gaps, never to '').
 */
export function composeMorphemeGloss(parts: readonly MorphemeGlossPart[]): string {
  return [...parts]
    .sort((left, right) => left.index - right.index)
    .map((part) => {
      const gloss = part.state === 'linked' ? (part.definition ?? '').trim() : ''
      return gloss || MORPHEME_GAP
    })
    .join(' ')
}

/**
 * True when at least one part of the chain carries a real gloss, i.e. when the
 * composition says something a reader can use. A chain of gaps is honest but
 * is not a gloss, and publishing it as one would be the failure this module
 * exists to prevent.
 */
export function morphemesCarryGloss(parts: readonly MorphemeGlossPart[]): boolean {
  return parts.some(
    (part) => part.state === 'linked' && Boolean((part.definition ?? '').trim()),
  )
}

/** True when the line starts with a field label rather than a sense. */
function opensWithApparatus(line: string): boolean {
  const match = INLINE_APPARATUS.exec(line)
  return Boolean(match && match.index === 0)
}

/**
 * Cut a head line at its first apparatus clause.
 *
 * A line that is *only* apparatus is returned unchanged: publishing a field
 * dump is wrong, but blanking a word that has stored text is worse — the reader
 * then sees "no gloss stored" beside a real entry. No such row exists in the
 * corpus (0 of 15,064), so this is a guard, not a shape.
 */
function cutInlineApparatus(text: string): string {
  const match = INLINE_APPARATUS.exec(text)
  if (!match || match.index === 0) return text
  return text.slice(0, match.index).trim() || text
}

function cutGloss(definition: string, maxWords: number): string {
  // The stored definition opens with the headword gloss on a line of its own;
  // the lines under it hold cognate and grammar apparatus ("king Aramaic of
  // me.lekh (…)", "Variants: - H4430 = …", "Usage: king, royal"). Collapsing
  // the whole value to one line before slicing it by word count joined those
  // lines into "king king Aramaic of me.lekh (מֶ֫לֶךְ" and cut inside a
  // parenthesis. Read the head line only.
  const lines = definition
    .split('\n')
    .map((line) => line.replace(/\s+/g, ' ').trim())
    .filter(Boolean)
  // A bracketed grammar note ("[Obj.]", "[?]", "[emph.?]") is not a gloss; the
  // sense follows on the next line. The same holds for a line that opens with
  // apparatus ("Variants: - H9003 = ⇒ H9003"): the head sense is under it.
  const line =
    lines.find((candidate) => !/^\[[^\]]*\]$/.test(candidate) && !opensWithApparatus(candidate)) ??
    lines[0] ??
    ''
  const segment = cutInlineApparatus(line.split('|')[0].trim())
  const etymology = segment.indexOf(');')
  const leading = etymology >= 0 ? segment.slice(0, etymology) : ''
  const after = etymology >= 0 ? segment.slice(etymology + 2) : ''
  const head = (
    etymology >= 0 && etymology < 160 && after.trim() !== '' && DERIVATION_CLAUSE.test(leading.trim())
      ? after
      : segment
  )
    .split(';')[0]
    .trim()
  const pieces = head.split(' ').filter(Boolean)
  const words = (maxWords > 0 ? pieces.slice(0, maxWords) : pieces).join(' ')
  let gloss = words
  // A stored head can also be internally broken ("… G1166 (δεικνύω)) of the
  // same meaning"): an unmatched ")" is dropped in place, and an opener that
  // never closes truncates from that opener. No half-bracket is published.
  gloss = repairBrackets(gloss)
  return gloss.replace(/[\s,;:]+$/, '').trim()
}

/** Drop stray closers and never publish an opener the text does not close. */
function repairBrackets(text: string): string {
  let repaired = ''
  const openers: number[] = []
  for (const character of text) {
    if (character === '(') {
      openers.push(repaired.length)
      repaired += character
    } else if (character === ')') {
      if (openers.length > 0) {
        openers.pop()
        repaired += character
      }
    } else {
      repaired += character
    }
  }
  if (openers.length === 0) return repaired
  // An opener that never closes is not published. When it opens the gloss, the
  // opener itself goes ("(used only …") and the rest is repaired in turn.
  return openers[0] === 0 ? repairBrackets(repaired.slice(1)) : repaired.slice(0, openers[0]).trim()
}

/**
 * True when the stored head is not a gloss a reader can use: absent, a field
 * label, the middle of a clause, or the tail of one.
 *
 * These are data-shape defects, not absences: the record exists and the
 * Strong's number is right, but the head sense was stored inside the derivation
 * field or truncated away. The curated reference work carries the gloss for the
 * same number, so `loadReferenceGlosses` supplies it — and if it cannot, the
 * fragment stands rather than being replaced by anything invented.
 */
export function headGlossIsFragment(gloss: string): boolean {
  const text = gloss.trim()
  if (!text) return true
  if (DEFINITION_FIELD_LABEL.test(text)) return true
  if ((text.match(/\)/g) || []).length > (text.match(/\(/g) || []).length) return true
  return TAIL_CLAUSE.test(text)
}

/**
 * The curated reference gloss for each of these Strong's numbers.
 *
 * `lexicon_reference_entries` holds TBESG, one row per attested sense; the
 * lowest `source_order` carrying a non-empty gloss is the entry's own head. The
 * read is batched and only issued for the numbers whose stored head is a
 * fragment, so a chapter whose records are intact costs no extra query. A
 * failed read returns an empty map: the stored fragment then stands, and no
 * gloss is invented.
 */
export async function loadReferenceGlosses(
  client: SupabaseClient,
  strongsNumbers: readonly string[],
): Promise<Map<string, string>> {
  const readings = new Map<string, string>()
  const wanted = [...new Set(strongsNumbers.map((value) => value.trim().toUpperCase()).filter(Boolean))]
  for (let start = 0; start < wanted.length; start += 150) {
    const slice = wanted.slice(start, start + 150)
    const { data, error } = await client
      .from('lexicon_reference_entries')
      .select('strongs_number, gloss, source_order')
      .eq('source_id', 'tbesg')
      .in('strongs_number', slice)
      .order('source_order', { ascending: true })
      .returns<Record<string, unknown>[]>()
    if (error) {
      console.warn(`Reference gloss read failed: ${error.message}`)
      continue
    }
    for (const row of data ?? []) {
      const key = asText(row.strongs_number).toUpperCase()
      const gloss = asText(row.gloss)
      if (!key || !gloss || readings.has(key)) continue
      readings.set(key, gloss)
    }
  }
  return readings
}

function bare(value: string): string {
  return value.normalize('NFD').replace(/[\u0591-\u05C7\u0300-\u036f/־\p{P}]/gu, '')
}

function sameForm(left: string, right: string): boolean {
  return Boolean(right) && bare(left) === bare(right)
}

function toWord(form: string, row: RawWord | undefined, language: LexiconLanguage): ChapterLexiconWord {
  // A bound chain has no head gloss of its own: its meaning is the composition
  // of its parts. Publish that only when a part actually carries a gloss, so a
  // chain of gaps stays a stated absence rather than a line of dashes.
  const parts = row?.morphemes ?? []
  const composed = row?.gloss ? '' : parts.length > 0 && morphemesCarryGloss(parts)
    ? composeMorphemeGloss(parts)
    : ''
  return {
    form,
    phonetic: spokenReading(language, form, row?.phonetic || ''),
    strongsNumber: row?.strongsNumber || '',
    lemma: row?.lemma || '',
    gloss: row?.gloss || composed,
    ...(row?.glossSource ? { glossSource: row.glossSource } : {}),
    ...(row?.frequency ? { frequency: row.frequency } : {}),
    ...(row?.cognates && row.cognates.length > 0 ? { cognates: row.cognates } : {}),
    ...(row?.partOfSpeech ? { partOfSpeech: row.partOfSpeech } : {}),
    language,
    origin: row?.origin ?? 'primary',
    textBase: row?.textBase ?? null,
    ...(row?.morphemes && row.morphemes.length > 0 ? { morphemes: row.morphemes } : {}),
  }
}

function languagesFor(book: string, chapter: number): LexiconLanguage[] {
  const record = BIBLE_BOOKS.find((item) => item.name === book)
  if (!record || record.testament === 'new') return ['greek']
  const aramaic = ARAMAIC_CHAPTERS[book]?.includes(chapter) ? (['aramaic'] as const) : []
  return [...aramaic, 'hebrew']
}

async function loadRows(
  client: SupabaseClient,
  language: 'greek' | 'hebrew',
  book: string,
  chapter: number,
): Promise<RawWord[]> {
  const table = language === 'greek' ? 'greek_occurrences' : 'hebrew_occurrences'
  const wordTable = language === 'greek' ? 'greek_words' : 'hebrew_words'
  const indexColumns = language === 'greek' ? ['position'] : ['word_index', 'position']
  let indexColumn = indexColumns[0]
  const rows: RawWord[] = []
  // An un-migrated database has no `text_base`. Probe once, retry without it,
  // and remember the answer on the client: every later chapter then skips the
  // failed round-trip. The fallback is only for a missing column; once it
  // exists, `asTextBase` reads the real value and TR rows are never relabelled.
  let includeBase = language === 'greek' && !clientsWithoutTextBase.has(client)

  for (let from = 0; from < 8000; from += 1000) {
    let data: Record<string, unknown>[] | null = null
    let errorMessage = ''
    for (const candidate of from === 0 ? indexColumns : [indexColumn]) {
      const runQuery = () => {
        // `text_base` exists only on `greek_occurrences`; selecting it from the
        // Hebrew or Aramaic tables would fail the whole chapter query.
        const baseColumn = includeBase ? ', text_base' : ''
        // `hebrew_word_id` decides whether the occurrence is a fused form that
        // needs its child morpheme rows; `id` is the key those rows point at.
        const identityColumns = language === 'hebrew' ? 'id, hebrew_word_id, ' : ''
        let request = client
          .from(table)
          .select(`verse, form, context_window${baseColumn}, ${identityColumns}${candidate}, ${wordTable}(lemma, transliteration, phonetic, strongs_number, definition, part_of_speech, frequency, cognates)`)
          .eq('book', book)
          .eq('chapter', chapter)
        // Legacy phase-1 Hebrew rows have word_index IS NULL and duplicate a
        // word that already has a positioned row; the chapter would show it
        // twice in the unindexed fallback path.
        if (language === 'hebrew' && candidate === 'word_index') {
          request = request.not(candidate, 'is', null)
        }
        // The interpolated select cannot be validated by PostgREST's type-level
        // parser (it embeds a runtime column name plus a nested relation), so
        // the row shape is declared here instead of casting the response.
        return request
          .range(from, from + 999)
          .returns<Record<string, unknown>[]>()
      }

      let response = await runQuery()
      if (response.error && includeBase && isMissingTextBaseColumn(response.error)) {
        clientsWithoutTextBase.add(client)
        includeBase = false
        response = await runQuery()
      }
      if (!response.error) {
        indexColumn = candidate
        data = (response.data || []) as Record<string, unknown>[]
        break
      }
      errorMessage = response.error.message
    }
    if (!data) {
      if (errorMessage) break
      break
    }
    if (data.length === 0) break
    for (const item of data as Record<string, unknown>[]) {
      const linked = item[wordTable]
      const record = (Array.isArray(linked) ? linked[0] : linked) as Record<string, unknown> | null
      const form = asText(item.form)
      if (!form) continue
      rows.push({
        verse: typeof item.verse === 'number' ? item.verse : Number(item.verse) || 0,
        form,
        index: asIndex(item[indexColumn]),
        context: asText(item.context_window),
        strongsNumber: asText(record?.strongs_number),
        lemma: asText(record?.lemma),
        phonetic: asText(record?.phonetic) || asText(record?.transliteration),
        gloss: shortGloss(asText(record?.definition)),
        frequency:
          typeof record?.frequency === 'number' && record.frequency > 0
            ? record.frequency
            : undefined,
        cognates: Array.isArray(record?.cognates)
          ? record.cognates.filter(
              (value): value is string => typeof value === 'string' && value.trim().length > 0,
            )
          : undefined,
        partOfSpeech: asText(record?.part_of_speech) || undefined,
        language,
        textBase: language === 'greek' ? asTextBase(item.text_base) : null,
        occurrenceId: language === 'hebrew' ? asText(item.id) : undefined,
        // A strict null matters: a real PostgREST row always carries the
        // column, while an older test double that omits it must not trigger a
        // morpheme read.
        //
        // A *linked* occurrence can carry child rows too: the source writes a
        // morpheme boundary wherever the form contains `/`, and Genesis 1:1's
        // `בְּ/רֵאשִׁית` is linked to H7225 and still split. So the gate is the
        // shape of the form, not the presence of a link — a single unbroken
        // form that is linked has no children worth a query.
        needsMorphemes:
          language === 'hebrew' &&
          typeof item.id === 'string' &&
          item.id.length > 0 &&
          (form.includes('/') || item.hebrew_word_id === null),
      })
    }
    if (data.length < 1000) break
  }

  // A stored head that is a fragment still names a real Strong's number, so the
  // curated reference work can answer for it. Only the fragment rows are looked
  // up, and only when the corpus is Greek: the Hebrew records are curated head
  // glosses already, and reading the reference table for them would be a second
  // source for text that is not broken.
  if (language === 'greek') {
    const fragments = rows.filter((row) => headGlossIsFragment(row.gloss))
    if (fragments.length > 0) {
      const references = await loadReferenceGlosses(
        client,
        fragments.map((row) => row.strongsNumber),
      )
      for (const row of fragments) {
        const reading = references.get(row.strongsNumber.trim().toUpperCase())
        if (!reading) continue
        row.gloss = reading
        row.glossSource = 'tbesg'
      }
    }
  }

  return rows.filter((row) => row.verse > 0)
}

/**
 * Read an Aramaic chapter from the canonical union view.
 *
 * `aramaic_occurrences` is a partial derivative: it holds only the 4,305
 * positions the Aramaic importer could resolve, while 525 positions in 200
 * verses are borrowed from `hebrew_occurrences`. Reading it directly served a
 * short verse as complete. The view already returns the union by position and
 * labels each row `primary` or `backfill`, so the chapter no longer merges two
 * tables in the browser.
 *
 * The view carries the lexicon's lemma and definition but not its
 * transliteration, so pronunciation is looked up separately by the view's
 * `occurrence_id` (see `loadAramaicPhonetics`). Nothing is presented from
 * `aramaic_occurrences` that the union does not name.
 */
async function loadAramaicUnionRows(
  client: SupabaseClient,
  book: string,
  chapter: number,
): Promise<RawWord[]> {
  const rows: RawWord[] = []
  for (let from = 0; from < 8000; from += 1000) {
    const { data, error } = await client
      .from('aramaic_occurrence_union')
      .select(
        'verse, word_index, form, context_window, origin, occurrence_id, strongs_number, lemma, definition',
      )
      .eq('book', book)
      .eq('chapter', chapter)
      .order('word_index', { ascending: true })
      .range(from, from + 999)
      .returns<Record<string, unknown>[]>()

    if (error) {
      // No silent fallback to the partial table: an unreadable union means the
      // canonical text is unavailable, not that the derivative may stand in.
      console.warn(`Aramaic union read failed for ${book} ${chapter}: ${error.message}`)
      break
    }

    const batch = (data || []) as Record<string, unknown>[]
    if (batch.length === 0) break

    for (const item of batch) {
      const form = asText(item.form)
      if (!form) continue
      const origin: OccurrenceRowOrigin = item.origin === 'backfill' ? 'backfill' : 'primary'
      rows.push({
        verse: typeof item.verse === 'number' ? item.verse : Number(item.verse) || 0,
        form,
        index: asIndex(item.word_index),
        context: asText(item.context_window),
        strongsNumber: asText(item.strongs_number),
        lemma: asText(item.lemma),
        phonetic: '',
        gloss: shortGloss(asText(item.definition)),
        language: 'aramaic',
        textBase: null,
        origin,
        occurrenceId: asText(item.occurrence_id),
        // A backfilled row whose lexicon join is null is one of the fused
        // Hebrew forms: its stored components are the only reading there is.
        needsMorphemes:
          origin === 'backfill' &&
          !asText(item.strongs_number) &&
          !asText(item.lemma) &&
          typeof item.occurrence_id === 'string' &&
          item.occurrence_id.length > 0,
      })
    }

    if (batch.length < 1000) break
  }
  return rows.filter((row) => row.verse > 0)
}

/**
 * Replace the union's missing transliteration with the source row's own.
 *
 * The view exposes `lemma` and `definition` but not `transliteration` or
 * `phonetic`; the reader prints the pronunciation next to the form, so losing
 * it would be a visible regression. This is a detail lookup keyed by the id the
 * union itself returned, not a second presentation source: every word and its
 * order still come from the union.
 *
 * Ids are sliced: a whole Aramaic chapter can hold several hundred words, and
 * one `.in` list that long is rejected by the REST gateway as a Bad Request.
 * Slices are still batched reads, never one request per word.
 */
async function loadAramaicPhonetics(
  client: SupabaseClient,
  rows: readonly RawWord[],
): Promise<Map<string, { phonetic: string; partOfSpeech: string }>> {
  const aramaicIds = new Set<string>()
  const hebrewIds = new Set<string>()
  for (const row of rows) {
    if (!row.occurrenceId) continue
    if (row.origin === 'backfill') hebrewIds.add(row.occurrenceId)
    else aramaicIds.add(row.occurrenceId)
  }

  const readings = new Map<string, { phonetic: string; partOfSpeech: string }>()

  async function collect(
    table: 'aramaic_occurrences' | 'hebrew_occurrences',
    wordTable: 'aramaic_words' | 'hebrew_words',
    ids: Set<string>,
  ) {
    if (ids.size === 0) return
    const allIds = [...ids]
    for (let start = 0; start < allIds.length; start += 150) {
      const slice = allIds.slice(start, start + 150)
      const { data, error } = await client
        .from(table)
        .select(`id, ${wordTable}(transliteration, phonetic, part_of_speech)`)
        .in('id', slice)
        .returns<Record<string, unknown>[]>()
      if (error) {
        console.warn(`Aramaic pronunciation lookup failed for ${table}: ${error.message}`)
        continue
      }
      for (const item of data ?? []) {
        const id = asText(item.id)
        if (!id) continue
        const linked = item[wordTable]
        const record = (Array.isArray(linked) ? linked[0] : linked) as Record<string, unknown> | null
        const reading = asText(record?.phonetic) || asText(record?.transliteration)
        const partOfSpeech = asText(record?.part_of_speech)
        if (reading || partOfSpeech) {
          readings.set(id, { phonetic: reading, partOfSpeech })
        }
      }
    }
  }

  await Promise.all([
    collect('aramaic_occurrences', 'aramaic_words', aramaicIds),
    collect('hebrew_occurrences', 'hebrew_words', hebrewIds),
  ])
  return readings
}

function verseTextBase(rows: readonly RawWord[]): TextBase | null {
  const bases = new Set(rows.map((row) => row.textBase))
  if (bases.size !== 1) return null
  return [...bases][0] ?? null
}

function buildVerse(
  verse: number,
  rows: RawWord[],
  language: LexiconLanguage,
): ChapterLexiconVerse | null {
  if (rows.length === 0) return null
  const indexed = rows
    .filter((row) => row.index !== null)
    .sort((a, b) => (a.index || 0) - (b.index || 0))
  const context = rows
    .map((row) => row.context)
    .filter((line) => line.split(/\s+/).filter(Boolean).length >= 4)
    .sort((a, b) => b.length - a.length)[0]

  const fullyIndexed = indexed.length > 0 && indexed.length === rows.length
  if ((language === 'greek' && fullyIndexed) || (language !== 'greek' && indexed.length >= 3)) {
    return {
      verse,
      language,
      ordered: true,
      textBase: verseTextBase(rows),
      words: indexed.map((row) => toWord(row.form, row, language)),
    }
  }

  if (context) {
    const pool = [...rows]
    const words = context
      .split(/\s+/)
      .map((token) => token.replace(/^[^\p{L}\p{M}]+|[^\p{L}\p{M}]+$/gu, ''))
      .filter(Boolean)
      .map((token) => {
        const index = pool.findIndex((row) => sameForm(row.form, token))
        const match = index >= 0 ? pool.splice(index, 1)[0] : undefined
        return toWord(token, match, language)
      })
    if (words.length > 0) return { verse, language, ordered: true, textBase: verseTextBase(rows), words }
  }

  const seen = new Set<string>()
  const words: ChapterLexiconWord[] = []
  for (const row of rows) {
    const key = `${bare(row.form)}|${row.strongsNumber}`
    if (seen.has(key)) continue
    seen.add(key)
    words.push(toWord(row.form, row, language))
  }
  return words.length > 0
    ? { verse, language, ordered: false, textBase: verseTextBase(rows), words }
    : null
}

export async function getChapterLexicon(
  book: string,
  chapter: number,
  viewer?: PersonalLexiconViewer | null,
): Promise<ChapterLexicon | null> {
  const known = BIBLE_BOOKS.find((item) => item.name === book)
  if (!known || !Number.isInteger(chapter) || chapter < 1 || chapter > known.chapters) return null
  const client = corpus()
  if (!client) return { book, chapter, verses: [] }

  const collected: RawWord[] = []
  for (const language of languagesFor(book, chapter)) {
    // The Latin course vocabulary has its own service and never appears in a
    // chapter lexicon; the union below only knows the three biblical corpora.
    if (language === 'latin') continue
    // `hebrew_occurrences` and `aramaic_occurrences` share the Leningrad/MT
    // numbering, so both need the split. Greek does not move. Daniel is the
    // first book where this matters for Aramaic: its Aramaic chapters 4–6 are
    // the split ones. The Aramaic read comes from the union view, which already
    // contains the Hebrew backfill, so no per-chapter merge is needed.
    const sources = language === 'greek'
      ? [{ chapter, verseFrom: 1, verseTo: 999, displayOffset: 0 }]
      : englishChapterSources(book, chapter)
    for (const source of sources) {
      const rows = language === 'aramaic'
        ? await loadAramaicUnionRows(client, book, source.chapter)
        : await loadRows(client, language, book, source.chapter)
      for (const row of rows) {
        if (row.verse < source.verseFrom || row.verse > source.verseTo) continue
        const displayVerse = row.verse + source.displayOffset
        collected.push({ ...row, verse: displayVerse })
      }
    }
  }

  // One batched read for every fused form in the chapter. The ids are collected
  // across all verses first, so a thirty-verse chapter issues one query rather
  // than one per word — the N+1 this codebase has already paid for once.
  const morphemeIds = collected.flatMap((row) =>
    row.needsMorphemes && row.occurrenceId ? [row.occurrenceId] : [],
  )
  const [morphemesByOccurrence, phonetics] = await Promise.all([
    fetchMorphemesForOccurrences(client, morphemeIds),
    loadAramaicPhonetics(client, collected.filter((row) => row.language === 'aramaic')),
  ])

  for (const row of collected) {
    if (row.occurrenceId) {
      const reading = phonetics.get(row.occurrenceId)
      if (reading) {
        if (reading.phonetic) row.phonetic = reading.phonetic
        if (!row.partOfSpeech && reading.partOfSpeech) row.partOfSpeech = reading.partOfSpeech
      }
      const morphemes = morphemesByOccurrence.get(row.occurrenceId)
      if (morphemes && morphemes.length > 0) row.morphemes = withMorphemeGloss(morphemes)
    }
  }

  const grouped = new Map<number, RawWord[]>()
  for (const row of collected) {
    const list = grouped.get(row.verse) ?? []
    list.push(row)
    grouped.set(row.verse, list)
  }

  const verses = [...grouped.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([verse, rows]) => {
      // A verse with any canonical Aramaic row is served from the union alone;
      // adding the Hebrew rows back would duplicate every shared position. A
      // Hebrew verse inside an Aramaic chapter (Daniel 2:1–3) has no union row
      // and falls through to the Hebrew table untouched.
      const aramaic = rows.filter((row) => row.language === 'aramaic')
      if (aramaic.length === 0) {
        return buildVerse(verse, rows, rows[0]?.language ?? 'hebrew')
      }

      // The verse is Aramaic even when position 1 was backfilled; deriving
      // the language from the first row would hand the whole verse to Hebrew
      // pronunciation and the Hebrew screen-reader tag.
      return buildVerse(verse, aramaic, 'aramaic')
    })
    .filter((verse): verse is ChapterLexiconVerse => verse !== null)

  return withPersonalGlosses({ book, chapter, verses }, viewer)
}

/**
 * Overlay the viewer's personal rows on a finished chapter.
 *
 * The core read is unchanged: `gloss` is only replaced where the personal layer
 * actually answered, and the core text stays in `personal.coreGloss`. With no
 * viewer, or an absent/empty personal table, the chapter object is returned as
 * it was built, so an anonymous reader sees exactly what this service produced
 * before the overlay existed.
 */
async function withPersonalGlosses(
  lexicon: ChapterLexicon,
  viewer?: PersonalLexiconViewer | null,
): Promise<ChapterLexicon> {
  if (!viewer) return lexicon
  const entries = await loadPersonalLexiconEntries(viewer)
  if (!entries || entries.length === 0) return lexicon

  return {
    ...lexicon,
    verses: lexicon.verses.map((verse) => ({
      ...verse,
      words: verse.words.map((word) => {
        const personal = resolveLexicalGloss(
          {
            form: word.form,
            strongsNumber: word.strongsNumber,
            lemma: word.lemma,
            language: word.language,
            gloss: word.gloss,
          },
          entries,
        )
        if (
          personal.personalEntryIds.length === 0 &&
          personal.suppressionEntryIds.length === 0
        ) {
          return word
        }
        return { ...word, gloss: personal.gloss, personal }
      }),
    })),
  }
}
