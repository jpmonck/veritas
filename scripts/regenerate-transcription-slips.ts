/**
 * Regenerate adjudicated transcription slips from the contradicted-219 audit
 * (`docs/audits/2026-11-18-contradicted-219.md`, bucket 3, live rows).
 *
 * Two plans share this machinery, selected with `--plan`:
 *
 *  - `bucket3` (default): the 46 live slips, baseline `1a89950c…c560d7`.
 *  - `bucket4-prose`: the 3 prose defects bucket 4 recorded rather than fixed
 *    (`docs/audits/2026-11-18-lexicon-bucket4.md` §2.3), baseline
 *    `5bedc44a…b197` (the table the 46-row pass left). Each plan owns its own
 *    state, journal and lock file, so neither replays the other's history.
 *
 * Why these rows
 * --------------
 * Their prose names a Greek (or Hebrew) form the verse does not contain — a
 * one-character slip (`ἐβαπτίσαντο` for `ἐβαπτίσθησαν`, `τίθειται` for
 * `τέθειται`, `ἐδίδωσκεν` for `ἐδίδασκεν`) — or a quotation whose words are in
 * the wrong order. That is a reader-facing defect, not an editorial choice, and
 * the audit has already separated it from the 38 editorial rows and the 75
 * frame gaps. This script touches only the references listed in the selected
 * plan's `TARGETS`; anything else is refused.
 *
 * Path
 * ----
 * Every regeneration goes through `POST app/api/translation/ai`, invoked
 * in-process exactly as the reader invokes it. The only differences are the
 * `x-aiv-regenerate` header (honoured only with `AIV_REGENERATE_SECRET`) and
 * `x-hot-passage-warm: 1`, which stops the batch spawning the hot-passage
 * seeder. There is no direct provider call. The request names the row's stored
 * `source_language` explicitly: `"auto"` looks up a different cache key, misses,
 * and pays for a row of the wrong shape.
 *
 * Verification (per row, after the write)
 * ---------------------------------------
 *  1. `original_text` folded tokens are a subsequence of the oracle tokens for
 *     the reference (the comparison `scripts/repair-appended-source-text.ts`
 *     uses).
 *  2. The audit's wrong form is gone: folded exact-token scan over
 *     `original_text`, `transliteration`, `translation`, `insights` and
 *     `word_studies` finds no token equal to it.
 *  3. The corrected lexeme is attested in the verse's own oracle tokens (a
 *     prefix match on the folded stem), where the audit names one.
 *  4. Every multi-token Greek/Hebrew quotation in `wordStudies[].word` is an
 *     in-order subsequence of the oracle — required for the six rows the audit
 *     calls "quotation reordered".
 *  5. `--verify` re-reads the stored payload through `verifyAivTranslation`
 *     (zero provider requests, same inputs as `scripts/aiv-12-regrade.ts`) and
 *     records the fresh grade. A row that comes back `contradicted` is a failed
 *     regeneration and is reported, not retried and not hand-patched.
 *
 * Safety
 * ------
 * - The before-state (all prose columns plus metadata) of every target is
 *   written to the state file before the first call, so a row can be restored
 *   byte-for-byte if the replacement is worse.
 * - The whole-table prose digest must equal the selected plan's baseline before
 *   any call. Drift means another writer touched the table and the run refuses
 *   to spend.
 * - One `Promise.race` watchdog per attempt, cleared in `finally`; an uncleared
 *   handle hangs a finished batch. `main` ends with an explicit
 *   `process.exit(0)`.
 * - Spend is journaled per provider reply (`scripts/lib/aiv-usage`) and capped
 *   per plan: $0.15 for `bucket3` (46 × $0.0022 ≈ $0.1012), $0.02 for
 *   `bucket4-prose` (3 × $0.0022 ≈ $0.0066).
 *
 * Usage
 *   node --env-file=.env.local node_modules/tsx/dist/cli.mjs \
 *     scripts/regenerate-transcription-slips.ts --measure [--plan=bucket4-prose]
 *   ... --run [--concurrency=2] [--max-usd=0.15]
 *   ... --verify
 *   ... --restore=<Reference>[|<Reference>…]
 */
import { AsyncLocalStorage } from 'node:async_hooks'
import { execSync } from 'node:child_process'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

import { createClient, type SupabaseClient } from '@supabase/supabase-js'

import { verseLanguage } from '../lib/bible/verse-language'
import {
  VERIFIER_VERSION,
  createSupabaseOracle,
  verifyAivTranslation,
} from '../lib/verification'
import { foldOriginalTextToken } from '../lib/verification/original-text'
import { gradeOf } from './lib/aiv-regrade'
import { combineDigests, proseDigest, snapshotRows, type DigestRow } from './lib/cached-prose-digest'
import { costOf, UsageLedger, type Usage } from './lib/aiv-usage'
import { acquireLock } from './lib/run-lock'

process.env.LOG_LEVEL = process.env.LOG_LEVEL || 'error'

const PAGE = 500

const ROW_RESERVATION_USD = 0.01
const PRICE = { inputPerM: 0.27, outputPerM: 1.1 }
/** One retry, and only for a provider-level failure. */
const MAX_ATTEMPTS = 2
const ROW_TIMEOUT_MS = 180_000

type Language = 'greek' | 'hebrew' | 'aramaic'

interface TargetDefinition {
  reference: string
  sourceLanguage: Language
  /**
   * Language the oracle is queried in, when it differs from the row's stored
   * key. Daniel 6:7 is stored `hebrew` but its tokens are Aramaic, and the
   * verifier reads it as `aramaic` (`verseLanguage`); the oracle must agree.
   */
  oracleLanguage?: Language
  /** The audit's one-line defect, copied from the bucket-3 table. */
  defect: string
  /** Forms the audit says are wrong: exact folded tokens expected nowhere. */
  wrong: string[]
  /** Folded prefix of the correct lemma/form, expected in the verse's tokens. */
  correctStem: string | null
  /**
   * Alternative acceptable readings, as folded prefixes; one must appear.
   * Used where the audit's replacement can legitimately name either the stem
   * ("Ithpeel") or the root (רמא) — forms with no shared prefix.
   */
  correctAny?: string[]
  /** The audit calls this row "quotation reordered": quote order must pass. */
  quoteRequired: boolean
}

/**
 * The 46 live slips from `2026-11-18-contradicted-219.md` bucket 3. The five
 * provenance rows (1 Corinthians 16:1; John 1:10, 1:20, 1:34, 1:35) are NOT
 * here: they are `contradicted` on purpose and regenerating them would re-badge
 * a row whose removed text is still missing.
 */
