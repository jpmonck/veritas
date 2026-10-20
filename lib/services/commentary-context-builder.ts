import { createHash } from 'crypto'
import { createClient } from '@supabase/supabase-js'
import { BibleDataService } from '@/lib/services/bible-data-service'
import { isUsableVerse } from '@/lib/bible/verse-text'
import { PredictiveExegesisService } from '@/lib/services/predictive-exegesis-service'
import { buildConceptMap } from '@/lib/services/concept-mapper-service'
import { enhancedAIV } from '@/lib/services/enhanced-aiv-service'
import { parseVerseReference } from '@/lib/utils/verse-parser'
import { getAuthorByBook } from '@/lib/constants/author-profiles'
import type { OriginalLanguageWord, PredictiveExegesisResult } from '@/lib/schemas/theological'
import type { CrossReference } from '@/lib/schemas/theological'
import type {
  CommentaryAuthorProfile,
  CommentaryContext,
  CommentaryContextEnvelope,
  CommentaryContextSources,
  CommentaryScope,
  CulturalConceptHit,
  LexicalHighlight,
} from '@/lib/types/commentary'
import { logger } from '@/lib/logger'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL
const supabaseServiceKey =
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseServiceKey) {
  throw new Error('Supabase credentials are not configured for commentary context builder.')
}

const supabase = createClient(supabaseUrl, supabaseServiceKey)

interface BuildCommentaryContextOptions {
  scope?: CommentaryScope
  includePredictive?: boolean
  includeConceptMap?: boolean
  includeCultural?: boolean
  includeAuthorProfile?: boolean
  conceptTerm?: string
  crossReferences?: CrossReference[]
  originalLanguage?: OriginalLanguageWord[]
}

type FingerprintRow = {
  book: string
  language: string
  metrics: {
    tokenCount?: number
    uniqueLemmas?: number
    hapaxCount?: number
    lexicalDensity?: number
    averageSignificance?: number
    clauseDomainDistribution?: Record<string, number>
    phraseFunctions?: string[]
    contextTags?: string[]
    morphCodes?: string[]
  }
}

export class CommentaryContextBuilder {
  private bible = new BibleDataService()
  private predictive = new PredictiveExegesisService()

