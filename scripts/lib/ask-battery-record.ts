/**
 * The record shape and the pure half of `scripts/ask-battery.ts`.
 *
 * The battery runs one question per process (the packet path degrades when
 * questions share a process), so the runner cannot compare runs itself. This
 * module holds only the parts that need no service and no network: argument
 * parsing, the record key, the baseline upsert and the movement report. Keeping
 * them here lets a plain vitest file pin the format without making a model call.
 */

export const BATTERY_MODES = ['general', 'study', 'prepare', 'language'] as const
export type BatteryMode = (typeof BATTERY_MODES)[number]

export interface BatteryUnverified {
  kind: 'reference' | 'quotation'
  text: string
}

export interface BatteryVerification {
  status: 'verified' | 'partial'
  references: Array<{ reference: string; status: string }>
  quotations: Array<{ text: string; status: string }>
  unverified: BatteryUnverified[]
  checked: { references: number; quotations: number }
  unchecked: { references: number; quotations: number }
}

export interface BatteryEvidence {
  /** References the turn read as text: a passage, a verse-search hit, a term. */
  read: string[]
  /** References the turn was given as leads only. They cannot licence a quote. */
  links: string[]
  terms: string[]
  sources: string[]
  items: number
  characters: number
}

export interface BatteryToolTrace {
  round: number
  name: string
  args: Record<string, unknown> | null
  counted: boolean
  degraded: boolean
}

export interface BatteryRecord {
  /** `${version}|${mode}|${question}` — the join a baseline compares on. */
  key: string
  ranAt: string
  mode: BatteryMode
  version: string
  question: string
  ms: number
  /** The packet's passage reference, or null in general mode (no packet). */
  passage: string | null
  answerChars: number
  answer: string
  verification: BatteryVerification
  evidence: BatteryEvidence
  general: {
    rounds: number
    toolCalls: number
    degraded: boolean
    toolTrace: BatteryToolTrace[]
  } | null
  packet: {
    crossReferences: string[]
    lexicon: string[]
    note: string | null
  } | null
}

export interface BatterySnapshot {
  passage: string | null
  status: 'verified' | 'partial'
  unverified: string[]
  unverifiedCount: number
  answerChars: number
  answer: string
}

export interface BatteryMovement {
  passage: boolean | null
  status: boolean | null
  unverified: boolean | null
}

export interface BatteryComparison {
  key: string
  question: string
  mode: BatteryMode
  version: string
  baseline: BatterySnapshot | null
  current: BatterySnapshot
  /** Null when there is no baseline record to compare with. */
  moved: BatteryMovement
  unverifiedDelta: number | null
  note: string | null
}

export interface BatteryArgs {
  question: string
  mode: BatteryMode
  version: string
  baseline: string | null
  compare: string | null
  help: boolean
  error: string | null
}

function optionValue(argv: readonly string[], index: number, name: string): { value: string; next: number } | string {
  const arg = argv[index] as string
  const equals = arg.indexOf('=')
  if (equals >= 0) {
    const value = arg.slice(equals + 1).trim()
    return value ? { value, next: index } : `option ${name} needs a value`
  }
  const value = (argv[index + 1] ?? '').trim()
  return value ? { value, next: index + 1 } : `option ${name} needs a value`
}

/**
 * Parse the runner's argv. The version list is passed in rather than imported
 * so this module stays free of the service layer.
 */
