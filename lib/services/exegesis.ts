/**
 * The Exegete turn: propose → canonicalise → expand → batch read → resolve →
 * compose.
 *
 * General mode cannot produce an evidence table by answering in prose with a
 * larger budget. The design research measured that directly: nine rounds, five
 * calls per round, ninety seconds and four thousand output tokens produced
 * *fewer* tool calls and a shorter answer than the shipped three-round run. The
 * missing thing is an output contract, not a knob.
 *
 * So this module does the retrieval the loop cannot: the model proposes
 * categories and candidate references (it never writes verse text), and the
 * server canonicalises every reference with `normaliseReference`, expands a
 * range with `verseKeys`, reads all the passages in one batched
 * `readStoredVersesByReference` call, resolves place and time from
 * `biblical_events`, and hands the completed rows to the structural verifier.
 * A second model call composes the short lead and closing around the table.
 *
 * Two calls total for `standard` (propose + compose); three for `deep` (a second
 * proposal round fills categories the first missed, then compose). The depth is
 * the breadth of the table, never another retrieval loop.
 */
import { isQuarantinedRow } from '@/lib/services/aiv-cache'
import { BibleDataService } from '@/lib/services/bible-data-service'
import { namesRequestedEdition } from '@/lib/services/edition-verse-cache'
import {
  EXEGESIS_CURATED_ONLY_PAIRS,
  EXEGESIS_STANDARD_ROWS,
  type ExegesisChecklistRow,
} from '@/lib/services/exegesis-index'
export type { ExegesisDepth } from '@/lib/services/exegesis-verification'
import {
  computePairing,
  resolvePlaceTime,
  verifyEvidenceTable,
  type ExegesisCell,
  type ExegesisCrossReferenceEdge,
  type ExegesisDepth,
  type ExegesisDropped,
  type ExegesisEventEvidence,
  type ExegesisEvidence,
  type ExegesisRepair,
  type ExegesisRow,
  type ExegesisTable,
  type ExegesisTextEvidence,
} from '@/lib/services/exegesis-verification'
import {
  normaliseReference,
  readStoredVersesByReference,
  verseKeys,
  type GeneralEvidence,
} from '@/lib/services/general-tools'
import { verifyGeneralAnswer, type GeneralVerification } from '@/lib/services/general-verification'
import { createAnswerSink, readContentDeltas } from '@/lib/services/study-chat'
import { corpusClient } from '@/lib/services/study-context'

export const EXEGESIS_STANDARD_ROW_CAP = 15
export const EXEGESIS_DEEP_ROW_CAP = 30
/** Deep is bounded by characters, not rounds: about 120 verses. */
export const EXEGESIS_EVIDENCE_CAP = 60_000
export const EXEGESIS_PROPOSE_TIMEOUT_MS = 8_000
export const EXEGESIS_COMPOSE_TIMEOUT_MS = 25_000
const DEEPSEEK_URL = 'https://api.deepseek.com/chat/completions'
const COMPOSE_MAX_TOKENS = 800

const PROPOSAL_SYSTEM = `You build an evidence checklist from the Bible. Return JSON only, with no prose around it.

For the reader's question, list the categories or qualifications it asks about. For each category give:
- "qualification": a short heading of eight words or fewer.
- "promise": the Bible reference that states or promises it, or null when the category is not a promise.
- "fulfilment": the Bible reference where it is fulfilled, answered or stated, or null when the question is one-sided.
- "event": optionally, the exact name of a biblical event when the passage's place and year are what the reader asks about. Use one of these names when it applies: "The birth of Jesus", "Jesus' baptism", "Sermon on the Mount", "Transfiguration", "Crucifixion", "Resurrection", "Pentecost". Otherwise null.

Rules:
- Use full book names, a chapter and a verse, e.g. "Micah 5:2" or "Matthew 2:1-6". The name "Psalm" is acceptable for Psalms.
- Never quote verse text. Never give a place or a date in a free string. The server reads the text and resolves the place and year.
- Do not invent a reference. If you are unsure of a verse, give the chapter or leave the field null.
- Do not repeat a category.`

