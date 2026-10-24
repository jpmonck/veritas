/**
 * Source-text loaders for the scripture fidelity checks.
 *
 * These read the same local corpora the importers use, never a derived index:
 *  - WLC / morphhb OSIS XML (`data/hebrew-raw/wlc`, or a caller-supplied dir)
 *    is the authority for Hebrew and Aramaic. Parsing goes through
 *    `loadOrderedVerseReadings`, so letters nested in `<seg>` are preserved and
 *    a quoted qere is not mistaken for a word absent from scripture.
 *  - STEPBible TAGNT (`data/stepbible`) is the authority for Greek. The
 *    importer's own `parseFile` is reused so position handling cannot drift.
 *  - The Vulgate stays in `audit-latin-forms.py`; the runner shells out to it.
 *
 * Why the derived lexicon JSON files are not used: they only contain forms that
 * were linked to a lemma, so they cannot prove that a word is absent from the
 * source. That mistake caused a previous round of course regressions.
 */
import { readFileSync, readdirSync } from 'node:fs'

import { parseFile, resolveCollisions, type Token } from '../load-stepbible-greek'
import { loadOrderedVerseReadings, loadOrderedVerseWords } from './wlc-word-forms'
import { greekTokens, normalizeGreek, normalizeHebrew } from './scripture-normalize'
import type { VerseRef } from './scripture-reference'

export interface VerseText {
  book: string
  chapter: number
  verse: number
  /** Written (ketiv) words, "/" morpheme separators removed. */
  words: string[]
  /** The same words with their pointing and maqef-separated morphemes intact. */
  rawWords: string[]
  /** Margin reading in verse order, when the verse has a ketiv/qere pair. */
  qere: string[] | null
  /** Pointed margin reading, parallel to `qere`. */
  rawQere: string[] | null
  /** TAGNT positions, for the Greek source-contiguity check. */
  positions?: number[]
  /**
   * Strong's numbers and lexicon lemmas for the ketiv words, parallel to
   * `words`. The fidelity audit ignores these; `check:glosses` uses them to
   * prove that an `href` points at a word that is actually in the quotation.
   * Optional so a corpus without lexical annotation (Swete) simply has none.
   */
  strongs?: (string | null)[]
  lemmas?: (string | null)[]
  /**
   * The source's own morphology string for each word, parallel to `words`.
   * Greek reads TAGNT's `V-PAI-3S`/`N-ASF` codes; Hebrew and Aramaic read
   * morphhb's `HVqp3ms`/`ANcmsd` codes. `report:prerequisites` derives
   * constructions from this column rather than from lesson prose. Optional
   * because Swete's Jonah transcription carries no annotation.
   */
  morph?: (string | null)[]
  /**
   * Greek only: the Nestle-Aland text of this verse, rebuilt from TAGNT's
   * editions and variants columns. The amalgamated `words` stream is a union of
   * every edition's positions, so a Nestle quotation legitimately skips the
   * TR/Byz-only slots. Checking the quotation against this stream as well is
   * what keeps an edition difference from looking like a dropped word.
   */
  nestleWords?: string[]
  /** Morphology for `nestleWords`, parallel to it; the position owns the code. */
  nestleMorph?: (string | null)[]
}

export interface Corpus {
  label: string
  verses: Map<string, VerseText>
  /** `${book}|${chapter}` for every chapter the source actually contains. */
  chapters: Set<string>
  /** `${book}|${chapter}` -> highest verse number present. */
  chapterLastVerse: Map<string, number>
  /**
   * KJV/English verse -> the source's own numbering, where they differ.
   * WLC ships this as VerseMap.xml; a corpus without one leaves it empty.
   */
  englishToSource: Map<string, VerseRef>
}

export function verseKey(book: string, chapter: number, verse: number): string {
  return `${book}|${chapter}|${verse}`
}

export function chapterKey(book: string, chapter: number): string {
  return `${book}|${chapter}`
}