const BUCKET3_TARGETS: ReadonlyArray<TargetDefinition> = [
  { reference: '1 Corinthians 10:2', sourceLanguage: 'greek', defect: 'ἐβαπτίσαντο for ἐβαπτίσθησαν', wrong: ['ἐβαπτίσαντο'], correctStem: 'εβαπτισθ', quoteRequired: false },
  { reference: '1 Corinthians 10:5', sourceLanguage: 'greek', defect: 'ηὐδόκησεν for εὐδόκησεν', wrong: ['ηὐδόκησεν'], correctStem: 'ευδοκησ', quoteRequired: false },
  { reference: '1 Corinthians 11:31', sourceLanguage: 'greek', defect: 'κρινόμεθα (present) for ἐκρινόμεθα', wrong: ['κρινόμεθα'], correctStem: 'εκρινομεθ', quoteRequired: false },
  { reference: '1 Corinthians 9:7', sourceLanguage: 'greek', defect: 'πομαίνω for ποιμαίνω', wrong: ['πομαίνω'], correctStem: 'ποιμαιν', quoteRequired: false },
  { reference: '1 Peter 1:15', sourceLanguage: 'greek', defect: 'καθὼς… καὶ αὐτοί for κατὰ… καὶ αὐτοί', wrong: ['καθὼς'], correctStem: 'κατα', quoteRequired: false },
  { reference: '2 Corinthians 4:16', sourceLanguage: 'greek', defect: 'Greek quotation reordered', wrong: [], correctStem: null, quoteRequired: true },
  { reference: '2 Thessalonians 1:9', sourceLanguage: 'greek', defect: 'ὅστινες for οἵτινες', wrong: ['ὅστινες'], correctStem: 'οιτιν', quoteRequired: false },
  { reference: '2 Thessalonians 2:4', sourceLanguage: 'greek', defect: 'σεβάσματ for σέβασμα', wrong: ['σεβάσματ', 'σεβάσματ\u006f'], correctStem: 'σεβασμ', quoteRequired: false },
  { reference: '2 Timothy 2:21', sourceLanguage: 'greek', defect: 'ἐκκαθαίρῃ for ἐκκαθάρῃ', wrong: ['ἐκκαθαίρῃ'], correctStem: 'εκκαθαρ', quoteRequired: false },
  { reference: '2 Timothy 4:17', sourceLanguage: 'greek', defect: 'ἐνεδυνάμωσέ for ἐνεδυνάμωσέν', wrong: ['ἐνεδυνάμωσέ'], correctStem: 'ενεδυναμωσ', quoteRequired: false },
  { reference: 'Acts 2:23', sourceLanguage: 'greek', defect: 'προσηπήξαντες for προσπήξαντες', wrong: ['προσηπήξαντες'], correctStem: 'προσπηξ', quoteRequired: false },
  { reference: 'Acts 8:9', sourceLanguage: 'greek', defect: 'ἐξιστάντων for ἐξίσταντο', wrong: ['ἐξιστάντων'], correctStem: 'εξισταν', quoteRequired: false },
  { reference: 'Acts 12:19', sourceLanguage: 'greek', defect: 'διαστρίβω for διατρίβω', wrong: ['διαστρίβω'], correctStem: 'διατριβ', quoteRequired: false },
  { reference: 'Acts 13:19', sourceLanguage: 'greek', defect: 'κατακληρονόμησεν for κατεκληρονόμησεν', wrong: ['κατακληρονόμησεν'], correctStem: 'κατεκληρονομησ', quoteRequired: false },
  { reference: 'Acts 16:4', sourceLanguage: 'greek', defect: 'παρεδίδωσαν for παρεδίδοσαν', wrong: ['παρεδίδωσαν'], correctStem: 'παρεδιδοσ', quoteRequired: false },
  { reference: 'Acts 16:34', sourceLanguage: 'greek', defect: 'ἐξαγαγών for ἀναγαγών', wrong: ['ἐξαγαγών'], correctStem: 'αναγαγ', quoteRequired: false },
  { reference: 'Acts 19:9', sourceLanguage: 'greek', defect: 'ἐσκληρύνουν for ἐσκληρύνοντο', wrong: ['ἐσκληρύνουν'], correctStem: 'εσκληρυν', quoteRequired: false },
  { reference: 'Acts 22:6', sourceLanguage: 'greek', defect: 'περιέστραψεν for περιήστραψεν', wrong: ['περιέστραψεν'], correctStem: 'περιαστραψ', quoteRequired: false },
  { reference: 'Acts 28:20', sourceLanguage: 'greek', defect: 'mixed-script περikeimai', wrong: ['περikeimai'], correctStem: 'περικειμ', quoteRequired: false },
  { reference: 'Deuteronomy 29:25', sourceLanguage: 'hebrew', defect: 'Hebrew quotation reordered', wrong: [], correctStem: null, quoteRequired: true },
  { reference: 'Ephesians 6:16', sourceLanguage: 'greek', defect: 'Greek quotation reordered', wrong: [], correctStem: null, quoteRequired: true },
  { reference: 'John 6:13', sourceLanguage: 'greek', defect: 'ἐπερρίσευσαν for ἐπερίσσευσαν', wrong: ['ἐπερρίσευσαν'], correctStem: 'επερισσευσ', quoteRequired: false },
  { reference: 'John 7:14', sourceLanguage: 'greek', defect: 'ἐδίδωσκεν for ἐδίδασκεν', wrong: ['ἐδίδωσκεν'], correctStem: 'εδιδασκ', quoteRequired: false },
  { reference: 'John 8:2', sourceLanguage: 'greek', defect: 'ἐδίδωσκεν for ἐδίδασκεν', wrong: ['ἐδίδωσκεν'], correctStem: 'εδιδασκ', quoteRequired: false },
  { reference: 'John 8:4', sourceLanguage: 'greek', defect: 'κατείληπτη for κατελήφθη', wrong: ['κατείληπτη'], correctStem: 'κατειληφθ', quoteRequired: false },
  { reference: 'John 8:51', sourceLanguage: 'greek', defect: 'Greek quotation reordered', wrong: [], correctStem: null, quoteRequired: true },
  { reference: 'John 15:4', sourceLanguage: 'greek', defect: 'μένατε for μείνατε', wrong: ['μένατε'], correctStem: 'μεινατ', quoteRequired: false },
  { reference: 'John 19:3', sourceLanguage: 'greek', defect: 'ἐδίδωσαν for ἐδίδουν', wrong: ['ἐδίδωσαν'], correctStem: 'εδιδοσ', quoteRequired: false },
  { reference: 'Luke 4:10', sourceLanguage: 'greek', defect: 'ἐντέλλεται for ἐντελεῖται', wrong: ['ἐντέλλεται'], correctStem: 'εντελειτ', quoteRequired: false },
  { reference: 'Luke 12:17', sourceLanguage: 'greek', defect: 'διελογίζοτο for διελογίζετο', wrong: ['διελογίζοτο'], correctStem: 'διελογιζετ', quoteRequired: false },
  { reference: 'Luke 20:10', sourceLanguage: 'greek', defect: 'δείρω for δέρω', wrong: ['δείρω'], correctStem: 'δειρ', quoteRequired: false },
  { reference: 'Luke 21:10', sourceLanguage: 'greek', defect: 'Greek quotation reordered', wrong: [], correctStem: null, quoteRequired: true },
  { reference: 'Luke 23:56', sourceLanguage: 'greek', defect: 'ἑτοίμασαν for ἡτοίμασαν', wrong: ['ἑτοίμασαν'], correctStem: 'ητοιμασ', quoteRequired: false },
  { reference: 'Mark 1:25', sourceLanguage: 'greek', defect: 'ἐξέλθα for ἔξελθε', wrong: ['ἐξέλθα'], correctStem: 'εξελθ', quoteRequired: false },
  { reference: 'Mark 2:13', sourceLanguage: 'greek', defect: 'ἐδίδωσκεν for ἐδίδασκεν', wrong: ['ἐδίδωσκεν'], correctStem: 'εδιδασκ', quoteRequired: false },
  { reference: 'Mark 12:42', sourceLanguage: 'greek', defect: 'κοδράντες for κοδράντης', wrong: ['κοδράντες'], correctStem: 'κοδραντ', quoteRequired: false },
  { reference: 'Mark 13:4', sourceLanguage: 'greek', defect: 'Greek quotation reordered', wrong: [], correctStem: null, quoteRequired: true },
  { reference: 'Mark 15:23', sourceLanguage: 'greek', defect: 'σμυρνισμένον for ἐσμυρνισμένον', wrong: ['σμυρνισμένον'], correctStem: 'εσμυρνισμ', quoteRequired: false },
  { reference: 'Mark 15:47', sourceLanguage: 'greek', defect: 'τίθειται / tithei for τέθειται', wrong: ['τίθειται', 'tithei'], correctStem: 'τεθειτ', quoteRequired: false },
  { reference: 'Matthew 13:25', sourceLanguage: 'greek', defect: 'ἐπισπεῖραι for ἐπέσπειρεν', wrong: ['ἐπισπεῖραι'], correctStem: 'επεσπειρ', quoteRequired: false },
  { reference: 'Matthew 14:6', sourceLanguage: 'greek', defect: 'ὀρχήσατο for ὠρχήσατο', wrong: ['ὀρχήσατο'], correctStem: 'ωρχησ', quoteRequired: false },
  { reference: 'Matthew 14:36', sourceLanguage: 'greek', defect: 'διασώθησαν for διεσώθησαν', wrong: ['διασώθησαν'], correctStem: 'διεσωθησ', quoteRequired: false },
  { reference: 'Matthew 26:2', sourceLanguage: 'greek', defect: 'παραδίδωται for παραδίδοται', wrong: ['παραδίδωται'], correctStem: 'παραδιδοτ', quoteRequired: false },
  { reference: 'Matthew 26:74', sourceLanguage: 'greek', defect: 'καταθεματίζω for καταναθεματίζω', wrong: ['καταθεματίζω'], correctStem: 'καταναθεματιζ', quoteRequired: false },
  { reference: 'Matthew 27:15', sourceLanguage: 'greek', defect: 'ἠθει for εἰώθει', wrong: ['ἠθει'], correctStem: 'ειωθ', quoteRequired: false },
  { reference: 'Titus 3:8', sourceLanguage: 'greek', defect: 'προΐσταμι for προΐστημι', wrong: ['προΐσταμι'], correctStem: 'προιστ', quoteRequired: false },
]

/**
 * The three prose defects bucket 4 recorded instead of fixing
 * (`2026-11-18-lexicon-bucket4.md` §2.3). The replacement for each is the
 * audit's own; no form is invented here.
 *
 * Romans 1:27 is deliberately absent: its residual claims (φυσική for the
 * verse's φυσικήν, and the concept label ἀκρασία) are a citation-form choice and
 * an editorial label, not a transcription slip — see the audit doc.
 */
