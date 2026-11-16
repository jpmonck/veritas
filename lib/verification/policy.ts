/**
 * Severity policy (docs/runtime-ai-verification.md §3.4).
 *
 * | claim                          | verdict        | action            |
 * |--------------------------------|----------------|-------------------|
 * | citation out of range          | contradicted   | strip             |
 * | book name not in canon         | contradicted   | annotate only     |
 * | quote not in the cited verse   | contradicted   | strip the quote   |
 * | form/Strong's/lemma absent     | contradicted   | strip the study   |
 * | Strong's/lemma wrong, one value| contradicted   | replace           |
 * | transliteration differs        | contradicted   | annotate          |
 * | morphology differs             | contradicted   | annotate          |
 * | gloss/sense                    | unverifiable   | keep              |
 * | translation is not prose       | contradicted   | block the response|
 *
 * A strip is never silent: every removal that reaches the payload is recorded
 * in `stripped` with the removed text, and the route logs the list. Otherwise a
 * later reader cannot tell "the model never said it" from "the verifier deleted
 * it" (design §3.5).
 */
import { claimClass } from './types'
import type {
  AnnotationRecord,
  ClaimResult,
  NormalizedAivPayload,
  NormalizedCommentaryPayload,
  StrippedRecord,
} from './types'

export interface PolicyOutcome {
  payload: NormalizedAivPayload
  stripped: StrippedRecord[]
  annotations: AnnotationRecord[]
  blocked?: { claimId: string; reason: string; evidence: string }
}

type FieldTarget =
  | { kind: 'translation' }
  | { kind: 'insight'; index: number }
  | { kind: 'wordStudy'; index: number }
  | { kind: 'wordStudyField'; index: number; property: string }
  | { kind: 'other' }

function parseField(field: string): FieldTarget {
  if (field === 'translation') return { kind: 'translation' }
  let match = field.match(/^insights\[(\d+)\]$/)
  if (match) return { kind: 'insight', index: Number(match[1]) }
  match = field.match(/^wordStudies\[(\d+)\]$/)
  if (match) return { kind: 'wordStudy', index: Number(match[1]) }
  match = field.match(/^wordStudies\[(\d+)\]\.([A-Za-z_][A-Za-z0-9_]*)$/)
  if (match) return { kind: 'wordStudyField', index: Number(match[1]), property: match[2] }
  return { kind: 'other' }
}

interface SpanEdit {
  start: number
  end: number
}

function clampSpan(text: string, span: [number, number] | undefined): SpanEdit | null {
  if (!span) return null
  const start = Math.max(0, Math.min(text.length, span[0]))
  const end = Math.max(start, Math.min(text.length, span[1]))
  return end > start ? { start, end } : null
}

/**
 * A bracket pair the verifier emptied.
 *
 * Removing a quotation that sat inside parentheses left the pair behind, and
 * three payloads were served with real reader-facing damage: John 1:3 read
 * `double negative construction ()`, John 1:8 `stark contrast ()`, John 1:34
 * `God's 'Chosen One' ()`. John 1:35 was the same defect wearing quotation
 * marks — `a genitive absolute ('')` — after `τῶν αὐτοῦ...μαθητῶν` was removed
 * from inside them. An empty pair is worse than the text it replaced, so the
 * sanitiser never emits one. Latin, curly, square, fullwidth CJK and quotation
 * pairs are all covered, and the removal repeats so a nested emptying (a quote
 * pair inside a bracket pair) is caught.
 */
const EMPTIED_BRACKET_PAIR =
  /\(\s*\)|\[\s*\]|\{\s*\}|（\s*）|［\s*］|｛\s*｝|【\s*】|'\s*'|"\s*"|‘\s*’|“\s*”|「\s*」|『\s*』/g

export function stripEmptiedBrackets(text: string): string {
  let out = text
  let previous: string
  do {
    previous = out
    out = out
      .replace(EMPTIED_BRACKET_PAIR, '')
      .replace(/\s{2,}/g, ' ')
      .replace(/\s+([,.;:!?])/g, '$1')
  } while (out !== previous)
  return out.trim()
}

function tidy(text: string): string {
  return stripEmptiedBrackets(text)
    .replace(/^[\s,;:]+/, '')
    .trim()
}

