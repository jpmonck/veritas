import { z } from 'zod'
import { createClient } from '@supabase/supabase-js'
import { createHash } from 'crypto'
import { CommentaryContextBuilder } from './commentary-context-builder'
import {
  UNVERIFIED_CROSS_REFERENCE_INSTRUCTION,
  formatCrossReferenceContext,
  orderCrossReferences,
} from './bible-data-service'
import { logger } from '@/lib/logger'
import { verseLanguage } from '@/lib/bible/verse-language'
import { parseVerseReference } from '@/lib/utils/verse-parser'
import {
  isProviderTimeout,
  providerTimeoutMessage,
  providerTimeoutSignal,
} from '@/lib/services/provider-timeout'
import {
  commentaryReportIsCurrent,
  createSupabaseOracle,
  tokensFromRouteWords,
  verifyCommentary,
} from '@/lib/verification'
import type { VerificationReport, VerseToken } from '@/lib/verification'
import type {
  CommentaryContext,
  CommentaryDraft,
  CommentaryQaReport,
  CommentaryRunRecord,
  CommentaryScope,
} from '@/lib/types/commentary'

/**
 * The pipeline is a WRITER: it inserts and updates `commentary_runs`, which
 * after `20261124120000_privilege_hardening.sql` grants nothing to `anon` or
 * `authenticated`. Falling back to the anon key (the old behaviour) did not
 * degrade, it failed later as an RLS/permission error inside a commentary run.
 * Fail at load instead, naming the variable, so a misconfigured deploy is
 * obvious rather than mysterious.
 *
 * The same client also serves the read paths (`fetchExistingRun`) and the
 * verification oracle. Both are reads of privileged tables and are cheapest to
 * keep on one service-role client, so they share this one deliberately; no
 * read needs `anon`. Splitting the client is a larger change and is not done
 * here.
 */
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!supabaseUrl) {
  throw new Error(
    'Supabase URL is not configured for the commentary pipeline. Set NEXT_PUBLIC_SUPABASE_URL (or SUPABASE_URL).',
  )
}

if (!supabaseServiceKey) {
  throw new Error(
    'SUPABASE_SERVICE_ROLE_KEY is not configured for the commentary pipeline; commentary_runs grants no writes to anon.',
  )
}

const supabase = createClient(supabaseUrl, supabaseServiceKey)
const DEEPSEEK_API_KEY = process.env.DEEPSEEK_API_KEY || ''

/**
 * The commentary output cap, named so the failure below can say what it is.
 * Deliberately unchanged: the 1,800-token truncation was measured and raising
 * the cap or switching the model were both refused (the prompt and model are out
 * of scope). `tests/fixtures/commentary-claims.jsonl` records the measurement.
 */
const COMMENTARY_MAX_TOKENS = 1800

/**
 * A stalled reasoner must not hold the invocation until the platform kills it.
 *
 * The whole response is capped at `COMMENTARY_MAX_TOKENS`, so this is a much
 * smaller generation than a sermon's: 180 s is seven times the final-answer
 * budget the chat path gives a non-reasoning model (`GENERAL_FINAL_TIMEOUT_MS`,
 * 25 s), which is the tightest honest comparison for a reasoner that deliberates
 * before writing. It leaves the last two minutes of the route's 240 s
 * `maxDuration` for the verifier and the row write, so the timeout is answered,
 * not killed.
 *
 * Not retried: the commentary is generated once and the turn is already minutes
 * long, so a second attempt would extend the wait rather than recover it.
 */
export const COMMENTARY_TIMEOUT_MS = 180_000

/**
 * The provider did not answer inside `COMMENTARY_TIMEOUT_MS`. Thrown rather than
 * swallowed into the seed draft: a timeout is a failure with a cause, and the
 * caller must be able to name it. The long-standing degrade path still covers a
 * missing key and a transient provider error (see `requestCommentaryDraft`).
 */
export class CommentaryProviderTimeoutError extends Error {
  readonly code = 'timeout'

  constructor() {
    super(providerTimeoutMessage('Commentary generation', COMMENTARY_TIMEOUT_MS))
    this.name = 'CommentaryProviderTimeoutError'
  }
}

