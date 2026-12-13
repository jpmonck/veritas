import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { STUDY_VERSIONS, type StudyVersion } from '@/lib/bible/versions'
import { BIBLE_BOOKS, type BibleBook } from '@/lib/constants/books'
import { BibleDataService, orderCrossReferences } from '@/lib/services/bible-data-service'
import { namesRequestedEdition } from '@/lib/services/edition-verse-cache'
import { isUsableVerse } from '@/lib/bible/verse-text'
import { termStartsAtWord } from '@/lib/services/word-boundary'
import { getChapterLexicon } from '@/lib/services/chapter-lexicon'
import { glossTier, locateGlossMatch, locatePhraseGloss } from '@/lib/services/lexicon-ranking'
import {
  normaliseReference,
  readStoredVerses,
  readStoredVersesByReference,
  safeLikeTerm,
  type GeneralEvidence,
  type StoredVerseHit,
} from '@/lib/services/general-tools'
import {
  isReaderExperience,
  matchPastoralThemes,
  pastoralNote,
  pastoralSelection,
  type PastoralTheme,
  type PastoralVerse,
} from '@/lib/services/pastoral-index'
import {
  STORY_FRAME_WORDS,
  matchStoryEntry,
  storyNote,
  storyReference,
  type StoryEntry,
  type StoryMatch,
} from '@/lib/services/story-index'
import {
  chapterPointerNote,
  matchBareBookEntry,
  type BareBookEntry,
} from '@/lib/services/book-name-index'
import {
  eventNote,
  eventReference,
  matchEventEntry,
  type EventMatch,
} from '@/lib/services/event-index'
import {
  CLASSIFIER_TIMEOUT_MS,
  classifierArmEnabled,
  classifyPastoralTheme,
} from '@/lib/services/pastoral-classifier'
import {
  SEMANTIC_VERSE_CAP,
  embedQuestion,
  searchSimilarReferences,
  semanticArmEnabled,
} from '@/lib/services/semantic-embeddings'
import { extractVerseFromQuery, formatVerseForApi } from '@/lib/utils/verse-parser'
import type { OriginalLanguageWord } from '@/lib/schemas/theological'

export { STUDY_VERSIONS, type StudyVersion }

/**
 * Every mode the Ask surface can store. `general` is the ordinary-reader
 * default and never builds a packet: it retrieves through tool calls and is
 * answered by `lib/services/general-chat.ts`. The three packet modes keep the
 * packet-primed behaviour unchanged. `exegete` is the evidence-list mode: it
 * proposes categories, reads every reference in one batch, and stores a
 * verified table under `metadata.exegesis` (`lib/services/exegesis.ts`).
 */
export const STUDY_MODES = ['general', 'study', 'prepare', 'language', 'exegete'] as const
export type StudyMode = (typeof STUDY_MODES)[number]

/** The modes that answer from a `StudyPacket`; `general` is excluded. */
export const EVIDENCE_MODES = ['study', 'prepare', 'language'] as const
export type EvidenceMode = (typeof EVIDENCE_MODES)[number]

export interface LexiconRow {
  language: 'greek' | 'hebrew' | 'aramaic'
  strongsNumber: string
  lemma: string
  transliteration: string
  gloss: string
  form?: string
  /**
   * The source lexicon's own stored occurrence count for the lemma, when it
   * carries one (the same figure the entry page publishes). It is read, never
   * recomputed at request time, so a reply may quote it as the lexicon's count
   * and must not turn it into a broader claim about the canon.
   */
  frequency?: number
  /**
   * Related forms the source lexicon's entry itself names. They carry no
   * Strong's number or gloss here, so a reply may call them related forms but
   * may not number or gloss them.
   */
  cognates?: string[]
  /**
   * The lexicon entry's own part of speech. Carried so the topic packet's word
   * slice can drop closed-class entries by the source lexicon's own
   * classification instead of guessing from an English gloss.
   */
  partOfSpeech?: string
  /**
   * True when the word occurs in the chapter or chapters the packet loaded.
   * Set to false only for a word the reader named by number, transliteration,
   * or gloss that produced no chapter hit: the entry is included so the reply
   * can answer about the word, and this flag says plainly that the chapter
   * itself does not use it. Left unset for a direct-verse or no-chapter read,
   * where the question is not about a chapter's vocabulary.
   */
  inChapter?: boolean
}

export interface StudyCrossReference {
  reference: string
  text: string
  connectionType: string
  /** True only when someone verified the connection; false for AI hypotheses. */
  verified: boolean
  source: string | null
}

export interface PassageVerseVersion {
  reference: string
  /** The edition whose text is displayed for this verse. */
  version: string
  /** True when the chosen edition could not be read and AIV is displayed. */
  fallback: boolean
}

export interface StudyPacketPassage {
  reference: string
  text: string
  version: string
  /**
   * The edition actually displayed for each verse, in passage order. Present
   * on a topic packet that re-read the AIV ranking in the reader's edition;
   * absent on an AIV packet (where every verse is AIV and `version` says so)
   * and on the named-passage paths, whose packets did not change.
   */
  verseVersions?: PassageVerseVersion[]
  /**
   * References whose displayed text is the AIV because the chosen edition
   * could not be read for that verse. Absent when every displayed verse is
   * the chosen edition, and absent on an AIV packet (where there is nothing
   * to fall back from). A topic answer keeps the AIV ranking and re-reads the
   * eight selected references in the chosen edition; this is the per-verse
   * record of the ones that did not answer.
   */
  aivFallbackVerses?: string[]
  /**
   * True when the passage mixes the chosen edition with AIV fallback text, so
   * `version` alone does not describe every line. A packet whose every re-read
   * failed sets `version` to AIV instead and does not claim a mix.
   */
  mixedVersion?: true
}

export interface StudyPacket {
  version: string
  passage: StudyPacketPassage | null
  lexicon: LexiconRow[]
  crossReferences: StudyCrossReference[]
  note: string | null
}

const LEXICON_CAP = 24
const CHAPTER_LEXICON_CAP = 32
// Slots held back from the chapter's own frequency ranking for words the
// reader named explicitly. Four is enough for a comparison question ("hesed
// and emet") while leaving twenty-eight of the thirty-two to the chapter's
// vocabulary, so a named word cannot squeeze out the chapter and cannot be
// crowded out by it.
const NAMED_LEXICON_RESERVE = 4
const CROSS_REF_CAP = 6
const VERSE_TEXT_CAP = 3500
const CHAPTER_TEXT_CAP = 32_000
// A chapter's references are read together, so the read has to be bounded
// independently of the corpus: one page per loaded chapter, and never more
// than this many rows per page. It is a ceiling, not a target — the whole
// cross_references table held 631 rows on 2026-11-28.
const CROSS_REFERENCE_CHAPTER_ROW_CAP = 200
const CROSS_REFERENCE_COLUMNS =
  'target_reference, target_text, connection_type, strength, source, verified'
const NAMED_CHAPTER_CAP = 8
const LOOKUP_MS = 8000
// One budget for the whole chapter build. Each stage keeps the ceiling it was
// given against provider behaviour, but the stages are sequential, so their
// sum is the wait a slow tail can impose: 8 s for the first batch of chapters
// (a second 8 s batch when more than four are named), 12 s for the chapter
// vocabulary, 8 s for the words the question names, and 4 s for the
// cross-references — 32 s for one chapter, 40 s for eight. Measured normal
// case on 2026-11-28 (John 1, Genesis 1, Psalms 119, Nahum 1, each read
// twice on a loaded machine): 0.6–6.4 s. This is a ceiling on the slow tail,
// not a target: on expiry the packet returns what it gathered and
// `chapterNote` states what is missing.
const PACKET_BUDGET_MS = 12_000
const RANGE_JOIN = '(?:through|thru|to|–|—|-)'

const STOP_WORDS = new Set([
  'what', 'when', 'where', 'which', 'who', 'whom', 'whose', 'why', 'how',
  'does', 'did', 'this', 'that', 'with', 'from', 'about', 'have', 'been',
  'were', 'they', 'them', 'their', 'your', 'into', 'than', 'then', 'there',
  'these', 'those', 'would', 'could', 'should', 'scripture', 'bible', 'verse',
  'passage', 'mean', 'means', 'meaning', 'tell', 'please', 'pastor', 'sermon',
  'study', 'word', 'words', 'greek', 'hebrew', 'aramaic', 'translate',
  'trace', 'tracked', 'explain', 'compare', 'prepare', 'scaffold', 'help',
  'need', 'conversation', 'pastoral', 'translation', 'original', 'language',
  'languages', 'strongs', 'number', 'using', 'says', 'say', 'said',
  'difference', 'between', 'book', 'books', 'chapter', 'chapters', 'then',
  'equivalent', 'think', 'happened', 'opened', 'opening', 'minds',
  'search', 'searched', 'rerun', 'again', 'packet', 'sources', 'supplied',
  'inclusive', 'mostly', 'throughout', 'mentioned',
])

/**
 * Words that cannot be the subject of a topic question.
 *
 * `STOP_WORDS` above answers a different question: whether a word is a useful
 * *lexicon* term ("what does hesed mean" must not look up "mean"). Topic
 * retrieval asks which word names the thing the reader is asking about, and a
 * grammatical verb that happens to be four letters long is not it. The lists
 * are kept separate on purpose: adding `happens` to `STOP_WORDS` would also
 * strip it from the lexical path that legitimately names it, and this pass is
 * about term selection for retrieval only.
 *
 * A word here is never a query and never a fallback. It may still sit *inside*
 * a phrase ("allow suffering", "feel anxious"), because the phrase is judged by
 * whether it has a subject at one end; the light word is what that subject is
 * predicated of, not the topic.
 */
const TOPIC_LIGHT_WORDS = new Set([
  // light and auxiliary verbs, and the event nouns they take
  'happen', 'happens', 'happened', 'happening', 'happenings',
  'feel', 'feels', 'feeling', 'feelings', 'felt',
  'deal', 'deals', 'dealing', 'dealt',
  'allow', 'allows', 'allowed', 'allowing',
  'should', 'would', 'could', 'does', 'do', 'did', 'done', 'doing',
  'know', 'knows', 'knew', 'known', 'knowing',
  // generic nouns that are the setting of a question, not its subject
  'thing', 'things', 'something', 'anything', 'everything', 'nothing',
  'people', 'person', 'persons', 'life', 'lives', 'time', 'times',
  'world', 'worlds', 'way', 'ways', 'much', 'many',
  'some', 'any', 'all', 'every', 'each', 'both', 'other', 'another',
  'bad', 'good', 'better', 'best', 'worse', 'worst',
  'bible', 'scripture', 'scriptures', 'verse', 'verses',
  'say', 'says', 'said', 'saying', 'mean', 'means', 'meaning', 'meant',
  'tell', 'tells', 'told', 'talk', 'talks', 'talked',
  'speak', 'speaks', 'spoke', 'want', 'wants', 'wanted',
  'need', 'needs', 'needed', 'get', 'gets', 'got', 'give', 'gives', 'given',
  'make', 'makes', 'made', 'take', 'takes', 'took',
  'come', 'comes', 'came', 'go', 'goes', 'went',
  'see', 'sees', 'saw', 'seen', 'look', 'looks', 'looked',
  'think', 'thinks', 'thought', 'seem', 'seems', 'seemed',
  'keep', 'keeps', 'kept', 'let', 'lets', 'put', 'puts', 'use', 'uses', 'used',
  // `fall` is an activity verb, not a subject: "my marriage is falling apart"
  // anchored on `falling` and returned eight verses about falling to the
  // ground. Like `happen`, it may sit inside no phrase because it names what the
  // subject is doing, not the subject.
  'fall', 'falls', 'fell', 'fallen', 'falling',
  'just', 'really', 'actually', 'still', 'even', 'ever', 'never', 'always',
  'often', 'sometimes', 'now', 'here', 'there', 'then', 'than', 'too', 'very',
  'more', 'most', 'less', 'least', 'such', 'only', 'also', 'again',
  'about', 'when', 'what', 'how', 'why', 'who', 'whom', 'whose', 'where',
  'which', 'this', 'that', 'these', 'those', 'with', 'from', 'into', 'onto',
])

/**
 * Three-letter words are normally function words, so the length rule keeps
 * them out. The exceptions are words a question can be *about*: `die` is the
 * topic of "What happens when I die?" — the defect there was `happens`, not
 * `die` — and `sin` and `joy` are the same shape.
 */
const TOPIC_SHORT_WORDS = new Set(['die', 'sin', 'joy'])

/**
 * Divine names and titles the length rule drops, in preference order, as a
 * **last resort only**.
 *
 * `god` is three letters, so `isTopicTerm` refuses it. A question whose whole
 * subject is that name keeps no term at all: measured on `eda1b4a`, `Tell me
 * about God`, `the son of God` and `the word of God` each planned nothing and
 * answered "No passage text or word entry is available for this question."
 * The fix must not go into `TOPIC_SHORT_WORDS` (or any list `isTopicTerm`
 * reads), because those apply to every plan and would add a term to questions
 * that already have one. This list is consulted in exactly one place,
 * `lastResortSubject`, and its only caller uses it only when the plan is empty
 * **and** every existing arm has missed, so a question that already has a term
 * keeps its exact plan and packet by construction.
 *
 * `lord`, `father`, `christ` and `jesus` are deliberately absent: they are four
 * letters or more and not light words, so the selector already admits them
 * (`Tell me about Jesus` plans `jesus`, which is guard 3 and does not move).
 * The list holds only what the length rule drops.
 *
 * **`son` is measured and refused.** It is the other three-letter divine title,
 * and a `son` plan was built and probed before this list was written: measured
 * 2026-12-08, `the son of man` returned `Exodus 1:22; 1 Chronicles 15:15;
 * 1 Samuel 14:1; Luke 24:7; Genesis 21:3; 1 Kings 1:36; 2 Kings 14:6;
 * Mark 2:14` under the note `These are the verses in Scripture that match for
 * son.` — a sweep of genealogies and narrative mentions ("Every son that is
 * born you shall cast into the river", "the sons of Levi lifted up the ark of
 * God", "Levi the son of Alphaeus"). That is a worse
 * answer than the truthful `null` `the son of man` answers today, and it is the
 * packet a reader asking about the Son of Man must never receive. So `son` is
 * not admitted, and `the son of God` is anchored on `god` — the name it also
 * prints, and the one whose packet is a reading rather than a genealogy.
 */
export const TOPIC_LAST_RESORT_SUBJECTS = ['god'] as const

/**
 * The light words that may sit *inside* a phrase.
 *
 * Only the predicate that takes the subject word as its object: "allow
 * suffering" and "feel anxious" are collocations whose object is the subject.
 * Function words (`about`, `when`, `say`) are light too, but they are not
 * collocation glue — "Tell me about Jesus" is the one word `jesus`, not the
 * phrase "about jesus", and a phrase is only searched when the subject is at
 * one end.
 */
const TOPIC_PHRASE_GLUE = new Set([
  'allow', 'allows', 'allowed', 'allowing',
  'feel', 'feels', 'feeling', 'felt',
  'know', 'knows', 'knew', 'known', 'knowing',
  'deal', 'deals', 'dealing', 'dealt',
  'happen', 'happens', 'happened', 'happening',
])

/**
 * Words that are as often a verb as the noun a question is about. They are
 * eligible — `How can I know God loves me?` has nothing else — but they rank
 * below an unambiguous subject noun, and they cannot be the head that makes a
 * phrase worth searching.
 */
const TOPIC_AMBIGUOUS_WORDS = new Set([
  'love', 'loves', 'loved', 'loving', 'loveth',
])

/**
 * Words that name the answer the reader asked for rather than its subject.
 *
 * The 2026-12-06 defect: `Help me prepare a short sermon on the prodigal son.`
 * planned `["prodigal", "short"]`, `prodigal` matched no stored row (Luke 15
 * never prints the word), and the packet anchored on the adjective — eight
 * verses about shortness for a sermon on the parable. The mode already says the
 * output is a sermon; the word `sermon` says nothing about what it is about.
 *
 * These nouns are furniture only in a question that asks for one of them, which
 * `TOPIC_REQUEST_VERBS` detects. A subject lookup keeps the word: "What does
 * the Bible say about sermons in Acts?" is a question about sermons, and the
 * corpus prints neither `sermon` nor `sermons`, so the packet it already
 * answers with (`acts`) is unchanged. `meditation`, `teaching`, `preaching`,
 * `article` and `message` are deliberately absent — the corpus answers them
 * (8, 97, 13, 27 and 22 rows on 2026-12-07) and they are subjects a reader can
 * ask about. `sermon` and `study` also sit in `STOP_WORDS`, which is the
 * lexical path's list; they are repeated here because this list is the
 * right-hand marker for the shape adjectives below, and the class then reads in
 * one place.
 */
const TOPIC_REQUEST_ARTIFACTS = new Set([
  'sermon', 'sermons', 'study', 'studies', 'talk', 'talks',
  'lesson', 'lessons', 'devotional', 'devotionals', 'homily', 'homilies',
  'outline', 'outlines', 'summary', 'summaries', 'overview', 'overviews',
  'introduction', 'introductions', 'explanation', 'explanations',
  'reflection', 'reflections', 'discussion', 'discussions', 'word', 'words',
])

/**
 * Adjectives that describe the requested answer's shape, not its subject.
 *
 * A shape word is furniture only when it directly modifies a request artefact:
 * `a short sermon` and `a brief reflection` drop it. `Why is life short?`,
 * `What does the Bible say about long life?` and `a short temper` keep it,
 * because there it describes a subject the corpus prints. That adjacency is the
 * measured distinction, not taste: `long` matches 881 stored rows, `short` 33
 * and `brief` 8, so a blanket stop list would take a real question with it; and
 * `Why are sermons so short?` keeps both words because the adjective stands at
 * the end, where it is the predicated subject rather than a modifier.
 */
const TOPIC_ANSWER_SHAPE_WORDS = new Set([
  'short', 'brief', 'quick', 'concise', 'detailed', 'simple', 'basic',
  'thorough', 'long',
])

/**
 * The verbs that make a question a request for an artefact (`prepare`, `write`,
 * `give me`, `help me`). They gate the two lists above; a question without one
 * keeps every word, so a lookup of sermons, studies or shortness is untouched.
 */
const TOPIC_REQUEST_VERBS = new Set([
  'prepare', 'prepares', 'preparing', 'prepared',
  'write', 'writes', 'writing', 'written', 'wrote',
  'draft', 'drafts', 'drafting', 'drafted',
  'give', 'gives', 'giving', 'gave', 'given',
  'make', 'makes', 'making', 'made',
  'create', 'creates', 'creating', 'created',
  'build', 'builds', 'building', 'built',
  'plan', 'plans', 'planning', 'planned',
  'develop', 'develops', 'developing', 'developed',
  'help', 'helps', 'helping', 'helped',
])

/**
 * The request-furniture mask: which words of `words` name the answer the
 * reader asked for rather than its subject.
 *
 * One rule for two callers. `topicRetrievalTerms` uses it to choose the
 * passage's search terms, and `questionTerms` uses it to choose the terms the
 * packet's lexicon slice ranks the chapter vocabulary against. The two
 * pipelines tokenise differently — `topicWords` is Latin-only, `questionTerms`
 * keeps Greek and Hebrew because it is also how a reader names a word — so the
 * mask is applied to each one's own word list. A word in another script never
 * matches these Latin sets and is never masked.
 *
 * Both gates are the topic selector's and must stay together: an artefact noun
 * is furniture only when the question also carries a request verb, and a shape
 * adjective is furniture only when the next word is an artefact noun. A
 * lookup ("what does the Bible say about sermons in Acts?") keeps its subject,
 * `long life` and `Why is life short?` keep the adjective, and a question whose
 * only use of a request verb is as its subject ("what does the Bible say about
 * writing?") carries no artefact, so nothing is masked.
 */
export function requestFurnitureMask(words: readonly string[]): boolean[] {
  const asksForArtefact =
    words.some((word) => TOPIC_REQUEST_ARTIFACTS.has(word)) &&
    words.some((word) => TOPIC_REQUEST_VERBS.has(word))
  return words.map((word, index) => {
    if (
      TOPIC_ANSWER_SHAPE_WORDS.has(word) &&
      TOPIC_REQUEST_ARTIFACTS.has(words[index + 1] ?? '')
    )
      return true
    if (!asksForArtefact) return false
    return TOPIC_REQUEST_ARTIFACTS.has(word) || TOPIC_REQUEST_VERBS.has(word)
  })
}

/**
 * The one Supabase client this module reads the corpus through.
 *
 * `searchLexicon`, `lookupNamedTerms`, `loadCrossReferences` and
 * `loadChapterCrossReferences` all run on a `buildStudyPacket` turn, and each
 * used to construct its own client inside the call; nothing disposed any of
 * them. One lazily-created client is shared instead: created on the first call
 * that needs it, never at import time, so tests and scripts that import this
 * module without credentials still load it.
 *
 * The key precedence is this module's own and deliberately differs from
 * `bible-data-service.ts`: `SUPABASE_URL` wins over `NEXT_PUBLIC_SUPABASE_URL`
 * here, while both modules prefer the service-role key to the anon key. When
 * neither a URL nor a key is configured this returns `null` and all four
 * callers keep their own early return, exactly as before.
 */
let cachedCorpusSupabase: SupabaseClient | null = null

/**
 * The shared, lazily created corpus client. Exported so the general-mode tools
 * read the same tables through the same key precedence as the packet builder
 * instead of constructing a second client of their own.
 */
export function corpusClient(): SupabaseClient | null {
  if (cachedCorpusSupabase) return cachedCorpusSupabase

  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  if (!url || !key) return null

  cachedCorpusSupabase = createClient(url, key)
  return cachedCorpusSupabase
}

function withTimeout<T>(promise: Promise<T>, ms: number, fallback: T): Promise<T> {
  return new Promise((resolve) => {
    const timer = setTimeout(() => resolve(fallback), ms)
    promise.then(
      (value) => {
        clearTimeout(timer)
        resolve(value)
      },
      () => {
        clearTimeout(timer)
        resolve(fallback)
      },
    )
  })
}

interface Budgeted<T> {
  value: T
  /**
   * True when the fallback was used: the stage did not answer before its own
   * ceiling or the packet's shared deadline. It stays false for a stage that
   * answered with an empty result, so "nothing is stored" is never reported as
   * a failure.
   */
  degraded: boolean
}

/**
 * The same race `withTimeout` runs, against a shared deadline.
 *
 * `cap` is the stage's own ceiling and is never raised; the deadline can only
 * shorten it. A zero or negative remainder degrades immediately rather than
 * waiting, so an expired budget cannot add a timeout to the reader's wait.
 */
function withBudget<T>(promise: Promise<T>, deadline: number, cap: number, fallback: T): Promise<Budgeted<T>> {
  const ms = Math.min(cap, deadline - Date.now())
  return new Promise((resolve) => {
    if (ms <= 0) {
      resolve({ value: fallback, degraded: true })
      return
    }
    const timer = setTimeout(() => resolve({ value: fallback, degraded: true }), ms)
    promise.then(
      (value) => {
        clearTimeout(timer)
        resolve({ value, degraded: false })
      },
      () => {
        clearTimeout(timer)
        resolve({ value: fallback, degraded: true })
      },
    )
  })
}

function clip(text: string, max: number): string {
  const trimmed = text.replace(/\s+/g, ' ').trim()
  if (trimmed.length <= max) return trimmed
  return `${trimmed.slice(0, max)}…`
}