function applyEdits(text: string, edits: SpanEdit[], notes: string[]): string {
  let out = text
  for (const edit of [...edits].sort((a, b) => b.start - a.start)) {
    out = `${out.slice(0, edit.start)}${out.slice(edit.end)}`
  }
  out = tidy(out)
  if (notes.length) out = `${out} [verifier: ${notes.join('; ')}]`
  return out
}

export function applyPolicy(source: NormalizedAivPayload, results: ClaimResult[]): PolicyOutcome {
  const stripped: StrippedRecord[] = []
  const annotations: AnnotationRecord[] = []
  let blocked: PolicyOutcome['blocked']

  const insights = Array.isArray(source.insights)
    ? source.insights.filter((item): item is string => typeof item === 'string').slice()
    : []
  const studies = Array.isArray(source.wordStudies) ? (source.wordStudies as unknown[]).slice() : []

  const dropInsight = new Set<number>()
  const dropStudy = new Set<number>()
  const insightEdits = new Map<number, SpanEdit[]>()
  const studyFieldEdits = new Map<string, { index: number; property: string; edits: SpanEdit[] }>()
  const notes = new Map<string, string[]>()
  const replacements = new Map<number, { strongs?: string; lemma?: string }>()
  /**
   * Claim ids this pass actually acted on. Every contradicted claim must appear
   * here either as a strip (a recorded removal or replacement) or as an
   * annotation; see the guard after the loop.
   */
  const acted = new Set<string>()

  const record = (result: ClaimResult, reason: string, removed: string) => {
    acted.add(result.claim.id)
    stripped.push({
      claimId: result.claim.id,
      field: result.claim.field,
      class: claimClass(result.claim),
      reason,
      evidence: result.evidence,
      removed,
      ...(result.claim.kind === 'quote' && result.claim.ref ? { ref: result.claim.ref } : {}),
      ...(result.claim.kind === 'quote' && result.claim.framed ? { framed: true } : {}),
    })
  }

  for (const result of results) {
    const { claim, action, verdict } = result
    if (action === 'block') {
      blocked ??= { claimId: claim.id, reason: verdict, evidence: result.evidence }
      record(result, 'blocked', claim.text.slice(0, 500))
      continue
    }
    if (action === 'replace' && claim.kind === 'lexical' && result.replacement) {
      const target = parseField(claim.field)
      if (target.kind === 'wordStudyField') {
        const entry = replacements.get(target.index) ?? {}
        if (claim.asserted === 'strongs') entry.strongs = result.replacement
        if (claim.asserted === 'lemma') entry.lemma = result.replacement
        replacements.set(target.index, entry)
        record(result, verdict, `${claim.text} → ${result.replacement}`)
      }
      continue
    }
    if (action === 'annotate') {
      acted.add(claim.id)
      annotations.push({
        claimId: claim.id,
        field: claim.field,
        class: claimClass(claim),
        note: result.evidence,
      })
      if (claim.kind === 'morphology') {
        const list = notes.get(claim.field) ?? []
        list.push(result.evidence)
        notes.set(claim.field, list)
      }
      continue
    }
    if (action !== 'strip') continue

    const target = parseField(claim.field)
    if (target.kind === 'insight') {
      if (claim.kind === 'quote' || claim.kind === 'lexical') {
        // Keep the insight; remove only the quotation the oracle contradicted.
        const edit = clampSpan(insights[target.index] ?? '', claim.span)
        if (edit) {
          const list = insightEdits.get(target.index) ?? []
          list.push(edit)
          insightEdits.set(target.index, list)
          record(result, verdict, claim.text)
        }
      } else if (!dropInsight.has(target.index)) {
        dropInsight.add(target.index)
        record(result, verdict, insights[target.index] ?? claim.text)
      }
      continue
    }
    if (target.kind === 'wordStudyField' && claim.kind === 'quote') {
      const study = studies[target.index] as Record<string, unknown> | undefined
      const value = study && typeof study === 'object' ? study[target.property] : undefined
      if (target.property === 'word') {
        // The `word` field IS the study's subject. A contradicted quotation
        // there leaves the entry with nothing to be about — exactly the state
        // an absent asserted form is dropped for — so the entry goes, and the
        // removal is recorded rather than editing the phrase in place and
        // leaving an entry whose subject is a blank.
        if (!dropStudy.has(target.index)) dropStudy.add(target.index)
        record(result, verdict, JSON.stringify(studies[target.index] ?? claim.text).slice(0, 500))
        continue
      }
      if (typeof value === 'string') {
        const edit = clampSpan(value, claim.span)
        if (edit) {
          const key = `${target.index}.${target.property}`
          const entry = studyFieldEdits.get(key) ?? { index: target.index, property: target.property, edits: [] }
          entry.edits.push(edit)
          studyFieldEdits.set(key, entry)
          record(result, verdict, claim.text)
        }
      }
      continue
    }
    if (target.kind === 'wordStudy' || target.kind === 'wordStudyField' || claim.kind === 'lexical') {
      const index = 'index' in target ? target.index : -1
      if (index >= 0 && !dropStudy.has(index)) {
        dropStudy.add(index)
        record(result, verdict, JSON.stringify(studies[index] ?? claim.text).slice(0, 500))
      }
      continue
    }
    record(result, verdict, claim.text.slice(0, 500))
  }

  // Fail-open guard. A claim the verifier called contradicted must reach the
  // payload as a removal or as an annotation; a contradiction that produces
  // neither leaves the offending text on screen while the report counts it,
  // which is the worst of both readings. John 1:39 did exactly that: a
  // span-less quotation was contradicted, the policy could not locate it, and
  // "ὥρα δεκάτη" was served with `stripped: []` and `annotations: []`. The
  // mechanisms above now give that claim a span, and this guard makes the
  // silent state unreachable for any future one.
  for (const result of results) {
    if (result.verdict !== 'contradicted' || acted.has(result.claim.id)) continue
    annotations.push({
      claimId: result.claim.id,
      field: result.claim.field,
      class: claimClass(result.claim),
      note: `${result.evidence} — the text could not be located in ${result.claim.field}, so it is reported rather than removed`,
    })
    acted.add(result.claim.id)
  }

  const editedInsights = insights.map((text, index) => {
    const edits = insightEdits.get(index)
    return stripEmptiedBrackets(edits?.length ? applyEdits(text, edits, []) : text)
  })

  const editedStudies = studies.map((study, index) => {
    if (dropStudy.has(index) || !study || typeof study !== 'object') return study
    const copy = { ...(study as Record<string, unknown>) }
    const replacement = replacements.get(index)
    if (replacement) {
      if (replacement.strongs) {
        if (typeof copy.strongs === 'string') copy.strongs = replacement.strongs
        if (typeof copy.strongsNumber === 'string') copy.strongsNumber = replacement.strongs
        if (typeof copy.word === 'string') {
          copy.word = copy.word.replace(/\b([GHA])\s?\d{1,5}[A-Z]?\b/, replacement.strongs)
        }
      }
      if (replacement.lemma && typeof copy.lemma === 'string') copy.lemma = replacement.lemma
    }
    for (const property of ['contextualMeaning', 'significance']) {
      const value = copy[property]
      if (typeof value !== 'string') continue
      const field = `wordStudies[${index}].${property}`
      const edits = studyFieldEdits.get(`${index}.${property}`)?.edits ?? []
      const fieldNotes = notes.get(field) ?? []
      if (edits.length || fieldNotes.length) copy[property] = applyEdits(value, edits, fieldNotes)
    }
    // The same last pass an insight gets: a pair emptied by an earlier run is
    // still emptied here, and this is the text a reader is shown.
    for (const property of ['word', 'definition', 'contextualMeaning', 'significance']) {
      const value = copy[property]
      if (typeof value === 'string') copy[property] = stripEmptiedBrackets(value)
    }
    return copy
  })

  const payload: NormalizedAivPayload = {
    translation: source.translation,
    ...(source.insights !== undefined
      ? { insights: editedInsights.filter((text, index) => !dropInsight.has(index) && text.trim().length > 0) }
      : {}),
    ...(source.wordStudies !== undefined
      ? { wordStudies: editedStudies.filter((_, index) => !dropStudy.has(index)) }
      : {}),
  }

  return { payload, stripped, annotations, ...(blocked ? { blocked } : {}) }
}

