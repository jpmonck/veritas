import { BibleDataService } from '@/lib/services/bible-data-service'
import type {
  OriginalLanguageWord,
  PredictiveExegesisResult,
  PredictiveFocusArea,
  PredictiveExegeticalMove,
  PredictiveWordHighlight,
} from '@/lib/schemas/theological'
import { PredictiveExegesisResultSchema } from '@/lib/schemas/theological'

const bibleService = new BibleDataService()

interface AnalyzeOptions {
  originalLanguage?: OriginalLanguageWord[]
  /**
   * Accepted for call-site compatibility. Cross-references deliberately do not
   * enter `overallConfidence`: every row is `verified = false` today, so using
   * them would let machine-generated leads raise a score that presents itself
   * as lexical evidence. The score is built from word-level signals only.
   */
  crossReferences?: Array<{ reference: string; text: string }>
}

interface WordScoreComponents {
  score: number
  baseSignificance: number
  rarityScore: number
  clauseSignals: string[]
  // Optional because `PredictiveWordHighlightSchema.notes` is optional and the
  // highlight builder omits the field when there is nothing to say.
  notes?: string[]
}

const PRIORITY_CLAUSE_SIGNALS = ['Theme', 'Focus', 'Subject', 'Predicate', 'Topic', 'Frame']

const DOMAIN_QUESTION_MAP: Record<string, string[]> = {
  covenant: [
    'How does this passage reinforce or redefine covenant expectations?',
    'Where does covenant loyalty surface in the immediate context?',
  ],
  kingdom: [
    'What dimension of the kingdom is being foregrounded here?',
    'How does this verse advance the biblical storyline of God’s reign?',
  ],
  holiness: [
    'What does this highlight about God’s character and expectations?',
    'How does the text move the audience toward distinctive holiness?',
  ],
  wisdom: [
    'What wisdom principle or contrast is at work in this section?',
    'How does the literary structure reinforce the wisdom emphasis?',
  ],
  justice: [
    'Where do justice themes surface in the surrounding context?',
    'How does this verse confront or comfort the audience in regard to justice?',
  ],
  repentance: [
    'What response is demanded by the repentance emphasis here?',
    'How is divine mercy or judgment motivating the call to repentance?',
  ],
  faith: [
    'How is faith portrayed or defined within this clause?',
    'What narrative or theological stakes hinge on the presence of faith here?',
  ],
  grace: [
    'Where is grace unexpected or particularly highlighted in this unit?',
    'How does this grace emphasis reshape the reader’s assumptions?',
  ],
}

const APPLICATION_SUGGESTIONS: Array<{
  domain: RegExp
  suggestion: (term: string) => string
}> = [
  {
    domain: /covenant|loyal|faithful/i,
    suggestion: (term) =>
      `Invite the audience to renew covenant faithfulness in light of ${term.toLowerCase()} woven through the passage.`,
  },
  {
    domain: /justice|righteous/i,
    suggestion: (term) =>
      `Challenge the community to embody ${term.toLowerCase()} in tangible relationships and social structures.`,
  },
  {
    domain: /grace|mercy|chesed/i,
    suggestion: (term) =>
      `Highlight how experiencing ${term.toLowerCase()} should overflow into generous forgiveness.`,
  },
  {
    domain: /kingdom|reign/i,
    suggestion: (term) =>
      `Call hearers to align daily priorities with the kingdom trajectory evident in ${term.toLowerCase()}.`,
  },
  {
    domain: /wisdom|understanding/i,
    suggestion: (term) =>
      `Encourage deliberate pursuit of ${term.toLowerCase()} practices that embody this section’s contrast between wise and foolish responses.`,
  },
]

export class PredictiveExegesisService {
  async analyze(
    passage: string,
    options: AnalyzeOptions = {},
  ): Promise<PredictiveExegesisResult | null> {
    const originalLanguage =
      options.originalLanguage && options.originalLanguage.length > 0
        ? options.originalLanguage
        : await bibleService.getOriginalLanguageData(passage)

    if (!originalLanguage || originalLanguage.length === 0) {
      return null
    }

    const highlights = originalLanguage
      .map((word) => this.buildWordHighlight(word))
      .filter((highlight): highlight is PredictiveWordHighlight & WordScoreComponents => highlight !== null)

    if (highlights.length === 0) {
      return null
    }

    const orderedHighlights = highlights.sort((a, b) => b.score - a.score)
    const focusAreas = this.buildFocusAreas(orderedHighlights)
    const exegeticalMoves = this.buildExegeticalMoves(focusAreas, orderedHighlights)
    const dominantLanguages = Array.from(new Set(orderedHighlights.map((h) => h.language))).map((lang) =>
      lang.charAt(0).toUpperCase() + lang.slice(1),
    )

    const avgScore =
      orderedHighlights.reduce((sum, h) => sum + h.score, 0) / Math.max(orderedHighlights.length, 1)
    const dataRichRatio =
      orderedHighlights.filter((h) => (h.semanticDomains?.length ?? 0) + (h.clauseSignals?.length ?? 0) > 0).length /
      Math.max(orderedHighlights.length, 1)

    const overallConfidence = clamp(0.4 + avgScore * 0.35 + dataRichRatio * 0.25, 0, 1)

    const summary = this.buildSummary(focusAreas, overallConfidence, orderedHighlights.length)

    const result = {
      overallConfidence,
      summary,
      focusAreas: focusAreas.slice(0, 4),
      wordHighlights: orderedHighlights.slice(0, 12),
      exegeticalMoves,
      supportingInsights: {
        dominantLanguages,
        coverage: orderedHighlights.length / originalLanguage.length,
        totalWords: originalLanguage.length,
        averageSignificance: avgScore,
      },
    }

    return PredictiveExegesisResultSchema.parse(result)
  }