  async build(
    reference: string,
    options: BuildCommentaryContextOptions = {},
  ): Promise<CommentaryContextEnvelope> {
    const parsed = parseVerseReference(reference)
    if (!parsed) {
      throw new Error(`Unable to parse verse reference: ${reference}`)
    }

    const scope: CommentaryScope =
      options.scope ?? (parsed.endVerse && parsed.endVerse !== parsed.verse ? 'pericope' : 'verse')

    const verseRefs = this.expandReferences(parsed)
    const versePromises = verseRefs.map((ref) => this.bible.getVerse(ref))
    const verseResults = await Promise.all(versePromises)

    const verses = verseResults
      .map((item, index) => {
        if (!isUsableVerse(item)) {
          logger.warn(`Missing verse text for ${verseRefs[index]}`)
          return null
        }
        return { reference: verseRefs[index], text: item.text }
      })
      .filter((item): item is { reference: string; text: string } => Boolean(item))

    const passageText = verses.map((item) => item.text).join(' ')
    const canonicalReference = parsed.formatted

    const originalLanguage =
      options.originalLanguage ??
      (await this.bible.getOriginalLanguageData(canonicalReference).catch((error) => {
        logger.warn(`Failed to load original language data for ${canonicalReference}`, error)
        return []
      }))

    const lexicalHighlights = this.buildLexicalHighlights(originalLanguage)

    const crossReferences =
      options.crossReferences ??
      (await this.bible.getCrossReferences(canonicalReference).catch((error) => {
        logger.warn(`Failed to load cross references for ${canonicalReference}`, error)
        return []
      }))

    const predictiveInsights =
      options.includePredictive === false
        ? null
        : await this.predictive
            .analyze(canonicalReference, {
              originalLanguage,
              crossReferences,
            })
            .catch((error) => {
              logger.warn('Predictive exegesis failed for commentary context', error)
              return null
            })

    const conceptTerm =
      options.conceptTerm ??
      this.deriveConceptTerm(predictiveInsights, lexicalHighlights) ??
      lexicalHighlights[0]?.word ??
      null

    const conceptMap =
      options.includeConceptMap === false || !conceptTerm
        ? null
        : await buildConceptMap(conceptTerm).catch((error) => {
            logger.warn(`Concept map generation failed for term "${conceptTerm}"`, error)
            return null
          })

    const culturalInsights =
      options.includeCultural === false
        ? []
        : await this.detectCulturalInsights(originalLanguage)

    const authorProfile =
      options.includeAuthorProfile === false
        ? null
        : await this.fetchAuthorProfile(parsed.book)

    const enhancedContext = await enhancedAIV
      .buildComprehensiveContext(
        canonicalReference,
        parsed.book,
        authorProfile?.displayName || authorProfile?.author,
      )
      .catch((error) => {
        logger.warn('Failed to build enhanced commentary context', error)
        return null
      })

    const historicalContext = enhancedContext?.temporal ?? null
    const politicalContext = enhancedContext?.political ?? null

    const metadata = {
      languagesCovered: Array.from(
        new Set(originalLanguage.map((word) => word.originalLanguage)),
      ),
      lexicalHighlightCount: lexicalHighlights.length,
      crossReferenceCount: crossReferences.length,
      conceptTerm: conceptTerm ?? null,
      predictiveConfidence: predictiveInsights?.overallConfidence ?? null,
    }

    const context: CommentaryContext = {
      reference: canonicalReference,
      scope,
      passageText,
      verses,
      originalLanguage,
      lexicalHighlights,
      predictiveInsights,
      conceptFocus: conceptTerm
        ? {
            term: conceptTerm,
            map: conceptMap,
          }
        : undefined,
      crossReferences,
      authorProfile,
      culturalInsights,
      historicalContext,
      politicalContext,
      metadata,
    }

    const sources: CommentaryContextSources = {
      originalLanguage,
      predictiveInsights,
      conceptMap: conceptMap ?? undefined,
      authorProfile: authorProfile ?? undefined,
      culturalConcepts: culturalInsights,
      crossReferences,
      lexicalHighlights,
    }

    const hashPayload = {
      reference: canonicalReference,
      scope,
      originalLanguage,
      predictiveInsights,
      conceptMap,
      authorProfile,
      culturalInsights,
      crossReferences,
      metadata,
    }
    const hash = createHash('sha256').update(JSON.stringify(hashPayload)).digest('hex')

    return {
      hash,
      generatedAt: new Date().toISOString(),
      context,
      sources,
    }
  }

  private expandReferences(parsed: ReturnType<typeof parseVerseReference>): string[] {
    if (!parsed) return []
    const endVerse = parsed.endVerse ?? parsed.verse
    if (endVerse <= parsed.verse) {
      return [parsed.formatted]
    }
    const references: string[] = []
    for (let verse = parsed.verse; verse <= endVerse; verse++) {
      references.push(`${parsed.book} ${parsed.chapter}:${verse}`)
    }
    return references
  }