/* -------------------------------------------------------------------------- */
/* Commentary surface (phase 2)                                               */
/* -------------------------------------------------------------------------- */

/**
 * Severity for the commentary surface. Same rule as phase 1: a contradicted
 * discrete fact is removed; a weak check is annotated; sense, theology and
 * application are never touched. The difference is the unit of removal —
 * commentary claims live in prose, so a strip removes the character span from
 * the sentence instead of deleting an array entry, except for a structured
 * `citations[i]`, which is dropped whole.
 *
 * | claim                                   | verdict      | action            |
 * |-----------------------------------------|--------------|-------------------|
 * | citation out of range / book absent     | contradicted | strip (drop entry)|
 * | quote not in the cited/under-study verse| contradicted | strip the span    |
 * | form/Strong's absent or wrong           | contradicted | strip/replace span|
 * | transliteration / morphology            | contradicted | annotate (no extractor yet) |
 * | sense / theological judgement           | unverifiable | keep              |
 */
export interface CommentaryPolicyOutcome {
  payload: NormalizedCommentaryPayload
  stripped: StrippedRecord[]
  annotations: AnnotationRecord[]
  blocked?: { claimId: string; reason: string; evidence: string }
}

type CommentaryTarget =
  | { kind: 'pastoral' }
  | { kind: 'note'; section: 'lexical' | 'discourse' | 'theological' | 'historical'; index: number }
  | { kind: 'application'; index: number; property: 'focus' | 'guidance' }
  | { kind: 'citationRef'; index: number }
  | { kind: 'citationNote'; index: number }
  | { kind: 'risk'; index: number }
  | { kind: 'other' }

