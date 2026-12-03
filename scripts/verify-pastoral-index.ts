/**
 * Re-read the pastoral index against the corpus it cites.
 *
 * The index in `lib/services/pastoral-index.ts` claims two things per verse: the
 * reference exists in `cached_translations`, and the stored AIV text prints the
 * `quote` recorded beside it. Both claims are checkable and neither is a
 * comment, so this script checks them:
 *
 * - a theme carries at most eight verses (the packet's own cap) and no
 *   reference twice;
 * - every reference is present in the corpus under the stored filters the
 *   packet uses (`en` / `theological` / `auto`, not quarantined);
 * - every quote is a whitespace-normalised, case-insensitive substring of that
 *   reference's stored text.
 *
 * It exits non-zero on the first theme that fails, so it can gate a corpus
 * import. Re-run it after any `cached_translations` rewrite: a re-grade that
 * changes wording is exactly the event this file exists to catch.
 *
 * Usage:
 *   node --env-file=.env.local node_modules/tsx/dist/cli.mjs \
 *     scripts/verify-pastoral-index.ts
 */
import { readStoredVersesByReference } from '@/lib/services/general-tools'
import { ALL_PASTORAL_THEMES } from '@/lib/services/pastoral-index'

const VERSE_CAP = 8

function normalise(text: string): string {
  return text.replace(/\s+/g, ' ').trim().toLowerCase()
}

async function main() {
  let failures = 0
  for (const theme of ALL_PASTORAL_THEMES) {
    const problems: string[] = []
    if (theme.verses.length === 0) problems.push('no verses')
    if (theme.verses.length > VERSE_CAP) problems.push(`${theme.verses.length} verses > ${VERSE_CAP}`)
    if (theme.cues.length === 0) problems.push('no cues')
    const seen = new Set<string>()
    for (const verse of theme.verses) {
      if (seen.has(verse.reference)) problems.push(`duplicate reference ${verse.reference}`)
      seen.add(verse.reference)
      if (!verse.quote.trim()) problems.push(`${verse.reference} has no quote`)
    }

    const read = await readStoredVersesByReference(theme.verses.map((verse) => verse.reference))
    if (!read) {
      problems.push('read failed (client unconfigured or request error)')
    } else {
      const byReference = new Map(read.map((hit) => [hit.reference, hit]))
      for (const verse of theme.verses) {
        const hit = byReference.get(verse.reference)
        if (!hit) {
          problems.push(`${verse.reference} absent from cached_translations`)
          continue
        }
        if (!normalise(hit.text).includes(normalise(verse.quote))) {
          problems.push(`${verse.reference} does not print "${verse.quote}"`)
        }
      }
      if (read.length !== theme.verses.length) {
        problems.push(`read returned ${read.length} of ${theme.verses.length} references`)
      }
    }

    if (problems.length > 0) {
      failures += 1
      console.error(`FAIL ${theme.id}`)
      for (const problem of problems) console.error(`     ${problem}`)
    } else {
      console.log(`ok   ${theme.id.padEnd(14)} ${theme.verses.length} verses verified`)
    }
  }
  const total = ALL_PASTORAL_THEMES.reduce((sum, theme) => sum + theme.verses.length, 0)
  console.log(
    `${ALL_PASTORAL_THEMES.length} themes, ${total} verses, ${failures} theme${failures === 1 ? '' : 's'} failed`,
  )
  if (failures > 0) process.exit(1)
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