const COMPOSE_SYSTEM = `You write the short prose around a Bible evidence table that has already been built from the text. The table is shown to the reader beside your words.

Write two short paragraphs and nothing else:
1. A lead of at most three sentences saying what the table is: the categories the reader asked about, and that the table sets a promise beside the passage said to fulfil it. Name at most two references in the whole lead and do not go through the rows one by one.
2. A closing paragraph saying plainly that the pairing and the place/time columns are the table's arrangement — a later reader's matching of the passages, not words the verses themselves print — and that a "curated" pairing rests on the checklist alone. Where the table says a place or time is not stated, say that the text does not state it.

Hard rules:
- Do not enumerate the table's rows or reproduce it in prose; the table is shown beside your words and the reader can read it.
- Do not add a reference, a quotation, a place, a date or a category that the table does not contain.
- Do not quote verse text; the table already shows it word for word.
- Do not mention tools, searches, databases, retrieval, evidence, context, columns, or how the table was assembled. Write to the reader.
- Do not write headings, bullet points or a markdown table.`

interface ChatMessage {
  role: 'system' | 'user' | 'assistant'
  content: string
}

export interface ProposedExegesisRow {
  qualification: string
  promise: string | null
  fulfilment: string | null
  event: string | null
}

export interface ProposalResult {
  rows: ProposedExegesisRow[]
  dropped: ExegesisDropped[]
  /** True when the model call failed and the curated fallback supplied the rows. */
  fallback: boolean
}

/** The rows a model payload proposes, canonicalised and bounded. */
export function proposalRowsFromPayload(
  payload: unknown,
  depth: ExegesisDepth = 'standard',
): { rows: ProposedExegesisRow[]; dropped: ExegesisDropped[] } {
  const dropped: ExegesisDropped[] = []
  const rows: ProposedExegesisRow[] = []
  const cap = depth === 'deep' ? EXEGESIS_DEEP_ROW_CAP : EXEGESIS_STANDARD_ROW_CAP
  const seen = new Set<string>()

  for (const item of payloadRows(payload)) {
    if (!item || typeof item !== 'object' || Array.isArray(item)) continue
    const record = item as Record<string, unknown>
    const qualification = String(record.qualification ?? record.category ?? '').replace(/\s+/g, ' ').trim()
    if (!qualification) continue

    const rawPromise = record.promise ?? record.reference ?? record.old_testament
    const rawFulfilment = record.fulfilment ?? record.fulfillment ?? record.new_testament
    const parsedPromise = canonicalOrNull(rawPromise)
    const parsedFulfilment = canonicalOrNull(rawFulfilment)
    if (rawPromise !== undefined && rawPromise !== null && rawPromise !== '' && !parsedPromise) {
      dropped.push({ qualification, reference: String(rawPromise), reason: 'invalid-reference' })
      continue
    }
    if (
      rawFulfilment !== undefined &&
      rawFulfilment !== null &&
      rawFulfilment !== '' &&
      !parsedFulfilment
    ) {
      dropped.push({
        qualification,
        reference: String(rawFulfilment),
        reason: 'invalid-reference',
      })
      continue
    }
    if (!parsedPromise && !parsedFulfilment) continue

    const key = `${qualification.toLowerCase()}|${parsedPromise ?? ''}|${parsedFulfilment ?? ''}`
    if (seen.has(key)) continue
    seen.add(key)

    const event = record.event === null || record.event === undefined
      ? null
      : String(record.event).replace(/\s+/g, ' ').trim() || null
    rows.push({
      qualification: qualification.slice(0, 120),
      promise: parsedPromise?.reference ?? null,
      fulfilment: parsedFulfilment?.reference ?? null,
      event,
    })
    if (rows.length >= cap) break
  }

  return { rows, dropped }
}

function payloadRows(payload: unknown): unknown[] {
  if (Array.isArray(payload)) return payload
  if (!payload || typeof payload !== 'object') return []
  const record = payload as Record<string, unknown>
  for (const key of ['rows', 'items', 'results', 'checklist', 'categories', 'qualifications']) {
    if (Array.isArray(record[key])) return record[key] as unknown[]
  }
  // A wrapper key can hold the object that holds the array (`type` echoed by a
  // JSON-mode model is the measured case), so recurse one level.
  for (const value of Object.values(record)) {
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      const nested = payloadRows(value)
      if (nested.length > 0) return nested
    }
  }
  return []
}

function canonicalOrNull(raw: unknown) {
  if (raw === null || raw === undefined) return null
  return normaliseReference(String(raw))
}

/**
 * The curated checklist as proposal rows, for the fallback and the tests.
 *
 * The standard proposal cap is a bound on *model* output; the curated list is a
 * fixed, measured construction (17 rows, 34 references, 16 joined) and is not
 * truncated. A fallback that silently lost two of the probe's rows would be a
 * different table from the one this mode claims to know.
 */
export function curatedProposalRows(): ProposedExegesisRow[] {
  return EXEGESIS_STANDARD_ROWS.map((row) => ({
    qualification: row.qualification,
    promise: row.promise,
    fulfilment: row.fulfilment,
    event: row.eventHint,
  }))
}

