/**
 * How one question was understood, read from the packet the server built.
 *
 * The chat used to make the reader write to satisfy a matcher: without a
 * lexical cue in the sentence, a named word's gloss lookup never fired and the
 * reply simply talked past the word. The reader had no way to see what had been
 * understood, so the fix is scaffolding, not retrieval — a one-line reading of
 * the packet, and the next turns the packet already evidences.
 *
 * Two rules keep it honest:
 *
 * 1. Everything here is derived from `StudyPacket` fields the server actually
 *    holds. Nothing is model-written, so the line cannot claim a retrieval that
 *    did not happen. `packetDirections` remains the one closed list of places a
 *    reply may point at; a chip is kept only when it is a member of that list.
 * 2. The strings are reader-facing. The vocabulary is the one
 *    `INTERNAL_VOCABULARY_BAN` in `lib/services/study-chat.ts` requires: no
 *    packet, sources, supplied/provided text, context, retrieval, model,
 *    material or "available". The tests scan every emitted string for them,
 *    the error paths included, because this module never throws — the fallback
 *    is the `general` reading, not an exception.
 *
 * The module is server-only in practice (it imports `packetDirections` from
 * `study-context`, whose graph reaches Supabase). Client components import its
 * types with `import type`, so nothing server-side enters the browser bundle.
 */
import { BIBLE_BOOKS } from '@/lib/constants/books'
import { bookSlug } from '@/lib/bible/passage-route'
import { lexiconEntryHref } from '@/lib/seo/lexicon-href'
import {
  packetDirections,
  type LexiconRow,
  type PassageVerseVersion,
  type StudyCrossReference,
  type StudyDirection,
  type StudyPacket,
} from '@/lib/services/study-context'

export type StudyInterpretationShape =
  | 'passage'
  | 'word'
  | 'phrase'
  | 'cross-reference'
  | 'general'

/**
 * One element of the reading. A link is the element itself (`<a href>`); the
 * optional `removeQuery` is the same question re-asked without it, and is
 * absent when removing the element would leave nothing to ask.
 */
export interface StudyInterpretationPart {
  id: string
  kind: 'passage' | 'word' | 'phrase' | 'cross-reference'
  label: string
  href?: string
  detail?: string
  removeQuery?: string
}

/**
 * A next turn the packet evidences. `direction` is always a member of
 * `packetDirections(packet)`; `question` is the reader-facing sentence that
 * asks it, built only from the direction's own fields.
 */
export interface StudyChip {
  direction: StudyDirection
  label: string
  question: string
  /** Mirrors the packet's `verified` flag on cross-references; absent otherwise. */
  verified?: boolean
}

export interface StudyInterpretation {
  shape: StudyInterpretationShape
  /** One plain sentence, assembled from the same fields as `parts`. */
  statement: string
  parts: StudyInterpretationPart[]
  chips: StudyChip[]
}

const MAX_CHIPS = 4
const MAX_NAMED_WORDS = 2
const MAX_CROSS_REFERENCES = 2

const LANGUAGE_NAME: Record<string, string> = {
  hebrew: 'Hebrew',
  greek: 'Greek',
  aramaic: 'Aramaic',
  latin: 'Latin',
}

interface ParsedReference {
  book: string
  chapter: number
  verse: number | null
}

const BOOKS_BY_LENGTH = [...BIBLE_BOOKS].sort((a, b) => b.name.length - a.name.length)

function parseReference(raw: string): ParsedReference | null {
  const text = String(raw || '').trim()
  if (!text) return null
  const lower = text.toLowerCase()
  for (const book of BOOKS_BY_LENGTH) {
    const prefix = `${book.name.toLowerCase()} `
    if (!lower.startsWith(prefix)) continue
    const match = text.slice(prefix.length).trim().match(/^(\d{1,3})(?::(\d{1,3}))?/)
    if (!match) continue
    const chapter = Number(match[1])
    if (!Number.isInteger(chapter) || chapter < 1 || chapter > book.chapters) continue
    const verse = match[2] ? Number(match[2]) : null
    return { book: book.name, chapter, verse: verse && verse > 0 ? verse : null }
  }
  return null
}