const BUCKET4_PROSE_TARGETS: ReadonlyArray<TargetDefinition> = [
  {
    reference: 'Matthew 24:25',
    sourceLanguage: 'greek',
    defect: 'προεῖπον for προείρηκα (insights[1] and wordStudies[1].word)',
    wrong: ['προεῖπον'],
    correctStem: 'προειρηκ',
    quoteRequired: false,
  },
  {
    reference: 'Numbers 34:4',
    sourceLanguage: 'hebrew',
    defect: 'עַצְמֹן for the verse token עַצְמֹנָה (lemma עַצְמוֹן)',
    wrong: ['עַצְמֹן'],
    correctStem: 'עצמ',
    quoteRequired: false,
  },
  {
    reference: 'Daniel 6:7',
    sourceLanguage: 'hebrew',
    // English 6:7 is stored 6:8 and its verb is Aramaic; `verseLanguage` reads
    // this reference as `aramaic`, so the oracle must too.
    oracleLanguage: 'aramaic',
    defect: 'Hophal of רְמָה (Hebrew H7411) for Ithpeel of רְמָא (Aramaic H7412)',
    wrong: ['Hophal', 'רְמָה'],
    correctStem: null,
    correctAny: ['ithp', 'רמא'],
    quoteRequired: false,
  },
]

interface PlanDefinition {
  key: string
  /** The audit this plan answers; recorded in the state file. */
  audit: string
  statePath: string
  journalPath: string
  lockPath: string
  /** Rows and digest the whole table must equal before any call. */
  baselineRows: number
  baselineDigest: string
  capUsd: number
  targets: ReadonlyArray<TargetDefinition>
}

const PLANS: Record<string, PlanDefinition> = {
  bucket3: {
    key: 'bucket3',
    audit: 'docs/audits/2026-11-18-contradicted-219.md',
    statePath: 'docs/audits/2026-11-18-transcription-slip-regeneration.json',
    journalPath: 'docs/audits/2026-11-18-transcription-slip-calls.jsonl',
    lockPath: '/tmp/transcription-slip-regeneration.lock',
    baselineRows: 31_354,
    baselineDigest: '1a89950cc7e5b943c305e8d34e39935eaba19bdd7f22e99f5d937e73d7c560d7',
    capUsd: 0.15,
    targets: BUCKET3_TARGETS,
  },
  'bucket4-prose': {
    key: 'bucket4-prose',
    audit: 'docs/audits/2026-11-18-lexicon-bucket4.md',
    statePath: 'docs/audits/2026-11-18-prose-defect-regeneration.json',
    journalPath: 'docs/audits/2026-11-18-prose-defect-calls.jsonl',
    lockPath: '/tmp/prose-defect-regeneration.lock',
    baselineRows: 31_354,
    baselineDigest: '5bedc44ab7a679b79f30957356fc69b16745093e36cc2d88a9856d184183b197',
    capUsd: 0.02,
    targets: BUCKET4_PROSE_TARGETS,
  },
}

/** Selected once, before any client is built. */
const PLAN = ((): PlanDefinition => {
  const name = arg('plan') ?? 'bucket3'
  const plan = PLANS[name]
  if (!plan) throw new Error(`unknown --plan=${name}; known plans: ${Object.keys(PLANS).join(', ')}`)
  return plan
})()

const TARGETS = PLAN.targets
const TARGET_BY_REFERENCE = new Map(TARGETS.map((target) => [target.reference, target]))
const STATE_PATH = PLAN.statePath
const JOURNAL_PATH = PLAN.journalPath
const LOCK_PATH = PLAN.lockPath
const AUDIT_PATH = PLAN.audit
const DEFAULT_CAP_USD = PLAN.capUsd

/** The audit's baseline. A mismatch means another writer is active: refuse. */
const BASELINE_ROWS = PLAN.baselineRows
const BASELINE_DIGEST = PLAN.baselineDigest

// ---------------------------------------------------------------------------
// Environment / client
// ---------------------------------------------------------------------------

function loadEnvFile(): void {
  const path = resolve(process.cwd(), '.env.local')
  if (!existsSync(path)) return
  for (const line of readFileSync(path, 'utf8').split('\n')) {
    const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/)
    if (!match) continue
    const [, key, rawValue] = match
    if (process.env[key] !== undefined) continue
    process.env[key] = rawValue.replace(/^['"]|['"]$/g, '')
  }
}

loadEnvFile()

function credentials(): { url: string; key: string } {
  const url = process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) throw new Error('SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY are required')
  return { url, key }
}

/** A stalled REST call must not hold a worker past the row watchdog. */
function client(): SupabaseClient {
  const { url, key } = credentials()
  return createClient(url, key, {
    auth: { persistSession: false },
    global: {
      fetch: async (input: RequestInfo | URL, init?: RequestInit) => {
        const controller = new AbortController()
        const timer = setTimeout(() => controller.abort(), 60_000)
        try {
          return await fetch(input, { ...init, signal: controller.signal })
        } finally {
          clearTimeout(timer)
        }
      },
    },
  })
}

function arg(name: string): string | null {
  const prefix = `--${name}`
  const found = process.argv.find((value) => value === prefix || value.startsWith(`${prefix}=`))
  if (!found) return null
  return found === prefix ? 'true' : found.slice(prefix.length + 1)
}

function gitHead(): string {
  try {
    return execSync('git rev-parse HEAD', { encoding: 'utf8' }).trim()
  } catch {
    return 'unknown'
  }
}

function chunk<T>(items: ReadonlyArray<T>, size: number): T[][] {
  const out: T[][] = []
  for (let index = 0; index < items.length; index += size) out.push(items.slice(index, index + size))
  return out
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolveSleep) => setTimeout(resolveSleep, ms))
}

// ---------------------------------------------------------------------------
// State file
// ---------------------------------------------------------------------------

interface RowProse {
  original_text: string | null
  transliteration: string | null
  translation: string
  insights: unknown
  word_studies: unknown
}

interface StoredRow extends RowProse {
  id: string
  reference: string
  source_language: string
  ui_language: string
  translation_style: string
  generation_mode: string
  metadata: Record<string, unknown> | null
  usage_count: number | null
  updated_at: string
}

interface Checks {
  /** Folded stored source tokens are an in-order subsequence of the oracle. */
  sourceSubsequence: boolean
  storedTokens: number
  oracleTokens: number
  /** None of the audit's wrong forms appears as a whole token anywhere. */
  wrongAbsent: boolean
  wrongSeen: string[]
  /** The corrected lexeme is attested in the verse's own token list. */
  correctPresent: boolean | null
  correctStem: string | null
  correctAny: string[]
  /** False when a multi-token quotation is not an in-order oracle subsequence. */
  quotesOrdered: boolean
  quoteFailures: string[]
  /** The row's payload changed: the regeneration actually wrote something. */
  proseChanged: boolean
}

interface TargetState {
  reference: string
  defect: string
  id: string | null
  source_language: Language | null
  wrong: string[]
  correct_stem: string | null
  correct_any?: string[]
  oracle_language?: Language | null
  quote_required: boolean
  status: 'pending' | 'generated' | 'failed' | 'restored'
  attempts: number
  spend_usd: number
  error: string | null
  grade_before: string | null
  checks_before: Checks | null
  before: {
    prose: RowProse
    metadata: Record<string, unknown> | null
    usage_count: number | null
    updated_at: string
    prose_hash: string | null
  } | null
  after: {
    prose: RowProse
    metadata: Record<string, unknown> | null
    updated_at: string
    prose_hash: string | null
  } | null
  /** The row a first regeneration produced, kept when a single retry runs. */
  before_retry?: {
    prose: RowProse
    metadata: Record<string, unknown> | null
    usage_count: number | null
    updated_at: string
    prose_hash: string | null
  } | null
  /** A row is retried at most once; the flag stops a second reset. */
  retried?: boolean
  checks_after: Checks | null
  /** Fresh `verifyAivTranslation` reading (zero provider requests). */
  fresh: {
    grade: string
    status: string
    annotations: Array<Record<string, unknown>>
    checked_at: string
  } | null
}

interface DigestRecord {
  before_rows: number
  before_prose_digest: string
  before_metadata_digest: string
  after_rows: number | null
  after_prose_digest: string | null
  after_metadata_digest: string | null
  moved_ids: Array<{ id: string; reference: string; mine: boolean; prose_moved: boolean; metadata_moved: boolean }>
  row_delta: number | null
  external_moved: Array<{ id: string; reference: string }>
}

interface State {
  schema: 1
  created_at: string
  git_head: string
  audit: string
  verifier_before: string
  baseline: { rows: number; prose_digest: string }
  cap_usd: number
  price: { inputPerM: number; outputPerM: number }
  targets: TargetState[]
  digests: DigestRecord | null
  runs: Array<Record<string, unknown>>
  spend_usd_total: number
}