  private buildLexicalHighlights(words: OriginalLanguageWord[]): LexicalHighlight[] {
    if (!Array.isArray(words) || words.length === 0) {
      return []
    }

    const map = new Map<string, LexicalHighlight>()

    words.forEach((entry) => {
      if (!entry || typeof entry !== 'object') {
        return
      }

      const strongs =
        typeof entry.strongsNumber === 'string' ? entry.strongsNumber : undefined
      const key =
        strongs ??
        `${entry.originalLanguage}:${entry.word || entry.lemma || 'unknown'}:${entry.transliteration || ''}`

      const semanticDomains = Array.isArray(entry.semanticDomains)
        ? entry.semanticDomains.filter(Boolean)
        : []
      const clauseDomains = Array.isArray(entry.bhsaClauseDomains)
        ? entry.bhsaClauseDomains.filter(Boolean)
        : []

      const existing = map.get(key)
      if (!existing) {
        map.set(key, {
          key,
          word: entry.word || entry.lemma || '—',
          lemma: entry.lemma || entry.word || null,
          transliteration: entry.transliteration || null,
          strongsNumber: strongs || null,
          language: entry.originalLanguage,
          definition: entry.definition || null,
          semanticDomains,
          clauseDomains,
          frequency: typeof entry.frequency === 'number' ? entry.frequency : undefined,
          contextWindow: entry.contextWindow || null,
        })
      } else {
        existing.semanticDomains = this.mergeUnique(existing.semanticDomains, semanticDomains)
        existing.clauseDomains = this.mergeUnique(existing.clauseDomains, clauseDomains)
        if (!existing.definition && entry.definition) {
          existing.definition = entry.definition
        }
        if (typeof entry.frequency === 'number') {
          existing.frequency = Math.max(existing.frequency ?? 0, entry.frequency)
        }
        if (!existing.contextWindow && entry.contextWindow) {
          existing.contextWindow = entry.contextWindow
        }
      }
    })

    return Array.from(map.values()).slice(0, 12)
  }

  private mergeUnique(base: string[], additions: string[]): string[] {
    const set = new Set(base)
    additions.forEach((item) => {
      if (item) {
        set.add(item)
      }
    })
    return Array.from(set)
  }

  private deriveConceptTerm(
    predictiveInsights: PredictiveExegesisResult | null,
    lexicalHighlights: LexicalHighlight[],
  ): string | null {
    if (predictiveInsights?.focusAreas?.length) {
      const label = predictiveInsights.focusAreas[0]?.label
      if (label && label.trim().length >= 3) {
        return label.trim()
      }
    }

    const domainCandidate = lexicalHighlights.find(
      (highlight) => highlight.semanticDomains && highlight.semanticDomains.length > 0,
    )
    if (domainCandidate?.semanticDomains?.[0]) {
      return domainCandidate.semanticDomains[0]
    }

    const first = lexicalHighlights[0]
    if (first?.lemma) {
      return first.lemma
    }

    return null
  }

  private async detectCulturalInsights(
    originalLanguage: OriginalLanguageWord[],
  ): Promise<CulturalConceptHit[]> {
    if (!Array.isArray(originalLanguage) || originalLanguage.length === 0) {
      return []
    }

    try {
      const concepts = await enhancedAIV.detectCulturalConcepts(
        originalLanguage.map((word) => ({
          lemma: word.lemma,
          form: word.word,
          transliteration: word.transliteration,
        })) as any[],
      )

      return (concepts || []).map((item: any) => ({
        concept: item?.concept ?? 'Unknown',
        indicators: Array.isArray(item?.indicators_found) ? item.indicators_found : [],
        mapping: item?.mapping ?? null,
      }))
    } catch (error) {
      logger.warn('Failed to detect cultural concepts for commentary context', error)
      return []
    }
  }

  private async fetchAuthorProfile(book: string): Promise<CommentaryAuthorProfile | null> {
    if (!book) {
      return null
    }

    const definition = getAuthorByBook(book)
    if (!definition) {
      return null
    }

    try {
      const { data, error } = await supabase.rpc('get_authorial_fingerprints', {
        book_list: definition.books,
      })

      if (error) {
        logger.warn('Authorial fingerprint RPC failed', error)
        return null
      }

      const rows = this.normalizeFingerprintRows(data ?? [])
      const perBook = rows.filter((row) => row.book !== '__combined__')
      const summary = this.aggregateRows(perBook)
      const byLanguage = this.buildLanguageSummaries(perBook)

      return {
        author: definition.author,
        displayName: definition.displayName,
        books: definition.books,
        era: definition.era,
        tradition: definition.tradition,
        summary,
        byLanguage,
      }
    } catch (error) {
      logger.warn(`Failed to fetch authorial profile for ${book}`, error)
      return null
    }
  }

