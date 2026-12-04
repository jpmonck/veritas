/**
 * Real sentences from `historical_texts`, offered to the timeline model as the
 * only quotations it may use.
 *
 * Why this exists (measured 2026-12-04):
 *
 * - With the library catalogue in the prompt but no text, the model named only
 *   held writers (0 `author-not-in-corpus`, down from 20) but still wrote
 *   paraphrases: 3 of 43 quotations verified. All 40 misses name an author and
 *   work the library already holds (38 wrong wording, 2 wrong attribution), so
 *   the gap is the model's memory of a modern translation, not a missing book.
 *   Growing the corpus cannot close it: Anselm's "I believe in order that I may
 *   understand" is one word away from the stored "I believe in order to
 *   understand", and the shelf cannot make memory exact.
 * - Given a short list of stored sentences and told to copy one exactly, the
 *   same six passages returned 24 quotations and all 24 verified (2026-12-05).
 *
 * So this module retrieves a small, era-spread set of stored sentences and the
 * prompt permits only those. The verifier is unchanged and still decides every
 * quotation: a sentence the model alters is dropped exactly as before.
 *
 * The read is bounded and fail-open: a failed or empty retrieval returns `[]`,
 * and the prompt falls back to the catalogue-only rules. It never fails the
 * timeline turn.
 */
import { parseScriptureReference } from '@/lib/services/licensed-english'
import { readStoredVersesByReference } from '@/lib/services/general-tools'
import { corpusClient } from '@/lib/services/study-context'
import { canonicalBook } from '@/scripts/lib/scripture-reference'

export interface HistoricalCandidate {
  author: string
  work: string
  /** The `historical_texts.era` value. */
  era: string
  /** A sentence copied from the row, 40–280 characters. */
  text: string
}

/** Enough to cover four eras without turning the prompt into a corpus dump. */
export const MAX_HISTORICAL_CANDIDATES = 12
/** One page per term per era; a page is a survey, not a corpus dump. */
const ROWS_PER_ERA = 25
/** At most one quotation per era in the prompt, so the model can still choose. */
const PER_ERA = 3
/** A candidate sentence is evidence of a sentence, not a paragraph. */
const MIN_SENTENCE_CHARS = 40
const MAX_SENTENCE_CHARS = 280

/** The eras the panel presents, in the order it presents them. */
const ERA_ORDER = ['early-church', 'medieval', 'reformation', 'modern'] as const

/**
 * Words that name the question rather than the passage. They are never a
 * search term on their own: `%the%` would match every row in the corpus.
 * Kept small deliberately — a longer list needs a measurement, not a mood.
 */
const STOP_WORDS = new Set([
  'about', 'after', 'again', 'against', 'also', 'among', 'and', 'another', 'any', 'are', 'because',
  'been', 'before', 'being', 'between', 'both', 'but', 'can', 'could', 'did', 'does', 'doing', 'down',
  'during', 'each', 'from', 'further', 'had', 'has', 'have', 'having', 'her', 'here', 'hers', 'him',
  'his', 'how', 'into', 'its', 'itself', 'just', 'more', 'most', 'much', 'must', 'not', 'now', 'off',
  'once', 'only', 'other', 'ought', 'our', 'ours', 'out', 'over', 'own', 'same', 'she', 'should',
  'some', 'such', 'than', 'that', 'the', 'their', 'theirs', 'them', 'then', 'there', 'these', 'they',
  'this', 'those', 'through', 'too', 'under', 'until', 'very', 'was', 'were', 'what', 'when', 'where',
  'which', 'while', 'who', 'whom', 'why', 'will', 'with', 'would', 'you', 'your', 'yours',
])

function contentWords(value: string): string[] {
  return [...new Set(
    value
      .toLowerCase()
      .replace(/[^a-z0-9\s]+/g, ' ')
      .split(/\s+/)
      .filter((word) => word.length >= 4 && !STOP_WORDS.has(word)),
  )]
}

/**
 * A term is a database pattern plus the words a candidate sentence must print.
 * `pattern` is what the row read filters on; `words` is what the extracted
 * sentence is checked against, so a row that matched `lord` cannot hand back
 * "Lord Bacon" as evidence about the Lord's Supper.
 */
interface SearchTerm {
  pattern: string
  words: string[]
  phrase: boolean
}