export const WLC_BOOKS: Record<string, string> = {
  Gen: 'Genesis', Exod: 'Exodus', Lev: 'Leviticus', Num: 'Numbers', Deut: 'Deuteronomy',
  Josh: 'Joshua', Judg: 'Judges', Ruth: 'Ruth', '1Sam': '1 Samuel', '2Sam': '2 Samuel',
  '1Kgs': '1 Kings', '2Kgs': '2 Kings', '1Chr': '1 Chronicles', '2Chr': '2 Chronicles',
  Ezra: 'Ezra', Neh: 'Nehemiah', Esth: 'Esther', Job: 'Job', Ps: 'Psalms',
  Prov: 'Proverbs', Eccl: 'Ecclesiastes', Song: 'Song of Songs', Isa: 'Isaiah',
  Jer: 'Jeremiah', Lam: 'Lamentations', Ezek: 'Ezekiel', Dan: 'Daniel',
  Hos: 'Hosea', Joel: 'Joel', Amos: 'Amos', Obad: 'Obadiah', Jonah: 'Jonah',
  Mic: 'Micah', Nah: 'Nahum', Hab: 'Habakkuk', Zeph: 'Zephaniah', Hag: 'Haggai',
  Zech: 'Zechariah', Mal: 'Malachi',
}

function buildCorpus(
  label: string,
  verses: Map<string, VerseText>,
  englishToSource: Map<string, VerseRef> = new Map(),
): Corpus {
  const chapters = new Set<string>()
  const chapterLastVerse = new Map<string, number>()
  for (const verse of verses.values()) {
    const key = chapterKey(verse.book, verse.chapter)
    chapters.add(key)
    const last = chapterLastVerse.get(key) ?? 0
    if (verse.verse > last) chapterLastVerse.set(key, verse.verse)
  }
  return { label, verses, chapters, chapterLastVerse, englishToSource }
}

/**
 * KJV -> WLC verse map from the codex's own VerseMap.xml. The courses and the
 * reader UI cite English numbering, so Genesis 31:55 means WLC 32:1 and
 * Exodus 8:25 means WLC 8:21. Without this the audit invents out-of-range
 * references; with it, only a genuinely impossible reference is an error.
 */
function loadWlcVerseMap(dir: string): Map<string, VerseRef> {
  const map = new Map<string, VerseRef>()
  let xml: string
  try {
    xml = readFileSync(`${dir}/VerseMap.xml`, 'utf8')
  } catch {
    return map
  }
  for (const match of xml.matchAll(/<verse\s+wlc="([^"]+)"\s+kjv="([^"]+)"[^>]*\/>/g)) {
    const wlcParts = match[1].split('.')
    const kjvParts = match[2].split('.')
    if (wlcParts.length < 3 || kjvParts.length < 3) continue
    const book = WLC_BOOKS[kjvParts[0]] ?? WLC_BOOKS[wlcParts[0]]
    const wlcBook = WLC_BOOKS[wlcParts[0]]
    if (!book || !wlcBook) continue
    const key = verseKey(book, Number(kjvParts[1]), Number(kjvParts[2]))
    map.set(key, { book: wlcBook, chapter: Number(wlcParts[1]), verse: Number(wlcParts[2]) })
  }
  return map
}

/**
 * Parse every WLC book in a directory. `VerseMap.xml` and any non-OSIS file is
 * skipped. Throws when the directory has no books, so a missing corpus is a
 * loud failure rather than an empty "pass".
 */