/**
 * The curated checklist is the fallback for the standard question it describes,
 * not for every question. A failed proposal on "qualifications of an elder"
 * must not silently return the messianic list.
 */
export function curatedFallbackFor(question: string): ProposedExegesisRow[] | null {
  return /\b(?:messiah|messianic|christ|jesus)\b/i.test(question) ? curatedProposalRows() : null
}

export interface ExegesisTurnResult {
  answer: string
  table: ExegesisTable
  /** The prose verifier's verdict; it applies only to the lead and closing. */
  verification: GeneralVerification
  modelCalls: number
  /** Proposals the model made, before validation, for the audit. */
  proposed: number
}

/**
 * Run one Exegete turn. `onDelta` receives only the compose answer's text; the
 * proposal and the reads carry no reader-visible words.
 */
export async function askExegete(params: {
  question: string
  version: string
  depth: ExegesisDepth
  history?: Array<{ role: 'user' | 'assistant'; content: string }>
  onDelta?: (text: string) => void
  signal?: AbortSignal
}): Promise<ExegesisTurnResult> {
  let modelCalls = 0
  let proposed = 0

  // 1. Propose. A failed first proposal is the one case the curated index
  // answers; it never replaces a proposal that produced usable rows.
  const first = await propose(params.question, params.depth, params.history ?? [], params.signal)
  modelCalls += first.calls
  proposed += first.rows.length
  let proposal: ProposalResult = {
    rows: first.rows,
    dropped: first.dropped,
    fallback: false,
  }
  if (proposal.rows.length === 0) {
    const curated = curatedFallbackFor(params.question)
    if (curated) {
      proposal = { rows: curated, dropped: first.dropped, fallback: true }
    }
  }

  if (params.depth === 'deep' && proposal.rows.length > 0) {
    const second = await propose(
      params.question,
      'deep',
      params.history ?? [],
      params.signal,
      proposal.rows,
    )
    modelCalls += second.calls
    proposed += second.rows.length
    proposal = {
      rows: mergeProposals(proposal.rows, second.rows),
      dropped: [...proposal.dropped, ...second.dropped],
      fallback: proposal.fallback,
    }
  }

  // 2. Canonicalise, expand and read every reference in one batch.
  const references = [...new Set(
    proposal.rows.flatMap((row) => [row.promise, row.fulfilment].filter((ref): ref is string => Boolean(ref))),
  )]
  const eventNames = [...new Set([
    ...proposal.rows.map((row) => row.event).filter((name): name is string => Boolean(name)),
    // The curated rows' own hints are read even when the model named the event
    // differently (or not at all): the row's identity decides which event it
    // may use, so the hint has to be in the read set for it to resolve.
    ...EXEGESIS_STANDARD_ROWS.map((row) => row.eventHint).filter((name): name is string => Boolean(name)),
  ])]
  const { evidence } = await readExegesisEvidence(references, params.version, eventNames)

  // 3. Build the rows from the read record. Nothing here is model text.
  const built = buildExegesisRows(proposal.rows, evidence)

  // 4. Verify structurally. The table has no caps and no prose extractor.
  const verified = verifyEvidenceTable(built.rows, evidence)
  const dropped = [...built.dropped, ...verified.dropped]
  const repaired = [...built.repaired, ...verified.repaired]
  const table: ExegesisTable = {
    depth: params.depth,
    rows: verified.rows,
    dropped,
    repaired,
    verification: {
      ...verified.verification,
      status: dropped.length === 0 && repaired.length === 0 ? 'verified' : 'partial',
      dropped,
      repaired,
    },
  }

  // 5. Compose the short lead and closing. The table is already complete; the
  // model can add no reference, text, place or date to it.
  const answer = table.rows.length === 0
    ? emptyTableAnswer(table)
    : await composeAnswer(params, table)
  modelCalls += table.rows.length === 0 ? 0 : 1

  const proseEvidence = tableProseEvidence(table)
  const verification = verifyGeneralAnswer(answer, proseEvidence, params.question)

  return { answer, table, verification, modelCalls, proposed }
}

function mergeProposals(
  first: readonly ProposedExegesisRow[],
  second: readonly ProposedExegesisRow[],
): ProposedExegesisRow[] {
  const seen = new Set(first.map((row) => `${row.qualification.toLowerCase()}|${row.promise ?? ''}|${row.fulfilment ?? ''}`))
  const merged = [...first]
  for (const row of second) {
    const key = `${row.qualification.toLowerCase()}|${row.promise ?? ''}|${row.fulfilment ?? ''}`
    if (seen.has(key)) continue
    seen.add(key)
    merged.push(row)
    if (merged.length >= EXEGESIS_DEEP_ROW_CAP) break
  }
  return merged.slice(0, EXEGESIS_DEEP_ROW_CAP)
}

