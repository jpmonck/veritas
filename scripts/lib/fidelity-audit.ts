/**
 * The shared fidelity audit: is every quoted `form` really in the source text,
 * in the order the source has it, with no interior word silently dropped?
 *
 * The Latin audit (scripts/audit-latin-forms.py) established the behaviour this
 * follows: normalise both sides, look for a contiguous run, and only when that
 * fails look for an in-order subsequence to name the words that were skipped.
 * Anything else is "outside the cited passage" and is classified rather than
 * assumed to be an error (cross-reference, vocabulary, grammar drill, or a
 * deliberate spelling example).
 *
 * An explicit ellipsis ("…") is meaningful in this repo: the Hebrew course
 * already uses it for spans it means to skip ("וַיָּקָם … וַיֵּרֶד"). Such a form
 * is audited as several runs, and every run must still be contiguous and in
 * order, so an ellipsis can shorten a quote but can never hide a dropped word.
 *
 * An out-of-passage form whose note names its source verse is a cross-reference.
 * When the quoted form matches that verse only in order, the skipped words are
 * recorded in `dropped`; if any interior word was skipped the class becomes
 * `abridged-cross-reference` and the fidelity gate fails it. A boundary-trimmed
 * clitic (וְעָתִיק -> עַתִּיק) records no dropped word and stays a plain
 * cross-reference. Before this distinction existed the same form was
 * `noncontiguous` when cited directly and a silent pass when cited against a
 * different verse: auditLines for
 *   { reference: 'Daniel 4:1', form: 'בֵּאדַיִן מַלְכָּא שָׂם טְעֵם', note: 'Ezra 6:1.' }
 * must now return status 'outside-passage', outsideClass
 * 'abridged-cross-reference', dropped ['דריוש'], elsewhere
 * 'Ezra 6:1 (abridged; named in note)'. check-scripture-fidelity.ts asserts
 * this pair of cases as a regression.
 *
 * What this does NOT check: vowel pointing and cantillation. Hebrew/Aramaic
 * identity here is consonantal, which is the level at which a dropped or
 * truncated word shows up. Pointing defects need a separate check.
 */
import type { Corpus, VerseText } from './scripture-text'
import { verseKey } from './scripture-text'
import { normalizeGreek, normalizeHebrew, tokensFor, type ScriptKind } from './scripture-normalize'
import {
  englishToHebrew,
  parseReference,
  type ReferencePart,
  type VerseRef,
} from './scripture-reference'

export type { ScriptKind }
export { greekTokens, hebrewTokens, normalizeGreek, normalizeHebrew, tokensFor } from './scripture-normalize'

export interface CourseLineRecord {
  slug: string
  title: string
  reference: string | null
  stepIndex: number
  stepTitle: string
  lineIndex: number
  form: string
  sound: string
  /** The English rendering the semantic gate reads; '' in structural fixtures. */
  gloss: string
  note: string | null
  /** `/lexicon/<number>` when the line links a lexicon entry, else null. */
  href: string | null
}

export type OutsideClass =
  | 'cross-reference'
  /**
   * A cross-reference the note names whose quotation is abridged in order and
   * whose abridgement drops an interior word. It used to be indistinguishable
   * from an exact cross-reference, so the dropped word was never reported:
   * the same form was `noncontiguous` when cited directly and a silent pass
   * when cited against a different verse and explained away by the note.
   * `dropped` now carries the omitted words and the gate fails this class.
   */
  | 'abridged-cross-reference'
  | 'vocabulary'
  | 'morphology-drill'
  | 'spelling-example'
  | 'partial-citation'
  | 'unclassified'