/**
 * The completion came back empty or cut off at the output cap. Measured
 * production behaviour (`tests/fixtures/commentary-claims.jsonl`): with
 * `deepseek-reasoner` all 1,800 tokens were reasoning tokens and `content` was
 * empty, with `finish_reason: 'length'`. The pipeline used to fall through to
 * the seed template, which is a success-shaped answer to a failure.
 */
export class CommentaryCompletionError extends Error {
  readonly code = 'empty-completion'

  constructor(detail: string) {
    super(`DeepSeek returned no usable commentary: ${detail}`)
    this.name = 'CommentaryCompletionError'
  }
}

/**
 * Read-only occurrence oracle for the pre-display verifier. Built from the same
 * client/key the pipeline already holds; `null` when construction fails, in
 * which case verification degrades to the study-verse tokens rather than
 * failing the request.
 */
const verificationOracle = createSupabaseOracle(supabase)

const CommentaryDraftSchema = z.object({
  pastoralCommentary: z.string().min(50),
  scholarlyNotes: z.object({
    lexical: z.array(z.string()).default([]),
    discourse: z.array(z.string()).default([]),
    theological: z.array(z.string()).default([]),
    historical: z.array(z.string()).default([]),
  }),
  applications: z
    .array(
      z.object({
        audience: z.string().default('general'),
        focus: z.string().default(''),
        guidance: z.string(),
      }),
    )
    .default([]),
  citations: z
    .array(
      z.object({
        reference: z.string(),
        category: z.string().optional(),
        note: z.string().optional(),
      }),
    )
    .default([]),
  risks: z.array(z.string()).default([]),
})

type CommentaryDraftPayload = z.infer<typeof CommentaryDraftSchema>

interface GenerateCommentaryOptions {
  reference: string
  scope?: CommentaryScope
  force?: boolean
  userId?: string | null
}

interface CommentaryPipelineResult {
  commentary: CommentaryDraft
  qaReport: CommentaryQaReport
  verification: VerificationReport | null
  runId: string
  cached: boolean
  contextHash: string
  generatedAt: string
}

/** A stored row plus the verifier report kept in its `model_metadata` JSONB. */
type StoredCommentaryRun = CommentaryRunRecord & { verification?: unknown }

/**
 * Put a sanitized verifier payload back into the public draft shape. The
 * verifier drops nothing structurally — it only edits strings and drops whole
 * citations — so the missing fields are the ones the source did not have.
 */
function toDraft(
  payload: NormalizedCommentaryPayloadLike,
  source: CommentaryDraft,
): CommentaryDraft {
  return {
    pastoralCommentary: payload.pastoralCommentary,
    scholarlyNotes: {
      lexical: payload.scholarlyNotes?.lexical ?? [],
      discourse: payload.scholarlyNotes?.discourse ?? [],
      theological: payload.scholarlyNotes?.theological ?? [],
      historical: payload.scholarlyNotes?.historical ?? [],
    },
    applications: (payload.applications ?? []) as CommentaryDraft['applications'],
    citations: (payload.citations ?? []) as CommentaryDraft['citations'],
    risks: payload.risks ?? source.risks ?? [],
  }
}

type NormalizedCommentaryPayloadLike = Parameters<typeof verifyCommentary>[0]['payload']

/**
 * The verse references the generation prompt printed as passage text. Ranges
 * within one chapter expand one verse at a time; a chapter-spanning range is
 * registered only at its first verse, which under-counts echoes rather than
 * over-counting them (the conservative direction for "independent evidence").
 */
function passageVerseRefs(parsed: ReturnType<typeof parseVerseReference>): string[] {
  if (!parsed) return []
  const refs = [`${parsed.book} ${parsed.chapter}:${parsed.verse}`]
  const last = parsed.endChapter ? null : parsed.endVerse
  if (last && last > parsed.verse) {
    for (let verse = parsed.verse + 1; verse <= last; verse += 1) {
      refs.push(`${parsed.book} ${parsed.chapter}:${verse}`)
    }
  }
  return refs
}

/**
 * Log a verification report the way the AIV route does: every strip carries
 * class, field, claim, reason and evidence, so "the model did not say it" stays
 * distinguishable from "the verifier deleted it" (design §3.5).
 */
