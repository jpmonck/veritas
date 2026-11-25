/**
 * Dry-run ledger for Gregory the Great's *Dialogues*.
 *
 * The source is Internet Archive OCR, so there is no transcription to diff
 * against. The reconciliation the importer enforces instead is structural: every
 * non-blank line of the slice claimed exactly once, every normalisation counted,
 * every chapter in sequence. This script prints that ledger from the same
 * extractor the importer uses, so the audit quotes a measurement rather than a
 * claim.
 *
 *   npx tsx scripts/dialogues-ledger.ts /path/to/dialoguesofstgre0000henr_djvu.txt
 *
 * With no path it downloads the catalogued item. Read-only: writes no rows.
 */
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'

import { normalizeWhitespace } from './lib/ccel/parse'
import { extractDialogues } from './lib/ccel/sections'

const SOURCE_URL = 'https://archive.org/download/dialoguesofstgre0000henr/dialoguesofstgre0000henr_djvu.txt'
/** The item the catalog names: 557,253 bytes, measured 2026-11-25. */
const SOURCE_SHA256 = 'f24b15c4ab1b19be83729069b8614e57e42ed200da16bb290a32c9066c099932'

async function read(path: string | undefined): Promise<{ raw: string; origin: string }> {
  if (path) return { raw: readFileSync(path, 'utf8'), origin: path }
  const response = await fetch(SOURCE_URL)
  if (!response.ok) throw new Error(`${SOURCE_URL} answered ${response.status}`)
  return { raw: await response.text(), origin: SOURCE_URL }
}

async function main(): Promise<void> {
const { raw, origin } = await read(process.argv[2])
const sha256 = createHash('sha256').update(raw).digest('hex')
const report = extractDialogues(normalizeWhitespace(raw))

const totalClaims = Object.values(report.claims).reduce((sum, value) => sum + value, 0)
const discarded = Object.entries(report.claims)
  .filter(([role]) => !['body', 'heading', 'title', 'bookSubtitle'].includes(role))
  .reduce((sum, [, value]) => sum + value, 0)

if (process.argv.includes('--json')) {
  console.log(JSON.stringify({ origin, sha256, ...report }, null, 2))
} else {
  console.log(`source            ${origin}`)
  console.log(`sha256            ${sha256}${sha256 === SOURCE_SHA256 ? ' (matches the catalogued item)' : ' (DIFFERS from the catalogued item)'}`)
  console.log(`slice             lines ${report.slice.firstLine}-${report.slice.lastLine}, ${report.slice.nonBlankLines} non-blank`)
  console.log(`rows              ${report.rows}`)
  for (const book of report.chapters) {
    console.log(`  Book ${book.book}          chapters ${book.first}-${book.last} (${book.count})`)
  }
  console.log(`lines by role     ${totalClaims} claimed of ${report.slice.nonBlankLines} non-blank`)
  for (const [role, value] of Object.entries(report.claims).sort((a, b) => b[1] - a[1])) {
    console.log(`  ${role.padEnd(16)}${value}`)
  }
  console.log(`  page furniture  ${discarded}`)
  console.log('transformations')
  for (const [rule, value] of Object.entries(report.transformations).sort((a, b) => b[1] - a[1])) {
    console.log(`  ${rule.padEnd(32)}${value}`)
  }
  console.log('recovered headings')
  for (const entry of report.recovered) {
    console.log(`  Book ${entry.book} ch ${entry.chapter}: "${entry.printedHeading}" -> "${entry.printedTitle}"`)
  }
  console.log('words')
  console.log(`  source slice tokens      ${report.words.sourceSlice}`)
  console.log(`  body lines tokens        ${report.words.sourceBodyLines}`)
  console.log(`  stored body tokens       ${report.words.storedBody}`)
  console.log(`  stored heading tokens    ${report.words.storedHeading}`)
  console.log('  by role', report.words.byClaim)
  for (const section of report.sections) {
    const first = section.text.split('\n')[0]
    console.log(`  ${String(section.bookNumber)}/${String(section.chapterNumber).padStart(2)} ${section.heading.slice(0, 72)}`)
    console.log(`       ${first.slice(0, 96)}`)
  }
}
}

main().catch((error: unknown) => {
  console.error(error)
  process.exit(1)
})