export interface LineResult {
  line: CourseLineRecord
  status: 'contiguous' | 'noncontiguous' | 'outside-passage' | 'no-tokens' | 'unresolved-reference'
  unit?: string
  offset?: number
  needle?: string[]
  dropped?: string[]
  outsideClass?: OutsideClass
  another?: string
  /** True when the line is out of the cited passage but its note names the source verse. */
  abridged?: boolean
  elsewhere?: string
  missing?: string[]
  /**
   * Strong's numbers of the words the form matched, in source order. Present
   * only for a contiguous single-run match against a corpus that annotates
   * lemmas; `check:glosses` uses it to test the line's lexicon link.
   */
  matchedStrongs?: (string | null)[]
  /** The matched source words with pointing intact, parallel to `matchedStrongs`. */
  matchedRaw?: string[]
  /**
   * Morphology of the words the form matched, parallel to `matchedStrongs`.
   * Present only for a contiguous single-run match against an annotated corpus;
   * `report:prerequisites` reads constructions from it. Empty for the margin
   * (qere) reading and for Swete's unannotated transcription, so callers can
   * tell "no morphology" from "no feature".
   */
  matchedMorph?: (string | null)[]
}

export interface ReferenceError {
  slug: string
  reference: string
  problem: 'unparsed-reference' | 'chapter-out-of-range' | 'verse-out-of-range'
  detail: string
}

export interface AuditCounts {
  total: number
  contiguous: number
  noncontiguous: number
  outside: number
  outsideByClass: Record<OutsideClass, number>
  noTokens: number
  unresolvedReferences: number
  ellipsisForms: number
  referenceErrors: number
}

export interface AuditResult {
  language: string
  counts: AuditCounts
  lines: LineResult[]
  referenceErrors: ReferenceError[]
}

/**
 * Split a form at its explicit ellipses before tokenising. Normalisation drops
 * punctuation, so an ellipsis token would disappear and the omitted span would
 * silently look like a contiguous quote again.
 */
function splitFormRuns(script: ScriptKind, form: string): string[][] {
  return form
    .split(/…|\.\.\./)
    .map((run) => tokensFor(script, run))
    .filter((run) => run.length > 0)
}

function indexOfRun(haystack: string[], run: string[], from: number): number | null {
  for (let start = from; start + run.length <= haystack.length; start += 1) {
    let ok = true
    for (let i = 0; i < run.length; i += 1) {
      if (haystack[start + i] !== run[i]) {
        ok = false
        break
      }
    }
    if (ok) return start
  }
  return null
}

/** First offset at which `needle` occurs contiguously in `hay`. */
export function contiguousOffset(haystack: string[], needle: string[]): number | null {
  if (!needle.length) return null
  return indexOfRun(haystack, needle, 0)
}

/**
 * Every run of the (possibly ellipsis-separated) quote must be contiguous and
 * appear in order. Returns the offset of the first run, or null.
 */
export function matchRuns(haystack: string[], runs: string[][]): number | null {
  let from = 0
  let first: number | null = null
  for (const run of runs) {
    const found = indexOfRun(haystack, run, from)
    if (found === null) return null
    if (first === null) first = found
    from = found + run.length
  }
  return first
}

/**
 * Greedy in-order match starting at each real occurrence of the first token.
 * Returns the fewest words skipped inside the match, so the diagnostic names
 * the word that was actually dropped instead of the first plausible one.
 */
export function minimalInteriorGaps(
  haystack: string[],
  needle: string[],
): { index: number; dropped: string[] } | null {
  if (!needle.length) return null
  let best: { index: number; dropped: string[] } | null = null
  for (let start = 0; start < haystack.length; start += 1) {
    if (haystack[start] !== needle[0]) continue
    let matched = 1
    let last = start
    for (let i = start + 1; i < haystack.length && matched < needle.length; i += 1) {
      if (haystack[i] === needle[matched]) {
        matched += 1
        last = i
      }
    }
    if (matched < needle.length) continue
    const dropped: string[] = []
    let cursor = 1
    for (let i = start + 1; i <= last; i += 1) {
      if (cursor < needle.length && haystack[i] === needle[cursor]) cursor += 1
      else dropped.push(haystack[i])
    }
    if (!best || dropped.length < best.dropped.length) best = { index: start, dropped }
  }
  return best
}

/** Aramaic/Hebrew one-letter conjunctions and prepositions. */
const CLITIC_PREFIXES = new Set(['ו', 'ה', 'ב', 'ל', 'כ', 'מ', 'ש'])

/**
 * Offset of `needle` where the first source word carries a one-letter clitic
 * the quote drops because it starts mid-clause ("עתיק יומין יתב" against
 * וְעָתִיק יוֹמִין יְתִב). Classification only: such a form never counts as
 * contiguous, and this is never used to accept a dropped interior word.
 */