  private normalizeFingerprintRows(rows: any[]): FingerprintRow[] {
    return (rows || []).map((row) => ({
      book: row.book,
      language: row.language,
      metrics: {
        tokenCount: Number(row.metrics?.tokenCount ?? 0),
        uniqueLemmas: Number(row.metrics?.uniqueLemmas ?? 0),
        hapaxCount: Number(row.metrics?.hapaxCount ?? 0),
        lexicalDensity: Number(row.metrics?.lexicalDensity ?? 0),
        averageSignificance: Number(row.metrics?.averageSignificance ?? 0),
        clauseDomainDistribution: row.metrics?.clauseDomainDistribution || {},
        phraseFunctions: row.metrics?.phraseFunctions || [],
        contextTags: row.metrics?.contextTags || [],
        morphCodes: row.metrics?.morphCodes || [],
      },
    }))
  }

  private aggregateRows(rows: FingerprintRow[]) {
    if (!rows.length) {
      return {}
    }

    let tokenCount = 0
    let uniqueLemmas = 0
    let hapaxCount = 0
    let lexicalDensitySum = 0
    let averageSignificanceSum = 0
    const clauseDomainCounter = new Map<string, number>()
    const phraseFunctionCounter = new Map<string, number>()
    const contextTagCounter = new Map<string, number>()
    const morphCodeCounter = new Map<string, number>()

    rows.forEach((row) => {
      const metrics = row.metrics || {}
      tokenCount += metrics.tokenCount ?? 0
      uniqueLemmas += metrics.uniqueLemmas ?? 0
      hapaxCount += metrics.hapaxCount ?? 0
      lexicalDensitySum += metrics.lexicalDensity ?? 0
      averageSignificanceSum += metrics.averageSignificance ?? 0

      const clauseDist = metrics.clauseDomainDistribution || {}
      Object.entries(clauseDist).forEach(([domain, count]) => {
        clauseDomainCounter.set(domain, (clauseDomainCounter.get(domain) || 0) + (count as number))
      })

      if (Array.isArray(metrics.phraseFunctions)) {
        metrics.phraseFunctions.forEach((fn) => {
          phraseFunctionCounter.set(fn, (phraseFunctionCounter.get(fn) || 0) + 1)
        })
      }

      if (Array.isArray(metrics.contextTags)) {
        metrics.contextTags.forEach((tag) => {
          contextTagCounter.set(tag, (contextTagCounter.get(tag) || 0) + 1)
        })
      }

      if (Array.isArray(metrics.morphCodes)) {
        metrics.morphCodes.forEach((code) => {
          morphCodeCounter.set(code, (morphCodeCounter.get(code) || 0) + 1)
        })
      }
    })

    const rowCount = rows.length || 1
    const lexicalDensity = rowCount === 0 ? 0 : Number((lexicalDensitySum / rowCount).toFixed(4))
    const averageSignificance =
      rowCount === 0 ? 0 : Number((averageSignificanceSum / rowCount).toFixed(4))

    const topClauseDomains = [...clauseDomainCounter.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([domain]) => domain)

    const topPhraseFunctions = [...phraseFunctionCounter.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([fn]) => fn)

    const topContextTags = [...contextTagCounter.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([tag]) => tag)

    const topMorphCodes = [...morphCodeCounter.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([code]) => code)

    return {
      tokenCount,
      uniqueLemmas,
      hapaxCount,
      lexicalDensity,
      averageSignificance,
      topClauseDomains,
      topPhraseFunctions,
      topContextTags,
      topMorphCodes,
    }
  }

  private buildLanguageSummaries(rows: FingerprintRow[]) {
    const grouped = rows.reduce<Record<string, FingerprintRow[]>>((acc, row) => {
      if (!acc[row.language]) {
        acc[row.language] = []
      }
      acc[row.language].push(row)
      return acc
    }, {})

    return Object.fromEntries(
      Object.entries(grouped).map(([language, languageRows]) => [
        language,
        this.aggregateRows(languageRows),
      ]),
    )
  }
}

