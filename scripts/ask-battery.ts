/**
 * Answer-level battery for the Ask surface: one question, one process, one JSON
 * record.
 *
 * Why one process per question: the packet path degrades quietly when several
 * questions share a process (concurrent reads contend for the provider and the
 * Supabase pool), so a batched run is not a before/after comparison. The shell
 * loop drives the battery, not this program:
 *
 *   for q in "I am the bread of life" "the lamb of God"; do
 *     node --env-file=.env.local node_modules/tsx/dist/cli.mjs \
 *       scripts/ask-battery.ts "$q" >> /tmp/ask-battery.jsonl
 *   done
 *
 * What it records, from the real service path and not from a route handler:
 * the mode, the question, the packet's passage reference, the verifier's
 * `status` and `unverified` claims, the references the turn actually read (and,
 * separately, the ones it was only given as links), the tool trace general mode
 * keeps, and the answer's character count. The full answer is included so a
 * reader can judge it: a `verified` turn can still be a poor answer, and a
 * `partial` one can be good with one untraceable aside.
 *
 * It calls `askGeneral` / `buildStudyPacket` + `askDeepSeek` directly, exactly
 * as the other committed probes do, so a battery run writes **no**
 * `study_conversations` row and needs no authentication. The audit's probe user
 * (`general-probe@veritas.local`) is only needed by an HTTP probe against
 * `/api/chat`; this script does not use it and does not read a cookie jar. It
 * does need the same environment the services read, so pass `--env-file`.
 *
 * Modes: `general` (default) runs `askGeneral` with no packet. `study`,
 * `prepare` and `language` build a packet and answer it through `askDeepSeek`,
 * then verify the reply with `verifyGeneralAnswer` over `packetEvidence` — the
 * same pair `app/api/chat/route.ts` runs. `exegete` is not supported here: its
 * answer is a server-built table and a different path.
 *
 * Usage:
 *   node --env-file=.env.local node_modules/tsx/dist/cli.mjs \
 *     scripts/ask-battery.ts "<question>" [--mode=general|study|prepare|language] \
 *     [--version=AIV] [--baseline=<file>] [--compare=<file>]
 *
 *   --baseline=<file>  run the turn, record it, and upsert it by
 *                      `<version>|<mode>|<question>` into a JSON file.
 *   --compare=<file>   run the turn and report, against the baseline record for
 *                      the same key, whether the passage reference, the
 *                      verification status or the unverified count moved.
 *
 * Exit codes: 0 a record was printed; 1 the turn failed (the error is on
 * stderr); 2 a usage or environment precondition failed.
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { askGeneral, type GeneralToolTrace } from '@/lib/services/general-chat'
import type { GeneralEvidence } from '@/lib/services/general-tools'
import { verifyGeneralAnswer, type GeneralVerification } from '@/lib/services/general-verification'
import { askDeepSeek } from '@/lib/services/study-chat'
import {
  buildStudyPacket,
  packetEvidence,
  STUDY_VERSIONS,
  type EvidenceMode,
  type StudyVersion,
} from '@/lib/services/study-context'
import {
  batteryKey,
  compareWithBaseline,
  parseBaselineText,
  parseBatteryArgs,
  serialiseRecord,
  upsertBaseline,
  type BatteryArgs,
  type BatteryEvidence,
  type BatteryRecord,
  type BatteryToolTrace,
  type BatteryVerification,
} from './lib/ask-battery-record'

const USAGE = `usage: ask-battery.ts "<question>" [--mode=general|study|prepare|language]
                           [--version=AIV] [--baseline=<file>] [--compare=<file>]

Run one Ask question in its own process and print one JSON record.
Needs DEEPSEEK_API_KEY and the Supabase keys from .env.local; pass --env-file.
No probe user and no authentication are needed: the turn calls the services
directly and persists nothing.`

function usageError(message: string): never {
  console.error(`ask-battery: ${message}`)
  console.error(USAGE)
  process.exit(2)
}

function evidenceSummary(evidence: readonly GeneralEvidence[]): BatteryEvidence {
  const read = new Set<string>()
  const links = new Set<string>()
  const terms = new Set<string>()
  const sources = new Set<string>()
  let characters = 0

  for (const item of evidence) {
    characters += item.text.length
    if (item.source) sources.add(item.source)
    for (const term of item.terms ?? []) terms.add(term)
    // A cross-reference item names a target but carries no text: it is a lead,
    // not something the turn can quote. Everything with text was read.
    const named = [item.reference, ...(item.verses ?? []), ...(item.chapters ?? [])]
      .filter((reference): reference is string => Boolean(reference))
    if (item.text.trim()) for (const reference of named) read.add(reference)
    else for (const reference of named) links.add(reference)
    for (const link of item.links ?? []) links.add(link)
  }

  return {
    read: [...read],
    links: [...links],
    terms: [...terms],
    sources: [...sources],
    items: evidence.length,
    characters,
  }
}

function verifySummary(verification: GeneralVerification): BatteryVerification {
  return {
    status: verification.status,
    references: verification.references.map((item) => ({
      reference: item.reference,
      status: item.status,
    })),
    quotations: verification.quotations.map((item) => ({
      text: item.text,
      status: item.status,
    })),
    unverified: verification.unverified.map((item) => ({ kind: item.kind, text: item.text })),
    checked: verification.checked,
    unchecked: verification.unchecked,
  }
}

function traceSummary(trace: readonly GeneralToolTrace[]): BatteryToolTrace[] {
  return trace.map((call) => ({
    round: call.round,
    name: call.name,
    args: call.args,
    counted: call.counted,
    degraded: call.degraded,
  }))
}

async function run(args: BatteryArgs): Promise<BatteryRecord> {
  const started = Date.now()
  const base = {
    key: batteryKey(args.mode, args.version, args.question),
    ranAt: new Date().toISOString(),
    mode: args.mode,
    version: args.version,
    question: args.question,
  }

  if (args.mode === 'general') {
    const result = await askGeneral({ question: args.question, version: args.version, history: [] })
    return {
      ...base,
      ms: Date.now() - started,
      passage: null,
      answerChars: result.answer.length,
      answer: result.answer,
      verification: verifySummary(result.verification),
      evidence: evidenceSummary(result.evidence),
      general: {
        rounds: result.rounds,
        toolCalls: result.toolCalls,
        degraded: result.degraded,
        toolTrace: traceSummary(result.toolTrace),
      },
      packet: null,
    }
  }

  const mode: EvidenceMode = args.mode
  const packet = await buildStudyPacket(args.question, args.version as StudyVersion, '', { mode })
  const answer = await askDeepSeek({ mode, question: args.question, packet, history: [] })
  const evidence = packetEvidence(packet)
  return {
    ...base,
    ms: Date.now() - started,
    passage: packet.passage?.reference ?? null,
    answerChars: answer.length,
    answer,
    verification: verifySummary(verifyGeneralAnswer(answer, evidence, args.question)),
    evidence: evidenceSummary(evidence),
    general: null,
    packet: {
      crossReferences: packet.crossReferences.map((row) => row.reference).filter(Boolean),
      lexicon: packet.lexicon.map((row) => row.strongsNumber || row.lemma).filter(Boolean),
      note: packet.note,
    },
  }
}

function requireEnvironment(args: BatteryArgs): void {
  const missing: string[] = []
  if (!process.env.DEEPSEEK_API_KEY) missing.push('DEEPSEEK_API_KEY')
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL && !process.env.SUPABASE_URL) missing.push('NEXT_PUBLIC_SUPABASE_URL')
  if (
    !process.env.SUPABASE_SERVICE_ROLE_KEY &&
    !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY &&
    !process.env.SUPABASE_ANON_KEY
  ) {
    missing.push('SUPABASE_SERVICE_ROLE_KEY or NEXT_PUBLIC_SUPABASE_ANON_KEY')
  }
  if (missing.length === 0) return
  console.error(
    `ask-battery: missing environment: ${missing.join(', ')}. ` +
      'Run with `node --env-file=.env.local node_modules/tsx/dist/cli.mjs scripts/ask-battery.ts …`.',
  )
  console.error(USAGE)
  process.exit(2)
}

function readBaseline(path: string): BatteryRecord[] {
  if (!existsSync(path)) return []
  try {
    return parseBaselineText(readFileSync(path, 'utf8'))
  } catch (error) {
    usageError(`cannot read baseline ${path}: ${error instanceof Error ? error.message : String(error)}`)
  }
}

async function main(): Promise<number> {
  const args = parseBatteryArgs(process.argv.slice(2), STUDY_VERSIONS, 'AIV')
  if (args.help) {
    console.log(USAGE)
    return 0
  }
  if (args.error) usageError(args.error)
  requireEnvironment(args)

  const record = await run(args)

  if (args.baseline) {
    const merged = upsertBaseline(readBaseline(args.baseline), record)
    writeFileSync(args.baseline, `${JSON.stringify(merged, null, 2)}\n`)
    console.error(`ask-battery: wrote ${args.baseline} (${merged.length} record${merged.length === 1 ? '' : 's'})`)
  }

  if (args.compare) {
    const comparison = compareWithBaseline(readBaseline(args.compare), record)
    console.log(JSON.stringify(comparison, null, 2))
    return 0
  }

  // One compact object per line, so the header's `>>` loop produces JSONL that
  // `--baseline`/`--compare` can read back. A pretty-printed object would make
  // concatenated multi-line records that `parseBaselineText` rejects.
  console.log(serialiseRecord(record))
  return 0
}

main().then(
  (code) => process.exit(code),
  (error) => {
    console.error(error)
    process.exit(1)
  },
)