function emptyState(): State {
  return {
    schema: 1,
    created_at: new Date().toISOString(),
    git_head: gitHead(),
    audit: AUDIT_PATH,
    verifier_before: VERIFIER_VERSION,
    baseline: { rows: BASELINE_ROWS, prose_digest: BASELINE_DIGEST },
    cap_usd: DEFAULT_CAP_USD,
    price: PRICE,
    targets: TARGETS.map((target) => ({
      reference: target.reference,
      defect: target.defect,
      id: null,
      source_language: target.sourceLanguage,
      wrong: target.wrong,
      correct_stem: target.correctStem,
      ...(target.correctAny ? { correct_any: target.correctAny } : {}),
      oracle_language: target.oracleLanguage ?? null,
      quote_required: target.quoteRequired,
      status: 'pending',
      attempts: 0,
      spend_usd: 0,
      error: null,
      grade_before: null,
      checks_before: null,
      before: null,
      after: null,
      checks_after: null,
      fresh: null,
    })),
    digests: null,
    runs: [],
    spend_usd_total: 0,
  }
}

function readState(): State {
  if (!existsSync(STATE_PATH)) return emptyState()
  const prior = JSON.parse(readFileSync(STATE_PATH, 'utf8')) as State
  const fresh = emptyState()
  const byReference = new Map(prior.targets.map((entry) => [entry.reference, entry]))
  fresh.targets = fresh.targets.map((entry) => byReference.get(entry.reference) ?? entry)
  fresh.created_at = prior.created_at ?? fresh.created_at
  fresh.git_head = prior.git_head ?? fresh.git_head
  fresh.digests = prior.digests ?? null
  fresh.runs = prior.runs ?? []
  fresh.spend_usd_total = prior.spend_usd_total ?? 0
  return fresh
}

function writeState(state: State): void {
  writeFileSync(STATE_PATH, `${JSON.stringify(state, null, 2)}\n`)
}

// ---------------------------------------------------------------------------
// Database reads
// ---------------------------------------------------------------------------

const CACHE_COLUMNS =
  'id,reference,source_language,ui_language,translation_style,generation_mode,original_text,transliteration,translation,insights,word_studies,metadata,usage_count,updated_at'

async function rowsByReferences(client: SupabaseClient, references: ReadonlyArray<string>): Promise<StoredRow[]> {
  const out: StoredRow[] = []
  for (const batch of chunk([...references], 50)) {
    const { data, error } = await client.from('cached_translations').select(CACHE_COLUMNS).in('reference', batch)
    if (error) throw new Error(`cached_translations by reference: ${error.message}`)
    out.push(...((data ?? []) as unknown as StoredRow[]))
  }
  return out
}

/** The reader key: English, theological, auto. Nothing else answers the app. */
function isReaderRow(row: StoredRow): boolean {
  return row.ui_language === 'en' && row.translation_style === 'theological' && row.generation_mode === 'auto'
}

async function snapshot(client: SupabaseClient): Promise<{
  rows: number
  prose: string
  metadata: string
  byId: Map<string, { prose: string; metadata: string; reference: string }>
}> {
  const rows: DigestRow[] = []
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await client
      .from('cached_translations')
      .select(
        'id,reference,source_language,ui_language,translation_style,generation_mode,' +
          'original_text,transliteration,translation,insights,word_studies,metadata',
      )
      .order('id', { ascending: true })
      .range(from, from + PAGE - 1)
    if (error) throw new Error(`snapshot page ${from}: ${error.message}`)
    const batch = (data ?? []) as unknown as DigestRow[]
    rows.push(...batch)
    if (batch.length < PAGE) break
  }
  const table = snapshotRows(rows)
  const byId = new Map<string, { prose: string; metadata: string; reference: string }>()
  for (const row of rows) {
    byId.set(row.id, {
      prose: proseDigest(row),
      metadata: table.byId.get(row.id)?.metadata ?? '',
      reference: row.reference,
    })
  }
  return { rows: table.rows, prose: combineDigests(new Map([...byId].map(([id, value]) => [id, value.prose]))), metadata: table.metadata, byId }
}

// ---------------------------------------------------------------------------
// Checks
// ---------------------------------------------------------------------------

/** Runs of letters, Latin included so a mixed-script slip is one token. */
const TOKEN_SCAN = /[A-Za-z\u0370-\u03ff\u1f00-\u1fff\u0590-\u05ff]+/g

function foldedTokens(text: string | null | undefined, language: Language): string[] {
  return (text ?? '')
    .split(/\s+/)
    .filter(Boolean)
    .map((token) => foldOriginalTextToken(token, language))
    .filter((token) => token.length > 0)
}

/** Whole tokens from arbitrary prose, so an inflected form cannot alias a slip. */
function scannedTokens(text: string, language: Language): string[] {
  return (text.match(TOKEN_SCAN) ?? [])
    .map((token) => foldOriginalTextToken(token, language))
    .filter((token) => token.length > 0)
}

function isSubsequence(needle: ReadonlyArray<string>, haystack: ReadonlyArray<string>): boolean {
  let cursor = 0
  for (const token of needle) {
    const found = haystack.indexOf(token, cursor)
    if (found === -1) return false
    cursor = found + 1
  }
  return true
}

function proseText(prose: RowProse): string {
  return [
    prose.original_text ?? '',
    prose.transliteration ?? '',
    prose.translation ?? '',
    JSON.stringify(prose.insights ?? null),
    JSON.stringify(prose.word_studies ?? null),
  ].join('\n')
}

interface Quote {
  word: string
  tokens: string[]
}

function quotesOf(prose: RowProse): Quote[] {
  const studies = Array.isArray(prose.word_studies) ? (prose.word_studies as Array<Record<string, unknown>>) : []
  const quotes: Quote[] = []
  for (const study of studies) {
    const word = typeof study?.word === 'string' ? study.word : ''
    if (!word) continue
    const hasLetters = /[\u0370-\u03ff\u1f00-\u1fff\u0590-\u05ff]/.test(word)
    // A single token is a lexical headword, not a quotation; only multi-token
    // strings can be "reordered".
    if (!hasLetters || word.trim().split(/\s+/).filter(Boolean).length < 2) continue
    quotes.push({ word, tokens: foldedTokens(word, /[\u0590-\u05ff]/.test(word) ? 'hebrew' : 'greek') })
  }
  return quotes
}

/** Oracle token list for the target's reference, folded. */
async function oracleFor(
  oracle: NonNullable<ReturnType<typeof createSupabaseOracle>>,
  target: TargetDefinition,
): Promise<{ forms: string[]; lemmas: string[]; problem: string | null }> {
  const match = /^(.+?)\s+(\d+):(\d+)$/.exec(target.reference)
  if (!match) return { forms: [], lemmas: [], problem: 'unparsable reference' }
  const [, book, chapterText, verseText] = match
  // The oracle's language, which is the row's stored key except where the
  // stored verse is a different language from the reference (Daniel 6:7).
  const language = target.oracleLanguage ?? target.sourceLanguage
  const evidence = await oracle.verse(book, Number(chapterText), Number(verseText), language)
  if (!evidence || evidence.tokens.length === 0) return { forms: [], lemmas: [], problem: 'oracle returned no tokens' }
  return {
    forms: evidence.tokens.map((token) => foldOriginalTextToken(token.form, language)),
    lemmas: evidence.tokens
      .map((token) => (token.lemma ? foldOriginalTextToken(token.lemma, language) : ''))
      .filter((lemma) => lemma.length > 0),
    problem: null,
  }
}

/**
 * Multi-token quotations inside free prose. A run is only treated as a claim
 * about *this* verse when every token is one the oracle returned; a
 * cross-reference quote is skipped rather than reported. The length floor is
 * four tokens because the verifier deliberately allows a compressed citation
 * of up to three tokens to be out of order (design §`COMPRESSED_CITATION_MAX_TOKENS`).
 */
function quotationRuns(text: string, language: Language): string[][] {
  const runs: string[][] = []
  let current: string[] = []
  const flush = (): void => {
    if (current.length >= 4) runs.push(current)
    current = []
  }
  for (const raw of text.split(/\s+/)) {
    const token = foldOriginalTextToken(raw, language)
    if (token.length > 0) current.push(token)
    else flush()
  }
  flush()
  return runs
}