  private buildWordHighlight(word: OriginalLanguageWord): (PredictiveWordHighlight & WordScoreComponents) | null {
    if (!word.word || word.word.trim().length === 0) {
      return null
    }

    const base = typeof word.significanceScore === 'number' ? clamp(word.significanceScore, 0, 1) : 0.45
    const rarityScore = this.computeRarityScore(word)
    const { clauseBoost, clauseSignals } = this.computeClauseBoost(word)
    const semanticBoost = (word.semanticDomains?.length ?? 0) > 0 ? 0.08 : 0
    const tagBoost = (word.semanticTags?.length ?? 0) > 0 ? 0.05 : 0
    const contextBoost = word.contextWindow ? 0.03 : 0

    const score = clamp(base + rarityScore * 0.25 + clauseBoost + semanticBoost + tagBoost + contextBoost, 0, 1)

    const notes: string[] = []
    if (rarityScore > 0.6) {
      notes.push('Rare lexical item in corpus')
    }
    if (clauseSignals.some((signal) => PRIORITY_CLAUSE_SIGNALS.includes(signal))) {
      notes.push('Occupies a thematic or discourse-critical clause position')
    }
    if (word.semanticDomains && word.semanticDomains.length > 0) {
      notes.push(`Semantic domains: ${word.semanticDomains.join(', ')}`)
    }
    if (word.cognates && word.cognates.length > 0) {
      notes.push(`Cognate relationships: ${word.cognates.slice(0, 3).join(', ')}`)
    }

    return {
      word: word.word,
      lemma: word.lemma,
      transliteration: word.transliteration,
      strongsNumber: word.strongsNumber,
      language: word.originalLanguage,
      score,
      baseSignificance: base,
      rarityScore,
      clauseSignals,
      semanticDomains: word.semanticDomains,
      phraseFunctions: word.bhsaPhraseFunctions,
      notes: notes.length > 0 ? notes : undefined,
      contextWindow: word.contextWindow,
    }
  }

  private computeRarityScore(word: OriginalLanguageWord): number {
    const frequency =
      typeof word.frequency === 'number'
        ? word.frequency
        : typeof word.bhsaFrequency === 'number'
        ? word.bhsaFrequency
        : undefined

    if (typeof frequency !== 'number') {
      return 0.6
    }

    if (frequency <= 5) {
      return 0.95
    }
    if (frequency <= 15) {
      return 0.8
    }
    if (frequency <= 40) {
      return 0.65
    }
    if (frequency <= 80) {
      return 0.5
    }
    return 0.35
  }

  private computeClauseBoost(word: OriginalLanguageWord): { clauseBoost: number; clauseSignals: string[] } {
    const signals = new Set<string>()
    let boost = 0

    if (word.bhsaClauseDomains) {
      word.bhsaClauseDomains.forEach((domain) => {
        if (!domain) return
        signals.add(domain)
        if (PRIORITY_CLAUSE_SIGNALS.includes(domain)) {
          boost += 0.12
        } else {
          boost += 0.04
        }
      })
    }

    if (word.bhsaPhraseFunctions) {
      word.bhsaPhraseFunctions.forEach((fn) => {
        if (!fn) return
        signals.add(fn)
        if (/predicate|subject|focus/i.test(fn)) {
          boost += 0.06
        } else {
          boost += 0.03
        }
      })
    }

    return { clauseBoost: Math.min(boost, 0.2), clauseSignals: Array.from(signals).slice(0, 6) }
  }

