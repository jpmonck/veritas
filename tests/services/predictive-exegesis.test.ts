import { describe, expect, it } from 'vitest'
import { PredictiveExegesisService } from '@/lib/services/predictive-exegesis-service'
import type { OriginalLanguageWord } from '@/lib/schemas/theological'

/**
 * `AnalyzeOptions.crossReferences` is accepted for call-site compatibility but
 * must not influence the confidence score. Every cross-reference row in
 * production is `verified = false`, so letting them raise a "confidence" would
 * turn machine-generated leads into apparent lexical evidence.
 */

const words: OriginalLanguageWord[] = [
  {
    word: 'λόγος',
    lemma: 'λόγος',
    originalLanguage: 'greek',
    transliteration: 'logos',
    strongsNumber: 'G3056',
    definition: 'word, reason, account',
    frequency: 330,
    significanceScore: 0.62,
    semanticDomains: ['Word', 'Communication'],
    bhsaClauseDomains: ['Focus', 'Subject'],
    contextWindow: 'Ἐν ἀρχῇ ἦν ὁ λόγος',
  },
  {
    word: 'ἀρχή',
    lemma: 'ἀρχή',
    originalLanguage: 'greek',
    transliteration: 'archē',
    strongsNumber: 'G746',
    definition: 'beginning, origin',
    frequency: 55,
    significanceScore: 0.5,
  },
]

const unverifiedLeads = Array.from({ length: 40 }, (_, index) => ({
  reference: `John 3:${index + 1}`,
  text: 'machine-generated lead',
}))

describe('predictive exegesis confidence', () => {
  it('does not let unverified cross-references raise overallConfidence', async () => {
    const service = new PredictiveExegesisService()

    const withoutLeads = await service.analyze('John 1:1', { originalLanguage: words })
    const withLeads = await service.analyze('John 1:1', {
      originalLanguage: words,
      crossReferences: unverifiedLeads,
    })

    expect(withoutLeads).not.toBeNull()
    expect(withLeads).not.toBeNull()
    expect(withLeads?.overallConfidence).toBe(withoutLeads?.overallConfidence)
    expect(withLeads?.wordHighlights.map((word) => word.score)).toEqual(
      withoutLeads?.wordHighlights.map((word) => word.score),
    )
  })
})