/**
 * The words that shape the read. A named verse is resolved to its stored text
 * so the search is the verse's own wording, not the words of the reference
 * ("John 3:16" names no subject); a theme keeps its own content words.
 *
 * A multi-word theme searches **only the phrase**: `lord%supper` finds
 * "Lord's Supper", and the single words are not admitted on their own, because
 * `lord` alone is how "Lord Bacon" became evidence. A theme with no phrase hit
 * contributes no candidate rather than a weaker one.
 */
async function searchTerms(passage: string): Promise<SearchTerm[]> {
  const parsed = parseScriptureReference(passage)
  if (parsed) {
    // A named verse searches its own wording. A chapter reads its first verse,
    // which is the most likely line to be quoted; a reference whose text is
    // absent returns no terms rather than searching the book's name (`%john%`
    // would match every John commentary and tell the model nothing about
    // which sentence this passage is).
    const verse = parsed.verse ?? 1
    // `parseScriptureReference` returns the USFM key (`john`); the stored rows
    // key on the canonical display name (`John 3:16`), so a lowercase reference
    // reads nothing.
    const reference = `${canonicalBook(parsed.book)} ${parsed.chapter}:${verse}`
    const verses = await readStoredVersesByReference([reference]).catch(() => null)
    const text = verses?.[0]?.text
    // Two non-overlapping runs: a commentary may quote either half of a long
    // verse, and one phrase alone searched as an AND over the whole row found
    // a single candidate for John 3:16.
    return text
      ? bestPhrases(text, 2).map((phrase) => {
          const words = phrase.split(/\s+/).filter(Boolean)
          return { pattern: words.join('%'), words, phrase: true }
        })
      : []
  }
  const words = contentWords(passage)
  if (words.length === 0) return []
  if (words.length === 1) return [{ pattern: words[0]!, words, phrase: false }]
  const phraseWords = words.slice(0, 3)
  return [{ pattern: phraseWords.join('%'), words: phraseWords, phrase: true }]
}

/**
 * The 3–5 word runs of a verse with the most content words, best first and
 * non-overlapping. The first is the phrase a patristic commentary is most
 * likely to quote — "God so loved the world" over "for god so loved" — and the
 * second lets a long verse be searched by either half.
 */
function phraseHits(
  verseText: string,
): Array<{ phrase: string; score: number; start: number; end: number }> {
  const words = verseText
    .replace(/[^A-Za-z0-9\s]+/g, ' ')
    .split(/\s+/)
    .filter(Boolean)
  if (words.length < 3) return []

  const hits: Array<{ phrase: string; score: number; start: number; end: number }> = []
  for (let start = 0; start < words.length; start += 1) {
    for (let size = 3; size <= 5 && start + size <= words.length; size += 1) {
      const window = words.slice(start, start + size)
      const score = window.filter(
        (word) => word.length >= 4 && !STOP_WORDS.has(word.toLowerCase()),
      ).length
      // A two-content-word run is selective enough; one content word plus
      // stopwords ("that he was") is not.
      if (score >= 2) {
        hits.push({ phrase: window.join(' '), score, start, end: start + size })
      }
    }
  }
  return hits
}

function bestPhrases(verseText: string, count: number): string[] {
  const hits = phraseHits(verseText).sort(
    (a, b) => b.score - a.score || a.start - b.start || a.end - b.end,
  )
  const chosen: Array<{ phrase: string; start: number; end: number }> = []
  for (const hit of hits) {
    if (chosen.length >= count) break
    if (chosen.some((other) => hit.start < other.end && other.start < hit.end)) continue
    chosen.push({ phrase: hit.phrase, start: hit.start, end: hit.end })
  }
  // A short verse may not offer a second non-overlapping run.
  return chosen.map((hit) => hit.phrase)
}

export function bestPhrase(verseText: string): string | null {
  return bestPhrases(verseText, 1)[0] ?? null
}

/**
 * A table of contents line, a chapter heading or an all-caps title is not
 * prose a timeline should quote. The rows carry them — Calvin's Commentary on
 * Romans opens with its contents list — and a copied heading verifies and
 * reads badly, so they are skipped for the next sentence in the same row.
 */