export function parseBatteryArgs(
  argv: readonly string[],
  versions: readonly string[],
  defaultVersion = versions[0] ?? 'AIV',
): BatteryArgs {
  const positionals: string[] = []
  let mode: BatteryMode = 'general'
  let version = defaultVersion
  let baseline: string | null = null
  let compare: string | null = null
  let help = false
  let error: string | null = null

  for (let index = 0; index < argv.length && !error; index += 1) {
    const arg = argv[index] as string
    if (arg === '--help' || arg === '-h') {
      help = true
      continue
    }
    if (arg === '--mode' || arg.startsWith('--mode=')) {
      const parsed = optionValue(argv, index, '--mode')
      if (typeof parsed === 'string') {
        error = parsed
        break
      }
      index = parsed.next
      if (!(BATTERY_MODES as readonly string[]).includes(parsed.value)) {
        error = `unknown mode ${parsed.value}; one of ${BATTERY_MODES.join(', ')}`
        break
      }
      mode = parsed.value as BatteryMode
      continue
    }
    if (arg === '--version' || arg.startsWith('--version=')) {
      const parsed = optionValue(argv, index, '--version')
      if (typeof parsed === 'string') {
        error = parsed
        break
      }
      index = parsed.next
      if (!versions.includes(parsed.value)) {
        error = `unknown version ${parsed.value}; one of ${versions.join(', ')}`
        break
      }
      version = parsed.value
      continue
    }
    if (arg === '--baseline' || arg.startsWith('--baseline=')) {
      const parsed = optionValue(argv, index, '--baseline')
      if (typeof parsed === 'string') {
        error = parsed
        break
      }
      index = parsed.next
      baseline = parsed.value
      continue
    }
    if (arg === '--compare' || arg.startsWith('--compare=')) {
      const parsed = optionValue(argv, index, '--compare')
      if (typeof parsed === 'string') {
        error = parsed
        break
      }
      index = parsed.next
      compare = parsed.value
      continue
    }
    if (arg.startsWith('-')) {
      error = `unknown option ${arg}`
      break
    }
    positionals.push(arg)
  }

  if (!error && baseline && compare) {
    error = 'choose one of --baseline and --compare, not both'
  }
  if (!error && !help && positionals.length === 0) {
    error = 'no question given'
  }

  return {
    question: positionals.join(' ').trim(),
    mode,
    version,
    baseline,
    compare,
    help,
    error,
  }
}

export function batteryKey(mode: BatteryMode, version: string, question: string): string {
  return `${version}|${mode}|${question}`
}

/** One unverified claim per line, in the verifier's own words. */
export function unverifiedLabels(verification: Pick<BatteryVerification, 'unverified'>): string[] {
  return verification.unverified.map((item) => `${item.kind}: ${item.text}`)
}

export function snapshot(record: BatteryRecord): BatterySnapshot {
  const unverified = unverifiedLabels(record.verification)
  return {
    passage: record.passage,
    status: record.verification.status,
    unverified,
    unverifiedCount: unverified.length,
    answerChars: record.answerChars,
    answer: record.answer,
  }
}

/** Add a record to a baseline, replacing the record with the same key. */
export function upsertBaseline(records: readonly BatteryRecord[], record: BatteryRecord): BatteryRecord[] {
  const next = records.filter((item) => item.key !== record.key)
  next.push(record)
  return next
}

/**
 * One record as one line, which is the form a `>>` loop appends and
 * `parseBaselineText` reads back. Pretty-printing here would make concatenated
 * multi-line objects that the baseline reader rejects.
 */
export function serialiseRecord(record: BatteryRecord): string {
  return JSON.stringify(record)
}

/**
 * Parse a baseline file: a JSON array, or one JSON object per line (JSONL).
 * Both are accepted so a shell loop can append with `>>` or the runner can
 * rewrite an array.
 */
export function parseBaselineText(text: string): BatteryRecord[] {
  const trimmed = text.trim()
  if (!trimmed) return []
  if (trimmed.startsWith('[')) {
    const parsed: unknown = JSON.parse(trimmed)
    if (!Array.isArray(parsed)) throw new Error('baseline is not a JSON array')
    return parsed.filter(isRecord)
  }
  return trimmed
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => JSON.parse(line) as unknown)
    .filter(isRecord)
}

function isRecord(value: unknown): value is BatteryRecord {
  if (typeof value !== 'object' || value === null) return false
  const candidate = value as Partial<BatteryRecord>
  return typeof candidate.key === 'string' && typeof candidate.question === 'string'
}

export function compareWithBaseline(
  baseline: readonly BatteryRecord[],
  current: BatteryRecord,
): BatteryComparison {
  const match = baseline.find((item) => item.key === current.key) ?? null
  const now = snapshot(current)
  if (!match) {
    return {
      key: current.key,
      question: current.question,
      mode: current.mode,
      version: current.version,
      baseline: null,
      current: now,
      moved: { passage: null, status: null, unverified: null },
      unverifiedDelta: null,
      note: 'no baseline record for this question, mode and version',
    }
  }
  const before = snapshot(match)
  return {
    key: current.key,
    question: current.question,
    mode: current.mode,
    version: current.version,
    baseline: before,
    current: now,
    moved: {
      passage: before.passage !== now.passage,
      status: before.status !== now.status,
      unverified: before.unverifiedCount !== now.unverifiedCount,
    },
    unverifiedDelta: now.unverifiedCount - before.unverifiedCount,
    note: null,
  }
}
