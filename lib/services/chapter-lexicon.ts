import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { BIBLE_BOOKS } from '@/lib/constants/books'
import { englishChapterSources } from '@/lib/bible/hebrew-versification'
import { spokenReading } from '@/lib/services/spoken-reading'
import type { LexiconLanguage } from '@/lib/services/lexicon-catalog'
import {
  mergeAramaicVerseRows,
  type OccurrenceRowOrigin,
} from '@/lib/services/occurrence-merge'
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
  language: LexiconLanguage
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
  language: LexiconLanguage
  textBase: TextBase | null
  origin?: OccurrenceRowOrigin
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

function shortGloss(definition: string): string {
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
  // sense follows on the next line.
  const line = lines.find((line) => !/^\[[^\]]*\]$/.test(line)) ?? lines[0] ?? ''
  // Greek rows open with an etymology clause that ends in ");" ("compare G5316
  // (φαίνω)); luminousness …"). That clause is not a gloss; take the sense
  // that follows it before the ";" and "|" cuts below.
  const etymology = line.indexOf(');')
  const head = (etymology >= 0 && etymology < 160 ? line.slice(etymology + 2) : line)
    .split('|')[0]
    .split(';')[0]
    .trim()
  const words = head.split(' ').filter(Boolean).slice(0, 6).join(' ')
  let gloss = words
  // A cut after six words can still stop inside a parenthesis ("used (alone").
  // Never publish half a bracket, and never slice a word in half.
  const open = gloss.lastIndexOf('(')
  if (open >= 0 && !gloss.slice(open).includes(')')) gloss = gloss.slice(0, open)
  // The opposite cut: the etymology clause's own ")" closed a bracket this
  // line no longer carries.
  if ((gloss.match(/\)/g) || []).length > (gloss.match(/\(/g) || []).length) {
    gloss = gloss.replace(/\)+$/, '')
  }
  return gloss.replace(/[\s,;:]+$/, '').trim()
}

function bare(value: string): string {
  return value.normalize('NFD').replace(/[\u0591-\u05C7\u0300-\u036f/־\p{P}]/gu, '')
}

function sameForm(left: string, right: string): boolean {
  return Boolean(right) && bare(left) === bare(right)
}

function toWord(form: string, row: RawWord | undefined, language: LexiconLanguage): ChapterLexiconWord {
  return {
    form,
    phonetic: spokenReading(language, form, row?.phonetic || ''),
    strongsNumber: row?.strongsNumber || '',
    lemma: row?.lemma || '',
    gloss: row?.gloss || '',
    language,
    origin: row?.origin ?? 'primary',
    textBase: row?.textBase ?? null,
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
  language: LexiconLanguage,
  book: string,
  chapter: number,
): Promise<RawWord[]> {
  const table = language === 'greek' ? 'greek_occurrences' : language === 'hebrew' ? 'hebrew_occurrences' : 'aramaic_occurrences'
  const wordTable = language === 'greek' ? 'greek_words' : language === 'hebrew' ? 'hebrew_words' : 'aramaic_words'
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
        let request = client
          .from(table)
          .select(`verse, form, context_window${baseColumn}, ${candidate}, ${wordTable}(lemma, transliteration, phonetic, strongs_number, definition)`)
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
        language,
        textBase: language === 'greek' ? asTextBase(item.text_base) : null,
      })
    }
    if (data.length < 1000) break
  }

  return rows.filter((row) => row.verse > 0)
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

  const grouped = new Map<number, RawWord[]>()
  for (const language of languagesFor(book, chapter)) {
    // `hebrew_occurrences` and `aramaic_occurrences` share the Leningrad/MT
    // numbering, so both need the split. Greek does not move. Daniel is the
    // first book where this matters for Aramaic: its Aramaic chapters 4–6 are
    // the split ones.
    const sources = language === 'greek'
      ? [{ chapter, verseFrom: 1, verseTo: 999, displayOffset: 0 }]
      : englishChapterSources(book, chapter)
    for (const source of sources) {
      const rows = await loadRows(client, language, book, source.chapter)
      for (const row of rows) {
        if (row.verse < source.verseFrom || row.verse > source.verseTo) continue
        const displayVerse = row.verse + source.displayOffset
        const list = grouped.get(displayVerse) || []
        list.push({ ...row, verse: displayVerse })
        grouped.set(displayVerse, list)
      }
    }
  }

  const verses = [...grouped.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([verse, rows]) => {
      // `aramaic_occurrences` is a partial derivative of
      // `hebrew_occurrences`, so a chapter with any Aramaic row must be read
      // as the union of both tables. The old code kept the Aramaic rows and
      // dropped the Hebrew backfill (Ezra 4:9 showed 7 of its 17 words). The
      // union still prevents the duplicate it was guarding against: the
      // merge is keyed by `word_index`, and the Aramaic row wins wherever
      // both tables have that position.
      const aramaic = rows.filter((row) => row.language === 'aramaic')
      if (aramaic.length === 0) {
        return buildVerse(verse, rows, rows[0]?.language ?? 'hebrew')
      }

      const merged = mergeAramaicVerseRows(
        aramaic.map((row) => ({ ...row, word_index: row.index })),
        rows
          .filter((row) => row.language === 'hebrew')
          .map((row) => ({ ...row, word_index: row.index })),
      ).map(({ row, origin }) => ({ ...row, origin }))

      // The verse is Aramaic even when position 1 was backfilled; deriving
      // the language from `merged[0]` would hand the whole verse to Hebrew
      // pronunciation and the Hebrew screen-reader tag.
      return buildVerse(verse, merged, 'aramaic')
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