function safeTerm(raw: string): string {
  return raw.replace(/[%_,.()"'\\]/g, '').trim()
}

function candidateTerms(question: string): string[] {
  const strongs = [...question.matchAll(/\b([GHA])\s?(\d{1,5})\b/gi)].map(
    (match) => `${match[1].toUpperCase()}${match[2]}`,
  )
  const phrases = topicPhrases(question)
  const bookNames = new Set(BIBLE_BOOKS.map((book) => book.name.toLowerCase()))
  const words = question
    .replace(/[^A-Za-z\u0590-\u05FF\u0370-\u03FF\u1F00-\u1FFF'’\- ]/g, ' ')
    .split(/\s+/)
    .map((word) => word.replace(/^['’\-]+|['’\-]+$/g, ''))
    .filter((word) => {
      const lower = word.toLowerCase()
      if (word.length < 4 || STOP_WORDS.has(lower) || bookNames.has(lower)) return false
      if (phrases.some((phrase) => phrase.includes(lower))) return false
      return true
    })
  return [...new Set([...strongs, ...phrases, ...words])].slice(0, 4)
}

function shouldUseEarlier(question: string): boolean {
  if (mentionedBooks(question).length > 0 || topicPhrases(question).length > 0) return true
  if (/\bchapters?\s+\d+/i.test(question)) return true
  const words = question.trim().split(/\s+/).filter(Boolean)
  // A short follow-up that points back into the previous question ("what about
  // the second one?", "and the next verse?") must keep that question's book and
  // chapter, or the reader is asked to clarify a topic the packet has dropped.
  return (
    words.length <= 8 &&
    /\b(then|those|same|there|also|above|previous|that|it|them|first|second|third|fourth|fifth|last|next|verse|chapter|passage)\b/i.test(
      question,
    )
  )
}

function topicPhrases(text: string): string[] {
  const found = [...text.matchAll(/\b((?:burnt|sin|guilt|peace|grain|drink|wave|thank|fellowship|freewill|trespass|whole)\s+offerings?)\b/gi)]
  return [...new Set(found.map((match) => match[1].toLowerCase().replace(/offerings\b/g, 'offering')))]
}

function fromOriginal(word: OriginalLanguageWord): LexiconRow | null {
  const gloss = word.definition?.trim()
  if (!gloss && !word.strongsNumber) return null
  return {
    language: word.originalLanguage,
    strongsNumber: word.strongsNumber || '',
    lemma: word.word || '',
    transliteration: word.transliteration || '',
    gloss: clip(gloss || '', 320),
    form: word.word || undefined,
    frequency: word.frequency,
  }
}

function dedupeLexicon(rows: readonly LexiconRow[], cap = LEXICON_CAP): LexiconRow[] {
  const seen = new Set<string>()
  const unique: LexiconRow[] = []
  for (const row of rows) {
    const key = `${row.language}|${row.strongsNumber}|${row.lemma}|${row.form || ''}`
    if (seen.has(key)) continue
    seen.add(key)
    unique.push(row)
    if (unique.length >= cap) break
  }
  return unique
}

/** Identity of a word across the two sources: a number when it has one. */
function lexiconKey(row: LexiconRow): string {
  return `${row.language}|${row.strongsNumber || row.lemma}`
}

/**
 * Merge the words the reader named into the chapter's own ranked vocabulary.
 *
 * The chapter keeps the first `cap - reserve` slots, so a named word can never
 * push out the chapter's most frequent words; the appendix takes at most
 * `reserve` slots, so a chatty chapter can never push out the word the reader
 * actually asked about. A named word that the chapter already ranks is not
 * duplicated, and unused reserve is simply left to the chapter.
 */
export function mergeNamedLexiconRows(
  chapterRows: readonly LexiconRow[],
  namedRows: readonly LexiconRow[],
  cap = CHAPTER_LEXICON_CAP,
  reserve = NAMED_LEXICON_RESERVE,
): LexiconRow[] {
  const chapterKeys = new Set(chapterRows.map(lexiconKey))
  const appendix = dedupeLexicon(
    namedRows.filter((row) => !chapterKeys.has(lexiconKey(row))),
    reserve,
  )
  const namedSlots = Math.min(appendix.length, reserve, cap)
  const merged = dedupeLexicon(chapterRows, Math.max(0, cap - namedSlots))
  const seen = new Set(merged.map(lexiconKey))
  for (const row of appendix) {
    if (merged.length >= cap) break
    const key = lexiconKey(row)
    if (seen.has(key)) continue
    seen.add(key)
    merged.push(row)
  }
  return merged
}

function compactLatin(value: string): string {
  return value.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, '')
}

function transliterationVariants(term: string): string[] {
  const start = compactLatin(term)
  const forms = new Set<string>([start])
  const expand = (value: string) => {
    if (!value) return
    if (value.startsWith('h')) forms.add(`ch${value.slice(1)}`)
    if (value.startsWith('ch')) forms.add(`h${value.slice(2)}`)
    forms.add(value.replace(/c/g, 's'))
    forms.add(value.replace(/s/g, 'c'))
  }
  expand(start)
  for (const form of [...forms]) expand(form)
  return [...forms].filter((form) => form.length >= 3).slice(0, 8)
}

const LEXICON_COLUMNS = 'strongs_number, lemma, transliteration, definition, frequency'

const LEXICON_TABLES: Array<{
  table: 'greek_words' | 'hebrew_words' | 'aramaic_words'
  language: LexiconRow['language']
}> = [
  { table: 'greek_words', language: 'greek' },
  { table: 'hebrew_words', language: 'hebrew' },
  { table: 'aramaic_words', language: 'aramaic' },
]

interface RawLexiconRow {
  strongs_number?: string
  lemma?: string
  transliteration?: string
  definition?: string
  frequency?: number
}

/** How a term reached an entry: strongest to weakest for the reserve order. */
type LexiconMatch = 'strongs' | 'transliteration' | 'gloss'

interface RankedLexiconRow extends LexiconRow {
  rank: number
  match: LexiconMatch
}

const MATCH_PRIORITY: Record<LexiconMatch, number> = {
  strongs: 0,
  transliteration: 1,
  gloss: 2,
}

/**
 * Gloss matches carry a structural tier (1 = the entry's own leading gloss,
 * 10 = a mention in the reference apparatus; see `lib/services/lexicon-ranking`).
 * Strong's numbers (0) and transliterations (1) stay ahead of every gloss, as
 * they always have; the fraction only orders glosses among themselves, so a
 * head gloss beats a passing mention inside a long TBESH outline.
 */
const GLOSS_RANK_BASE = 2

const STRONGS_TERM = /^[GHA]\d{1,5}$/i

/**
 * A word the reader is asking about, not merely a word the question contains.
 *
 * The cue matters because a gloss is the only loose match of the three: a
 * transliteration or a number either equals the stored value or is not a match
 * at all, while an ordinary English word can appear in many entries' glosses.
 * Without the cue, "what does Genesis 1 teach about creation?" would pull four
 * entries glossed "creation" and tell the reader a word they never named does
 * not occur in the chapter. With it, gloss lookup runs only for the shape of
 * question that names a word.
 */
const LEXICAL_CUE =
  /\b(?:word|words|lexicon|hebrew|greek|aramaic|strong'?s|transliterat\w*|etymolog\w*|gloss|definition|root|mean|means|meaning|trace|track|translate|translation|compare)\b/i

function toLexiconRow(language: LexiconRow['language'], row: RawLexiconRow): LexiconRow {
  return {
    language,
    strongsNumber: String(row.strongs_number || ''),
    lemma: String(row.lemma || ''),
    transliteration: String(row.transliteration || ''),
    gloss: clip(String(row.definition || ''), 320),
    frequency: typeof row.frequency === 'number' ? row.frequency : undefined,
  }
}

/**
 * One targeted read for one term. The matching is the same one `searchLexicon`
 * has always used: a number or an exact folded transliteration first, and only
 * if neither matched a whole-word gloss. `includeGloss` is false for a question
 * with no lexical cue, so the loose match cannot be reached by accident.
 *
 * Every branch treats an error as "no row": the caller keeps the chapter text
 * and the chapter's own vocabulary, and a slow or failing lexicon never breaks
 * the read.
 */
async function lookupLexiconTerm(
  client: SupabaseClient,
  term: string,
  includeGloss: boolean,
): Promise<RankedLexiconRow[]> {
  const found: RankedLexiconRow[] = []
  const remember = (
    language: LexiconRow['language'],
    row: RawLexiconRow,
    rank: number,
    match: LexiconMatch,
  ) => {
    found.push({ ...toLexiconRow(language, row), rank, match })
  }

  if (term.includes(' ')) {
    if (!includeGloss) return found
    await Promise.all(
      LEXICON_TABLES.map(async ({ table, language }) => {
        const { data, error } = await client
          .from(table)
          .select(LEXICON_COLUMNS)
          .ilike('definition', `%${term}%`)
          .order('frequency', { ascending: false })
          .limit(8)
        if (error || !data) return
        for (const row of data) {
          const definition = String(row.definition || '')
          // A phrase is the entry's gloss only when the definition states it
          // as a sense or rendering. A phrase that appears in the reference
          // apparatus ("an ancestor of Jesus" in Amminadab's TBESH outline) is
          // a passing mention of another subject, not this entry's gloss.
          const gloss = locatePhraseGloss(definition, term, language === 'greek' ? 'greek' : 'hebrew')
          if (!gloss || gloss.region === 'reference') continue
          remember(language, row, GLOSS_RANK_BASE + gloss.tier / 100, 'gloss')
        }
      }),
    )
    return found
  }

  const variants = transliterationVariants(term)
  const headFilter = variants
    .flatMap((variant) => [
      `transliteration.ilike.%${variant}%`,
      `strongs_number.ilike.%${variant}%`,
    ])
    .join(',')
  const isStrongs = STRONGS_TERM.test(term)
  // A number belongs to one corpus (Aramaic entries are H-coded too), so the
  // number case is a single targeted read rather than three. A transliteration
  // or gloss can belong to any of them.
  const tables = isStrongs
    ? LEXICON_TABLES.filter(({ language }) =>
        /^G/i.test(term) ? language === 'greek' : language !== 'greek',
      )
    : LEXICON_TABLES

  const headHits = await Promise.all(
    tables.map(async ({ table, language }) => {
      const { data, error } = await client
        .from(table)
        .select(LEXICON_COLUMNS)
        .or(headFilter)
        .order('frequency', { ascending: false })
        .limit(8)
      if (error || !data) return 0
      let kept = 0
      for (const row of data) {
        const folded = compactLatin(String(row.transliteration || ''))
        const strongs = compactLatin(String(row.strongs_number || ''))
        const strongsMatch = isStrongs && variants.some((variant) => strongs === variant)
        const transliterationMatch = variants.some((variant) => folded === variant)
        if (!strongsMatch && !transliterationMatch) continue
        remember(
          language,
          row,
          strongsMatch ? 0 : 1,
          strongsMatch ? 'strongs' : 'transliteration',
        )
        kept += 1
      }
      return kept
    }),
  )

  if (headHits.some((count) => count > 0) || !includeGloss) return found

  await Promise.all(
    tables.map(async ({ table, language }) => {
      const { data, error } = await client
        .from(table)
        .select(LEXICON_COLUMNS)
        .ilike('definition', `%${term}%`)
        .order('frequency', { ascending: false })
        .limit(4)
      if (error || !data) return
      const glossPattern = new RegExp(`\\b${term}\\b`, 'i')
      for (const row of data) {
        const definition = String(row.definition || '')
        if (!glossPattern.test(definition)) continue
        // A whole-word occurrence anywhere in the field is not enough: the
        // entry must state the word as one of its own senses or renderings. A
        // match only in the reference apparatus is a mention of another
        // subject — Amminadab's TBESH outline says he was "an ancestor of
        // Jesus", which must not make H5992 an answer to "Jesus".
        const gloss = locateGlossMatch(definition, term, language === 'greek' ? 'greek' : 'hebrew')
        if (!gloss || gloss.region === 'reference') continue
        remember(language, row, GLOSS_RANK_BASE + glossTier(gloss, language === 'greek') / 100, 'gloss')
      }
    }),
  )
  return found
}

async function searchLexicon(
  question: string,
  options: { includeGloss?: boolean } = {},
): Promise<LexiconRow[]> {
  const client = corpusClient()
  const terms = candidateTerms(question).map(safeTerm).filter((term) => term.length >= 3)
  if (!client || terms.length === 0) return []

  // The loose gloss match is reached only by a question that names a word.
  // Without the cue, an ordinary topic word ("rest", "anxiety", "Jesus")
  // matched any entry whose long description happened to contain it and the
  // packet returned a handful of unrelated entries instead of the topic's
  // vocabulary.
  //
  // `language` mode is the exception: its answer *is* the word entry, and a
  // topic question there has no chapter vocabulary to fall back on, so the
  // head-sense gloss search stays on. It is the fixed search either way — a
  // match only in the reference apparatus (Amminadab's "an ancestor of Jesus")
  // is still discarded.
  const includeGloss = options.includeGloss ?? hasLexicalCue(question)
  const batches = await Promise.all(
    terms.map((term) => lookupLexiconTerm(client, term, includeGloss)),
  )
  const ranked = batches.flat()
  ranked.sort((a, b) => a.rank - b.rank || (b.frequency || 0) - (a.frequency || 0))
  return dedupeLexicon(ranked)
}

/**
 * The terms a chapter question names explicitly. This is `candidateTerms`
 * itself — the helper that already drops stop words, book names and fragments
 * and caps the list — so there is no second extractor to drift from it.
 */
export function namedLexiconTerms(question: string): string[] {
  return [
    ...new Set(
      candidateTerms(question)
        .map(safeTerm)
        .filter((term) => term.length >= 3),
    ),
  ]
}

/** True when the question asks about a word or a number, not just a topic. */
export function hasLexicalCue(question: string): boolean {
  return LEXICAL_CUE.test(question)
}

function dedupeRanked(rows: readonly RankedLexiconRow[]): RankedLexiconRow[] {
  const seen = new Set<string>()
  const unique: RankedLexiconRow[] = []
  for (const row of rows) {
    const key = `${row.language}|${row.strongsNumber}|${row.lemma}`
    if (seen.has(key)) continue
    seen.add(key)
    unique.push(row)
  }
  return unique
}

/**
 * One targeted lookup per explicitly named term, bounded by the same timeout
 * and the same error policy as every other lexicon read. A term that matches
 * nothing in the source tables contributes no row, which is what keeps a
 * chapter question from turning into a lexicon dump.
 */
async function lookupNamedTerms(question: string, deadline: number): Promise<Budgeted<RankedLexiconRow[]>> {
  const client = corpusClient()
  const terms = namedLexiconTerms(question)
  if (!client || terms.length === 0) return { value: [], degraded: false }

  const includeGloss = hasLexicalCue(question)
  const batches = await withBudget(
    Promise.all(terms.map((term) => lookupLexiconTerm(client, term, includeGloss))),
    deadline,
    LOOKUP_MS,
    [] as RankedLexiconRow[][],
  )
  const ranked = dedupeRanked(batches.value.flat())
  ranked.sort(
    (a, b) =>
      MATCH_PRIORITY[a.match] - MATCH_PRIORITY[b.match] ||
      a.rank - b.rank ||
      (b.frequency || 0) - (a.frequency || 0),
  )
  return { value: ranked, degraded: batches.degraded }
}

/**
 * A direct lexicon read for one term, for callers outside the packet builder
 * (the general-mode `lookup_word` tool). It reuses the same matcher the packet
 * uses — exact Strong's number, folded transliteration, then a whole-word
 * gloss only when `includeGloss` — so the tool and the packet cannot disagree
 * about what a term names. The read fails soft like every other branch: no
 * client, no term, or a failed request all return an empty list.
 */
export async function lookupLexiconEntries(
  term: string,
  includeGloss = true,
): Promise<LexiconRow[]> {
  const client = corpusClient()
  const cleaned = safeTerm(term)
  if (!client || cleaned.length < 2) return []
  const ranked = dedupeRanked(await lookupLexiconTerm(client, cleaned, includeGloss))
  return ranked.slice(0, 6).map(({ language, strongsNumber, lemma, transliteration, gloss, frequency }) => ({
    language,
    strongsNumber,
    lemma,
    transliteration,
    gloss,
    ...(frequency !== undefined ? { frequency } : {}),
  }))
}

export interface CrossReferenceRow {
  target_reference?: unknown
  target_text?: unknown
  connection_type?: unknown
  strength?: unknown
  source?: unknown
  verified?: unknown
}

/**
 * Convert stored rows into study-packet references. Rows arrive in insertion
 * order, so the semantic order is applied here; the cap is applied after the
 * sort, not in SQL, or the strongest rows could be dropped before ranking.
 * `verified` is true only for an explicit `true`; NULL is a hypothesis.
 */
export function toStudyCrossReferences(
  rows: readonly CrossReferenceRow[],
  options: { dedupeByReference?: boolean } = {},
): StudyCrossReference[] {
  const scored = rows
    .map((row) => ({
      reference: String(row.target_reference || ''),
      text: clip(String(row.target_text || ''), 280),
      connectionType: String(row.connection_type || 'thematic'),
      strength: typeof row.strength === 'string' ? row.strength : '',
      verified: row.verified === true,
      source: typeof row.source === 'string' ? row.source : null,
    }))
    .filter((row) => row.reference)

  const ordered = orderCrossReferences(scored)
  // One verse can store the same target under more than one connection type,
  // and a chapter's verses can point at the same target independently. When
  // several verses are ranked together the target is one place to send the
  // reader, so only the best-ranked row for each reference survives the cap.
  const unique: typeof ordered = []
  if (options.dedupeByReference) {
    const seen = new Set<string>()
    for (const row of ordered) {
      if (seen.has(row.reference)) continue
      seen.add(row.reference)
      unique.push(row)
    }
  } else {
    unique.push(...ordered)
  }

  return unique
    .slice(0, CROSS_REF_CAP)
    .map(({ reference, text, connectionType, verified, source }) => ({
      reference,
      text,
      connectionType,
      verified,
      source,
    }))
}

/**
 * The six references stored for one verse. A single-verse question keeps this
 * exact read: widening is only for a chapter-level question, where a verse's
 * list would silently speak for the whole chapter.
 */
async function loadCrossReferences(reference: string): Promise<StudyCrossReference[]> {
  const client = corpusClient()
  if (!client) return []

  // No SQL LIMIT: ordering is semantic and happens after the rows are read.
  const { data, error } = await client
    .from('cross_references')
    .select(CROSS_REFERENCE_COLUMNS)
    .eq('source_reference', reference)

  if (error || !data) return []

  return toStudyCrossReferences(data as CrossReferenceRow[])
}

/**
 * The references stored anywhere in the loaded chapters, ranked together.
 *
 * A chapter question used to inherit the six rows stored for its first verse.
 * That is the wrong six for most of a chapter: John 1 stores 32 references
 * under John 1:1 and 164 across the chapter (measured 2026-11-28). The rows
 * are read by chapter prefix so range keys (`Genesis 1:26-27`) are included,
 * then ranked by the same semantic order as a single verse.
 *
 * Cost: at most one read per loaded chapter (`NAMED_CHAPTER_CAP`, 8), each
 * limited to `CROSS_REFERENCE_CHAPTER_ROW_CAP` rows, so the worst case is 8 x
 * 200 = 1,600 rows on a single turn. The whole table held 631 rows on
 * 2026-11-28, and `idx_cross_refs_source` indexes the prefix column.
 */
async function loadChapterCrossReferences(
  chapters: ReadonlyArray<{ book: string; chapter: number }>,
): Promise<StudyCrossReference[]> {
  const client = corpusClient()
  if (!client || chapters.length === 0) return []

  const pages = await Promise.all(
    chapters.map(async ({ book, chapter }) => {
      const { data, error } = await client
        .from('cross_references')
        .select(CROSS_REFERENCE_COLUMNS)
        .like('source_reference', `${book} ${chapter}:%`)
        .limit(CROSS_REFERENCE_CHAPTER_ROW_CAP)
      if (error || !data) return []
      return data as CrossReferenceRow[]
    }),
  )

  return toStudyCrossReferences(pages.flat(), { dedupeByReference: true })
}

export interface BibleHit {
  reference: string
  text: string
}

/**
 * The exact read a packet should make for cross-references.
 *
 * A chapter question reads its loaded chapters together; every other read
 * keeps the exact verse it already resolved. Single-verse reads must stay
 * exact, so `directVerse` suppresses the chapter widening even if a chapter
 * was also loaded.
 */
export interface CrossReferenceLookup {
  verse: string | null
  chapters: Array<{ book: string; chapter: number }>
}

export function crossReferenceLookup(input: {
  directVerse: boolean
  included: ReadonlyArray<{ book: string; chapter: number }>
  passageReference: string | null
}): CrossReferenceLookup {
  const chapters: Array<{ book: string; chapter: number }> = []
  if (!input.directVerse) {
    const seen = new Set<string>()
    for (const item of input.included) {
      const key = `${item.book}|${item.chapter}`
      if (seen.has(key)) continue
      seen.add(key)
      chapters.push({ book: item.book, chapter: item.chapter })
    }
  }
  if (chapters.length > 0) return { verse: null, chapters }
  const verse = (input.passageReference || '').split(';')[0]?.trim() || null
  return { verse, chapters: [] }
}

/**
 * The book name as a reader may write it. The corpus names the psalter
 * `Psalms`, but a reader names one psalm in the singular ("Psalm 23"), and the
 * singular used to fall through to a topic read that answered about psalms in
 * general instead of the chapter named. Only the observed spelling is widened.
 */
const BOOK_NAME_ALIASES: Record<string, string> = {
  Psalms: 'Psalms?',
}

function bookNameSource(book: BibleBook): string {
  // The alias is regex source (the `?` is the variation), so it is returned
  // as written; an ordinary name is escaped for the pattern.
  const alias = BOOK_NAME_ALIASES[book.name]
  if (alias) return alias
  return book.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/ /g, '\\s+')
}

function mentionedBooks(text: string): BibleBook[] {
  const found: BibleBook[] = []
  const books = [...BIBLE_BOOKS].sort((a, b) => b.name.length - a.name.length)
  for (const book of books) {
    const name = bookNameSource(book)
    if (new RegExp(`(?:\\bbook\\s+of\\s+)?\\b${name}\\b`, 'i').test(text)) found.push(book)
  }
  return found.filter(
    (book) =>
      !found.some(
        (other) =>
          other !== book &&
          other.name.toLowerCase().endsWith(book.name.toLowerCase()) &&
          other.name.length > book.name.length,
      ),
  )
}

function inBook(book: BibleBook, chapter: number): boolean {
  return chapter >= 1 && chapter <= book.chapters
}

function addSpan(book: BibleBook, start: number, end: number, numbers: Set<number>) {
  const from = Math.min(start, end)
  const to = Math.max(start, end)
  for (let chapter = from; chapter <= to; chapter += 1) {
    if (inBook(book, chapter)) numbers.add(chapter)
  }
}

function mentionedChapters(text: string, book: BibleBook): number[] {
  const name = bookNameSource(book)
  const numbers = new Set<number>()
  const bookRange = new RegExp(`\\b${name}\\s+(\\d{1,3})\\s*${RANGE_JOIN}\\s*(?:chapters?\\s+)?(\\d{1,3})\\b`, 'gi')
  for (const match of text.matchAll(bookRange)) addSpan(book, Number(match[1]), Number(match[2]), numbers)
  for (const match of text.matchAll(new RegExp(`\\b${name}\\s+(\\d{1,3})\\b`, 'gi'))) {
    const chapter = Number(match[1])
    if (inBook(book, chapter)) numbers.add(chapter)
  }
  if (numbers.size === 0) {
    const bareRange = new RegExp(`\\bchapters?\\s+(\\d{1,3})\\s*${RANGE_JOIN}\\s*(?:chapters?\\s+)?(\\d{1,3})\\b`, 'gi')
    for (const match of text.matchAll(bareRange)) addSpan(book, Number(match[1]), Number(match[2]), numbers)
    for (const match of text.matchAll(/\bchapters?\s+(\d{1,3}(?:\s*(?:,|&|and)\s*\d{1,3})+)\b/gi)) {
      for (const piece of match[1].matchAll(/\d{1,3}/g)) {
        const chapter = Number(piece[0])
        if (inBook(book, chapter)) numbers.add(chapter)
      }
    }
    for (const match of text.matchAll(/\bchapters?\s+(\d{1,3})\b/gi)) {
      const chapter = Number(match[1])
      if (inBook(book, chapter)) numbers.add(chapter)
    }
  }
  return [...numbers].sort((a, b) => a - b)
}

function parseChapterVerses(book: string, chapter: number, text: string): BibleHit[] {
  const parts = text.split(/\[(\d+)\]/)
  const verses: BibleHit[] = []
  for (let index = 1; index < parts.length; index += 2) {
    const verse = Number(parts[index])
    const body = parts[index + 1]?.replace(/\s+/g, ' ').trim() || ''
    if (!verse || !body) continue
    verses.push({ reference: `${book} ${chapter}:${verse}`, text: body })
  }
  return verses
}

function verseMatches(text: string, phrases: string[]): boolean {
  if (phrases.length === 0) return true
  const haystack = text.toLowerCase().replace(/offerings\b/g, 'offering')
  return phrases.some((phrase) => haystack.includes(phrase))
}

/** One chapter read, with the verses it could not print. */
interface ChapterLoad {
  hits: BibleHit[]
  /** Display verses the stored text does not include. */
  missing: number[]
  /** Display verses whose stored text repeats an earlier verse's. */
  duplicates: Array<{ verse: number; sameAs: number }>
}

async function chapterVerses(
  bible: BibleDataService,
  book: string,
  chapter: number,
  version: string,
  capMs: number = LOOKUP_MS,
): Promise<ChapterLoad | null> {
  // `capMs` is the packet's remaining budget when the chapter read starts, so a
  // shared deadline shortens this attempt without lowering `LOOKUP_MS` itself.
  const cap = Math.min(LOOKUP_MS, capMs)
  const deadline = Date.now() + cap

  // The public-domain editions answer from one memoised chapter document. Its
  // per-verse rows are the same text `getVerse('<book> <chapter>:<verse>')`
  // returns, so the packet is unchanged and the document is reused when the
  // next turn asks about the same chapter. AIV answers from the reader page's
  // own assembler (`getChapterRead`), which also says which verses it could not
  // print; every other edition still answers `null` here and keeps the
  // `getVerse` path below.
  const read = await withTimeout(
    bible.getChapterRead(`${book} ${chapter}`, version),
    cap,
    null,
  )
  if (read && read.verses.length > 0) {
    return {
      hits: read.verses.map(({ verse, text }) => ({
        reference: `${book} ${chapter}:${verse}`,
        text: text.replace(/\s+/g, ' ').trim(),
      })),
      missing: read.missing,
      duplicates: read.duplicates,
    }
  }

  // The chapter document is the remaining budget's first attempt. Recompute so
  // a slow document cannot hand the fallback a second full ceiling; when the
  // document uses the whole ceiling the stage ends and `chapterNote` says the
  // chapter is missing, exactly as a hung verse read ended it before.
  const remaining = deadline - Date.now()
  if (remaining <= 0) return null
  const response = await withTimeout(bible.getVerse(`${book} ${chapter}`, version), remaining, null)
  const body = response?.text || ''
  if (!isUsableVerse(response)) return null
  const verses = parseChapterVerses(book, chapter, body)
  if (verses.length > 0) return { hits: verses, missing: [], duplicates: [] }
  return {
    hits: [{ reference: `${book} ${chapter}`, text: body.replace(/\s+/g, ' ').trim() }],
    missing: [],
    duplicates: [],
  }
}

function formatChapterList(book: string, chapters: number[]): string {
  const sorted = [...new Set(chapters)].sort((a, b) => a - b)
  if (sorted.length === 0) return book
  const parts: string[] = []
  let start = sorted[0]
  let prev = sorted[0]
  for (const chapter of sorted.slice(1)) {
    if (chapter === prev + 1) {
      prev = chapter
      continue
    }
    parts.push(start === prev ? `${start}` : `${start}–${prev}`)
    start = prev = chapter
  }
  parts.push(start === prev ? `${start}` : `${start}–${prev}`)
  return `${book} ${parts.join(', ')}`
}

function labelsFor(items: Array<{ book: string; chapter: number }>): string {
  const byBook = new Map<string, number[]>()
  for (const item of items) {
    const list = byBook.get(item.book) || []
    list.push(item.chapter)
    byBook.set(item.book, list)
  }
  return [...byBook.entries()].map(([book, chapters]) => formatChapterList(book, chapters)).join('; ')
}

export interface NamedLoad {
  hits: BibleHit[]
  reference: string
  included: Array<{ book: string; chapter: number }>
  failed: Array<{ book: string; chapter: number }>
  omitted: Array<{ book: string; chapter: number }>
  shortened: string | null
  /**
   * Verses an included chapter could not print, named so the note can say so
   * instead of presenting a shorter chapter as the whole text. `kind` is the
   * reader page's own distinction: `missing` is a verse with no servable
   * stored row, `duplicate` is a verse whose stored row repeats the rendering
   * of `sameAs`, so the text is stored once for the pair.
   */
  gaps: NamedGap[]
}

export interface NamedGap {
  reference: string
  kind: 'missing' | 'duplicate'
  sameAs?: number
}

async function loadNamedChapters(
  bible: BibleDataService,
  books: BibleBook[],
  chaptersByBook: Map<string, number[]>,
  version: string,
  deadline: number,
): Promise<NamedLoad> {
  const requested: Array<{ book: string; chapter: number }> = []
  const overflow: Array<{ book: string; chapter: number }> = []
  for (const book of books.slice(0, 2)) {
    for (const chapter of chaptersByBook.get(book.name) || []) {
      const item = { book: book.name, chapter }
      if (requested.length < NAMED_CHAPTER_CAP) requested.push(item)
      else overflow.push(item)
    }
  }

  const hits: BibleHit[] = []
  const included: NamedLoad['included'] = []
  const failed: NamedLoad['failed'] = []
  const omitted: NamedLoad['omitted'] = [...overflow]
  const gaps: NamedLoad['gaps'] = []
  let shortened: string | null = null
  let used = 0

  const loaded: Array<{ book: string; chapter: number; read: ChapterLoad | null }> = []
  for (let index = 0; index < requested.length; index += 4) {
    const remaining = deadline - Date.now()
    if (remaining <= 0) {
      // The shared budget ran out between batches. These chapters were never
      // read, which is what `omitted` already means to the note.
      for (const item of requested.slice(index)) omitted.push(item)
      break
    }
    const slice = requested.slice(index, index + 4)
    const batch = await Promise.all(
      slice.map(async (item) => ({
        book: item.book,
        chapter: item.chapter,
        read: await chapterVerses(bible, item.book, item.chapter, version, remaining),
      })),
    )
    loaded.push(...batch)
  }

  for (const item of loaded) {
    if (!item.read || item.read.hits.length === 0) {
      failed.push({ book: item.book, chapter: item.chapter })
      continue
    }
    const chapterHits = item.read.hits
    const block = chapterHits.map((verse) => `${verse.reference} ${verse.text}`).join('\n')
    const extra = hits.length > 0 ? 1 : 0
    if (used + extra + block.length <= CHAPTER_TEXT_CAP) {
      hits.push(...chapterHits)
      included.push({ book: item.book, chapter: item.chapter })
      used += extra + block.length
      gaps.push(
        ...item.read.missing.map((verse) => ({
          reference: `${item.book} ${item.chapter}:${verse}`,
          kind: 'missing' as const,
        })),
        ...item.read.duplicates.map(({ verse, sameAs }) => ({
          reference: `${item.book} ${item.chapter}:${verse}`,
          kind: 'duplicate' as const,
          sameAs,
        })),
      )
      continue
    }
    if (hits.length === 0) {
      const kept: BibleHit[] = []
      for (const verse of chapterHits) {
        const line = `${verse.reference} ${verse.text}\n`
        if (used + line.length > CHAPTER_TEXT_CAP) break
        kept.push(verse)
        used += line.length
      }
      if (kept.length > 0 && kept.length < chapterHits.length) {
        hits.push(...kept)
        included.push({ book: item.book, chapter: item.chapter })
        shortened = formatChapterList(item.book, [item.chapter])
      } else if (kept.length === chapterHits.length) {
        hits.push(...kept)
        included.push({ book: item.book, chapter: item.chapter })
      } else {
        omitted.push({ book: item.book, chapter: item.chapter })
      }
      continue
    }
    omitted.push({ book: item.book, chapter: item.chapter })
  }

  return {
    hits,
    reference: labelsFor(included),
    included,
    failed,
    omitted,
    shortened,
    gaps,
  }
}

export interface ChapterNoteOptions {
  /**
   * True when the cross-reference read fell back to nothing (its ceiling or
   * the packet's shared deadline expired). "Nothing stored" is not this: an
   * empty list from an answered read carries no note.
   */
  crossReferencesUnavailable?: boolean
  /** True when the word entries the question named could not be read. */
  namedWordsUnavailable?: boolean
  /** True when some, but not all, of the loaded chapters' words were read. */
  lexiconPartial?: boolean
}

/** `a`, `a and b`, `a, b and c` — the note's own sentence list. */
function listPhrase(items: readonly string[]): string {
  if (items.length <= 1) return items[0] ?? ''
  if (items.length === 2) return `${items[0]} and ${items[1]}`
  return `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`
}

export function chapterNote(
  load: NamedLoad,
  lexiconReady: boolean,
  options: ChapterNoteOptions = {},
): string {
  const parts: string[] = []
  if (load.hits.length > 0) {
    parts.push(
      load.shortened
        ? `${load.shortened} was shortened to fit this reply.`
        : // "full text" is only true when every verse the edition prints is
          // here. A chapter with a named gap says what it is instead of
          // claiming completeness the packet cannot support.
          load.gaps.length > 0
          ? `The passage is the stored text of ${load.reference}.`
          : `The passage is the full text of ${load.reference}.`,
    )
  }
  if (load.gaps.length > 0) {
    const missing = load.gaps.filter((gap) => gap.kind === 'missing').map((gap) => gap.reference)
    const duplicates = load.gaps.filter((gap) => gap.kind === 'duplicate')
    if (missing.length > 0) {
      parts.push(
        `The stored AIV text does not include ${listPhrase(missing)}, so ${
          missing.length === 1 ? 'that verse is' : 'those verses are'
        } not printed here.`,
      )
    }
    for (const gap of duplicates) {
      parts.push(
        `${gap.reference} holds the same stored rendering as ${
          gap.sameAs === undefined ? 'an earlier verse' : `verse ${gap.sameAs}`
        }, so it is not printed twice.`,
      )
    }
  }
  if (load.failed.length > 0) {
    const label = labelsFor(load.failed)
    parts.push(`${label} is not included in this reply.`)
  }
  if (load.omitted.length > 0) {
    const label = labelsFor(load.omitted)
    parts.push(`${label} ${load.omitted.length === 1 ? 'was' : 'were'} left out so the earlier chapters could be read in full. Ask for those chapters to see them.`)
  }
  if (load.hits.length > 0 && !lexiconReady) {
    parts.push('The Hebrew and Greek words in these chapters are not included in this reply.')
  }
  if (options.lexiconPartial) {
    parts.push('The Hebrew and Greek words in some of these chapters are not included in this reply.')
  }
  if (options.namedWordsUnavailable && lexiconReady) {
    parts.push('The word entries the question names are not included in this reply.')
  }
  if (options.crossReferencesUnavailable) {
    const scope = load.included.length === 1 ? 'this chapter' : 'these chapters'
    parts.push(`The cross-references for ${scope} could not be loaded.`)
  }
  if (load.hits.length === 0) parts.push('No chapter text is included in this reply.')
  return parts.join(' ')
}

const FUNCTION_GLOSS = new Set([
  'all', 'son', 'and', 'or', 'to', 'from', 'who', 'which', 'not', 'upon', 'unto',
  'the', 'of', 'for', 'in', 'on', 'by', 'with', 'that', 'this', 'also', 'then',
  'so', 'if', 'as', 'be', 'his', 'her', 'their', 'your', 'a',
])

/**
 * Parts of speech a topic packet's word slice must not lead with.
 *
 * The source lexicons already classify every entry, so this is their list, not
 * a hand-built vocabulary: `greek_words`, `hebrew_words` and `aramaic_words`
 * each carry `part_of_speech`, and the chapter reader now passes it through.
 * The values are the tables' own spellings, including the abbreviated Hebrew
 * codes (`demp` demonstrative, `perp` pronominal/prepositional, `part`
 * particle, `neg` negation, `intg` interrogative, `relp` relative, `cond`
 * conditional, `indp` independent pronoun, `intj`/`interjection`, `punct.`
 * punctuation). Pronominal-suffix codes (`os3m`,
 * `ss1c`, …) are matched by shape below because there are dozens of them.
 */
const CLOSED_CLASS_PARTS = new Set([
  'pronoun', 'conjunction', 'particle', 'preposition', 'article',
  'part', 'perp', 'demp', 'neg', 'intg', 'relp', 'cond', 'prep', 'conj',
  'prefix', 'suffix', 'punct.', 'intj', 'interjection', 'indp',
])

/** A pronominal-suffix code such as `os3m`, `sp1c`, `pp2f`. */
const PRONOMINAL_SUFFIX = /^(?:os|op|ss|sp|pp|ps)\d[a-z]$/

/**
 * Closed-class entries the POS column cannot name by itself.
 *
 * The copulas are stored as verbs and the Greek negatives as adverbs, so a
 * POS-only filter would keep `εἰμί`/`הָיָה` and `οὐ` in the slice. These are
 * the measured additions, by Strong's number, not a new stop list: the copula
 * (`G1510`, `H1961`, `H1934`) and the lexical negations the POS values call
 * verb/adverb/adjective rather than `neg`/`particle`.
 */
const CLOSED_CLASS_STRONGS = new Set([
  'G1510', 'H1961', 'H1934',
  'G3756', 'G3780', 'G3762', 'G3367', 'G3768',
  'H3808', 'H408', 'H3809', 'H409',
])

/**
 * True when a chapter word is function words rather than the passage's
 * vocabulary: a pronoun, particle, conjunction, preposition, article, a
 * negation, or the copula. Used only by the topic packet's slice; the lexical
 * `language` mode never takes this path, and a named chapter keeps its own
 * vocabulary unchanged.
 */
export function isClosedClassWord(word: {
  language: string
  partOfSpeech?: string
  strongsNumber?: string
}): boolean {
  const part = (word.partOfSpeech || '').trim().toLowerCase()
  if (part) {
    if (CLOSED_CLASS_PARTS.has(part) || PRONOMINAL_SUFFIX.test(part)) return true
  }
  const strongs = (word.strongsNumber || '').trim().toUpperCase()
  return Boolean(strongs && CLOSED_CLASS_STRONGS.has(strongs))
}

function questionTerms(question: string): string[] {
  const phraseWords = topicPhrases(question).flatMap((phrase) => phrase.split(/\s+/))
  const words = question
    .toLowerCase()
    .replace(/[^a-z\u0590-\u05ff\u0370-\u03ff'’\- ]/gi, ' ')
    .split(/\s+/)
    .map((word) => word.replace(/^['’\-]+|['’\-]+$/g, ''))
    .filter(Boolean)
  // The furniture rule is the one `topicRetrievalTerms` applies, not a second
  // list. It is computed over the words before the length and stop-word
  // filter, because `help` and `give` are stop words that gate the class. A
  // named word is outside every list, so `trace bara in Genesis 1` is
  // untouched; see `requestFurnitureMask`.
  const furniture = requestFurnitureMask(words)
  const kept = words.filter(
    (word, index) =>
      word.length >= 4 && !STOP_WORDS.has(word) && !furniture[index],
  )
  return [...new Set([...phraseWords, ...kept])]
}

function glossMatches(gloss: string, terms: string[]): boolean {
  const haystack = gloss.toLowerCase()
  return terms.some((term) => {
    const singular = term.endsWith('s') && term.length > 4 ? term.slice(0, -1) : term
    return singular.length >= 4 && haystack.includes(singular)
  })
}

interface ChapterLexiconRead {
  rows: LexiconRow[]
  /** Loaded chapters whose word read was cut, so the note can say what is missing. */
  chaptersCut: number
  /** True when the word entries the question named could not be read. */
  namedWordsCut: boolean
}

async function lexiconForChapters(
  chapters: Array<{ book: string; chapter: number }>,
  question: string,
  deadline: number,
  options: { skipFunctionWords?: boolean } = {},
): Promise<ChapterLexiconRead> {
  if (chapters.length === 0) return { rows: [], chaptersCut: 0, namedWordsCut: false }
  const terms = questionTerms(question)
  // A reader who names a word or a number is asking about that word, not about
  // the chapter's thirty most frequent ones. Without this, "trace bara in
  // Genesis 1" ranked H1254 out of the cap and the reply honestly said the word
  // was absent — true of the list, false of the lexicon.
  const askedReadings = new Set(
    terms.map((term) => compactLatin(term)).filter((value) => value.length >= 3),
  )
  const askedStrongs = new Set(
    [...question.matchAll(/\b([GHA])\s?(\d{1,5})\b/gi)].map(
      (match) => `${match[1].toUpperCase()}${match[2]}`,
    ),
  )
  const counts = new Map<string, { row: LexiconRow; count: number }>()
  const loaded = await Promise.all(
    chapters.map((item) => withBudget(getChapterLexicon(item.book, item.chapter), deadline, 12_000, null)),
  )
  let chaptersCut = 0
  for (const chapter of loaded) {
    if (chapter.degraded) chaptersCut += 1
    if (!chapter.value) continue
    for (const verse of chapter.value.verses) {
      for (const word of verse.words) {
        if (word.language !== 'greek' && word.language !== 'hebrew' && word.language !== 'aramaic') continue
        if (!word.strongsNumber && !word.lemma) continue
        // The topic slice is the passage's vocabulary, not its grammar. The
        // lexicon's own part of speech removes pronouns, particles,
        // conjunctions, prepositions, articles, negations and the copula
        // before they can take a slot; a named chapter keeps its list.
        if (options.skipFunctionWords && isClosedClassWord(word)) continue
        const key = word.strongsNumber ? `${word.language}|${word.strongsNumber}` : `${word.language}|${word.lemma}`
        const gloss = word.gloss || ''
        const existing = counts.get(key)
        if (existing) {
          existing.count += 1
          if (gloss.length > existing.row.gloss.length) existing.row.gloss = clip(gloss, 320)
          continue
        }
        counts.set(key, {
          count: 1,
          row: {
            language: word.language,
            strongsNumber: word.strongsNumber,
            lemma: word.lemma,
            transliteration: word.phonetic,
            gloss: clip(gloss, 320),
            form: word.form,
            ...(word.partOfSpeech ? { partOfSpeech: word.partOfSpeech } : {}),
            // The chapter reader already joins the lexicon entry; the stored
            // count and cognates ride along instead of a second request-time
            // read.
            ...(word.frequency ? { frequency: word.frequency } : {}),
            ...(word.cognates && word.cognates.length > 0 ? { cognates: word.cognates } : {}),
            inChapter: true,
          },
        })
      }
    }
  }

  const chapterRows = [...counts.values()]
    .map(({ row, count }) => {
      const hit = glossMatches(row.gloss, terms)
      const first = row.gloss.toLowerCase().split(/[^a-z]+/).find(Boolean) || ''
      const particle = FUNCTION_GLOSS.has(first) && !hit
      const topical = /\b(offering|sacrifice|atonement)\b/i.test(row.gloss)
      const marker = /\[obj\.?\]|definite direct/i.test(row.gloss)
      const named = askedReadings.has(compactLatin(row.transliteration))
      const strongsHit = row.strongsNumber ? askedStrongs.has(row.strongsNumber) : false
      return {
        row,
        score:
          (strongsHit ? 4000 : 0) +
          (named ? 3000 : 0) +
          (hit ? 1000 : 0) +
          (topical && !hit ? 200 : 0) +
          Math.min(count, 80) -
          (particle ? 400 : 0) -
          (marker ? 500 : 0),
      }
    })
    .sort((a, b) => b.score - a.score || a.row.lemma.localeCompare(b.row.lemma))
    .map((item) => item.row)

  // The chapter ranks only words it contains, so a word the reader names that
  // the chapter never uses has no candidate at all. Read those terms directly
  // and append them in the reserved slots, marked with whether the chapter
  // itself uses the word — a fact from the `counts` already in hand.
  const namedRead = await lookupNamedTerms(question, deadline)
  const namedRows = namedRead.value
  const appendix: LexiconRow[] = namedRows.map((item) => ({
    language: item.language,
    strongsNumber: item.strongsNumber,
    lemma: item.lemma,
    transliteration: item.transliteration,
    gloss: item.gloss,
    ...(item.frequency !== undefined ? { frequency: item.frequency } : {}),
    inChapter: Boolean(
      (item.strongsNumber && counts.has(`${item.language}|${item.strongsNumber}`)) ||
        (item.lemma && counts.has(`${item.language}|${item.lemma}`)),
    ),
  }))

  return {
    rows: mergeNamedLexiconRows(chapterRows, appendix),
    chaptersCut,
    namedWordsCut: namedRead.degraded,
  }
}

function chaptersInHits(hits: BibleHit[]): Array<{ book: string; chapter: number }> {
  const seen = new Set<string>()
  const chapters: Array<{ book: string; chapter: number }> = []
  for (const hit of hits) {
    const match = hit.reference.match(/^(.*)\s+(\d+):\d+\b/)
    if (!match) continue
    const book = BIBLE_BOOKS.find((item) => item.name.toLowerCase() === match[1].toLowerCase())
    if (!book) continue
    const chapter = Number(match[2])
    const key = `${book.name}|${chapter}`
    if (seen.has(key)) continue
    seen.add(key)
    chapters.push({ book: book.name, chapter })
    if (chapters.length >= NAMED_CHAPTER_CAP) break
  }
  return chapters
}

function passageText(hits: BibleHit[], max: number): string {
  const block = hits.map((hit) => `${hit.reference} ${hit.text.replace(/\s+/g, ' ').trim()}`).join('\n')
  if (block.length <= max) return block
  return `${block.slice(0, max)}…`
}

/**
 * Pack whole verses into a verse-search passage.
 *
 * A verse search used to join every hit and slice the string at `max`, so the
 * last verse could end mid-sentence with `…` while the note still called the
 * set "the verses that match". A reader could quote a half-verse as whole.
 * Whole verses are cheaper to trust than a longer clipped set: verses are
 * admitted in order until the next one would exceed the budget, and the count
 * of what was left out is returned so the note can say so.
 *
 * The cap is measured against served text on 2026-11-28: the longest verse in
 * `cached_translations` is 1,894 characters (Ephesians 5:1) and the longest in
 * `biblical_texts` is 266, both below `VERSE_TEXT_CAP`, so at least one whole
 * verse always fits and the budget never forces a cut. If a single verse were
 * ever longer than the cap it is still sent whole — a partial verse is the
 * defect this avoids — and the drop count describes only the verses after it.
 */
export interface WholeVersePassage {
  text: string
  included: number
  dropped: number
}

export function wholeVersePassage(hits: readonly BibleHit[], max: number): WholeVersePassage {
  const lines: string[] = []
  let used = 0
  for (const hit of hits) {
    const line = `${hit.reference} ${hit.text.replace(/\s+/g, ' ').trim()}`
    const separator = lines.length > 0 ? 1 : 0
    if (lines.length > 0 && used + separator + line.length > max) break
    lines.push(line)
    used += separator + line.length
  }
  return {
    text: lines.join('\n'),
    included: lines.length,
    dropped: Math.max(0, hits.length - lines.length),
  }
}

/**
 * The note for a verse-search passage. `hits` is the whole matched set, not
 * the packed subset, so a phrase is only called absent when no match contains
 * it. `dropped` is what `wholeVersePassage` left out, and it is stated
 * plainly: the reader is told the list is shorter than the matches, never
 * that a shortened verse is the whole verse.
 */
export function verseSearchNote(
  scope: string,
  phrases: readonly string[],
  hits: readonly BibleHit[],
  dropped: number,
): string {
  const looked = phrases.length > 0 ? ` for ${phrases.join(' and ')}` : ''
  const missing = phrases.filter((phrase) => !hits.some((hit) => verseMatches(hit.text, [phrase])))
  const omitted =
    dropped > 0
      ? ` ${dropped} matching ${dropped === 1 ? 'verse was' : 'verses were'} left out so that every verse shown is complete.`
      : ''
  return `These are the verses in ${scope} that match${looked}.${
    missing.length > 0 ? ` None of those verses contain: ${missing.join(', ')}.` : ''
  }${omitted}`
}

/**
 * One direct verse. A verse longer than the cap is clipped and the caller
 * states it, rather than presenting the fragment as the whole verse.
 */
export function versePassageText(text: string): { text: string; clipped: boolean } {
  const trimmed = text.trim()
  if (trimmed.length <= VERSE_TEXT_CAP) return { text: trimmed, clipped: false }
  return { text: `${trimmed.slice(0, VERSE_TEXT_CAP)}…`, clipped: true }
}

export const CLIPPED_VERSE_NOTE =
  'This verse is longer than one reply fits, so its text is shortened here.'

async function searchNamedBooks(
  bible: BibleDataService,
  books: BibleBook[],
  chaptersByBook: Map<string, number[]>,
  phrases: string[],
): Promise<BibleHit[]> {
  const hits: BibleHit[] = []
  for (const book of books.slice(0, 2)) {
    const named = chaptersByBook.get(book.name) || []
    const chapters = named.length > 0 ? named : phrases.length > 0 && book.chapters <= 16 ? Array.from({ length: book.chapters }, (_, index) => index + 1) : []
    const scanned = await Promise.all(
      chapters
        .slice(0, 16)
        .map((chapter) => chapterVerses(bible, book.name, chapter, 'ESV')),
    )
    const verses = scanned
      .flatMap((chapter) => chapter?.hits ?? [])
      .filter((verse) => verseMatches(verse.text, named.length > 0 && phrases.length === 0 ? [] : phrases))
    hits.push(...verses)
  }
  hits.sort((a, b) => {
    const score = (verse: BibleHit) => phrases.filter((phrase) => verseMatches(verse.text, [phrase])).length
    return score(b) - score(a)
  })
  return hits.slice(0, 12)
}

async function searchEsIndex(query: string): Promise<BibleHit[]> {
  const key = process.env.ESV_API_KEY
  if (!key || !query) return []
  try {
    const response = await fetch(
      `https://api.esv.org/v3/passage/search/?q=${encodeURIComponent(query)}&page-size=8`,
      { headers: { Authorization: `Token ${key}` }, signal: AbortSignal.timeout(LOOKUP_MS) },
    )
    if (!response.ok) return []
    const data = await response.json()
    return ((data.results || []) as Array<{ reference?: string; content?: string }>)
      .map((row) => ({
        reference: String(row.reference || ''),
        text: String(row.content || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(),
      }))
      .filter((row) => row.reference && row.text)
      .slice(0, 8)
  } catch {
    return []
  }
}

/* ---------------------------------------------------------------------------
 * Topic retrieval: a question with no coordinates still gets Scripture
 * ------------------------------------------------------------------------- */

/**
 * How many ranked whole verses a topic question's passage carries. Eight is
 * the general-mode `search_scripture` result count, and it is enough breadth
 * for the reply to quote several books without turning the packet into a
 * concordance.
 */
const TOPIC_VERSE_CAP = 8
/**
 * Candidate rows read per query, before ranking. A common name is stored in
 * hundreds of verses ("Jesus" in 952 on 2026-11-30) and eight slots chosen from
 * a 200-row window cannot show the topic's range; the ranking needs the
 * distribution to pick the passages a pastor would. This is the read's own
 * maximum (one PostgREST response), and the general-mode tool now reads the
 * same 1,000-row cap — but the order is `reference` as a string, so a term with
 * more than 1,000 literal rows (`god` 4,077, `lord` 6,696) is still a window
 * that stops before the alphabet's tail.
 */
const TOPIC_CANDIDATE_CAP = 1000
/** Candidate rows read for each pastoral-theme AND read (subject + theme word). */
const TOPIC_THEME_CANDIDATE_CAP = 60
/**
 * The four things a gospel account of a person has to say, in the order a
 * reply needs them, each paired with the subject as an AND read. Without these
 * the packet took whatever the anchor term's arbitrary row slice happened to
 * contain: "Tell me about Jesus" matched Mark 16:6 and 1 Thessalonians 4:14 but
 * no verse about his birth, teaching or death, so the reply could not give the
 * gospel substance the question asked for. The reads are the same
 * `readStoredVerses` the general tool uses, with the theme word as a second
 * term; a theme that matches nothing simply contributes no candidate.
 */
const TOPIC_THEME_TERMS = ['born', 'said', 'died', 'crucified', 'rose'] as const
/**
 * Fallback terms per question. The cap is on the fallbacks, not the total, so
 * the phrase can never be traded away for a term: a question's list is at most
 * three entries (the phrase plus two terms). The phrase is read on its own
 * first, so a phrase that hits costs one candidate read exactly as before; only
 * a miss reads the two fallbacks, in parallel with each other and with the five
 * theme AND reads the path already issues. Two fallbacks are enough to survive
 * a miss whose longest word is itself a common one.
 */
const TOPIC_QUERY_CAP = 2
/** Chapters whose vocabulary and cross-references a topic packet reads. */
const TOPIC_CONTEXT_CHAPTERS = 3

function topicWords(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z'’\- ]/g, ' ')
    .split(/\s+/)
    .map((word) => word.replace(/^['’\-]+|['’\-]+$/g, ''))
    .filter(Boolean)
}

/** Strip a possessive so "God's love" reads as god + love. */
function normaliseTopicWord(word: string): string {
  return word.replace(/['’]s$/i, '')
}

/**
 * True when a word may name what a topic question is about.
 *
 * Length is the cheap guard that keeps the three-letter function words out;
 * `TOPIC_SHORT_WORDS` is the deliberately tiny exception for words like `die`.
 * The light list then removes the grammatical verbs and generic nouns that the
 * length rule lets through.
 */
function isTopicTerm(word: string): boolean {
  if (!word) return false
  if (word.length < 4 && !TOPIC_SHORT_WORDS.has(word)) return false
  return !STOP_WORDS.has(word) && !TOPIC_LIGHT_WORDS.has(word)
}

/**
 * The form a question's word is searched as, when the stored corpus names the
 * same subject with another form.
 *
 * Measured, not assumed: `die` alone retrieves 701 verses, and the reachable
 * verb rows are narrative deaths ("as her soul was departing—for she was
 * dying", "Let the dying die"), because the corpus prints the hope as
 * *resurrection* and the verb `die` rarely carries it; `pray` alone retrieves
 * the KJV idiom "I pray you"
 * beside petition, while `prayer` names the practice; `grieving` matches two
 * literal uses and no consolation; `loves` matches the third-person verb and
 * misses the noun the corpus prints. A fold is a substitution, not an extra
 * read: the folded form is the query and the original word is not, so the read
 * count does not grow. Only whole-word, sense-preserving folds belong here —
 * no stemming and no theme expansion. The verb is only folded where it is the
 * question's subject (`Why did Jesus die?` ranks `jesus` first and keeps it).
 */
const TOPIC_FOLDS: Record<string, string> = {
  die: 'resurrection',
  dies: 'resurrection',
  died: 'resurrection',
  dying: 'resurrection',
  dead: 'resurrection',
  pray: 'prayer',
  prays: 'prayer',
  prayed: 'prayer',
  praying: 'prayer',
  loves: 'love',
  loved: 'love',
  loving: 'love',
  grieving: 'mourn',
  grieve: 'mourn',
  grieved: 'mourn',
  grieves: 'mourn',
}

/** The subject words of a topic question, in question order, de-duplicated. */
function topicRetrievalTerms(question: string): string[] {
  const words = topicWords(question).map(normaliseTopicWord)
  const furniture = requestFurnitureMask(words)
  const terms = words.filter(
    (word, index) => isTopicTerm(word) && !furniture[index],
  )
  return [...new Set(terms)]
}

/**
 * The subject a question can still be searched for when its plan is empty.
 *
 * This is the fallback for a question whose only subject is a divine name the
 * length rule drops (`Tell me about God`, `the son of God`, `the word of God`)
 * — measured on `eda1b4a` as three of the plainest questions in the product
 * answering with nothing at all. It returns the first name in
 * `TOPIC_LAST_RESORT_SUBJECTS` the question prints, or `null`.
 *
 * Two conditions keep it from widening anything else, and both are part of
 * this rule rather than the caller's housekeeping:
 *
 * - it is only ever reached when `topicQueryPlan` kept no term, so a question
 *   with a subject keeps its exact plan and never gains a word here;
 * - a question that asks what a word or phrase *means* is a lookup, whose
 *   answer is the entry and not a passage (`What does the word god mean?`),
 *   so the meaning shape is refused before any name is chosen. This is the
 *   same discriminator `quoteTopicPassage` applies after its reads.
 *
 * It is exported for the tests, which pin the names and the preference order
 * as data rather than leaving them to a packet fixture.
 */
export function lastResortSubject(question: string): string | null {
  if (asksWhatAWordMeans(question)) return null
  const words = topicWords(question).map(normaliseTopicWord)
  return TOPIC_LAST_RESORT_SUBJECTS.find((subject) => words.includes(subject)) ?? null
}

/**
 * The `of <name>` qualifiers the collocation arm recognises, and only these.
 *
 * This is a named set rather than English parsing. Each member is a qualifier
 * that turns a common noun into a scriptural subject — `kingdom of God`,
 * `house of Israel`, `love of God`, `grace of God`, `word of God` (the five
 * reported defects) and their siblings. Words that look similar are absent on
 * purpose:
 *
 * - `man` — `the son of man` is pinned to stay a truthful `null` (see
 *   `TOPIC_LAST_RESORT_SUBJECTS`), and ANDing `son` with `man` would serve the
 *   genealogy sweep that entry refuses.
 * - `life`, `the world`, `Jesse` — those phrases (`the bread of life`,
 *   `the light of the world`, `the root of Jesse`) are exact quotations the
 *   quote arm reads, so they must not be intercepted one layer above it.
 * - `heaven` — `the kingdom of heaven` is a scriptural phrase, but it is a
 *   different subject from `the kingdom of God` and would have to be gated on
 *   its own measurement.
 */
export const TOPIC_COLLOCATION_QUALIFIERS = ['god', 'lord', 'israel', 'christ', 'spirit'] as const

/**
 * The head nouns a qualifier may attach to, and only these.
 *
 * The qualifier set is not enough on its own. Two heads measured on 2026-12-08
 * turn the ANDed read into a co-occurrence sweep dominated by a different
 * sense of the head, and the packet is then a *different* wrong answer rather
 * than a narrowed one:
 *
 * - `day` — `day of the lord` prints in 30 stored rows, but `day` AND `lord`
 *   prints in **688**, almost all "in the day that the LORD". The packet
 *   served 1 Samuel 1:20 and 2 Samuel 21:1, not one verse about the day of the
 *   LORD.
 * - `will` — `will of god` is 19 rows, `will` AND `god` **818** ("if it is
 *   your will", "you shall not"). None of the eight served verses was about
 *   the will of God.
 *
 * A phrase's *share* of its ANDed set does not separate these from the heads
 * below (measured: `love of god` 13/145 = 0.09 and `fear of the lord` 28/162 =
 * 0.17 both serve a good packet, while `law of the lord` 18/91 = 0.20 and
 * `day of the lord` 30/688 = 0.04 do not), so the gate is the head's identity,
 * not a ratio. The set fails closed: an unmeasured head keeps its old plan.
 *
 * Admitted when the ANDed packet contains more verses that are *about the
 * collocation* than the bare-head packet did, measured one process per
 * question on a `7b940e3` worktree against this tree. "About" means the head
 * is used in the sense the qualifier selects, not merely that both words are
 * printed:
 *
 * | head | gated phrase | rows | about: before → after |
 * | --- | --- | ---: | --- |
 * | `kingdom` | kingdom of god | 68 | 1 → 6 |
 * | `house` | house of israel | 146 | 0 → 4 |
 * | `love` | love of god | 13 | 4 → 5 |
 * | `grace` | grace of god | 22 | 5 → 7 |
 * | `power` | power of god | 12 | 3 → 5 |
 * | `children` | children of israel | 390 | 3 → 6 |
 * | `people` | people of israel | 78 | 1 → 6 |
 * | `angel` | angel of the lord | 64 | 5 → 8 |
 * | `name` | name of the lord | 99 | 1 → 8 |
 * | `law` | law of the lord | 18 | 0 → 6 |
 * | `glory` | glory of god | 17 | 2 → 5 |
 * | `fear` | fear of the lord | 28 | 3 → 5 |
 * | `spirit` | spirit of god | 28 | 1 → 4 |
 *
 * `word` and `son` are absent for a different reason: a question whose only
 * content words are those plus a dropped name plans **no term at all**, and
 * this arm narrows a plan the reader already had rather than inventing one.
 * See the comment on `gatedCollocation` in `loadTopicPassage` for the measured
 * packets that refused them.
 */
export const TOPIC_COLLOCATION_HEADS = [
  'kingdom', 'house', 'love', 'grace', 'power', 'children', 'people',
  'angel', 'name', 'law', 'glory', 'fear', 'spirit',
] as const

/**
 * The floor: how many stored rows must print a collocation before it is a
 * scriptural subject rather than an English phrase the corpus never says.
 *
 * A **floor**, not a ceiling — these phrases are common by design. Measured
 * 2026-12-08 over `cached_translations` (`ui_language = 'en'`,
 * `translation_style = 'theological'`, `generation_mode = 'auto'`, literal and
 * word-boundary counts agreeing on every row below):
 *
 * | phrase | rows | outcome at 10 |
 * | --- | ---: | --- |
 * | `children of israel` | 390 | fires |
 * | `name of the lord` | 99 | fires |
 * | `people of israel` | 78 | fires |
 * | `kingdom of god` | 68 | fires |
 * | `angel of the lord` | 64 | fires |
 * | `word of god` | 49 | fires (but plans no term) |
 * | `son of god` | 42 | fires (but plans no term) |
 * | `day of the lord` | 30 | fires (but the head is not admitted) |
 * | `fear of the lord` | 28 | fires |
 * | `spirit of god` | 28 | fires |
 * | `grace of god` | 22 | fires |
 * | `will of god` | 19 | fires (but the head is not admitted) |
 * | `law of the lord` | 18 | fires |
 * | `glory of god` | 17 | fires |
 * | `hand of god` | 14 | fires (but the quote arm answers first) |
 * | `love of god` | 13 | fires |
 * | `power of god` | 12 | fires |
 * | `wrath of god` | 10 | falls through |
 * | `children of god` | 10 | falls through |
 * | `sons of god` | 10 | falls through |
 * | `righteousness of god` | 7 | falls through |
 * | `son of israel` | 6 | falls through |
 * | `servant of god` | 6 | falls through |
 * | `people of god` | 5 | falls through |
 * | `wisdom of god` | 5 | falls through |
 * | `love of the lord` | 4 | falls through |
 * | `grace of the lord` | 4 | falls through |
 * | `love of christ` | 3 | falls through |
 * | `lamb of god` | 2 | falls through |
 * | `kingdom of the lord` | 2 | falls through |
 * | `grace of christ` | 2 | falls through |
 * | `fruit of the spirit` | 1 | falls through |
 *
 * Every one of the six reported defects is 13 rows or more (the smallest is
 * `love of god`), and the floor refuses the phrases the corpus barely prints —
 * `love of christ` 3, `people of god` 5, `son of israel` 6 — which are English
 * word orders rather than scriptural collocations. It is also why the arm
 * cannot outrank a quotation: any phrase that clears it is above the
 * exact-quote ceiling of 5, and every shorter candidate window of the same
 * question contains a superset of that phrase's rows, so no window of a
 * qualifying question can be rare either. `lamb of god` (2 rows, an exact
 * quotation the quote arm already serves) therefore keeps its own answer by
 * construction, not by an ordering rule. A phrase can clear the floor and
 * still be refused, by the head gate above or by having no plan to narrow;
 * `TOPIC_COLLOCATION_HEADS` and the `gatedCollocation` comment record which.
 */
export const TOPIC_COLLOCATION_FLOOR = 10

/**
 * How many rows the floor is measured against.
 *
 * `readStoredVerses` collapses duplicate and quarantined references *after* the
 * SQL limit and the read is unordered, so a window of exactly `floor + 1` rows
 * can answer with ten when the phrase has sixty-eight stored rows: measured on
 * 2026-12-08, `kingdom of god` (68 rows) returned **10** of an 11-row window
 * because one fetched row shared a reference with another. The floor only needs
 * a lower bound, so a wider window is sound rather than stricter: with a floor
 * of 10 and a window of 40 the arm still refuses every phrase measured at 6
 * rows or fewer, and thirty duplicate references would be needed before a real
 * collocation could fall below the floor. 40 is the same window the exact-quote
 * pre-filter uses.
 */
const TOPIC_COLLOCATION_GATE_ROWS = 40

/**
 * The floor a linking phrase must clear before it is read instead of its head.
 *
 * The same question `TOPIC_COLLOCATION_FLOOR` asks, for the other phrase shape:
 * a multi-word subject the corpus prints contiguously (`kingdom of heaven`, 32
 * stored rows, measured 2026-12-13). Ten is the collocation floor's number
 * because it is the same admission question, and the arm's own gate — four of
 * eight served verses about the phrase — is measured after it, not before.
 * A phrase under the floor is an English word order the corpus barely says and
 * keeps its bare-head packet.
 */
const TOPIC_PHRASE_FLOOR = 10

/**
 * A `of <name>` qualifier attached to the question's head noun.
 *
 * The 2026-12-08 defect one layer in from the exact-quote arm: `the kingdom of
 * God` planned the bare head noun `kingdom`, so the packet was eight verses
 * that print *kingdom* in any sense — seven of them narrative kingdoms, and
 * the note honestly said `match for kingdom`. The qualifier is what makes the
 * collocation mean something, and term selection cannot keep it: `of` and
 * `the` are function words, `god` is a three-letter name the length rule
 * drops, and `word` is a stop word the selector drops. So the plan is rebuilt
 * from the collocation instead of from the head noun alone, and the two
 * content words are read ANDed (`kingdom` AND `god`), which is what excludes
 * 1 Kings 2:15 (prints `kingdom`, not `god`) and Genesis 22:2 (prints `love`,
 * not `god`).
 *
 * The caller gates this on two further conditions, so nothing else moves: the
 * plan's own terms must all be words of the collocation (a question that also
 * names `grace` beside `the love of God` keeps its plan), and the phrase must
 * clear `TOPIC_COLLOCATION_FLOOR` in the corpus.
 */
export interface TopicCollocation {
  /** The admitted head noun the question qualifies (`kingdom`, `house`). */
  head: string
  /** The name the head is qualified by (`god`, `israel`). */
  qualifier: string
  /** The two content words, read ANDed over one verse. */
  terms: [string, string]
  /**
   * The literal phrase whose stored row count gates the arm.
   *
   * A possessive is gated on the genitive the corpus actually prints: AIV
   * stores `the love of God` (13 rows) and **no** row printing `God's love`
   * (measured 2026-12-08, both apostrophe spellings), so a reader who writes
   * the possessive means the same verses and is gated on the same
   * measurement rather than on a spelling the corpus never uses.
   */
  phrase: string
}

const COLLOCATION_QUALIFIERS = new Set<string>(TOPIC_COLLOCATION_QUALIFIERS)
const COLLOCATION_HEADS = new Set<string>(TOPIC_COLLOCATION_HEADS)

/**
 * The collocation a question states, from its wording alone.
 *
 * Pure and unmeasured: it finds the shape and returns it, and the caller asks
 * the corpus whether the phrase clears `TOPIC_COLLOCATION_FLOOR`. Two shapes
 * are recognised, both anchored on a word that is adjacent to the name:
 *
 * - `<head> of [the] <name>` — `kingdom of God`, `house of Israel`,
 *   `love of the Lord`, `grace of the Spirit`;
 * - `<name>'s <head>` — `God's love`, `the Lord's prayer`. The possessive
 *   marker survives only in the raw token (`topicWords` keeps it,
 *   `normaliseTopicWord` strips it), so both forms are read here.
 *
 * Both words must be names from the two measured sets: a qualifier in
 * `TOPIC_COLLOCATION_QUALIFIERS` and a head in `TOPIC_COLLOCATION_HEADS`.
 * Nothing else is attempted, so a question using either word in another shape
 * (`the day of the Lord` is a head this set does not admit; `God's love` is a
 * possessive of an admitted one) is decided by the sets, not by parsing.
 *
 * Exported for the tests, which pin the recognised shapes and the refusals as
 * data rather than leaving them to a packet fixture.
 */
export function topicCollocation(question: string): TopicCollocation | null {
  const raw = topicWords(question)
  const words = raw.map(normaliseTopicWord)
  for (let index = 1; index < words.length; index += 1) {
    if (!/['’]s$/.test(raw[index - 1])) continue
    const qualifier = words[index - 1]
    const head = words[index]
    if (!COLLOCATION_QUALIFIERS.has(qualifier) || !COLLOCATION_HEADS.has(head)) continue
    return { head, qualifier, terms: [head, qualifier], phrase: `${head} of ${qualifier}` }
  }
  for (let index = 1; index < words.length; index += 1) {
    if (words[index] !== 'of') continue
    const article = words[index + 1] === 'the'
    const qualifier = words[index + (article ? 2 : 1)]
    const head = words[index - 1]
    if (!qualifier || !COLLOCATION_QUALIFIERS.has(qualifier) || !COLLOCATION_HEADS.has(head)) continue
    return {
      head,
      qualifier,
      terms: [head, qualifier],
      phrase: `${head} of ${article ? 'the ' : ''}${qualifier}`,
    }
  }
  return null
}

/**
 * The contiguous run of words a question names, longest first, that is worth
 * searching as a phrase.
 *
 * This is what lets "the Holy Spirit" be searched as a phrase rather than as
 * the two common words separately, and "find rest" as the phrase that Matthew
 * 11:28 actually prints. Adjacency is required in the question's own wording,
 * so "deal with anxiety" does not become the phrase "deal anxiety".
 *
 * A phrase is judged, not merely matched. "allow suffering" and "feel anxious"
 * are verb-object collocations whose object is the subject, so the light verb
 * may sit inside the phrase; "things happen" names no subject at either end and
 * is rejected even though both words appear in stored verses. The phrase list
 * still leads with the subject word's own form, so a phrase that hits continues
 * to outrank its fallbacks.
 */
function topicPhrase(question: string, terms: readonly string[]): string | null {
  const allowed = new Set(terms)
  const subject = (word: string) => allowed.has(word) && !TOPIC_AMBIGUOUS_WORDS.has(word)
  const inPhrase = (word: string) => allowed.has(word) || TOPIC_PHRASE_GLUE.has(word)
  const words = topicWords(question).map(normaliseTopicWord)
  for (let size = 3; size >= 2; size -= 1) {
    for (let start = 0; start + size <= words.length; start += 1) {
      const run = words.slice(start, start + size)
      if (!subject(run[0]) && !subject(run[run.length - 1])) continue
      if (!run.every(inPhrase)) continue
      return run.join(' ')
    }
  }
  return null
}

/**
 * The words a subject may be linked by inside a phrase: the genitive `of` and
 * its article, and nothing else.
 *
 * `topicPhrase` above keeps a run only when every word is a selected term or a
 * predicate that takes the subject (allow/feel/know/deal/happen), because its
 * phrase is read as two content words. This set is the other shape: the
 * question's whole subject is a name in the genitive (`kingdom of heaven`,
 * `word of God`), the link is a function word, and the head alone serves a
 * different sense of itself.
 */
const TOPIC_PHRASE_LINKING_WORDS = new Set(['of', 'the'])

/**
 * The `<head> of [the] <name>` phrase a question states, when both ends are the
 * question's own subject words and every word between them is a linking word.
 *
 * Pure and unmeasured, like `topicPhrase`: it finds the shape and returns it,
 * and the caller asks the corpus whether the phrase prints often enough to be a
 * subject (`gatedLinkingPhrase`). It is only asked when the plan has no phrase,
 * so a run of two adjacent terms (`find rest`, `holy spirit`) still takes the
 * older path; a linking word is required here for the same reason. It is also
 * asked when the plan kept no term at all, with `linkingPhraseTerms` in place
 * of the plan's words.
 *
 * This exists because `the kingdom of heaven` planned the bare head `kingdom`
 * and served eight verses about narrative kingdoms, while the phrase the reader
 * wrote is printed by 32 stored rows. `heaven` cannot be admitted as a
 * collocation qualifier (`TOPIC_COLLOCATION_QUALIFIERS` records the measurement:
 * the ANDed packet is 2 of 8 about the kingdom of heaven, because the Old
 * Testament pairs "kingdoms of the earth" with "heaven and earth"), so the
 * phrase is read as a phrase instead.
 *
 * Exported for the tests, which pin the recognised shapes and the refusals as
 * data rather than leaving them to a packet fixture.
 */
export function topicLinkingPhrase(question: string, terms: readonly string[]): string | null {
  const allowed = new Set(terms)
  const words = topicWords(question).map(normaliseTopicWord)
  for (let size = 4; size >= 2; size -= 1) {
    for (let start = 0; start + size <= words.length; start += 1) {
      const run = words.slice(start, start + size)
      if (!allowed.has(run[0]) || !allowed.has(run[run.length - 1])) continue
      if (!run.some((word) => TOPIC_PHRASE_LINKING_WORDS.has(word))) continue
      if (!run.every((word) => allowed.has(word) || TOPIC_PHRASE_LINKING_WORDS.has(word))) continue
      if (new Set(run.filter((word) => allowed.has(word))).size < 2) continue
      return run.join(' ')
    }
  }
  return null
}

/**
 * The head nouns the linking-phrase arm may read although term selection drops
 * them, because each is dropped for another path's sake.
 *
 * `topicRetrievalTerms` answers "which word names the thing the reader is
 * asking about" for the passage search, and it refuses two of the plainest
 * scriptural head nouns:
 *
 * - `word` and `words` sit in `STOP_WORDS`, the *lexicon* selector's list, so
 *   a lookup ("what does this word mean", "the word for god in Hebrew") does
 *   not search the corpus for the word "word". That is a rule about looking a
 *   word up, not about reading a phrase, and the exact-quote arm already
 *   re-admits the same word for the same reason (`QUOTE_STOP_PASS`).
 * - `son` is three letters, under `isTopicTerm`'s length cut, which exists to
 *   keep function words out. It is neither a light word nor a stop word.
 *
 * The set is consulted by one arm only (`linkingPhraseTerms`) and only when the
 * plan kept no term, so `topicQueries` is untouched by construction. `man` is
 * deliberately absent: `the son of man` stays the truthful miss it was
 * (`TOPIC_COLLOCATION_QUALIFIERS` records the genealogy sweep). `day` and `law`
 * are three letters and are re-admitted by `TOPIC_PHRASE_TAIL_HEADS` instead,
 * on a stricter rule that needs the plan to be the phrase's own name end.
 */
const TOPIC_PHRASE_HEAD_WORDS = new Set(['word', 'words', 'son'])

/**
 * The head nouns the arm may add from the question when the plan kept only the
 * phrase's name end.
 *
 * Not part of `TOPIC_PHRASE_HEAD_WORDS` because the admission question is
 * different. `word`, `words` and `son` are re-admitted for an otherwise empty
 * plan; `day` and `law` are only three letters, and the length cut is right for
 * the general path — `day` alone is a sweep of every narrative day. They are
 * admitted here only through `linkingPhraseTailTerms`, which requires the plan's
 * surviving terms to be exactly the run's name end, so `the day of the Lord`
 * reads its phrase while `the day of Pentecost` (no admitted name end) and a
 * question that keeps the head (`the house of the Lord`) do not move.
 */
const TOPIC_PHRASE_TAIL_HEADS = new Set(['day', 'law'])

/**
 * The words the linking-phrase arm may treat as the question's subject when
 * the plan kept none.
 *
 * The heads above supply the phrase's head noun; `TOPIC_COLLOCATION_QUALIFIERS`
 * supplies its name end, the same measured set the collocation arm gates on.
 * Together they are the `<head> of [the] <name>` shape and nothing else: `the
 * word of God` gives `word` and `god`, `the son of God` gives `son` and `god`.
 *
 * That second set is what keeps `the son of man` a truthful `null` without a
 * second rule: `man` is not a name the collocation arm admits (its own comment
 * records the genealogy sweep that refusal prevents), so the run has one
 * eligible end and `topicLinkingPhrase` refuses it on its two-word rule.
 */
function linkingPhraseTerms(question: string): string[] {
  const words = topicWords(question).map(normaliseTopicWord)
  return [
    ...new Set(
      words.filter(
        (word) => TOPIC_PHRASE_HEAD_WORDS.has(word) || COLLOCATION_QUALIFIERS.has(word),
      ),
    ),
  ]
}

/**
 * The phrase words for a question whose plan kept only the phrase's name end.
 *
 * `the day of the Lord` and `the law of the Lord` each plan `lord`: `day` and
 * `law` are three letters, so `isTopicTerm`'s length cut drops them, and `lord`
 * survives. The plan is therefore non-empty, the empty-plan branch above never
 * asks the linking-phrase arm, and asked with the plan's own term
 * `topicLinkingPhrase` has one eligible end and refuses — so the packet was
 * eight verses that print *lord* in any sense.
 *
 * The reader did write a `<head> of [the] <name>` run whose tail is exactly
 * that surviving term, so the arm may add the head from the question's own
 * wording (`TOPIC_PHRASE_TAIL_HEADS`) and let the floor and gate decide. The
 * rule is structural, not a word list: the plan must be exactly the run's name
 * end and nothing else. `the house of the Lord` plans `house` and `lord`, so
 * the tail is not the whole plan and the collocation arm keeps it; `the day of
 * Pentecost` has no admitted name end; `the son of man` keeps `man` refused.
 * Returns `null` when no run matches, so the caller falls through to the paths
 * it had before.
 */
function linkingPhraseTailTerms(
  question: string,
  planTerms: readonly string[],
): string[] | null {
  if (planTerms.length === 0) return null
  const words = topicWords(question).map(normaliseTopicWord)
  for (let index = 1; index < words.length; index += 1) {
    if (words[index] !== 'of') continue
    const article = words[index + 1] === 'the'
    const name = words[index + (article ? 2 : 1)]
    const head = words[index - 1]
    if (!name || !head) continue
    if (!COLLOCATION_QUALIFIERS.has(name)) continue
    if (!TOPIC_PHRASE_TAIL_HEADS.has(head)) continue
    if (planTerms.length !== 1 || planTerms[0] !== name) continue
    return [...planTerms, head]
  }
  return null
}

/**
 * The queries a topic question is searched with, and the phrase among them (if
 * any). A question that names a word is a lexical question and is left to the
 * word entries — its answer is the entry, and a topical passage would change
 * what the mode is for.
 *
 * The phrase is a preference, not a gate. "find rest" is the collocation
 * Matthew 11:29 prints and is searched first, but a phrase assembled from the
 * question's wording need not appear verbatim in any verse ("allow suffering",
 * "feel anxious"): when it misses, the individual terms are the fallbacks that
 * still reach Scripture. `loadTopicPassage` anchors on the first query that has
 * candidates, so a phrase that hits still wins and a phrase that misses costs
 * reads rather than the whole passage.
 */
interface TopicQueryPlan {
  phrase: string | null
  fallbacks: string[]
  /**
   * True when the question asks how prayer is practised. The plan still
   * searches the folded noun `prayer`, exactly as before; the flag only tells
   * `loadTopicPassage` to add the filtered prayer-verb arm, and
   * `topicScore` to read the practice signal. A question that is not a
   * practice question carries `false` and takes the pre-2026-12-02 path
   * byte-for-byte.
   */
  practice: boolean
  /**
   * True when the question asks whether salvation can be lost, so
   * `loadTopicPassage` adds the filtered assurance arm. The anchor is still
   * `salvation`; the flag adds the promise read and the promise signal only.
   */
  promise: boolean
}

function byLength(a: string, b: string): number {
  return b.length - a.length || a.localeCompare(b)
}

/** A concrete subject noun outranks a noun/verb-ambiguous word; both outrank a light word, which is never a term. */
function topicTermRank(word: string): number {
  return TOPIC_AMBIGUOUS_WORDS.has(word) ? 1 : 2
}

function topicQueryPlan(question: string): TopicQueryPlan {
  if (hasLexicalCue(question))
    return { phrase: null, fallbacks: [], practice: false, promise: false }
  const terms = topicRetrievalTerms(question)
  if (terms.length === 0) return { phrase: null, fallbacks: [], practice: false, promise: false }
  const phrase = topicPhrase(question, terms)
  // The phrase's own words lead the fallbacks because they are the question's
  // emphasised collocation. Among the rest a concrete subject noun leads an
  // ambiguous one ("loves" is kept when it is all there is, but ranks below a
  // noun); longest is the tie-break that put "anxiety" ahead of "deal" and
  // "salvation" ahead of "lose". Light words are gone by this point, so a
  // grammatical verb can never become the anchor or a read at all.
  const phraseWords = new Set(phrase ? phrase.split(' ') : [])
  const ranked = [...terms]
    .sort(
      (a, b) =>
        Number(phraseWords.has(b)) - Number(phraseWords.has(a)) ||
        topicTermRank(b) - topicTermRank(a) ||
        byLength(a, b),
    )
    // The fold is applied after ranking so it cannot change which word of the
    // question is the subject: "grieving the loss of my father" must still
    // search the grief before the father, even though `mourn` is shorter.
    .map((word) => TOPIC_FOLDS[word] ?? word)
  const fallbacks = [...new Set(ranked)].slice(0, TOPIC_QUERY_CAP)
  // "Teach me to pray" ranks `teach` (five letters) above the folded `prayer`
  // (six), so the anchor would be a verb about instruction and the practice arm
  // would have no noun to stand beside. For a practice question the subject is
  // prayer and the other content words are the instruction ("teach", "how",
  // "what"), so the plan searches the folded noun alone. The gate is the
  // practice question itself: no other question's query list moves.
  const practice = isPracticeQuestion(question) && ranked.includes('prayer')
  // "Can a believer lose their salvation?" ranks `believer lose` first and the
  // two-term cap leaves `salvation` out, so the assurance arm's anchor would be
  // a verb phrase. The question names the doctrine, so the subject is known even
  // when the ranking pushes it out; the arm then reads the noun and the filtered
  // promise vocabulary together. A question that does not name salvation ("once
  // saved", "falling away") keeps its own list and gains no arm.
  const promise = isAssuranceQuestion(question) && /\bsalvation\b/i.test(question)
  return {
    phrase,
    // A practice question searches the folded noun alone ("Teach me to pray"
    // otherwise ranks `teach` first); an assurance question that ranks the
    // doctrine out of its two-term list leads with it.
    fallbacks: practice
      ? ['prayer']
      : promise && !fallbacks.includes('salvation')
        ? ['salvation']
        : fallbacks,
    practice,
    promise,
  }
}

export function topicQueries(question: string): string[] {
  const { phrase, fallbacks } = topicQueryPlan(question)
  return phrase ? [phrase, ...fallbacks] : fallbacks
}

/**
 * The exact-quote arm's rarity ceiling: how many stored rows may print a
 * phrase and still let it count as a quotation rather than a topic.
 *
 * Measured 2026-12-08 over `cached_translations` (`ui_language = 'en'`,
 * `translation_style = 'theological'`, `generation_mode = 'auto'`,
 * Postgres `%phrase%` containment): every self-designation a reader quotes is
 * 1–3 rows — `bread of life` 2, `lamb of god` 2, `good shepherd` 2,
 * `light of the world` 3, `resurrection and the life` 1, `true vine` 1,
 * `i am the vine` 1 — while the three ranking guards this arm could collide
 * with are 7, 94 and 269 (`find rest`, `holy spirit`, `burnt offering`), and
 * the control `the vine` is 65. The ceiling is 5 so guards 4-6 cannot fire by
 * construction; it must stay **at or below 6**, because at 7 `find rest` would
 * fire and move guard 4. `tests/services/exact-quote.test.ts` pins the number
 * against those measurements, so raising it fails a test rather than a guard.
 *
 * The comparison is word-boundary containment (`quoteTextContains`), and the
 * counts that matter are word-boundary counts, measured 2026-12-08:
 * `burnt offering` is 269 literal rows but **191** as words (the 78-row
 * difference is `burnt offerings` and other inflections), still far over the
 * ceiling. `son of man` is 204 literal / **193** words; the 11-row difference
 * is `son of Manasseh`. A boundary test alone would let a window of five
 * `Manasseh` rows pass, which is why completeness (`quoteReadIsComplete`) is
 * the other half of the rule.
 */
export const TOPIC_QUOTE_RARITY_CEILING = 5

/**
 * How many qualifying prefixes one question may read before the arm gives up.
 * A phrase over the ceiling may fall back to a shorter run of the same
 * question (guard 5 reads `the holy spirit` and then `holy spirit`), but never
 * to a third+ guess: the arm is a miss path, not a search.
 */
const TOPIC_QUOTE_CANDIDATE_CAP = 3

/**
 * How many rows an exact-quote read may see before it is a page rather than an
 * answer.
 *
 * Both reads use this window: the literal phrase (which needs it because
 * `readStoredVerses` collapses duplicate and quarantined rows *after* the SQL
 * limit, so a small cap can hide a common phrase) and the punctuated
 * pre-filter, which a phrase the corpus punctuates (`Be still, and know that I
 * am God;`, `I am the way, and the truth, and the life`) pays for only when
 * its literal read finds nothing, because the comma makes the literal query
 * match nothing. Measured 2026-12-08 on
 * `cached_translations` (`ui_language = 'en'`, `translation_style =
 * 'theological'`, `generation_mode = 'auto'`, `%query%` containment): the
 * content-run pre-filter matches 7 rows for `be still`, 9 for `all evil`
 * (`money is the root of all evil`), 17 for `way truth`, 35 for `lord
 * shepherd` and 1 for `way truth life` (`I am the way and the truth and the
 * life`). 40 is the first round number above every measured window, is one
 * small request of whole-verse text, and is **not** the rarity bound: the
 * ceiling of 5 is applied to the rows that survive normalisation, so this
 * window can hold 40 rows and still refuse to fire.
 *
 * It is also a **completeness bound**, since 2026-12-08: a read that returns
 * exactly 40 rows may have more rows behind it, so the arm refuses to judge it
 * (`quoteReadIsComplete`). Every measured window above is under 40 and is
 * therefore read whole; a crowded window falls through to ranking rather than
 * certifying an arbitrary first page.
 */
export const TOPIC_QUOTE_PRE_FILTER_CAP = 40

/**
 * The words a quotation may carry without becoming the reader's own sentence.
 *
 * This is the list that lets `the`, `of`, `and`, `I` and `am` sit inside
 * `i am the bread of life` and `the lamb of God`. A word in neither this set
 * nor `STOP_WORDS` is a content word for the arm.
 *
 * `TOPIC_LIGHT_WORDS` is deliberately **not** consulted. `good`, `life` and
 * `world` are light precisely because thousands of verses print them, and they
 * are exactly the words the five reported quotations need; the arm's safety
 * comes from the rarity of the *whole phrase*, not from any single word's
 * weight. Un-lighting them instead would re-open the "eight verses that print
 * *like*" defect that list exists to prevent.
 */
const QUOTE_GLUE = new Set([
  'the', 'of', 'and', 'a', 'an', 'is', 'am', 'i', 'who', 'that', 'which', 'in',
  'to', 'for', 'with', 'your', 'my', 'his', 'her', 'our',
])

/**
 * Stop words that are nevertheless part of a quotation.
 *
 * `STOP_WORDS` is the lexicon selector's list: `word`, `mean`, `hebrew` are not
 * terms to look up, so they must not survive term selection. A quotation still
 * prints them — `the word became flesh` is John 1:14 — and a run that broke on
 * `word` could never reach the verse that carries the reader's own sentence.
 *
 * These words may sit *inside* a run; they cannot qualify a run by themselves,
 * so `the word` and `word` still produce no phrase. They stay out of the
 * pre-filter's content words for the same reason (`exactQuotePreFilter('the
 * word became flesh')` is `became flesh`), which is what a stop word means
 * everywhere else. The list is one word because one is measured: `word` is the
 * only stop word the reported quotations need, and adding another must be
 * justified by a quotation that requires it.
 */
const QUOTE_STOP_PASS = new Set(['word'])

/**
 * Copulas that cannot open a quoted phrase.
 *
 * `i am the vine` is a clause and a quotation; `is the Spirit` is the
 * predicate fragment a question leaves behind when it starts with the
 * interrogative (`what is the Spirit`), so a one-content-word run that opens
 * on a bare copula is rejected.
 */
const QUOTE_LEADING_COPULA = new Set(['is', 'am'])

/**
 * The question's words for the quote arm, lowercased and punctuation-free.
 *
 * Digits are kept as tokens rather than stripped, because a reference must end
 * a run: `Tell me about Romans 8` and `John 1:14` both break at the numeral.
 */
function quoteTokens(question: string): string[] {
  return question
    .toLowerCase()
    .replace(/[’']/g, "'")
    .replace(/[^a-z0-9' ]+/g, ' ')
    .split(/\s+/)
    .map((word) => word.replace(/^'+|'+$/g, ''))
    .filter(Boolean)
}

/** Does the word carry meaning of its own (and so may sit inside a quotation)? */
function isQuoteContentWord(word: string): boolean {
  if (!word || /[0-9]/.test(word)) return false
  if (QUOTE_GLUE.has(word)) return false
  return !STOP_WORDS.has(word)
}

/** The words of a book title, for refusing a run that is only a book's name. */
function bookTitleWords(name: string): string[] {
  return name
    .toLowerCase()
    .replace(/[^a-z ]/g, ' ')
    .split(/\s+/)
    .filter((word) => word && !QUOTE_GLUE.has(word))
}

/**
 * True when the run names a book and nothing else. `Song of Songs` is the one
 * realistic shape (`the lamb of God` and `the bread of life` are phrases), but
 * a bare title is the book-name arm's question and must not be read as a
 * quotation of a verse that happens to print its title.
 */
function isBareBookPhrase(words: readonly string[]): boolean {
  const meaningful = words.filter((word) => !QUOTE_GLUE.has(word)).join(' ')
  if (!meaningful) return false
  return BIBLE_BOOKS.some((book) => bookTitleWords(book.name).join(' ') === meaningful)
}

/**
 * The phrases a question may be quoting, longest first, or `[]` when the
 * question cannot be one.
 *
 * The single most important rule is where a run may **start**: only at the
 * question's first word. A quotation the reader introduces with their own
 * words (`Jesus said I am the vine`) is a sentence about a quotation, and the
 * words before it name a subject this arm does not own, so it keeps the ranked
 * topical path. This is also why `Tell me about Jesus` and `what is the Spirit`
 * yield nothing: their first word is not part of a phrase.
 *
 * A run is kept when it has at least two content words, or at least three
 * words with one content word and no bare copula at the front (so `i am the
 * vine` qualifies while `is the Spirit` does not), and it never contains a
 * numeral or is only a book's name. A stop word that a quotation still prints
 * (`word`) may sit inside the run without counting as content, so
 * `the word became flesh` is a phrase while `the word` is not. A run over the
 * rarity ceiling may fall back to a shorter run of the same question; that is
 * the caller's decision, not this function's, so every qualifying run is
 * returned.
 */
export function exactQuotePhrases(question: string): string[] {
  const tokens = quoteTokens(question)
  const run: string[] = []
  for (const word of tokens) {
    if (!isQuoteContentWord(word) && !QUOTE_GLUE.has(word) && !QUOTE_STOP_PASS.has(word)) break
    run.push(word)
  }
  if (run.length < 2) return []

  const qualifies = (slice: readonly string[]): boolean => {
    const content = slice.filter(isQuoteContentWord)
    if (content.length === 0) return false
    if (content.length >= 2) return true
    return slice.length >= 3 && !QUOTE_LEADING_COPULA.has(slice[0])
  }

  const phrases: string[] = []
  for (let size = run.length; size >= 2; size -= 1) {
    // Only prefixes and suffixes: a phrase a reader quotes begins at its own
    // first word or ends at its own last, and an internal window would drop
    // words off both ends and search a fragment nobody wrote. A trailing or
    // leading glue word is the fallback that matters (`the holy spirit` →
    // `holy spirit`), and it is one of these two shapes.
    for (const slice of [run.slice(0, size), run.slice(run.length - size)]) {
      if (!qualifies(slice)) continue
      if (isBareBookPhrase(slice)) continue
      const phrase = slice.join(' ')
      if (!phrases.includes(phrase)) phrases.push(phrase)
    }
  }
  return phrases
}

/**
 * The comparison form of a quotation and of a stored verse.
 *
 * Lowercase, every run of non-alphanumeric characters collapsed to one space,
 * trimmed — so `Be still, and know that I am God;` becomes
 * `be still and know that i am god` and the question's comma-free wording is
 * found inside it. It folds punctuation and case and nothing else: no stemming,
 * no synonyms, no edit distance, because a paraphrase must not be turned into a
 * match by the comparison itself.
 */
export function normaliseQuoteText(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
}

/**
 * Does the normalised stored text contain the normalised quotation **as
 * words**?
 *
 * Not a bare substring. `son of man` is a substring of `son of Manasseh`, so a
 * plain containment test served 1 Kings 4:13 and 1 Chronicles 7:17 for
 * `the son of man` and told the reader those genealogies print the words they
 * quoted. Padding both sides with a space — the normalised string has single
 * spaces and no leading or trailing one — is the word-boundary test:
 * `(^| )phrase( |$)` on `normaliseQuoteText`'s output.
 *
 * The boundary deliberately refuses an inflected form: `burnt offerings` does
 * **not** contain `burnt offering` here. That is safe because rarity is
 * decided before this comparison can serve anything, and `burnt offering` is
 * **191** word-boundary rows (269 literal), far over the ceiling of 5 — the
 * ceiling, not this comparison, is what refuses a topic. Measured 2026-12-08.
 */
export function quoteTextContains(text: string, wanted: string): boolean {
  if (!wanted) return false
  return ` ${normaliseQuoteText(text)} `.includes(` ${wanted} `)
}

/**
 * True when a read returned fewer rows than it asked for, and so saw every row
 * the query matches.
 *
 * A read that returned exactly its cap is a truncated, **arbitrary** window:
 * Postgres answers an unordered `ilike` read with whichever rows it likes, so
 * five substring hits out of six fetched rows say nothing about the other 198
 * rows in the table. Such a window must never be treated as evidence of
 * rarity. The rule is strict (`<`, not `<=`) because a read at its cap may have
 * more rows behind it; only a read under its cap is complete for that query.
 *
 * This is the second half of the 2026-12-08 defect: `the son of man` read six
 * rows, five of them passed the comparison (two were genealogical `Manasseh`
 * substrings and one was a collapsed duplicate), and the arm called a 204-row
 * phrase rare. Measured: `son of man` is 204 literal rows / 193 word-boundary
 * rows at `ui_language = 'en'`, `translation_style = 'theological'`,
 * `generation_mode = 'auto'`.
 *
 * Both exact-quote reads use the rule with `TOPIC_QUOTE_PRE_FILTER_CAP`: the
 * literal read and the punctuated pre-filter. The literal read's window is
 * wide on purpose. `readStoredVerses` collapses duplicate and quarantined rows
 * after the SQL limit, so a narrow window can answer with fewer rows than it
 * fetched; at 40 rows a 200-row phrase would have to lose 35 rows to look
 * rare. Rare phrases return only the rows they have, so widening the window
 * does not change which rows they return.
 */
export function quoteReadIsComplete(fetched: number, cap: number): boolean {
  return fetched < cap
}

/**
 * The query the arm re-reads when the phrase as the reader typed it finds no
 * stored row.
 *
 * A quotation crosses a comma in the corpus (`Be still, and know`,
 * `I am the way, and the truth, and the life`), and the read is literal, so the
 * punctuation makes the phrase match nothing. The pre-filter drops the glue
 * words — the words a punctuation mark is most often attached to — and returns:
 *
 * - **the longest contiguous run of content words** when one is at least two
 *   words long (`be still and know` → `be still`), because a run is a literal
 *   substring the corpus prints and the narrowest useful query;
 * - **the content words together** when no two are adjacent
 *   (`i am the way and the truth and the life` → `way`, `truth`, `life`,
 *   ANDed), because the verse that prints that clause prints all three and no
 *   adjacent pair;
 * - **nothing** when the phrase carries a single content word
 *   (`i am the vine`), because one content word is a topic rather than a
 *   pre-filter — and that phrase already finds its verse literally.
 *
 * The query only narrows the read. Containment is decided afterwards on the
 * normalised text, so a pre-filter that is broader than the quotation can only
 * cost a row, never admit one, and a phrase the corpus does not print still
 * falls through.
 */
export function exactQuotePreFilter(phrase: string): string | readonly string[] | null {
  const words = phrase.split(' ').filter(Boolean)
  const runs: string[][] = []
  let current: string[] = []
  for (const word of words) {
    if (isQuoteContentWord(word)) {
      current.push(word)
      continue
    }
    if (current.length > 0) runs.push(current)
    current = []
  }
  if (current.length > 0) runs.push(current)

  const longest = runs.reduce<string[]>((best, run) => (run.length > best.length ? run : best), [])
  if (longest.length >= 2) return longest.join(' ')
  const content = words.filter(isQuoteContentWord)
  return content.length >= 2 ? content : null
}

/**
 * True when every subject term the selector kept is one of a curated name's
 * own words, or language about reading a passage. The test runs over the
 * selector's terms, not the raw question, so `good` (a light word) and `son`
 * (three letters) cannot make a name look narrower or wider than it is.
 *
 * This is what keeps a curated arm from swallowing a question that names both
 * a name and another subject: `the good Samaritan and anxiety` keeps
 * `anxiety`, so the lexical path answers it, and `Tell me about Acts and
 * grace` keeps `grace`. It also means a name yields to a word lookup (`What
 * does prodigal mean?`), because `mean` is not a name's word and
 * `hasLexicalCue` refuses the story arm before this point.
 *
 * One implementation, three callers: the story arm, the event arm and the
 * bare-book arm. The frame vocabulary is `STORY_FRAME_WORDS` for all three
 * because it is the same class — language about reading a passage rather than
 * naming a subject — so one edit moves every curated arm together.
 */
function curatedNameCoversQuestion(words: readonly string[], question: string): boolean {
  const nameWords = new Set(words)
  return topicRetrievalTerms(question).every(
    (term) => nameWords.has(term) || STORY_FRAME_WORDS.has(term),
  )
}

/**
 * The story arm's subject gate. It is the shared curated-name test applied to
 * the story's own words; see `curatedNameCoversQuestion`.
 */
function storyCoversQuestion(entry: StoryEntry, question: string): boolean {
  return curatedNameCoversQuestion(entry.words, question)
}

/**
 * A question that names a word to look up, rather than a passage to read.
 *
 * `hasLexicalCue` is the pipeline's existing gate, but it treats every `mean`
 * as a word question: `What does the parable of the prodigal son mean?` is a
 * story question that would be refused by the bare cue. This narrower test
 * names the object a word lookup is about — a word, a number, a language, a
 * gloss — so a strong name survives `mean` while `What does the word prodigal
 * mean?` still goes to the entry. Every curated arm uses it, so `What does the
 * word Romans mean?` stays a lexicon lookup.
 */
const LEXICAL_OBJECT =
  /\b(?:word|words|lexicon|hebrew|greek|aramaic|strong'?s|transliterat\w*|etymolog\w*|gloss|definition|root|trace|track|translate|translation|compare)\b/i

/**
 * A question that asks about a concept, not about the book whose name it
 * happens to print.
 *
 * Measured on `6f83c37`: `psalms for when I am sad`, `what numbers mean in
 * Scripture` and `why are there numbers in the Bible` each selected one term
 * (`psalms`, `numbers`), because the selector drops exactly the words that
 * mark a concept question — `mean` is a light word, `scripture` and `bible`
 * are `TOPIC_LIGHT_WORDS`, and `sad` is under the length cut. The curated-name
 * gate therefore saw a bare title and answered with a chapter pointer, which
 * is a non-sequitur to a question about lament or about numbers as a concept.
 *
 * The frames are enumerated rather than expressed as one broad pattern,
 * because every broader shape has a measured counter-example:
 *
 * - The collection frame (`in Scripture`, `in the Bible`) says the question is
 *   about the canon, so a pointer at one book answers a different question. It
 *   is also the frame `mean`/`meaning` has to sit in: a bare `mean` is the book
 *   question (`What does Romans mean?`), which must stay the pointer, while
 *   `what numbers mean in Scripture` is about the concept. Both word orders are
 *   listed, so `in Scripture, what do the numbers mean` reads the same as the
 *   reported question.
 * - `why are there` asks why a thing exists in the canon at all, so the title
 *   is the word the reader used, not the subject they want read.
 * - `for when I am` and `when I feel` are the reader's own state, the pastoral
 *   arm's territory; the book name is the shelf they reached for, not a request
 *   to be pointed at a chapter.
 *
 * Deliberately absent: a bare `mean` (covered above), a bare `when I am`
 * (`when I am reading Acts` is still about the book), and the generic
 * question frames (`what is`, `tell me about`), which every title question
 * uses. In `bareBookSubject` the list is consulted only after a curated title
 * has matched, so it cannot change a question that names no title. The note
 * chain consults it too (see `conceptQuestion` in `buildStudyPacket`), because
 * a concept question can still have a book detected by its spelling and would
 * otherwise be handed the wide-book pointer or the absent-text sentence.
 */
const CONCEPT_FRAMES: readonly RegExp[] = [
  /\bin\s+(?:the\s+)?(?:scriptures?|bible)\b/i,
  /\bmean(?:s|ing|ings)?\b[^.!?]{0,40}\bin\s+(?:the\s+)?(?:scriptures?|bible)\b/i,
  /\bin\s+(?:the\s+)?(?:scriptures?|bible)\b[^.!?]{0,40}\bmean(?:s|ing|ings)?\b/i,
  /\bwhy\s+(?:are|were)\s+there\b/i,
  /\bfor\s+when\s+i\s+(?:am|'m)\b/i,
  /\bwhen\s+i\s+feel\b/i,
]

/** True when the question asks about a concept the title's word names. */
function asksAboutConcept(question: string): boolean {
  return CONCEPT_FRAMES.some((frame) => frame.test(question))
}

/**
 * The story a question is about, if the whole of its subject is that story.
 *
 * The map lookup is a whole-phrase match on the reader's own wording, so `son`
 * alone never reaches Luke 15 and `samaritan` alone never reaches the parable.
 * The gate above then requires that nothing else in the question names a
 * subject. A word lookup is refused because its answer is the entry: a weak
 * one-word name (`prodigal`) yields to any lexical cue, and any name yields
 * when the question names a lexical object.
 */
function storySubject(question: string): StoryMatch | null {
  const match = matchStoryEntry(question)
  if (!match) return null
  // Two different stories named in one question is not one subject. The
  // selector cannot see this on its own: `son` is dropped for its length, so
  // "the lost sheep and the lost son" leaves only `lost sheep` and would
  // otherwise answer the first story and silently ignore the second.
  const other = matchStoryEntry(question.replace(match.matched, ' '))
  if (other && other.entry.id !== match.entry.id) return null
  if (LEXICAL_OBJECT.test(question)) return null
  if (match.weak && hasLexicalCue(question)) return null
  return storyCoversQuestion(match.entry, question) ? match : null
}

/**
 * The event a question is about, if the whole of its subject is that event.
 *
 * Same gate as a story, and for the same reason: an event name is only the
 * subject when nothing else in the question names one, so `the crucifixion and
 * the resurrection` keeps the lexical packet (`resurrection` is the outside
 * subject) and only `the crucifixion` reaches Luke 23. A word lookup is refused
 * because its answer is the entry. There is no weak cue: unlike `prodigal`,
 * `crucifixion` is a full name for the event and `crucified` is not a name for
 * it, so the noun is the only shape that matches.
 */
function eventSubject(question: string): EventMatch | null {
  const match = matchEventEntry(question)
  if (!match) return null
  // Two events named in one question is not one subject; the gate cannot see
  // it in the terms because each name is a single word the other does not use.
  const other = matchEventEntry(question.replace(match.matched, ' '))
  if (other && other.entry.id !== match.entry.id) return null
  if (LEXICAL_OBJECT.test(question)) return null
  return curatedNameCoversQuestion(match.entry.words, question) ? match : null
}

/** The curated bare book a question names, with the note it should carry. */
interface BareBookMatch {
  entry: BareBookEntry
}

/**
 * The book a question names on its own, if the whole of its subject is that
 * book.
 *
 * This is the gate the lexicon cannot supply. A bare `Acts` is a word the
 * corpus prints 72 times, so the topic plan anchors on it and packs eight
 * verses from other books; the honest answer is the chapter pointer, which is
 * what `Tell me about Genesis` already got by accident. The gate fires only
 * when every selected term is a word of the title or language about reading a
 * passage, so `acts of kindness` keeps `kindness`, `Acts and grace` keeps
 * `grace`, `the acts of the apostles` keeps `apostles`, and `What does the
 * word Romans mean?` stays a lexicon lookup.
 *
 * A chapter named after a single-book title means the book is not bare, and the
 * named-chapter path already owns that question. A collection title (`Kings`)
 * is exempt from that check because the detector cannot turn `Kings 3` into an
 * address at all; the pointer sentence asks for the book as well, which is the
 * honest answer there.
 *
 * The title is matched on the reader's own wording and the gate on the
 * selector's terms, which is the same split `storySubject` uses: a name the
 * question spells out is found even when the selector would drop one of its
 * words (three-letter `job`), and a second subject anywhere in the question
 * keeps the lexical packet.
 *
 * Two frames say the title is not the subject: a word lookup (`LEXICAL_OBJECT`)
 * and a concept question (`asksAboutConcept`, e.g. `psalms for when I am sad`).
 * Both refuse the pointer, because in both the reader used the word and asked
 * about something else.
 */
function bareBookSubject(question: string, context: string): BareBookMatch | null {
  const match = matchBareBookEntry(question) ?? matchBareBookEntry(context)
  if (!match) return null
  // A second curated title is a second subject, not a narrower name.
  const other = matchBareBookEntry(question.replace(match.matched, ' '))
  if (other && other.entry.id !== match.entry.id) return null
  if (LEXICAL_OBJECT.test(question)) return null
  // A concept frame is not a book question: `psalms for when I am sad` and
  // `what numbers mean in Scripture` print a curated title, but the pointer
  // would answer a question the reader did not ask. See `CONCEPT_FRAMES`.
  if (asksAboutConcept(question)) return null
  if (!curatedNameCoversQuestion(match.entry.words, question)) return null
  // A chapter named after a single-book title is the named-chapter question.
  if (match.entry.books.length === 1) {
    const book = BIBLE_BOOKS.find((item) => item.name === match.entry.books[0])
    if (
      book &&
      (mentionedChapters(question, book).length > 0 || mentionedChapters(context, book).length > 0)
    ) {
      return null
    }
  }
  return { entry: match.entry }
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

/**
 * Does a stored verse use the query as a word or phrase?
 *
 * The SQL read is `ilike '%term%'`, so "rest" also returns "restore" and
 * "arrest". A word boundary with the productive English endings keeps the
 * stored inflection ("sufferings", "resting") while dropping the unrelated
 * word that merely contains the letters.
 */
function topicMatcher(query: string): RegExp {
  const words = query.split(/\s+/).filter(Boolean).map(escapeRegExp)
  return new RegExp(`\\b${words.join('\\s+')}(?:s|es|ed|ing|ings)?\\b`, 'i')
}

function referenceBook(reference: string): string {
  const lower = reference.toLowerCase()
  const book = [...BIBLE_BOOKS]
    .sort((a, b) => b.name.length - a.name.length)
    .find((item) => lower.startsWith(`${item.name.toLowerCase()} `))
  return book?.name || reference.split(/\s+\d/)[0] || reference
}

interface TopicRankedHit {
  hit: BibleHit
  score: number
}

/**
 * The speech act a stored verse performs, read from its own wording.
 *
 * A doctrinal or practical question wants the verses that state the norm: an
 * imperative or a "let us" (paraenesis), a wisdom claim ("the love of money is
 * a root"), a promise ("the prayer of faith will save"). It does not want the
 * narrative frame that only reports what someone said or did ("And he said",
 * "Then the LORD appeared ... and said", "it came to pass"), nor a first-person
 * petition ("Hear my prayer", "Save us"), which is the speaker's own request
 * rather than teaching about the subject. The frame is computed from the
 * stored `translation` text alone, so it costs no read and adds no data.
 *
 * The four patterns are deliberately coarse. They are here to stop a report
 * from outranking a norm on a flat lexical tie, not to label a verse for the
 * reader, and a verse that carries two frames keeps the one that says what it
 * chiefly does: a report that quotes an imperative is still a report.
 */
const PETITION_FRAME =
  /\b(?:hear|give ear to|listen to|be attentive to|turn your (?:ear|face) to)\s+(?:my|our|us|me)\b|\b(?:save|help|deliver|answer|have mercy on)\s+(?:us|me|my)\b|\blet your (?:ear|eyes|hand|face)\b|\b(?:may|let) (?:my|our)\b|\boh,? that\b|\bplease,? o (?:lord|god)\b|\bi pray\b|\bgive ear\b|\blisten to the (?:cry|prayer|supplication)\b/

const REPORT_FRAME =
  /\b(?:and|then|but|now|after|when|while|as|behold)\b[^.!?]{0,60}\b(?:said|says|answered|replied|spoke|cried out|asked|told|commanded|declared|went|came|took|rose|returned|fled|found|saw|appeared|happened|came to pass)\b|\bit came to pass\b|\bit happened\b|\bthe word of the lord came\b|\bthus says the lord\b|\bnow the rest of the acts\b/

const PARAENESIS_FRAME =
  /(?:^|[.;:!?,]\s+)(?:and|but|then|now|therefore|so|for|yet|or)?\s*(?:do not|don't|never|let (?:us|him|her|them|each|no one|the)|pray|praying|ask|seek|keep|beware|take heed|consider|remember|give thanks|giving thanks|rejoice|rejoicing|hold fast|stand firm|standing firm|watch|keeping alert|follow|come|take|learn|regard|devote|sing|proclaim|receive|be (?:anxious|content|strong|careful|ready|not|filled)|you shall|you must|we should|we ought|i urge|i exhort)\b/

/**
 * The practice model's own wording, `pray ... in this way / this manner`.
 *
 * The paraenesis reader above keys on a sentence-initial verb. "Therefore, you
 * should pray in this way" puts a subject and modal before the verb, so the
 * line was read as `other` and `topicScore` gave it no frame term at all. On a
 * practice question that erased the cue that separates the model prayer from
 * the instruction verses around it: Matthew 6:5-6:7 collected +14 for
 * paraenesis and +28 for practice, while 6:9 collected +34 and 0. This makes
 * the manner formula read as the instruction it is, without moving any other
 * verse or question.
 */
const PRACTICE_MODEL_FRAME =
  /\bpray(?:ing|s|ed)?\b[^.!?]{0,24}\b(?:in this way|this manner|after this manner)\b/

const ASSERTION_FRAME =
  /\b(?:is|are)\b[^.!?]{0,80}\b(?:root|treasure|snare|better|profit|gain|loss|riches|wealth|life|death|salvation|saved|forgiv\w*|sin|righteous\w*|reward|eternal|guard|guarded|kept|complete|perish|snatch)\b|\b(?:whoever|everyone who|anyone who|the one who|blessed is)\b|\b(?:lover|lovers) of money\b|\bthere is (?:no )?(?:salvation|hope|rest|peace)\b|\b(?:salvation|life|peace|rest) belongs to\b|\b(?:will|shall)\b[^.!?]{0,60}\b(?:never|not|save|guard|keep|give|reward|hear|forgive|complete|raise|perish)\b|\b(?:does|do) not\b[^.!?]{0,60}\b(?:put out|take|charge|extort|lend|steal|lie|murder|commit|oppress|defraud|pervert)\b/

export type DiscourseFrame = 'paraenesis' | 'assertion' | 'petition' | 'report' | 'other'

export function discourseFrame(text: string): DiscourseFrame {
  const lower = text.toLowerCase()
  if (REPORT_FRAME.test(lower)) return 'report'
  if (PETITION_FRAME.test(lower)) return 'petition'
  if (PARAENESIS_FRAME.test(lower) || PRACTICE_MODEL_FRAME.test(lower)) return 'paraenesis'
  if (ASSERTION_FRAME.test(lower)) return 'assertion'
  return 'other'
}

const FRAME_WEIGHT: Record<DiscourseFrame, number> = {
  paraenesis: 14,
  assertion: 12,
  petition: -14,
  report: -14,
  other: 0,
}

/**
 * Does the question ask for a norm or a verdict, rather than for an account of
 * a person or a thing?
 *
 * "How should I pray?", "Can I lose my salvation?" and "What does the Bible
 * say about money?" want the verses that state what is commanded, promised or
 * true. "Tell me about Jesus", "the Holy Spirit" and "burnt offering" want a
 * rounded account of a subject, where a narrative verse is evidence rather than
 * noise, and the gospel-theme reservation in `diversifyTopicHits` is doing the
 * right job. The frame term is applied only to the first kind: a report is
 * weaker evidence for a norm than a norm is, but it is not weaker evidence for
 * an account.
 *
 * The shapes are deliberately narrow and read only the question string. They
 * add no data and no read, and they cannot change which words are searched.
 */
const NORMATIVE_QUESTION =
  /\b(?:how|what) (?:should|must|can|do|ought) (?:i|we)\b|\bcan (?:i|we)\b|\bwhat does the bible (?:say|teach)\b|\bis it (?:a sin|wrong|okay|permissible)\b|\bwhat (?:should|must) (?:i|we) do\b/i

export function isNormativeQuestion(question: string): boolean {
  return NORMATIVE_QUESTION.test(question)
}

/**
 * Does the question ask how prayer is *practised*?
 *
 * This is narrower than `isNormativeQuestion`: "How should I pray?" and
 * "Teach me to pray" want the verses that teach the manner, the frequency and
 * the occasion of prayer, not verses about prayer as a subject ("Tell me about
 * prayer") and not a request that someone pray for someone. The five shapes
 * below are the ones a reader actually types; nothing else takes the practice
 * arm, so every other question — including every recorded guard — reads as it
 * did before.
 */
const PRACTICE_QUESTION =
  /\bhow (?:should|do|can|might|would|ought) (?:i|we|you) pray\b|\bhow to pray\b|\bteach (?:me|us) (?:to|how to) pray\b|\bwhat (?:should|do|can) (?:i|we) pray\b/i

export function isPracticeQuestion(question: string): boolean {
  return PRACTICE_QUESTION.test(question)
}

/**
 * How strongly a verse teaches the practice of prayer, read from its own
 * wording. Three strengths, strongest first:
 *
 * - **model** — the verse gives the manner itself ("pray in this way"), which
 *   is the answer to "how".
 * - **instruction** — the verse teaches when or how to pray ("whenever you
 *   pray, enter your room", "we do not know how to pray", "teach us to pray").
 * - **habit** — the verse marks prayer as a continuing practice ("pray
 *   without ceasing", "praying at all times", "persevering in prayer",
 *   "devote yourselves to prayer").
 *
 * The habit tier requires the frequency word and the prayer word in one
 * clause, so "always" in a greeting ("always in my prayers") is not read as
 * teaching. All three fire only on a verse that names prayer, and a
 * first-person petition or a request for intercession takes nothing (see
 * `INTERCESSION_REQUEST`), because "pray for us" is an instance of prayer, not
 * instruction in it.
 */
const PRACTICE_MODEL = /\b(?:in this way|this manner|after this manner)\b/

const PRACTICE_INSTRUCTION =
  /\bwhen(?:ever)? you pray\b|\bhow to pray\b|\bteach (?:us|me|them|him|her|your disciples) to pray\b|\ball kinds of prayers?\b|\bdo not be anxious about anything\b/

const PRACTICE_HABIT =
  /\bpray(?:ing|s|ed)?\b[^.!?]{0,25}\b(?:without ceasing|at all times|on all occasions|always|continually|constantly|perseveringly|night and day|fervently)\b|\b(?:always|continually|constantly|without ceasing|at all times|on all occasions|persever\w*|devot\w*|continue steadfastly|be constant)\b[^.!?]{0,40}\bpray\w*\b|\b(?:every|all kinds of) pray(?:er|ers)\b/

/**
 * A verse that asks someone else to pray is an intercession request, not
 * teaching on the manner of prayer. The politeness formulae ("I pray you",
 * "we pray, let us", "I beseech") are the same class: the KJV idiom spells
 * like petition and is not prayer at all.
 */
const INTERCESSION_REQUEST =
  /\bpray\w*\s+(?:for|that)\s+(?:us|me|you|him|her|them|those|this|these|all|one another|each other|the)\b|\bask\w*\b[^.!?]{0,30}\bto pray\b|\b(?:i|we)\s+pray\b|\bi\s+beseech\b/

function practiceSignal(lower: string): number {
  if (INTERCESSION_REQUEST.test(lower)) return 0
  if (PRACTICE_MODEL.test(lower)) return 34
  if (PRACTICE_INSTRUCTION.test(lower)) return 28
  if (PRACTICE_HABIT.test(lower)) return 20
  return 0
}

/** Does the stored verse itself teach the practice of prayer? */
function isPracticeVerse(text: string): boolean {
  const lower = text.toLowerCase()
  if (!/\bpray(?:s|ed|ing)?\b/.test(lower)) return false
  return practiceSignal(lower) > 0
}

/**
 * The verb read behind the practice arm. It is the same `readStoredVerses` the
 * anchor uses, and its rows are then filtered by `isPracticeVerse`, so the arm
 * can only add verses that both print the verb and teach the practice. The
 * unfiltered verb arm measured on 2026-12-02 admitted Matthew 26:39,
 * 1 Corinthians 14:13 and "pray for us" commands and dropped Philippians 4:6;
 * the filter is what keeps it from being that sweep.
 */
const PRACTICE_VERB_QUERY = 'pray'

/**
 * Does the question ask whether salvation can be lost?
 *
 * "Can I lose my salvation?" is a question about perseverance, and the verses
 * that answer it are promises that God keeps the believer — John 10:28-29,
 * Philippians 1:6, Romans 8:39, 2 Timothy 1:12, Hebrews 7:25, Ephesians 1:13.
 * None of them prints the noun `salvation`, so the anchor read cannot reach
 * them; the promise arm below is the second filtered read that can. The gate is
 * narrow: a general question about salvation ("What does the Bible say about
 * salvation?") keeps the anchor's ranking exactly.
 */
const ASSURANCE_QUESTION =
  /\bcan (?:i|we|a believer|a christian) lose\b|\blos(?:e|ing|t) (?:my|your|their|our) salvation\b|\bfall(?:ing)? away\b|\bonce saved\b|\beternal security\b|\bassurance of salvation\b/i

export function isAssuranceQuestion(question: string): boolean {
  return ASSURANCE_QUESTION.test(question)
}

/**
 * The assurance formulae the promise arm reads, written as the verses print
 * them. This is the cue vocabulary the task names (`guarded`, `sealed`,
 * `never perish`, `no one will snatch`, `nothing shall separate`, `able to
 * keep`, `able to guard`, `saved to the uttermost`, "he who began a good
 * work"), tightened so a bare mention cannot pass: "he was kept in prison"
 * carries a keeping verb but no promise, and "I have kept the faith" is the
 * believer's act rather than God's keeping. What remains is the divine keeping
 * said in the verse's own words — ten verses in the corpus — and that is the
 * "filtered so it cannot be a bare mentions sweep" requirement.
 */
const PROMISE_ASSURANCE =
  /\bno one (?:will|is able to|can) (?:snatch|pluck) (?:them|us|you|me)\b|\bwill (?:certainly )?never perish\b|\b(?:will|shall) be able to separate us\b|\bnothing (?:shall|will|can) separate us\b|\b(?:guarded|kept) by the power of god\b|\bsealed with the (?:holy )?spirit\b|\bsealed (?:us )?for the day of redemption\b|\bable to guard\b|\bable to keep (?:you|us|them)\b|\bable to save (?:completely|to the uttermost)\b|\bsaved to the uttermost\b|\b(?:began|begun) a good work\b|\b(?:firm|steadfast) to the end\b/

/** The words the promise read ORs together; the assurance test above filters them. */
const PROMISE_QUERY_TERMS = [
  'snatch',
  'never perish',
  'separate',
  'guarded',
  'kept',
  'sealed',
  'able to guard',
  'able to keep',
  'able to save',
  'saved to the uttermost',
  'began a good work',
  'good work',
  'firm to the end',
  'eternal life',
] as const

const PROMISE_WEIGHT = 30

function promiseSignal(lower: string): number {
  return PROMISE_ASSURANCE.test(lower) ? PROMISE_WEIGHT : 0
}

/**
 * A promise that God keeps or guards the believer. It is the strongest form of
 * the assertion frame for a question about losing salvation, and it is narrow
 * on purpose: a keeping verb must sit beside salvation, faith or redemption, so
 * it cannot float a narrative report ("he was kept in prison").
 */
const KEEPING_PROMISE =
  /\b(?:guard\w*|kept|keeps|preserv\w*|seal\w*|secur\w*)\b[^.!?]{0,80}\b(?:salvation|faith|redemption|eternal life)\b|\b(?:salvation|faith)\b[^.!?]{0,80}\b(?:guarded|kept|preserved|sealed)\b/

/**
 * A verse that names the subject only as the currency of a purchase teaches
 * nothing about the subject. "Buy the field for money", "bought with your
 * money" and "exchange it for money" are all incidentally about money; the
 * transaction is what the line is doing. The anchor is interpolated so the same
 * test works for any topic noun, and it is only used on the normative path.
 */
const TRANSACTION_VERB =
  /\b(?:buy|buys|bought|sell|sells|selling|sold|purchase\w*|exchange\w*|pay|paid|weigh\w*|acquire\w*)\b[^.!?]{0,30}\b(?:with|for|by)\b[^.!?]{0,20}\b/

/**
 * A verse that handles the subject as an object ("put ... his money in his
 * sack") is a scene, not a statement about it, even when the scene is written
 * as an imperative. This is the narrow handling-verb half of the transaction
 * test; it does not touch "lend", "charge" or "extort", which are the moral
 * verbs the question is asking about.
 */
const HANDLING_VERB =
  /\b(?:put|place|placed|laid|lay|sew|sewed|bind|bound|tie|tied)\b[^.!?]{0,70}\b/

/**
 * How much a pastor would want this verse for this topic.
 *
 * The bands are coarse and additive; coverage dominates them all. Within the
 * verses that contain the topic, a stated norm or claim outranks a report of
 * an event or a first-person petition, and a verse that opens with the subject
 * or carries the passion/incarnation belongs above an epistolary greeting or a
 * genealogy line. "What the text says" then has something to say.
 *
 * `framed` is on only for a normative question (see `isNormativeQuestion`);
 * without it the score is exactly the pre-2026-12-02 score, so a subject
 * lookup's packet does not move.
 */
export interface TopicIntent {
  /** The question asks how prayer is practised (see `isPracticeQuestion`). */
  practice?: boolean
  /** The question asks whether salvation can be lost (see `isAssuranceQuestion`). */
  promise?: boolean
}

export function topicScore(
  text: string,
  matchedWeight: number,
  anchor: string,
  framed = false,
  intent: TopicIntent = {},
): number {
  const lower = text.toLowerCase()
  let score = matchedWeight * 100
  const at = lower.search(topicMatcher(anchor))
  if (at >= 0 && at < 60) score += 8
  if (/\b(?:said|says|saying|answered|taught|teaching|asked|called|cried|proclaim\w*|commanded|told|spoke|speaks)\b/.test(lower)) {
    score += 5
  }
  if (/\b(?:crucified|cross)\b/.test(lower)) score += 12
  else if (/\b(?:died|death|buried|suffered)\b/.test(lower)) score += 4
  if (/\b(?:died for (?:our|the) sins|died and rose|third day|rose again|risen from the dead)\b/.test(lower)) {
    score += 10
  }
  if (/\b(?:risen|rose|raised|resurrect\w*|tomb|appeared)\b/.test(lower)) score += 8
  if (
    /\b(?:born(?! again)|manger|virgin|bethlehem|became flesh|come in the flesh|incarnat\w*|bear a son|gave birth)\b/.test(
      lower,
    )
  ) {
    score += 6
  }
  // A confession test ("every spirit that does not confess ... has come in the
  // flesh") is about testing teaching, not about the birth; it is not the
  // passage a first answer about the person should open with.
  if (/\b(?:does not confess|do not confess|antichrist)\b/.test(lower)) score -= 12
  if (framed) {
    const frame = discourseFrame(text)
    score += FRAME_WEIGHT[frame]
    if (frame === 'assertion' && KEEPING_PROMISE.test(lower)) score += 10
    const escaped = escapeRegExp(anchor)
    if (new RegExp(`${TRANSACTION_VERB.source}${escaped}`, 'i').test(lower)) score -= 14
    if (new RegExp(`${HANDLING_VERB.source}${escaped}`, 'i').test(lower)) score -= 14
    // "money bag" names the container, not the subject; a compound of the
    // anchor with an object noun is an incidental possession, not teaching.
    if (new RegExp(`\\b${escaped}\\s+(?:bag|box|chest|purse|belt|pouch)\\b`, 'i').test(lower)) {
      score -= 14
    }
  }
  if (text.length >= 100) score += 3
  // The practice frame is a sibling signal, not a fifth `discourseFrame`: it is
  // read only when the question asks how prayer is practised (`intent.practice`),
  // and it is what separates teaching on the manner, occasion and habit of
  // prayer from an intercession command or a first-person petition. It is added
  // outside the `framed` block because "How do I pray?" is a practice question
  // even though `isNormativeQuestion` already reads it as a norm; the gate is
  // the practice intent itself, so no lookup gains it.
  if (intent.practice) score += practiceSignal(lower)
  // The promise arm's counterpart: a verse that states a divine keeping promise
  // is the answer to "can I lose my salvation?", and the frame alone cannot
  // separate it from a doxology that merely prints the noun. Gated on the
  // assurance question, so no other question's ranking moves.
  if (intent.promise) score += promiseSignal(lower)
  // An epistolary greeting names the Lord but says nothing about him.
  if (/^\s*(?:paul|peter|james|jude|john|to the church|grace to you|may grace|from god our father)\b/i.test(text)) {
    score -= 18
  }
  if (/\bgrace to you and peace\b/i.test(text)) score -= 12
  // A genealogy line is about ancestry, not about the person's life or
  // teaching, unless the question itself is genealogical (it is not here).
  if (/\b(?:begot|begat|genealogy)\b/i.test(text) || /\b(?:father|mother) of [A-Z][a-z]/.test(text)) {
    score -= 18
  }
  return score
}

type TopicTheme = 'incarnation' | 'resurrection' | 'passion' | 'teaching' | 'other'

/**
 * The one pastoral theme a verse chiefly carries, in the order a reply about a
 * person needs them. A verse that says "Jesus ... born" is an incarnation
 * verse before it is a teaching verse; the point is only to make sure each
 * theme that answered gets a slot, not to label the verse for the reader.
 */
export function topicTheme(text: string): TopicTheme {
  const lower = text.toLowerCase()
  if (
    /\b(?:born(?! again)|manger|virgin|bethlehem|became flesh|come in the flesh|incarnat\w*|bear a son|gave birth)\b/.test(
      lower,
    )
  ) {
    return 'incarnation'
  }
  if (/\b(?:risen|rose|raised|resurrect\w*|tomb|third day|appeared)\b/.test(lower)) return 'resurrection'
  if (/\b(?:crucified|cross|died|death|buried|suffered)\b/.test(lower)) return 'passion'
  if (/\b(?:said|says|saying|answered|taught|teaching|asked|called|cried|proclaim\w*|commanded|told|spoke|speaks)\b/.test(lower)) {
    return 'teaching'
  }
  return 'other'
}

/**
 * The pastoral selection: one verse from each theme that answered before any
 * theme's second verse, and within a theme one from each book before a book's
 * second.
 *
 * A plain score sort over the whole set is what surfaced eight resurrection
 * verses for "Tell me about Jesus" and nothing about his birth, teaching or
 * death; a plain book round-robin filled the slots but let one theme dominate.
 * Two rounds of diversity — theme first, then book — keep the passage a
 * rounded account of the person while still preferring the best-ranked verse
 * in each bucket.
 *
 * A theme is a tie-break, not a reservation. A flat lexical score used to give
 * the teaching stream a slot for a bare report ("And he said ...") while a
 * stated norm or claim sat further up the same list; the margin below says a
 * theme may take its turn only while its best remaining verse is still close
 * to the packet's best. Anything the reservation does not reach is filled by
 * score afterwards, so the passage is never shorter than it was.
 */
const THEME_MARGIN = 8
/**
 * A later slot (not a theme's reserved first verse) may bring the packet to at
 * most this many verses from one chapter. "How should I pray?" used to spend
 * five of eight slots on Matthew 6 once the practice arm raised the whole
 * block; two keeps the block's best pair and gives the other books their turns.
 */
const CHAPTER_CAP = 2

export function diversifyTopicHits(
  ranked: readonly TopicRankedHit[],
  cap: number,
  framed = false,
): TopicRankedHit[] {
  const THEME_ORDER: readonly TopicTheme[] = [
    'incarnation',
    'teaching',
    'passion',
    'resurrection',
    'other',
  ]
  const themes = new Map<TopicTheme, TopicRankedHit[]>()
  for (const item of ranked) {
    const theme = topicTheme(item.hit.text)
    const bucket = themes.get(theme)
    if (bucket) bucket.push(item)
    else themes.set(theme, [item])
  }

  const picked: TopicRankedHit[] = []
  const usedBooks = new Set<string>()
  const used = new Set<TopicRankedHit>()
  // Breadth cap. The theme reservation keeps a theme's first verse whatever
  // chapter it sits in; every later slot stops after two verses from one
  // chapter. That is the soft part: the escape passes below fill from the same
  // ranking with the cap off, so a packet is never shortened and a theme never
  // loses the verse its turn reserved.
  const chapterCounts = new Map<string, number>()
  const reservedThemes = new Set<TopicTheme>()
  const chapterOf = (item: TopicRankedHit): string => {
    const parsed = normaliseReference(item.hit.reference)
    return parsed ? `${parsed.book} ${parsed.chapter}` : referenceBook(item.hit.reference)
  }
  const underChapterCap = (item: TopicRankedHit): boolean =>
    (chapterCounts.get(chapterOf(item)) ?? 0) < CHAPTER_CAP
  const take = (item: TopicRankedHit) => {
    const chapter = chapterOf(item)
    used.add(item)
    usedBooks.add(referenceBook(item.hit.reference))
    chapterCounts.set(chapter, (chapterCounts.get(chapter) ?? 0) + 1)
    picked.push(item)
  }
  // One stream per theme, each already in score order. Within a stream, prefer
  // the highest-ranked verse from a book not yet used, then fall back to the
  // stream's head, so two themes cannot both spend their turn on one book.
  const streams = THEME_ORDER.map((theme) => ({ theme, items: themes.get(theme) ?? [] }))
  const topScore = ranked[0]?.score ?? 0
  const competitive = framed
    ? (item: TopicRankedHit) => item.score >= topScore - THEME_MARGIN
    : () => true
  // Round zero is the four themes a gospel account is made of; "other" joins
  // only after each of them has had its turn, so a greeting or a bare mention
  // cannot take the slot that belongs to the teaching. That reservation only
  // makes sense when one of the four themes answered competitively: a topic
  // whose every candidate is "other" ("grieving", Jeremiah 31:18 and Matthew
  // 19:22) used to skip round zero, add nothing, and return an empty passage
  // whose note said none of the verses contained the word they had just
  // matched.
  const themed = framed
    ? streams.some((stream) => stream.theme !== 'other' && stream.items.some(competitive))
    : streams.some((stream) => stream.theme !== 'other' && stream.items.length > 0)
  let round = themed ? 0 : 1
  while (picked.length < cap) {
    let added = false
    for (const stream of streams) {
      if (round === 0 && stream.theme === 'other') continue
      // A theme's first successful pick is its reservation and is exempt from
      // the chapter cap; the theme's later turns are not.
      const reserved = !reservedThemes.has(stream.theme)
      const available = stream.items.filter(
        (item) =>
          !used.has(item) && competitive(item) && (reserved || underChapterCap(item)),
      )
      const next = available[0]
      if (!next) continue
      const freshBook = available.find(
        (item) => !usedBooks.has(referenceBook(item.hit.reference)),
      )
      take(freshBook || next)
      reservedThemes.add(stream.theme)
      added = true
      if (picked.length >= cap) break
    }
    if (!added) break
    round += 1
  }
  if (framed) {
    // Fill what the reservation did not reach, best first, still preferring a
    // book the passage has not used. Without this a question whose themes are
    // all far below the top would return a short passage for no reader-visible
    // reason.
    const fill = (freshOnly: boolean, obeyCap: boolean) => {
      for (const item of ranked) {
        if (picked.length >= cap) return
        if (used.has(item)) continue
        if (obeyCap && !underChapterCap(item)) continue
        const book = referenceBook(item.hit.reference)
        if (freshOnly && usedBooks.has(book)) continue
        take(item)
      }
    }
    fill(true, true)
    fill(false, true)
    // The cap is soft: if two-per-chapter left the packet short of `cap`, the
    // same ranking fills the rest with the cap off rather than return fewer
    // verses than before.
    fill(true, false)
    fill(false, false)
  }
  // The loop above stops when the cap blocks every remaining stream. A subject
  // lookup is not framed, so it has no fill pass of its own; this one escape
  // keeps the cap soft for both paths and returns a short packet only when the
  // ranking itself is shorter than `cap`.
  if (picked.length < cap) {
    for (const item of ranked) {
      if (picked.length >= cap) break
      if (used.has(item)) continue
      take(item)
    }
  }
  return picked.slice(0, cap)
}

interface TopicEditionRead {
  hits: BibleHit[]
  aivFallbackVerses: string[]
  versions: string[]
  verseVersions: PassageVerseVersion[]
}

interface TopicPassage {
  /** The provisional AIV passage; replaced once the edition read settles. */
  passage: StudyPacketPassage
  note: string
  hits: BibleHit[]
  chapters: Array<{ book: string; chapter: number }>
  /**
   * The passage reference when it is not the semicolon-joined verse list. The
   * story arm uses its contiguous range (`Luke 15:11-32`), because that is the
   * passage the reader asked for and the one a chip should name; the text
   * still carries each verse's own reference. Undefined on every other path,
   * so their packet is byte-identical.
   */
  reference?: string
  /**
   * The question the lexicon slice should rank against, when it is not the
   * reader's wording. The story arm removes the story name: `prodigal` is not
   * a Greek or Hebrew word to gloss, and leaving it in would let an English
   * gloss turn the slice into an unrelated entry. Undefined on every other
   * path, so their slice is byte-identical.
   */
  lexiconQuestion?: string
  /**
   * Started as soon as the ranking has chosen the eight references, so the
   * provider round overlaps the lexicon and cross-reference work below instead
   * of running after it. `null` on an AIV packet, which makes no second read.
   */
  edition: Promise<TopicEditionRead> | null
}

/**
 * Re-reading a topic packet's eight verses in the reader's edition is a second
 * round of reads after the AIV ranking has already chosen the references. It is
 * one provider round: the ESV API accepts the eight references in one request,
 * and a public-domain edition reads through one memoised chapter document per
 * chapter. Eight seconds is the same ceiling a named passage gives its single
 * verse: a warm round answers in about a quarter-second, a cold or loaded ESV
 * round can take three or four, and a provider that truly fails still costs the
 * reply an edition rather than the whole packet.
 */
const TOPIC_VERSION_READ_MS = 8000

/**
 * Whether a provider's answer is the edition that was asked for.
 *
 * `getVerse` may answer with a marked stand-in (`KJV*`, `NASB*`) or with plain
 * WEB when an ESV request fails. Only the marked stand-in the edition table
 * documents is accepted; a silent swap is treated as a failed re-read so the
 * AIV text is shown and marked rather than a different edition's wording being
 * labelled as the reader's choice.
 */
function isRequestedEdition(returned: string, requested: string): boolean {
  return namesRequestedEdition(returned, requested)
}

/**
 * The missing-verse policy, in one place: a reference the chosen edition
 * cannot supply keeps its AIV text and is named in `aivFallbackVerses`.
 *
 * The alternative — dropping the verse and backfilling from the ranking —
 * would change the reference list the ten guards pin, so it is rejected. The
 * displayed text is never relabelled: a fallback verse is AIV, and the packet
 * says so for that verse, not in prose.
 *
 * The reads are one provider round: ESV answers the eight references in one
 * request, and for the public-domain editions `getVerse` already resolves
 * through the memoised chapter document, so eight verse reads cost the same one
 * request per chapter the named-passage path pays.
 */
async function readTopicHitsInEdition(
  bible: BibleDataService,
  hits: readonly BibleHit[],
  version: string,
  deadline: number,
): Promise<{
  hits: BibleHit[]
  aivFallbackVerses: string[]
  versions: string[]
  verseVersions: PassageVerseVersion[]
}> {
  const cap = Math.min(TOPIC_VERSION_READ_MS, deadline - Date.now())
  if (cap <= 0) {
    return {
      hits: hits.map((hit) => ({ ...hit })),
      aivFallbackVerses: hits.map((hit) => hit.reference),
      versions: [],
      verseVersions: hits.map((hit) => ({
        reference: hit.reference,
        version: 'AIV',
        fallback: true,
      })),
    }
  }

  // One provider round for the whole set. ESV answers all eight references in
  // one request; a public-domain edition reads through the same memoised
  // chapter document the named passage uses. A timed-out or short answer
  // leaves `answers` null and every verse takes the AIV fallback.
  const answers = await withTimeout(
    bible.getVerses(hits.map((hit) => hit.reference), version),
    cap,
    null,
  )

  const results = hits.map((hit, index) => {
    const verse = answers?.[index] ?? null
    const text =
      isUsableVerse(verse) && isRequestedEdition(verse.version || '', version)
        ? verse.text
            .replace(/\s+/g, ' ')
            .replace(/^\s*\[\d+\]\s*/, '')
            .trim()
        : ''
    return { hit, text, version: text ? (verse?.version || version) : '' }
  })

  const aivFallbackVerses: string[] = []
  const versions: string[] = []
  const verseVersions: PassageVerseVersion[] = []
  const displayed = results.map(({ hit, text, version: shownVersion }) => {
    if (!text) {
      aivFallbackVerses.push(hit.reference)
      verseVersions.push({ reference: hit.reference, version: 'AIV', fallback: true })
      return hit
    }
    versions.push(shownVersion)
    verseVersions.push({ reference: hit.reference, version: shownVersion, fallback: false })
    return { reference: hit.reference, text }
  })
  return { hits: displayed, aivFallbackVerses, versions, verseVersions }
}

/**
 * The pastoral arm's hits, in the curated order.
 *
 * The index is a list of references, so the order is the pastoral order and the
 * read's own order is discarded. A reference the read did not return is simply
 * absent: the arm never invents a verse and never re-orders around a missing
 * one.
 */
function pastoralHits(
  verses: readonly PastoralVerse[],
  read: readonly StoredVerseHit[] | null,
): BibleHit[] {
  if (!read || read.length === 0) return []
  const byReference = new Map(read.map((hit) => [hit.reference, hit]))
  const ordered: BibleHit[] = []
  for (const verse of verses) {
    const hit = byReference.get(verse.reference)
    if (hit) ordered.push({ reference: hit.reference, text: hit.text })
  }
  return ordered
}

/**
 * The curated packet for one or two matched themes.
 *
 * The cue arm and the classifier arm both call this, so there is exactly one
 * packing path: one batched by-reference read, the curated order, the same
 * edition re-read, the same note shape. A failed or empty read returns `null`
 * and the caller keeps today's path.
 */
async function pastoralTopicPassage(
  themes: readonly PastoralTheme[],
  version: string,
  bible: BibleDataService,
  deadline: number,
): Promise<TopicPassage | null> {
  if (themes.length === 0) return null
  const selection = pastoralSelection(themes)
  const read = await withBudget<StoredVerseHit[] | null>(
    readStoredVersesByReference(selection.map((verse) => verse.reference)),
    deadline,
    LOOKUP_MS,
    null,
  )
  const hits = pastoralHits(selection, read.value)
  if (hits.length === 0) return null
  return {
    passage: packTopicPassage(hits, null),
    note: pastoralNote(themes),
    hits,
    chapters: chaptersInHits(hits.slice(0, TOPIC_CONTEXT_CHAPTERS)),
    // The same edition round the lexical path uses, on the same deadline
    // policy, so an ESV reader sees ESV and a verse the edition cannot supply
    // is marked per verse rather than relabelled.
    edition:
      version === 'AIV'
        ? null
        : readTopicHitsInEdition(bible, hits, version, Date.now() + TOPIC_VERSION_READ_MS),
  }
}

/** A curated verse range inside one chapter, as the story and event indexes state it. */
interface CuratedRange {
  book: string
  chapter: number
  from: number
  to: number
  /** The reference as the packet prints it, e.g. `Luke 23:33-49`. */
  reference: string
  /** The reader-facing packet note; never model guidance. */
  note: string
}

/**
 * The story arm: the curated range for a story the reader named.
 *
 * The range is read through the same chapter path the named-chapter packet
 * uses (`getChapterRead`, which is the reader page's own assembler), so a
 * story inside one chapter is one continuous passage and every verse is the
 * stored AIV text rather than a second retrieval. A range the corpus cannot
 * print whole — any verse missing, duplicated or blank — returns `null` and
 * the caller keeps the lexical answer, so the arm can never show a gap as the
 * story. The range is under the 3,500-character verse cap for every entry the
 * verification script accepts, so `packTopicPassage` carries all of it.
 *
 * The edition re-read is the same round the lexical path uses: the AIV range
 * is displayed as AIV, and an ESV or public-domain reader sees the chosen
 * edition per verse with the AIV fallback named rather than relabelled. An
 * AIV packet makes no second read.
 *
 * The event arm reads through the same function because its rules are the
 * same: one continuous range inside one chapter, served whole or not at all.
 */
async function storyTopicPassage(
  match: StoryMatch,
  version: string,
  bible: BibleDataService,
  deadline: number,
): Promise<TopicPassage | null> {
  const story = match.entry
  return curatedRangePassage(
    {
      book: story.book,
      chapter: story.chapter,
      from: story.from,
      to: story.to,
      reference: storyReference(story),
      note: storyNote(story),
    },
    version,
    bible,
    deadline,
  )
}

/** The event arm: the curated telling of an event the reader named. */
async function eventTopicPassage(
  match: EventMatch,
  version: string,
  bible: BibleDataService,
  deadline: number,
): Promise<TopicPassage | null> {
  const event = match.entry
  return curatedRangePassage(
    {
      book: event.book,
      chapter: event.chapter,
      from: event.from,
      to: event.to,
      reference: eventReference(event),
      note: eventNote(event),
    },
    version,
    bible,
    deadline,
  )
}

async function curatedRangePassage(
  range: CuratedRange,
  version: string,
  bible: BibleDataService,
  deadline: number,
): Promise<TopicPassage | null> {
  const load = await withBudget<ChapterLoad | null>(
    chapterVerses(bible, range.book, range.chapter, 'AIV'),
    deadline,
    LOOKUP_MS,
    null,
  )
  if (!load.value) return null

  // `getChapterRead` names the verses it cannot print; a curated range is
  // served whole or not at all, so a range that includes one of them is
  // refused rather than shortened. `chapterVerses` already drops a missing
  // verse from `hits`; the duplicate is present but is another verse's text,
  // which would be a false reading of this range.
  const blocked = new Set([
    ...load.value.missing,
    ...load.value.duplicates.map((item) => item.verse),
  ])
  const byVerse = new Map(load.value.hits.map((hit) => [hit.reference, hit]))
  const hits: BibleHit[] = []
  for (let verse = range.from; verse <= range.to; verse += 1) {
    if (blocked.has(verse)) return null
    const hit = byVerse.get(`${range.book} ${range.chapter}:${verse}`)
    if (!hit) return null
    hits.push(hit)
  }
  if (hits.length === 0) return null

  return {
    passage: packTopicPassage(hits, null, range.reference),
    note: range.note,
    hits,
    chapters: [{ book: range.book, chapter: range.chapter }],
    reference: range.reference,
    // These arms fire only when the subject is the name itself, so no word in
    // the question is a Greek or Hebrew word to gloss. An empty ranking
    // question leaves the slice as the chapter's own vocabulary.
    lexiconQuestion: '',
    edition:
      version === 'AIV'
        ? null
        : readTopicHitsInEdition(bible, hits, version, Date.now() + TOPIC_VERSION_READ_MS),
  }
}

/**
 * The classifier arm: one bounded completion, then the curated packet.
 *
 * Fail-open at every step. No key, a failed or timed-out call, a malformed
 * reply, an unknown label, `none`, or an empty curated read all return `null`,
 * and the caller returns the lexical answer exactly as it would have.
 */
async function classifierTopicPassage(
  question: string,
  version: string,
  bible: BibleDataService,
  deadline: number,
  candidates: number,
): Promise<TopicPassage | null> {
  if (!shouldRunClassifierArm(question, candidates)) return null
  const theme = await withBudget<PastoralTheme | null>(
    classifyPastoralTheme(question),
    deadline,
    CLASSIFIER_TIMEOUT_MS,
    null,
  )
  // Stderr, under the existing `TOPIC_DEBUG` switch only: the label is
  // measurement, never reader-visible, and the question text is not printed.
  if (process.env.TOPIC_DEBUG)
    console.error('TOPIC_DEBUG', JSON.stringify({ classifier: true, candidates, label: theme.value?.id ?? null }))
  if (!theme.value) return null
  return pastoralTopicPassage([theme.value], version, bible, deadline)
}

/**
 * The semantic arm's note. It is reader-facing furniture, not model guidance:
 * the arm has no word or theme to name, so it says what the reader gave it.
 * `components/study-chat.tsx` suppresses every `These are the verses in ` note
 * from the reply and `lib/services/study-interpretation.ts` turns it into the
 * `Reading about …` chip.
 */
const SEMANTIC_TOPIC_NOTE = 'These are the verses in Scripture chosen for your situation.'

/**
 * The candidate count above which a lexical packet is a mentions sweep.
 *
 * Measured, not chosen for roundness. `I am up against a wall` anchors on
 * `against` and merges 1,017 candidates; `I keep hitting a brick wall` anchors
 * on `brick` and merges 14. The first packet is a list of verses that happen to
 * print a common word, the second a list of verses about bricks. A row count of
 * 1,000 is 3.2 % of the 31,228 stored AIV verses: a term this common is a
 * concordance listing, not a topical index, and the packet it produces is the
 * failure the semantic arm can correct without pretending the lexical plan said
 * something it did not.
 *
 * The band is the second measured value, not the first. 600 was tried first and
 * reverted: it moves a §12 negative control (`I am reading about the fall of
 * Jerusalem` merges 766) and does not preserve the battery. 1,000 sits 1.31×
 * above the highest first-person negative control (766) and 1.02× below the two
 * measured wall idioms (1,017 / 1,021), all in the audit's candidate table. The
 * margin is asymmetric on purpose: the counts move a few percent between runs
 * because the reads are deadline-bounded, and a dip can only make the arm skip a
 * question (fail-open), never make it fire on a control.
 *
 * An empty pool is deliberately NOT in the band. It was measured and refused:
 * `I am grateful` merges nothing, and the arm replaced "no passage" with eight
 * thanksgiving verses — a benign reading, but a §12 control that must not move.
 */
export const SEMANTIC_SWEEP_CANDIDATES = 1000

/**
 * True when the residual arm may replace a packet.
 *
 * Three gates, in order of cost: the key must exist (so a keyless deployment
 * never pays for any of this), the question must be the reader's own experience
 * by the pastoral arm's own shape test (so a teaching question about suffering
 * is left alone), and the lexical plan must have produced a mentions sweep (so
 * every packet that works today is untouched). The caller also requires the
 * nearest stored verse to clear `SEMANTIC_FLOOR`.
 */
export function shouldRunSemanticArm(question: string, candidates: number): boolean {
  if (!semanticArmEnabled()) return false
  if (hasLexicalCue(question)) return false
  if (!isReaderExperience(question)) return false
  return candidates > SEMANTIC_SWEEP_CANDIDATES
}

/**
 * The lexical pool below which today's packet is not a reading, measured.
 *
 * A topic packet aims for eight verses, so a pool of zero is today's worst
 * answer (no passage at all) and a pool of one to three is a stub. The cut is
 * three, and the measured gap is what makes it safe: across the 47 pinned
 * questions the smallest pool that still produces a packet is **four** (`I am a
 * pastor preparing a sermon`), six for `I am studying Romans` and `What does
 * the Bible say about anxiety?`, and seven for `How can I find rest?`. The
 * residual paraphrases this arm exists for sit at **zero** (`I am at the end of
 * my tether`, `I am out of options`, `I am suffocating`, `I am done`, `I am in
 * a bad way`), and the three pinned questions that do land in [0, 3] —
 * `My friend is struggling` (two), `I am writing about broken pottery` (one)
 * and `Explain the doctrine of justification by faith` (three) — are refused by
 * the shape gates in `shouldRunClassifierArm`, not by the cut. Three is chosen
 * as the narrowest band that still covers a stub packet without touching the
 * smallest pinned packet.
 */
export const CLASSIFIER_THIN_CANDIDATES = 3

/**
 * The lexical pool above which today's packet is a mentions sweep, measured.
 *
 * The embedding arm's own gate is 1,000; the classifier can afford to be wider
 * because it decides the class instead of using the count as a proxy. The
 * measured band on 2026-12-04: the largest pool among all 47 pinned questions
 * is **766** (`I am reading about the fall of Jerusalem`) and the smallest
 * residual paraphrase above it is **917** (`I feel like I am disappearing`),
 * with `I feel like I'm sinking` at 941 and the two wall idioms at 1,043/1,045.
 * 900 sits 17 % above the pinned maximum and 2 % below the nearest residual, so
 * a ±4 % drift in the deadline-bounded reads cannot move a pinned question into
 * the band. The count only saves a provider call; the classifier's `none` is
 * what protects the packet, so a drift that did cross would still return the
 * same packet.
 */
export const CLASSIFIER_SWEEP_CANDIDATES = 900

/**
 * The two ranking guards, absent by construction exactly as they are from every
 * cue list. `I feel anxious all the time` and `Why does God allow suffering in
 * the world?` are the two questions the pastoral index must never route, and
 * the classifier was measured to label the first `panic` — so it is excluded
 * here too, rather than trusted to say `none`.
 */
const CLASSIFIER_EXCLUDED = /\b(?:anxious|anxiety|suffer\w*)\b/i

/**
 * The text-and-task classes, refused structurally.
 *
 * These are the questions a first-person pronoun does not make a distress
 * disclosure: `I am writing about broken pottery` (one candidate) and
 * `I am researching drowning in ancient literature` (none) both land in the
 * thin band, and `We are singing Psalm 23` names a text. The prompt also says
 * `none` for them, and this regex is the belt to that braces: two of the pinned
 * battery's §12 controls sit in the thin band, so the gate must keep them out
 * by construction rather than by trusting the model's reply.
 */
const CLASSIFIER_TEXT_OR_TASK =
  /\b(?:passage|chapter|verse|psalm|sermon|preach\w*|study|studying|essay|paper|article|lecture|research\w*|writ(?:e|es|ing|ten)|exegesis|commentar\w*|theolog\w*|doctrine)\b/i

/**
 * A positive or neutral statement, refused for the same reason.
 *
 * `I am grateful` is the §12 control with an empty pool, and a distress
 * classifier is the wrong instrument for it. The list is affect words only; a
 * question that also carries distress (`I am grateful but I feel lost`) is
 * routed by its cue or the comfort shape before this gate is reached, so the
 * exclusion costs a packet only where the lexical path already stands.
 */
const CLASSIFIER_NOT_DISTRESS =
  /\b(?:grateful|thankful|blessed|happy|glad|excited|joyful|rejoice|praise|worship|sing|singing|hymn)\b/i

/**
 * True when the classifier may decide the theme for a question.
 *
 * The caller reaches this only after `matchPastoralThemes` has returned empty
 * (a cued theme is the better answer and returns first), so every question this
 * admits has no curated route today. On top of that:
 *
 * - the key must exist, so a keyless deployment pays nothing;
 * - a word-study question is skipped, as on the semantic path;
 * - the reader's own experience is required (the pastoral arm's own shape test,
 *   which refuses a teaching question and another person's distress);
 * - the two hard guards are refused;
 * - a text-or-task request and a positive statement are refused;
 * - the lexical pool must be at one of the two measured ends — no/trivial
 *   candidates, or a mentions sweep. A healthy packet in between is never sent,
 *   which is what keeps the pinned battery out of the provider call.
 */
export function shouldRunClassifierArm(question: string, candidates: number): boolean {
  if (!classifierArmEnabled()) return false
  if (hasLexicalCue(question)) return false
  if (!isReaderExperience(question)) return false
  if (CLASSIFIER_EXCLUDED.test(question)) return false
  if (CLASSIFIER_TEXT_OR_TASK.test(question)) return false
  if (CLASSIFIER_NOT_DISTRESS.test(question)) return false
  return candidates <= CLASSIFIER_THIN_CANDIDATES || candidates > CLASSIFIER_SWEEP_CANDIDATES
}

/**
 * The semantic arm's packet: retrieve the nearest stored AIV verses to the
 * question, read their text back from the corpus, then take the same edition
 * round and the same packing the lexical and pastoral paths take.
 *
 * Fail-open at every step. No key, a provider error, a timeout, a vector-store
 * error, an empty result, or a reference the corpus no longer holds all return
 * `null`, and the caller falls through to today's behaviour unchanged.
 */
async function loadSemanticTopicPassage(
  question: string,
  version: string,
  bible: BibleDataService,
  deadline: number,
  candidates: number,
): Promise<TopicPassage | null> {
  if (!shouldRunSemanticArm(question, candidates)) return null
  const embedding = await withBudget(embedQuestion(question), deadline, LOOKUP_MS, null)
  if (!embedding.value) return null
  const neighbours = await withBudget(searchSimilarReferences(embedding.value), deadline, LOOKUP_MS, null)
  if (!neighbours.value || neighbours.value.length === 0) return null

  // The store is asked for more than the packet's eight so a reference the
  // corpus no longer prints can be replaced by the next neighbour. `hits` is
  // capped at the eight the passage displays, so `packetEvidence` traces the
  // verses the reader sees and not the candidate list behind them.
  const references = neighbours.value.map((row) => row.reference)
  const read = await withBudget<StoredVerseHit[] | null>(
    readStoredVersesByReference(references),
    deadline,
    LOOKUP_MS,
    null,
  )
  const hits: BibleHit[] = []
  const byReference = new Map((read.value ?? []).map((hit) => [hit.reference, hit]))
  for (const reference of references) {
    const hit = byReference.get(reference)
    if (hit) hits.push({ reference: hit.reference, text: hit.text })
    if (hits.length >= SEMANTIC_VERSE_CAP) break
  }
  if (hits.length === 0) return null

  return {
    passage: packTopicPassage(hits, null),
    note: SEMANTIC_TOPIC_NOTE,
    hits,
    chapters: chaptersInHits(hits.slice(0, TOPIC_CONTEXT_CHAPTERS)),
    edition:
      version === 'AIV'
        ? null
        : readTopicHitsInEdition(bible, hits, version, Date.now() + TOPIC_VERSION_READ_MS),
  }
}

/**
 * One exact-quote read, narrowed to the rows whose normalised text contains
 * the quotation as words.
 *
 * `hits` is what the comparison confirmed. `fetched` is what the read returned
 * **before** containment filtering and `complete` says whether that was the
 * whole answer (`fetched < limit`), because a read at its cap cannot tell a
 * rare phrase from the first page of a common one. `quoteReadIsComplete` is the
 * rule; this function only reports the numbers.
 *
 * `null` is a failed read; `hits: []` is a phrase the corpus does not print.
 * The literal read treats them differently: a failure ends the arm, while an
 * empty result may still be found by the content pre-filter. In the pre-filter
 * read both mean this candidate is done.
 */
interface QuoteCandidateRead {
  hits: StoredVerseHit[]
  /** Rows the read returned, before containment filtering. */
  fetched: number
  /** True when the read saw every row the query matches (it was under its cap). */
  complete: boolean
}

async function readQuoteCandidates(
  query: string | readonly string[],
  wanted: string,
  limit: number,
  deadline: number,
): Promise<QuoteCandidateRead | null> {
  const read = await withBudget<Awaited<ReturnType<typeof readStoredVerses>> | null>(
    readStoredVerses(query, limit),
    deadline,
    LOOKUP_MS,
    null,
  )
  if (!read.value) return null
  const fetched = read.value.hits.length
  return {
    hits: read.value.hits.filter((hit) => quoteTextContains(hit.text, wanted)),
    fetched,
    complete: quoteReadIsComplete(fetched, limit),
  }
}

/**
 * The closed shapes that ask what a word or phrase *means*.
 *
 * A lexical cue is a fact about the question's wording (`word`, `root`,
 * `greek`), not a claim about the sentence: `the word became flesh` contains a
 * cue and is a verbatim quotation of John 1:14, while `What does the bread of
 * life mean?` contains a rare phrase and is a word-entry question. This test is
 * what separates them, and it is the whole safety margin, so it is a closed
 * list of the meaning-asking frames rather than a heuristic:
 *
 * - `mean`/`means`/`meaning` — every interrogative form (`what does … mean`,
 *   `which word means …`) and the noun form (`the meaning of …`);
 * - `define`/`definition` — including the forms `hasLexicalCue` does not list
 *   (`define` itself is not a cue word);
 * - `translate`/`translation` — asking for a rendering, not a verse;
 * - `in Hebrew|Greek|Aramaic|Latin` — a language a word is asked to be given
 *   in. `in the Hebrew Scriptures` is a quotation's setting, not a lookup, so
 *   the language must be the object of `in`, not a modifier of `scriptures`.
 *
 * Deliberately absent: a bare cue word (`word`, `root`, `trace`, `gloss`,
 * `strong's`), which is what the quotation `the word became flesh` carries, and
 * the generic question frames (`what is`, `tell me about`), which every
 * question uses. A paraphrase or a topic that reaches the arm with one of these
 * frames still has to clear the rarity ceiling to be served, so the list can
 * only refuse; it cannot serve a word entry as a passage.
 */
const WORD_MEANING_QUESTION: readonly RegExp[] = [
  /\bmean(?:s|ing|ings)?\b/i,
  /\bdefin(?:e|es|ed|ing|ition|itions)\b/i,
  /\btranslat(?:e|es|ed|ing|ion|ions)\b/i,
  /\bin\s+(?:hebrew|greek|aramaic|latin)\b/i,
]

/** True when the question asks what a word or phrase means, not what it says. */
export function asksWhatAWordMeans(question: string): boolean {
  return WORD_MEANING_QUESTION.some((pattern) => pattern.test(question))
}

/**
 * The exact-quote arm: the reader quoted the stored text, so serve the verse
 * that prints it.
 *
 * The 2026-12-07 defect: `I am the bread of life` planned `['bread']` because
 * `life`, `good` and `world` are light words, and the eight verses it returned
 * printed *bread* and not one of them was John 6:35. The text was stored, the
 * reader had quoted it, and retrieval stepped around it. A curated map cannot
 * fix this class — there is no finite list of quoted phrases — so the arm reads
 * the question's own wording as a phrase and serves it only when the corpus
 * prints it rarely.
 *
 * Three properties keep it a miss path:
 *
 * - **It runs last.** `loadTopicPassage` calls it only after a named verse or
 *   chapter (which never reach this function at all), `language` mode, the
 *   pastoral arm and the curated story and event arms have each declined.
 * - **It fires only on a quotation the corpus prints.** The phrase is read
 *   through the same `readStoredVerses` containment the topic terms use, and
 *   only when at most `TOPIC_QUOTE_RARITY_CEILING` stored rows print it **as
 *   words**. The comparison folds punctuation and case (`Be still, and know` is
 *   found in `Be still, and know that I am God`) but nothing else, so a
 *   paraphrase (the corpus's `the true vine` asked as `I am the vine`, or
 *   `money is the root of all evil` against `the love of money is a root of all
 *   kinds of evil`) falls through to today's ranking; no verse is substituted.
 *   Word-boundary containment is what stops `son of man` being "found" in
 *   `son of Manasseh`.
 * - **It judges only a complete read.** A read that returns its whole cap is a
 *   truncated page of an unordered result, so it is not rarity evidence and the
 *   arm refuses it (`quoteReadIsComplete`). Both the literal read and the
 *   punctuated pre-filter use `TOPIC_QUOTE_PRE_FILTER_CAP`; every measured
 *   quotation is 1-3 rows, so all of them are read whole.
 * - **It is fail-open.** A failed read, no candidate, a phrase the corpus does
 *   not print, a read truncated at its cap, or a phrase many rows print all
 *   return `null`, and the caller keeps the packet it would have built.
 */
async function quoteTopicPassage(
  question: string,
  version: string,
  bible: BibleDataService,
  deadline: number,
): Promise<TopicPassage | null> {
  // A word lookup's answer is the entry, not a passage: "What does the bread
  // of life mean?" is where the phrase is the thing being asked about. But the
  // cue is a question-shape test, not a claim about the sentence, and a
  // quotation can carry a cue word (`the word became flesh` is John 1:14), so
  // the refusal must not outrank a match the reads below actually confirm.
  //
  // The reads therefore run first for every question. The refusal is reached
  // only after a phrase clears the ceiling, and only for a question that asks
  // what a word or phrase *means*: a topic or paraphrase that merely contains a
  // cue still falls through to the ranked path because it does not clear the
  // ceiling, and a meaning question is never served a verse it did not ask for.
  const lexicalCue = hasLexicalCue(question)
  const lookup = lexicalCue && asksWhatAWordMeans(question)
  const phrases = exactQuotePhrases(question)
  if (phrases.length === 0) return null

  // The quotation must be the whole subject. A question that adds an outside
  // subject ("the lamb of God in Revelation") keeps the ranked topical path;
  // its selector terms are not all words of the phrase.
  const terms = topicRetrievalTerms(question)
  let attempted = 0
  for (const phrase of phrases) {
    if (attempted >= TOPIC_QUOTE_CANDIDATE_CAP) break
    const words = new Set(phrase.split(' '))
    if (!terms.every((term) => words.has(term))) continue
    attempted += 1
    const wanted = normaliseQuoteText(phrase)
    if (!wanted) return null

    // The narrowest read first: the phrase exactly as the reader typed it.
    // Every quotation that fires today is found here, so a phrase the corpus
    // prints without punctuation cannot move a packet that already worked.
    //
    // Its window is the pre-filter's 40 rows, not `ceiling + 1`, because a
    // capped read may not be judged: `readStoredVerses` collapses a reference
    // stored twice (`Daniel 7:13` is) after the SQL limit, so a six-row request
    // answered `son of man` with five rows for a 204-row phrase and the arm
    // called it rare. At 40 rows a common phrase has to lose 35 rows to
    // duplicates before it looks rare, which is the headroom this rule needs;
    // a rare phrase returns only the rows it has, so it reads exactly as often
    // and with the same rows as before.
    const literal = await readQuoteCandidates(
      phrase,
      wanted,
      TOPIC_QUOTE_PRE_FILTER_CAP,
      deadline,
    )
    if (literal === null) return null
    // A read that returned its whole 40-row cap is a page of a common query,
    // not evidence of rarity; it falls through to the next candidate exactly as
    // an over-ceiling phrase does.
    if (!literal.complete) continue
    let hits = literal.hits
    if (hits.length === 0) {
      // The corpus punctuates the quotation (`Be still, and know that I am
      // God`), so the literal read cannot see it. Re-read through the content
      // words, where the comma is not part of the query, and decide
      // containment on the normalised words.
      const pre = exactQuotePreFilter(phrase)
      if (!pre) return null
      const widened = await readQuoteCandidates(pre, wanted, TOPIC_QUOTE_PRE_FILTER_CAP, deadline)
      if (widened === null) return null
      // The same cap rule: a 40-row window is the first page of a common
      // query, not a rare quotation, so it may not fire and may not be
      // judged. A shorter run of the question may still take a turn.
      if (!widened.complete) continue
      hits = widened.hits
      // A phrase no stored row prints — a paraphrase — is not a quotation this
      // arm can serve, and no shorter run of the same question can be one
      // either.
      if (hits.length === 0) return null
    }
    // Many rows print it, so it is a topic. Only here may a shorter run of the
    // same question take a turn (guard 5 reads `the holy spirit`, then
    // `holy spirit`, and gives up).
    if (hits.length > TOPIC_QUOTE_RARITY_CEILING) continue

    // A meaning question is a lookup even when it quotes a rare phrase: the
    // entry is the answer, and the passage is a different question. This is
    // the one place the cue refusal still applies, and it applies after the
    // read so the quotation it refuses must have been a genuine match.
    if (lookup) return null

    const ordered = [...hits]
      .sort((a, b) => compareCanonicalReferences(a.reference, b.reference))
      .slice(0, TOPIC_VERSE_CAP)
    if (ordered.length === 0) return null
    return {
      passage: packTopicPassage(ordered, null),
      note: quoteNote(ordered.map((hit) => hit.reference)),
      hits: ordered,
      chapters: chaptersInHits(ordered.slice(0, TOPIC_CONTEXT_CHAPTERS)),
      // The same edition round the lexical path uses, so `version`,
      // `verseVersions` and the AIV fallback mean what they mean everywhere
      // else, and an AIV packet makes no second read.
      edition:
        version === 'AIV'
          ? null
          : readTopicHitsInEdition(bible, ordered, version, Date.now() + TOPIC_VERSION_READ_MS),
    }
  }
  return null
}

/** Canon order, so the quoted verses are listed as a reader expects. */
function compareCanonicalReferences(a: string, b: string): number {
  const left = normaliseReference(a)
  const right = normaliseReference(b)
  if (left && right) {
    const books = BIBLE_BOOKS.findIndex((book) => book.name === left.book)
    const others = BIBLE_BOOKS.findIndex((book) => book.name === right.book)
    if (books !== others) return books - others
    if (left.chapter !== right.chapter) return left.chapter - right.chapter
    const verse = (left.verse ?? 0) - (right.verse ?? 0)
    if (verse !== 0) return verse
  }
  return a.localeCompare(b)
}

/**
 * The reader-facing note for a served quotation.
 *
 * It says what the packet found, in the reader's voice, and claims no more
 * than that: the arm fires only on exact containment, so "prints the words you
 * quoted" is true of every verse it names. `readerThread` prints it unchanged
 * (it suppresses only the `These are the verses in ` family).
 */
function quoteNote(references: readonly string[]): string {
  if (references.length === 0) return 'The passage is the verse that prints the words you quoted.'
  const list =
    references.length === 1
      ? references[0]
      : `${references.slice(0, -1).join(', ')} and ${references[references.length - 1]}`
  return `The passage is ${list}, which ${references.length === 1 ? 'prints' : 'print'} the words you quoted.`
}

/**
 * Does this term occur in this stored text at a word start?
 *
 * The rule itself lives in `lib/services/word-boundary.ts`, because general
 * mode's `search_scripture` applies the same test to its hits. This re-export
 * keeps the topic pass's own tests and imports on the module they were written
 * against.
 */
export { termStartsAtWord }

/**
 * Keep only the topic read's hits whose terms sit at a word start.
 *
 * This is a post-filter over `readStoredVerses`'s hits, not a change to the
 * read: the exact-quote arm and the collocation floor keep the substring
 * semantics they were measured with (`burnt offering` matching `burnt
 * offerings` is exactly what the quote arm's rarity count depends on), and
 * general mode's `search_scripture` applies the same word-start test at its own
 * call site rather than narrowing the shared read. The predicate mirrors the
 * read's own containment: every term for an AND read, any term for the packet's
 * OR'd practice and promise reads, so those arms keep the rows that contain at
 * least one term at a word start instead of being narrowed to rows that contain
 * all of them.
 *
 * `safeLikeTerm` is applied here because it is the string the read searched
 * for: a term the SQL saw as `o clock` must be tested as `o clock`, not as the
 * question's `o'clock`. A failed read stays `null`; an empty `hits` array means
 * the query matched rows but none of them begins the term at a word start.
 */
async function readTopicVerses(
  query: string | readonly string[],
  limit: number,
  options: { any?: boolean } = {},
): Promise<{ query: string; hits: StoredVerseHit[] } | null> {
  const read = await readStoredVerses(query, limit, options)
  if (!read) return null
  const terms = (typeof query === 'string' ? [query] : query)
    .map((term) => safeLikeTerm(term))
    .filter((term) => term.length > 0)
  if (terms.length === 0) return read
  const any = options.any === true && terms.length > 1
  const hits = read.hits.filter((hit) =>
    any
      ? terms.some((term) => termStartsAtWord(hit.text, term))
      : terms.every((term) => termStartsAtWord(hit.text, term)),
  )
  return { query: read.query, hits }
}

/**
 * Retrieve whole stored verses for a question that names only a topic.
 *
 * The read is the same `readStoredVerses` the general-mode `search_scripture`
 * tool calls — one SQL path, so the two modes cannot disagree about what the
 * corpus contains — with a packet-only ranking on top. The passage keeps the
 * existing verse-search shape (`reference` semicolon-joined, one whole verse
 * per line), which is what `packetDirections` and `study-interpretation`
 * already understand.
 *
 * Ranking stays AIV-derived: `cached_translations` is the retrieval index, not
 * the display text. Once the AIV ranking has chosen the eight references they
 * are re-read in `version`, and only the displayed text and its citation label
 * change. An AIV question skips the second read entirely, so the default path
 * is byte-identical to the one that existed before the edition was honoured.
 */
async function loadTopicPassage(
  question: string,
  version: string,
  bible: BibleDataService,
  deadline: number,
): Promise<TopicPassage | null> {
  // The pastoral arm runs before the lexical plan and on its own data.
  //
  // It exists because a distress state is not a keyword: `My world is falling
  // apart` plans `["apart"]` and `I am addicted` matches one stored row. When a
  // theme matches, the curated verses ARE the passage — they were read back
  // from the corpus, ordered by a pastor, and they go through the same edition
  // re-read and the same note shape as the lexical path.
  //
  // A question can carry two distress statements (`my marriage is falling
  // apart and I feel hopeless`). They give two themes and four verses each, so
  // the packet stays at the eight-verse cap; one theme still gives all eight
  // in the same order, so a single-theme packet is unchanged.
  //
  // A first-person distress disclosure that names no cued theme (`I am at my
  // limit`) gets the general-comfort theme, appended by `matchPastoralThemes`
  // only after every cued theme missed. It is still one theme and one batched
  // read, and a named distress always wins.
  //
  // It is fail-open in the only direction that matters: a lexical-cue question
  // is left alone, a question outside the distress class is left alone, and a
  // failed or empty curated read falls through to the lexical plan unchanged.
  // So the packet can never become emptier than it is today.
  if (!hasLexicalCue(question)) {
    const pastoral = matchPastoralThemes(question)
    if (pastoral.length > 0) {
      const curated = await pastoralTopicPassage(pastoral, version, bible, deadline)
      if (curated) return curated
    }
  }

  // The story and event arms' subjects. They are computed here but returned
  // only after the lexical plan has been tried, so a lexical hit on a word
  // outside the name still wins: `the good Samaritan and anxiety` keeps
  // `anxiety`, and only `the good Samaritan` reaches the range. A name the
  // selector has wholly accounted for is a miss in the only sense that matters
  // — the plan has no subject other than the name itself — so an anchor hit on
  // `sheep` or `virgins` does not make the lexical packet the story, and the
  // event verb `crucified` does not make a hit on it the crucifixion.
  const story = storySubject(question)
  const event = eventSubject(question)
  const curatedSubjectPassage = async (): Promise<TopicPassage | null> => {
    if (event) {
      const passage = await eventTopicPassage(event, version, bible, deadline)
      if (passage) return passage
    }
    return story ? storyTopicPassage(story, version, bible, deadline) : null
  }

  // The last answer tried before a synthetic one, in the one order precedence
  // requires: the curated name arms first (a story or event the text narrates
  // without naming is not a quotation), then the exact-quote arm. A named
  // verse or chapter, `language` mode, the bare-book pointer and the pastoral
  // arm have all been decided before this function or above it, so none of
  // them can be outranked here.
  const missPath = async (): Promise<TopicPassage | null> => {
    const curated = await curatedSubjectPassage()
    if (curated) return curated
    return quoteTopicPassage(question, version, bible, deadline)
  }

  // A question with no selected term has no lexical candidate. The embedding
  // arm does not run on an empty pool (measured: it would move the §12 control
  // `I am grateful`), but the classifier does: an empty pool is exactly the
  // failure it exists for, and a `none` leaves today's answer — no passage —
  // unchanged. Every one of the 47 pinned questions has a pool above the thin
  // cut except `I am grateful`, which returns `none`.
  //
  // The last-resort subject is the one hole this branch left. A question whose
  // only subject is a divine name the length rule dropped (`Tell me about God`,
  // `the son of God`, `the word of God`) plans nothing, so nothing packs and
  // the reader is told no passage or word entry exists for the plainest
  // question in the product. It runs **after** every existing arm for exactly
  // that reason: the curated names, the exact quote and the classifier have all
  // had their turn, so only a question that today answers with nothing can
  // change. `lastResort` records that the plan was built here, which is what
  // lets the later miss calls below stay skipped rather than re-reading arms
  // that already missed.
  let plan = topicQueryPlan(question)
  let lastResort = false

  type StoredRead = Awaited<ReturnType<typeof readStoredVerses>>

  /**
   * The ANDed collocation plan, when the question states one and the corpus
   * prints it often enough to be a scriptural subject.
   *
   * The arm **narrows a plan the reader already had**; it never invents one.
   * Every candidate must print the head noun the plan anchored on *and* the
   * qualifier, so the candidate set is a subset of what the old read could
   * offer. That is why an empty plan is not a caller: `the word of God` and
   * `the son of God` have no plan to narrow, and their ANDed sweeps
   * (`word`+`god` 262 rows, `son`+`god` 394 rows, of which only 49 and 42 print
   * the phrase) were measured on 2026-12-08 to serve 1-of-8 and 2-of-8
   * collocation verses — a different wrong answer, not an improvement on the
   * last-resort `god` packet they keep. Neither word is in
   * `TOPIC_COLLOCATION_HEADS` for the same reason.
   *
   * Four gates, all structural rather than tuned:
   *
   * - the question must state the shape (`topicCollocation`), which no ranking
   *   guard does (`How can I find rest?`, `the Holy Spirit` and
   *   `burnt offering` have no `of <name>` and no `<name>'s`), and both of its
   *   words must be members of the two measured sets;
   * - the plan must have a subject and no phrase: a phrase plan is already
   *   reading the question's own collocation (`the Holy Spirit`, `find rest`);
   * - the plan's own terms must all be words of the collocation, so a question
   *   that names another subject keeps its plan;
   * - a practice or assurance question keeps its plan, because those arms read
   *   a vocabulary beside the anchor and would break the AND;
   * - the phrase must clear `TOPIC_COLLOCATION_FLOOR` in the corpus.
   *
   * The read measures a lower bound on how many stored rows print the phrase
   * (`TOPIC_COLLOCATION_GATE_ROWS` explains the window); the arm fires only
   * when that bound clears `TOPIC_COLLOCATION_FLOOR`. A duplicate or
   * quarantined row can only make the arm stricter.
   */
  const gatedCollocation = async (
    terms: readonly string[],
  ): Promise<TopicCollocation | null> => {
    if (plan.practice || plan.promise) return null
    if (asksWhatAWordMeans(question)) return null
    const candidate = topicCollocation(question)
    if (!candidate) return null
    const words = new Set<string>(candidate.terms)
    if (!terms.every((term) => words.has(term))) return null
    const read = await withBudget<StoredRead | null>(
      readTopicVerses(candidate.phrase, TOPIC_COLLOCATION_GATE_ROWS),
      deadline,
      LOOKUP_MS,
      null,
    )
    return (read.value?.hits.length ?? 0) > TOPIC_COLLOCATION_FLOOR ? candidate : null
  }

  /**
   * The linking phrase a question states, when the corpus prints it often
   * enough to be a subject.
   *
   * The second shape of the same defect: `the kingdom of heaven` planned the
   * bare head `kingdom`, and the packet was eight verses that print *kingdom* in
   * any sense. `heaven` is not a collocation qualifier — measured 2026-12-08,
   * the ANDed `kingdom` + `heaven` packet is 2 of 8 about the kingdom of
   * heaven, because the Old Testament pairs "kingdoms of the earth" with
   * "heaven and earth" — so this arm reads the phrase itself instead of adding
   * a qualifier.
   *
   * It is the exact-quote arm's read at a floor rather than a ceiling:
   * `readStoredVerses` reads the phrase literally, `quoteTextContains` confirms
   * it as words (so `kingdom of heavens` is not the phrase), and the arm fires
   * only when more than `TOPIC_PHRASE_FLOOR` stored rows print it. The floor is
   * above the quote arm's rarity ceiling, so a rare quotation still reaches that
   * arm; a phrase this arm fires on could never be one.
   *
   * The gates are structural rather than tuned:
   *
 * - the plan must have no phrase, like the collocation arm: a phrase plan
 *   already reads the question's own collocation, and a collocation that
 *   fired is preferred by the caller's ordering. The plan's own terms are the
 *   run when it has any, which is what keeps the arm from inventing a
 *   subject; an empty plan supplies `linkingPhraseTerms` instead, and that
 *   set is `<head> of [the] <name>` or nothing. A plan whose terms are exactly
 *   the run's name end is the third case: `linkingPhraseTailTerms` adds the
 *   head from the question (`the day of the Lord`, `the law of the Lord`),
 *   and is asked before the collocation arm so the phrase wins where both
 *   shapes match.
 * - the phrase must clear `TOPIC_PHRASE_FLOOR` in the corpus.
   *
   * The practice/assurance and meaning-question refusals above are repeated
   * from `gatedCollocation` even though today's plan cannot reach them — a
   * practice or assurance plan keeps one word (`prayer`, `salvation`) and a
   * meaning question plans nothing — so a future change to either cannot route
   * such a question here silently.
   *
   * A collocation the older arm *refused* cannot reach this arm by a reading
   * accident: `gatedCollocation` counts the same phrase with the weaker
   * prefix test, so its count is at least this one, and both floors are the
   * same number. Whatever this floor admits, that arm already admitted.
   */
  const gatedLinkingPhrase = async (terms: readonly string[]): Promise<string | null> => {
    if (plan.practice || plan.promise) return null
    if (asksWhatAWordMeans(question)) return null
    const candidate = topicLinkingPhrase(question, terms)
    if (!candidate) return null
    const wanted = normaliseQuoteText(candidate)
    const read = await withBudget<StoredRead | null>(
      readStoredVerses(candidate, TOPIC_COLLOCATION_GATE_ROWS),
      deadline,
      LOOKUP_MS,
      null,
    )
    const printed =
      read.value?.hits.filter((hit) => quoteTextContains(hit.text, wanted)).length ?? 0
    return printed > TOPIC_PHRASE_FLOOR ? candidate : null
  }

  let linking: string | null = null

  if (!plan.phrase && plan.fallbacks.length === 0) {
    const miss = await missPath()
    if (miss) return miss
    const classified = await classifierTopicPassage(question, version, bible, deadline, 0)
    if (classified) return classified
    // An empty plan has no term to narrow, so the phrase the question states is
    // the subject: `the word of God` drops `word` (`STOP_WORDS`) and `god`
    // (three letters) and `the son of God` drops `son` the same way, and the
    // bare name each falls back to is a worse packet than the phrase. It is
    // asked after the miss arms (a rare quotation still wins) and before the
    // last-resort name, which it only defers, never disables.
    linking = await gatedLinkingPhrase(linkingPhraseTerms(question))
    if (!linking) {
      const subject = lastResortSubject(question)
      if (!subject) return null
      plan = { phrase: null, fallbacks: [subject], practice: false, promise: false }
      lastResort = true
    }
  }

  // `the day of the Lord` and `the law of the Lord` each keep only `lord`:
  // `day` and `law` are three letters, so the plan is non-empty and the
  // empty-plan branch above never runs. When the plan's own term is exactly
  // the tail of a `<head> of [the] <name>` run the question states, the arm may
  // add that head from the question and read the phrase; the floor and gate
  // then decide it like any other. Asked before the collocation arm so the
  // phrase wins where both shapes match (`law of the lord`), and skipped when
  // no run matches, which leaves every other path where it was.
  if (!plan.phrase && !lastResort && plan.fallbacks.length > 0) {
    const tail = linkingPhraseTailTerms(question, plan.fallbacks)
    if (tail) linking = await gatedLinkingPhrase(tail)
  }

  // The collocation arm is asked only for a bare head noun, and it may replace
  // the plan with the same subject narrowed by its qualifier. The linking-phrase
  // arm is asked only when neither the plan nor that arm has a phrase to read.
  const collocation =
    plan.phrase || lastResort || linking ? null : await gatedCollocation(plan.fallbacks)
  if (!linking && !collocation && !plan.phrase && !lastResort)
    linking = await gatedLinkingPhrase(plan.fallbacks)

  const readAll = (list: readonly string[], anded: readonly string[] | null = null) =>
    withBudget<Array<StoredRead>>(
      Promise.all(
        list.map((query, index) =>
          // A collocation is one query read as its content words ANDed; every
          // other query is one term or one phrase, exactly as before.
          readTopicVerses(index === 0 && anded ? anded : query, TOPIC_CANDIDATE_CAP),
        ),
      ),
      deadline,
      LOOKUP_MS,
      [],
    )
  const anchorOf = (list: readonly string[], read: Array<StoredRead>) => {
    const match = list.map(topicMatcher)
    return list.findIndex((_, at) => read[at]?.hits.some((row) => match[at].test(row.text)))
  }

  // The phrase is read on its own first. When it is a scriptural collocation
  // ("find rest", "the Holy Spirit") it is the anchor and the fallbacks are
  // never read, so a phrase question costs exactly the one candidate read it
  // cost before the fallbacks existed and keeps the same passage. Only a phrase
  // that matches nothing pays for the second phase, where its content words are
  // read in parallel and the first that matches becomes the anchor.
  //
  // A collocation replaces the query list with its head (the matcher's label)
  // and reads the two content words ANDed, so `the kingdom of God` can only
  // serve a verse that prints both `kingdom` and `god`. A linking phrase
  // replaces the list with the phrase itself, so `the kingdom of heaven` can
  // only serve a verse that prints it.
  let queries = plan.phrase ? [plan.phrase] : plan.fallbacks
  if (collocation) queries = [collocation.head]
  else if (linking) queries = [linking]
  let reads = await readAll(queries, collocation?.terms ?? null)
  let anchor = anchorOf(queries, reads.value)
  if (anchor < 0 && plan.phrase && plan.fallbacks.length > 0) {
    queries = plan.fallbacks
    reads = await readAll(queries)
    anchor = anchorOf(queries, reads.value)
  }
  // The words every candidate must print, and the words the note names. For an
  // ordinary plan this is the anchor query, so the note and the theme reads are
  // byte-identical to before; for a collocation it is both content words.
  const anchorTerms: readonly string[] = collocation ? collocation.terms : [queries[anchor]]
  if (anchor < 0) {
    // A last-resort plan has already run every arm that could answer an empty
    // plan, so there is nothing left to ask again; its null is the same answer
    // the caller would get. Any other plan keeps the old path byte-for-byte.
    if (lastResort) return null
    const miss = await missPath()
    if (miss) return miss
    return classifierTopicPassage(question, version, bible, deadline, 0)
  }

  const matchers = queries.map(topicMatcher)
  const weights = queries.map((_, index) => queries.length - index)

  const merged = new Map<string, { hit: BibleHit; weight: number; anchor: string }>()
  for (let index = 0; index < reads.value.length; index += 1) {
    const read = reads.value[index]
    if (!read) continue
    for (const row of read.hits) {
      if (!matchers[anchor].test(row.text)) continue
      if (!matchers[index].test(row.text)) continue
      const existing = merged.get(row.reference)
      if (existing) existing.weight += weights[index]
      else
        merged.set(row.reference, {
          hit: { reference: row.reference, text: row.text },
          weight: weights[index],
          anchor: queries[anchor],
        })
    }
  }
  if (merged.size === 0) {
    if (lastResort) return null
    const miss = await missPath()
    if (miss) return miss
    return classifierTopicPassage(question, version, bible, deadline, 0)
  }

  // A story or event whose selected terms are all the name's own words is a
  // real lexical hit on the name, not on its subject. `lost sheep` is printed
  // by the corpus, so the anchor read succeeds; the passage it builds is about
  // sheep rather than about Luke 15, which is the one thing the reader asked
  // for. `crucified` prints in 37 rows, but a question that says `the
  // crucifixion` is asking for the event, not for those rows. The arm is
  // reached only after the read proves it can serve the range, and only when
  // no outside subject is present, so it cannot replace a packet that answers
  // a different question. It sits before the classifier and semantic arms
  // because those arms exist to guess a subject when the lexical plan has
  // none; here the subject is known.
  //
  // The exact-quote arm is the same kind of miss path and follows the same
  // rule: a story or event name has already had its turn, so `the prodigal
  // son` stays Luke 15 and `the transfiguration` stays Matthew 17. Only a
  // question neither curated arm claims is read as a quotation.
  //
  // A last-resort plan has already asked both; asking again would read the
  // same arms a second time for an answer that has not changed.
  if (!lastResort) {
    const miss = await missPath()
    if (miss) return miss
  }

  // The filtered second arm. It is the one candidate the anchor read cannot
  // reach: Matthew 6:5-9, Luke 11:1-2 and 1 Thessalonians 5:17 print `pray` and
  // no form of the noun `prayer`, and John 10:28-29, Philippians 1:6 and
  // 2 Timothy 1:12 print a keeping promise and never the noun `salvation`.
  // Neither arm is a mentions sweep: every row is tested by `isPracticeVerse` or
  // `PROMISE_ASSURANCE`, which is what the unfiltered verb arm (measured and
  // reverted on 2026-12-02) did not do. A question that takes neither arm issues
  // no read at all.
  const armRead: Promise<StoredRead | null> | null = plan.practice
    ? readTopicVerses(PRACTICE_VERB_QUERY, TOPIC_CANDIDATE_CAP)
    : plan.promise
      ? readTopicVerses([...PROMISE_QUERY_TERMS], TOPIC_CANDIDATE_CAP, { any: true })
      : null

  // One AND read per pastoral theme, over the same stored verses. These add
  // candidates the anchor term's row slice may not have reached, so the
  // selection below can promise a rounded account rather than whatever eight
  // rows the read happened to return first. The arm read joins this batch rather
  // than following it: it is independent of every theme read, so it costs the
  // slow tail nothing and cannot be starved by the packet deadline after the
  // theme batch has run. For a collocation the theme read carries both content
  // words, so a theme verse can never arrive on the head noun alone.
  const supporting = await withBudget<Array<StoredRead | null>>(
    Promise.all<StoredRead | null>([
      ...TOPIC_THEME_TERMS.map((term) =>
        readTopicVerses([...anchorTerms, term], TOPIC_THEME_CANDIDATE_CAP),
      ),
      armRead,
    ]),
    deadline,
    LOOKUP_MS,
    [],
  )
  const themeReads = supporting.value.slice(0, TOPIC_THEME_TERMS.length)
  for (const read of themeReads) {
    if (!read) continue
    for (const row of read.hits) {
      if (!matchers[anchor].test(row.text)) continue
      if (!merged.has(row.reference)) {
        merged.set(row.reference, {
          hit: { reference: row.reference, text: row.text },
          weight: weights[anchor],
          anchor: queries[anchor],
        })
      }
    }
  }

  // A row the anchor read already reached keeps its own weight, so an arm can
  // never promote one arm over the other by double-counting.
  const armHits = supporting.value[TOPIC_THEME_TERMS.length]?.hits ?? []
  if (process.env.TOPIC_DEBUG)
    console.error('TOPIC_DEBUG', JSON.stringify({ plan, queries, anchor, themeReads: themeReads.length, supporting: supporting.value.length, degraded: supporting.degraded, armHits: armHits.length, merged: merged.size }))
  if (plan.practice) {
    const armMatcher = topicMatcher(PRACTICE_VERB_QUERY)
    for (const row of armHits) {
      if (!armMatcher.test(row.text)) continue
      if (!isPracticeVerse(row.text)) continue
      if (merged.has(row.reference)) continue
      // The row's own admitting query is its anchor: an arm-only verse prints
      // `pray`, not `prayer`, and the early-anchor bonus measures whether the
      // verse names its subject near the start, so measuring the absent noun
      // would penalise every arm row by a flat eight for no reader-visible
      // reason.
      merged.set(row.reference, {
        hit: { reference: row.reference, text: row.text },
        weight: weights[anchor],
        anchor: PRACTICE_VERB_QUERY,
      })
    }
  }
  if (plan.promise) {
    for (const row of armHits) {
      if (!PROMISE_ASSURANCE.test(row.text.toLowerCase())) continue
      if (merged.has(row.reference)) continue
      merged.set(row.reference, {
        hit: { reference: row.reference, text: row.text },
        weight: weights[anchor],
        anchor: queries[anchor],
      })
    }
  }

  // The classifier arm runs first, on the two measured ends of the pool: a
  // mentions sweep (too many candidates to be a reading) and, above, no or a
  // stub pool (today's missing passage). It decides the class from the
  // question's meaning rather than from the count, which is what the embedding
  // arm cannot do — measured, cosine places `We are singing Psalm 23` above 13
  // of 14 distress paraphrases. A `none`, a failure or a `null` theme falls
  // through to the arm below and then to the lexical packet unchanged.
  if (shouldRunClassifierArm(question, merged.size)) {
    const classified = await classifierTopicPassage(question, version, bible, deadline, merged.size)
    if (classified) return classified
  }

  // A lexical packet built from a term this common is a mentions sweep, not a
  // reading: `I am up against a wall` anchors on `against` and merges a
  // thousand candidates that print the word. When the classifier above returns
  // `none` or fails, the semantic arm gets a chance to replace it; a floor miss
  // or any failure returns the lexical packet exactly as it would have been.
  // On the measured battery the classifier names a theme for every sweep-band
  // question, so this arm is never reached — it is the ordered fallback, not a
  // second decision.
  if (shouldRunSemanticArm(question, merged.size)) {
    const semantic = await loadSemanticTopicPassage(question, version, bible, deadline, merged.size)
    if (semantic) return semantic
  }

  // A question that asks for a norm or a verdict ranks a stated norm above a
  // report; a question that asks for an account of a subject keeps the
  // pre-2026-12-02 ranking exactly. A practice question is read as a request
  // for a norm too ("How do I pray?" is not matched by `isNormativeQuestion`
  // but is the same kind of question as "How should I pray?"), and an assurance
  // question is a request for a verdict ("Can a believer lose their salvation?"
  // asks for a verdict without the `should` shape), which is what puts the
  // keeping promises above the doxologies that only print the noun.
  const framed = isNormativeQuestion(question) || plan.practice || plan.promise
  const ranked: TopicRankedHit[] = [...merged.values()]
    .map((item) => ({
      hit: item.hit,
      score: topicScore(item.hit.text, item.weight, item.anchor, framed, {
        practice: plan.practice,
        promise: plan.promise,
      }),
    }))
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score
      const book = referenceBook(a.hit.reference).localeCompare(referenceBook(b.hit.reference))
      if (book !== 0) return book
      // On the normative path a tie inside one book follows the canon, not the
      // string: "Luke 3:14" is earlier in the chapter order than "Luke 10:4",
      // and a string sort would let the later verse take the book's one slot.
      if (framed) {
        const left = normaliseReference(a.hit.reference)
        const right = normaliseReference(b.hit.reference)
        if (left && right) {
          const byChapter = left.chapter - right.chapter
          if (byChapter !== 0) return byChapter
          const byVerse = (left.verse ?? 0) - (right.verse ?? 0)
          if (byVerse !== 0) return byVerse
        }
      }
      return a.hit.reference.localeCompare(b.hit.reference)
    })

  const picked = diversifyTopicHits(ranked, TOPIC_VERSE_CAP, framed)
  // `hits` is the AIV ranking's result and keeps its order and membership; it
  // is what the note and the context chapters describe. `displayed` changes
  // only the words the reader sees.
  const hits = picked.map((item) => item.hit)
  // The number of dropped verses is a property of the AIV ranking, which is
  // exactly what the note describes; the edition re-read only changes words.
  const packed = wholeVersePassage(hits, VERSE_TEXT_CAP)
  // A collocation's note names both content words ("match for kingdom and
  // god"); every other packet names its anchor exactly as before.
  const note = verseSearchNote('Scripture', anchorTerms, hits, packed.dropped)
  return {
    passage: packTopicPassage(hits, null),
    note,
    hits,
    chapters: chaptersInHits(hits.slice(0, TOPIC_CONTEXT_CHAPTERS)),
    // The ranking has already spent part of the packet budget by the time the
    // eight references are known. Starving the edition re-read on the budget's
    // tail is what turned an ordinary ESV question into a mixed packet on a
    // loaded server, so this round gets its own ceiling. It starts here, before
    // the lexicon and cross-reference reads, so the provider round overlaps
    // them; an AIV packet makes no second read and is byte-identical to before.
    edition:
      version === 'AIV'
        ? null
        : readTopicHitsInEdition(bible, hits, version, Date.now() + TOPIC_VERSION_READ_MS),
  }
}

/**
 * The passage a topic packet displays.
 *
 * With no edition read (`read === null`) the packet is AIV: the text is the
 * ranking's own words and the label says AIV. With a read, the displayed words
 * are the edition's and the per-verse record says which verse fell back; a
 * uniform re-read is labelled with the edition the provider actually served (a
 * documented stand-in keeps its marker, `KJV*`). With no successful re-read the
 * text really is AIV, so the label says AIV rather than the edition the reader
 * asked for. The reference list is always the AIV ranking's, so an edition that
 * cannot supply a verse never changes which verses the packet names.
 */
function packTopicPassage(
  ranking: readonly BibleHit[],
  read: TopicEditionRead | null,
  referenceOverride?: string,
): StudyPacketPassage {
  const packed = wholeVersePassage(read?.hits ?? ranking, VERSE_TEXT_CAP)
  const reference = referenceOverride ?? ranking.map((hit) => hit.reference).join('; ')
  const shownVersion = read?.versions[0] ?? 'AIV'
  const passage: StudyPacketPassage = { reference, text: packed.text, version: shownVersion }
  if (read && read.verseVersions.length > 0) {
    // Only the verses the packed text actually carries; a verse left out for
    // length is named in the reference list and the note, not labelled here.
    const displayed = new Set(read.verseVersions.slice(0, packed.included).map((item) => item.reference))
    passage.verseVersions = read.verseVersions.filter((item) => displayed.has(item.reference))
    const fallbacks = read.aivFallbackVerses.filter((reference) => displayed.has(reference))
    if (fallbacks.length > 0) passage.aivFallbackVerses = fallbacks
    // "Mixed" is the honest word only when some verse is the chosen edition
    // and another is AIV. When every re-read failed the whole passage really is
    // AIV, which `shownVersion` already says, so no mix is claimed.
    if (fallbacks.length > 0 && read.versions.length > 0) passage.mixedVersion = true
    else if (fallbacks.length === 0 && new Set(read.versions).size > 1) passage.mixedVersion = true
  } else if (read && new Set(read.versions).size > 1) {
    // Two documented stand-ins answered for the same edition; the reader is
    // told the passage is not one label rather than being given the first.
    passage.mixedVersion = true
  }
  return passage
}

/**
 * The reader-facing note when a named book's text is not in the packet.
 *
 * It says what happened to the packet, not that the corpus lacks the book:
 * the reader named a book and no chapter (or a chapter that could not be read),
 * so no chapter text was loaded. `hasLexicon` decides whether the second clause
 * is needed; when a word entry answers the question the note must not say there
 * is none.
 */
function bookAbsentNote(books: readonly BibleBook[], hasLexicon: boolean): string {
  const scope = books.map((book) => book.name).join(' and ')
  return hasLexicon
    ? `${scope} text is not included in this reply.`
    : `${scope} text is not included in this reply, and no word entry is available for this question.`
}

export async function buildStudyPacket(
  question: string,
  version: StudyVersion,
  earlier = '',
  options: { mode?: EvidenceMode } = {},
): Promise<StudyPacket> {
  const bible = new BibleDataService()
  let passage: StudyPacket['passage'] = null
  let lexicon: LexiconRow[] = []
  let directVerseClipped = false
  let verseSearchHits: BibleHit[] = []
  let verseSearchDropped = 0
  const context = shouldUseEarlier(question) ? earlier : ''
  const books = mentionedBooks(question).length > 0 ? mentionedBooks(question) : mentionedBooks(context)
  const directVerse = extractVerseFromQuery(question)
  const verseRef = directVerse || (books.length === 0 ? extractVerseFromQuery(context) : null)
  const phrases = topicPhrases(`${question}\n${context}`)
  const chaptersByBook = new Map(
    books.map((book) => {
      const inQuestion = mentionedChapters(question, book)
      return [book.name, inQuestion.length > 0 ? inQuestion : mentionedChapters(context, book)] as const
    }),
  )
  const namedCount = [...chaptersByBook.values()].reduce((sum, chapters) => sum + chapters.length, 0)
  const specificVerse = Boolean(verseRef) && namedCount < 2
  // A book named on its own. It is computed here because the topic branch must
  // be skipped before it runs: the lexical plan anchors on the book's own
  // English word (`acts`, `kings`), and the eight verses it returns come from
  // other books. The honest packet for this question is the chapter pointer,
  // which the note chain writes; the gate is in `bareBookSubject`.
  const bareBook = bareBookSubject(question, context)

  if (specificVerse && verseRef) {
    const apiRef = formatVerseForApi(verseRef)
    const verseMs = version === 'AIV' ? 35_000 : LOOKUP_MS
    // The verse and its original-language rows are two independent reads of the
    // same coordinates: neither consumes the other's result, and both caches
    // are keyed by reference, so they overlap. Serial, the second waited for the
    // first's whole network attempt even though it never needed it.
    const [verse, original] = await Promise.all([
      withTimeout(bible.getVerse(apiRef, version), verseMs, null),
      withTimeout(bible.getOriginalLanguageData(apiRef), LOOKUP_MS, []),
    ])
    const usable = isUsableVerse(verse)
    if (usable) {
      const whole = versePassageText(verse.text)
      directVerseClipped = whole.clipped
      passage = {
        reference: verseRef.formatted,
        text: whole.text,
        version: verse.version || version,
      }
    }

    lexicon = dedupeLexicon(original.map(fromOriginal).filter((row): row is LexiconRow => row !== null))
  }

  let namedLoad: NamedLoad | null = null
  // The chapter build is the one path that runs several sequential stages, each
  // with its own ceiling, so it gets one shared deadline: the sum of those
  // ceilings is a wait a slow tail can impose (`PACKET_BUDGET_MS`). The passage
  // is read first and keeps its own 8 s attempt, so a cut always leaves the
  // passage plus whatever else answered, and the note names what did not.
  const chapterDeadline = Date.now() + PACKET_BUDGET_MS
  let crossReferencesCut = false
  let lexiconPartial = false
  let namedWordsCut = false

  // A question that names only a person, theme, or topic has no coordinates:
  // `extractVerseFromQuery` and `mentionedChapters` are both empty, so before
  // this pass the only retrieval left was the lexicon and the reply could not
  // cite a verse. Retrieve whole stored verses through the same read the
  // general mode's `search_scripture` uses, ranked for a pastor. `language` is
  // excluded deliberately: its answer is the word entry, and a topical passage
  // would dilute that purpose.
  let topicLoad: TopicPassage | null = null
  if (!passage && !bareBook && namedCount === 0 && !verseRef && options.mode !== 'language') {
    topicLoad = await loadTopicPassage(question, version, bible, chapterDeadline)
    if (topicLoad) passage = topicLoad.passage
  }
  // The lexicon slice ranks against the story's own wording minus its name. A
  // story name is a name, not a Greek or Hebrew word to gloss; leaving it in
  // would let an English gloss turn the slice into an unrelated entry. Every
  // path that is not the story arm leaves this undefined, so its slice is
  // byte-identical.
  const lexiconQuestion = topicLoad?.lexiconQuestion ?? question

  if (!passage && namedCount > 0) {
    namedLoad = await loadNamedChapters(bible, books, chaptersByBook, version, chapterDeadline)
    if (namedLoad.hits.length > 0) {
      passage = {
        reference: namedLoad.reference,
        text: passageText(namedLoad.hits, CHAPTER_TEXT_CAP),
        version,
      }
    }
  } else if (!passage && !bareBook && (books.length > 0 || phrases.length > 0)) {
    const hits = books.length > 0
      ? await searchNamedBooks(bible, books, chaptersByBook, phrases)
      : await searchEsIndex(phrases[0] || candidateTerms(question)[0] || '')
    if (hits.length > 0) {
      const shown = version === 'ESV'
        ? hits
        : await Promise.all(
            hits.map(async (hit) => {
              const verse = await withTimeout(bible.getVerse(hit.reference, version), LOOKUP_MS, null)
              const text = isUsableVerse(verse) ? verse.text.replace(/^\s*\[\d+\]\s*/, '').trim() : ''
              return text ? { reference: hit.reference, text } : hit
            }),
          )
      const reference = [...new Set(shown.map((hit) => hit.reference))].join('; ')
      const packed = wholeVersePassage(shown, VERSE_TEXT_CAP)
      verseSearchHits = shown
      verseSearchDropped = packed.dropped
      passage = {
        reference,
        text: packed.text,
        version,
      }
    }
  }

  if (lexicon.length === 0 && namedLoad && namedLoad.included.length > 0) {
    const read = await lexiconForChapters(namedLoad.included, question, chapterDeadline)
    lexicon = read.rows
    lexiconPartial = read.chaptersCut > 0 && read.rows.length > 0
    namedWordsCut = read.namedWordsCut
  } else if (lexicon.length === 0 && passage && !namedLoad) {
    // A topic passage's verses are spread across books; the words a reply is
    // most likely to need are those of the chapters the ranking put first, so
    // those are the ones read rather than eight chapters' worth.
    const contextChapters = topicLoad
      ? topicLoad.chapters
      : chaptersInHits(
          passage.reference.split(';').map((reference) => ({ reference: reference.trim(), text: '' })),
        )
    lexicon = (await lexiconForChapters(contextChapters, lexiconQuestion, Date.now() + PACKET_BUDGET_MS, {
      // A topic passage is spread across books, so its slice is the ranking's
      // first chapters, not a chapter the reader named. Function words in that
      // sample are the grammar of the sample, not words the answer needs.
      skipFunctionWords: Boolean(topicLoad),
    })).rows
  }
  if (lexicon.length === 0 && !namedLoad) {
    lexicon = await withTimeout(
      searchLexicon(lexiconQuestion, { includeGloss: options.mode === 'language' }),
      LOOKUP_MS,
      [],
    )
  }

  // A single-verse question keeps its exact verse. A chapter question reads
  // its loaded chapters together, so the six rows speak for the passage the
  // reply is actually about rather than for the verse that happened to sort
  // first.
  const crossLookup = crossReferenceLookup({
    // `namedLoad` means the chapter path built the passage, even when the
    // question also named a verse that could not be read on its own.
    directVerse: specificVerse && namedLoad === null,
    included: namedLoad?.included ?? topicLoad?.chapters ?? [],
    passageReference: passage?.reference ?? null,
  })
  let crossReferences: StudyCrossReference[] = []
  if (crossLookup.chapters.length > 0) {
    const read = await withBudget(
      loadChapterCrossReferences(crossLookup.chapters),
      chapterDeadline,
      4000,
      [] as StudyCrossReference[],
    )
    crossReferences = read.value
    crossReferencesCut = read.degraded
  } else if (crossLookup.verse) {
    crossReferences = await withTimeout(loadCrossReferences(crossLookup.verse), 4000, [])
  }

  let note: string | null = null
  // Whether the question named coordinates the edition could not serve. It
  // gates the AIV sentence below: with a reference that sentence is true, and
  // without one it would claim a text is missing for a reference that was
  // never named — the false note `Tell me about the crucifixion` used to show.
  const referenceNamed = Boolean(verseRef) || namedCount > 0
  // A concept question prints a curated title (`psalms for when I am sad`,
  // `what numbers mean in Scripture`) but does not ask about the book, so no
  // book-scoped note below describes it: not the wide-book pointer, which the
  // gate already refuses, and not the absent-text sentence, which would claim
  // this reply tried to read a book the reader never asked to open.
  const conceptQuestion = asksAboutConcept(question)
  if (topicLoad) {
    note = topicLoad.note
  } else if (namedLoad) {
    note = chapterNote(namedLoad, lexicon.length > 0, {
      crossReferencesUnavailable: crossReferencesCut,
      namedWordsUnavailable: namedWordsCut,
      lexiconPartial,
    })
  } else if (!passage && bareBook) {
    // The reader named one of the curated books and no chapter. The lexical
    // plan was skipped for exactly this arm, so the packet is the note and the
    // book's own text is not claimed. It fires in every mode: the wide-book
    // arm it generalises never looked at the mode either, and curation must not
    // depend on which tab the reader is on.
    note = chapterPointerNote(bareBook.entry)
  } else if (passage && !directVerse && books.length > 0) {
    const scope = books
      .map((book) => {
        const chapters = chaptersByBook.get(book.name) || []
        return chapters.length > 0 ? `${book.name} ${chapters.join(', ')}` : book.name
      })
      .join('; ')
    note = verseSearchNote(scope, phrases, verseSearchHits, verseSearchDropped)
  } else if (!passage && !conceptQuestion && books.some((book) => book.chapters > 16 && (chaptersByBook.get(book.name) || []).length === 0)) {
    const wide = books.filter((book) => book.chapters > 16 && (chaptersByBook.get(book.name) || []).length === 0)
    note = `${wide.map((book) => book.name).join(' and ')} is long; name a chapter and this question can be answered from that chapter.`
  } else if (!passage && (version === 'NLT' || version === 'NIV' || version === 'NRSVue')) {
    note = `${version} is not available right now. Choose another version to read the text.`
  } else if (!passage && version === 'AIV' && referenceNamed) {
    // Genuine: the reader named a verse or chapter and the stored text could
    // not be read, so saying the AIV text is unavailable for that reference
    // is true. The second sentence is model guidance; the first is what the
    // reader sees, so keep the sentence only for this case.
    note = 'The AIV text is not available for this reference. The word entries are still available; say the AIV text is unavailable.'
  } else if (!passage && version === 'AIV' && books.length > 0 && !conceptQuestion) {
    // A named book whose chapter the reader did not give. The text is not
    // missing from the corpus; this packet simply is not about it, so the
    // reader is told that in the same words the other editions use. A concept
    // question is excluded: it reached here only because its title is a word
    // (`what numbers mean in Scripture`), and naming the book would claim a
    // read the reader never asked for.
    note = bookAbsentNote(books, lexicon.length > 0)
  } else if (!passage && version === 'AIV') {
    // No reference was named and no book was resolved: the miss is a word
    // match, not a missing text. Reader-voice, and it never instructs the
    // model.
    note =
      lexicon.length === 0
        ? 'No passage text or word entry is available for this question.'
        : 'No passage text is available for this question.'
  } else if (!passage && books.length > 0 && !conceptQuestion) {
    // The reader named a book whose chapter could not be read (for example a
    // chapter the book does not have). Say so plainly so the reply does not
    // have to infer the absence from a missing passage.
    note = bookAbsentNote(books, lexicon.length > 0)
  } else if (!passage && lexicon.length === 0) {
    note = 'No passage text or word entry is available for this question.'
  } else if (lexicon.length === 0) {
    note = 'No Greek, Hebrew, or Aramaic word entry is available for this question.'
  }

  // The measured corpus has no verse near the cap (longest 1,894 characters on
  // 2026-11-28), but if one ever crosses it the reader is told the text is
  // shortened rather than being handed a fragment as the whole verse.
  if (directVerseClipped) note = note ? `${CLIPPED_VERSE_NOTE} ${note}` : CLIPPED_VERSE_NOTE

  // The edition re-read was started right after the ranking chose the eight
  // references, so it has been running while the lexicon and cross-references
  // were read. Only now is its result needed: the displayed words and their
  // per-verse labels. An AIV packet has no promise and its provisional passage
  // is already final.
  if (topicLoad) {
    passage = packTopicPassage(
      topicLoad.hits,
      topicLoad.edition ? await topicLoad.edition : null,
      topicLoad.reference,
    )
  }

  return {
    version,
    passage,
    lexicon,
    crossReferences,
    note,
  }
}

/**
 * A place the reply may send the reader. Every field is copied from the
 * packet — a passage reference, a cross-reference, or a lexicon number and
 * lemma — so the closed list is evidence, not a suggestion. A model that
 * points at anything else has gone outside the material.
 */
export interface StudyDirection {
  kind: 'passage' | 'cross-reference' | 'lexicon'
  reference?: string
  language?: string
  strongs?: string
  lemma?: string
  /** Present only on cross-references; false is an unverified lead. */
  verified?: boolean
}

/**
 * The pointer universe of one packet. The passage reference may name several
 * chapters or verses separated by semicolons, so each is published on its own
 * and a reply never has to point at a compound string.
 */
export function packetDirections(packet: StudyPacket): StudyDirection[] {
  const directions: StudyDirection[] = []
  const seen = new Set<string>()
  const add = (direction: StudyDirection, key: string) => {
    if (seen.has(key)) return
    seen.add(key)
    directions.push(direction)
  }

  for (const piece of (packet.passage?.reference || '').split(';')) {
    const reference = piece.trim()
    if (!reference) continue
    add({ kind: 'passage', reference }, `passage|${reference}`)
    // A verse reference makes its chapter a real, derivable direction: the
    // chapter is the set the packet's verse belongs to, not a new claim.
    const verse = reference.match(/^(.+?)\s+(\d+):\d+/)
    if (verse) {
      const chapter = `${verse[1]} ${verse[2]}`
      add({ kind: 'passage', reference: chapter }, `passage|${chapter}`)
    }
  }

  // One loaded chapter carries its verse numbers in the text (`[1] … [2] …`),
  // so each verse is a derived direction too. A multi-chapter or compound
  // reference is skipped: repeated markers could not be attributed to one
  // chapter without a second parse.
  const passageReference = (packet.passage?.reference || '').trim()
  const singleChapter = /^[^;:,\u2013\u2014]+?\s+\d+$/.test(passageReference)
    ? passageReference
    : ''
  if (singleChapter && packet.passage?.text) {
    let verseDirections = 0
    for (const line of packet.passage.text.split('\n')) {
      // `passageText` writes one verse per line, each beginning with its own
      // reference; a shortened chapter's last line may be partial, but its
      // reference prefix is still the real one. Sixty covers ordinary
      // chapters; a long chapter (Psalm 119) stops adding duplicate addresses
      // to the prompt, and the passage text itself is still there to quote.
      if (verseDirections >= 60) break
      const match = line.match(/^(.+?\s+\d+:\d+)\s/)
      if (!match) continue
      const reference = match[1].trim()
      add({ kind: 'passage', reference }, `passage|${reference}`)
      verseDirections += 1
    }
  }

  for (const crossReference of packet.crossReferences) {
    const reference = String(crossReference.reference || '').trim()
    if (reference) {
      add(
        { kind: 'cross-reference', reference, verified: crossReference.verified === true },
        `cross-reference|${reference}`,
      )
    }
  }

  for (const row of packet.lexicon) {
    const strongs = String(row.strongsNumber || '').trim()
    const lemma = String(row.lemma || '').trim()
    if (!strongs && !lemma) continue
    add(
      {
        kind: 'lexicon',
        ...(strongs ? { strongs } : {}),
        ...(lemma ? { lemma } : {}),
        language: row.language,
      },
      `lexicon|${row.language}|${strongs}|${lemma}`,
    )
  }

  return directions
}

/**
 * A packet as the general-mode verifier reads evidence, so the same
 * citation-honesty check can run on a packet reply.
 *
 * The packet's own fields are the evidence: the passage text with its
 * references, the cross-reference list as links, and the word entries as
 * terms. Deriving a verse's chapter from its reference is not a new claim —
 * the chapter is the set that verse belongs to — and it is what lets a reply
 * that cites "John 1:14" be checked against a packet whose passage reference
 * is "John 1".
 */
export function packetEvidence(packet: StudyPacket): GeneralEvidence[] {
  const evidence: GeneralEvidence[] = []
  if (packet.passage && packet.passage.text) {
    const references = packet.passage.reference
      .split(';')
      .map((piece) => piece.trim())
      .filter(Boolean)
    const verses = references.filter((reference) => /\d+:\d+/.test(reference))
    const chapters = references.filter((reference) => !/\d+:\d+/.test(reference))
    for (const verse of verses) {
      const match = verse.match(/^(.+?)\s+(\d+):\d+/)
      if (match) chapters.push(`${match[1]} ${match[2]}`)
    }
    evidence.push({
      kind: 'passage',
      reference: references[0] || packet.passage.reference,
      source: packet.passage.version || packet.version,
      text: packet.passage.text,
      ...(verses.length > 0 ? { verses } : {}),
      ...(chapters.length > 0 ? { chapters: [...new Set(chapters)] } : {}),
    })
  }
  for (const row of packet.crossReferences) {
    if (!row.reference) continue
    evidence.push({
      kind: 'cross-reference',
      reference: row.reference,
      source: 'cross-reference',
      text: '',
      links: [row.reference],
    })
  }
  for (const row of packet.lexicon) {
    const strongs = String(row.strongsNumber || '').trim()
    const lemma = String(row.lemma || '').trim()
    if (!strongs && !lemma) continue
    evidence.push({
      kind: 'lexicon',
      reference: [strongs, lemma].filter(Boolean).join(' '),
      source: `${row.language} lexicon`,
      text: `${lemma}${row.transliteration ? ` (${row.transliteration})` : ''}: ${row.gloss}`,
      terms: [[strongs, lemma].filter(Boolean).join(' ')],
    })
  }
  return evidence
}

export function renderPacketForModel(packet: StudyPacket): string {
  return JSON.stringify(
    {
      bibleVersion: packet.passage?.version || packet.version,
      passage: packet.passage
        ? {
            reference: packet.passage.reference,
            text: packet.passage.text,
            // A topic packet can mix the chosen edition with an AIV fallback
            // for a verse that edition could not supply. The model must see
            // which lines those are; an AIV packet carries neither field, so
            // its rendered JSON is unchanged.
            ...(packet.passage.verseVersions?.length
              ? { verseVersions: packet.passage.verseVersions }
              : {}),
            ...(packet.passage.aivFallbackVerses?.length
              ? { aivFallbackVerses: packet.passage.aivFallbackVerses }
              : {}),
            ...(packet.passage.mixedVersion ? { mixedVersion: true } : {}),
          }
        : null,
      lexicon: packet.lexicon.map((row) => ({
        language: row.language,
        strongs: row.strongsNumber || null,
        lemma: row.lemma,
        transliteration: row.transliteration || null,
        gloss: row.gloss,
        form: row.form || null,
        frequency: row.frequency ?? null,
        cognates: row.cognates && row.cognates.length > 0 ? row.cognates : null,
        inChapter: row.inChapter ?? null,
      })),
      crossReferences: packet.crossReferences,
      crossReferencePolicy:
        'verified=false marks an unverified lead, not established evidence. Do not present it as support without saying it is unverified.',
      directions: packetDirections(packet),
      note: packet.note,
    },
    null,
    2,
  )
}
