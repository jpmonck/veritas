/**
 * Lexicon search-ranking benchmark.
 *
 * Runs the real `searchLexiconCatalog` path against the live project for a
 * fixed query set and records the results, so a change to ranking can be
 * compared before/after instead of judged by eye.
 *
 *   node node_modules/tsx/dist/cli.mjs scripts/lexicon-ranking-benchmark.ts --label baseline
 *   node node_modules/tsx/dist/cli.mjs scripts/lexicon-ranking-benchmark.ts --diff baseline after
 *
 * Writes `docs/benchmarks/lexicon-ranking-<label>.json`.
 *
 * Two properties the recording must have, because a previous recording did not:
 *
 * 1. **The language travels with the query.** Records are keyed by
 *    `language:q`, never by array position. `beginning` is asked on both tabs
 *    and must be recorded twice, once per language; joining two files by index
 *    silently reports one language's rows under the other's query. Capture also
 *    refuses to write a record whose hits belong to a different script than the
 *    tab it asked, so a mis-paired row cannot enter the evidence at all.
 * 2. **The expected entry's position is recorded over the whole result set**,
 *    not just the top ten. Greek `charis` moving 3 → 4 inside the page and
 *    Hebrew `law` H8451 leaving the page entirely are both ranking movements;
 *    a top-ten slot is not a measure of either.
 *
 * The query set lives in `scripts/lexicon-benchmark-queries.ts` so the
 * recording and the test that audits it read one list.
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { BENCHMARK_QUERIES, type BenchmarkQuery } from './lexicon-benchmark-queries'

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
  maxRank?: number
  forbidTop?: string[]
  note?: string
  count: number
  /**
   * 1-based position of `expect` in the full result list, or 0 when the entry
   * is absent. This is the number the before/after table must read.
   */
  expectedRank: number
  /** Top ten, in result order, for eyeballing. */
  top: Hit[]
}

interface Recording {
  label: string
  capturedAt: string
  note: string
  records: Recorded[]
}

const RECORDING_NOTE =
  'Live catalogue via searchLexiconCatalog. Records keyed by language:q; top 10 kept, expectedRank measured over the full result list.'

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

/** The Strong's letter a tab's rows must carry. Hebrew and Aramaic share H. */
function expectedScript(language: BenchmarkQuery['language']): RegExp {
  return language === 'greek' ? /^G\d/ : /^H\d/
}

/**
 * Refuse to record a row that does not belong to the tab that asked for it.
 * The failure this guards against — a Hebrew row recorded under a Greek query —
 * is indistinguishable from real evidence once it is written to disk.
 */
function assertScriptAgreement(
  query: BenchmarkQuery,
  words: ReadonlyArray<{ strongsNumber: string }>,
): void {
  const pattern = expectedScript(query.language)
  for (const word of words) {
    if (!pattern.test(word.strongsNumber)) {
      throw new Error(
        `${query.language}:${query.q} returned ${word.strongsNumber}, which is not a ${query.language} number`,
      )
    }
  }
}

function keyOf(record: { language: string; q: string }): string {
  return `${record.language}:${record.q}`
}

async function run(label: string): Promise<void> {
  loadEnvLocal()
  const { searchLexiconCatalog } = await import('../lib/services/lexicon-catalog')
  const records: Recorded[] = []

  for (const query of BENCHMARK_QUERIES) {
    const { words, error } = await searchLexiconCatalog({
      language: query.language,
      q: query.q,
      limit: 40,
    })
    if (error) throw new Error(`${query.q}: ${error}`)
    assertScriptAgreement(query, words)

    const wanted = query.expect ? words.findIndex((word) => word.strongsNumber === query.expect) : -1
    records.push({
      language: query.language,
      q: query.q,
      expect: query.expect,
      maxRank: query.maxRank,
      forbidTop: query.forbidTop,
      note: query.note,
      count: words.length,
      expectedRank: wanted + 1,
      top: words.slice(0, 10).map((word) => ({
        strongsNumber: word.strongsNumber,
        lemma: word.lemma,
        transliteration: word.transliteration,
        frequency: word.frequency,
        head: headOf(word.definition),
      })),
    })
    const top = records[records.length - 1].top.slice(0, 4).map((hit) => hit.strongsNumber)
    console.log(
      `${query.language.padEnd(7)} ${query.q.padEnd(14)} n=${String(words.length).padStart(3)}  ${top.join(' ')}  ${query.expect ?? ''}@${wanted + 1 || '-'}`,
    )
  }

  const out = join(process.cwd(), 'docs', 'benchmarks', `lexicon-ranking-${label}.json`)
  mkdirSync(dirname(out), { recursive: true })
  const recording: Recording = {
    label,
    capturedAt: new Date().toISOString(),
    note: RECORDING_NOTE,
    records,
  }
  writeFileSync(out, `${JSON.stringify(recording, null, 2)}\n`)
  console.log(`\nwrote ${out} (${records.length} queries)`)
}