function prefixStrippedOffset(haystack: string[], needle: string[]): number | null {
  if (!needle.length) return null
  for (let start = 0; start + needle.length <= haystack.length; start += 1) {
    const source = haystack[start]
    if (source === needle[0] || !source.endsWith(needle[0])) continue
    if (!CLITIC_PREFIXES.has(source.slice(0, source.length - needle[0].length))) continue
    let ok = true
    for (let i = 1; i < needle.length; i += 1) {
      if (haystack[start + i] !== needle[i]) {
        ok = false
        break
      }
    }
    if (ok) return start
  }
  return null
}

interface Unit {
  label: string
  kind: 'ketiv' | 'qere' | 'nestle'
  words: string[]
  /** The same words with pointing intact, parallel to `words`. */
  rawWords: string[]
  /**
   * Strong's numbers parallel to `words`, where the corpus carries them. Empty
   * when the unit is a margin reading or a rebuilt edition stream, so a caller
   * can tell "no number" from "wrong number".
   */
  strongs: (string | null)[]
  /** Morphology parallel to `words`; empty when the unit carries none. */
  morphs: (string | null)[]
}

/** Prefer the reference as written; fall back to the corpus' English->source map. */
export function resolveVerseRef(corpus: Corpus, book: string, chapter: number, verse: number): VerseRef {
  if (corpus.verses.has(verseKey(book, chapter, verse))) return { book, chapter, verse }
  const mapped = corpus.englishToSource.get(verseKey(book, chapter, verse))
  if (mapped && corpus.verses.has(verseKey(mapped.book, mapped.chapter, mapped.verse))) return mapped
  return { book, chapter, verse }
}

/** Expand a parsed citation to verse references using the corpus' own bounds. */
function expandPart(part: ReferencePart, corpus: Corpus): VerseRef[] {
  const refs: VerseRef[] = []
  if (part.verses === null) {
    for (const verse of corpus.verses.values()) {
      if (verse.book === part.book && verse.chapter === part.chapter) {
        refs.push({ book: part.book, chapter: part.chapter, verse: verse.verse })
      }
    }
    return refs.sort((a, b) => a.verse - b.verse)
  }
  if (!part.through) {
    return part.verses.map((verse) => resolveVerseRef(corpus, part.book, part.chapter, verse))
  }
  let chapter = part.chapter
  let number = part.verses[0]
  const last = part.through
  for (;;) {
    refs.push(resolveVerseRef(corpus, part.book, chapter, number))
    if (chapter === last.chapter && number >= last.verse) break
    number += 1
    const chapterLast = corpus.chapterLastVerse.get(`${part.book}|${chapter}`) ?? 0
    if (number > chapterLast) {
      chapter += 1
      number = 1
    }
    if (chapter > last.chapter) break
  }
  return refs
}

