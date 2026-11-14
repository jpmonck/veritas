/**
 * Lexicon search-ranking benchmark.
 *
 * Runs the real `searchLexiconCatalog` path against the live project for a
 * fixed query set and records the top results, so a change to ranking can be
 * compared before/after instead of judged by eye.
 *
 *   node node_modules/tsx/dist/cli.mjs scripts/lexicon-ranking-benchmark.ts --label baseline
 *
 * Writes `docs/benchmarks/lexicon-ranking-<label>.json`. `--diff <a> <b>`
 * prints the before/after table between two recorded files. The query set is
 * deliberately broad: common and rare English glosses, transliterations,
 * Strong's numbers, lemmas in the original script, and words whose English
 * gloss is genuinely ambiguous.
 *
 * The script reads `SUPABASE_URL` / `SUPABASE_SERVICE_ROLE_KEY` from the
 * environment or `.env.local`. It never writes to the database.
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { join, dirname } from 'node:path'

interface Query {
  language: 'hebrew' | 'greek' | 'aramaic'
  q: string
  /** What the reader presumably wants, for the before/after table. */
  expect?: string
  note?: string
}

interface Hit {
  strongsNumber: string
  lemma: string
  transliteration: string
  frequency: number
  /** First line of the stored definition, trimmed, for eyeballing. */
  head: string
}

interface Recorded {
  language: string
  q: string
  expect?: string
  note?: string
  count: number
  top: Hit[]
}

const QUERIES: Query[] = [
  // English glosses, common.
  { language: 'hebrew', q: 'beginning', expect: 'H7225', note: 'Genesis 1:1 word; the reported defect' },
  { language: 'hebrew', q: 'brother', expect: 'H251' },
  { language: 'hebrew', q: 'head', expect: 'H7218' },
  { language: 'hebrew', q: 'morning', expect: 'H1242' },
  { language: 'hebrew', q: 'lord', expect: 'H113' },
  { language: 'hebrew', q: 'first', expect: 'H7223' },
  { language: 'hebrew', q: 'east', expect: 'H6924' },
  { language: 'hebrew', q: 'heavens', expect: 'H8064' },
  { language: 'hebrew', q: 'earth', expect: 'H776' },
  { language: 'hebrew', q: 'create', expect: 'H1254' },
  { language: 'hebrew', q: 'light', expect: 'H216' },
  { language: 'hebrew', q: 'covenant', expect: 'H1285' },
  { language: 'hebrew', q: 'spirit', expect: 'H7307' },
  { language: 'hebrew', q: 'peace', expect: 'H7965' },
  { language: 'hebrew', q: 'mercy', expect: 'H2617' },
  { language: 'hebrew', q: 'glory', expect: 'H3519' },
  // English glosses, rarer.
  { language: 'hebrew', q: 'sackcloth', expect: 'H8242' },
  { language: 'hebrew', q: 'abomination', expect: 'H8441' },
  { language: 'hebrew', q: 'cleave', note: 'rare verb, split senses' },
  // Deliberately ambiguous single English words.
  { language: 'hebrew', q: 'love', expect: 'H157' },
  { language: 'hebrew', q: 'day', expect: 'H3117' },
  { language: 'hebrew', q: 'hand', expect: 'H3027' },
  { language: 'hebrew', q: 'said', expect: 'H559' },
  { language: 'hebrew', q: 'father', expect: 'H1' },
  // Transliterations (also covered by the fused-form contract).
  { language: 'hebrew', q: 'bereshit', expect: 'H7225' },
  { language: 'hebrew', q: "b'reshit", expect: 'H7225' },
  { language: 'hebrew', q: 'bərēšîṯ', expect: 'H7225' },
  { language: 'hebrew', q: 'Bereshit', expect: 'H7225' },
  { language: 'hebrew', q: 'reshit', expect: 'H7225' },
  { language: 'hebrew', q: 'hashamayim', expect: 'H8064' },
  { language: 'hebrew', q: 'hesed', expect: 'H2617' },
  { language: 'hebrew', q: 'shalom', expect: 'H7965' },
  { language: 'hebrew', q: 'elohim', expect: 'H430' },
  { language: 'hebrew', q: 'torah', expect: 'H8451' },
  // Strong's numbers: must be exactly one row.
  { language: 'hebrew', q: 'H7225', expect: 'H7225' },
  { language: 'hebrew', q: 'h7225', expect: 'H7225' },
  { language: 'hebrew', q: 'H430', expect: 'H430' },
  { language: 'hebrew', q: 'H1254', expect: 'H1254' },
  // Lemmas in the original script.
  { language: 'hebrew', q: 'רֵאשִׁית', expect: 'H7225' },
  { language: 'hebrew', q: 'אֱלֹהִים', expect: 'H430' },
  { language: 'hebrew', q: 'אָח', expect: 'H251' },
  // Greek: glosses, transliterations, numbers.
  { language: 'greek', q: 'beginning', expect: 'G746' },
  { language: 'greek', q: 'love', expect: 'G26' },
  { language: 'greek', q: 'word', expect: 'G3056' },
  { language: 'greek', q: 'grace', expect: 'G5485' },
  { language: 'greek', q: 'faith', expect: 'G4102' },
  { language: 'greek', q: 'light', expect: 'G5457' },
  { language: 'greek', q: 'life', expect: 'G2222' },
  { language: 'greek', q: 'day', expect: 'G2250' },
  { language: 'greek', q: 'logos', expect: 'G3056' },
  { language: 'greek', q: 'agape', expect: 'G26' },
  { language: 'greek', q: 'charis', expect: 'G5485' },
  { language: 'greek', q: 'λόγος', expect: 'G3056' },
  { language: 'greek', q: 'G3056', expect: 'G3056' },
  { language: 'greek', q: 'G26', expect: 'G26' },
  // Aramaic.
  { language: 'aramaic', q: 'king', expect: 'H4430' },
  { language: 'aramaic', q: 'son', expect: 'H1247' },
  // Typos: the phonetic path must stay useful.
  { language: 'hebrew', q: 'chesed', note: 'sound-key spelling of hesed' },
  { language: 'greek', q: 'logoz', note: 'one-edit typo of logos' },
]

