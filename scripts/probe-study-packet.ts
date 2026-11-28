/**
 * Wall-time probe for `buildStudyPacket` on a chapter question.
 *
 * Why: a 2026-11-28 reading of `buildStudyPacket('John 1', 'KJV')` printed after
 * 386 s while a competing probe also stalled. Every stage in the chapter path
 * has its own timeout, none had a shared budget, so the claim "collectively
 * unbounded" needed measuring rather than believing. This script measures the
 * real function, alone, twice per chapter, and attributes the time by the one
 * seam every stage shares: `fetch`.
 *
 * It patches `globalThis.fetch` before importing the service, so every provider
 * call (helloao, bible-api.com, ESV, Biblia) and every Supabase REST read is
 * recorded with its own start, end and status. Stage attribution is by table
 * and host, which is 1:1 with the stage that issued the call: occurrence and
 * lexicon tables belong to the chapter-lexicon stage, `cross_references` to the
 * cross-reference stage, the Bible hosts to the passage stage.
 *
 * Read-only, and it writes nothing. Usage:
 *
 *   node node_modules/tsx/dist/cli.mjs --env-file=.env.local \
 *     scripts/probe-study-packet.ts [--json <path>]
 */
import { writeFileSync } from 'node:fs'

interface FetchRecord {
  start: number
  end: number
  ms: number
  url: string
  status: string
}

const records: FetchRecord[] = []
const realFetch = globalThis.fetch
const probeStart = performance.now()

globalThis.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
  const url =
    typeof input === 'string'
      ? input
      : input instanceof URL
        ? input.toString()
        : input.url
  const start = performance.now() - probeStart
  try {
    const response = await realFetch(input, init)
    const end = performance.now() - probeStart
    records.push({ start, end, ms: end - start, url, status: String(response.status) })
    return response
  } catch (error) {
    const end = performance.now() - probeStart
    records.push({
      start,
      end,
      ms: end - start,
      url,
      status: error instanceof Error ? error.name : 'error',
    })
    throw error
  }
}

const CHAPTERS: Array<{ label: string; book: string; chapter: number }> = [
  { label: 'John 1', book: 'John', chapter: 1 },
  { label: 'Genesis 1', book: 'Genesis', chapter: 1 },
  { label: 'Psalms 119', book: 'Psalms', chapter: 119 },
  { label: 'Nahum 1', book: 'Nahum', chapter: 1 },
]

type Stage = 'passage' | 'lexicon' | 'cross-references' | 'other'

function host(url: string): string {
  try {
    return new URL(url).host
  } catch {
    return 'invalid'
  }
}

function stageOf(url: string): Stage {
  const h = host(url)
  if (/helloao|bible-api|esv\.org|biblia\.com|unfoldingword|biblesupersearch/.test(h)) return 'passage'
  if (/supabase/.test(h)) {
    if (/\/cross_references/.test(url)) return 'cross-references'
    if (/cross_references/.test(url)) return 'cross-references'
    return 'lexicon'
  }
  return 'other'
}

interface StageSummary {
  stage: Stage
  requests: number
  spanMs: number
  sumMs: number
  maxMs: number
}

function summarise(slice: readonly FetchRecord[]): StageSummary[] {
  const stages: Stage[] = ['passage', 'lexicon', 'cross-references', 'other']
  return stages
    .map((stage) => {
      const rows = slice.filter((row) => stageOf(row.url) === stage)
      if (rows.length === 0) return null
      const first = Math.min(...rows.map((row) => row.start))
      const last = Math.max(...rows.map((row) => row.end))
      return {
        stage,
        requests: rows.length,
        spanMs: Math.round(last - first),
        sumMs: Math.round(rows.reduce((sum, row) => sum + row.ms, 0)),
        maxMs: Math.round(Math.max(...rows.map((row) => row.ms))),
      } satisfies StageSummary
    })
    .filter((row): row is StageSummary => row !== null)
}

function fmt(n: number): string {
  return `${Math.round(n)} ms`
}

async function main(): Promise<void> {
  const { buildStudyPacket } = await import('../lib/services/study-context')

  console.log(`probe pid ${process.pid}; node ${process.version}`)
  console.log('cold = first call in this process, warm = immediate second call')
  console.log('')

  const report: unknown[] = []

  for (const target of CHAPTERS) {
    for (const round of ['cold', 'warm'] as const) {
      records.length = 0
      const started = performance.now()
      const packet = await buildStudyPacket(target.label, 'KJV')
      const total = performance.now() - started
      const slice = [...records]
      const stages = summarise(slice)

      console.log(`== ${target.label} (${round}) ==`)
      console.log(`  total            ${fmt(total)} (function return)`)
      console.log(
        `  passage          ${packet.passage ? `${packet.passage.reference} · ${packet.passage.text.length} chars` : 'null'}`,
      )
      console.log(`  lexicon rows     ${packet.lexicon.length}`)
      console.log(`  cross references ${packet.crossReferences.length}`)
      console.log(`  note             ${packet.note ?? 'null'}`)
      for (const st of stages) {
        console.log(
          `  stage ${st.stage.padEnd(17)} requests ${String(st.requests).padStart(2)} · span ${fmt(st.spanMs)} · sum ${fmt(st.sumMs)} · max ${fmt(st.maxMs)}`,
        )
      }
      const slowest = [...slice].sort((a, b) => b.ms - a.ms).slice(0, 8)
      for (const row of slowest) {
        console.log(
          `    ${fmt(row.ms).padStart(9)}  ${row.status.padEnd(4)} ${host(row.url)}${new URL(row.url).pathname}${new URL(row.url).search ? '?…' : ''}`,
        )
      }
      console.log('')

      report.push({
        chapter: target.label,
        round,
        totalMs: Math.round(total),
        passageChars: packet.passage?.text.length ?? 0,
        lexiconRows: packet.lexicon.length,
        crossReferences: packet.crossReferences.length,
        note: packet.note,
        stages,
        requests: slice.map((row) => ({
          startMs: Math.round(row.start),
          ms: Math.round(row.ms),
          status: row.status,
          stage: stageOf(row.url),
          host: host(row.url),
          path: new URL(row.url).pathname,
          search: new URL(row.url).search,
        })),
      })
    }
  }

  const jsonIndex = process.argv.indexOf('--json')
  if (jsonIndex >= 0 && process.argv[jsonIndex + 1]) {
    writeFileSync(process.argv[jsonIndex + 1], JSON.stringify(report, null, 2))
    console.log(`wrote ${process.argv[jsonIndex + 1]}`)
  }
}

main().then(
  () => process.exit(0),
  (error) => {
    console.error(error)
    process.exit(1)
  },
)