/** The reader's address for a reference, or nothing when it is not a canon one. */
function passageHref(reference: string): string | undefined {
  const pieces = String(reference || '').split(';')
  for (const piece of pieces) {
    const parsed = parseReference(piece)
    if (!parsed) continue
    const base = `/read/${bookSlug(parsed.book)}/${parsed.chapter}`
    return parsed.verse ? `${base}#v${parsed.verse}` : base
  }
  return undefined
}

function chapterReference(reference: string): string | null {
  for (const piece of String(reference || '').split(';')) {
    const parsed = parseReference(piece)
    if (parsed?.verse) return `${parsed.book} ${parsed.chapter}`
  }
  return null
}

function wordLabel(row: Pick<LexiconRow, 'strongsNumber' | 'lemma'>): string {
  const strongs = String(row.strongsNumber || '').trim()
  const lemma = String(row.lemma || '').trim()
  if (strongs && lemma) return `${strongs} ${lemma}`
  return strongs || lemma
}

function wordQuestion(row: Pick<LexiconRow, 'strongsNumber' | 'lemma' | 'language'>): string {
  const strongs = String(row.strongsNumber || '').trim()
  const lemma = String(row.lemma || '').trim()
  const language = LANGUAGE_NAME[String(row.language || '')] || ''
  const named = language ? `the ${language} word` : 'the word'
  if (lemma && strongs) return `What does ${named} ${lemma} (${strongs}) mean?`
  if (lemma) return `What does ${named} ${lemma} mean?`
  return `What does ${strongs} mean?`
}

function passageQuestion(reference: string): string {
  return `What does ${reference} say?`
}

function crossReferenceQuestion(reference: string): string {
  return `How does ${reference} connect to this?`
}

function sameDirection(a: StudyDirection, b: StudyDirection): boolean {
  if (a.kind !== b.kind) return false
  if (a.kind === 'passage' || a.kind === 'cross-reference') {
    return a.reference === b.reference
  }
  return (
    String(a.strongs || '') === String(b.strongs || '') &&
    String(a.lemma || '') === String(b.lemma || '') &&
    a.language === b.language
  )
}

function lexiconChip(row: LexiconRow): StudyChip {
  const strongs = String(row.strongsNumber || '').trim()
  const lemma = String(row.lemma || '').trim()
  return {
    direction: {
      kind: 'lexicon',
      ...(strongs ? { strongs } : {}),
      ...(lemma ? { lemma } : {}),
      language: row.language,
    },
    label: wordLabel(row),
    question: wordQuestion(row),
  }
}

function passageChip(reference: string): StudyChip {
  return {
    direction: { kind: 'passage', reference },
    label: reference,
    question: passageQuestion(reference),
  }
}

function crossReferenceChip(reference: StudyCrossReference): StudyChip {
  const verified = reference.verified === true
  return {
    direction: { kind: 'cross-reference', reference: reference.reference, verified },
    label: reference.reference,
    question: crossReferenceQuestion(reference.reference),
    verified,
  }
}

/**
 * The next turns, in the order a reader is most likely to want them: a word
 * the chapter itself does not use, the chapter a verse belongs to, the verified
 * cross-references, then the unverified leads, then the packet's own ranked
 * words. Every chip is dropped unless `packetDirections` carries it, so the
 * list cannot name a place the packet does not evidence.
 */
function chipsFor(
  directions: readonly StudyDirection[],
  lexicon: readonly LexiconRow[],
  crossReferences: readonly StudyCrossReference[],
  reference: string,
): StudyChip[] {
  const candidates: StudyChip[] = []
  const used = new Set<string>()
  const remember = (chip: StudyChip) => {
    const key = `${chip.direction.kind}|${chip.direction.reference || ''}|${chip.direction.language || ''}|${chip.direction.strongs || ''}|${chip.direction.lemma || ''}`
    if (used.has(key)) return false
    used.add(key)
    candidates.push(chip)
    return true
  }

  const named = lexicon.filter((row) => row.inChapter === false).slice(0, MAX_NAMED_WORDS)
  const namedKeys = new Set(named.map((row) => `${row.language || ''}|${row.strongsNumber || ''}|${row.lemma || ''}`))
  for (const row of named) remember(lexiconChip(row))

  const chapter = chapterReference(reference)
  if (chapter) remember(passageChip(chapter))

  const verified = crossReferences.filter((row) => row.verified === true)
  const unverified = crossReferences.filter((row) => row.verified !== true)
  const crossPicks = [...verified, ...unverified].slice(0, MAX_CROSS_REFERENCES)
  for (const row of crossPicks) {
    if (String(row.reference || '').trim()) remember(crossReferenceChip(row))
  }

  // A ranked word is a good next turn only when the packet ranked it. A
  // chapter read ranks its own vocabulary and a lexicon-only read ranks the
  // names the question gave; a direct verse lists its words in the verse's
  // order, where the first row can be a conjunction and the chip would be
  // noise. `inChapter` is set exactly for a chapter read.
  const rankedWords = !reference || lexicon.some((row) => row.inChapter !== undefined)
  if (rankedWords) {
    for (const row of lexicon) {
      const key = `${row.language || ''}|${row.strongsNumber || ''}|${row.lemma || ''}`
      if (namedKeys.has(key)) continue
      remember(lexiconChip(row))
    }
  }

  return candidates
    .filter((chip) => directions.some((direction) => sameDirection(direction, chip.direction)))
    .slice(0, MAX_CHIPS)
}

