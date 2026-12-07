/**
 * Verify the curated bare book-name index against the canon and the note rule.
 *
 * The index (`lib/services/book-name-index.ts`) is a hand-curated map, so its
 * claims are about this corpus rather than about the Bible. This script checks
 * the static half — every book exists, the chapter count is the longest listed
 * book's real count, the title resolves through the same by-name rule
 * `mentionedBooks` uses, the cue matches the title, and the sentence is
 * reader-voice — and prints the recorded standalone-word counts so a reader can
 * see the evidence each entry rests on. It is read-only and needs no network.
 *
 * The counts themselves are dated evidence from 2026-12-07 (rows in
 * `cached_translations` with `translation_style = 'theological'` and
 * `generation_mode = 'auto'` that print the standalone word); re-measure them
 * with `scripts/tmp` style paging when the corpus changes. This script does not
 * re-read the corpus, so it cannot fail on corpus drift.
 *
 *   node --env-file=.env.local npx tsx scripts/verify-book-name-index.ts
 *
 * Exit code 1 on any failure.
 */

import { BIBLE_BOOKS } from '../lib/constants/books'
import {
  BARE_BOOK_ENTRIES,
  chapterPointerNote,
  type BareBookEntry,
} from '../lib/services/book-name-index'

interface Failure {
  entry: BareBookEntry
  reason: string
}

function resolve(name: string): { chapters: number } | null {
  return BIBLE_BOOKS.find((book) => book.name === name) ?? null
}

function main(): void {
  const failures: Failure[] = []
  const ids = new Set<string>()
  const titles = new Set<string>()

  for (const entry of BARE_BOOK_ENTRIES) {
    if (ids.has(entry.id)) failures.push({ entry, reason: `duplicate id ${entry.id}` })
    ids.add(entry.id)
    if (titles.has(entry.book)) failures.push({ entry, reason: `duplicate title ${entry.book}` })
    titles.add(entry.book)

    const books = entry.books.map((name) => ({ name, book: resolve(name) }))
    for (const { name, book } of books) {
      if (!book) failures.push({ entry, reason: `${name} is not a canonical book name` })
    }
    const found = books.filter((item) => item.book)
    if (found.length === 0) continue

    const longest = Math.max(...found.map((item) => item.book!.chapters))
    if (entry.chapters !== longest) {
      failures.push({
        entry,
        reason: `chapters is ${entry.chapters}, but the longest listed book is ${longest}`,
      })
    }

    // The detector resolves a single-book title by its canonical name, so the
    // title must be that name. A collection title names no canonical book and
    // is the one exception, documented in the entry.
    if (entry.books.length === 1) {
      if (entry.book !== entry.books[0]) {
        failures.push({
          entry,
          reason: `title "${entry.book}" is not the canonical name "${entry.books[0]}"`,
        })
      }
      if (!resolve(entry.book)) {
        failures.push({ entry, reason: `the detector cannot resolve "${entry.book}"` })
      }
    } else if (resolve(entry.book)) {
      failures.push({
        entry,
        reason: `a collection title must not also be a book name ("${entry.book}")`,
      })
    }

    if (!entry.cues.some((cue) => cue.test(entry.book))) {
      failures.push({ entry, reason: `no cue matches the title "${entry.book}"` })
    }

    const pointer = chapterPointerNote(entry)
    if (/AIV|not available|say the|unavailable/i.test(pointer)) {
      failures.push({ entry, reason: `the pointer is model-addressed or claims missing text: ${pointer}` })
    }
    if (
      !/name (?:a book and )?a chapter and this question can be answered from that chapter\.$/.test(
        pointer,
      )
    ) {
      failures.push({ entry, reason: `the pointer does not end with the reader instruction: ${pointer}` })
    }
    if (entry.standalone < 0) failures.push({ entry, reason: 'standalone must be a row count' })

    console.log(
      `${entry.id.padEnd(14)} ${entry.book.padEnd(14)} ${String(entry.chapters).padStart(3)} chapters, ` +
        `${String(entry.standalone).padStart(3)} standalone rows  ${pointer}`,
    )
  }

  for (const entry of BARE_BOOK_ENTRIES) {
    for (const other of BARE_BOOK_ENTRIES) {
      if (other.id === entry.id) continue
      if (other.cues.some((cue) => cue.test(entry.book)) && other.words.some((word) => entry.words.includes(word))) {
        failures.push({ entry, reason: `the title is also matched by ${other.id}` })
      }
    }
  }

  if (failures.length > 0) {
    console.error(`\n${failures.length} book-name-index failure(s):`)
    for (const failure of failures) console.error(`- ${failure.entry.id}: ${failure.reason}`)
    process.exitCode = 1
    return
  }
  console.log(`\n${BARE_BOOK_ENTRIES.length} bare book entries verified.`)
}

main()