function logCommentaryVerification(
  reference: string,
  origin: 'generated' | 'cache' | 'cache-recheck',
  report: VerificationReport,
): void {
  const counts = Object.entries(report.byClass)
    .map(([cls, value]) => `${cls}:${value.checked}`)
    .join(' ')
  const summary =
    `Commentary verification (${origin}) ${reference}: ${report.status}, ` +
    `${report.claimsEvaluated} claims (${report.independent} independent, ${report.echo} echo), ` +
    `${report.stripped.length} stripped, ${report.annotations.length} annotated (${counts})`
  if (report.status === 'unverifiable') logger.warn(`${summary} — no checkable claim`)
  else if (report.stripped.length || report.annotations.length) logger.warn(summary)
  else logger.info(summary)

  for (const record of report.stripped) {
    logger.warn(
      `Commentary verifier stripped ${record.class} at ${record.field} (${record.claimId}): ` +
        `${record.reason} — ${record.evidence}`,
      { removed: record.removed },
    )
  }
  for (const record of report.annotations) {
    logger.info(
      `Commentary verifier annotated ${record.class} at ${record.field} (${record.claimId}): ${record.note}`,
    )
  }
  for (const warning of report.warnings) {
    logger.warn(`Commentary verifier warning for ${reference}: ${warning}`)
  }
}

/**
 * Build the model prompt. Cross-references are split into verified evidence
 * and unverified leads so a machine-generated reference cannot arrive as
 * established support. Exported so the policy is testable without a model call.
 */
export function buildCommentaryPrompt(context: CommentaryContext): string {
  const lexicalSummary = context.lexicalHighlights
    .slice(0, 8)
    .map((highlight) => {
      const domains =
        highlight.semanticDomains && highlight.semanticDomains.length
          ? `Domains: ${highlight.semanticDomains.join(', ')}`
          : ''
      const clause =
        highlight.clauseDomains && highlight.clauseDomains.length
          ? `Clause Roles: ${highlight.clauseDomains.join(', ')}`
          : ''
      return `- ${highlight.word}${highlight.transliteration ? ` (${highlight.transliteration})` : ''} [${highlight.language.toUpperCase()}] ${
        highlight.definition ? `= ${highlight.definition}` : ''
      } ${domains} ${clause}`.trim()
    })
    .join('\n')

  const predictiveBlock = context.predictiveInsights
    ? `PREDICTIVE FOCUS AREAS:\n${context.predictiveInsights.focusAreas
        .map((area) => `- ${area.label}: ${area.summary}`)
        .join('\n')}`
    : ''

  const authorBlock = context.authorProfile
    ? `AUTHORIAL PROFILE:
- Author: ${context.authorProfile.displayName}
- Era: ${context.authorProfile.era || 'n/a'}
- Dominant Clause Domains: ${(context.authorProfile.summary?.topClauseDomains ?? []).slice(0, 4).join(', ')}
- Lexical Density: ${context.authorProfile.summary?.lexicalDensity ?? 'n/a'}`
    : ''

  const culturalBlock =
    context.culturalInsights && context.culturalInsights.length
      ? `CULTURAL CONCEPTS:\n${context.culturalInsights
          .map((hit) => `- ${hit.concept}: ${hit.indicators.join(', ')}`)
          .join('\n')}`
      : ''

  // Rank before capping, or a verified row late in the list is dropped.
  const crossRefBlock = formatCrossReferenceContext(
    orderCrossReferences(context.crossReferences).slice(0, 10),
  )

  return `
REFERENCE: ${context.reference}
SCOPE: ${context.scope}
PASSAGE TEXT:
${context.passageText}

LEXICAL HIGHLIGHTS:
${lexicalSummary || '(none)'}

${predictiveBlock}

${authorBlock}

${culturalBlock}

${crossRefBlock}

REQUIREMENTS:
- Produce a theologically faithful commentary in JSON following the schema provided.
- Pastoral section ≈ 450-600 words weaving lexical, discourse, and historical insights.
- Scholarly notes must provide bullet lists for lexical, discourse, theological, historical observations.
- Applications: 2-3 targeted audiences with actionable guidance.
- Citations: reference list drawn from cross references or canonical theology; include note when applicable.
- ${UNVERIFIED_CROSS_REFERENCE_INSTRUCTION}
- Call out any risks, tensions, or interpretive cautions in "risks".

Return JSON only, no prose outside the JSON payload.
`
}

