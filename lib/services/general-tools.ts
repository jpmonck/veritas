/**
 * The retrieval tools a general-mode turn may call.
 *
 * The general chat is not packet-primed. It reaches the corpus through these
 * five reads, and their results are the only scriptural evidence the reply may
 * quote. Every function fails soft — a missing client, a failed request or an
 * unparseable reference returns an empty result or a plain error payload — so
 * one broken source cannot turn a pastoral answer into a 500.
 *
 * Mapping (what it reads, what it returns, and the cap):
 * - `search_scripture` — `cached_translations` (the stored AIV English verse
 *   renderings, 31,289 rows). Keyword or phrase match, up to 8 verses, each
 *   clipped to 400 characters, labelled AIV.
 * - `read_passage` — `BibleDataService.getChapterRead` (a whole chapter, with
 *   any missing or repeated verses named in the payload `note`) then `getVerse`
 *   (the reader's chosen edition). One chapter capped at 10,000 characters, or
 *   one verse/range capped at 3,500.
 * - `find_cross_references` — `cross_references` (341,012 rows, 340,613 of
 *   them the OpenBible dataset). References only, up to 8, strongest first.
 * - `lookup_word` — `greek_words` / `hebrew_words` / `aramaic_words` through
 *   the packet builder's own matcher. Up to 6 entries.
 * - `search_church_writers` — `historical_texts` (10,440 public-domain rows).
 *   Up to 4 excerpts of 420 characters, named by writer and work.
 */
import { BIBLE_BOOKS } from '@/lib/constants/books'
import { canonicalBookKey } from '@/lib/bible/verse-text'
import { orderCrossReferences } from '@/lib/bible/cross-reference-context'
import { BibleDataService } from '@/lib/services/bible-data-service'
import { isQuarantinedRow } from '@/lib/services/aiv-cache'
import { namesRequestedEdition } from '@/lib/services/edition-verse-cache'
import { corpusClient, lookupLexiconEntries } from '@/lib/services/study-context'
import { termStartsAtWord } from '@/lib/services/word-boundary'

export const GENERAL_TOOL_NAMES = [
  'search_scripture',
  'read_passage',
  'find_cross_references',
  'lookup_word',
  'search_church_writers',
] as const

export type GeneralToolName = (typeof GENERAL_TOOL_NAMES)[number]

export const SEARCH_RESULT_LIMIT = 8
export const SEARCH_RESULT_TEXT_CAP = 400
/**
 * Candidate rows `search_scripture` reads before it ranks and serves eight.
 *
 * This is `readStoredVerses`'s own maximum, not an arbitrary ceiling. The read
 * orders by `reference` as a string, so its window is alphabetical by book
 * name: at 200 rows a broad term's candidates stopped at `James` and the whole
 * alphabetical tail (Matthew, Mark, Luke, John, Psalms, Romans, Revelation, …)
 * was unreachable. Measured 2026-12-08: `kingdom` has **372** stored rows and
 * the 200-row window held **29** books with no Gospel; at 1,000 it returns
 * **371** rows over **45** books, and `law` 470 of 471. A term with more than
 * 1,000 literal rows (`god` 4,077, `lord` 6,696) is still a window — that is
 * the read's contract, and the topic path has the same limit — but the alphabet
 * tail of every ordinary broad term is now seen by the ranking.
 *
 * Cost, measured on 2026-12-08 before the read's select was narrowed (three
 * runs each at 200, seven at both caps, one process per run): p50 +126 ms for
 * `kingdom`, +173 ms for `law`, +278 ms for `prophet`, and 0.45–0.73 MB more
 * response body — almost all of it the whole `metadata` object, which the read
 * selected only for the quarantine test. The read now selects the one key it
 * uses, so the 1,000-row read is cheaper than the 200-row read it replaced in
 * payload and close to it in time: against the same cap on this change's
 * parent tree, `kingdom`/`law`/`prophet` p50 fell 450→328, 485→306 and
 * 446→316 ms and the body fell 943,375→84,177, 1,195,344→102,755 and
 * 1,137,868→102,062 bytes (seven alternating rounds, one process per run).
 * The served eight is a relevance selection: this widens candidates, not
 * output shape.
 */
export const SEARCH_CANDIDATE_CAP = 1_000
export const READ_CHAPTER_TEXT_CAP = 10_000
export const READ_VERSE_TEXT_CAP = 3_500
export const CROSS_REFERENCE_LIMIT = 8
export const LEXICON_RESULT_LIMIT = 6
export const HISTORICAL_RESULT_LIMIT = 4
export const HISTORICAL_EXCERPT_CAP = 420

/** A source as the answer may name it: a version, or a named dataset. */
export type GeneralSource = string

export interface GeneralEvidence {
  kind: 'passage' | 'verse-search' | 'cross-reference' | 'lexicon' | 'historical' | 'note'
  /** The reference the answer may cite, when the item names one. */
  reference?: string
  /** The version or dataset the text came from. */
  source: GeneralSource
  /** Text the answer may quote verbatim. Empty for references-only leads. */
  text: string
  /** Verse references this item evidences as readable text. */
  verses?: string[]
  /** Chapters this item read whole. */
  chapters?: string[]
  /** References this item evidences only as links, without text. */
  links?: string[]
  /** Lexicon entries this item evidences. */
  terms?: string[]
}

export interface GeneralToolOutcome {
  /** What the model sees, serialised as the tool message. */
  payload: unknown
  /** What the verifier may count as evidence. */
  evidence: GeneralEvidence[]
}

const BOOK_BY_KEY = new Map(
  BIBLE_BOOKS.map((book) => [canonicalBookKey(book.name), book] as const),
)

export interface NormalisedReference {
  book: string
  chapter: number
  verse: number | null
  endVerse: number | null
  reference: string
}

function clip(text: string, max: number): string {
  const trimmed = text.replace(/\s+/g, ' ').trim()
  if (trimmed.length <= max) return trimmed
  return `${trimmed.slice(0, max)}…`
}

/**
 * Resolve a model-written reference to the canon. A book the canon does not
 * carry, a chapter outside it, or a same-chapter range that runs backwards is
 * not normalised: it becomes an error instead of being passed to a provider
 * that would silently resolve it to a neighbour.
 */
export function normaliseReference(raw: string): NormalisedReference | null {
  const match = String(raw || '')
    .trim()
    .match(/^(.+?)\s+(\d{1,3})(?::(\d{1,3})(?:\s*[-–—]\s*(\d{1,3}))?)?$/)
  if (!match) return null
  const book = BOOK_BY_KEY.get(canonicalBookKey(match[1] ?? ''))
  if (!book) return null
  const chapter = Number(match[2])
  if (!Number.isInteger(chapter) || chapter < 1 || chapter > book.chapters) return null
  const verse = match[3] === undefined ? null : Number(match[3])
  const endVerse = match[4] === undefined ? null : Number(match[4])
  if (verse !== null && (!Number.isInteger(verse) || verse < 1)) return null
  if (endVerse !== null && (verse === null || endVerse < verse)) return null
  return {
    book: book.name,
    chapter,
    verse,
    endVerse,
    reference:
      verse === null
        ? `${book.name} ${chapter}`
        : `${book.name} ${chapter}:${verse}${endVerse !== null ? `-${endVerse}` : ''}`,
  }
}

