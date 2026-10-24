import { describe, expect, it } from 'vitest'
import { buildCommentaryPrompt } from '@/lib/services/commentary-pipeline-service'
import { DeepSeekExegesisService } from '@/lib/services/deepseek-exegesis'
import {
  renderPacketForModel,
  toStudyCrossReferences,
  type CrossReferenceRow,
  type StudyPacket,
} from '@/lib/services/study-context'
import type { CommentaryContext } from '@/lib/types/commentary'
import {
  john316Rows,
  mixedProvenanceRows,
} from '@/tests/fixtures/cross-references'

function section(prompt: string, header: string): string {
  const start = prompt.indexOf(header)
  if (start === -1) return ''
  const rest = prompt.slice(start + header.length)
  const end = rest.indexOf('\n\n')
  return end === -1 ? rest : rest.slice(0, end)
}

function commentaryContext(
  rows: Array<{ reference: string; text: string; strength: string; verified?: boolean; source?: string | null }>,
): CommentaryContext {
  return {
    reference: 'John 3:16',
    scope: 'verse',
    passageText: 'For God so loved the world...',
    verses: [{ reference: 'John 3:16', text: 'For God so loved the world...' }],
    originalLanguage: [],
    lexicalHighlights: [],
    predictiveInsights: null,
    crossReferences: rows.map((row) => ({
      reference: row.reference,
      text: row.text,
      connectionType: 'thematic' as const,
      strength: row.strength as 'strong' | 'moderate' | 'weak',
      // Provenance is carried at runtime; the shared schema has no field for it.
      ...(row.verified === undefined ? {} : { verified: row.verified }),
      ...(row.source === undefined ? {} : { source: row.source }),
    })) as unknown as CommentaryContext['crossReferences'],
    authorProfile: null,
    culturalInsights: [],
    metadata: {},
  }
}

describe('commentary prompt cross-reference policy', () => {
  it('keeps unverified AI rows out of the verified evidence block', () => {
    const prompt = buildCommentaryPrompt(
      commentaryContext(
        john316Rows.map((row) => ({
          reference: row.target_reference,
          text: row.target_text ?? '',
          strength: row.strength,
          verified: row.verified === true,
          source: row.source,
        })),
      ),
    )

    const established = section(prompt, 'CROSS REFERENCES (verified):')
    const leads = section(prompt, 'UNVERIFIED CROSS-REFERENCE LEADS (hypotheses, not evidence):')

    expect(established.trim()).toBe('(none)')
    expect(leads).toContain('[unverified] john 3:17')
    expect(established).not.toContain('john 3:17')
  })

  it('marks an unverified row as unverified even when it carries a strong label', () => {
    const prompt = buildCommentaryPrompt(
      commentaryContext([
        {
          reference: 'John 3:36',
          text: 'Whoever believes in the Son has eternal life...',
          strength: 'strong',
          verified: false,
          source: 'api_generated',
        },
      ]),
    )

    expect(section(prompt, 'CROSS REFERENCES (verified):').trim()).toBe('(none)')
    expect(section(prompt, 'UNVERIFIED CROSS-REFERENCE LEADS (hypotheses, not evidence):')).toContain(
      '[unverified] John 3:36',
    )
    expect(prompt).toContain('not established evidence')
  })

  it('lists verified rows first and without the unverified marker', () => {
    const prompt = buildCommentaryPrompt(
      commentaryContext(
        mixedProvenanceRows.map((row) => ({
          reference: row.target_reference,
          text: row.target_text ?? '',
          strength: row.strength,
          verified: row.verified === true,
          source: row.source,
        })),
      ),
    )

    const established = section(prompt, 'CROSS REFERENCES (verified):')
    const leads = section(prompt, 'UNVERIFIED CROSS-REFERENCE LEADS (hypotheses, not evidence):')

    expect(established).toContain('1 John 4:9')
    expect(established).toContain('Romans 5:8')
    expect(established).not.toContain('[unverified]')
    expect(leads).toContain('[unverified] John 3:36')
  })

  it('ranks before applying the ten-row cap', () => {
    const leads = Array.from({ length: 11 }, (_, index) => ({
      reference: `weak ${index + 1}:1`,
      text: 'weak row',
      strength: 'weak',
      verified: false,
      source: 'api_generated',
    }))
    const prompt = buildCommentaryPrompt(
      commentaryContext([
        ...leads,
        {
          reference: 'Romans 5:8',
          text: 'But God shows his love for us...',
          strength: 'weak',
          verified: true,
          source: 'user_verified',
        },
      ]),
    )

    expect(section(prompt, 'CROSS REFERENCES (verified):')).toContain('Romans 5:8')
  })

  it('treats a reference with no provenance at all as unverified', () => {
    const prompt = buildCommentaryPrompt(
      commentaryContext([
        { reference: 'Romans 8:28', text: 'And we know that for those who love God...', strength: 'strong' },
      ]),
    )

    expect(section(prompt, 'CROSS REFERENCES (verified):').trim()).toBe('(none)')
    expect(section(prompt, 'UNVERIFIED CROSS-REFERENCE LEADS (hypotheses, not evidence):')).toContain(
      '[unverified] Romans 8:28',
    )
  })
})