function generalInterpretation(): StudyInterpretation {
  return {
    shape: 'general',
    statement: 'This question did not name a passage or a word.',
    parts: [],
    chips: [],
  }
}

function passagePart(
  reference: string,
  options: { removeQuery?: string } = {},
): StudyInterpretationPart {
  return {
    id: `passage:${reference}`,
    kind: 'passage',
    label: reference,
    ...(passageHref(reference) ? { href: passageHref(reference) } : {}),
    ...(options.removeQuery ? { removeQuery: options.removeQuery } : {}),
  }
}

function wordPart(row: LexiconRow, detail: string, removeQuery?: string): StudyInterpretationPart {
  return {
    id: `word:${row.language}:${row.strongsNumber || row.lemma}`,
    kind: 'word',
    label: wordLabel(row),
    ...(row.strongsNumber ? { href: lexiconEntryHref(row.strongsNumber, row.language) } : {}),
    detail,
    ...(removeQuery ? { removeQuery } : {}),
  }
}

function askWords(rows: readonly LexiconRow[]): string | undefined {
  if (rows.length === 0) return undefined
  if (rows.length === 1) return wordQuestion(rows[0])
  return `What do ${rows.map(wordLabel).filter(Boolean).join(' and ')} mean?`
}

function derive(packet: StudyPacket): StudyInterpretation {
  const passage = packet?.passage && typeof packet.passage === 'object' ? packet.passage : null
  const lexicon = Array.isArray(packet?.lexicon) ? packet.lexicon.filter(Boolean) : []
  // A stored packet can lose a field; a row with no reference is not a place
  // the reply may send the reader, so it is dropped before either the banner
  // or the chips see it.
  const crossReferences = Array.isArray(packet?.crossReferences)
    ? packet.crossReferences.filter(
        (row) => Boolean(row) && Boolean(String(row.reference || '').trim()),
      )
    : []
  const note = typeof packet?.note === 'string' ? packet.note : null
  const reference = typeof passage?.reference === 'string' ? passage.reference.trim() : ''

  // The same shape the routes saved, with the arrays guaranteed, so
  // `packetDirections` cannot trip on a stored row that lost a field.
  const normalized: StudyPacket = {
    version: typeof packet?.version === 'string' ? packet.version : '',
    passage: reference
      ? {
          reference,
          text: typeof passage?.text === 'string' ? passage.text : '',
          version: typeof passage?.version === 'string' ? passage.version : '',
          ...(Array.isArray(passage?.verseVersions) && passage.verseVersions.length > 0
            ? {
                verseVersions: passage.verseVersions.filter(
                  (item): item is PassageVerseVersion =>
                    Boolean(item) &&
                    typeof item.reference === 'string' &&
                    typeof item.version === 'string' &&
                    typeof item.fallback === 'boolean',
                ),
              }
            : {}),
          ...(Array.isArray(passage?.aivFallbackVerses) && passage.aivFallbackVerses.length > 0
            ? {
                aivFallbackVerses: passage.aivFallbackVerses.filter(
                  (item): item is string => typeof item === 'string',
                ),
              }
            : {}),
          ...(passage?.mixedVersion === true ? { mixedVersion: true as const } : {}),
        }
      : null,
    lexicon,
    crossReferences,
    note,
  }
  const directions = packetDirections(normalized)
  const chips = chipsFor(directions, lexicon, crossReferences, reference)

  // A verse search is about the thing that was searched for, not about the
  // machinery that carried the search. The note names the scope and the phrase
  // for the model; the reader sees the phrase, and the one sentence about the
  // verses is rendered by the answer shell. "Scripture" is a scope, not a
  // place to read, so it is not offered as a removal question.
  //
  // The second shape is the pastoral arm's: it does not "match for" a word —
  // it was "chosen for" the distress the reader named — and the chip should
  // say so rather than inventing a word the verses do not print.
  if (reference && note && /^These are the verses in /.test(note)) {
    const match = note.match(
      /^These are the verses in (.+?) (?:that match(?: for (.+?))?|chosen for (.+?))\./,
    )
    const scope = match?.[1]?.trim() || reference
    const phrase = (match?.[2] || match?.[3] || '').trim()
    const href = passageHref(reference)
    const scopeIsPassage = Boolean(passageHref(scope))
    const parts: StudyInterpretationPart[] = [
      {
        id: `phrase:${phrase || scope}`,
        kind: 'phrase',
        label: phrase || scope,
        ...(href ? { href } : {}),
        ...(scopeIsPassage && phrase ? { removeQuery: passageQuestion(scope) } : {}),
      },
    ]
    return {
      shape: 'phrase',
      statement: phrase ? `Reading about ${phrase}` : `Verses in ${scope}`,
      parts,
      chips,
    }
  }

  const named = lexicon.filter((row) => row.inChapter === false).slice(0, MAX_NAMED_WORDS)
  if (named.length > 0) {
    const passageAnswer = askWords(named)
    const parts: StudyInterpretationPart[] = []
    if (reference) parts.push(passagePart(reference, { removeQuery: passageAnswer }))
    const chapterAnswer = reference ? passageQuestion(reference) : undefined
    for (const row of named) {
      parts.push(wordPart(row, 'not in this chapter', chapterAnswer))
    }
    const words = named.map(wordLabel).filter(Boolean).join(', ')
    return {
      shape: 'word',
      statement: reference
        ? `${reference} · ${words} — not in this chapter`
        : `${words} — not in this passage`,
      parts,
      chips,
    }
  }

  if (!reference && lexicon.length > 0) {
    const words = lexicon.slice(0, MAX_NAMED_WORDS)
    const parts = words.map((row, index) => {
      const others = words.filter((_, otherIndex) => otherIndex !== index)
      return wordPart(row, LANGUAGE_NAME[String(row.language || '')] || '', askWords(others))
    })
    return {
      shape: 'word',
      statement: words.map(wordLabel).filter(Boolean).join(' · '),
      parts,
      chips,
    }
  }

  if (reference) {
    return {
      shape: 'passage',
      statement: reference,
      parts: [passagePart(reference)],
      chips,
    }
  }

  if (crossReferences.length > 0) {
    const parts = crossReferences.slice(0, MAX_NAMED_WORDS).map((row) => ({
      id: `cross-reference:${row.reference}`,
      kind: 'cross-reference' as const,
      label: row.reference,
      ...(passageHref(row.reference) ? { href: passageHref(row.reference) } : {}),
      ...(row.verified === true ? {} : { detail: 'unverified' }),
    }))
    return {
      shape: 'cross-reference',
      statement: `Cross-references · ${parts.map((part) => part.label).join(', ')}`,
      parts,
      chips,
    }
  }

  return { ...generalInterpretation(), chips }
}

/**
 * Total by design: a packet this module does not recognise is answered with
 * the `general` reading, never an exception, so the reply and its scaffolding
 * cannot fail together.
 */
export function interpretStudyPacket(packet: StudyPacket): StudyInterpretation {
  try {
    return derive(packet)
  } catch {
    return generalInterpretation()
  }
}

/** The banner strings in one place, for the vocabulary test to scan. */
export function interpretationStrings(interpretation: StudyInterpretation): string[] {
  return [
    interpretation.statement,
    ...interpretation.parts.flatMap((part) => [
      part.label,
      part.detail || '',
      part.removeQuery || '',
    ]),
    ...interpretation.chips.flatMap((chip) => [chip.label, chip.question]),
  ].filter(Boolean)
}