/** Canonical verse keys for a reference, so a range covers its whole span. */
export function verseKeys(reference: NormalisedReference): string[] {
  if (reference.verse === null) return []
  const end = reference.endVerse ?? reference.verse
  const keys: string[] = []
  for (let verse = reference.verse; verse <= end; verse += 1) {
    keys.push(`${reference.book} ${reference.chapter}:${verse}`)
  }
  return keys
}

function bookOrder(reference: string): number {
  const match = reference.match(/^(.+?)\s+\d/)
  const canonical = match ? canonicalBookKey(match[1] ?? '') : ''
  const index = BIBLE_BOOKS.findIndex((book) => canonicalBookKey(book.name) === canonical)
  return index === -1 ? BIBLE_BOOKS.length : index
}

function verseOrder(reference: string): [number, number, number] {
  const parsed = normaliseReference(reference)
  if (!parsed) return [bookOrder(reference), 0, 0]
  return [bookOrder(reference), parsed.chapter, parsed.verse ?? 0]
}

/** Canonical order (book, chapter, verse) — the tiebreak, never the rank. */
function compareVerseOrder(left: string, right: string): number {
  const a = verseOrder(left)
  const b = verseOrder(right)
  return a[0] - b[0] || a[1] - b[1] || a[2] - b[2]
}

/**
 * How one verse uses the searched term: whole-word mentions and word-start
 * mentions of a longer word.
 *
 * Both kinds pass `termStartsAtWord` (the read's evidence filter), and both are
 * counted, but they are not the same evidence. `kingdoms` is a whole-word
 * plural of `kingdom`; `restricted` and `restore` merely begin with `rest`, and
 * `Sinite` with `sin`. Before this split the density score served
 * `2 Corinthians 6:12` ("restricted") and `Lamentations 5:21` ("Restore") for
 * `rest`, and `Genesis 10:17`/`1 Chronicles 1:15` ("the Sinite") for `sin` —
 * measured 2026-12-08. Half-weight on a prefix mention removes both families
 * from those served eights without moving `kingdom`'s Gospel verse or `law`'s
 * Law rows.
 *
 * A whole-word mention is the term as the whole token, its `s` plural or its
 * `'s` possessive. The one-word forms matter because the read searches
 * `%term%`, so a plural is the same word; the possessive is a spelling of the
 * same noun.
 */
interface TermMentions {
  whole: number
  prefix: number
}

