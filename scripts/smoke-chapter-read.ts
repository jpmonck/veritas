#!/usr/bin/env tsx
/**
 * Production smoke check: a chapter that renders can never render short.
 *
 * WHY THIS EXISTS
 *
 * Two production incidents shipped scripture that was silently absent from the
 * default reading surface:
 *
 *   - `aa2a706`: `/word/read` truncated a long AIV chapter mid-chapter
 *     (Matthew 26 stopped at verse 62 on one load, 72 on another; 73-75 never
 *     appeared) and said nothing.
 *   - `9146e20`: `/word/read` ESV on a long chapter showed a blank pane with
 *     no error, because an `AbortError` was swallowed.
 *
 * The unit suite now pins the request shape and the failure branches
 * (`tests/components/reader-silent-absence.test.ts`,
 * `chapter-passage-rendered.test.ts`, the route tests). Those cannot see a
 * deployed instance: they stub the data layer. This script reads the deployed
 * pages and endpoints and counts what is actually served.
 *
 * WHAT IT ASSERTS (per chapter in `CHAPTER_SMOKE_SAMPLE`)
 *
 *   1. `GET /read/<book>/<chapter>` returns 200, is not the read-failure page,
 *      renders exactly the edition's printed verse numbers as `<article>`s,
 *      and every one of those articles carries a non-empty English line.
 *   2. `GET /api/translation/aiv-chapter` returns `status: "ok"` with the full
 *      measured count, a contiguous verse list, non-empty text, and
 *      `complete: true` (the sample is chosen from chapters whose cache is
 *      complete today — an incomplete one is a finding, not an excuse).
 *   3. `POST /api/bible/verse` with WEB returns the full count, contiguous,
 *      `complete: true`, non-empty text. WEB is used deliberately: it is one
 *      provider document and has no `bibleChapterFanout` charge. Requesting
 *      ESV here would spend the 30/day anonymous fan-out quota that real
 *      readers need.
 *
 * COST
 *
 *   model spend:  $0.00 — no `/api/translation/ai`, no generation path.
 *   durable quota: 0 — neither endpoint route consumes `translationAi` or
 *                  `bibleChapterFanout` (see `lib/rate-limit/policies.ts`).
 *   burst brake:  three requests per case against the per-instance 300/minute
 *                  `GLOBAL_BURST`; the default 11-case sample costs 33.
 *   database:     reads only. `cached_translations` is never written.
 *
 * USAGE
 *
 *   npm run smoke:chapters
 *   npm run smoke:chapters -- --base-url http://localhost:3000
 *   npm run smoke:chapters -- --only matthew/26 --only psalms/119
 *   npm run smoke:chapters -- --json
 *   npm run smoke:chapters -- --self-test   # proves a failure exits non-zero
 *
 * Exit codes: 0 all checks pass, 1 a check failed, 2 usage/connection error.
 * The self-test deliberately corrupts the first expectation and requires 1.
 */
import { load } from 'cheerio'

import {
  CHAPTER_SMOKE_SAMPLE,
  caseLabel,
  chapterExpectation,
  type ChapterSmokeCase,
  type ChapterExpectation,
} from './lib/chapter-smoke-sample'

const DEFAULT_BASE_URL = 'https://www.veritasapp.au'
const REQUEST_TIMEOUT_MS = 30_000

interface Options {
  baseUrl: string
  only: string[]
  json: boolean
  selfTest: boolean
}

interface CheckResult {
  label: string
  ok: boolean
  detail: string
}

interface CaseResult {
  label: string
  why: string
  checks: CheckResult[]
  expected: ChapterExpectation
}

function usage(message: string): never {
  console.error(`smoke:chapters: ${message}`)
  console.error(
    [
      'Usage: npm run smoke:chapters -- [--base-url URL] [--only book/chapter]... [--json] [--self-test]',
      `Default base URL: ${DEFAULT_BASE_URL}`,
    ].join('\n'),
  )
  process.exit(2)
}