function checkProse(input: {
  prose: RowProse
  beforeProse?: RowProse | null
  target: TargetDefinition
  oracleForms: string[]
  oracleLemmas: string[]
  oracleProblem: string | null
}): Checks {
  const { prose, beforeProse, target, oracleForms, oracleProblem } = input
  const tokens = scannedTokens(proseText(prose), target.sourceLanguage)
  const storedSource = foldedTokens(prose.original_text, target.sourceLanguage)
  const wrongSeen = target.wrong
    .map((form) => foldOriginalTextToken(form, target.sourceLanguage))
    .filter((form) => tokens.includes(form))
  const correctAny = target.correctAny ?? []
  const correctPresent =
    target.correctStem === null && correctAny.length === 0
      ? null
      : (target.correctStem !== null && tokens.some((token) => token.startsWith(target.correctStem!))) ||
        correctAny.some((stem) => tokens.some((token) => token.startsWith(stem)))
  const quoteFailures: string[] = []
  if (!oracleProblem) {
    const vocabulary = new Set(oracleForms)
    for (const quote of quotesOf(prose)) {
      if (!isSubsequence(quote.tokens, oracleForms)) quoteFailures.push(quote.word)
    }
    for (const field of [prose.translation, ...(Array.isArray(prose.insights) ? (prose.insights as string[]) : [])]) {
      if (typeof field !== 'string') continue
      for (const run of quotationRuns(field, target.sourceLanguage)) {
        // Only a run wholly drawn from the verse can be a claim about its order.
        if (!run.every((token) => vocabulary.has(token))) continue
        if (!isSubsequence(run, oracleForms)) quoteFailures.push(run.join(' '))
      }
    }
  }
  const proseChanged =
    !beforeProse ||
    (beforeProse.original_text ?? '') !== (prose.original_text ?? '') ||
    (beforeProse.transliteration ?? '') !== (prose.transliteration ?? '') ||
    (beforeProse.translation ?? '') !== (prose.translation ?? '') ||
    JSON.stringify(beforeProse.insights ?? null) !== JSON.stringify(prose.insights ?? null) ||
    JSON.stringify(beforeProse.word_studies ?? null) !== JSON.stringify(prose.word_studies ?? null)
  return {
    sourceSubsequence: oracleProblem === null && isSubsequence(storedSource, oracleForms),
    storedTokens: storedSource.length,
    oracleTokens: oracleForms.length,
    wrongAbsent: wrongSeen.length === 0,
    wrongSeen,
    correctPresent,
    correctStem: target.correctStem,
    correctAny,
    quotesOrdered: quoteFailures.length === 0,
    quoteFailures,
    proseChanged,
  }
}

function checksPass(checks: Checks, quoteRequired: boolean): boolean {
  return (
    checks.sourceSubsequence &&
    checks.wrongAbsent &&
    (checks.correctPresent !== false) &&
    (!quoteRequired || checks.quotesOrdered) &&
    checks.proseChanged
  )
}

// ---------------------------------------------------------------------------
// Spend accounting
// ---------------------------------------------------------------------------

const usageStore = new AsyncLocalStorage<Usage>()
const callContext = new AsyncLocalStorage<{ id: string; attempt: number }>()
let usageLedger: UsageLedger | null = null

function instrumentDeepSeekUsage(): void {
  const realFetch = globalThis.fetch
  globalThis.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
    const response = await realFetch(input, init)
    const url =
      typeof input === 'string' ? input : input instanceof URL ? input.href : (input as Request).url
    if (!url.includes('api.deepseek.com')) return response
    const sink = usageStore.getStore()
    if (!sink) return response
    try {
      const data = (await response.clone().json()) as {
        usage?: { prompt_tokens?: number; completion_tokens?: number }
      }
      const prompt = data.usage?.prompt_tokens ?? 0
      const completion = data.usage?.completion_tokens ?? 0
      sink.prompt += prompt
      sink.completion += completion
      const context = callContext.getStore()
      if (usageLedger && context && (prompt > 0 || completion > 0)) {
        usageLedger.recordCall({ id: context.id, attempt: context.attempt, usage: { prompt, completion }, ok: response.ok })
      }
    } catch {
      // An error body has no usable counters; the status carries the failure.
    }
    return response
  }
}

function ledgerSpend(): number {
  if (!usageLedger) return 0
  return usageLedger.spend(new Map(), PRICE).usd
}

// ---------------------------------------------------------------------------
// Generation
// ---------------------------------------------------------------------------

type Post = (request: unknown) => Promise<{ status: number; json: () => Promise<unknown> }>

interface Attempt {
  ok: boolean
  status: number
  error: string
  prompt: number
  completion: number
  row?: StoredRow
}

/** One request object, shaped exactly like the warm path's. */
function requestBody(row: StoredRow, secret: string) {
  return {
    json: async () => ({
      passage: row.reference,
      // The row's stored language, named explicitly. `auto` misses the key.
      sourceLanguage: row.source_language,
      translationStyle: row.translation_style,
      mode: row.generation_mode,
      context: { uiLanguage: row.ui_language },
    }),
    nextUrl: { origin: 'http://localhost' },
    headers: new Headers({
      'content-type': 'application/json',
      // The batch must not spawn the hot-passage seeder's background work.
      'x-hot-passage-warm': '1',
      'x-aiv-regenerate': secret,
    }),
  }
}

function isCurrent(row: StoredRow): boolean {
  const metadata = (row.metadata ?? {}) as Record<string, unknown>
  const report = metadata.verification as { status?: unknown; origin?: unknown } | undefined
  return (
    typeof metadata.sourceTextHash === 'string' &&
    typeof metadata.promptVersion === 'string' &&
    report?.origin === 'generated'
  )
}

async function attemptRow(
  supabase: SupabaseClient,
  post: Post,
  secret: string,
  row: StoredRow,
): Promise<Attempt> {
  const usage: Usage = { prompt: 0, completion: 0 }
  return usageStore.run(usage, async (): Promise<Attempt> => {
    let status = 0
    let payload: { success?: boolean; cached?: boolean; error?: string; message?: string } = {}
    try {
      const response = await post(requestBody(row, secret))
      status = response.status
      payload = (await response.json().catch(() => ({}))) as typeof payload
    } catch (error) {
      return {
        ok: false,
        status: 0,
        error: error instanceof Error ? error.message : String(error),
        prompt: usage.prompt,
        completion: usage.completion,
      }
    }
    if (status !== 200 || payload.success !== true) {
      return {
        ok: false,
        status,
        error: `${status} ${payload.error ?? ''} ${payload.message ?? ''}`.trim(),
        prompt: usage.prompt,
        completion: usage.completion,
      }
    }
    if (payload.cached) {
      return {
        ok: false,
        status,
        error: 'route served the cache; x-aiv-regenerate was not honoured',
        prompt: usage.prompt,
        completion: usage.completion,
      }
    }
    // The response is not proof: `saveCachedTranslation` logs a write failure
    // and still answers 200. Read the row back, by id: the reference can carry
    // rows under other keys, and only this id is the row being regenerated.
    const after = (await rowsByReferences(supabase, [row.reference])).find((candidate) => candidate.id === row.id)
    if (!after) {
      return { ok: false, status, error: 'row did not appear after generation', prompt: usage.prompt, completion: usage.completion }
    }
    if (after.id !== row.id) {
      return {
        ok: false,
        status,
        error: `row id moved (${row.id} -> ${after.id}); the regeneration wrote a different key`,
        prompt: usage.prompt,
        completion: usage.completion,
        row: after,
      }
    }
    if (!isCurrent(after)) {
      return {
        ok: false,
        status,
        error: 'write did not land: sourceTextHash/promptVersion/verification not current',
        prompt: usage.prompt,
        completion: usage.completion,
        row: after,
      }
    }
    return { ok: true, status, error: '', prompt: usage.prompt, completion: usage.completion, row: after }
  })
}

function retryable(status: number): boolean {
  return status === 429 || status >= 500
}

// ---------------------------------------------------------------------------
// Modes
// ---------------------------------------------------------------------------

