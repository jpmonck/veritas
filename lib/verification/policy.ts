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
import type { AnnotationRecord, ClaimResult, NormalizedAivPayload, StrippedRecord } from './types'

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

function tidy(text: string): string {
  return text
    .replace(/\s{2,}/g, ' ')
    .replace(/\s+([,.;:!?])/g, '$1')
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

  const record = (result: ClaimResult, reason: string, removed: string) => {
    stripped.push({
      claimId: result.claim.id,
      field: result.claim.field,
      class: claimClass(result.claim),
      reason,
      evidence: result.evidence,
      removed,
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

  const editedInsights = insights.map((text, index) => {
    const edits = insightEdits.get(index)
    return edits?.length ? applyEdits(text, edits, []) : text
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
    ...(source.confidence !== undefined ? { confidence: source.confidence } : {}),
  }

  return { payload, stripped, annotations, ...(blocked ? { blocked } : {}) }
}
