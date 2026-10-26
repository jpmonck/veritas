/**
 * Command-line front end shared by:
 *   - scripts/import-ccel-texts.ts        (npm run import:ccel)
 *   - scripts/import-ccel-fulltexts.ts    (npm run import:ccel-fulltexts, deprecated shim)
 *
 * Both entry points use the same catalog, the same chunker, and the same key.
 * That is deliberate: the two old scripts used different chunk sizes for the
 * same works, so running one after the other produced two parallel sets of rows.
 */

import * as dotenv from 'dotenv'
import { readFileSync, rmSync, statSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { createClient } from '@supabase/supabase-js'

import {
  CCEL_CATALOG,
  findWorksByName,
  normalizeWorkId,
  primarySource,
  selectImportableWorks,
} from './catalog'
import { HttpClient, type FetchTextResult, type HttpClientOptions } from './http'
import { importWork, type ImportDependencies, type WorkImportResult } from './importer'
import { deriveEdition, deriveCcelId, volumeKey } from './keys'
import { MemoryStore, createSupabaseStore, type HistoricalTextStore } from './store'
import {
  emptyImportState,
  isVolumeComplete,
  loadImportState,
  saveImportState,
  type ImportState,
  type VolumeState,
} from './state'
import { ImportError, isEra, type Era, type SourceCandidate, type SourceKind, type WorkDefinition } from './types'

export const DEFAULT_STATE_FILE = '.ccel-import-state.json'

const BOOL_FLAGS = new Set([
  'batch',
  'dry-run',
  'resume',
  'no-resume',
  'force',
  'prune-stale',
  'reset-state',
  'help',
  'public-domain',
  'not-public-domain',
])

const VALUE_FLAGS = new Set([
  'url',
  'file',
  'author',
  'work',
  'title',
  'century',
  'era',
  'dates',
  'edition',
  'translator',
  'abbrev',
  'min-chars',
  'limit',
  'only-author',
  'only-work',
  'state-file',
  'delay-ms',
  'max-retries',
  'timeout-ms',
  'public-domain-basis',
])

export interface ParsedArgs {
  flags: Set<string>
  values: Map<string, string>
  errors: string[]
}

export function parseArgs(argv: string[]): ParsedArgs {
  const flags = new Set<string>()
  const values = new Map<string, string>()
  const errors: string[] = []

  for (let i = 0; i < argv.length; i++) {
    const token = argv[i]
    if (!token.startsWith('--')) {
      errors.push(`unexpected positional argument: ${token}`)
      continue
    }

    const body = token.slice(2)
    const equals = body.indexOf('=')
    const name = equals === -1 ? body : body.slice(0, equals)
    const inlineValue = equals === -1 ? undefined : body.slice(equals + 1)

    if (BOOL_FLAGS.has(name)) {
      if (inlineValue !== undefined) errors.push(`--${name} does not take a value`)
      flags.add(name)
      continue
    }

    if (!VALUE_FLAGS.has(name)) {
      errors.push(`unknown option: --${name}`)
      continue
    }

    if (inlineValue !== undefined) {
      values.set(name, inlineValue)
      continue
    }

    const next = argv[i + 1]
    if (next === undefined || next.startsWith('--')) {
      errors.push(`--${name} requires a value`)
      continue
    }
    values.set(name, next)
    i++
  }

  return { flags, values, errors }
}

function parsePositiveInt(raw: string | undefined, label: string, fallback?: number): number | undefined {
  if (raw === undefined) return fallback
  const value = Number(raw)
  if (!Number.isInteger(value) || value < 0) return undefined
  if (value === 0 && fallback === undefined) return undefined
  void label
  return value
}

function detectSourceKind(url: string): SourceKind {
  try {
    const host = new URL(url).hostname.toLowerCase()
    if (host.endsWith('ccel.org')) return 'ccel'
    if (host.endsWith('gutenberg.org')) return 'gutenberg'
    if (host.endsWith('archive.org')) return 'internet-archive'
  } catch {
    // fall through
  }
  return 'ccel'
}

export interface RunImportOptions {
  works: WorkDefinition[]
  deps: ImportDependencies
  dryRun: boolean
  pruneStale: boolean
  force: boolean
  resume: boolean
  state?: ImportState
  statePath?: string
  onResult?: (result: WorkImportResult & { resumed: boolean }) => void
}

export interface RunImportSummary {
  results: Array<WorkImportResult & { resumed: boolean }>
  imported: number
  dryRun: number
  failed: number
  skipped: number
  pruned: number
}

/** Import a list of works, honouring the resumability ledger. */
export async function runImport(options: RunImportOptions): Promise<RunImportSummary> {
  const log = options.deps.log ?? (() => {})
  const now = options.deps.now ?? (() => new Date())
  const state = options.state ?? emptyImportState(now())
  const results: RunImportSummary['results'] = []

  for (const work of options.works) {
    const source = primarySource(work)
    const id = volumeKey(work.author, work.title)

    if (
      options.resume &&
      !options.force &&
      !options.dryRun &&
      isVolumeComplete(state, id, source.edition)
    ) {
      const resumed = {
        ...emptyResult(work),
        resumed: true,
        sourceUsed: { kind: source.kind, url: source.url, edition: source.edition },
      } satisfies WorkImportResult & { resumed: boolean }
      log(`resume: skipping ${work.author} - ${work.title} (already complete for ${source.edition})`)
      results.push(resumed)
      options.onResult?.(resumed)
      continue
    }

    log(`\n${work.author} - ${work.title} [${source.kind}]`)
    const result = await importWork(work, options.deps, {
      dryRun: options.dryRun,
      pruneStale: options.pruneStale,
      chunkChars: undefined,
    })
    const withResume = { ...result, resumed: false }
    results.push(withResume)
    options.onResult?.(withResume)

    if (options.dryRun) continue

    const entry: VolumeState =
      result.status === 'imported'
        ? {
            status: 'complete',
            attemptedAt: now().toISOString(),
            completedAt: now().toISOString(),
            sourceEdition: result.sourceUsed?.edition ?? source.edition,
            sourceUrl: result.sourceUsed?.url ?? source.url,
            importKeys: result.importKeys,
            rowCount: result.rows,
          }
        : {
            status: 'failed',
            attemptedAt: now().toISOString(),
            sourceEdition: source.edition,
            sourceUrl: source.url,
            importKeys: [],
            rowCount: 0,
            error: result.error,
          }

    state.volumes[id] = entry
    state.updatedAt = now().toISOString()
    if (options.statePath) saveImportState(options.statePath, state)
  }

  return {
    results,
    imported: results.filter((result) => result.status === 'imported').length,
    dryRun: results.filter((result) => result.status === 'dry-run').length,
    failed: results.filter((result) => result.status === 'failed').length,
    skipped: results.filter((result) => result.resumed).length,
    pruned: results.reduce((sum, result) => sum + result.pruned, 0),
  }
}

function emptyResult(work: WorkDefinition): WorkImportResult {
  return {
    workId: `${work.author} - ${work.title}`,
    author: work.author,
    title: work.title,
    status: 'skipped',
    rows: 0,
    chunks: 0,
    importKeys: [],
    pruned: 0,
    warnings: [],
    attempts: [],
  }
}

function usage(): string {
  return `
Historical theology importer (CCEL / Project Gutenberg)

Usage:
  npm run import:ccel -- --batch [options]
  npm run import:ccel -- --url <url> --author "..." --work "..." --century 4 --era early-church [options]
  npm run import:ccel -- --file <path> --author "..." --work "..." --century 4 --era early-church [options]

Selection:
  --batch                   Import every enabled work in the shared catalog
  --only-author <substr>    Restrict --batch to matching authors
  --only-work <substr>      Restrict --batch to matching work titles
  --limit <n>               Import at most n works (bounded sample)
  --url <url>               Import one URL (CCEL, Gutenberg, ...)
  --file <path>             Import one local HTML/plain-text file
  --author <name>           Required for --url/--file
  --work, --title <title>   Required for --url/--file
  --century <n>             Required for --url/--file (4 = 300s AD)
  --era <era>               early-church | medieval | reformation | modern
  --dates <text>            Author dates, e.g. "354-430 AD"
  --edition <text>          Edition label (defaults to a deterministic source label)
  --translator <text>       Only when the source actually names the translator
  --min-chars <n>           Fail-closed floor (default 5000 for --url/--file)
  --public-domain | --not-public-domain
                            Required for --url/--file
  --public-domain-basis <text>
                            Why the text is (or is not) public domain

Robustness:
  --dry-run                 Fetch, parse, validate, print counts; write nothing
  --resume | --no-resume    Resume from the state file (default: resume)
  --force                   Re-import volumes already marked complete
  --prune-stale             After a successful upsert, delete rows for the same
                            author/work whose import_key is NULL or no longer emitted
  --reset-state             Delete the state file before running
  --state-file <path>       Default: ${DEFAULT_STATE_FILE}
  --delay-ms <n>            Min spacing per host (default 2000)
  --max-retries <n>         Retry budget (default 4)
  --timeout-ms <n>          Per-request timeout (default 30000)

Exit codes:
  0  every attempted work imported (or dry-run/parse validation succeeded)
  1  usage/config error
  2  at least one work failed to fetch, parse, or write
`
}

export interface CliIo {
  log?: (message: string) => void
  error?: (message: string) => void
}

export async function runCli(argv: string[], io: CliIo = {}): Promise<number> {
  const log = io.log ?? ((message: string) => console.log(message))
  const error = io.error ?? ((message: string) => console.error(message))
  const parsed = parseArgs(argv)

  if (parsed.flags.has('help') || argv.length === 0) {
    log(usage())
    return argv.length === 0 ? 1 : 0
  }

  if (parsed.errors.length > 0) {
    for (const message of parsed.errors) error(`error: ${message}`)
    error('run with --help for usage')
    return 1
  }

  if (parsed.flags.has('batch') && (parsed.values.has('url') || parsed.values.has('file'))) {
    error('error: --batch cannot be combined with --url/--file')
    return 1
  }

  const dryRun = parsed.flags.has('dry-run')
  const force = parsed.flags.has('force')
  const pruneStale = parsed.flags.has('prune-stale')
  const resume = !parsed.flags.has('no-resume')
  const statePath = parsed.values.get('state-file') ?? DEFAULT_STATE_FILE

  if (pruneStale && dryRun) log('note: --prune-stale is ignored during --dry-run')

  const delayMs = parsePositiveInt(parsed.values.get('delay-ms'), 'delay-ms', 2_000)
  const maxRetries = parsePositiveInt(parsed.values.get('max-retries'), 'max-retries', 4)
  const timeoutMs = parsePositiveInt(parsed.values.get('timeout-ms'), 'timeout-ms', 30_000)
  const limit = parsePositiveInt(parsed.values.get('limit'), 'limit')

  if (delayMs === undefined || maxRetries === undefined || timeoutMs === undefined) {
    error('error: --delay-ms/--max-retries/--timeout-ms must be non-negative integers')
    return 1
  }
  if (parsed.values.has('limit') && limit === undefined) {
    error('error: --limit must be a positive integer')
    return 1
  }

  let works: WorkDefinition[]
  let disabled: Array<{ work: WorkDefinition; reason: string }> = []

  try {
    if (parsed.values.has('url') || parsed.values.has('file')) {
      const adHoc = buildAdHocWork(parsed)
      works = [adHoc]
    } else if (parsed.flags.has('batch') || parsed.values.has('only-author') || parsed.values.has('only-work')) {
      const selection = selectImportableWorks(CCEL_CATALOG)
      disabled = selection.disabled
      works = selection.enabled

      if (parsed.values.has('only-author') || parsed.values.has('only-work')) {
        works = findWorksByName(works, {
          author: parsed.values.get('only-author'),
          title: parsed.values.get('only-work'),
        })
      }

      for (const issue of selection.issues) {
        log(`${issue.level}: [${issue.workId}] ${issue.message}`)
      }
      for (const entry of disabled) {
        log(`disabled: ${entry.work.author} - ${entry.work.title}: ${entry.reason}`)
      }
    } else {
      error('error: choose --batch, --url, or --file')
      error(usage())
      return 1
    }
  } catch (buildError) {
    error(`error: ${buildError instanceof Error ? buildError.message : String(buildError)}`)
    return 1
  }

  if (limit !== undefined) works = works.slice(0, limit)

  if (works.length === 0) {
    error('error: selection matched no importable works')
    return 1
  }

  void disabled

  if (parsed.flags.has('reset-state') && !dryRun) {
    try {
      rmSync(statePath, { force: true })
      log(`removed state file ${statePath}`)
    } catch (resetError) {
      error(`error: could not remove ${statePath}: ${(resetError as Error).message}`)
      return 1
    }
  }

  let state: ImportState | undefined
  if (!dryRun && resume) {
    try {
      state = loadImportState(statePath)
    } catch (stateError) {
      error(`error: ${(stateError as Error).message}`)
      return 1
    }
  }

  const store = dryRun ? new MemoryStore() : createStore()
  if (!store) return 1

  const httpOptions: HttpClientOptions = {
    minIntervalMs: delayMs,
    maxRetries,
    timeoutMs,
    log,
  }

  const isFileMode = parsed.values.has('file')
  const filePath = isFileMode ? resolve(parsed.values.get('file')!) : undefined
  const http = isFileMode
    ? {
        getText: async (url: string): Promise<FetchTextResult> => ({
          body: readFileSync(filePath!, 'utf8'),
          finalUrl: url,
          retrievedAt: new Date().toISOString(),
          attempts: 1,
        }),
      }
    : new HttpClient(httpOptions)

  const deps: ImportDependencies = {
    http,
    store,
    now: () => new Date(),
    log,
  }

  log(
    `importing ${works.length} work(s)${dryRun ? ' (dry run)' : ''}${isFileMode ? ` from ${filePath}` : ''}` +
      `${parsed.flags.has('batch') ? ' from the shared catalog' : ''}`,
  )

  try {
    const summary = await runImport({
      works,
      deps,
      dryRun,
      pruneStale: pruneStale && !dryRun,
      force,
      resume,
      state,
      statePath: dryRun ? undefined : statePath,
    })

    log('')
    log('summary:')
    log(`  imported: ${summary.imported}`)
    log(`  dry-run:  ${summary.dryRun}`)
    log(`  skipped:  ${summary.skipped}`)
    log(`  failed:   ${summary.failed}`)
    if (summary.pruned > 0) log(`  pruned:   ${summary.pruned}`)

    for (const result of summary.results) {
      if (result.status === 'failed') {
        error(`failed: ${result.author} - ${result.title}: ${result.error ?? 'unknown error'}`)
        for (const attempt of result.attempts) {
          error(`  ${attempt.sourceKind} ${attempt.sourceUrl}: [${attempt.errorCode ?? 'error'}] ${attempt.error}`)
        }
      }
    }

    return summary.failed > 0 ? 2 : 0
  } catch (runError) {
    error(`fatal: ${runError instanceof Error ? runError.message : String(runError)}`)
    return 2
  }
}

function createStore(): HistoricalTextStore | null {
  // Only non-dry-run imports need credentials, so .env.local is read here rather
  // than at module load (keeps --help/--dry-run and unit tests free of side effects).
  dotenv.config({ path: '.env.local', quiet: true })

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  if (!supabaseUrl || !supabaseKey) {
    console.error(
      'error: missing Supabase credentials. Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY (or use --dry-run).',
    )
    return null
  }

  return createSupabaseStore(createClient(supabaseUrl, supabaseKey))
}

export function buildAdHocWork(parsed: ParsedArgs): WorkDefinition {
  const author = parsed.values.get('author')
  const title = parsed.values.get('work') ?? parsed.values.get('title')
  const centuryRaw = parsed.values.get('century')
  const eraRaw = parsed.values.get('era')

  if (!author) throw new Error('--author is required with --url/--file')
  if (!title) throw new Error('--work is required with --url/--file')
  if (!centuryRaw) throw new Error('--century is required with --url/--file')
  if (!eraRaw) throw new Error('--era is required with --url/--file')

  const century = Number(centuryRaw)
  if (!Number.isInteger(century) || century <= 0) throw new Error('--century must be a positive integer')
  if (!isEra(eraRaw)) {
    throw new Error(`--era must be one of early-church, medieval, reformation, modern (got "${eraRaw}")`)
  }

  if (!parsed.flags.has('public-domain') && !parsed.flags.has('not-public-domain')) {
    throw new Error('pass --public-domain or --not-public-domain with --url/--file')
  }
  const publicDomain = parsed.flags.has('public-domain')
  const publicDomainBasis =
    parsed.values.get('public-domain-basis') ??
    (publicDomain
      ? 'Operator declared this source public domain (--public-domain). Not a legal opinion.'
      : 'Operator declared this source is not public domain (--not-public-domain). Internal research use only.')

  const minChars = parsePositiveInt(parsed.values.get('min-chars'), 'min-chars', 5_000)
  if (minChars === undefined) throw new Error('--min-chars must be a positive integer')

  let source: SourceCandidate
  if (parsed.values.has('file')) {
    const filePath = resolve(parsed.values.get('file')!)
    try {
      const stats = statSync(filePath)
      if (!stats.isFile()) throw new Error('not a regular file')
    } catch (fileError) {
      throw new Error(`cannot read --file ${filePath}: ${(fileError as Error).message}`)
    }
    const url = pathToFileURL(filePath).href
    source = {
      kind: 'file',
      url,
      edition: parsed.values.get('edition') ?? `file: ${filePath}`,
      translator: parsed.values.get('translator'),
    }
  } else {
    const url = parsed.values.get('url')!
    const kind = detectSourceKind(url)
    if (kind === 'internet-archive') {
      throw new Error('Internet Archive URLs are not supported: the reader/EPUB extraction is not implemented')
    }
    source = {
      kind,
      url,
      edition: parsed.values.get('edition') ?? deriveEdition(kind, url),
      translator: parsed.values.get('translator'),
    }
  }

  return {
    author,
    authorDates: parsed.values.get('dates') ?? '',
    century,
    era: eraRaw as Era,
    title,
    abbreviation: parsed.values.get('abbrev'),
    minExpectedChars: minChars,
    sources: [source],
    publicDomain,
    publicDomainBasis,
  }
}

/** Small helper used by scripts to detect the entry point under tsx/node. */
export function isEntryPoint(metaUrl: string, argvPath: string | undefined): boolean {
  if (!argvPath) return false
  try {
    if (metaUrl === pathToFileURL(resolve(argvPath)).href) return true
    // tsx may report a symlinked/realpath-different location; the file name is
    // still a safe discriminator because no test imports these entry scripts.
    const metaName = metaUrl.slice(metaUrl.lastIndexOf('/') + 1)
    const argvName = argvPath.slice(argvPath.lastIndexOf('/') + 1)
    return metaName.length > 0 && metaName === argvName
  } catch {
    return false
  }
}

export { deriveCcelId, normalizeWorkId, ImportError }
