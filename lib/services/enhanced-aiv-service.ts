/**
 * Enhanced AIV Translation Service
 * 
 * Multi-dimensional, context-aware translation with:
 * - Historical intelligence
 * - Political context awareness
 * - Cultural concept mapping
 * - Temporal translation layers
 */

import { createClient } from '@supabase/supabase-js'
import { logger } from '@/lib/logger'
import type { TranslationContext as FlatPassageContext } from './context-aware-aiv'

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

/**
 * Period names this service uses that `historical_contexts` stores under a
 * different label. The table is the authority for prose; the map's names stay
 * as they are because `semantic_evolution.time_period` is keyed off them.
 */
const HISTORICAL_PERIOD_ALIASES: Record<string, string[]> = {
  'Babylonian Exile Administration': ['Exilic Period'],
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

/** The columns of `historical_contexts` this service reads. */
export interface HistoricalContextRow {
  time_period: string
  geographic_region: string | null
  /** The prose the prompt prints as `Cultural Moment`. */
  description: string | null
}

/**
 * One word's temporal layer, with the provenance of the value.
 *
 * `source: 'lexicon'` means no stored row answered and `meaning` is the base
 * definition. That is a fallback, not a temporal meaning, so the prompt
 * renderer does not print it again.
 */
export interface CollectedTemporalMeaning {
  meaning: string
  source: 'evolution' | 'political' | 'lexicon'
  period?: string
  note?: string
}

/** The enhanced context as data, ready for `lib/aiv/prompt.ts`. */
export interface CollectedEnhancedContext {
  historical?: TranslationContext['temporal']
  authorial?: TranslationContext['authorial']
  political?: TranslationContext['political']
  culturalConcepts: Array<{
    concept: string
    ancient_definition?: string
    modern_bridge?: string
    translation_note?: string
  }>
  temporalMeanings: CollectedTemporalMeaning[]
  passage: {
    book?: string
    author?: string
    date?: string
    genre?: string
    audience?: string
  }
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

  /**
   * The period label for a book/date, or null when neither identifies one.
   *
   * The old fallback was the literal string `Early Roman Empire`, returned for
   * every book the map did not name. Genesis, Exodus, the Psalms, the wisdom
   * books and most of the prophets are not early-Roman: the prompt told the
   * model a false period, and `- Period: Early Roman Empire` for Genesis 1:1 was
   * that fallback, not a fact. A period is now returned only when the book map
   * or the supplied date actually settles it; otherwise the historical section
   * is omitted (`lib/aiv/prompt.ts` prints nothing rather than a placeholder).
   */
  private resolveHistoricalPeriod(book?: string | null, date?: string): string | null {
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

    return null
  }

  /**
   * One `historical_contexts` row for a period.
   *
   * This used to call the `get_historical_context` RPC, whose declared return
   * type omits `description` even though the column exists on the table. That is
   * why `Cultural Moment` read `Unknown` on every prompt: the value was never
   * returned. The table also carries the row's `political_context` and
   * `cultural_norms`, which this path has never used; they stay unread here
   * rather than being silently folded into prose.
   */
  async getHistoricalContext(period: string): Promise<HistoricalContextRow | null> {
    try {
      // `BOOK_PERIOD_MAP` and `historical_contexts` name four of the fifteen
      // periods differently (`Babylonian Exile Administration` in the map, the
      // table's own label below). Only the table's label can be looked up, so
      // the map's name is translated here rather than renamed: the map's value
      // also keys `semantic_evolution.time_period`, and that column is a
      // separate vocabulary.
      const candidates = [period, ...(HISTORICAL_PERIOD_ALIASES[period] ?? [])]
      const { data, error } = await this.supabase
        .from('historical_contexts')
        .select('time_period, geographic_region, description')
        .in('time_period', candidates)
        .limit(1)

      if (error) {
        logger.warn('Error getting historical context:', error)
        return null
      }

      return data && data.length > 0 ? (data[0] as HistoricalContextRow) : null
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

    // Get historical context. `historicalPeriod === null` means the book and the
    // date between them do not identify a period, so no historical section is
    // emitted at all (see `resolveHistoricalPeriod`).
    const historicalContext = historicalPeriod
      ? await this.getHistoricalContext(historicalPeriod)
      : null
    if (historicalPeriod) {
      context.temporal = {
        // `date` is absent on a request that supplies no context, and the
        // renderer omits the line rather than printing `Unknown`.
        ...(date ? { writing_date: date } : {}),
        historical_period: historicalPeriod,
        // The real prose this time: `description` exists on the table but the
        // RPC this path used to call never returned it.
        cultural_moment: historicalContext?.description ?? '',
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

    const politicalContext = historicalPeriod
      ? await this.getPoliticalContext(historicalPeriod, numericYear)
      : null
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
   * Apply temporal translation layer.
   *
   * `source` says whether a stored row answered (a diachronic meaning from
   * `semantic_evolution` or a shift from `political_semantics`) or whether the
   * function fell back to the lexicon. The fallback is *not* a temporal
   * meaning — it is the definition the prompt already prints — and the renderer
   * uses this field to avoid printing it a second time under that heading.
   */
  async applyTemporalTranslation(
    word: any,
    context: TranslationContext
  ): Promise<{
    meaning: string
    temporal_note?: string
    source: 'evolution' | 'political' | 'lexicon'
    period?: string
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
          source: 'evolution',
          period,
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
          source: 'political',
          period,
        }
      }
    }

    // Default: use base definition
    return {
      meaning: word.definition,
      source: 'lexicon',
      period,
    }
  }

  /**
   * Collect the enhanced context as data instead of a prompt string.
   *
   * This used to return `=== ENHANCED CONTEXTUAL INTELLIGENCE ===` text with a
   * `**Temporal Word Meanings:**` block that printed each definition again.
   * The structured shape lets `lib/aiv/prompt.ts` print the historical,
   * authorial, political and cultural sections once and fold each word's
   * *stored* temporal meaning into its single lexicon entry.
   *
   * The structured context (temporal/authorial/political) and the flat passage
   * context (book/date/genre/audience) are different shapes that share field
   * names, so they are passed separately instead of being spread into one
   * object: `audience` is a string in `FlatPassageContext` and an object here.
   */
  async collectEnhancedContext(
    words: any[],
    passageContext: TranslationContext,
    flatContext: FlatPassageContext = {}
  ): Promise<CollectedEnhancedContext> {
    const culturalConcepts = await this.detectCulturalConcepts(words)

    const temporalMeanings: CollectedTemporalMeaning[] = []
    for (const word of words.slice(0, 10)) {
      const temporal = await this.applyTemporalTranslation(word, passageContext)
      temporalMeanings.push({
        meaning: temporal.meaning,
        source: temporal.source,
        period: temporal.period,
        note: temporal.temporal_note,
      })
    }

    return {
      historical: passageContext.temporal,
      authorial: passageContext.authorial,
      political: passageContext.political,
      culturalConcepts: culturalConcepts.map(concept => ({
        concept: String(concept.concept ?? ''),
        ancient_definition: concept.mapping?.ancient_definition,
        modern_bridge: concept.mapping?.modern_bridge,
        translation_note: concept.mapping?.translation_note,
      })),
      temporalMeanings,
      passage: {
        book: flatContext.book,
        author: flatContext.author ?? passageContext.authorial?.author,
        date: flatContext.date ?? passageContext.temporal?.writing_date,
        genre: flatContext.genre ?? passageContext.literary?.genre,
        audience: flatContext.audience,
      },
    }
  }
}

export const enhancedAIV = new EnhancedAIVService()