function parseCommentaryField(field: string): CommentaryTarget {
  if (field === 'pastoralCommentary') return { kind: 'pastoral' }
  let match = field.match(/^scholarlyNotes\.(lexical|discourse|theological|historical)\[(\d+)\]$/)
  if (match) {
    return {
      kind: 'note',
      section: match[1] as 'lexical' | 'discourse' | 'theological' | 'historical',
      index: Number(match[2]),
    }
  }
  match = field.match(/^applications\[(\d+)\]\.(focus|guidance)$/)
  if (match) return { kind: 'application', index: Number(match[1]), property: match[2] as 'focus' | 'guidance' }
  match = field.match(/^citations\[(\d+)\]\.reference$/)
  if (match) return { kind: 'citationRef', index: Number(match[1]) }
  match = field.match(/^citations\[(\d+)\]\.note$/)
  if (match) return { kind: 'citationNote', index: Number(match[1]) }
  match = field.match(/^risks\[(\d+)\]$/)
  if (match) return { kind: 'risk', index: Number(match[1]) }
  return { kind: 'other' }
}

interface TextEdit extends SpanEdit {
  /** `null` deletes the span; a string substitutes it. */
  value: string | null
}

/**
 * Apply strips and replacements in one pass, largest offset first, so every
 * offset stays valid against the *original* text. Applying strips and then
 * replacements sequentially would shift the replacement spans.
 */
function applyTextEdits(text: string, edits: TextEdit[]): string {
  if (!edits.length) return text
  let out = text
  for (const edit of [...edits].sort((a, b) => b.start - a.start)) {
    out = `${out.slice(0, edit.start)}${edit.value ?? ''}${out.slice(edit.end)}`
  }
  return tidy(out)
}

function cloneCommentary(payload: NormalizedCommentaryPayload): NormalizedCommentaryPayload {
  return JSON.parse(JSON.stringify(payload)) as NormalizedCommentaryPayload
}