function unitsForRefs(refs: VerseRef[], corpus: Corpus): Unit[] {
  const verses: VerseText[] = []
  for (const ref of refs) {
    const verse = corpus.verses.get(verseKey(ref.book, ref.chapter, ref.verse))
    if (verse) verses.push(verse)
  }
  if (!verses.length) return []
  const first = verses[0]
  const last = verses[verses.length - 1]
  const label =
    first.chapter === last.chapter && first.verse === last.verse
      ? `${first.book} ${first.chapter}:${first.verse}`
      : `${first.book} ${first.chapter}:${first.verse}-${last.chapter}:${last.verse}`
  const ketiv: string[] = []
  const qere: string[] = []
  const ketivStrongs: (string | null)[] = []
  const ketivMorphs: (string | null)[] = []
  let annotated = true
  let morphAnnotated = true
  for (const verse of verses) {
    ketiv.push(...verse.words)
    qere.push(...(verse.qere ?? verse.words))
    if (verse.strongs && verse.strongs.length === verse.words.length) {
      ketivStrongs.push(...verse.strongs)
    } else {
      annotated = false
    }
    if (verse.morph && verse.morph.length === verse.words.length) {
      ketivMorphs.push(...verse.morph)
    } else {
      morphAnnotated = false
    }
  }
  const units: Unit[] = [
    {
      label,
      kind: 'ketiv',
      words: ketiv,
      rawWords: verses.flatMap((verse) => verse.rawWords),
      strongs: annotated ? ketivStrongs : [],
      morphs: morphAnnotated ? ketivMorphs : [],
    },
  ]
  if (verses.some((verse) => verse.qere)) {
    units.push({
      label,
      kind: 'qere',
      words: qere,
      rawWords: verses.flatMap((verse) => verse.rawQere ?? verse.rawWords),
      strongs: [],
      // The margin reading carries no Strong's numbers or parsing in WLC.
      morphs: [],
    })
  }
  // Greek carries a second, edition-specific reading. The amalgamated `words`
  // stream is a union of every edition's positions, so a Nestle quotation can
  // look non-contiguous when a TR/Byz-only word occupies a slot inside it. A
  // quotation is faithful when it is contiguous in the Nestle text too; a word
  // genuinely dropped from Nestle is still caught, because the same word is
  // missing from this stream.
  //
  // A verse absent from Nestle entirely (Acts 8:37, Matthew 17:21, and 14 other
  // TR/Byz-only verses) disables the Nestle unit for that citation: joining the
  // verses on either side would let a quotation span the omitted verse and look
  // contiguous. Those citations stay checked against the amalgamated stream.
  if (verses.every((verse) => (verse.nestleWords?.length ?? 0) > 0)) {
    units.push({
      label: `${label} (Nestle-Aland)`,
      kind: 'nestle',
      words: verses.flatMap((verse) => verse.nestleWords ?? []),
      rawWords: [],
      strongs: [],
      morphs: verses.every((verse) => (verse.nestleMorph?.length ?? 0) === (verse.nestleWords?.length ?? 0))
        ? verses.flatMap((verse) => verse.nestleMorph ?? [])
        : [],
    })
  }
  return units
}

/** Build the ketiv/qere units for one citation string. */
function resolveCitation(reference: string, corpus: Corpus): Unit[] {
  const parts = parseReference(reference)
  const units: Unit[] = []
  for (const part of parts) {
    units.push(...unitsForRefs(expandPart(part, corpus), corpus))
    // Where the corpus' own numbering differs from the reference (Daniel,
    // Jonah, Psalms), also offer the converted reading. A course may cite
    // either scheme; the quote chooses which one it matches.
    if (!part.verses) continue
    const mappedRefs = part.verses
      .map((verse) => corpus.englishToSource.get(verseKey(part.book, part.chapter, verse)))
      .filter((ref): ref is VerseRef => !!ref)
    for (const unit of unitsForRefs(mappedRefs, corpus)) {
      if (units.some((existing) => existing.kind === unit.kind && existing.words.join(' ') === unit.words.join(' '))) continue
      units.push({ ...unit, label: `${unit.label} (source numbering)` })
    }
  }
  return units
}

/** Scripture references named in a lesson note, used to explain a cross-reference. */
function noteCitations(note: string): string[] {
  const found = note.match(/(?:[1-3]\s*)?[A-Z][a-z]+(?:\s+of\s+[A-Z][a-z]+)?\s+\d+:\d+/g) ?? []
  return [...new Set(found)]
}

/**
 * Problems with a citation as written: unparsable, missing chapter, or a verse
 * past the end of its chapter in this corpus. The caller supplies the slug.
 */
export function referenceErrorsFor(reference: string, corpus: Corpus): ReferenceError[] {
  const errors: ReferenceError[] = []
  const parts = parseReference(reference)
  if (!parts.length) {
    return [{ slug: '', reference, problem: 'unparsed-reference', detail: 'not a scripture citation' }]
  }
  for (const part of parts) {
    if (!corpus.chapters.has(`${part.book}|${part.chapter}`)) {
      const mappedChapter = [...corpus.englishToSource.entries()].find(
        ([key, ref]) =>
          key.startsWith(`${part.book}|${part.chapter}|`) &&
          corpus.chapters.has(`${ref.book}|${ref.chapter}`),
      )
      const daniel = englishToHebrew(part.book, part.chapter, part.verses?.[0] ?? 1)
      if (!mappedChapter && !corpus.chapters.has(`${daniel.book}|${daniel.chapter}`)) {
        errors.push({
          slug: '',
          reference,
          problem: 'chapter-out-of-range',
          detail: `${part.book} ${part.chapter} is not in ${corpus.label}`,
        })
      }
      continue
    }
    const last = corpus.chapterLastVerse.get(`${part.book}|${part.chapter}`) ?? 0
    for (const verseNumber of part.verses ?? []) {
      const resolved = resolveVerseRef(corpus, part.book, part.chapter, verseNumber)
      if (!corpus.verses.has(verseKey(resolved.book, resolved.chapter, resolved.verse))) {
        errors.push({
          slug: '',
          reference,
          problem: 'verse-out-of-range',
          detail: `${part.book} ${part.chapter}:${verseNumber} not found (chapter ends at ${last})`,
        })
      }
    }
  }
  return errors
}

