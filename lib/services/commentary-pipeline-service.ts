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
import type {
  CommentaryContext,
  CommentaryDraft,
  CommentaryQaReport,
  CommentaryRunRecord,
  CommentaryScope,
} from '@/lib/types/commentary'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL
const supabaseServiceKey =
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseServiceKey) {
  throw new Error('Supabase credentials are not configured for commentary pipeline.')
}

const supabase = createClient(supabaseUrl, supabaseServiceKey)
const DEEPSEEK_API_KEY = process.env.DEEPSEEK_API_KEY || ''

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
  runId: string
  cached: boolean
  contextHash: string
  generatedAt: string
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
        return {
          commentary: existing.output,
          qaReport: existing.qaReport ?? this.buildFallbackQa(existing.output),
          runId: existing.id,
          cached: true,
          contextHash,
          generatedAt: existing.createdAt,
        }
      }
    }

    const draft = await this.requestCommentaryDraft(envelope)
    const qaReport = this.evaluateDraft(draft, envelope.context.lexicalHighlights, envelope.context.crossReferences)

    const runId = await this.persistRun({
      reference,
      scope,
      contextHash,
      envelope,
      draft,
      qaReport,
      userId: options.userId ?? null,
    })

    return {
      commentary: draft,
      qaReport,
      runId,
      cached: false,
      contextHash,
      generatedAt: new Date().toISOString(),
    }
  }

  private async fetchExistingRun(
    reference: string,
    scope: CommentaryScope,
    contextHash: string,
    userId?: string | null,
  ): Promise<CommentaryRunRecord | null> {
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

    return {
      id: data.id,
      contextHash: data.context_hash,
      reference: data.reference,
      scope: data.scope,
      output: data.output as CommentaryDraft,
      qaReport: data.qa_report as CommentaryQaReport | null,
      cached: true,
      createdAt: data.created_at,
      updatedAt: data.updated_at,
    }
  }

  private async persistRun(input: {
    reference: string
    scope: CommentaryScope
    contextHash: string
    envelope: Awaited<ReturnType<CommentaryContextBuilder['build']>>
    draft: CommentaryDraft
    qaReport: CommentaryQaReport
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
        max_tokens: 1800,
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
      })

      if (!response.ok) {
        const errText = await response.text()
        throw new Error(`DeepSeek commentary request failed: ${response.status} ${errText}`)
      }

      const json = (await response.json()) as any
      const raw = json?.choices?.[0]?.message?.content ?? ''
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