async function propose(
  question: string,
  depth: ExegesisDepth,
  history: Array<{ role: 'user' | 'assistant'; content: string }>,
  signal: AbortSignal | undefined,
  existing: readonly ProposedExegesisRow[] = [],
): Promise<{ rows: ProposedExegesisRow[]; dropped: ExegesisDropped[]; calls: number }> {
  const payload = await requestProposal(question, depth, history, signal, existing)
  if (!payload) return { rows: [], dropped: [], calls: 1 }
  const parsed = proposalRowsFromPayload(payload, depth)
  return { ...parsed, calls: 1 }
}

async function requestProposal(
  question: string,
  depth: ExegesisDepth,
  history: Array<{ role: 'user' | 'assistant'; content: string }>,
  signal: AbortSignal | undefined,
  existing: readonly ProposedExegesisRow[],
): Promise<unknown | null> {
  const apiKey = process.env.DEEPSEEK_API_KEY
  if (!apiKey) return null

  const cap = depth === 'deep' ? EXEGESIS_DEEP_ROW_CAP : EXEGESIS_STANDARD_ROW_CAP
  const followUp = existing.length > 0
    ? `\n\nA previous pass already proposed these categories; propose only additional ones it missed, and do not repeat them: ${existing
        .map((row) => row.qualification)
        .join('; ')}.`
    : ''
  const messages: ChatMessage[] = [
    { role: 'system', content: PROPOSAL_SYSTEM },
    ...history.slice(-4).map((message) => ({
      role: message.role,
      content: message.content.slice(0, 1200),
    })),
    {
      role: 'user',
      content: `Question: ${question}\n\nReturn at most ${cap} rows.${followUp}`,
    },
  ]

  try {
    const response = await fetch(DEEPSEEK_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      signal: requestSignal(EXEGESIS_PROPOSE_TIMEOUT_MS, signal),
      body: JSON.stringify({
        model: 'deepseek-chat',
        temperature: 0,
        max_tokens: 1400,
        response_format: { type: 'json_object' },
        messages,
      }),
    })
    if (!response.ok) return null
    const data = await response.json()
    const content = data?.choices?.[0]?.message?.content
    if (typeof content !== 'string' || !content.trim()) return null
    return parseJsonObject(content)
  } catch {
    return null
  }
}

/** Tolerant of a code fence and trailing text, strict about what it returns. */
export function parseJsonObject(raw: string): unknown | null {
  const text = raw.trim().replace(/^```(?:json)?/i, '').replace(/```$/i, '').trim()
  try {
    return JSON.parse(text)
  } catch {
    const start = text.indexOf('{')
    const end = text.lastIndexOf('}')
    if (start === -1 || end <= start) return null
    try {
      return JSON.parse(text.slice(start, end + 1))
    } catch {
      return null
    }
  }
}

/**
 * The batch read behind the table.
 *
 * One `readStoredVersesByReference` call for every verse key (the measured 34
 * references cost 225 ms), plus the reader's edition re-read in one
 * `getVerses` round when the edition is not AIV. A chapter reference is read as
 * its stored verses; a reference the corpus does not print is reported, never
 * turned into a cell.
 */