function parseArgs(argv: readonly string[]): Options {
  const options: Options = {
    baseUrl: DEFAULT_BASE_URL,
    only: [],
    json: false,
    selfTest: false,
  }
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index]
    if (arg === '--base-url') {
      const value = argv[index + 1]
      if (!value) usage('--base-url needs a value')
      options.baseUrl = value.replace(/\/+$/, '')
      index += 1
    } else if (arg.startsWith('--base-url=')) {
      options.baseUrl = arg.slice('--base-url='.length).replace(/\/+$/, '')
    } else if (arg === '--only') {
      const value = argv[index + 1]
      if (!value) usage('--only needs book/chapter')
      options.only.push(value)
      index += 1
    } else if (arg.startsWith('--only=')) {
      options.only.push(arg.slice('--only='.length))
    } else if (arg === '--json') {
      options.json = true
    } else if (arg === '--self-test') {
      options.selfTest = true
    } else if (arg === '--help' || arg === '-h') {
      console.log('See the header of scripts/smoke-chapter-read.ts for usage.')
      process.exit(0)
    } else {
      usage(`unknown argument “${arg}”`)
    }
  }
  if (!/^https?:\/\//.test(options.baseUrl)) usage('--base-url must start with http:// or https://')
  return options
}

function selectCases(options: Options): ChapterSmokeCase[] {
  if (options.only.length === 0) {
    return options.selfTest ? [CHAPTER_SMOKE_SAMPLE[0]] : [...CHAPTER_SMOKE_SAMPLE]
  }
  const byLabel = new Map(CHAPTER_SMOKE_SAMPLE.map((entry) => [caseLabel(entry), entry]))
  const selected: ChapterSmokeCase[] = []
  for (const wanted of options.only) {
    const found = byLabel.get(wanted)
    if (!found) {
      usage(`“${wanted}” is not in the sample. Known: ${[...byLabel.keys()].join(', ')}`)
    }
    selected.push(found)
  }
  return selected
}

async function request(url: string, init?: RequestInit): Promise<Response> {
  return fetch(url, { ...init, signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS) })
}

function shortError(error: unknown): string {
  if (error instanceof Error) {
    return error.name === 'TimeoutError'
      ? `no response within ${REQUEST_TIMEOUT_MS / 1000}s`
      : error.message
  }
  return String(error)
}

function missingNumbers(expected: readonly number[], actual: ReadonlySet<number>): number[] {
  return expected.filter((verse) => !actual.has(verse))
}

function extraNumbers(expected: readonly number[], actual: ReadonlySet<number>): number[] {
  const wanted = new Set(expected)
  return [...actual].filter((verse) => !wanted.has(verse)).sort((left, right) => left - right)
}

function compareNumbers(expected: readonly number[], actual: readonly number[]): CheckResult | null {
  const actualSet = new Set(actual)
  const missing = missingNumbers(expected, actualSet)
  const extra = extraNumbers(expected, actualSet)
  if (missing.length === 0 && extra.length === 0) return null
  const parts: string[] = []
  if (missing.length > 0) parts.push(`missing ${summariseNumbers(missing)}`)
  if (extra.length > 0) parts.push(`unexpected ${summariseNumbers(extra)}`)
  return { label: 'verses', ok: false, detail: parts.join('; ') }
}

/** `3, 4, 5, 9` for short runs; `3-57` for long ones. */
function summariseNumbers(numbers: readonly number[]): string {
  if (numbers.length === 0) return ''
  const sorted = [...numbers].sort((left, right) => left - right)
  const runs: string[] = []
  let start = sorted[0]
  let previous = sorted[0]
  for (const value of sorted.slice(1)) {
    if (value === previous + 1) {
      previous = value
      continue
    }
    runs.push(start === previous ? String(start) : `${start}-${previous}`)
    start = value
    previous = value
  }
  runs.push(start === previous ? String(start) : `${start}-${previous}`)
  return runs.join(', ')
}

/** The page-level check: article count, per-article content, failure copy. */
function checkRenderedPage(html: string, expected: ChapterExpectation): CheckResult[] {
  const $ = load(html)
  const results: CheckResult[] = []

  const articleNumbers = $('article[id]')
    .map((_, element) => {
      const id = $(element).attr('id') ?? ''
      const match = /^v(\d+)$/.exec(id)
      return match ? Number(match[1]) : null
    })
    .get()
    .filter((value): value is number => value !== null)
    .sort((left, right) => left - right)

  const countIssue = compareNumbers(expected.printedNumbers, articleNumbers)
  results.push(
    countIssue
      ? { ...countIssue, label: 'page verses' }
      : {
          label: 'page verses',
          ok: true,
          detail: `${articleNumbers.length}/${expected.printedNumbers.length} articles`,
        },
  )

  const blank: number[] = []
  for (const verse of expected.printedNumbers) {
    const article = $(`article[id="v${verse}"]`)
    const english = article.find('p[lang="en"]').first().text().trim()
    // A named absence is not a blank container: the page explains it. What may
    // never happen is neither text nor an explanation.
    const explained = /No cached AIV rendering|stored but withheld|identical to verse/i.test(
      article.text(),
    )
    if (english.length === 0 && !explained) blank.push(verse)
  }
  results.push({
    label: 'no blank verse',
    ok: blank.length === 0,
    detail:
      blank.length === 0
        ? 'every article has text or a named absence'
        : `blank: ${summariseNumbers(blank)}`,
  })

  const errorPage = html.includes('could not be read for this chapter just now')
  results.push({
    label: 'no read-failure page',
    ok: !errorPage,
    detail: errorPage ? 'the page rendered its corpus-read-failure branch' : 'content branch rendered',
  })

  // The page is server-rendered; a shell without articles is the blank pane in
  // its deployed form.
  results.push({
    label: 'server-rendered',
    ok: articleNumbers.length > 0,
    detail: articleNumbers.length > 0 ? 'verse articles present in HTML' : 'no verse articles in HTML',
  })

  return results
}