function loadEnvLocal(): void {
  for (const name of ['SUPABASE_URL', 'SUPABASE_SERVICE_ROLE_KEY']) {
    if (process.env[name]) continue
    try {
      const text = readFileSync(join(process.cwd(), '.env.local'), 'utf8')
      for (const line of text.split('\n')) {
        const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/)
        if (!match || process.env[match[1]]) continue
        process.env[match[1]] = match[2].replace(/^["']|["']$/g, '')
      }
    } catch {
      /* no .env.local: rely on the environment */
    }
  }
}

function headOf(definition: string): string {
  return definition.split('\n')[0].trim().slice(0, 120)
}

async function run(label: string): Promise<void> {
  loadEnvLocal()
  const { searchLexiconCatalog } = await import('../lib/services/lexicon-catalog')
  const records: Recorded[] = []

  for (const query of QUERIES) {
    const { words, error } = await searchLexiconCatalog({
      language: query.language,
      q: query.q,
      limit: 40,
    })
    if (error) throw new Error(`${query.q}: ${error}`)
    records.push({
      language: query.language,
      q: query.q,
      expect: query.expect,
      note: query.note,
      count: words.length,
      top: words.slice(0, 10).map((word) => ({
        strongsNumber: word.strongsNumber,
        lemma: word.lemma,
        transliteration: word.transliteration,
        frequency: word.frequency,
        head: headOf(word.definition),
      })),
    })
    const top = records[records.length - 1].top.slice(0, 4).map((hit) => hit.strongsNumber)
    console.log(`${query.language.padEnd(7)} ${query.q.padEnd(14)} n=${String(words.length).padStart(3)}  ${top.join(' ')}`)
  }

  const out = join(process.cwd(), 'docs', 'benchmarks', `lexicon-ranking-${label}.json`)
  mkdirSync(dirname(out), { recursive: true })
  writeFileSync(
    out,
    `${JSON.stringify(
      {
        label,
        capturedAt: new Date().toISOString(),
        note: 'Live catalogue via searchLexiconCatalog. Top 10 per query, original order.',
        records,
      },
      null,
      2,
    )}\n`,
  )
  console.log(`\nwrote ${out} (${records.length} queries)`)
}

function rankOf(record: Recorded, strongs: string): number {
  const index = record.top.findIndex((hit) => hit.strongsNumber === strongs)
  return index < 0 ? 0 : index + 1
}

function diff(beforeLabel: string, afterLabel: string): void {
  const read = (label: string) =>
    JSON.parse(
      readFileSync(join(process.cwd(), 'docs', 'benchmarks', `lexicon-ranking-${label}.json`), 'utf8'),
    ) as { records: Recorded[] }
  const before = read(beforeLabel).records
  const after = read(afterLabel).records
  const rows: string[] = []
  let improved = 0
  let unchanged = 0
  let worse = 0
  for (let index = 0; index < before.length; index += 1) {
    const old = before[index]
    const now = after[index]
    if (!now) continue
    const oldTop = old.top[0]?.strongsNumber ?? '—'
    const newTop = now.top[0]?.strongsNumber ?? '—'
    const wanted = old.expect ?? ''
    const oldRank = wanted ? rankOf(old, wanted) : 0
    const newRank = wanted ? rankOf(now, wanted) : 0
    let verdict = 'UNCHANGED'
    if (wanted) {
      if (oldRank === 0 && newRank > 0) verdict = 'IMPROVED'
      else if (oldRank > 0 && newRank === 0) verdict = 'WORSE'
      else if (newRank > 0 && oldRank > 0 && newRank < oldRank) verdict = 'IMPROVED'
      else if (newRank > oldRank) verdict = 'WORSE'
    } else if (oldTop !== newTop) {
      verdict = 'CHANGED'
    }
    if (verdict === 'IMPROVED') improved += 1
    else if (verdict === 'WORSE') worse += 1
    else unchanged += 1
    rows.push(
      [
        `${old.language}:${old.q}`,
        oldTop,
        newTop,
        oldRank || '-',
        newRank || '-',
        `${old.count}->${now.count}`,
        verdict,
      ].join(' | '),
    )
  }
  console.log('query | old top-1 | new top-1 | old rank | new rank | hits | verdict')
  console.log(rows.join('\n'))
  console.log(`\nimproved ${improved}  unchanged ${unchanged}  worse ${worse}`)
}

const args = process.argv.slice(2)
const flag = args[0]
if (flag === '--diff') diff(args[1] ?? 'baseline', args[2] ?? 'after')
else run(flag === '--label' ? args[1] ?? 'baseline' : 'baseline').catch((error) => {
  console.error(error)
  process.exit(1)
})