export async function readExegesisEvidence(
  references: readonly string[],
  version: string,
  eventNames: readonly string[] = [],
): Promise<{ evidence: ExegesisEvidence }> {
  const plans = new Map<string, { canonical: string; keys: string[]; chapter: boolean }>()
  const chapterPlans: Array<{ canonical: string; book: string; chapter: number }> = []

  for (const reference of references) {
    const parsed = normaliseReference(reference)
    if (!parsed) continue
    if (parsed.verse === null) {
      chapterPlans.push({ canonical: parsed.reference, book: parsed.book, chapter: parsed.chapter })
      continue
    }
    plans.set(parsed.reference, {
      canonical: parsed.reference,
      keys: verseKeys(parsed),
      chapter: false,
    })
  }

  // A chapter reference is read from the same stored verses, one page of its
  // own: the chapter has no single `reference` row in the corpus.
  const chapters = await Promise.all(
    chapterPlans.map((plan) => readStoredChapter(plan.book, plan.chapter)),
  )
  chapterPlans.forEach((plan, index) => {
    const rows = chapters[index]
    if (!rows || rows.length === 0) return
    plans.set(plan.canonical, {
      canonical: plan.canonical,
      keys: rows.map((row) => row.key),
      chapter: true,
    })
  })

  const allKeys = [...new Set([...plans.values()].flatMap((plan) => plan.keys))]
  const stored = await readStoredVersesByReference(allKeys)
  if (!stored) {
    return {
      evidence: {
        texts: {},
        crossReferences: await readExegesisCrossReferences([...plans.keys()]),
        events: await readExegesisEvents(eventNames),
      },
    }
  }

  const storedByKey = new Map(stored.map((hit) => [hit.reference, hit.text]))
  const chapterTextByKey = new Map<string, string>()
  chapterPlans.forEach((plan, index) => {
    for (const row of chapters[index] ?? []) chapterTextByKey.set(row.key, row.text)
  })

  // The reader's edition is a display concern: the AIV text still proves the
  // pairing, but the table shows what the reader chose. A verse the edition
  // cannot serve keeps its AIV words and is labelled per verse.
  const editionByKey = await readEditionTexts(allKeys, version)

  const texts: Record<string, ExegesisTextEvidence> = {}
  for (const plan of plans.values()) {
    const pieces = plan.keys.map((key) => {
      const edition = editionByKey.get(key)
      const aiv = storedByKey.get(key) ?? chapterTextByKey.get(key)
      if (edition?.text) {
        return { key, text: edition.text, source: edition.version, fallback: false }
      }
      if (aiv) return { key, text: aiv, source: 'AIV', fallback: version !== 'AIV' }
      return null
    })
    if (pieces.some((piece) => piece === null)) continue
    const present = pieces as Array<{ key: string; text: string; source: string; fallback: boolean }>
    if (present.every((piece) => !piece.text.trim())) continue
    const sources = [...new Set(present.map((piece) => piece.source))]
    texts[plan.canonical] = {
      text: present.map((piece) => piece.text).join(' '),
      source: sources[0] ?? 'AIV',
      keys: plan.keys,
    }
  }

  return {
    evidence: {
      texts,
      crossReferences: await readExegesisCrossReferences([...plans.keys()]),
      events: await readExegesisEvents(eventNames),
    },
  }
}

async function readEditionTexts(
  keys: readonly string[],
  version: string,
): Promise<Map<string, { text: string; version: string }>> {
  const map = new Map<string, { text: string; version: string }>()
  if (version === 'AIV' || keys.length === 0) return map
  try {
    const answers = await new BibleDataService().getVerses(keys, version)
    keys.forEach((key, index) => {
      const verse = answers[index]
      if (!verse || !verse.text.trim()) return
      if (!namesRequestedEdition(verse.version || '', version)) return
      map.set(key, { text: verse.text.replace(/^\s*\[\d+\]\s*/, '').trim(), version: verse.version || version })
    })
  } catch {
    // The edition is a display preference. On failure every cell falls back to
    // the stored AIV text and says so, rather than showing a different edition
    // under the reader's label.
  }
  return map
}

async function readStoredChapter(
  book: string,
  chapter: number,
): Promise<Array<{ key: string; text: string }> | null> {
  const client = corpusClient()
  if (!client) return null
  const { data, error } = await client
    .from('cached_translations')
    .select('reference, translation, metadata, created_at')
    .eq('ui_language', 'en')
    .eq('translation_style', 'theological')
    .eq('generation_mode', 'auto')
    .like('reference', `${book} ${chapter}:%`)
    .order('reference')
    .order('created_at')
    // A chapter's verse count tops out at 176; 400 leaves room for the
    // duplicate row a re-graded reference can carry.
    .limit(400)
  if (error || !data) return null

  const byKey = new Map<string, string>()
  for (const row of data as Array<Record<string, unknown>>) {
    if (isQuarantinedRow(row.metadata)) continue
    const parsed = normaliseReference(String(row.reference ?? ''))
    if (!parsed || parsed.book !== book || parsed.chapter !== chapter || parsed.verse === null) continue
    const text = String(row.translation ?? '').replace(/\s+/g, ' ').trim()
    if (!text || byKey.has(parsed.reference)) continue
    byKey.set(parsed.reference, text)
  }
  return [...byKey.entries()]
    .sort((a, b) => {
      const left = normaliseReference(a[0])?.verse ?? 0
      const right = normaliseReference(b[0])?.verse ?? 0
      return left - right
    })
    .map(([key, text]) => ({ key, text }))
}