function looksLikeHeading(sentence: string): boolean {
  if (/^(chapter|book|part|section|sermon|article|question|treatise|preface)\b/i.test(sentence)) {
    return true
  }
  // A roman numeral label ("XV That the grace…") is a heading whose prefix was
  // cut; `I` alone is the pronoun, so two characters are required.
  if (/^[IVXLC]{2,}\.?\s/.test(sentence)) return true
  if (sentence.includes(' -- ')) return true
  if (/,\s*\d+\.;/.test(sentence)) return true
  const letters = sentence.replace(/[^A-Za-z]/g, '')
  if (letters.length > 20 && sentence.replace(/[^A-Z]/g, '').length / letters.length > 0.5) {
    return true
  }
  return false
}

/** Whole words only: `softened` is not the phrase word `so`, and `worldly` is
 * not `world`. A substring test let a Rolle sentence about money pass as
 * evidence for John 3:16. */
function wordSet(value: string): Set<string> {
  return new Set(
    value
      .toLowerCase()
      .replace(/[^a-z0-9\s]+/g, ' ')
      .split(/\s+/)
      .filter(Boolean),
  )
}

function printsAllWords(sentence: string, words: readonly string[]): boolean {
  const set = wordSet(sentence)
  return words.every((word) => set.has(word.toLowerCase()))
}

/**
 * A sentence around the term, or a clause window when the sentence is longer
 * than the cap. The returned string always prints every word of the term — a
 * cut that loses the matched phrase would hand the model a true sentence about
 * something else.
 */
function sentenceAround(text: string, term: SearchTerm): string | null {
  const flat = text.replace(/\s+/g, ' ').trim()
  const lower = flat.toLowerCase()
  // Anchor on the longest word, not the first: "God" occurs hundreds of times
  // in a commentary, and a six-occurrence loop never reached the sentence that
  // quotes John 3:16. "loved" occurs once in the paragraph that does.
  const anchor = [...term.words].sort((a, b) => b.length - a.length)[0]!.toLowerCase()
  const wanted = term.words.map((word) => word.toLowerCase())
  let at = lower.indexOf(anchor)
  if (at === -1) return null

  // Try the first occurrences; a sentence that is too long, too short, or does
  // not print the whole term is not evidence we can hand the model.
  for (let attempt = 0; attempt < 24 && at !== -1; attempt += 1) {
    const startBoundary = Math.max(
      flat.lastIndexOf('. ', at),
      flat.lastIndexOf('! ', at),
      flat.lastIndexOf('? ', at),
      flat.lastIndexOf('.', Math.max(0, at - 1)),
    )
    const start = startBoundary <= 0 ? 0 : startBoundary + 1
    const ends = ['. ', '! ', '? ']
      .map((mark) => flat.indexOf(mark, at))
      .filter((index) => index !== -1)
    const end = ends.length > 0 ? Math.min(...ends) + 1 : flat.length
    let sentence = flat.slice(start, end).trim()
    let from = start

    if (sentence.length > MAX_SENTENCE_CHARS) {
      // A clause window around the term, not the sentence's head: the head may
      // stop before the words that made the row a hit.
      const half = Math.max(0, Math.floor((MAX_SENTENCE_CHARS - anchor.length) / 2))
      from = Math.max(0, at - half)
      let to = Math.min(flat.length, at + anchor.length + half)
      if (from > 0) {
        const nextSpace = flat.indexOf(' ', from)
        if (nextSpace !== -1 && nextSpace < at) from = nextSpace + 1
      }
      if (to < flat.length) {
        const lastSpace = flat.lastIndexOf(' ', to)
        if (lastSpace > at + anchor.length) to = lastSpace
      }
      sentence = flat.slice(from, to).trim()
    }

    // A window that began mid-sentence may carry a fragment of the previous
    // one ("glorify him. This gives occasion…"); drop it when the window's own
    // sentence begins near the start.
    if (from > 0) {
      const lead = sentence.indexOf('. ')
      if (lead !== -1 && lead < 60) {
        const trimmed = sentence.slice(lead + 2).trim()
        if (trimmed.length >= MIN_SENTENCE_CHARS && printsAllWords(trimmed, wanted)) sentence = trimmed
      }
    }

    // A row may open a sentence with an OCR quotation mark (" Massuet, …);
    // wrapping that in the prompt's own quotes makes an ambiguous line the
    // model may truncate at the inner mark. Fold it away before the bounds
    // check; the verifier folds punctuation, so the sentence still matches.
    sentence = sentence.replace(/^[“”"]+|[“”"]+$/g, '').trim()

    if (
      sentence.length >= MIN_SENTENCE_CHARS &&
      sentence.length <= MAX_SENTENCE_CHARS &&
      printsAllWords(sentence, wanted) &&
      !looksLikeHeading(sentence)
    ) {
      return sentence
    }
    at = lower.indexOf(anchor, at + anchor.length)
  }
  return null
}

