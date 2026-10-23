/**
 * Enhanced AIV Translation Service
 * 
 * Multi-dimensional, context-aware translation with:
 * - Historical intelligence
 * - Political context awareness
 * - Cultural concept mapping
 * - Temporal translation layers
 * - Confidence scoring
 */

import { createClient } from '@supabase/supabase-js'
import { logger } from '@/lib/logger'
import { contextAwareAIV, type TranslationContext as FlatPassageContext } from './context-aware-aiv'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseKey =
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

const BOOK_PERIOD_MAP: Record<string, string> = {
  // Pre-exilic prophets during Assyrian pressure
  isaiah: 'Neo-Assyrian Crisis',
  micah: 'Neo-Assyrian Crisis',
  hosea: 'Neo-Assyrian Crisis',
  amos: 'Neo-Assyrian Crisis',
  nahum: 'Neo-Assyrian Crisis',
  jonah: 'Neo-Assyrian Crisis',
  // Exilic voices
  daniel: 'Babylonian Exile Administration',
  ezekiel: 'Babylonian Exile Administration',
  lamentations: 'Babylonian Exile Administration',
  obadiah: 'Babylonian Exile Administration',
  // Post-exilic restoration
  haggai: 'Post-Exilic Restoration',
  zechariah: 'Post-Exilic Restoration',
  malachi: 'Post-Exilic Restoration',
  ezra: 'Post-Exilic Restoration',
  nehemiah: 'Post-Exilic Restoration',
  // Diaspora synagogue matrix (Acts + most epistles)
  acts: 'Diaspora Synagogue Networks',
  romans: 'Diaspora Synagogue Networks',
  '1corinthians': 'Diaspora Synagogue Networks',
  '2corinthians': 'Diaspora Synagogue Networks',
  galatians: 'Diaspora Synagogue Networks',
  ephesians: 'Diaspora Synagogue Networks',
  philippians: 'Diaspora Synagogue Networks',
  colossians: 'Diaspora Synagogue Networks',
  '1thessalonians': 'Diaspora Synagogue Networks',
  '2thessalonians': 'Diaspora Synagogue Networks',
  hebrews: 'Diaspora Synagogue Networks',
  james: 'Diaspora Synagogue Networks',
  '1peter': 'Diaspora Synagogue Networks',
  '2peter': 'Diaspora Synagogue Networks',
  jude: 'Diaspora Synagogue Networks',
  revelation: 'Diaspora Synagogue Networks',
  // Household-code heavy epistles
  '1timothy': 'Greco-Roman Household Codes',
  '2timothy': 'Greco-Roman Household Codes',
  titus: 'Greco-Roman Household Codes',
  philemon: 'Greco-Roman Household Codes',
}

export interface TranslationContext {
  temporal?: {
    writing_date?: string
    historical_period?: string
    cultural_moment?: string
  }
  authorial?: {
    author?: string
    education?: string
    rhetorical_style?: string
    theological_concerns?: string[]
  }
  audience?: {
    location?: string
    demographics?: string
    known_issues?: string[]
  }
  literary?: {
    genre?: string
    rhetorical_unit?: string
    immediate_context?: string
  }
  political?: {
    ruling_power?: string
    local_governance?: any
    religious_tensions?: any
  }
}

interface ConfidenceFactors {
  lexical_clarity: number
  contextual_alignment: number
  scholarly_consensus: number
  semantic_precision: number
  translational_precedent: number
}

export class EnhancedAIVService {
  private supabase = createClient(supabaseUrl, supabaseKey)

  private normalizeBook(book?: string): string | null {
    if (!book) return null
    return book
      .toLowerCase()
      .replace(/\s+/g, '')
      .replace(/[^a-z0-9]/g, '')
  }

  private resolveHistoricalPeriod(book?: string | null, date?: string): string {
    const normalized = this.normalizeBook(book || undefined)
    if (normalized && BOOK_PERIOD_MAP[normalized]) {
      return BOOK_PERIOD_MAP[normalized]
    }

    if (date) {
      const num = parseInt(date.replace(/[^\d-]/g, ''), 10)
      if (!isNaN(num)) {
        if (num <= -700) return 'Neo-Assyrian Crisis'
        if (num <= -500) return 'Babylonian Exile Administration'
        if (num <= -300) return 'Post-Exilic Restoration'
        if (num <= -50) return 'Hasmonean and Herodian Transition'
        if (num <= 100) return '1st Century Palestine'
        return 'Early Church Expansion'
      }
    }

    // NT narrative default
    if (normalized && ['matthew', 'mark', 'luke', 'john'].includes(normalized)) {
      return '1st Century Palestine'
    }

    return 'Early Roman Empire'
  }