/**
 * The cross-reference edges that may join a row's own pair, forward and
 * reverse. Querying the promise's own verse keys (not only its printed
 * reference) is what keeps a stored `Matthew 21:4-9` target able to join a
 * checklist row that names `Matthew 21:5`; the comparison itself is still
 * `verseKeys` in the verifier.
 */
export async function readExegesisCrossReferences(
  references: readonly string[],
): Promise<ExegesisCrossReferenceEdge[]> {
  const client = corpusClient()
  if (!client) return []
  const keys = [...new Set(
    references.flatMap((reference) => {
      const parsed = normaliseReference(reference)
      return parsed ? verseKeys(parsed) : []
    }),
  )]
  if (keys.length === 0) return []

  const columns = 'source_reference, target_reference, strength, verified, source'
  const read = async (column: 'source_reference' | 'target_reference') => {
    const { data, error } = await client
      .from('cross_references')
      .select(columns)
      .in(column, keys)
      .limit(1000)
    return error ? [] : ((data ?? []) as Array<Record<string, unknown>>)
  }

  const [forward, backward] = await Promise.all([
    read('source_reference'),
    read('target_reference'),
  ])
  const seen = new Set<string>()
  const edges: ExegesisCrossReferenceEdge[] = []
  for (const row of [...forward, ...backward]) {
    const sourceReference = String(row.source_reference ?? '').trim()
    const targetReference = String(row.target_reference ?? '').trim()
    if (!sourceReference || !targetReference) continue
    const key = `${sourceReference}|${targetReference}`
    if (seen.has(key)) continue
    seen.add(key)
    edges.push({
      sourceReference,
      targetReference,
      strength: typeof row.strength === 'string' ? row.strength : null,
      verified: row.verified === true,
      source: typeof row.source === 'string' ? row.source : null,
    })
  }
  return edges
}

/**
 * The `biblical_events` rows and their places, keyed by the name that was asked
 * for. An event name is canonicalised the way a reference is: `Birth of Jesus`,
 * `The birth of Jesus` and `Jesus' birth` all name the same row, while a name
 * that matches no row (or two) reads nothing, so a place is never attached to a
 * claim by a guess. The whole table is read because it is small (60 rows) and
 * because the alias cannot be resolved without seeing the real names.
 */
const EVENT_STOPWORDS = new Set(['the', 'of', 'jesus', 'christ', 'lord'])

function eventKey(name: string): string {
  return name
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9]+/g, ' ')
    .split(' ')
    .filter((token) => token && !EVENT_STOPWORDS.has(token))
    .join(' ')
}

export async function readExegesisEvents(
  names: readonly string[],
): Promise<Record<string, ExegesisEventEvidence>> {
  const client = corpusClient()
  const wanted = [...new Set(names.filter(Boolean))]
  if (!client || wanted.length === 0) return {}

  const rows: Array<Record<string, unknown>> = []
  const pageSize = 1_000
  for (let from = 0; ; from += pageSize) {
    const { data, error, count } = await client
      .from('biblical_events')
      .select('event_name, approximate_year, place_id', { count: 'exact' })
      .order('event_name')
      .range(from, from + pageSize - 1)
    if (error || !data) return {}
    rows.push(...(data as Array<Record<string, unknown>>))
    if (data.length < pageSize || (count !== null && rows.length >= count)) break
  }

  const placeIds = [...new Set(rows.map((row) => String(row.place_id ?? '')).filter(Boolean))]
  const places = placeIds.length
    ? await client.from('biblical_places').select('id, name').in('id', placeIds).limit(placeIds.length)
    : { data: [] }
  const placeNameById = new Map(
    ((places.data ?? []) as Array<Record<string, unknown>>).map((place) => [
      String(place.id ?? ''),
      String(place.name ?? ''),
    ]),
  )

  const exactByName = new Map<string, Record<string, unknown>>()
  const byKey = new Map<string, Array<Record<string, unknown>>>()
  for (const row of rows) {
    const eventName = String(row.event_name ?? '').trim()
    if (!eventName) continue
    exactByName.set(eventName, row)
    const key = eventKey(eventName)
    byKey.set(key, [...(byKey.get(key) ?? []), row])
  }

  const events: Record<string, ExegesisEventEvidence> = {}
  for (const wantedName of wanted) {
    const exact = exactByName.get(wantedName)
    const candidates = exact ? [] : byKey.get(eventKey(wantedName)) ?? []
    const row = exact ?? (candidates.length === 1 ? candidates[0] : undefined)
    if (!row) continue
    const eventName = String(row.event_name ?? '').trim()
    events[wantedName] = {
      eventName,
      placeName: row.place_id ? placeNameById.get(String(row.place_id)) ?? null : null,
      approximateYear:
        row.approximate_year === null || row.approximate_year === undefined
          ? null
          : Number(row.approximate_year),
    }
  }
  return events
}