function read(label: string): Recording {
  return JSON.parse(
    readFileSync(join(process.cwd(), 'docs', 'benchmarks', `lexicon-ranking-${label}.json`), 'utf8'),
  ) as Recording
}

/**
 * The recorded rank of `expect` in a record. Recordings made before
 * `expectedRank` existed only hold the top ten, so fall back to that and say so
 * by returning -1 for "not in the recorded rows" — never 0, which would be
 * indistinguishable from a real absence.
 */
function rankOf(record: Recorded): number {
  if (typeof record.expectedRank === 'number') return record.expectedRank
  if (!record.expect) return 0
  const index = record.top.findIndex((hit) => hit.strongsNumber === record.expect)
  return index < 0 ? -1 : index + 1
}

type Verdict = 'IMPROVED' | 'UNCHANGED' | 'WORSE' | 'CHANGED' | 'NO-EXPECTATION'

function verdictOf(old: Recorded, now: Recorded): Verdict {
  if (!old.expect) return old.top[0]?.strongsNumber === now.top[0]?.strongsNumber ? 'NO-EXPECTATION' : 'CHANGED'
  const before = rankOf(old)
  const after = rankOf(now)
  // -1 means "the old recording never held more than ten rows and the entry was
  // not among them". Absent and off-page are both absent.
  const beforeRank = before < 0 ? 0 : before
  if (beforeRank === 0 && after === 0) return 'UNCHANGED'
  if (beforeRank === 0) return 'IMPROVED'
  if (after === 0) return 'WORSE'
  if (after < beforeRank) return 'IMPROVED'
  if (after > beforeRank) return 'WORSE'
  return 'UNCHANGED'
}

function diff(beforeLabel: string, afterLabel: string): void {
  const before = read(beforeLabel).records
  const after = read(afterLabel).records

  const byKey = new Map(after.map((record) => [keyOf(record), record]))
  const beforeKeys = new Set(before.map(keyOf))
  const missing = [...beforeKeys].filter((key) => !byKey.has(key))
  const extra = [...byKey.keys()].filter((key) => !beforeKeys.has(key))
  if (missing.length > 0 || extra.length > 0) {
    throw new Error(
      `The two recordings do not answer the same queries. missing in ${afterLabel}: ${missing.join(', ') || 'none'}; extra: ${extra.join(', ') || 'none'}`,
    )
  }

  const rows: string[] = []
  let improved = 0
  let unchanged = 0
  let worse = 0
  let changed = 0
  let noExpectation = 0
  const regressions: string[] = []

  for (const old of before) {
    const now = byKey.get(keyOf(old))
    if (!now) throw new Error(`no record for ${keyOf(old)}`)
    const verdict = verdictOf(old, now)
    if (verdict === 'IMPROVED') improved += 1
    else if (verdict === 'WORSE') {
      worse += 1
      regressions.push(`${keyOf(old)} ${old.expect ?? ''}: ${rankOf(old)} -> ${rankOf(now)}`)
    } else if (verdict === 'UNCHANGED') unchanged += 1
    else if (verdict === 'CHANGED') changed += 1
    else noExpectation += 1

    rows.push(
      [
        keyOf(old),
        old.expect ?? '—',
        rankOf(old) || '-',
        rankOf(now) || '-',
        old.top[0]?.strongsNumber ?? '—',
        now.top[0]?.strongsNumber ?? '—',
        `${old.count}->${now.count}`,
        verdict,
      ].join(' | '),
    )
  }

  console.log('query | expected | old rank | new rank | old top-1 | new top-1 | hits | verdict')
  console.log(rows.join('\n'))
  console.log(
    `\nimproved ${improved}  unchanged ${unchanged}  worse ${worse}  changed-top1 ${changed}  no-expectation ${noExpectation}`,
  )
  if (regressions.length > 0) console.log(`regressions:\n  ${regressions.join('\n  ')}`)
}

const args = process.argv.slice(2)
const flag = args[0]
if (flag === '--diff') diff(args[1] ?? 'baseline', args[2] ?? 'after')
else run(flag === '--label' ? args[1] ?? 'baseline' : 'baseline').catch((error) => {
  console.error(error)
  process.exit(1)
})