async function checkCase(
  options: Options,
  entry: ChapterSmokeCase,
  expected: ChapterExpectation,
): Promise<CaseResult> {
  const checks: CheckResult[] = []
  const label = caseLabel(entry)

  // 1. The server-rendered chapter page.
  try {
    const response = await request(`${options.baseUrl}/read/${entry.slug}/${entry.chapter}`, {
      headers: { accept: 'text/html' },
    })
    if (response.status !== 200) {
      checks.push({
        label: 'page status',
        ok: false,
        detail: `HTTP ${response.status}`,
      })
    } else {
      checks.push({ label: 'page status', ok: true, detail: '200' })
      checks.push(...checkRenderedPage(await response.text(), expected))
    }
  } catch (error) {
    checks.push({ label: 'page status', ok: false, detail: shortError(error) })
  }

  // 2. The one-request AIV chapter read.
  try {
    const query = new URLSearchParams({
      book: entry.book,
      chapter: String(entry.chapter),
      uiLanguage: 'en',
    })
    const response = await request(
      `${options.baseUrl}/api/translation/aiv-chapter?${query.toString()}`,
    )
    const body = (await response.json().catch(() => null)) as
      | {
          success?: boolean
          status?: string
          expected?: number
          complete?: boolean
          missing?: unknown
          verses?: Array<{ verse?: unknown; text?: unknown }>
        }
      | null

    if (response.status !== 200 || !body?.success || body.status !== 'ok') {
      checks.push({
        label: 'aiv read',
        ok: false,
        detail: `HTTP ${response.status}, status=${body?.status ?? 'no body'}`,
      })
    } else {
      const numbers = (body.verses ?? [])
        .map((row) => row.verse)
        .filter((verse): verse is number => Number.isInteger(verse))
      const textIssues = (body.verses ?? []).filter(
        (row) => typeof row.text !== 'string' || row.text.trim().length === 0,
      ).length

      const issues: string[] = []
      if (body.expected !== expected.aivNumbers.length) {
        issues.push(`expected ${body.expected}, table ${expected.aivNumbers.length}`)
      }
      const countIssue = compareNumbers(expected.aivNumbers, numbers)
      if (countIssue) issues.push(countIssue.detail)
      if (textIssues > 0) issues.push(`${textIssues} empty verse text`)
      if (body.complete !== true) {
        const missingCount = Array.isArray(body.missing) ? body.missing.length : 'unknown'
        issues.push(`complete=${String(body.complete)}, missing=${String(missingCount)}`)
      }

      checks.push({
        label: 'aiv read',
        ok: issues.length === 0,
        detail:
          issues.length === 0
            ? `${numbers.length}/${expected.aivNumbers.length} verses`
            : issues.join('; '),
      })
    }
  } catch (error) {
    checks.push({ label: 'aiv read', ok: false, detail: shortError(error) })
  }

  // 3. The traditional edition the reader falls back to. WEB: no fan-out quota.
  try {
    const response = await request(`${options.baseUrl}/api/bible/verse`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ reference: `${entry.book} ${entry.chapter}`, version: 'WEB' }),
    })
    const body = (await response.json().catch(() => null)) as
      | {
          success?: boolean
          complete?: boolean
          verses?: Array<{ verse?: unknown; text?: unknown }>
          error?: unknown
        }
      | null

    if (response.status !== 200 || !body?.success || !Array.isArray(body.verses)) {
      checks.push({
        label: 'WEB read',
        ok: false,
        detail: `HTTP ${response.status}${body?.error ? `, ${String(body.error)}` : ''}`,
      })
    } else {
      const numbers = body.verses
        .map((row) => row.verse)
        .filter((verse): verse is number => Number.isInteger(verse))
      const textIssues = body.verses.filter(
        (row) => typeof row.text !== 'string' || row.text.trim().length === 0,
      ).length

      const issues: string[] = []
      const countIssue = compareNumbers(expected.webNumbers, numbers)
      if (countIssue) issues.push(countIssue.detail)
      if (textIssues > 0) issues.push(`${textIssues} empty verse text`)
      if (body.complete !== true) issues.push(`complete=${String(body.complete)}`)

      checks.push({
        label: 'WEB read',
        ok: issues.length === 0,
        detail:
          issues.length === 0
            ? `${numbers.length}/${expected.webNumbers.length} verses`
            : issues.join('; '),
      })
    }
  } catch (error) {
    checks.push({ label: 'WEB read', ok: false, detail: shortError(error) })
  }

  return { label, why: entry.why, checks, expected }
}