const MENTION_TOKEN = /^[a-z0-9']+/
const LETTER = /[a-z]/

function termMentions(text: string, term: string): TermMentions {
  const haystack = text.toLowerCase()
  const needle = term.toLowerCase()
  const mentions: TermMentions = { whole: 0, prefix: 0 }
  if (!needle) return mentions
  let from = 0
  for (;;) {
    const at = haystack.indexOf(needle, from)
    if (at < 0) return mentions
    const before = at === 0 ? '' : haystack[at - 1] ?? ''
    // The same left-hand rule the evidence filter uses, so this counts every
    // mention that can be evidence and nothing else.
    if (at === 0 || (!LETTER.test(before) && before !== '-')) {
      if (isWholeTermMention(haystack, at, needle)) mentions.whole += 1
      else mentions.prefix += 1
    }
    from = at + 1
  }
}

function isWholeTermMention(haystack: string, at: number, needle: string): boolean {
  if (!needle.includes(' ')) {
    const token = haystack.slice(at).match(MENTION_TOKEN)?.[0] ?? ''
    return token === needle || token === `${needle}s` || token === `${needle}'s`
  }
  const after = haystack[at + needle.length]
  return after === undefined || !LETTER.test(after)
}

/** A verse's word count, the denominator that turns mentions into density. */
function verseWordCount(text: string): number {
  return text.toLowerCase().match(/[a-z0-9']+/g)?.length ?? 0
}

/** A prefix mention counts half a whole-word mention. See `TermMentions`. */
const PREFIX_MENTION_WEIGHT = 0.5
/**
 * A second whole-word mention adds 0.02, up to three extra mentions.
 *
 * That is a tie-break, not a second ranking: the largest repetition bonus
 * (0.06) is smaller than the density gap between the served rows and the next
 * eight for both measured terms (`kingdom` 0.091 vs 0.077, `law` 0.091 vs
 * 0.083), so repetition may reorder near-ties but cannot lift a once-mentioned
 * long verse over a term-dense one. It is what puts `John 18:36` (three
 * mentions of `kingdom`) inside the eight, and it leaves `law`'s eight free of
 * the two `lawsuit` rows.
 */
const REPEAT_MENTION_WEIGHT = 0.02
const REPEAT_MENTION_CAP = 4

/**
 * How strongly a verse is *about* the searched term, for the served eight.
 *
 * Density is the whole score: mentions divided by words. It is what makes a
 * short verse built on the term outrank a long narrative that mentions it once
 * (`Matthew 3:2`, eleven words about the kingdom of heaven, over
 * `Genesis 20:9`, forty-five words mentioning Abimelech's kingdom once), and it
 * is why a broad term no longer serves the canon's first eight matches.
 *
 * There is deliberately no position term and no import of another ranker.
 * Measured 2026-12-08: an opening-clause bonus (first mention in the first ten
 * words, +0.01) swapped `Isaiah 19:2` for `Daniel 2:39` in `kingdom`'s eight —
 * one mundane `kingdom against kingdom` verse for another — and only reordered
 * `law` and `Melchizedek`, so it earned nothing. The topic path's ranker is a
 * different system over a different read, and importing it would make one
 * search answer differently from the other with no measurement to justify it.
 */
function relevanceScore(text: string, term: string): number {
  const mentions = termMentions(text, term)
  const words = Math.max(verseWordCount(text), 1)
  const weighted = mentions.whole + PREFIX_MENTION_WEIGHT * mentions.prefix
  const repeated = Math.max(0, Math.min(mentions.whole, REPEAT_MENTION_CAP) - 1)
  return weighted / words + REPEAT_MENTION_WEIGHT * repeated
}

/**
 * The form a term is searched as: the characters that would change the `ilike`
 * pattern are dropped, runs of whitespace collapse, and the term is trimmed.
 *
 * Exported for `study-context.ts`'s topic boundary filter, which must test the
 * same string this read searched for rather than the question's raw spelling.
 */
export function safeLikeTerm(raw: string): string {
  return raw
    .replace(/[%_\\,()"']/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

/** One stored English verse, unclipped, as the shared read returns it. */
export interface StoredVerseHit {
  reference: string
  text: string
}

/**
 * The one read of the stored AIV English verses, shared by the general-mode
 * `search_scripture` tool and the packet's topic retrieval.
 *
 * `rawQuery` is one term or several: a single term is the tool's keyword or
 * phrase, while the packet passes a subject plus a pastoral theme (`['jesus',
 * 'born']`) and gets the verses that contain **both**. Several terms are ANDed
 * over the whole verse, not as an adjacent phrase, so a theme read does not
 * depend on the words happening to sit next to each other. One SQL path, so
 * the two modes cannot disagree about what the corpus contains.
 *
 * `limit` is the caller's own ceiling, clamped to 1,000 because that is what
 * one PostgREST response returns. The general tool passes that maximum
 * (`SEARCH_CANDIDATE_CAP`) so an ordinary broad term's candidates are complete;
 * the packet's topic read passes it too. The read returns whole verse text,
 * unclipped, because the two callers pack differently: the tool clips each
 * verse to 400 characters for its payload, while the packet admits whole
 * verses until its own budget is full. Clipping here would hand the packet a
 * fragment.
 *
 * `null` means the read failed or was not configured; an empty `hits` array
 * means the query is well formed and simply matches nothing.
 */
export interface StoredVerseReadOptions {
  /**
   * Match a verse that contains **any** of the terms instead of all of them.
   * The packet's promise arm reads one curated vocabulary (a dozen assurance
   * formulae) in one statement rather than one read per formula; the terms are
   * still re-checked here, so the containment test is the same code path the
   * AND read uses.
   */
  any?: boolean
}

export async function readStoredVerses(
  rawQuery: string | readonly string[],
  limit = 200,
  options: StoredVerseReadOptions = {},
): Promise<{ query: string; hits: StoredVerseHit[] } | null> {
  const terms = (typeof rawQuery === 'string' ? [rawQuery] : rawQuery)
    .map((term) => safeLikeTerm(term))
    .filter((term) => term.length > 0)
  const client = corpusClient()
  if (terms.length === 0 || !client) return null
  const any = options.any === true && terms.length > 1

  let request = client
    .from('cached_translations')
    // `unservable` is the only `metadata` key this read decides on, so select
    // that key rather than the whole object. The object is ~2.9 KB of every
    // row (mostly the stored verification report) and it is discarded after
    // `isQuarantinedRow`. Measured 2026-12-08 on the 372-row `kingdom`
    // response: 943,375 bytes selecting `metadata` against 84,177 selecting
    // `unservable:metadata->unservable`; `law` 1,195,344 → 102,755 and
    // `prophet` 1,137,868 → 102,062. The row decision is identical:
    // `metadata.unservable === true` and a top-level `unservable === true` are
    // the same jsonb boolean.
    .select('reference, translation, unservable:metadata->unservable')
    .eq('ui_language', 'en')
    .eq('translation_style', 'theological')
    .eq('generation_mode', 'auto')
  if (any) {
    request = request.or(terms.map((term) => `translation.ilike.%${term}%`).join(','))
  } else {
    for (const term of terms) request = request.ilike('translation', `%${term}%`)
  }
  // A capped read is a window over the match set, so it must be ordered or the
  // window is whatever the plan happened to return. That is not cosmetic: the
  // caller ranks what survives, so an unordered cap made the packet for a broad
  // term a different packet on different processes (measured 2026-12-08: the
  // `god` sweep alternated its eighth verse between `2 Kings 6:15` and
  // `1 Samuel 20:12` while seven of eight stayed put).
  //
  // `reference` groups a reference's duplicate rows (`cached_translations`
  // holds 7 under this read's filters, e.g. Daniel 7:13 as Aramaic and Hebrew
  // text) and is the leading column of the live unique index
  // `(reference, source_language, ui_language, translation_style,
  // generation_mode)`, so the order starts on an indexed prefix. `created_at`
  // then makes the duplicate pick the same one `readStoredVersesByReference`
  // documents — `(reference, created_at)`, oldest kept — so a verse served by
  // a search and the same verse re-read by reference cannot disagree about
  // which duplicate they mean. `id` (the primary key) makes the order **total**
  // even when `created_at` ties, which a bulk import can produce.
  //
  // Cost, measured 2026-12-08 over the 1,000-row `god` read, 24 interleaved
  // rounds, one process: the median difference from the unordered read was
  // **−99 ms** for this order (`reference`+`created_at`+`id`) and **+6 ms** for
  // `reference`+`source_language`, both inside a run-to-run spread of
  // 338–2,231 ms; ordering by `id` alone cost **+127 ms** because the primary
  // key's uuid order is not the match set's physical order. Textual reference
  // order is not canonical order and is not meant to be — the caller re-ranks.
  const { data, error } = await request
    .order('reference')
    .order('created_at')
    .order('id')
    .limit(Math.min(Math.max(limit, 1), 1000))

  if (error || !data) return null

  const seen = new Set<string>()
  const hits = (data as Array<Record<string, unknown>>)
    // The narrowed select returns `metadata.unservable` as a top-level column,
    // so the quarantine test reads it directly instead of the whole object.
    .filter((row) => row.unservable !== true)
    .map((row) => ({
      reference: String(row.reference || '').trim(),
      text: String(row.translation || '').replace(/\s+/g, ' ').trim(),
    }))
    .filter((row) => {
      if (!row.reference || !row.text || seen.has(row.reference)) return false
      const lower = row.text.toLowerCase()
      const matches = any
        ? terms.some((term) => lower.includes(term.toLowerCase()))
        : terms.every((term) => lower.includes(term.toLowerCase()))
      if (!matches) return false
      seen.add(row.reference)
      return Boolean(normaliseReference(row.reference))
    })
  return { query: terms.join(any ? ' | ' : ' '), hits }
}

/**
 * The same stored AIV verses, read by reference rather than by keyword.
 *
 * The pastoral index names verses; this is how their text is fetched. It is a
 * different question from `readStoredVerses` (which rows contain this word?)
 * and a different SQL shape, so it is a separate read: one `in` request for
 * the whole list, the same corpus filters, and the caller's order preserved.
 *
 * `cached_translations` can hold two rows for one reference (Psalms 23:1 does,
 * with `A Psalm` and `A psalm`), so duplicates are collapsed deterministically
 * by `(reference, created_at)` and the first is kept. A reference that is
 * absent or quarantined is dropped; the caller sees fewer hits, never a
 * fabricated one. `null` means the read failed or the client is unconfigured,
 * which the pastoral arm treats as "no curated verses" and falls back.
 */
export async function readStoredVersesByReference(
  references: readonly string[],
): Promise<StoredVerseHit[] | null> {
  const wanted = [...new Set(references.map((reference) => reference.trim()).filter(Boolean))]
  const client = corpusClient()
  if (wanted.length === 0 || !client) return null
  const { data, error } = await client
    .from('cached_translations')
    .select('reference, translation, metadata, created_at')
    .eq('ui_language', 'en')
    .eq('translation_style', 'theological')
    .eq('generation_mode', 'auto')
    .in('reference', wanted)
    .order('reference')
    .order('created_at')
    // Two rows per reference is the duplicate case this read collapses, so the
    // ceiling is the list's own size and never a page of the table.
    .limit(wanted.length * 2)
  if (error || !data) return null

  const byReference = new Map<string, StoredVerseHit>()
  for (const row of data as Array<Record<string, unknown>>) {
    if (isQuarantinedRow(row.metadata)) continue
    const reference = String(row.reference || '').trim()
    const text = String(row.translation || '').replace(/\s+/g, ' ').trim()
    if (!reference || !text || byReference.has(reference)) continue
    byReference.set(reference, { reference, text })
  }
  return wanted
    .map((reference) => byReference.get(reference))
    .filter((hit): hit is StoredVerseHit => Boolean(hit))
}

/**
 * The displayed text and citation label for the verses `search_scripture`
 * chose, in the reader's edition.
 *
 * The keyword ranking stays over `cached_translations` (AIV): it is the stored
 * corpus and the only index the tool has. Display is a second concern, and it
 * is the reader's choice. This is the same policy the topic packet applies —
 * one batched `getVerses` round through the edition cache, an AIV fallback for
 * a verse the edition cannot supply, and never a silent swap (an answer whose
 * own `version` names another edition is refused, not relabelled).
 *
 * At `AIV` no second read is issued and every label is `AIV`, so the default
 * path is unchanged.
 */
interface SearchDisplay {
  reference: string
  text: string
  version: string
  fallback: boolean
}

async function displaySearchHits(
  hits: readonly StoredVerseHit[],
  version: string,
): Promise<SearchDisplay[]> {
  if (version === 'AIV' || hits.length === 0) {
    return hits.map((hit) => ({
      reference: hit.reference,
      text: hit.text,
      version: 'AIV',
      fallback: false,
    }))
  }

  const answers = await bible().getVerses(hits.map((hit) => hit.reference), version)
  return hits.map((hit, index) => {
    const verse = answers?.[index] ?? null
    const text =
      verse && verse.text.trim() && namesRequestedEdition(verse.version || '', version)
        ? clip(verse.text.replace(/^\s*\[\d+\]\s*/, ''), SEARCH_RESULT_TEXT_CAP)
        : ''
    return text
      ? {
          reference: hit.reference,
          text,
          version: verse?.version || version,
          fallback: false,
        }
      : { reference: hit.reference, text: hit.text, version: 'AIV', fallback: true }
  })
}

/**
 * Keyword or phrase search over the stored AIV English verses. The read is
 * bounded at `SEARCH_CANDIDATE_CAP` candidate rows before ranking (the read's
 * own maximum, so an ordinary broad term's set is complete), and the eight
 * most relevant verses are served from those candidates — `relevanceScore`,
 * not canonical order. Canonical order is the tiebreak only.
 *
 * Every hit must print its term at a word start, so a row whose only match is
 * inside a hyphenated word (`sons-in-law` for `law`) is not served and never
 * becomes evidence. The rule is `lib/services/word-boundary.ts`'s — the topic
 * path's own — and the shared read keeps its substring semantics.
 */
export async function searchScripture(
  rawQuery: string,
  limit = SEARCH_RESULT_LIMIT,
  version = 'AIV',
): Promise<GeneralToolOutcome> {
  const query = safeLikeTerm(rawQuery)
  if (!query || !corpusClient()) {
    return {
      payload: { error: 'A search needs a keyword or a short phrase.' },
      evidence: [],
    }
  }
  // The cap is completeness, not a page size: the read orders by `reference`
  // as a string, so a smaller cap is an alphabetical window over the canon and
  // a broad term's candidates stop at `James` (see `SEARCH_CANDIDATE_CAP`).
  const read = await readStoredVerses(rawQuery, SEARCH_CANDIDATE_CAP)
  if (!read) {
    return { payload: { error: 'The verse search could not be read.' }, evidence: [] }
  }
  // Every queried term must begin at a word start. `readStoredVerses` matches
  // `%term%` as a substring, and that stays substring-based for the callers
  // whose measured behaviour depends on it (the exact-quote arm's rarity count
  // reads `burnt offering` as 269 literal rows and 191 word-start rows); here
  // the hit becomes evidence a reply may cite, so a substring match is not
  // evidence. Measured 2026-12-08 before this filter: `search_scripture` with
  // `law` returned eight verses and seven of them printed only `sons-in-law`,
  // `daughter-in-law` or `father-in-law`. This tool searches one term — the
  // model's `query` string — so the read's AND quantifier is this one test; the
  // rule is the topic path's own (`lib/services/word-boundary.ts`) applied to
  // the same string the SQL searched for. The ranking, the row cap, the
  // clipping and the evidence shape are untouched: this filters candidates.
  const hits = read.hits.filter((hit) => termStartsAtWord(hit.text, query))
  return searchOutcome(hits, rawQuery, limit, version)
}

/**
 * Turn stored hits into the tool's payload and evidence. Separated from the
 * read so the display rule — AIV for the search index, the reader's edition
 * for display, and a labelled AIV fallback for a verse the edition cannot
 * serve — is testable without a database.
 *
 * The eight served are the **most relevant** candidates, not the canonically
 * first ones: the score is `relevanceScore`, and canonical order only breaks
 * equal scores, so the selection is a total order and identical on every
 * process. Canonical order alone served `kingdom`'s first eight matches —
 * `Genesis 10:10`, `Genesis 20:9`, `Exodus 19:6`, `Numbers 24:7` … — every
 * one a mundane realm, while the Gospel rows sat unread in the candidate set
 * (measured 2026-12-08; `docs/audits/2026-12-07-exact-quote-defect.md`).
 */
export async function searchOutcome(
  hits: readonly StoredVerseHit[],
  rawQuery: string,
  limit = SEARCH_RESULT_LIMIT,
  version = 'AIV',
): Promise<GeneralToolOutcome> {
  const query = safeLikeTerm(rawQuery)
  const selected = hits
    .map((hit) => ({
      reference: hit.reference,
      text: clip(hit.text, SEARCH_RESULT_TEXT_CAP),
      score: relevanceScore(hit.text, query),
    }))
    .sort((a, b) => b.score - a.score || compareVerseOrder(a.reference, b.reference))
    .slice(0, Math.min(Math.max(limit, 1), SEARCH_RESULT_LIMIT))

  if (selected.length === 0) {
    return {
      payload: {
        results: [],
        query,
        note: `No stored English verse contains "${query}". Try a shorter keyword or a different word.`,
      },
      evidence: [],
    }
  }

  const displayed = await displaySearchHits(selected, version)
  const fallbacks = displayed.filter((item) => item.fallback).map((item) => item.reference)
  const served = displayed.filter((item) => !item.fallback).map((item) => item.version)
  const mixed = fallbacks.length > 0 && served.length > 0
  const atAiv = version === 'AIV'

  return {
    payload: {
      results: displayed.map((item) => ({
        reference: item.reference,
        text: item.text,
        version: item.version,
      })),
      query,
      ...(atAiv ? {} : { requestedVersion: version }),
      ...(fallbacks.length > 0 ? { aivFallbackVerses: fallbacks } : {}),
      ...(mixed ? { mixedVersion: true } : {}),
      note: atAiv
        ? `Showing ${displayed.length} stored verses matching "${query}", most relevant first (canonical order for ties). Quote them as AIV.`
        : `Showing ${displayed.length} stored verses matching "${query}", most relevant first (canonical order for ties). Each result names the version that actually served it; quote each verse with that version. A verse in the AIV list is AIV, not ${version}.`,
    },
    evidence: displayed.map((item) => ({
      kind: 'verse-search' as const,
      reference: item.reference,
      source: item.version,
      text: item.text,
      verses: [item.reference],
    })),
  }
}

let bibleService: BibleDataService | null = null

function bible(): BibleDataService {
  if (!bibleService) bibleService = new BibleDataService()
  return bibleService
}

/** `26`, `26 and 27`, `26, 27 and 28` — the gap note's verse list. */
function listNumbers(items: readonly number[]): string {
  const words = items.map((item) => String(item))
  if (words.length <= 1) return words[0] ?? ''
  if (words.length === 2) return `${words[0]} and ${words[1]}`
  return `${words.slice(0, -1).join(', ')} and ${words[words.length - 1]}`
}

/**
 * The model-facing sentence for a chapter that is served with a gap. It is a
 * tool payload, never reader-facing: it tells the model exactly which verses
 * the stored text lacks or repeats so it cannot claim the chapter is complete
 * or that the text is unavailable.
 */
function chapterGapNote(
  missing: readonly number[],
  duplicates: ReadonlyArray<{ verse: number; sameAs: number }>,
): string | null {
  const sentences: string[] = []
  if (missing.length > 0) {
    sentences.push(
      missing.length === 1
        ? `Verse ${listNumbers(missing)} is not in the stored text, so the chapter is printed without it.`
        : `Verses ${listNumbers(missing)} are not in the stored text, so the chapter is printed without them.`,
    )
  }
  for (const { verse, sameAs } of duplicates) {
    sentences.push(`Verse ${verse} repeats verse ${sameAs} in the stored text.`)
  }
  return sentences.length > 0 ? sentences.join(' ') : null
}

/**
 * Read one chapter or one verse/range in the edition the reader chose. A
 * chapter is read through `getChapterRead`, which serves a chapter that is
 * partly present and names the gap; every other edition (including the
 * licensed ones) keeps the verse path, which returns a whole chapter when
 * asked for one.
 */
export async function readPassage(
  rawReference: string,
  version: string,
): Promise<GeneralToolOutcome> {
  const reference = normaliseReference(rawReference)
  if (!reference) {
    return {
      payload: { error: `"${rawReference}" is not a book, chapter and verse in the Bible.` },
      evidence: [],
    }
  }

  if (reference.verse === null) {
    const read = await bible().getChapterRead(reference.reference, version)
    if (read && read.verses.length > 0) {
      const text = clip(
        read.verses.map((verse) => `[${verse.verse}] ${verse.text.replace(/\s+/g, ' ').trim()}`).join(' '),
        READ_CHAPTER_TEXT_CAP,
      )
      const note = chapterGapNote(read.missing, read.duplicates)
      return {
        payload: { reference: reference.reference, version, text, ...(note ? { note } : {}) },
        evidence: [
          {
            kind: 'passage',
            reference: reference.reference,
            source: version,
            text,
            chapters: [reference.reference],
          },
        ],
      }
    }
  }

  const verse = await bible().getVerse(reference.reference, version)
  if (!verse || !verse.text.trim()) {
    return {
      payload: {
        error: `No text is available for ${reference.reference} in ${version}. Try another edition, or search for the passage by topic.`,
      },
      evidence: [],
    }
  }

  const served = verse.version || version
  const cap = reference.verse === null ? READ_CHAPTER_TEXT_CAP : READ_VERSE_TEXT_CAP
  const text = clip(verse.text, cap)
  const evidence: GeneralEvidence = {
    kind: 'passage',
    reference: reference.reference,
    source: served,
    text,
    ...(reference.verse === null
      ? { chapters: [reference.reference] }
      : { verses: verseKeys(reference) }),
  }
  return {
    payload: { reference: reference.reference, version: served, text },
    evidence: [evidence],
  }
}

/**
 * The related passages stored for a verse or a chapter, strongest first. The
 * rows are references, not text: the answer may name one as a lead, and must
 * read it before quoting it. OpenBible rows are unverified.
 */
export async function findCrossReferences(
  rawReference: string,
  limit = CROSS_REFERENCE_LIMIT,
): Promise<GeneralToolOutcome> {
  const reference = normaliseReference(rawReference)
  const client = corpusClient()
  if (!reference || !client) {
    return {
      payload: { error: `"${rawReference}" is not a book, chapter and verse in the Bible.` },
      evidence: [],
    }
  }

  const columns = 'source_reference, target_reference, target_text, connection_type, strength, source, verified'
  const base = client.from('cross_references').select(columns)
  const { data, error } =
    reference.verse === null
      ? await base.like('source_reference', `${reference.book} ${reference.chapter}:%`).limit(120)
      : await base.eq('source_reference', `${reference.book} ${reference.chapter}:${reference.verse}`).limit(60)

  if (error || !data) {
    return { payload: { error: 'The cross-references could not be read.' }, evidence: [] }
  }

  const seen = new Set<string>()
  const rows = orderCrossReferences(
    (data as Array<Record<string, unknown>>).map((row) => ({
      reference: String(row.target_reference || '').trim(),
      strength: typeof row.strength === 'string' ? row.strength : null,
      verified: row.verified === true,
      source: typeof row.source === 'string' ? row.source : null,
      connectionType: String(row.connection_type || 'thematic'),
    })),
  )
    .filter((row) => {
      if (!row.reference || seen.has(row.reference)) return false
      seen.add(row.reference)
      return Boolean(normaliseReference(row.reference))
    })
    .slice(0, Math.min(Math.max(limit, 1), CROSS_REFERENCE_LIMIT))

  if (rows.length === 0) {
    return {
      payload: {
        references: [],
        note: `No stored cross-references for ${reference.reference}.`,
      },
      evidence: [],
    }
  }

  return {
    payload: {
      reference: reference.reference,
      references: rows.map((row) => ({
        reference: row.reference,
        strength: row.strength,
        source: row.source,
        verified: row.verified,
      })),
      note: 'These are references only, not text. Read a passage before quoting it. They are unverified leads, mostly from the OpenBible dataset; do not call them verified.',
    },
    evidence: rows.map((row) => ({
      kind: 'cross-reference' as const,
      reference: row.reference,
      source: 'OpenBible cross-references',
      text: '',
      links: [row.reference],
    })),
  }
}

/** A lexicon lookup by Strong's number, transliteration, lemma or gloss. */
export async function lookupWord(term: string): Promise<GeneralToolOutcome> {
  const rows = await lookupLexiconEntries(term, true)
  if (rows.length === 0) {
    return {
      payload: {
        entries: [],
        note: `No lexicon entry matched "${term}".`,
      },
      evidence: [],
    }
  }

  const entries = rows.slice(0, LEXICON_RESULT_LIMIT)
  return {
    payload: {
      entries: entries.map((row) => ({
        language: row.language,
        strongs: row.strongsNumber || null,
        lemma: row.lemma,
        transliteration: row.transliteration || null,
        gloss: row.gloss,
        frequency: row.frequency ?? null,
      })),
    },
    evidence: entries.map((row) => ({
      kind: 'lexicon' as const,
      reference: [row.strongsNumber, row.lemma].filter(Boolean).join(' '),
      source: `${row.language} lexicon`,
      text: `${row.lemma}${row.transliteration ? ` (${row.transliteration})` : ''}: ${row.gloss}`,
      terms: [[row.strongsNumber, row.lemma].filter(Boolean).join(' ')],
    })),
  }
}

/**
 * The words a church-writer query is split around.
 *
 * The tool used to hand the model's whole string to one `ilike`, so a query
 * written as a phrase had to appear verbatim in a 19th-century translation.
 * Measured 2026-12-03 against the live corpus: `one God in three persons`
 * matched **0** of 10,440 rows while its four content words each appeared in
 * hundreds. Function words, question words and the frame of the question
 * ("church", "fathers", "early", "teach") carry no subject and only dilute an
 * OR read, so they are stripped before terms are ranked. A query that is all
 * frame words keeps its raw words rather than becoming empty.
 */
const HISTORICAL_STOP_WORDS = new Set([
  'a', 'an', 'the', 'and', 'or', 'but', 'if', 'of', 'in', 'on', 'at', 'to',
  'for', 'from', 'by', 'with', 'as', 'into', 'onto', 'than', 'then', 'about',
  'over', 'under', 'after', 'before', 'during', 'while', 'because', 'so',
  'that', 'this', 'these', 'those', 'it', 'its', 'he', 'him', 'his', 'she',
  'her', 'they', 'them', 'their', 'we', 'us', 'our', 'you', 'your', 'i', 'me',
  'my', 'who', 'whom', 'whose', 'which', 'what', 'when', 'where', 'why', 'how',
  'is', 'are', 'was', 'were', 'be', 'been', 'being', 'am', 'do', 'does', 'did',
  'done', 'have', 'has', 'had', 'can', 'could', 'may', 'might', 'must', 'shall',
  'should', 'will', 'would', 'not', 'no', 'nor', 'only', 'also', 'very', 'just',
  'both', 'each', 'any', 'some', 'all', 'more', 'most', 'such', 'own', 'same',
  'other', 'another', 'said', 'say', 'says', 'saying', 'tell', 'tells', 'told',
  'teach', 'teaches', 'taught', 'teaching', 'believe', 'believed', 'believes',
  'belief', 'think', 'thought', 'early', 'earliest', 'ancient', 'christian',
  'christians', 'church', 'fathers', 'writer', 'writers', 'according', 'mean',
  'means', 'answer', 'question', 'give', 'show', 'explain',
])

/** How many query terms one read is shaped from. Longer queries are truncated. */
export const HISTORICAL_TERM_LIMIT = 8
/**
 * Candidate rows read before ranking. The table is 10,440 rows of ~3.5 KB; 200
 * candidates is ~700 KB, which fits one 6 s tool call and gives the ranking
 * enough of a distribution to choose from. The read is ordered by century so a
 * truncated candidate set favours the earlier writers this tool is for.
 */
export const HISTORICAL_CANDIDATE_LIMIT = 200
/** The OR fallback is narrower: its rows match at least one term, so it is broader per row. */
export const HISTORICAL_OR_CANDIDATE_LIMIT = 120

/** The content terms of a church-writer query, de-duplicated and bounded. */
export function historicalQueryTerms(rawQuery: string): string[] {
  const words = safeLikeTerm(rawQuery)
    .toLowerCase()
    .split(' ')
    .map((word) => word.replace(/[^a-z0-9-]/g, ''))
    .filter((word) => word.length >= 3)
  if (words.length === 0) return []
  const terms = [...new Set(words.filter((word) => !HISTORICAL_STOP_WORDS.has(word)))]
  return (terms.length > 0 ? terms : [...new Set(words)]).slice(0, HISTORICAL_TERM_LIMIT)
}

/** A folded word for author matching: lowercase, accents off, punctuation off. */
function authorWord(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z-]/g, '')
}

/** The words a database author name is made of, for an exact-word match. */
function authorWords(name: string): Set<string> {
  return new Set(
    name
      .split(/[^A-Za-zÀ-ÿ-]+/)
      .map(authorWord)
      .filter((word) => word.length >= 4),
  )
}

/**
 * Capitalised words in the reader's question that could be a writer's name.
 *
 * Capitalisation is the guard that keeps a common word from becoming an author
 * filter: "What did the great fathers teach?" must not select Gregory **the
 * Great**, and "the law of grace" must not select William **Law**. A name is
 * matched against the corpus's own `author` column afterwards, so this list is
 * a candidate set, never an invented mapping.
 */
function properNameCandidates(text: string): string[] {
  const stop = HISTORICAL_STOP_WORDS
  return [...new Set(
    (text.match(/\b[A-ZÀ-Ý][A-Za-zÀ-ÿ-]{3,}\b/g) ?? [])
      .map(authorWord)
      .filter((word) => word.length >= 4 && !stop.has(word)),
  )]
}

interface HistoricalAuthorMatch {
  authors: string[]
  /** The candidate words that actually named one of the authors. */
  words: Set<string>
}

/**
 * Resolve a reader-named writer against the corpus's own author spellings.
 *
 * One cheap read of `historical_texts.author` answers whether "Augustine" is an
 * author here ("Augustine of Hippo") and whether "Dods" is only a translator
 * (it is: the translator column is not searched). If two authors match, both are
 * kept — a question naming Augustine and Chrysostom is not made ambiguous by
 * the tool choosing one. A name no author carries resolves to no filter, so the
 * tool never returns zero rows merely because the reader spelled a name the
 * corpus does not hold.
 */
async function resolveHistoricalAuthors(
  client: NonNullable<ReturnType<typeof corpusClient>>,
  words: readonly string[],
): Promise<HistoricalAuthorMatch> {
  const candidates = [...new Set(words.map(authorWord).filter((word) => word.length >= 4))]
  if (candidates.length === 0) return { authors: [], words: new Set() }

  const { data, error } = await client
    .from('historical_texts')
    .select('author')
    .or(candidates.map((word) => `author.ilike.%${word}%`).join(','))
    .limit(200)

  if (error || !data) return { authors: [], words: new Set() }

  const authors = [...new Set(
    (data as Array<Record<string, unknown>>)
      .map((row) => String(row.author || '').trim())
      .filter(Boolean),
  )].filter((author) => {
    const wordsInName = authorWords(author)
    return candidates.some((word) => wordsInName.has(word))
  })

  if (authors.length === 0) return { authors: [], words: new Set() }
  const named = new Set<string>()
  for (const author of authors) {
    const wordsInName = authorWords(author)
    for (const word of candidates) if (wordsInName.has(word)) named.add(word)
  }
  return { authors, words: named }
}

/** One candidate row from `historical_texts`, scored by the query's terms. */
export interface HistoricalRow {
  author: string
  work: string
  chapter: number | null
  section: number | null
  century: number | null
  text: string
}

export interface RankedHistoricalRow extends HistoricalRow {
  score: number
}

function escapePattern(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

/**
 * Whole-word occurrences of a term. The SQL read is a substring match, so
 * `grace` also reaches "disgrace" and "graceful"; that is wanted for recall but
 * not for ranking, where the printed word is the evidence.
 */
function wordOccurrences(haystack: string, word: string): number {
  if (!word) return 0
  const matches = haystack.match(new RegExp(`\\b${escapePattern(word)}\\b`, 'g'))
  return matches ? matches.length : 0
}

/**
 * Rank the candidate rows so the best evidence reaches the answer.
 *
 * A row matching more of the query's terms beats a row matching one, and among
 * equals a longer matched term is stronger evidence than a short one. A whole
 * word the row prints outranks a term that only appears inside a longer word
 * ("grace" inside "disgrace"). A row that prints the query as a phrase gets a
 * bonus. The body outweighs the work title, which is only read by the OR
 * fallback and contributes a quarter of a term's weight. A row by an author the
 * question named gets a small bonus, which only matters when the question named
 * more than one. Earlier writers break ties, because this is a tool for the
 * fathers and the early church.
 */
export function rankHistoricalRows(
  rows: readonly HistoricalRow[],
  terms: readonly string[],
  phrase: string | null,
  authors: readonly string[] = [],
): RankedHistoricalRow[] {
  const named = new Set(authors.map((author) => authorWord(author)))
  const phraseText = phrase && phrase.includes(' ') ? phrase.toLowerCase() : null
  const scored = rows.map((row) => {
    const body = row.text.toLowerCase()
    const title = row.work.toLowerCase()
    const whole = terms.filter((term) => wordOccurrences(body, term) > 0)
    const partial = terms.filter((term) => !whole.includes(term) && body.includes(term))
    const titleOnly = terms.filter((term) => !body.includes(term) && title.includes(term))
    let score = whole.length * 10 + partial.length * 5
    score += [...whole, ...partial].reduce((total, term) => total + Math.min(term.length, 12), 0) / 4
    score += titleOnly.length * 2.5
    if (phraseText && body.includes(phraseText)) score += 15
    const occurrences = whole.reduce((total, term) => total + Math.min(wordOccurrences(body, term), 4), 0)
    score += occurrences * 0.5
    if (named.has(authorWord(row.author))) score += 8
    return { ...row, score }
  })
  return scored.sort(
    (a, b) =>
      b.score - a.score ||
      (a.century ?? Number.MAX_SAFE_INTEGER) - (b.century ?? Number.MAX_SAFE_INTEGER) ||
      a.author.localeCompare(b.author) ||
      a.work.localeCompare(b.work) ||
      (a.chapter ?? 0) - (b.chapter ?? 0) ||
      (a.section ?? 0) - (b.section ?? 0),
  )
}

/** The excerpt shown to the model, centred on the strongest whole word the row prints. */
export function historicalExcerpt(text: string, terms: readonly string[], phrase: string | null): string {
  const body = text.replace(/\s+/g, ' ').trim()
  const lower = body.toLowerCase()
  const anchors = [phrase?.toLowerCase(), ...terms.map((term) => term.toLowerCase())]
    .filter((anchor): anchor is string => Boolean(anchor))
    .sort((a, b) => b.length - a.length)
  const at = anchors.reduce((found, anchor) => {
    if (found >= 0) return found
    const whole = lower.search(new RegExp(`\\b${escapePattern(anchor)}\\b`))
    return whole >= 0 ? whole : lower.indexOf(anchor)
  }, -1)
  const start = at > 0 ? Math.max(0, at - 120) : 0
  const aligned = start > 0 ? body.indexOf(' ', start) + 1 || start : start
  return clip(body.slice(aligned, aligned + HISTORICAL_EXCERPT_CAP), HISTORICAL_EXCERPT_CAP)
}

interface HistoricalRead {
  rows: HistoricalRow[]
  /** True when the all-terms read was empty and the OR fallback supplied the rows. */
  fallback: boolean
}

function mapHistoricalRows(data: readonly Record<string, unknown>[]): HistoricalRow[] {
  return data.map((row) => ({
    author: String(row.author || '').trim(),
    work: String(row.work_title || '').trim(),
    chapter: row.chapter_number === null || row.chapter_number === undefined ? null : Number(row.chapter_number),
    section: row.section_number === null || row.section_number === undefined ? null : Number(row.section_number),
    century: row.century === null || row.century === undefined ? null : Number(row.century),
    text: String(row.full_text || ''),
  }))
}

async function readHistoricalRows(
  client: NonNullable<ReturnType<typeof corpusClient>>,
  terms: readonly string[],
  authors: readonly string[],
): Promise<HistoricalRead | null> {
  const select = 'author, work_title, chapter_number, section_number, century, full_text'
  // A fresh builder per phase: supabase-js mutates the filter builder, so
  // reusing `scoped` would carry the first phase's `ilike`s into the widening
  // read and defeat the fallback it exists for.
  const scoped = () => {
    const base = client.from('historical_texts').select(select)
    return authors.length === 1
      ? base.eq('author', authors[0])
      : authors.length > 1
        ? base.in('author', authors)
        : base
  }

  let request = scoped()
  for (const term of terms) request = request.ilike('full_text', `%${term}%`)
  const { data, error } = await request.order('century', { ascending: true }).limit(HISTORICAL_CANDIDATE_LIMIT)
  if (error || !data) return null
  const rows = mapHistoricalRows(data as Array<Record<string, unknown>>)
  if (rows.length > 0) return { rows, fallback: false }

  // Two-phase, the same shape `topicQueryPlan` uses: the phrase of terms is the
  // preference, and only a miss widens to any term. The widened read ranks by
  // how many terms each row carries, so it degrades rather than returning zero.
  if (terms.length < 2) return { rows: [], fallback: false }
  const filters = terms.flatMap((term) => [
    `full_text.ilike.%${term}%`,
    `work_title.ilike.%${term}%`,
  ])
  const widened = await scoped().or(filters.join(',')).order('century', { ascending: true }).limit(HISTORICAL_OR_CANDIDATE_LIMIT)
  if (widened.error || !widened.data) return null
  return { fallback: true, rows: mapHistoricalRows(widened.data as Array<Record<string, unknown>>) }
}

/**
 * Choose the rows the answer gets: at most two from one work, so four results
 * are four places rather than four adjacent chapters of one commentary. If the
 * cap would leave the list short, a second pass fills from the remainder — the
 * same soft cap the topic packet uses for chapters.
 */
function diversifyHistoricalRows(
  ranked: readonly RankedHistoricalRow[],
  limit: number,
): RankedHistoricalRow[] {
  const picked: RankedHistoricalRow[] = []
  const seen = new Set<string>()
  const perWork = new Map<string, number>()
  const take = (row: RankedHistoricalRow, cap: number): boolean => {
    const workKey = `${row.author}\u0000${row.work}`
    const coordinate = `${workKey}\u0000${row.chapter}\u0000${row.section}`
    if (seen.has(coordinate)) return false
    if ((perWork.get(workKey) ?? 0) >= cap) return false
    seen.add(coordinate)
    perWork.set(workKey, (perWork.get(workKey) ?? 0) + 1)
    picked.push(row)
    return true
  }
  for (const row of ranked) {
    if (picked.length >= limit) break
    take(row, 2)
  }
  for (const row of ranked) {
    if (picked.length >= limit) break
    take(row, Number.MAX_SAFE_INTEGER)
  }
  return picked.slice(0, limit)
}

/**
 * A bounded read over the public-domain historical Christian corpus.
 *
 * The query is a short subject phrase; the writer, when the reader names one,
 * is a filter rather than a body term. Both defects this replaces were measured
 * on 2026-12-03: a phrase-shaped query returned 0 rows because the whole string
 * had to appear contiguously, and a question naming Augustine could not reach
 * Augustine's rows because the author was never filtered and the four-row slice
 * favoured the most prolific work. See
 * `docs/audits/2026-12-03-ask-question-battery.md` §9.
 *
 * **Deliberately not word-start filtered, measured 2026-12-08.** The read is
 * `full_text.ilike.%term%` ANDed, the same substring shape that made
 * `search_scripture` serve Genesis 19:14, and hyphenated artefacts do exist in
 * this corpus (`war-song`, `love-songs`, `ninety-three`, `sea-goddess`). But
 * applying the rule changes none of the four results on five realistic queries
 * (`grace`, `baptism`, `regeneration`, `one God in three persons`, `Song of
 * Songs allegory bridegroom`) while dropping 32 of 200 `grace` candidates
 * (`disgrace`), one of 200 `regeneration` (`unregeneration`) and five of 200 on
 * the trinity query — recall removed for no defect. The ranker already prefers
 * a whole word over a term inside a longer one, which is why no artefact
 * reaches the four-row slice. Do not add the filter without a measured case.
 */
export async function searchChurchWriters(
  rawQuery: string,
  limit = HISTORICAL_RESULT_LIMIT,
  options: { question?: string; author?: string } = {},
): Promise<GeneralToolOutcome> {
  const query = safeLikeTerm(rawQuery)
  const client = corpusClient()
  if (!query || !client) {
    return { payload: { error: 'A search needs a keyword or a short phrase.' }, evidence: [] }
  }

  const terms = historicalQueryTerms(rawQuery)
  if (terms.length === 0) {
    return {
      payload: { results: [], note: `Nothing in the historical writings matched "${query}".` },
      evidence: [],
    }
  }

  // A writer the reader names is decisive evidence about where to look. The
  // candidates come from the reader's question and the model's `author`
  // argument; the model's query is not trusted for a name on its own, because a
  // body term like "grace" must not become an author filter.
  const nameCandidates = [
    ...properNameCandidates(options.question || ''),
    ...properNameCandidates(options.author || ''),
    ...(options.author ? [options.author] : []),
  ]
  const named = await resolveHistoricalAuthors(client, nameCandidates)
  const bodyTerms = terms.filter((term) => !named.words.has(authorWord(term)))

  const read = await readHistoricalRows(
    client,
    bodyTerms.length > 0 ? bodyTerms : terms,
    named.authors,
  )
  if (!read) {
    return { payload: { error: 'The historical writings could not be searched.' }, evidence: [] }
  }

  // The exact phrase is the model's own wording, so a row that prints it is the
  // strongest evidence — and it must survive tokenisation: "Song of Songs" is a
  // phrase, not the two terms `song` and `songs`, and the corpus's 20 rows that
  // print it outrank the 128 that only mention singing.
  const phrase = query.includes(' ') ? query.toLowerCase() : null
  const ranked = rankHistoricalRows(read.rows, bodyTerms.length > 0 ? bodyTerms : terms, phrase, named.authors)
    .filter((row) => row.author && row.work && row.text)
  const results = diversifyHistoricalRows(ranked, Math.min(Math.max(limit, 1), HISTORICAL_RESULT_LIMIT))
    .map((row) => ({
      author: row.author,
      work: row.work,
      chapter: row.chapter,
      section: row.section,
      excerpt: historicalExcerpt(row.text, bodyTerms.length > 0 ? bodyTerms : terms, phrase),
    }))

  if (results.length === 0) {
    return {
      payload: {
        results: [],
        query: terms.join(' '),
        ...(named.authors.length > 0 ? { author: named.authors.length === 1 ? named.authors[0] : named.authors } : {}),
        note: `Nothing in the historical writings matched "${query}".`,
      },
      evidence: [],
    }
  }

  return {
    payload: {
      results,
      query: terms.join(' '),
      ...(named.authors.length > 0 ? { author: named.authors.length === 1 ? named.authors[0] : named.authors } : {}),
      ...(read.fallback ? { matchedAnyTerm: true } : {}),
      note: 'These are historical Christian writings, not Scripture. Name the writer and work, and say plainly that it is not the Bible.',
    },
    evidence: results.map((row) => ({
      kind: 'historical' as const,
      source: `${row.author}, ${row.work}`,
      reference: [row.author, row.work].filter(Boolean).join(', '),
      text: row.excerpt,
    })),
  }
}

/** Dispatch one model tool call. Unknown names and bad JSON are answered plainly. */
export async function executeGeneralTool(
  name: string,
  args: Record<string, unknown>,
  context: { version: string; question?: string },
): Promise<GeneralToolOutcome> {
  switch (name) {
    case 'search_scripture':
      return searchScripture(
        String(args.query || ''),
        Number(args.limit) || SEARCH_RESULT_LIMIT,
        context.version,
      )
    case 'read_passage':
      return readPassage(String(args.reference || ''), context.version)
    case 'find_cross_references':
      return findCrossReferences(
        String(args.reference || ''),
        Number(args.limit) || CROSS_REFERENCE_LIMIT,
      )
    case 'lookup_word':
      return lookupWord(String(args.term || ''))
    case 'search_church_writers':
      return searchChurchWriters(
        String(args.query || ''),
        Number(args.limit) || HISTORICAL_RESULT_LIMIT,
        {
          question: context.question,
          author: typeof args.author === 'string' ? args.author : undefined,
        },
      )
    default:
      return {
        payload: { error: `There is no tool named ${name}.` },
        evidence: [],
      }
  }
}