describe('exegesis prompt cross-reference policy', () => {
  const service = new DeepSeekExegesisService()

  it('separates unverified leads from verified evidence', () => {
    const prompt = service.buildExegesisPrompt(
      'John 3:16',
      {
        verse: 'For God so loved the world...',
        crossReferences: john316Rows.map((row) => ({
          reference: row.target_reference,
          text: row.target_text ?? '',
          strength: row.strength,
          verified: row.verified === true,
          source: row.source,
        })),
      },
      'greek',
    )

    const established = section(prompt, 'CROSS REFERENCES (verified):')
    const leads = section(prompt, 'UNVERIFIED CROSS-REFERENCE LEADS (hypotheses, not evidence):')

    expect(established.trim()).toBe('(none)')
    expect(leads).toContain('[unverified] john 3:12')
    expect(leads).toContain('[unverified] john 3:17')
    expect(prompt).toContain('not established evidence')
  })

  it('renders verified rows as established evidence', () => {
    const prompt = service.buildExegesisPrompt(
      'John 3:16',
      {
        crossReferences: mixedProvenanceRows.map((row) => ({
          reference: row.target_reference,
          text: row.target_text ?? '',
          strength: row.strength,
          verified: row.verified === true,
          source: row.source,
        })),
      },
      'greek',
    )

    expect(section(prompt, 'CROSS REFERENCES (verified):')).toContain('1 John 4:9')
    expect(section(prompt, 'CROSS REFERENCES (verified):')).not.toContain('[unverified]')
  })
})

describe('study packet cross-reference policy', () => {
  it('orders rows semantically and keeps provenance', () => {
    const rows: CrossReferenceRow[] = [
      { ...john316Rows[1]!, strength: 'weak' },
      { ...john316Rows[0]!, strength: 'moderate' },
      { ...john316Rows[3]!, strength: 'strong' },
      { ...john316Rows[2]!, strength: 'weak' },
    ]

    const refs = toStudyCrossReferences(rows)

    expect(refs.map((ref) => ref.reference)).toEqual([
      'john 3:17',
      'john 3:12',
      'john 3:1',
      'john 3:6',
    ])
    expect(refs[0]).toMatchObject({ verified: false, source: 'api_generated' })
  })

  it('caps after ranking, so a strong row is not dropped in favour of an early weak one', () => {
    const rows: CrossReferenceRow[] = [
      ...Array.from({ length: 6 }, (_, index) => ({
        target_reference: `weak ${index + 1}:1`,
        target_text: 'weak row',
        connection_type: 'thematic',
        strength: 'weak',
        source: 'api_generated',
        verified: false,
      })),
      {
        target_reference: 'john 3:17',
        target_text: 'strong row',
        connection_type: 'thematic',
        strength: 'strong',
        source: 'api_generated',
        verified: false,
      },
    ]

    const refs = toStudyCrossReferences(rows)

    expect(refs).toHaveLength(6)
    expect(refs[0]?.reference).toBe('john 3:17')
  })

  it('flags unverified references in the model packet', () => {
    const packet: StudyPacket = {
      version: 'ESV',
      passage: { reference: 'John 3:16', text: 'For God so loved the world...', version: 'ESV' },
      lexicon: [],
      crossReferences: toStudyCrossReferences(john316Rows),
      note: null,
    }

    const rendered = JSON.parse(renderPacketForModel(packet)) as {
      crossReferences: Array<{ reference: string; verified: boolean }>
      crossReferencePolicy: string
    }

    expect(rendered.crossReferences.every((ref) => ref.verified === false)).toBe(true)
    expect(rendered.crossReferencePolicy).toContain('not established evidence')
  })
})