export function loadWlcCorpus(dir: string, onlyBooks?: Set<string>): Corpus {
  const all = readdirSync(dir).filter((name) => name.endsWith('.xml') && name !== 'VerseMap.xml')
  if (!all.length) throw new Error(`no WLC XML books found in ${dir}`)
  const verses = new Map<string, VerseText>()
  let books = 0
  for (const name of all) {
    const code = name.replace(/\.xml$/, '')
    const book = WLC_BOOKS[code]
    if (!book) continue
    if (onlyBooks && !onlyBooks.has(book)) continue
    const xml = readFileSync(`${dir}/${name}`, 'utf8')
    // The lemma attribute lives on the same `<w>` nodes as the written form.
    // Read it in a second pass rather than changing `loadOrderedVerseReadings`,
    // whose return type four annotation tools depend on. Only ketiv words are
    // annotated; a qere quotation leaves `strongs` empty and the gloss gate
    // skips it rather than guessing at a margin reading's number.
    const lexicalByOsis = new Map<
      string,
      { strongs: (string | null)[]; lemmas: (string | null)[]; morphs: (string | null)[] }
    >()
    for (const verse of loadOrderedVerseWords(xml)) {
      const numbers = verse.words.map((word) => {
        const match = word.lemma.match(/(\d+)(?:\s*[a-z])?\s*$/)
        return match ? `H${Number(match[1])}` : null
      })
      lexicalByOsis.set(verse.osisID, {
        strongs: numbers,
        lemmas: verse.words.map((word) => {
          const match = word.lemma.match(/^[a-z]+\/(.+)$/)
          return match ? match[1] : word.lemma
        }),
        morphs: verse.words.map((word) => word.morph || null),
      })
    }
    for (const verse of loadOrderedVerseReadings(xml)) {
      const parts = verse.osisID.split('.')
      if (parts.length < 3) continue
      const chapter = Number(parts[1])
      const number = Number(parts[2])
      if (!Number.isFinite(chapter) || !Number.isFinite(number)) continue
      const lexical = lexicalByOsis.get(verse.osisID)
      // `words` drops a morpheme that normalises to nothing, while the
      // morphology column stays aligned to the written `<w>` nodes. Keep the
      // surviving written indices so `words`, `morph` and the Strong's column
      // cannot drift apart.
      const kept = verse.ketiv
        .map((word, index) => ({ norm: normalizeHebrew(word), index }))
        .filter((entry) => entry.norm.length > 0)
      const morphs = lexical && lexical.morphs.length === verse.ketiv.length
        ? kept.map((entry) => lexical.morphs[entry.index])
        : []
      verses.set(verseKey(book, chapter, number), {
        book,
        chapter,
        verse: number,
        words: kept.map((entry) => entry.norm),
        rawWords: verse.ketiv.map((word) => word.replace(/\//g, '')),
        qere: verse.qere ? verse.qere.map(normalizeHebrew).filter(Boolean) : null,
        rawQere: verse.qere ? verse.qere.map((word) => word.replace(/\//g, '')) : null,
        strongs: lexical?.strongs ?? [],
        lemmas: lexical?.lemmas ?? [],
        morph: morphs.length === kept.length ? morphs : [],
      })
    }
    books += 1
  }
  if (!books) throw new Error(`no recognised WLC books in ${dir}`)
  return buildCorpus(`WLC (${books} books, ${dir})`, verses, loadWlcVerseMap(dir))
}

/**
 * Parse the two TAGNT files with the loader's own parser. Tokens are grouped by
 * verse and ordered by the `#position` the source assigns, so the audit sees
 * one slot per position even where editions differ.
 *
 * Each Greek verse also carries `nestleWords`, the Nestle-Aland reading rebuilt
 * from the `editions` and variants columns. The amalgamated stream is a union:
 * a TR/Byz-only word still owns a position. Without the second stream every
 * quote of the critical text would look non-contiguous whenever the traditional
 * text has a plus in the middle of it, which is how the 153-entry allowance in
 * scripts/fidelity-baseline.json came to exist.
 */
export function loadGreekCorpus(paths: string[]): Corpus {
  const tokens: Token[] = []
  for (const path of paths) {
    const parsed = parseFile(readFileSync(path, 'utf8'))
    if (parsed.unparsed.length || parsed.unusable.length) {
      throw new Error(
        `${path}: ${parsed.unparsed.length} unparsed and ${parsed.unusable.length} unusable TAGNT lines`,
      )
    }
    tokens.push(...parsed.tokens)
  }
  if (!tokens.length) throw new Error('no TAGNT tokens parsed')
  const byVerse = new Map<string, Token[]>()
  const nestleByVerse = new Map<string, Map<number, string>>()
  // Morphology belongs to the position, not the edition: a variant reading at a
  // shared position carries the same parse. Keeping it beside the Nestle form
  // lets report:prerequisites read constructions from lines that only match the
  // edition stream (a Nestle quotation skipping a TR/Byz-only slot).
  const nestleMorphByVerse = new Map<string, Map<number, string>>()
  // The Nestle stream needs every raw token: at a shared position the Nestle
  // reading can be a variant of the headword that resolveCollisions discards.
  for (const token of tokens) {
    const form = nestleForm(token)
    if (!form) continue
    const key = verseKey(token.book, token.chapter, token.verse)
    if (token.morph) {
      const morphs = nestleMorphByVerse.get(key) ?? new Map<number, string>()
      if (!morphs.has(token.position)) morphs.set(token.position, token.morph)
      nestleMorphByVerse.set(key, morphs)
    }
    const positions = nestleByVerse.get(key) ?? new Map<number, string>()
    // TAGNT prints one headword per position per edition group. Two different
    // Nestle readings at one position would mean the variant column changed
    // shape; fail loudly rather than silently choosing one and shrinking the
    // stream the audit trusts.
    const existing = positions.get(token.position)
    if (existing !== undefined && existing !== form) {
      throw new Error(
        `TAGNT ${key} position ${token.position}: two Nestle readings (${existing}, ${form})`,
      )
    }
    if (existing === undefined) positions.set(token.position, form)
    nestleByVerse.set(key, positions)
  }
  for (const token of resolveCollisions(tokens)) {
    const key = verseKey(token.book, token.chapter, token.verse)
    const list = byVerse.get(key) ?? []
    list.push(token)
    byVerse.set(key, list)
  }
  const verses = new Map<string, VerseText>()
  for (const [key, list] of byVerse) {
    list.sort((a, b) => a.position - b.position)
    const first = list[0]
    const nestle = nestleByVerse.get(key)
    // One filtered pass keeps `words`, `strongs` and `lemmas` index-aligned:
    // `auditLines` slices them by the same offset.
    const kept = list
      .map((token) => ({
        word: normalizeGreek(token.form),
        strongs: token.strongs || null,
        lemma: token.lemma || null,
        morph: token.morph || null,
      }))
      .filter((entry) => entry.word.length > 0)
    verses.set(key, {
      book: first.book,
      chapter: first.chapter,
      verse: first.verse,
      words: kept.map((entry) => entry.word),
      rawWords: list.map((token) => token.form),
      qere: null,
      rawQere: null,
      positions: list.map((token) => token.position),
      strongs: kept.map((entry) => entry.strongs),
      lemmas: kept.map((entry) => entry.lemma),
      morph: kept.map((entry) => entry.morph),
      nestleWords: nestle
        ? [...nestle.keys()].sort((a, b) => a - b).map((position) => nestle.get(position) as string)
        : [],
      nestleMorph: nestle
        ? [...nestle.keys()]
            .sort((a, b) => a - b)
            .map((position) => nestleMorphByVerse.get(key)?.get(position) ?? null)
        : [],
    })
  }
  return buildCorpus(`TAGNT (${paths.length} files)`, verses)
}

/**
 * Swete's Septuagint, the Greek Old Testament the Corpus stage quotes.
 *
 * TAGNT is a New Testament corpus, so without this loader the Jonah lessons had
 * no witness at all: their 52 quotations were parked as unresolved. The file is
 * `texts/DONE/41.Jonas.txt` from github.com/sleeptillseven/LXX-Swete, a
 * corrected transcription of Henry Barclay Swete, *The Old Testament in Greek*
 * (Cambridge; the lessons cite the 1909 printing), vol. III. The transcription
 * reads σκιᾷ at Jonah 4:5, which is what the lesson quotes. The edition is
 * public domain; the transcription is CC BY-NC-SA 4.0 per the repository's
 * license.md (its generated docs page mistakenly says CC BY-SA). Retrieved
 * 2026-10-24 and fetched into `data/lxx-swete/` (gitignored) by CI, never
 * committed.
 *
 * One verse per line, `41.<chapter>.<verse> <text>`; the file carries no
 * apparatus, so there is no qere or edition stream to reconstruct.
 */
export function loadLxxCorpus(path: string): Corpus {
  const verses = new Map<string, VerseText>()
  for (const line of readFileSync(path, 'utf8').split(/\r?\n/)) {
    const match = line.match(/^41\.(\d+)\.(\d+)\s+(.+)$/)
    if (!match) continue
    const chapter = Number(match[1])
    const verse = Number(match[2])
    const text = match[3].trim()
    verses.set(verseKey('Jonah', chapter, verse), {
      book: 'Jonah',
      chapter,
      verse,
      words: greekTokens(text),
      rawWords: text.split(/\s+/).filter(Boolean),
      qere: null,
      rawQere: null,
    })
  }
  if (!verses.size) throw new Error(`no Swete Jonah verses parsed from ${path}`)
  return buildCorpus(`Swete LXX (Jonah, ${path})`, verses)
}

/**
 * The Nestle-Aland form at this token's position, preferring NA28 and falling
 * back to NA27 where TAGNT records the two differently. A token may carry the
 * Nestle reading as a variant of another edition's headword (John 8:3 reads
 * ἐπί where TR prints ἐν), so the variants column is consulted too.
 */
function nestleForm(token: Token): string | null {
  for (const edition of ['NA28', 'NA27']) {
    if (token.editions.includes(edition)) return normalizeGreek(token.form)
    const variant = token.variants.find((candidate) => candidate.editions.includes(edition))
    if (variant) return normalizeGreek(variant.form)
  }
  return null
}
