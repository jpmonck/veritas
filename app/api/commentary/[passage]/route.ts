import '@/agents/theologians'
import '@/agents/workflows'
import { getLegacyWorkflow } from '@/agents/core'
import { NextRequest, NextResponse } from 'next/server'
import type { CommentaryDraft } from '@/lib/types/commentary'
import type { CommentaryQualityReport } from '@/lib/types/commentary-quality'
import { logger } from '@/lib/logger'
import { verseLanguage } from '@/lib/bible/verse-language'
import { createSupabaseOracle, verifyCommentary } from '@/lib/verification'
import type { VerificationReport, VerseToken } from '@/lib/verification'

interface CommentaryRequestBody {
  traditions?: string[]
}

type RouteContext =
  | { params: { passage: string } }
  | { params: Promise<{ passage: string }> }

function readJson<T>(value: unknown): T | null {
  if (value && typeof value === 'object') return value as T
  if (typeof value !== 'string' || value.trim().length === 0) return null
  try {
    return JSON.parse(value) as T
  } catch (err) {
    console.warn('Failed to parse commentary workflow output', err)
    return null
  }
}

/** The workflow has no DB client of its own; build the read-only oracle once. */
const verificationOracle = createSupabaseOracle()

function logVerification(reference: string, report: VerificationReport): void {
  const summary =
    `Commentary verification (workflow) ${reference}: ${report.status}, ` +
    `${report.claimsEvaluated} claims (${report.independent} independent, ${report.echo} echo), ` +
    `${report.stripped.length} stripped, ${report.annotations.length} annotated`
  if (report.stripped.length || report.annotations.length || report.status === 'unverifiable') {
    logger.warn(summary)
  } else {
    logger.info(summary)
  }
  for (const record of report.stripped) {
    logger.warn(
      `Commentary verifier stripped ${record.class} at ${record.field} (${record.claimId}): ` +
        `${record.reason} — ${record.evidence}`,
      { removed: record.removed },
    )
  }
  for (const warning of report.warnings) {
    logger.warn(`Commentary verifier warning for ${reference}: ${warning}`)
  }
}

/**
 * Verify the synthesized draft before it is returned. This path has no
 * persistence: the debate Markdown is an intermediate stage and is not
 * displayed, and the route returns only the synthesizer output, so the same
 * draft-shaped verifier applies. Fail open and log loudly, as on the pipeline.
 */
async function verifyDraft(
  draft: CommentaryDraft,
  passage: string,
): Promise<{ draft: CommentaryDraft; report: VerificationReport | null }> {
  const match = passage.match(/^(.+?)\s+(\d+):(\d+)/)
  const book = match?.[1]
  const chapter = match ? parseInt(match[2], 10) : null
  const verse = match ? parseInt(match[3], 10) : null
  const reference = book && chapter !== null && verse !== null ? `${book} ${chapter}:${verse}` : passage
  try {
    const language = verseLanguage(reference)
    let tokens: VerseToken[] = []
    let chapterLastVerse: number | null = null
    if (verificationOracle && book && chapter !== null && verse !== null) {
      const evidence = await verificationOracle.verse(book, chapter, verse, language)
      if (evidence) {
        tokens = evidence.tokens
        chapterLastVerse = await verificationOracle.chapterLastVerse(book, chapter, language)
      }
    }
    const outcome = await verifyCommentary({
      payload: draft,
      reference,
      language,
      tokens,
      chapterLastVerse,
      oracle: verificationOracle,
      origin: 'generated',
      // The workflow prompts do not print a cross-reference block or the
      // passage text as a separate field; only the verse itself is known to be
      // in context, and even that is an inference. Echo accounting is therefore
      // conservative here.
      suppliedRefs: match ? [reference] : [],
    })
    logVerification(reference, outcome.report)
    const payload = outcome.payload
    return {
      draft: {
        pastoralCommentary: payload.pastoralCommentary,
        scholarlyNotes: {
          lexical: payload.scholarlyNotes?.lexical ?? draft.scholarlyNotes?.lexical ?? [],
          discourse: payload.scholarlyNotes?.discourse ?? draft.scholarlyNotes?.discourse ?? [],
          theological: payload.scholarlyNotes?.theological ?? draft.scholarlyNotes?.theological ?? [],
          historical: payload.scholarlyNotes?.historical ?? draft.scholarlyNotes?.historical ?? [],
        },
        applications: (payload.applications ?? draft.applications ?? []) as CommentaryDraft['applications'],
        citations: (payload.citations ?? draft.citations ?? []) as CommentaryDraft['citations'],
        risks: payload.risks ?? draft.risks ?? [],
      },
      report: outcome.report,
    }
  } catch (error) {
    logger.error(`Commentary verification failed for ${reference}; serving unverified draft`, error)
    return { draft, report: null }
  }
}

export async function POST(
  request: NextRequest,
  context: RouteContext,
) {
  try {
    const params = await context.params
    const passage = decodeURIComponent(params.passage)
    const body = (await request.json().catch(() => ({}))) as CommentaryRequestBody

    const workflow = getLegacyWorkflow('commentary-generation')
    if (!workflow) {
      return NextResponse.json(
        { success: false, error: 'Commentary workflow is not available.' },
        { status: 503 },
      )
    }

    const traditions =
      Array.isArray(body.traditions) && body.traditions.length > 0 ? body.traditions : undefined

    const result = await workflow.run({
      input: {
        passage,
        traditions,
      },
    })

    const commentary = readJson<CommentaryDraft>(result?.stages?.synthesize?.output)
    const quality = readJson<CommentaryQualityReport>(result?.stages?.quality?.output)

    if (!commentary?.pastoralCommentary) {
      return NextResponse.json(
        { success: false, error: 'The commentary workflow did not return a commentary.' },
        { status: 502 },
      )
    }

    // Post-generation, pre-display: the same verifier the pipeline uses, on
    // the same draft shape. Fail-open; see verifyDraft.
    const verified = await verifyDraft(commentary, passage)

    return NextResponse.json({
      success: true,
      passage,
      commentary: verified.draft,
      quality,
      verification: verified.report,
    })
  } catch (error) {
    console.error('Commentary generation error:', error)
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to generate commentary',
      },
      { status: 500 },
    )
  }
}