async function measure(client: SupabaseClient, state: State): Promise<void> {
  const references = TARGETS.map((target) => target.reference)
  const rows = await rowsByReferences(client, references)
  const byReference = new Map<string, StoredRow[]>()
  for (const row of rows) {
    if (!isReaderRow(row)) continue
    const bucket = byReference.get(row.reference) ?? []
    bucket.push(row)
    byReference.set(row.reference, bucket)
  }

  const oracle = createSupabaseOracle(client)
  if (!oracle) throw new Error('could not build the oracle')

  const problems: string[] = []
  for (const target of TARGETS) {
    const entry = state.targets.find((candidate) => candidate.reference === target.reference)!
    const matches = byReference.get(target.reference) ?? []
    if (matches.length !== 1) {
      problems.push(`${target.reference}: ${matches.length} reader rows (expected exactly 1)`)
      continue
    }
    const row = matches[0]
    if (row.source_language !== target.sourceLanguage) {
      problems.push(
        `${target.reference}: stored source_language ${row.source_language}, audit says ${target.sourceLanguage}`,
      )
      continue
    }
    const { forms, lemmas, problem } = await oracleFor(oracle, target)
    if (problem) problems.push(`${target.reference}: ${problem}`)
    const prose: RowProse = {
      original_text: row.original_text,
      transliteration: row.transliteration,
      translation: row.translation,
      insights: row.insights,
      word_studies: row.word_studies,
    }
    const checks = checkProse({
      prose,
      target,
      oracleForms: forms,
      oracleLemmas: lemmas,
      oracleProblem: problem,
    })
    entry.id = row.id
    entry.source_language = target.sourceLanguage
    entry.grade_before = gradeOf((row.metadata ?? {}).verification)
    entry.checks_before = checks
    entry.before = {
      prose,
      metadata: row.metadata,
      usage_count: row.usage_count,
      updated_at: row.updated_at,
      prose_hash: row.original_text ? proseDigest({ ...row, reference: row.reference }) : null,
    }
    if (target.wrong.length > 0 && checks.wrongAbsent) {
      problems.push(`${target.reference}: the audit's wrong form is NOT present before regeneration (nothing to fix?)`)
    }
    if (target.correctStem !== null && checks.correctPresent === false) {
      problems.push(`${target.reference}: correct stem "${target.correctStem}" is not in the oracle`)
    }
  }

  console.log(`targets: ${TARGETS.length}`)
  console.log(`reader rows resolved: ${state.targets.filter((entry) => entry.id).length}`)
  const wrongPresent = state.targets.filter((entry) => entry.checks_before?.wrongSeen.length).length
  console.log(`wrong form present before: ${wrongPresent}/${TARGETS.filter((target) => target.wrong.length > 0).length}`)
  for (const entry of state.targets) {
    if (!entry.checks_before) continue
    const check = entry.checks_before
    console.log(
      `  ${entry.reference.padEnd(22)} grade=${String(entry.grade_before).padEnd(14)} ` +
        `src=${check.storedTokens}/${check.oracleTokens} subseq=${check.sourceSubsequence ? 'y' : 'N'} ` +
        `wrong=${check.wrongSeen.length > 0 ? check.wrongSeen.join(',') : (entry.wrong.length === 0 ? 'n/a' : 'ABSENT')} ` +
        `correct=${check.correctPresent === null ? 'n/a' : check.correctPresent ? 'y' : 'N'}`,
    )
  }

  const table = await snapshot(client)
  state.digests = {
    before_rows: table.rows,
    before_prose_digest: table.prose,
    before_metadata_digest: table.metadata,
    after_rows: null,
    after_prose_digest: null,
    after_metadata_digest: null,
    moved_ids: [],
    row_delta: null,
    external_moved: [],
  }
  writeState(state)
  console.log(`table: ${table.rows} rows; prose digest ${table.prose}`)
  if (problems.length > 0) {
    console.log(`PROBLEMS (${problems.length}):`)
    for (const problem of problems) console.log(`  ${problem}`)
    process.exitCode = 2
    return
  }
  if (table.rows !== BASELINE_ROWS || table.prose !== BASELINE_DIGEST) {
    throw new Error(
      `the table has moved since the audit (${table.rows} rows, ${table.prose}); refusing to spend on a shifting base`,
    )
  }
  console.log('baseline verified; the run may proceed')
}