  /**
   * Get historical context for a time period
   */
  async getHistoricalContext(period: string): Promise<any> {
    try {
      const { data } = await this.supabase
        .rpc('get_historical_context', { period })

      if (data && data.length > 0) {
        return data[0]
      }

      // Fallback: return basic structure
      return {
        time_period: period,
        political_context: {},
        cultural_norms: {},
        economic_factors: {},
        religious_background: {},
      }
    } catch (error) {
      logger.warn('Error getting historical context:', error)
      return null
    }
  }

  /**
   * Get author profile
   */
  async getAuthorProfile(authorName: string): Promise<any> {
    try {
      const { data } = await this.supabase
        .rpc('get_author_profile', { p_author_name: authorName })

      if (data && data.length > 0) {
        return data[0]
      }

      return null
    } catch (error) {
      logger.warn('Error getting author profile:', error)
      return null
    }
  }

  /**
   * Get political context for a period
   */
  async getPoliticalContext(period: string, date?: number): Promise<any> {
    try {
      let query = this.supabase
        .from('political_contexts')
        .select('*')
        .eq('period', period)

      if (date) {
        query = query
          .lte('date_range_start', date)
          .gte('date_range_end', date)
      }

      const { data } = await query.limit(1)

      if (data && data.length > 0) {
        return data[0]
      }

      return null
    } catch (error) {
      logger.warn('Error getting political context:', error)
      return null
    }
  }

  /**
   * Get political semantics for a word
   */
  async getPoliticalSemantics(strongsNumber: string, politicalContextId?: string): Promise<any[]> {
    try {
      let query = this.supabase
        .from('political_semantics')
        .select('*, political_contexts(*)')
        .eq('strongs_number', strongsNumber)

      if (politicalContextId) {
        query = query.eq('political_context_id', politicalContextId)
      }

      const { data } = await query.order('confidence_score', { ascending: false })

      return data || []
    } catch (error) {
      logger.warn('Error getting political semantics:', error)
      return []
    }
  }

  /**
   * Get cultural concept mapping
   */
  async getCulturalConceptMapping(concept: string): Promise<any> {
    try {
      const { data } = await this.supabase
        .from('cultural_concept_mappings')
        .select('*')
        .eq('ancient_concept', concept)
        .single()

      return data
    } catch (error) {
      logger.warn('Error getting cultural concept mapping:', error)
      return null
    }
  }

  /**
   * Detect cultural concepts in text
   */
  async detectCulturalConcepts(words: any[]): Promise<any[]> {
    try {
      // Get all cultural concepts
      const { data: concepts } = await this.supabase
        .from('cultural_concept_mappings')
        .select('ancient_concept, key_indicators')

      if (!concepts || concepts.length === 0) {
        return []
      }

      const detected: any[] = []
      const wordTexts = words.map(w => (w.lemma || w.form || '').toLowerCase())

      for (const concept of concepts) {
        if (!concept.key_indicators || !Array.isArray(concept.key_indicators)) {
          continue
        }

        // Check if any key indicators appear in the text
        const matches = concept.key_indicators.filter((indicator: string) =>
          wordTexts.some(text => text.includes(indicator.toLowerCase()))
        )

        if (matches.length > 0) {
          const mapping = await this.getCulturalConceptMapping(concept.ancient_concept)
          if (mapping) {
            detected.push({
              concept: concept.ancient_concept,
              mapping,
              indicators_found: matches,
            })
          }
        }
      }

      return detected
    } catch (error) {
      logger.warn('Error detecting cultural concepts:', error)
      return []
    }
  }