  private buildFocusAreas(highlights: Array<PredictiveWordHighlight & WordScoreComponents>): PredictiveFocusArea[] {
    const domainBuckets = new Map<
      string,
      {
        score: number
        words: Array<PredictiveWordHighlight & WordScoreComponents>
        clauseSignals: Set<string>
      }
    >()

    highlights.forEach((highlight) => {
      const domains = highlight.semanticDomains && highlight.semanticDomains.length > 0 ? highlight.semanticDomains : ['Core Message']

      domains.forEach((domain) => {
        const key = domain.trim()
        if (!domainBuckets.has(key)) {
          domainBuckets.set(key, { score: 0, words: [], clauseSignals: new Set() })
        }
        const bucket = domainBuckets.get(key)!
        bucket.score += highlight.score
        bucket.words.push(highlight)
        highlight.clauseSignals?.forEach((signal) => bucket.clauseSignals.add(signal))
      })
    })

    const areas: PredictiveFocusArea[] = Array.from(domainBuckets.entries())
      .map(([domain, bucket]) => {
        const normalizedScore = clamp(bucket.score / Math.max(bucket.words.length, 1), 0, 1)
        const keyWords = bucket.words
          .slice(0, 5)
          .map((word) => `${word.word}${word.strongsNumber ? ` (${word.strongsNumber})` : ''}`)
        const drivers = bucket.words.slice(0, 3).map((word) => {
          const base = `${word.word}${word.strongsNumber ? ` (${word.strongsNumber})` : ''}`
          if (word.notes && word.notes.length > 0) {
            return `${base} — ${word.notes[0]}`
          }
          return `${base} — elevated significance`
        })

        const recommendedQuestions =
          DOMAIN_QUESTION_MAP[domain.toLowerCase()] ?? [
            `How does this text develop the theme of ${domain.toLowerCase()}?`,
            `Which literary signals draw attention to ${domain.toLowerCase()} here?`,
          ]

        return {
          label: formatDomainLabel(domain),
          semanticDomain: domain,
          score: normalizedScore,
          summary: this.buildDomainSummary(domain, keyWords, Array.from(bucket.clauseSignals)),
          clauseSignals: Array.from(bucket.clauseSignals),
          keyWords,
          drivers,
          recommendedQuestions,
        }
      })
      .sort((a, b) => b.score - a.score)

    return areas
  }

  private buildDomainSummary(domain: string, keyWords: string[], clauseSignals: string[]): string {
    const baseLabel = formatDomainLabel(domain)
    const primaryWord = keyWords[0]
    const clauseSnippet =
      clauseSignals.length > 0 ? `, flagged by clause roles such as ${clauseSignals.slice(0, 2).join(' & ')}` : ''
    return `${baseLabel} emphasis surfaces through ${primaryWord}${clauseSnippet}, suggesting the passage pivots on this motif.`
  }

  private buildExegeticalMoves(
    focusAreas: PredictiveFocusArea[],
    highlights: Array<PredictiveWordHighlight & WordScoreComponents>,
  ): PredictiveExegeticalMove[] {
    if (focusAreas.length === 0) {
      return []
    }

    const topArea = focusAreas[0]
    const secondaryArea = focusAreas[1] ?? focusAreas[0]
    const supportingWords = highlights.slice(0, 4).map((h) => h.word)

    const observation: PredictiveExegeticalMove = {
      stage: 'Observation',
      focus: `Trace the lexical and structural signals of ${topArea.label.toLowerCase()}.`,
      rationale: `Repeated high-significance lexemes (${topArea.keyWords.slice(0, 3).join(', ')}) and clause functions (${(topArea.clauseSignals || []).slice(0, 2).join(', ')}) indicate this is the controlling idea.`,
      confidence: clamp(topArea.score + 0.15, 0, 1),
      supportingWords,
    }

    const interpretation: PredictiveExegeticalMove = {
      stage: 'Interpretation',
      focus: `Synthesize how ${secondaryArea.label.toLowerCase()} interacts with the surrounding literary unit.`,
      rationale: `Semantic clustering (${secondaryArea.keyWords.slice(0, 3).join(', ')}) suggests the author is developing ${secondaryArea.label.toLowerCase()} as a theological hinge.`,
      confidence: clamp((topArea.score + secondaryArea.score) / 2, 0, 1),
      supportingWords: secondaryArea.keyWords.slice(0, 4),
    }

    const application: PredictiveExegeticalMove = {
      stage: 'Application',
      focus: this.buildApplicationFocus(topArea),
      rationale: `Because ${topArea.label.toLowerCase()} governs the discourse, contemporary application should align with this dominant impulse.`,
      confidence: clamp(topArea.score, 0, 1),
      supportingWords: topArea.keyWords.slice(0, 3),
    }

    return [observation, interpretation, application]
  }

  private buildApplicationFocus(area: PredictiveFocusArea): string {
    const domain = area.semanticDomain ?? area.label

    for (const suggestion of APPLICATION_SUGGESTIONS) {
      if (suggestion.domain.test(domain)) {
        return suggestion.suggestion(area.label)
      }
    }

    return `Translate the ${area.label.toLowerCase()} emphasis into concrete obedience pathways for the audience.`
  }

  private buildSummary(
    focusAreas: PredictiveFocusArea[],
    confidence: number,
    signalCount: number,
  ): string {
    const focusSummary =
      focusAreas.length > 0
        ? `Dominant motif: ${focusAreas[0].label} (score ${(focusAreas[0].score * 100).toFixed(0)}%).`
        : 'Dominant motif undetermined.'
    const secondary =
      focusAreas.length > 1
        ? `Secondary thread: ${focusAreas[1].label} (score ${(focusAreas[1].score * 100).toFixed(0)}%).`
        : ''
    const confidencePhrase = `Confidence ${(confidence * 100).toFixed(0)}% based on ${signalCount} high-signal lexical observations.`

    return [focusSummary, secondary, confidencePhrase].filter(Boolean).join(' ')
  }
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value))
}

function formatDomainLabel(domain: string): string {
  if (!domain) return 'Core Theme'
  return domain
    .split(/[_\s]+/)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
    .join(' ')
}