/**
 * Build candidate rows from the read record. The text cells are copied from
 * `evidence`; no model string reaches them.
 */
export function buildExegesisRows(
  proposals: readonly ProposedExegesisRow[],
  evidence: ExegesisEvidence,
  dropped: ExegesisDropped[] = [],
): { rows: ExegesisRow[]; dropped: ExegesisDropped[]; repaired: ExegesisRepair[] } {
  const rows: ExegesisRow[] = []
  const repairs: ExegesisRepair[] = []
  const allDropped = [...dropped]
  let budget = 0

  for (const proposal of proposals) {
    const promiseParsed = proposal.promise ? normaliseReference(proposal.promise) : null
    const fulfilmentParsed = proposal.fulfilment ? normaliseReference(proposal.fulfilment) : null

    if (proposal.promise && !promiseParsed) {
      allDropped.push({
        qualification: proposal.qualification,
        reference: proposal.promise,
        reason: 'invalid-reference',
      })
      continue
    }
    if (proposal.fulfilment && !fulfilmentParsed) {
      allDropped.push({
        qualification: proposal.qualification,
        reference: proposal.fulfilment,
        reason: 'invalid-reference',
      })
      continue
    }

    const promise = promiseParsed ? cellFor(evidence, promiseParsed.reference) : null
    const fulfilment = fulfilmentParsed ? cellFor(evidence, fulfilmentParsed.reference) : null
    if (promiseParsed && !promise) {
      allDropped.push({
        qualification: proposal.qualification,
        reference: promiseParsed.reference,
        reason: 'unread-reference',
      })
      continue
    }
    if (fulfilmentParsed && !fulfilment) {
      allDropped.push({
        qualification: proposal.qualification,
        reference: fulfilmentParsed.reference,
        reason: 'unread-reference',
      })
      continue
    }
    if (!promise && !fulfilment) continue

    const size = (promise?.text.length ?? 0) + (fulfilment?.text.length ?? 0)
    if (budget + size > EXEGESIS_EVIDENCE_CAP) {
      allDropped.push({
        qualification: proposal.qualification,
        reference: promiseParsed?.reference ?? fulfilmentParsed?.reference ?? null,
        reason: 'evidence-budget',
      })
      continue
    }
    budget += size

    const pairing = computePairing(promise, fulfilment, evidence.crossReferences)
    const placeTime = resolvePlaceTime({
      promise: promiseParsed,
      fulfilment: fulfilmentParsed,
      proposedEvent: proposal.event,
      evidence,
    })
    if (placeTime.notAllowed) {
      repairs.push({
        qualification: proposal.qualification,
        field: 'place',
        from: proposal.event,
        to: placeTime.place.value,
        reason: 'event-not-allowed',
      })
    }
    if (placeTime.unresolved) {
      repairs.push({
        qualification: proposal.qualification,
        field: 'place',
        from: proposal.event,
        to: placeTime.place.value,
        reason: 'event-unresolved',
      })
    }

    rows.push({
      qualification: proposal.qualification,
      promise,
      fulfilment,
      pairing: pairing.pairing,
      linkStrength: pairing.linkStrength,
      place: placeTime.place,
      time: placeTime.time,
      confidence:
        promise && fulfilment
          ? pairing.pairing === 'quotation'
            ? 'verified'
            : pairing.pairing === 'cross-reference'
              ? 'linked'
              : 'assembled'
          : 'assembled',
      event: placeTime.event,
    })
  }

  return { rows, dropped: allDropped, repaired: repairs }
}

function cellFor(
  evidence: ExegesisEvidence,
  reference: string,
): ExegesisCell | null {
  const record = evidence.texts[reference]
  if (!record || !record.text.trim()) return null
  const sources = [...new Set(record.keys.map((key) => evidence.texts[key]?.source).filter(Boolean))]
  return {
    reference,
    text: record.text,
    source: record.source,
    ...(sources.length > 1 ? { mixedVersion: true as const } : {}),
  }
}