  /**
   * Build comprehensive translation context
   */
  async buildComprehensiveContext(
    passage: string,
    book: string,
    author?: string,
    date?: string
  ): Promise<TranslationContext> {
    const context: TranslationContext = {}

    const historicalPeriod = this.resolveHistoricalPeriod(book, date)

    // Get historical context
    const historicalContext = await this.getHistoricalContext(historicalPeriod)
    if (historicalContext) {
      context.temporal = {
        writing_date: date,
        historical_period: historicalPeriod,
        cultural_moment: historicalContext.description || '',
      }
    }

    // Get author profile
    if (author) {
      const authorProfile = await this.getAuthorProfile(author)
      if (authorProfile) {
        context.authorial = {
          author: authorProfile.author_name,
          education: authorProfile.education_background,
          rhetorical_style: authorProfile.linguistic_style?.style || '',
          theological_concerns: authorProfile.theological_concerns || [],
        }
      }
    }

    // Get political context
    let numericYear: number | undefined = undefined
    if (date) {
      const parsed = parseInt(date.replace(/[^\d-]/g, ''), 10)
      numericYear = isNaN(parsed) ? undefined : parsed
    }

    const politicalContext = await this.getPoliticalContext(historicalPeriod, numericYear)
    if (politicalContext) {
      context.political = {
        ruling_power: politicalContext.ruling_power,
        local_governance: politicalContext.local_governance,
        religious_tensions: politicalContext.religious_tensions,
      }
    }

    return context
  }

  /**
   * Calculate translation confidence
   */
  async calculateConfidence(
    translation: string,
    words: any[],
    context: TranslationContext
  ): Promise<{
    overall: number
    factors: ConfidenceFactors
    breakdown: any
  }> {
    const factors: ConfidenceFactors = {
      lexical_clarity: 0.5,
      contextual_alignment: 0.5,
      scholarly_consensus: 0.5,
      semantic_precision: 0.5,
      translational_precedent: 0.5,
    }

    // 1. Lexical Clarity (word frequency and definition clarity)
    const avgFrequency = words.reduce((sum, w) => sum + (w.frequency || 0), 0) / words.length
    const hasDefinitions = words.filter(w => w.definition && w.definition.length > 0).length / words.length
    factors.lexical_clarity = Math.min(1.0, (avgFrequency / 100) * 0.5 + hasDefinitions * 0.5)

    // 2. Contextual Alignment (historical/cultural fit)
    let contextualScore = 0.5
    if (context.temporal && context.authorial) {
      contextualScore = 0.7 // Good context available
    }
    if (context.political) {
      contextualScore = Math.min(1.0, contextualScore + 0.1)
    }
    factors.contextual_alignment = contextualScore

    // 3. Scholarly Consensus (check translation memory)
    try {
      const { data: memory } = await this.supabase
        .from('translation_memory')
        .select('average_rating, usage_count')
        .limit(10)

      if (memory && memory.length > 0) {
        const avgRating = memory.reduce((sum, m) => sum + (m.average_rating || 0), 0) / memory.length
        factors.scholarly_consensus = Math.min(1.0, avgRating / 5.0)
      }
    } catch (error) {
      // Ignore
    }

    // 4. Semantic Precision (semantic domain specificity)
    const hasSemanticDomains = words.filter(w => 
      w.semanticDomains && w.semanticDomains.length > 0
    ).length / words.length
    factors.semantic_precision = hasSemanticDomains

    // 5. Translational Precedent (previous quality translations)
    try {
      const { data: precedents } = await this.supabase
        .from('translation_memory')
        .select('confidence_score')
        .order('confidence_score', { ascending: false })
        .limit(5)

      if (precedents && precedents.length > 0) {
        const avgPrecedent = precedents.reduce((sum, p) => sum + (p.confidence_score || 0), 0) / precedents.length
        factors.translational_precedent = avgPrecedent
      }
    } catch (error) {
      // Ignore
    }

    // Weighted sum
    const weights = {
      lexical_clarity: 0.25,
      contextual_alignment: 0.30,
      scholarly_consensus: 0.20,
      semantic_precision: 0.15,
      translational_precedent: 0.10,
    }

    const overall = 
      factors.lexical_clarity * weights.lexical_clarity +
      factors.contextual_alignment * weights.contextual_alignment +
      factors.scholarly_consensus * weights.scholarly_consensus +
      factors.semantic_precision * weights.semantic_precision +
      factors.translational_precedent * weights.translational_precedent

    return {
      overall: Math.round(overall * 100) / 100,
      factors,
      breakdown: {
        weights,
        calculation: 'weighted_sum',
      },
    }
  }