export function auditLines(
  language: string,
  script: ScriptKind,
  lines: CourseLineRecord[],
  corpus: Corpus,
): AuditResult {
  const references = [...new Set(lines.map((line) => line.reference).filter((ref): ref is string => !!ref))]
  const referenceErrors: ReferenceError[] = []
  const resolved = new Map<string, Unit[]>()

  for (const reference of references) {
    const errors = referenceErrorsFor(reference, corpus)
    if (errors.length) {
      referenceErrors.push(...errors)
      continue
    }
    resolved.set(reference, resolveCitation(reference, corpus))
  }

  const wholeCorpus = [...corpus.verses.values()]
  const corpusWords = new Set(wholeCorpus.flatMap((verse) => verse.words))

  const counts: AuditCounts = {
    total: 0,
    contiguous: 0,
    noncontiguous: 0,
    outside: 0,
    outsideByClass: {
      'cross-reference': 0,
      'abridged-cross-reference': 0,
      vocabulary: 0,
      'morphology-drill': 0,
      'spelling-example': 0,
      'partial-citation': 0,
      unclassified: 0,
    },
    noTokens: 0,
    unresolvedReferences: 0,
    ellipsisForms: 0,
    referenceErrors: referenceErrors.length,
  }

  const results: LineResult[] = []
  for (const line of lines) {
    counts.total += 1
    const runs = splitFormRuns(script, line.form)
    if (runs.length > 1) counts.ellipsisForms += 1
    const tokens = runs.flat()
    if (!tokens.length) {
      counts.noTokens += 1
      results.push({ line, status: 'no-tokens' })
      continue
    }
    const units = line.reference ? resolved.get(line.reference) ?? [] : []
    if (!units.length) {
      counts.unresolvedReferences += 1
      results.push({ line, status: 'unresolved-reference', needle: tokens })
      continue
    }

    let match: { unit: Unit; offset: number } | null = null
    for (const unit of units) {
      const offset = matchRuns(unit.words, runs)
      if (offset !== null) {
        match = { unit, offset }
        break
      }
    }
    if (match) {
      counts.contiguous += 1
      const matchedStrongs =
        runs.length === 1 && match.unit.strongs.length === match.unit.words.length
          ? match.unit.strongs.slice(match.offset, match.offset + tokens.length)
          : []
      const matchedRaw =
        runs.length === 1 && match.unit.rawWords.length === match.unit.words.length
          ? match.unit.rawWords.slice(match.offset, match.offset + tokens.length)
          : []
      const matchedMorph =
        runs.length === 1 && match.unit.morphs.length === match.unit.words.length
          ? match.unit.morphs.slice(match.offset, match.offset + tokens.length)
          : []
      results.push({
        line,
        status: 'contiguous',
        unit: match.unit.label,
        offset: match.offset,
        needle: tokens,
        ...(matchedStrongs.length ? { matchedStrongs } : {}),
        ...(matchedRaw.length ? { matchedRaw } : {}),
        ...(matchedMorph.length ? { matchedMorph } : {}),
      })
      continue
    }

    // In-order subsequence: names the interior words that were skipped.
    let best: { unit: Unit; index: number; dropped: string[] } | null = null
    for (const unit of units) {
      const gaps = minimalInteriorGaps(unit.words, tokens)
      if (gaps && (!best || gaps.dropped.length < best.dropped.length)) {
        best = { unit, ...gaps }
      }
    }
    if (best) {
      counts.noncontiguous += 1
      results.push({
        line,
        status: 'noncontiguous',
        unit: best.unit.label,
        offset: best.index,
        needle: tokens,
        dropped: best.dropped,
      })
      continue
    }

    counts.outside += 1
    // Is this an exact quotation of scripture somewhere else? Only a
    // multi-word outside form pays for this scan; a single word is a lexical
    // item (it occurs in hundreds of verses) and that is not a cross-reference.
    let elsewhere: string | null = null
    let abridgedNote: string | null = null
    // Interior words an in-order ("abridged") cross-reference skipped. Recorded
    // on this path as well as on the noncontiguous path: the four Aramaic forms
    // fixed in dbd5a92 dropped דריוש / אלה / אלהך here and the audit said only
    // "abridged; named in note", so a green gate hid them.
    let abridgedDropped: string[] = []
    let abridged = false
    if (tokens.length > 1) {
      // The note is the author's own statement of provenance, so it outranks
      // the corpus-wide scan. Scanning the corpus first used to label
      // "בֵּית לָחֶם" as 1 Chronicles 2:51 even though the note cites Ruth 1:19,
      // which is the verse the lesson is actually teaching.
      const citations = line.note ? noteCitations(line.note) : []
      for (const citation of citations) {
        if (resolveCitation(citation, corpus).some((unit) => matchRuns(unit.words, runs) !== null)) {
          elsewhere = `${citation} (named in note)`
          break
        }
      }
      // The note says where the line comes from but the quotation is abridged,
      // so it matches only in order. Still a cross-reference, but the words it
      // skipped must be visible to the caller.
      if (!elsewhere) {
        for (const citation of citations) {
          const cited = resolveCitation(citation, corpus)
          let matched = false
          for (const unit of cited) {
            // A leading one-letter clitic the quote drops (וְעָתִיק -> עַתִּיק)
            // is a boundary trim, not an interior drop: record no dropped word.
            if (prefixStrippedOffset(unit.words, tokens) !== null) {
              abridgedNote = citation
              abridgedDropped = []
              matched = true
              break
            }
            const gaps = minimalInteriorGaps(unit.words, tokens)
            if (gaps) {
              abridgedNote = citation
              abridgedDropped = gaps.dropped
              matched = true
              break
            }
          }
          if (matched) break
        }
      }
      if (!elsewhere && !abridgedNote) {
        for (const verse of wholeCorpus) {
          if (matchRuns(verse.words, runs) !== null) {
            elsewhere = `${verse.book} ${verse.chapter}:${verse.verse}`
            break
          }
        }
      }
      if (abridgedNote) {
        elsewhere = `${abridgedNote} (abridged; named in note)`
        abridged = true
      }
    }
    const citedWords = new Set(units.flatMap((unit) => unit.words))
    const missing = [...new Set(tokens)].filter((token) => !citedWords.has(token))
    // A spelling example is a form that is not scripture here at all: every one
    // of its tokens is absent from the whole corpus (a Hebrew look-alike, an
    // absolute form, a deliberately wrong pointing exercise).
    const absentEverywhere = tokens.every((token) => !corpusWords.has(token))
    const partialCitation = tokens.length > 1 && units.some((unit) => prefixStrippedOffset(unit.words, tokens) !== null)
    const outsideClass: OutsideClass =
      tokens.length === 1
        ? absentEverywhere
          ? 'spelling-example'
          : 'vocabulary'
        : abridged && abridgedDropped.length > 0
          ? 'abridged-cross-reference'
          : elsewhere
            ? 'cross-reference'
            : missing.length === 0
              ? 'morphology-drill'
              : absentEverywhere
                ? 'spelling-example'
                : partialCitation
                  ? 'partial-citation'
                  : 'unclassified'
    counts.outsideByClass[outsideClass] += 1
    results.push({
      line,
      status: 'outside-passage',
      needle: tokens,
      outsideClass,
      ...(abridged ? { abridged: true, dropped: abridgedDropped } : {}),
      elsewhere: elsewhere ?? undefined,
      missing,
    })
  }

  return { language, counts, lines: results, referenceErrors }
}