export class CommentaryPipelineService {
  private builder = new CommentaryContextBuilder()

  async generate(options: GenerateCommentaryOptions): Promise<CommentaryPipelineResult> {
    const envelope = await this.builder.build(options.reference, {
      scope: options.scope,
    })

    const scope = envelope.context.scope
    const reference = envelope.context.reference
    const contextHash = envelope.hash

    if (!options.force) {
      const existing = await this.fetchExistingRun(reference, scope, contextHash, options.userId)
      if (existing) {
        // A cached row is what readers actually see, so it is verified too.
        // When the stored report is current the sanitized payload is already
        // the one the report describes; otherwise (a row written before this
        // feature, or by an older verifier) re-check and write the result back.
        if (commentaryReportIsCurrent(existing.verification)) {
          return {
            commentary: existing.output,
            qaReport: existing.qaReport ?? this.buildFallbackQa(existing.output),
            verification: existing.verification,
            runId: existing.id,
            cached: true,
            contextHash,
            generatedAt: existing.createdAt,
          }
        }
        const rechecked = await this.verifyDraft(existing.output, reference, 'cache-recheck', envelope)
        const qaReport = this.evaluateDraft(
          rechecked.draft,
          envelope.context.lexicalHighlights,
          envelope.context.crossReferences,
        )
        await this.updateRun(existing.id, rechecked.draft, qaReport, rechecked.report)
        return {
          commentary: rechecked.draft,
          qaReport,
          verification: rechecked.report,
          runId: existing.id,
          cached: true,
          contextHash,
          generatedAt: existing.createdAt,
        }
      }
    }

    const draft = await this.requestCommentaryDraft(envelope)
    // Post-generation, pre-persist, pre-display: contradicted facts are removed
    // before the row is written, and the report travels with the payload so a
    // later read does not have to re-check it.
    const verified = await this.verifyDraft(draft, reference, 'generated', envelope)
    const qaReport = this.evaluateDraft(
      verified.draft,
      envelope.context.lexicalHighlights,
      envelope.context.crossReferences,
    )

    const runId = await this.persistRun({
      reference,
      scope,
      contextHash,
      envelope,
      draft: verified.draft,
      qaReport,
      verification: verified.report,
      userId: options.userId ?? null,
    })

    return {
      commentary: verified.draft,
      qaReport,
      verification: verified.report,
      runId,
      cached: false,
      contextHash,
      generatedAt: new Date().toISOString(),
    }
  }

  /**
   * Verify a draft with the shared commentary verifier. Fail open: the status
   * quo before this feature was an unverified draft, and a verifier bug must
   * not take down commentary. The failure is logged at error level so it is
   * not silent.
   */
  private async verifyDraft(
    draft: CommentaryDraft,
    reference: string,
    origin: 'generated' | 'cache-recheck',
    envelope: Awaited<ReturnType<CommentaryContextBuilder['build']>>,
  ): Promise<{ draft: CommentaryDraft; report: VerificationReport | null }> {
    try {
      // The study verse is the *first* verse of the passage: quote claims are
      // checked against a single verse, and `parseReferenceParts`
      // (`lib/verification/verify.ts:73`) does not parse a range. Without this a
      // pericope commentary ("John 1:1-18") would silently abstain on every
      // unnamed quotation.
      const parsed = parseVerseReference(reference)
      const studyRef = parsed ? `${parsed.book} ${parsed.chapter}:${parsed.verse}` : reference
      const language = verseLanguage(studyRef)
      let tokens: VerseToken[] = []
      let chapterLastVerse: number | null = null
      if (verificationOracle && parsed) {
        const evidence = await verificationOracle.verse(parsed.book, parsed.chapter, parsed.verse, language)
        if (evidence) {
          tokens = evidence.tokens
          chapterLastVerse = await verificationOracle.chapterLastVerse(parsed.book, parsed.chapter, language)
        } else {
          logger.warn(`Commentary verifier found no occurrence rows for ${studyRef} (${language})`)
        }
      }
      if (tokens.length === 0 && Array.isArray(envelope.context.originalLanguage)) {
        tokens = tokensFromRouteWords(envelope.context.originalLanguage)
      }

      const suppliedRefs = [
        // Every verse of the passage was printed in the prompt, so a match
        // against any of them is an echo, not independent evidence.
        ...passageVerseRefs(parsed),
        // The prompt prints at most ten cross-references (`buildCommentaryPrompt`).
        ...orderCrossReferences(envelope.context.crossReferences ?? [])
          .slice(0, 10)
          .map((crossReference) => crossReference.reference),
      ]

      const outcome = await verifyCommentary({
        payload: draft,
        reference: studyRef,
        language,
        tokens,
        chapterLastVerse,
        oracle: verificationOracle,
        origin,
        suppliedRefs,
      })
      logCommentaryVerification(reference, origin, outcome.report)
      return { draft: toDraft(outcome.payload, draft), report: outcome.report }
    } catch (error) {
      logger.error(
        `Commentary verification failed for ${reference}; serving unverified draft`,
        error,
      )
      return { draft, report: null }
    }
  }