  /**
   * Apply temporal translation layer
   */
  async applyTemporalTranslation(
    word: any,
    context: TranslationContext
  ): Promise<{
    meaning: string
    temporal_note?: string
  }> {
    const period = context.temporal?.historical_period || '1st Century Palestine'

    // Check for semantic evolution
    try {
      const { data: evolution } = await this.supabase
        .from('semantic_evolution')
        .select('*')
        .eq('strongs_number', word.strongsNumber)
        .eq('time_period', period.toLowerCase().replace(/\s+/g, '_'))
        .single()

      if (evolution) {
        return {
          meaning: evolution.dominant_meaning || word.definition,
          temporal_note: `Temporal meaning for ${period}`,
        }
      }
    } catch (error) {
      // Ignore
    }

    // Check for political semantics
    if (context.political) {
      const politicalSemantics = await this.getPoliticalSemantics(word.strongsNumber)
      if (politicalSemantics.length > 0) {
        const best = politicalSemantics[0]
        return {
          meaning: best.affected_meaning || word.definition,
          temporal_note: `Political context: ${best.semantic_shift_description}`,
        }
      }
    }

    // Default: use base definition
    return {
      meaning: word.definition,
    }
  }

  /**
   * Build enhanced translation context for AI
   *
   * The structured context (temporal/authorial/political) and the flat passage
   * context (book/date/genre/audience) are different shapes that share field
   * names, so they are passed separately instead of being spread into one
   * object: `audience` is a string in `FlatPassageContext` and an object here.
   */
  async buildEnhancedContext(
    words: any[],
    passageContext: TranslationContext,
    flatContext: FlatPassageContext = {}
  ): Promise<string> {
    let context = '\n\n=== ENHANCED CONTEXTUAL INTELLIGENCE ===\n\n'

    // 1. Historical Context
    if (passageContext.temporal) {
      context += `**Historical Context:**\n`
      context += `- Period: ${passageContext.temporal.historical_period}\n`
      context += `- Writing Date: ${passageContext.temporal.writing_date || 'Unknown'}\n`
      context += `- Cultural Moment: ${passageContext.temporal.cultural_moment || 'Unknown'}\n`
      context += '\n'
    }

    // 2. Authorial Context
    if (passageContext.authorial) {
      context += `**Authorial Context:**\n`
      context += `- Author: ${passageContext.authorial.author}\n`
      if (passageContext.authorial.education) {
        context += `- Education: ${passageContext.authorial.education}\n`
      }
      if (passageContext.authorial.rhetorical_style) {
        context += `- Rhetorical Style: ${passageContext.authorial.rhetorical_style}\n`
      }
      if (passageContext.authorial.theological_concerns && passageContext.authorial.theological_concerns.length > 0) {
        context += `- Theological Concerns: ${passageContext.authorial.theological_concerns.join(', ')}\n`
      }
      context += '\n'
    }

    // 3. Political Context
    if (passageContext.political) {
      context += `**Political Context:**\n`
      context += `- Ruling Power: ${passageContext.political.ruling_power || 'Unknown'}\n`
      if (passageContext.political.religious_tensions) {
        context += `- Religious Tensions: Present\n`
      }
      context += '\n'
    }

    // 4. Cultural Concepts
    const culturalConcepts = await this.detectCulturalConcepts(words)
    if (culturalConcepts.length > 0) {
      context += `**Cultural Concepts Detected:**\n`
      for (const concept of culturalConcepts) {
        context += `- ${concept.concept}: ${concept.mapping?.ancient_definition || 'N/A'}\n`
        context += `  Modern Bridge: ${concept.mapping?.modern_bridge || 'N/A'}\n`
        context += `  Translation Note: ${concept.mapping?.translation_note || 'N/A'}\n`
      }
      context += '\n'
    }

    // 5. Temporal Word Meanings
    context += `**Temporal Word Meanings:**\n`
    for (const word of words.slice(0, 10)) {
      const temporal = await this.applyTemporalTranslation(word, passageContext)
      context += `- ${word.lemma} (${word.strongsNumber}): ${temporal.meaning}\n`
      if (temporal.temporal_note) {
        context += `  Note: ${temporal.temporal_note}\n`
      }
    }
    context += '\n'

    // 6. Semantic Domain Analysis (from context-aware service)
    const semanticContext = await contextAwareAIV.buildTranslationContext(words, {
      ...flatContext,
      author: flatContext.author ?? passageContext.authorial?.author,
      date: flatContext.date ?? passageContext.temporal?.writing_date,
      genre: flatContext.genre ?? passageContext.literary?.genre,
    })
    context += semanticContext

    return context
  }
}

export const enhancedAIV = new EnhancedAIVService()