interface Row {
  author: string
  work_title: string
  era: string
  full_text: string
}

function dedupeKey(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, '')
}

/** Rank a sentence before selection: a whole phrase beats a single word. */
function scoreSentence(sentence: string, terms: readonly SearchTerm[]): number {
  let score = 0
  for (const term of terms) {
    if (printsAllWords(sentence, term.words)) {
      score += term.phrase ? 3 : 1
    }
  }
  return score
}

async function readCandidates(passage: string, era?: string): Promise<HistoricalCandidate[]> {
  const client = corpusClient()
  if (!client) return []

  const terms = await searchTerms(passage)
  if (terms.length === 0) return []

  // One read per term per era, all in parallel. Four eras keep the spread the
  // panel needs; a single untyped read would return the early-church rows first
  // and starve the later shelves. A reader who narrowed the panel to one era
  // gets that era only, so the list cannot offer a sentence the panel will not
  // show.
  const safeTerms = terms.filter((term) => term.words.length > 0)
  if (safeTerms.length === 0) return []
  const eras = era && (ERA_ORDER as readonly string[]).includes(era) ? [era] : [...ERA_ORDER]

  const perEra = await Promise.allSettled(
    eras.map(async (era) => {
      // One read per term, not one OR of both: an OR spends the page on
      // whichever phrase is commoner, and the verse's other phrase filled
      // every early-church row while the sentence that quotes the first never
      // reached the extractor.
      const batches = await Promise.all(
        safeTerms.map(async (term) => {
          const { data, error } = await client
            .from('historical_texts')
            .select('author, work_title, era, full_text')
            .eq('era', era)
            .ilike('full_text', `%${term.pattern}%`)
            .order('id', { ascending: true })
            .limit(ROWS_PER_ERA)
          return error || !data ? [] : (data as Row[])
        }),
      )
      return batches
        .flat()
        .map((row) => {
          for (const term of safeTerms) {
            const sentence = sentenceAround(String(row.full_text ?? ''), term)
            if (sentence) return { row, sentence, score: scoreSentence(sentence, safeTerms) }
          }
          return null
        })
        .filter((entry): entry is { row: Row; sentence: string; score: number } => Boolean(entry))
        .sort((a, b) => b.score - a.score || a.row.author.localeCompare(b.row.author))
    }),
  )

  const chosen: HistoricalCandidate[] = []
  const seenSentences = new Set<string>()
  const seenAuthors = new Set<string>()
  const push = (entry: { row: Row; sentence: string }) => {
    const key = dedupeKey(entry.sentence)
    if (seenSentences.has(key) || seenAuthors.has(entry.row.author)) return false
    seenSentences.add(key)
    seenAuthors.add(entry.row.author)
    chosen.push({
      author: entry.row.author.trim(),
      work: entry.row.work_title.trim(),
      era: entry.row.era,
      text: entry.sentence,
    })
    return true
  }

  // First pass: up to PER_ERA per era, so every era the corpus can answer for
  // gets a voice.
  perEra.forEach((result) => {
    if (result.status !== 'fulfilled') return
    let taken = 0
    for (const entry of result.value) {
      if (taken >= PER_ERA) break
      if (push(entry)) taken += 1
    }
  })

  // Second pass: fill the remaining slots from whatever is left.
  for (const result of perEra) {
    if (chosen.length >= MAX_HISTORICAL_CANDIDATES) break
    if (result.status !== 'fulfilled') continue
    for (const entry of result.value) {
      if (chosen.length >= MAX_HISTORICAL_CANDIDATES) break
      push(entry)
    }
  }

  return chosen
}

/**
 * The candidates for the timeline prompt. `era` narrows the list to one shelf
 * when the reader has narrowed the panel. Never throws: a read failure, a
 * missing client, an unparseable passage or an empty corpus all return `[]`,
 * and the prompt is sent in its catalogue-only form.
 */
export async function loadHistoricalCandidates(
  passage: string,
  era?: string,
): Promise<HistoricalCandidate[]> {
  try {
    return await readCandidates(passage, era)
  } catch {
    return []
  }
}