  private async fetchExistingRun(
    reference: string,
    scope: CommentaryScope,
    contextHash: string,
    userId?: string | null,
  ): Promise<StoredCommentaryRun | null> {
    const query = supabase
      .from('commentary_runs')
      .select('*')
      .eq('reference', reference)
      .eq('scope', scope)
      .eq('context_hash', contextHash)
      .order('created_at', { ascending: false })
      .limit(1)

    if (userId) {
      query.eq('user_id', userId)
    }

    const { data, error } = await query.maybeSingle()

    if (error) {
      logger.warn('Failed to fetch existing commentary run', error)
      return null
    }

    if (!data) {
      return null
    }

    // The report lives in `model_metadata` because `commentary_runs` has no
    // dedicated column and migrations are owned elsewhere. The unique index on
    // (reference, scope, context_hash) means one row carries one report.
    const metadata =
      data.model_metadata && typeof data.model_metadata === 'object'
        ? (data.model_metadata as Record<string, unknown>)
        : null

    return {
      id: data.id,
      contextHash: data.context_hash,
      reference: data.reference,
      scope: data.scope,
      output: data.output as CommentaryDraft,
      qaReport: data.qa_report as CommentaryQaReport | null,
      verification: metadata?.verification,
      cached: true,
      createdAt: data.created_at,
      updatedAt: data.updated_at,
    }
  }