function printHuman(results: readonly CaseResult[], baseUrl: string, requests: number): void {
  console.log('')
  console.log(`Chapter content smoke — ${baseUrl}`)
  console.log(
    `${results.length} chapters, ${requests} requests, $0 model spend, 0 durable quota (burst brake only)`,
  )
  console.log('')
  for (const result of results) {
    const ok = result.checks.every((check) => check.ok)
    console.log(`${ok ? 'PASS' : 'FAIL'}  ${result.label}  (${result.why})`)
    for (const check of result.checks) {
      console.log(`        ${check.ok ? 'ok  ' : 'FAIL'} ${check.label}: ${check.detail}`)
    }
  }
  const failedCases = results.filter((result) => result.checks.some((check) => !check.ok))
  const failedChecks = results.flatMap((result) =>
    result.checks.filter((check) => !check.ok).map((check) => `${result.label} ${check.label}`),
  )
  console.log('')
  if (failedChecks.length === 0) {
    console.log(`All checks passed (${results.length} chapters).`)
  } else {
    console.log(
      `${failedCases.length} of ${results.length} chapters failed; ${failedChecks.length} failing checks.`,
    )
    for (const check of failedChecks) console.log(`  - ${check}`)
  }
  console.log('')
}

async function main(): Promise<void> {
  const options = parseArgs(process.argv.slice(2))
  const cases = selectCases(options)

  const expectations = new Map<string, ChapterExpectation>()
  for (const entry of cases) {
    try {
      expectations.set(caseLabel(entry), chapterExpectation(entry))
    } catch (error) {
      console.error(`smoke:chapters: ${shortError(error)}`)
      process.exit(2)
    }
  }

  if (options.selfTest) {
    // Corrupt one expectation on purpose and require the checker to notice.
    // A guard that cannot fail is not a guard; this proves the failure path
    // with two requests instead of trusting the code by inspection.
    const first = caseLabel(cases[0])
    const expectation = expectations.get(first)!
    expectations.set(first, {
      ...expectation,
      printedNumbers: [...expectation.printedNumbers, 999],
    })
    console.log(`self-test: ${first} now expects a verse 999 that does not exist`)
  }

  const results: CaseResult[] = []
  for (const entry of cases) {
    results.push(await checkCase(options, entry, expectations.get(caseLabel(entry))!))
  }

  const requests = results.length * 3
  const failures = results.flatMap((result) =>
    result.checks.filter((check) => !check.ok).map((check) => `${result.label} ${check.label}`),
  )

  if (options.json) {
    console.log(
      JSON.stringify(
        {
          baseUrl: options.baseUrl,
          requests,
          modelSpend: 0,
          durableQuota: 0,
          ok: failures.length === 0,
          failures,
          results: results.map((result) => ({
            label: result.label,
            why: result.why,
            ok: result.checks.every((check) => check.ok),
            checks: result.checks,
            expected: result.expected,
          })),
        },
        null,
        2,
      ),
    )
  } else {
    printHuman(results, options.baseUrl, requests)
  }

  const failed = failures.length > 0
  if (options.selfTest) {
    if (failed) {
      console.log('self-test: the checker failed the corrupted expectation as intended.')
      process.exit(0)
    }
    console.error('self-test: the corrupted expectation passed. The checker is not checking.')
    process.exit(2)
  }
  process.exit(failed ? 1 : 0)
}

void main().catch((error) => {
  console.error(`smoke:chapters: unexpected failure: ${shortError(error)}`)
  process.exit(2)
})