async function composeAnswer(
  params: { question: string; version: string; onDelta?: (text: string) => void; signal?: AbortSignal },
  table: ExegesisTable,
): Promise<string> {
  const apiKey = process.env.DEEPSEEK_API_KEY
  if (!apiKey) throw new Error('DeepSeek API key not configured')

  const payload = {
    question: params.question,
    rows: table.rows.map((row) => ({
      qualification: row.qualification,
      promise: row.promise
        ? { reference: row.promise.reference, text: row.promise.text, source: row.promise.source }
        : null,
      fulfilment: row.fulfilment
        ? { reference: row.fulfilment.reference, text: row.fulfilment.text, source: row.fulfilment.source }
        : null,
      pairing: row.pairing,
      linkStrength: row.linkStrength,
      place: row.place,
      time: row.time,
    })),
    dropped: table.dropped,
  }

  const messages: ChatMessage[] = [
    { role: 'system', content: COMPOSE_SYSTEM },
    {
      role: 'user',
      content: `Reader's question: ${params.question}\n\nThe verified table (do not add to it):\n${JSON.stringify(payload)}`,
    },
  ]

  const streamed = params.onDelta
    ? await requestCompose(messages, apiKey, params.signal, params.onDelta)
    : null
  // Once deltas have been sent, a retry would produce text that is not the
  // concatenation the reader already watched. Fail the turn instead: the client
  // removes the partial bubble and the route stores nothing. The one-string
  // rule is structural, not best-effort.
  if (params.onDelta) {
    if (!streamed) throw new Error('The exegete answer did not arrive')
    return streamed
  }
  const answer = await requestCompose(messages, apiKey, params.signal)
  if (!answer) throw new Error('The exegete answer did not arrive')
  return answer
}

async function requestCompose(
  messages: ChatMessage[],
  apiKey: string,
  signal: AbortSignal | undefined,
  onDelta?: (text: string) => void,
): Promise<string | null> {
  try {
    const response = await fetch(DEEPSEEK_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      signal: requestSignal(EXEGESIS_COMPOSE_TIMEOUT_MS, signal),
      body: JSON.stringify({
        model: 'deepseek-chat',
        temperature: 0,
        max_tokens: COMPOSE_MAX_TOKENS,
        ...(onDelta ? { stream: true } : {}),
        messages,
      }),
    })
    if (!response.ok) return null

    if (onDelta) {
      if (!response.body) return null
      let buffer = ''
      const sink = createAnswerSink(onDelta)
      for await (const delta of readContentDeltas(response.body)) {
        buffer += delta
        sink(delta)
      }
      return buffer.trim() || null
    }

    const data = await response.json()
    const content = data?.choices?.[0]?.message?.content
    return typeof content === 'string' && content.trim() ? content.trim() : null
  } catch {
    return null
  }
}

function requestSignal(timeoutMs: number, signal?: AbortSignal): AbortSignal {
  const timeout = AbortSignal.timeout(Math.max(800, timeoutMs))
  return signal ? AbortSignal.any([timeout, signal]) : timeout
}

function emptyTableAnswer(table: ExegesisTable): string {
  const count = table.dropped.length
  return count > 0
    ? 'I could not read the passages this question needs, so I will not build the list from memory. Please name a passage and I will work from the text.'
    : 'This question does not name the kind of list an evidence table can hold. Ask for the qualifications, promises or claims in a form the text states, and I will set them out with the verses.'
}

function tableProseEvidence(table: ExegesisTable): GeneralEvidence[] {
  const evidence: GeneralEvidence[] = []
  for (const row of table.rows) {
    for (const cell of [row.promise, row.fulfilment]) {
      if (!cell) continue
      const parsed = normaliseReference(cell.reference)
      evidence.push({
        kind: 'passage',
        reference: cell.reference,
        source: cell.source,
        text: cell.text,
        verses: parsed ? verseKeys(parsed) : undefined,
      })
    }
  }
  return evidence
}

/**
 * The structured annotation stored beside an Exegete reply. The table is not in
 * `content`: the prose verifier's 24/16 caps apply only to the lead and
 * closing, and this object is what the renderer shows. A later auditor can
 * re-read every reference and compare it to the stored text exactly.
 */
export function exegesisTurnAnnotation(result: ExegesisTurnResult) {
  return {
    verification: result.verification,
    exegesis: {
      depth: result.table.depth,
      rows: result.table.rows,
      dropped: result.table.dropped,
      repaired: result.table.repaired,
      verification: result.table.verification,
      modelCalls: result.modelCalls,
      proposed: result.proposed,
    },
  }
}

/** The curated rows the fallback and the tests use, for one-sided calls. */
export function curatedChecklist(): readonly ExegesisChecklistRow[] {
  return EXEGESIS_STANDARD_ROWS
}

/** The one documented curated-only pair, re-exported for the verifier script. */
export const CURATED_ONLY_PAIRS = EXEGESIS_CURATED_ONLY_PAIRS
