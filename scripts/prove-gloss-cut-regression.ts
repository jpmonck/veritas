/**
 * Proof: the "no gloss for this Greek word" card, before and after `7b2539d`.
 *
 * The reader's complaint (2026-11-18) was about Greek hover cards saying the
 * record "holds no gloss text". That was not a data gap: `shortGloss` cut every
 * stored definition at the first `);` in the whole string, and
 * `greek_words.definition` is a field dump whose derivation clause closes with
 * `);`, so every record short enough for that bracket to sit inside 160
 * characters was sliced past its end and returned "".
 *
 * `7b2539d` (2026-11-17) replaced the rule. This script runs *both* rules over
 * the live table, so the class is measured rather than asserted:
 *
 *   node --env-file=.env.local node_modules/tsx/dist/cli.mjs \
 *     scripts/prove-gloss-cut-regression.ts
 *
 * Read-only, $0, no model call. Exit 2 when the current rule blanks any row.
 */
import { createClient } from '@supabase/supabase-js'

import { readOnlyClient } from './lib/read-only-client'
import { headGlossIsFragment, shortGloss } from '@/lib/services/chapter-lexicon'

process.env.LOG_LEVEL = process.env.LOG_LEVEL || 'error'

/** `shortGloss` as it stood at `7b2539d^` — verbatim, for the before count. */
function legacyShortGloss(definition: string): string {
  const lines = definition
    .split('\n')
    .map((line) => line.replace(/\s+/g, ' ').trim())
    .filter(Boolean)
  const line = lines.find((candidate) => !/^\[[^\]]*\]$/.test(candidate)) ?? lines[0] ?? ''
  const etymology = line.indexOf(');')
  const head = (etymology >= 0 && etymology < 160 ? line.slice(etymology + 2) : line)
    .split('|')[0]
    .split(';')[0]
    .trim()
  const words = head.split(' ').filter(Boolean).slice(0, 6).join(' ')
  let gloss = words
  const open = gloss.lastIndexOf('(')
  if (open >= 0 && !gloss.slice(open).includes(')')) gloss = gloss.slice(0, open)
  if ((gloss.match(/\)/g) || []).length > (gloss.match(/\(/g) || []).length) {
    gloss = gloss.replace(/\)+$/, '')
  }
  return gloss.replace(/[\s,;:]+$/, '').trim()
}

interface Row {
  strongs_number: string
  lemma: string | null
  definition: string | null
}

async function main(): Promise<void> {
  const url = process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) throw new Error('SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY are required')
  const supabase = readOnlyClient(createClient(url, key, { auth: { persistSession: false } }))

  const rows: Row[] = []
  for (let from = 0; ; from += 1_000) {
    const { data, error } = await supabase
      .from('greek_words')
      .select('strongs_number,lemma,definition')
      .order('id', { ascending: true })
      .range(from, from + 999)
      .returns<Row[]>()
    if (error) throw new Error(error.message)
    const batch = data ?? []
    rows.push(...batch)
    if (batch.length < 1_000) break
  }

  let legacyEmpty = 0
  let currentEmpty = 0
  let fragments = 0
  const examples: Array<{ strongs: string; lemma: string; legacy: string; current: string }> = []
  for (const row of rows) {
    const definition = row.definition ?? ''
    const legacy = legacyShortGloss(definition)
    const current = shortGloss(definition)
    if (!legacy) legacyEmpty += 1
    if (!current) currentEmpty += 1
    if (headGlossIsFragment(current)) fragments += 1
    if (examples.length < 8 && (!legacy || !current)) {
      examples.push({
        strongs: row.strongs_number,
        lemma: (row.lemma ?? '').trim(),
        legacy: legacy || '(empty)',
        current: current || '(empty)',
      })
    }
  }

  console.log(
    JSON.stringify(
      {
        rows: rows.length,
        legacyRuleEmpty: legacyEmpty,
        currentRuleEmpty: currentEmpty,
        currentFragmentHeads: fragments,
        examples,
      },
      null,
      2,
    ),
  )

  if (currentEmpty > 0) {
    console.error(`FAIL: the current rule blanks ${currentEmpty} of ${rows.length} Greek rows`)
    process.exit(2)
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : String(error))
  process.exit(1)
})