export function applyCommentaryPolicy(
  source: NormalizedCommentaryPayload,
  results: ClaimResult[],
): CommentaryPolicyOutcome {
  const payload = cloneCommentary(source)
  const stripped: StrippedRecord[] = []
  const annotations: AnnotationRecord[] = []
  let blocked: CommentaryPolicyOutcome['blocked']

  const spanEdits = new Map<string, TextEdit[]>()
  const dropCitation = new Set<number>()

  const record = (result: ClaimResult, reason: string, removed: string) => {
    stripped.push({
      claimId: result.claim.id,
      field: result.claim.field,
      class: claimClass(result.claim),
      reason,
      evidence: result.evidence,
      removed,
      ...(result.claim.kind === 'quote' && result.claim.ref ? { ref: result.claim.ref } : {}),
      ...(result.claim.kind === 'quote' && result.claim.framed ? { framed: true } : {}),
    })
  }

  for (const result of results) {
    const { claim, action, verdict } = result
    if (action === 'block') {
      blocked ??= { claimId: claim.id, reason: verdict, evidence: result.evidence }
      record(result, 'blocked', claim.text.slice(0, 500))
      continue
    }
    if (action === 'annotate') {
      annotations.push({
        claimId: claim.id,
        field: claim.field,
        class: claimClass(claim),
        note: result.evidence,
      })
      continue
    }
    if (action === 'replace' && result.replacement) {
      if (claim.span) {
        const list = spanEdits.get(claim.field) ?? []
        list.push({ start: claim.span[0], end: claim.span[1], value: result.replacement })
        spanEdits.set(claim.field, list)
        record(result, verdict, `${claim.text} → ${result.replacement}`)
      }
      continue
    }
    if (action !== 'strip') continue

    const target = parseCommentaryField(claim.field)
    if (target.kind === 'citationRef') {
      dropCitation.add(target.index)
      record(result, verdict, claim.text)
      continue
    }
    if (target.kind === 'other') {
      record(result, verdict, claim.text.slice(0, 500))
      continue
    }
    if (claim.span) {
      const list = spanEdits.get(claim.field) ?? []
      list.push({ start: claim.span[0], end: claim.span[1], value: null })
      spanEdits.set(claim.field, list)
      record(result, verdict, claim.text)
      continue
    }
    record(result, verdict, claim.text.slice(0, 500))
  }

  const editField = (field: string, text: string): string => {
    const edits = (spanEdits.get(field) ?? [])
      .map((edit) => {
        const clamped = clampSpan(text, [edit.start, edit.end])
        return clamped ? { ...clamped, value: edit.value } : null
      })
      .filter((edit): edit is TextEdit => edit !== null)
    return applyTextEdits(text, edits)
  }

  if (typeof payload.pastoralCommentary === 'string') {
    payload.pastoralCommentary = editField('pastoralCommentary', payload.pastoralCommentary)
  }

  if (payload.scholarlyNotes && typeof payload.scholarlyNotes === 'object') {
    for (const section of ['lexical', 'discourse', 'theological', 'historical'] as const) {
      const items = payload.scholarlyNotes[section]
      if (!Array.isArray(items)) continue
      payload.scholarlyNotes[section] = items
        .map((item, index) =>
          typeof item === 'string'
            ? editField(`scholarlyNotes.${section}[${index}]`, item)
            : item,
        )
        .filter((item) => typeof item !== 'string' || item.trim().length > 0)
    }
  }

  if (Array.isArray(payload.applications)) {
    payload.applications = payload.applications
      .map((application, index) => {
        if (!application || typeof application !== 'object') return application
        const copy = { ...application }
        for (const property of ['focus', 'guidance'] as const) {
          const value = copy[property]
          if (typeof value === 'string') {
            copy[property] = editField(`applications[${index}].${property}`, value)
          }
        }
        return copy
      })
      .filter(
        (application) =>
          !application ||
          typeof application !== 'object' ||
          `${application.focus ?? ''}${application.guidance ?? ''}`.trim().length > 0,
      )
  }

  if (Array.isArray(payload.citations)) {
    payload.citations = payload.citations
      .map((citation, index) => {
        if (!citation || typeof citation !== 'object') return { citation, index }
        const copy = { ...citation }
        if (typeof copy.note === 'string') {
          copy.note = editField(`citations[${index}].note`, copy.note)
        }
        return { citation: copy, index }
      })
      .filter((entry) => !dropCitation.has(entry.index))
      .map((entry) => entry.citation)
  }

  if (Array.isArray(payload.risks)) {
    payload.risks = payload.risks
      .map((risk, index) => (typeof risk === 'string' ? editField(`risks[${index}]`, risk) : risk))
      .filter((risk) => typeof risk !== 'string' || risk.trim().length > 0)
  }

  return { payload, stripped, annotations, ...(blocked ? { blocked } : {}) }
}