async function run(client: SupabaseClient, state: State): Promise<void> {
  if (!state.digests) throw new Error('run --measure first; the before-state is not recorded')
  const secret = process.env.AIV_REGENERATE_SECRET
  if (!secret) throw new Error('AIV_REGENERATE_SECRET is not configured; refusing to spend')
  const cap = Math.min(Number(arg('max-usd') ?? DEFAULT_CAP_USD), DEFAULT_CAP_USD)
  if (!Number.isFinite(cap) || cap <= 0) throw new Error('--max-usd must be a positive number')
  const concurrency = Math.max(1, Math.min(3, Number(arg('concurrency') ?? 2)))

  // The base must still be the audited table, or exactly the table this script
  // produced (a single retry pass runs on top of its own writes).
  const pre = await snapshot(client)
  const unchangedSinceMeasure =
    pre.prose === state.digests.before_prose_digest && pre.rows === state.digests.before_rows
  const unchangedSinceOurRun =
    state.digests.after_prose_digest !== null &&
    pre.prose === state.digests.after_prose_digest &&
    pre.rows === state.digests.after_rows
  if (!unchangedSinceMeasure && !unchangedSinceOurRun) {
    if (arg('resume') === null) {
      throw new Error(
        `the table moved after --measure (${pre.rows} rows, ${pre.prose}); re-run --measure and re-adjudicate`,
      )
    }
    // A resume is only allowed while every row still to be written is the same
    // row (same id) the state recorded; the pass itself then proves that the
    // ids it moves are targets.
    const resumePending = state.targets.filter((entry) => entry.before && entry.after === null)
    const now = await rowsByReferences(
      client,
      resumePending.map((entry) => entry.reference),
    )
    for (const entry of resumePending) {
      const row = now.find((candidate) => candidate.reference === entry.reference)
      if (!row || row.id !== entry.id) {
        throw new Error(`${entry.reference}: the row id changed (${entry.id} -> ${row?.id ?? 'missing'}); refusing to resume`)
      }
    }
    console.log(
      `resume: the table is at ${pre.rows} rows / ${pre.prose}; all ${resumePending.length} pending target ids still match`,
    )
  }

  // A row is pending until it has an `after` state. A generated row is never
  // re-generated here, even when a local check failed: a contradicting
  // regeneration is reported, not looped.
  const pending = state.targets.filter(
    (entry) =>
      entry.before &&
      entry.after === null &&
      entry.status !== 'restored' &&
      (entry.status !== 'failed' || entry.attempts < MAX_ATTEMPTS),
  )
  if (pending.length === 0) {
    console.log('every target already regenerated or exhausted; nothing to do')
    return
  }

  const lock = acquireLock({ path: LOCK_PATH })
  console.log(`run lock acquired (${LOCK_PATH}, pid ${lock.record.pid})`)

  instrumentDeepSeekUsage()
  usageLedger = new UsageLedger({ path: JOURNAL_PATH, runId: `${process.pid}-${new Date().toISOString()}` })
  const spendAtStart = ledgerSpend()
  let spendUsd = spendAtStart
  state.spend_usd_total = Math.max(state.spend_usd_total, spendUsd)

  const record: Record<string, unknown> = {
    mode: 'run',
    started_at: new Date().toISOString(),
    git_head: gitHead(),
    cap_usd: cap,
    concurrency,
    pending: pending.map((entry) => entry.reference),
    pre_rows: pre.rows,
    pre_prose_digest: pre.prose,
    generated: 0,
    failed: 0,
    spend_at_start_usd: Number(spendAtStart.toFixed(6)),
    spend_usd: 0,
    cap_hit: false,
  }
  state.runs.push(record)

  const { POST } = (await import('../app/api/translation/ai/route')) as unknown as { POST: Post }
  const oracle = createSupabaseOracle(client)
  if (!oracle) throw new Error('could not build the oracle')

  let stopped = false
  let cursor = 0

  const generate = async (entry: TargetState): Promise<void> => {
    const target = TARGET_BY_REFERENCE.get(entry.reference)!
    if (stopped) {
      entry.error = 'cap reached'
      return
    }
    const current = (await rowsByReferences(client, [entry.reference])).find(
      (candidate) => candidate.id === entry.id,
    )
    if (!current) {
      entry.status = 'failed'
      entry.error = `row ${entry.id ?? '(none)'} is missing or was replaced; refusing to write`
      return
    }
    // Re-read the before-state immediately before spending; a concurrent writer
    // must not be overwritten with a generation based on stale input.
    const beforeProse: RowProse = {
      original_text: current.original_text,
      transliteration: current.transliteration,
      translation: current.translation,
      insights: current.insights,
      word_studies: current.word_studies,
    }
    const snapshot = {
      prose: beforeProse,
      metadata: current.metadata,
      usage_count: current.usage_count,
      updated_at: current.updated_at,
      prose_hash: proseDigest(current),
    }
    // A retry must not destroy the original pre-run row: `before` stays the
    // audit baseline and the retry's input is kept separately, so a restore
    // always returns the row to the bytes the audit saw.
    if (!entry.before) entry.before = snapshot
    else if (!entry.before_retry) entry.before_retry = snapshot

    let lastError = 'unknown failure'
    for (let attemptNo = 1; attemptNo <= MAX_ATTEMPTS; attemptNo += 1) {
      if (spendUsd + ROW_RESERVATION_USD > cap) {
        stopped = true
        record.cap_hit = true
        entry.error = 'cap reached'
        return
      }
      let result: Attempt
      // One watchdog per attempt; cleared in `finally` so a finished row never
      // leaves a live handle that keeps the batch open.
      let watchdog: ReturnType<typeof setTimeout> | undefined
      try {
        const work = callContext.run({ id: entry.reference, attempt: attemptNo }, () =>
          attemptRow(client, POST, secret, current),
        )
        work.catch(() => {})
        result = await Promise.race([
          work,
          new Promise<Attempt>((resolveTimeout) => {
            watchdog = setTimeout(
              () => resolveTimeout({ ok: false, status: 0, error: `timed out after ${ROW_TIMEOUT_MS}ms`, prompt: 0, completion: 0 }),
              ROW_TIMEOUT_MS,
            )
          }),
        ])
      } catch (error) {
        result = { ok: false, status: 0, error: error instanceof Error ? error.message : String(error), prompt: 0, completion: 0 }
      } finally {
        if (watchdog) clearTimeout(watchdog)
      }
      spendUsd += costOf({ prompt: result.prompt, completion: result.completion }, PRICE)
      entry.attempts = attemptNo
      entry.spend_usd = Number((entry.spend_usd + costOf({ prompt: result.prompt, completion: result.completion }, PRICE)).toFixed(6))
      record.spend_usd = Number(spendUsd.toFixed(6))
      state.spend_usd_total = Math.max(state.spend_usd_total, spendUsd)

      if (result.ok && result.row) {
        const after = result.row
        const afterProse: RowProse = {
          original_text: after.original_text,
          transliteration: after.transliteration,
          translation: after.translation,
          insights: after.insights,
          word_studies: after.word_studies,
        }
        const { forms, lemmas, problem } = await oracleFor(oracle, target)
        const checks = checkProse({
          prose: afterProse,
          beforeProse,
          target,
          oracleForms: forms,
          oracleLemmas: lemmas,
          oracleProblem: problem,
        })
        entry.after = {
          prose: afterProse,
          metadata: after.metadata,
          updated_at: after.updated_at,
          prose_hash: proseDigest(after),
        }
        entry.checks_after = checks
        entry.status = 'generated'
        entry.error = problem
        record.generated = Number(record.generated) + 1
        console.log(
          `generated ${entry.reference}: src=${checks.sourceSubsequence ? 'subseq' : 'MISMATCH'} ` +
            `wrong=${checks.wrongAbsent ? 'absent' : `STILL ${checks.wrongSeen.join(',')}`} ` +
            `correct=${checks.correctPresent === null ? 'n/a' : checks.correctPresent ? 'present' : 'MISSING'} ` +
            `quotes=${checks.quotesOrdered ? 'ordered' : `FAIL ${checks.quoteFailures.join(' | ')}`} ` +
            `spend $${spendUsd.toFixed(4)}`,
        )
        writeState(state)
        return
      }

      lastError = result.error
      entry.error = lastError
      if (!retryable(result.status) || attemptNo === MAX_ATTEMPTS) break
      const delay = 2_000 * attemptNo + Math.floor(Math.random() * 1_000)
      console.log(`retry ${entry.reference} (${attemptNo}/${MAX_ATTEMPTS}): ${lastError}`)
      await sleep(delay)
    }
    entry.status = 'failed'
    record.failed = Number(record.failed) + 1
    console.log(`FAILED ${entry.reference}: ${lastError}`)
    writeState(state)
  }

  const worker = async (): Promise<void> => {
    for (;;) {
      const index = cursor
      cursor += 1
      if (index >= pending.length || stopped) return
      try {
        await generate(pending[index])
      } catch (error) {
        const entry = pending[index]
        entry.status = 'failed'
        entry.error = error instanceof Error ? error.message : String(error)
        record.failed = Number(record.failed) + 1
        console.log(`FAILED ${entry.reference}: ${entry.error}`)
      }
      writeState(state)
    }
  }

  try {
    await Promise.all(Array.from({ length: Math.min(concurrency, pending.length) }, () => worker()))
  } finally {
    record.finished_at = new Date().toISOString()
    record.spend_usd = Number(ledgerSpend().toFixed(6))
    record.spend_this_run_usd = Number((ledgerSpend() - spendAtStart).toFixed(6))
    state.spend_usd_total = Math.max(state.spend_usd_total, Number(ledgerSpend().toFixed(6)))

    // Blast radius: one digest over the whole table, before and after.
    const after = await snapshot(client)
    const moved: DigestRecord['moved_ids'] = []
    for (const [id, beforeRow] of pre.byId) {
      const afterRow = after.byId.get(id)
      if (!afterRow) continue
      const proseMoved = afterRow.prose !== beforeRow.prose
      const metadataMoved = afterRow.metadata !== beforeRow.metadata
      if (!proseMoved && !metadataMoved) continue
      moved.push({
        id,
        reference: beforeRow.reference,
        mine: TARGET_BY_REFERENCE.has(beforeRow.reference),
        prose_moved: proseMoved,
        metadata_moved: metadataMoved,
      })
    }
    for (const [id, afterRow] of after.byId) {
      if (pre.byId.has(id)) continue
      moved.push({ id, reference: afterRow.reference, mine: TARGET_BY_REFERENCE.has(afterRow.reference), prose_moved: true, metadata_moved: true })
    }
    // Keep every id that moved in any run of this script, so the final report
    // can account for the full blast radius rather than only the last pass.
    const mergedMoved = new Map<string, DigestRecord['moved_ids'][number]>()
    for (const entry of state.digests?.moved_ids ?? []) mergedMoved.set(entry.id, entry)
    for (const entry of moved) mergedMoved.set(entry.id, entry)
    state.digests = {
      ...state.digests!,
      after_rows: after.rows,
      after_prose_digest: after.prose,
      after_metadata_digest: after.metadata,
      moved_ids: [...mergedMoved.values()],
      row_delta: after.rows - pre.rows,
      external_moved: [...mergedMoved.values()].filter((entry) => !entry.mine).map((entry) => ({ id: entry.id, reference: entry.reference })),
    }
    writeState(state)
    lock.release()

    console.log('')
    console.log(`spend this run: $${record.spend_this_run_usd} (cumulative $${record.spend_usd}, cap $${cap}${record.cap_hit ? ', HIT' : ''})`)
    console.log(`rows: ${pre.rows} -> ${after.rows}; prose digest ${pre.prose} -> ${after.prose}`)
    console.log(`moved rows: ${moved.length} (targets ${moved.filter((entry) => entry.mine).length}, external ${moved.filter((entry) => !entry.mine).length})`)
    for (const entry of moved) console.log(`  ${entry.mine ? 'target ' : 'EXTERNAL'} ${entry.reference} (${entry.id}) prose=${entry.prose_moved} metadata=${entry.metadata_moved}`)
    const unexplained = moved.filter((entry) => !entry.mine)
    if (unexplained.length > 0) {
      console.log(`UNEXPECTED MOVES: ${unexplained.length}`)
      process.exitCode = 1
    }
  }
}