  /** Write a re-verified cached payload and its report back to the row. */
  private async updateRun(
    id: string,
    draft: CommentaryDraft,
    qaReport: CommentaryQaReport,
    report: VerificationReport | null,
  ): Promise<void> {
    if (!report) return
    const { error } = await supabase
      .from('commentary_runs')
      .update({
        output: draft,
        qa_report: qaReport,
        model_metadata: { verification: report },
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)
    if (error) logger.warn('Failed to persist re-verified commentary run', error)
  }

  private async persistRun(input: {
    reference: string
    scope: CommentaryScope
    contextHash: string
    envelope: Awaited<ReturnType<CommentaryContextBuilder['build']>>
    draft: CommentaryDraft
    qaReport: CommentaryQaReport
    verification: VerificationReport | null
    userId: string | null
  }): Promise<string> {
    const { data, error } = await supabase
      .from('commentary_runs')
      .insert({
        user_id: input.userId,
        reference: input.reference,
        scope: input.scope,
        context_hash: input.contextHash,
        context: {
          generated_at: input.envelope.generatedAt,
          context: input.envelope.context,
          sources: input.envelope.sources,
        },
        output: input.draft,
        qa_report: input.qaReport,
        model_metadata: input.verification ? { verification: input.verification } : {},
        status: 'completed',
      })
      .select('id')
      .single()

    if (error) {
      logger.warn('Failed to persist commentary run', error)
      throw new Error('Failed to persist commentary run.')
    }

    return data.id as string
  }

  private async requestCommentaryDraft(envelope: Awaited<ReturnType<CommentaryContextBuilder['build']>>): Promise<CommentaryDraft> {
    if (!DEEPSEEK_API_KEY) {
      logger.warn('DeepSeek API key not configured; using fallback commentary draft.')
      return this.buildFallbackDraft(envelope)
    }

    try {
      const prompt = buildCommentaryPrompt(envelope.context)

      const body = {
        model: 'deepseek-reasoner',
        temperature: 0.25,
        max_tokens: COMMENTARY_MAX_TOKENS,
        messages: [
          {
            role: 'system',
            content:
              'You are a master biblical commentator blending scholarly rigor and pastoral warmth. Respond with valid JSON only.',
          },
          {
            role: 'user',
            content: `${prompt}

JSON Schema:
{
  "pastoralCommentary": string,
  "scholarlyNotes": {
    "lexical": string[],
    "discourse": string[],
    "theological": string[],
    "historical": string[]
  },
  "applications": [
    {
      "audience": string,
      "focus": string,
      "guidance": string
    }
  ],
  "citations": [
    {
      "reference": string,
      "category"?: string,
      "note"?: string
    }
  ],
  "risks": string[]
}`,
          },
        ],
      }

      const response = await fetch('https://api.deepseek.com/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${DEEPSEEK_API_KEY}`,
        },
        body: JSON.stringify(body),
        // The bounded wall budget. Without it a stalled reasoner holds the
        // invocation until the platform kills it, which is the same to the
        // reader as the connection failing, and no row is written.
        signal: providerTimeoutSignal(COMMENTARY_TIMEOUT_MS),
      })

      if (!response.ok) {
        const errText = await response.text()
        throw new Error(`DeepSeek commentary request failed: ${response.status} ${errText}`)
      }

      const json = (await response.json()) as {
        choices?: Array<{
          finish_reason?: string
          message?: { content?: string; reasoning_content?: string }
        }>
      }
      const choice = json?.choices?.[0]
      const raw = choice?.message?.content ?? ''

      // The reasoner bills reasoning tokens against the same output cap. When
      // deliberation spends all of it the provider says `finish_reason:
      // 'length'` and returns an empty `content`, and this pipeline used to
      // throw while parsing `{}`, catch itself, and serve the seed draft — a
      // failure reported as a success. Name the cause instead. Neither the cap
      // nor the model is changed to hide it: the measurement is in
      // `tests/fixtures/commentary-claims.jsonl`.
      if (choice?.finish_reason === 'length') {
        const spent = choice?.message?.reasoning_content
          ? 'the reasoning pass consumed the whole budget'
          : 'the completion was cut off before the JSON closed'
        throw new CommentaryCompletionError(
          `the ${COMMENTARY_MAX_TOKENS}-token output budget was exhausted (finish_reason: "length"; ${spent}). ` +
            'With deepseek-reasoner the reasoning tokens count against that budget, so no commentary was written. ' +
            'This is a failed run, not an empty commentary, and no seeded draft is substituted for it.',
        )
      }
      if (!raw.trim()) {
        throw new CommentaryCompletionError(
          'the provider returned an empty message with no finish_reason explaining it, so no commentary was written.',
        )
      }

      const parsed = this.parseJsonPayload(raw)
      const normalized = CommentaryDraftSchema.parse(parsed) as CommentaryDraftPayload

      return {
        pastoralCommentary: normalized.pastoralCommentary,
        scholarlyNotes: normalized.scholarlyNotes,
        applications: normalized.applications,
        citations: normalized.citations,
        risks: normalized.risks,
      }
    } catch (error) {
      // A timeout and an exhausted output budget are failures the caller must
      // see. Everything else — a missing key, a non-2xx answer, a transient
      // network error, an unparseable body — keeps the long-standing degrade
      // path that serves the seed draft, which is a documented behaviour of
      // this pipeline rather than a silent success.
      if (
        error instanceof CommentaryProviderTimeoutError ||
        error instanceof CommentaryCompletionError
      ) {
        throw error
      }
      if (isProviderTimeout(error)) {
        throw new CommentaryProviderTimeoutError()
      }
      logger.warn('Commentary draft generation fell back to seed template', error)
      return this.buildFallbackDraft(envelope)
    }
  }

  private parseJsonPayload(input: string): unknown {
    if (!input) return {}
    let trimmed = input.trim()
    if (trimmed.startsWith('```')) {
      const match = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i)
      if (match && match[1]) {
        trimmed = match[1].trim()
      }
    }

    try {
      return JSON.parse(trimmed)
    } catch {
      const start = trimmed.indexOf('{')
      const end = trimmed.lastIndexOf('}')
      if (start >= 0 && end > start) {
        const candidate = trimmed.slice(start, end + 1)
        try {
          return JSON.parse(candidate)
        } catch {
          logger.warn('Failed to parse DeepSeek commentary payload', trimmed)
          throw new Error('Invalid JSON returned from DeepSeek commentary request.')
        }
      }
      logger.warn('Failed to parse DeepSeek commentary payload', trimmed)
      throw new Error('Invalid JSON returned from DeepSeek commentary request.')
    }
  }

  private evaluateDraft(
    draft: CommentaryDraft,
    lexicalHighlights: Array<{ word: string }>,
    crossReferences: Array<{ reference: string }>,
  ): CommentaryQaReport {
    const normalizedPastoral = draft.pastoralCommentary.toLowerCase()
    const wordCount = draft.pastoralCommentary.split(/\s+/).filter(Boolean).length

    let lexicalHits = 0
    lexicalHighlights.slice(0, 10).forEach((highlight) => {
      if (!highlight?.word) return
      const token = highlight.word.toLowerCase()
      if (token.length > 2 && normalizedPastoral.includes(token)) {
        lexicalHits += 1
      }
    })

    const lexicalCoverage =
      lexicalHighlights.length === 0
        ? 1
        : lexicalHits / Math.min(lexicalHighlights.length, 10)

    let crossHit = 0
    crossReferences.slice(0, 8).forEach((ref) => {
      if (draft.pastoralCommentary.includes(ref.reference)) {
        crossHit += 1
      } else if (draft.citations.some((cite) => cite.reference === ref.reference)) {
        crossHit += 1
      }
    })
    const crossReferenceCoverage =
      crossReferences.length === 0 ? 1 : crossHit / Math.min(8, crossReferences.length)

    const warnings: string[] = []
    const notes: string[] = []

    if (lexicalCoverage < 0.5) {
      warnings.push('Lexical coverage below 50% of primary highlights.')
    }
    if (crossReferenceCoverage < 0.4) {
      warnings.push('Cross-reference usage appears sparse relative to available references.')
    }
    if (wordCount < 350) {
      warnings.push('Pastoral commentary shorter than desired 450-600 word target.')
    } else if (wordCount > 700) {
      notes.push('Pastoral commentary exceeds 700 words; consider trimming for brevity.')
    }
    if (!draft.applications || draft.applications.length === 0) {
      warnings.push('No application capsules provided.')
    }
    if (!draft.scholarlyNotes.lexical.length) {
      warnings.push('Scholarly lexical notes missing.')
    }

    return {
      lexicalCoverage: Number((lexicalCoverage * 100).toFixed(1)),
      crossReferenceCoverage: Number((crossReferenceCoverage * 100).toFixed(1)),
      wordCount,
      warnings,
      notes,
    }
  }

  private buildFallbackQa(draft: CommentaryDraft): CommentaryQaReport {
    const wordCount = draft.pastoralCommentary.split(/\s+/).filter(Boolean).length
    return {
      lexicalCoverage: 0,
      crossReferenceCoverage: 0,
      wordCount,
      warnings: [],
      notes: [],
    }
  }

  private buildFallbackDraft(
    envelope: Awaited<ReturnType<CommentaryContextBuilder['build']>>,
  ): CommentaryDraft {
    const context = envelope.context
    const reference = context.reference
    const lexeme = context.lexicalHighlights?.[0]
    const crossRef = context.crossReferences?.[0]

    const authorName = context.authorProfile?.displayName || context.authorProfile?.author
    const historicalNote = this.formatContextSnippet(context.historicalContext)

    const pastoralParagraphs = [
      `This provisional commentary provides a seeded synthesis for ${reference}. It highlights the major movement of the passage so that downstream generators and readers have an initial frame of reference while richer AI analysis is queued.`,
      lexeme
        ? `A key lexical thread is ${lexeme.word}${lexeme.transliteration ? ` (${lexeme.transliteration})` : ''}, which anchors the theological thrust of the passage. Its semantic domain${
            lexeme.semanticDomains?.length ? `s (${lexeme.semanticDomains.join(', ')})` : ''
          } signal how the author invites readers to respond to God’s covenantal work.`
        : `Lexical highlights from the original language will be threaded in once the full pipeline completes; this seed reminds interpreters to track recurring lemmas and discourse pivots.`,
      historicalNote
        ? `Historically, ${historicalNote} This context will be amplified in the expanded commentary so that modern readers can map the ancient setting to their ministry moment.`
        : `Historical and cultural details will be fleshed out in the full commentary; this seed encourages readers to notice covenant continuity, temple imagery, and kingdom implications.`,
      `Until the comprehensive run executes, treat this as scaffolding: it keeps the research surface warm, summarises core theology, and flags application paths that will later be sharpened.`,
    ].filter(Boolean)

    const scholarlyNotes = {
      lexical: lexeme
        ? [
            `${lexeme.word}${
              lexeme.transliteration ? ` (${lexeme.transliteration})` : ''
            }: maintain focus on its semantic range (${(lexeme.semanticDomains ?? []).join(', ') || 'pending domain analysis'}).`,
          ]
        : ['Lexical analysis seed: monitor repeated lemmas and covenant vocabulary as full enrichment runs.'],
      discourse: context.predictiveInsights?.focusAreas?.length
        ? context.predictiveInsights.focusAreas.map((area) => `${area.label}: ${area.summary}`)
        : ['Discourse cues will be populated once the comprehensive pipeline executes.'],
      theological: [
        `Seeded theological arc: ${reference} contributes to the unfolding narrative of redemption and anticipates fuller treatment in later runs.`,
      ],
      historical: historicalNote
        ? [historicalNote]
        : ['Historical scaffolding placeholder—cultural and temporal insights will populate after full enrichment.'],
    }

    const applications = [
      {
        audience: 'Pastor',
        focus: 'Provisional teaching hook',
        guidance: `Use this seed to outline how ${reference} reveals Christ and shepherds hearts; refine with full commentary output.`,
      },
      {
        audience: 'Scholar',
        focus: 'Research scaffold',
        guidance: 'Anchor lexical and discourse questions now so that forthcoming data can slot into an organised framework.',
      },
      {
        audience: 'Disciple',
        focus: 'Practise responsive obedience',
        guidance: 'Let the seed summary prompt prayerful obedience even as richer exposition is on the way.',
      },
    ]

    const citations = crossRef
      ? [
          {
            reference: crossRef.reference,
            note: 'Seeded cross-reference—full commentary run will evaluate context and theological resonance.',
          },
        ]
      : []

    const risks = [
      'This is a fallback commentary seeded because the full AI synthesis was unavailable. Re-run the commentary generator when possible for expanded insights.',
    ]

    return {
      pastoralCommentary: pastoralParagraphs.join('\n\n'),
      scholarlyNotes,
      applications,
      citations,
      risks,
    }
  }

  private formatContextSnippet(value: unknown): string | null {
    if (value === null || value === undefined) return null

    if (typeof value === 'string') {
      const trimmed = value.trim()
      return trimmed.length ? trimmed : null
    }

    if (typeof value === 'number' || typeof value === 'boolean') {
      return String(value)
    }

    if (Array.isArray(value)) {
      const parts = value
        .map((entry) => this.formatContextSnippet(entry))
        .filter((entry): entry is string => Boolean(entry))
      return parts.length ? parts.join('; ') : null
    }

    if (typeof value === 'object') {
      const record = value as Record<string, unknown>
      if (typeof record.summary === 'string') {
        const trimmed = record.summary.trim()
        if (trimmed.length) return trimmed
      }

      const entries = Object.entries(record)
        .map(([key, val]) => {
          const formatted = this.formatContextSnippet(val)
          if (!formatted) return null
          const label = key.replace(/[_\-]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
          return `${label}: ${formatted}`
        })
        .filter((entry): entry is string => Boolean(entry))

      return entries.length ? entries.join('; ') : null
    }

    try {
      return JSON.stringify(value)
    } catch {
      return String(value)
    }
  }
}

export const commentaryPipeline = new CommentaryPipelineService()

