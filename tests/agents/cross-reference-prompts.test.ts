import { describe, expect, it, vi } from 'vitest'
import { BibleDataService, crossReferencesFromRows } from '@/lib/services/bible-data-service'
import type { CrossReferenceEvidence } from '@/lib/services/bible-data-service'
import { buildPersonaPrompt } from '@/agents/theologians/prompt-factory'
import { theologianToolSet } from '@/agents/utils/mastra-tools'
import { john316Rows, mixedProvenanceRows } from '@/tests/fixtures/cross-references'

function section(text: string, header: string): string {
  const start = text.indexOf(header)
  if (start === -1) return ''
  const rest = text.slice(start + header.length)
  const end = rest.indexOf('\n\n')
  return end === -1 ? rest : rest.slice(0, end)
}

describe('persona prompt cross-reference policy', () => {
  it('renders verified evidence and unverified leads as separate blocks', async () => {
    vi.spyOn(BibleDataService.prototype, 'getVerse').mockResolvedValue({
      reference: 'John 3:16',
      text: 'For God so loved the world...',
      version: 'ESV',
    })
    vi.spyOn(BibleDataService.prototype, 'getCrossReferences').mockResolvedValue(
      crossReferencesFromRows(mixedProvenanceRows),
    )

    const payload = await buildPersonaPrompt('calvin', {
      prompt: 'Explain the love of God in this verse.',
      passage: 'John 3:16',
    })

    const block = payload.contextBlocks.find((entry) => entry.title === 'Cross References')
    expect(block).toBeDefined()

    expect(block!.content).toContain('CROSS REFERENCES (verified):')
    expect(section(block!.content, 'CROSS REFERENCES (verified):')).toContain('1 John 4:9')
    expect(section(block!.content, 'CROSS REFERENCES (verified):')).not.toContain('[unverified]')
    expect(
      section(block!.content, 'UNVERIFIED CROSS-REFERENCE LEADS (hypotheses, not evidence):'),
    ).toContain('[unverified] John 3:36')
    expect(block!.content).toContain('not established evidence')
  })

  it('marks a fully unverified set and never presents it as evidence', async () => {
    vi.spyOn(BibleDataService.prototype, 'getVerse').mockResolvedValue({
      reference: 'John 3:16',
      text: 'For God so loved the world...',
      version: 'ESV',
    })
    vi.spyOn(BibleDataService.prototype, 'getCrossReferences').mockResolvedValue(
      crossReferencesFromRows(john316Rows),
    )

    const payload = await buildPersonaPrompt('calvin', {
      prompt: 'Explain the love of God in this verse.',
      passage: 'John 3:16',
    })
    const block = payload.contextBlocks.find((entry) => entry.title === 'Cross References')!

    expect(section(block.content, 'CROSS REFERENCES (verified):').trim()).toBe('(none)')
    expect(
      section(block.content, 'UNVERIFIED CROSS-REFERENCE LEADS (hypotheses, not evidence):'),
    ).toContain('[unverified] john 3:17')
  })

  it('caps after ranking, so a verified row is not dropped for an unverified lead', async () => {
    const leads: CrossReferenceEvidence[] = Array.from({ length: 6 }, (_, index) => ({
      reference: `weak ${index + 1}:1`,
      text: 'unverified lead',
      connectionType: 'thematic',
      strength: 'strong',
      verified: false,
      source: 'api_generated',
    }))
    const verified: CrossReferenceEvidence = {
      reference: 'Romans 5:8',
      text: 'But God shows his love for us...',
      connectionType: 'thematic',
      strength: 'weak',
      verified: true,
      source: 'user_verified',
    }

    vi.spyOn(BibleDataService.prototype, 'getVerse').mockResolvedValue({
      reference: 'John 3:16',
      text: 'For God so loved the world...',
      version: 'ESV',
    })
    // Deliberately unranked: the last row is the only verified one.
    vi.spyOn(BibleDataService.prototype, 'getCrossReferences').mockResolvedValue([
      ...leads,
      verified,
    ])

    const payload = await buildPersonaPrompt('calvin', {
      prompt: 'Explain the love of God in this verse.',
      passage: 'John 3:16',
      maxCrossReferences: 1,
    })
    const block = payload.contextBlocks.find((entry) => entry.title === 'Cross References')!

    expect(section(block.content, 'CROSS REFERENCES (verified):')).toContain('Romans 5:8')
  })
})

describe('theologian cross-reference tool', () => {
  it('returns verified evidence and unverified leads as named buckets', async () => {
    vi.spyOn(BibleDataService.prototype, 'getCrossReferences').mockResolvedValue(
      crossReferencesFromRows(mixedProvenanceRows),
    )

    const execute = theologianToolSet.getCrossReferences.execute!
    const result = (await execute({
      context: { reference: 'John 3:16' },
    } as unknown as Parameters<typeof execute>[0])) as {
      reference: string
      verified: CrossReferenceEvidence[]
      unverifiedLeads: CrossReferenceEvidence[]
      policy: string
    }

    expect(result.reference).toBe('John 3:16')
    expect(result.verified.map((row) => row.reference)).toEqual([
      '1 John 4:9',
      'Romans 5:8',
    ])
    expect(result.verified.every((row) => row.verified === true)).toBe(true)
    expect(result.unverifiedLeads.map((row) => row.reference)).toEqual(['John 3:36'])
    expect(result.unverifiedLeads.every((row) => row.verified !== true)).toBe(true)
    expect(result.policy).toContain('not established evidence')
  })

  it('keeps a NULL verified value on the unverified side', async () => {
    vi.spyOn(BibleDataService.prototype, 'getCrossReferences').mockResolvedValue(
      crossReferencesFromRows([{ ...john316Rows[0]!, verified: null }]),
    )

    const execute = theologianToolSet.getCrossReferences.execute!
    const result = (await execute({
      context: { reference: 'John 3:16' },
    } as unknown as Parameters<typeof execute>[0])) as {
      verified: CrossReferenceEvidence[]
      unverifiedLeads: CrossReferenceEvidence[]
    }

    expect(result.verified).toEqual([])
    expect(result.unverifiedLeads.map((row) => row.reference)).toEqual(['john 3:12'])
  })
})