async function verify(client: SupabaseClient, state: State): Promise<void> {
  const oracle = createSupabaseOracle(client)
  if (!oracle) throw new Error('could not build the oracle')
  const done = state.targets.filter((entry) => entry.status === 'generated')
  if (done.length === 0) throw new Error('no regenerated rows to verify')
  const rows = await rowsByReferences(client, done.map((entry) => entry.reference))
  const byReference = new Map<string, StoredRow>()
  for (const row of rows) {
    if (!isReaderRow(row)) continue
    byReference.set(row.reference, row)
  }

  let verified = 0
  let partial = 0
  let contradicted = 0
  for (const entry of done) {
    const target = TARGET_BY_REFERENCE.get(entry.reference)!
    const row = byReference.get(entry.reference)
    if (!row) {
      entry.error = 'row missing at verify time'
      continue
    }
    const prose: RowProse = {
      original_text: row.original_text,
      transliteration: row.transliteration,
      translation: row.translation,
      insights: row.insights,
      word_studies: row.word_studies,
    }
    const { forms, lemmas, problem } = await oracleFor(oracle, target)
    const checks = checkProse({
      prose,
      beforeProse: entry.before?.prose ?? null,
      target,
      oracleForms: forms,
      oracleLemmas: lemmas,
      oracleProblem: problem,
    })
    entry.after = { prose, metadata: row.metadata, updated_at: row.updated_at, prose_hash: proseDigest(row) }
    entry.checks_after = checks

    const match = /^(.+?)\s+(\d+):(\d+)$/.exec(entry.reference)
    if (!match) throw new Error(`unparsable reference ${entry.reference}`)
    const [, book, chapterText, verseText] = match
    const language = verseLanguage(entry.reference)
    const evidence = await oracle.verse(book, Number(chapterText), Number(verseText), language)
    if (!evidence) throw new Error(`${entry.reference}: the oracle returned no rows`)
    const chapterLastVerse = await oracle.chapterLastVerse(book, Number(chapterText), language)
    const stored = (row.metadata?.verification ?? null) as Record<string, unknown> | null
    const outcome = await verifyAivTranslation({
      payload: {
        translation: row.translation,
        ...(Array.isArray(row.insights) ? { insights: row.insights as string[] } : {}),
        ...(Array.isArray(row.word_studies) ? { wordStudies: row.word_studies as any[] } : {}),
      },
      reference: entry.reference,
      language,
      tokens: evidence.tokens,
      chapterLastVerse,
      oracle,
      origin: 'cache-recheck',
      ...(row.original_text ? { suppliedText: row.original_text } : {}),
      ...(stored
        ? {
            prior: {
              ...(Array.isArray(stored.stripped) ? { stripped: stored.stripped } : {}),
              ...(Array.isArray(stored.annotations) ? { annotations: stored.annotations } : {}),
              ...(typeof stored.verifierVersion === 'string' ? { verifierVersion: stored.verifierVersion } : {}),
            },
          }
        : {}),
    })
    const report = outcome.report as unknown as Record<string, unknown>
    const grade = gradeOf(report)
    entry.fresh = {
      grade,
      status: String(report.status ?? 'unknown'),
      annotations: Array.isArray(report.annotations) ? (report.annotations as Array<Record<string, unknown>>) : [],
      checked_at: new Date().toISOString(),
    }
    if (grade === 'verified') verified += 1
    else if (grade === 'partially_verified') partial += 1
    else if (grade === 'contradicted') contradicted += 1
    console.log(
      `  ${entry.reference.padEnd(22)} ${String(entry.grade_before).padEnd(19)} -> ${grade.padEnd(19)} ` +
        `checks=${checksPass(checks, target.quoteRequired) ? 'pass' : 'FAIL'}`,
    )
  }
  writeState(state)

  console.log('')
  console.log(`fresh verification: ${done.length} rows — verified ${verified}, partially_verified ${partial}, contradicted ${contradicted}`)
  const failedChecks = done.filter((entry) => entry.checks_after && !checksPass(entry.checks_after, entry.quote_required))
  console.log(`rows failing the local defect checks: ${failedChecks.length}`)
  for (const entry of failedChecks) {
    const check = entry.checks_after!
    console.log(
      `  ${entry.reference}: subseq=${check.sourceSubsequence} wrongAbsent=${check.wrongAbsent} ` +
        `correct=${check.correctPresent} quotes=${check.quotesOrdered} changed=${check.proseChanged}`,
    )
  }
  if (contradicted > 0 || failedChecks.length > 0) process.exitCode = 1
}

/**
 * Put the before-state back. Only the prose columns and metadata are written,
 * through the same RPC the read path uses, so the row returns to exactly the
 * bytes the audit saw. Used only for a row whose regeneration is worse.
 */
async function restore(client: SupabaseClient, state: State, references: ReadonlyArray<string>): Promise<void> {
  const allowed = new Set(references)
  const targets = state.targets.filter((entry) => allowed.has(entry.reference))
  if (targets.length !== allowed.size) {
    throw new Error(`unknown reference(s): ${[...allowed].filter((reference) => !TARGET_BY_REFERENCE.has(reference)).join(', ')}`)
  }
  for (const entry of targets) {
    if (!entry.before || !entry.id) throw new Error(`${entry.reference}: no recorded before-state`)
    const payload = {
      reference: entry.reference,
      source_language: entry.source_language,
      ui_language: 'en',
      translation_style: 'theological',
      generation_mode: 'auto',
      original_text: entry.before.prose.original_text,
      transliteration: entry.before.prose.transliteration,
      translation: entry.before.prose.translation,
      insights: entry.before.prose.insights ?? [],
      word_studies: entry.before.prose.word_studies ?? [],
      metadata: entry.before.metadata ?? {},
      usage_count: entry.before.usage_count ?? 1,
      updated_at: new Date().toISOString(),
    }
    const { error } = await client.rpc('save_cached_translation', { payload })
    if (error) throw new Error(`${entry.reference}: restore failed: ${error.message}`)
    const [after] = await rowsByReferences(client, [entry.reference])
    if (!after) throw new Error(`${entry.reference}: row missing after restore`)
    if (
      (after.original_text ?? '') !== (entry.before.prose.original_text ?? '') ||
      (after.transliteration ?? '') !== (entry.before.prose.transliteration ?? '') ||
      after.translation !== entry.before.prose.translation
    ) {
      throw new Error(`${entry.reference}: restore did not reproduce the before prose`)
    }
    entry.status = 'restored'
    entry.after = null
    entry.checks_after = null
    entry.fresh = null
    console.log(`restored ${entry.reference} (${entry.id})`)
  }
  writeState(state)
}

/**
 * Final blast-radius accounting: one whole-table digest plus a per-row
 * comparison against the hashes recorded in the state file. A row is either
 * byte-identical to the audited before-state, byte-identical to the kept
 * regeneration, or unexpected.
 */
async function account(client: SupabaseClient, state: State): Promise<void> {
  const table = await snapshot(client)
  const rows = state.targets.map((entry) => {
    const now = entry.id ? table.byId.get(entry.id)?.prose ?? null : null
    const before = entry.before?.prose_hash ?? null
    const after = entry.after?.prose_hash ?? null
    const kind = now === null ? 'missing' : now === before ? 'before' : after !== null && now === after ? 'after' : 'other'
    return { reference: entry.reference, kind }
  })
  const beforeRows = rows.filter((row) => row.kind === 'before').length
  const afterRows = rows.filter((row) => row.kind === 'after').length
  const other = rows.filter((row) => row.kind !== 'before' && row.kind !== 'after')
  console.log(`table: ${table.rows} rows`)
  console.log(`prose digest: ${state.digests?.before_prose_digest} -> ${table.prose}`)
  console.log(`metadata digest: ${state.digests?.before_metadata_digest} -> ${table.metadata}`)
  console.log(`targets byte-identical to the audited before-state: ${beforeRows}`)
  console.log(`targets byte-identical to the kept regeneration: ${afterRows}`)
  if (other.length > 0) {
    console.log(`UNEXPLAINED (${other.length}): ${other.map((row) => `${row.reference}=${row.kind}`).join(', ')}`)
    process.exitCode = 1
  }
  if (table.rows !== BASELINE_ROWS) {
    console.log(`ROW COUNT CHANGED: ${BASELINE_ROWS} -> ${table.rows}`)
    process.exitCode = 1
  }
  console.log(`targets whose prose moved from the audit baseline: ${state.targets.length - beforeRows}`)
}

async function main(): Promise<void> {
  const supabase = client()
  const state = readState()
  if (arg('measure') !== null) return measure(supabase, state)
  if (arg('run') !== null) return run(supabase, state)
  if (arg('verify') !== null) return verify(supabase, state)
  if (arg('account') !== null) return account(supabase, state)
  const retryFlag = arg('retry-failed')
  if (retryFlag !== null) {
    if (!state.digests?.after_prose_digest) throw new Error('run --run first; no regeneration to retry')
    const retryable = state.targets.filter(
      (entry) =>
        entry.status === 'generated' &&
        entry.checks_after !== null &&
        !checksPass(entry.checks_after, entry.quote_required),
    )
    if (retryable.length === 0) {
      console.log('no generated row fails the local defect checks; nothing to retry')
      return
    }
    const used = retryable.filter((entry) => entry.retried)
    if (used.length > 0) {
      throw new Error(`${used.map((entry) => entry.reference).join(', ')} already had their one retry; not looping`)
    }
    console.log(`retrying ${retryable.length} row(s), one attempt each:`)
    for (const entry of retryable) {
      const reason = entry.checks_after
      entry.retried = true
      entry.after = null
      entry.checks_after = null
      entry.status = 'pending'
      entry.attempts = 0
      console.log(`  ${entry.reference}: ${reason?.wrongSeen?.join(',') || 'check failed'}`)
    }
    writeState(state)
    return run(supabase, state)
  }
  const restoreFlag = arg('restore')
  if (restoreFlag !== null) {
    if (!restoreFlag || restoreFlag === 'true') throw new Error('--restore needs one or more references: --restore="Mark 1:25|John 8:2"')
    return restore(supabase, state, restoreFlag.split('|').map((value) => value.trim()).filter(Boolean))
  }
  throw new Error('one of --measure, --run, --verify or --restore=<refs> is required')
}

main()
  .then(() => {
    // The per-attempt watchdogs are cleared, but the Next route module and the
    // Supabase keep-alive sockets can hold the loop open. Exit explicitly.
    process.exit(0)
  })
  .catch((error) => {
    console.error(error instanceof Error ? error.message : String(error))
    process.exit(1)
  })
