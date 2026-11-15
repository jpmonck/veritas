/**
 * Context-Aware AIV Translation Service
 * 
 * Uses semantic domains, temporal intelligence, and contextual understanding
 * to generate dynamic, contextually faithful translations
 */

import { createClient } from '@supabase/supabase-js'
import { logger } from '@/lib/logger'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

/**
 * The flat, prompt-oriented passage context this service reasons about
 * (`audience` is a plain string here). `EnhancedAIVService` models the same
 * information as nested temporal/authorial/political sections under the same
 * type name; the two are distinct and are joined explicitly by callers.
 */
export interface TranslationContext {
  book?: string
  author?: string
  date?: string
  audience?: string
  // Free-form: this record is interpolated into prompts and forwarded to the
  // contextual-translation RPC, so callers may supply e.g. 'gospel' or a more
  // specific sub-genre. Constraining it to a union here only forced casts.
  genre?: string
  purpose?: string
  passage?: string
  chapter?: number
  verse?: number
}

interface WordContext {
  word: string
  lemma: string
  strongsNumber: string
  definition: string
  semanticDomains: string[]
  partOfSpeech: string
  grammaticalFeatures?: {
    tense?: string
    voice?: string
    mood?: string
    case?: string
    number?: string
    gender?: string
  }
  frequency: number
  position: number
  surroundingWords?: string[]
  contextWindow?: string
  bhsaClauseDomains?: string[]
  bhsaClauseRelations?: string[]
  bhsaPhraseFunctions?: string[]
}

/** A word sense plus where it came from (see `disambiguateWordSense`). */
export interface CollectedWordSense {
  sense: string
  source: 'stored' | 'domain' | 'definition'
}

/** One word's diachronic meanings, as `semantic_evolution` stores them. */
export interface CollectedSemanticEvolution {
  lemma: string
  strongsNumber: string
  periods: Array<{ period: string; meaning: string }>
}

/**
 * Everything the prompt needs to know about a verse's words, as data.
 *
 * `senses` is parallel to the `words` array handed in; the renderer pairs them
 * by index so a word's stored sense cannot drift onto its neighbour.
 */
export interface WordIntelligence {
  semanticDomainsPresent: string[]
  senses: CollectedWordSense[]
  semanticEvolution: CollectedSemanticEvolution[]
  grammaticalFeatures: Array<{ lemma: string; features: string }>
}

export class ContextAwareAIVService {
  private supabase = createClient(supabaseUrl, supabaseKey)

  /**
   * Get contextual translation for a word using translation memory
   */
  async getContextualTranslation(
    strongsNumber: string,
    context: TranslationContext
  ): Promise<{
    translation: string
    confidence: number
    alternatives: string[]
    source: 'memory' | 'lexicon' | 'generated'
  } | null> {
    try {
      // Try translation memory first
      const { data: memory } = await this.supabase
        .rpc('get_contextual_translation', {
          word_strongs: strongsNumber,
          context_params: context,
        })

      if (memory && memory.length > 0) {
        return {
          translation: memory[0].translation,
          confidence: memory[0].confidence || 0.7,
          alternatives: memory[0].alternative_translations || [],
          source: 'memory',
        }
      }

      // Fallback to lexicon definition
      const { data: word } = await this.supabase
        .from('greek_words')
        .select('definition, lemma')
        .eq('strongs_number', strongsNumber)
        .single()

      if (word) {
        return {
          translation: word.definition.split(',')[0].trim(), // First definition
          confidence: 0.5,
          alternatives: [],
          source: 'lexicon',
        }
      }

      return null
    } catch (error) {
      logger.warn('Error getting contextual translation:', error)
      return null
    }
  }

  /**
   * Analyze semantic evolution of a word across time periods
   */
  async getSemanticEvolution(strongsNumber: string): Promise<{
    period: string
    meaning: string
    domains: string[]
    evidence: any
  }[]> {
    try {
      const { data: evolution } = await this.supabase
        .from('semantic_evolution')
        .select('*')
        .eq('strongs_number', strongsNumber)
        .order('period_start', { ascending: true })

      if (!evolution || evolution.length === 0) {
        return []
      }

      return evolution.map((e: any) => ({
        period: e.time_period,
        meaning: e.dominant_meaning,
        domains: e.semantic_domains || [],
        evidence: e.supporting_evidence,
      }))
    } catch (error) {
      logger.warn('Error getting semantic evolution:', error)
      return []
    }
  }

  /**
   * Determine word sense based on context signals.
   *
   * `source` is not cosmetic. Only `stored` names a sense that exists nowhere
   * else in the prompt: a `domain` sense is already one of the word's semantic
   * domains, and a `definition` sense is a prefix of the definition itself. The
   * prompt renderer prints the sense only for `stored`, which is what stops the
   * old triple-printing of the lexicon from coming back one block at a time.
   */
  async disambiguateWordSense(
    word: WordContext,
    context: TranslationContext
  ): Promise<{
    sense: string
    confidence: number
    reasoning: string
    source: 'stored' | 'domain' | 'definition'
  }> {
    try {
      // Check for existing disambiguation
      const { data: existing } = await this.supabase
        .from('word_sense_disambiguation')
        .select('sense, confidence, context_signals')
        .eq('strongs_number', word.strongsNumber)
        .limit(10)

      if (existing && existing.length > 0) {
        // Find best match based on context signals
        // For now, return most confident match
        const best = existing.sort((a: any, b: any) => 
          (b.confidence || 0) - (a.confidence || 0)
        )[0]

        if (best && best.confidence > 0.6) {
          return {
            sense: best.sense,
            confidence: best.confidence,
            reasoning: `Matched existing disambiguation based on context signals`,
            source: 'stored',
          }
        }
      }

      // Use semantic domains to determine sense
      if (word.semanticDomains && word.semanticDomains.length > 0) {
        // Primary semantic domain often indicates the sense
        const primaryDomain = word.semanticDomains[0]
        return {
          sense: primaryDomain,
          confidence: 0.7,
          reasoning: `Determined from primary semantic domain: ${primaryDomain}`,
          source: 'domain',
        }
      }

      // Fallback to first definition
      return {
        sense: word.definition.split(',')[0].trim(),
        confidence: 0.5,
        reasoning: 'Using primary definition from lexicon',
        source: 'definition',
      }
    } catch (error) {
      logger.warn('Error disambiguating word sense:', error)
      return {
        sense: word.definition.split(',')[0].trim(),
        confidence: 0.5,
        reasoning: 'Fallback to lexicon definition',
        source: 'definition',
      }
    }
  }

  /**
   * Collect the per-word intelligence that used to be *rendered* here.
   *
   * This method used to return a `=== CONTEXTUAL INTELLIGENCE ===` string that
   * re-printed every definition a second time under `**Key Words**`. It now
   * returns data, and `lib/aiv/prompt.ts` decides where each field is printed
   * exactly once. Behaviour is otherwise unchanged: the same queries run, the
   * same words are considered, and every distinct value still reaches the
   * prompt.
   */
  async collectWordIntelligence(
    words: WordContext[],
    passageContext: TranslationContext
  ): Promise<WordIntelligence> {
    // Domains are unioned over *all* words, not just the ones the lexicon
    // section prints: that is what the old `Semantic Domains Present` list
    // carried, and dropping it would lose the tail words' domains.
    const allDomains = new Set<string>()
    words.forEach(w => {
      w.semanticDomains?.forEach(d => allDomains.add(d))
    })

    const senses: CollectedWordSense[] = []
    // `word_sense_disambiguation` is keyed on the Strong's number alone, so two
    // occurrences of one word have one answer. Memoising keeps the query count
    // at one per distinct word instead of one per occurrence.
    const senseByStrongs = new Map<string, CollectedWordSense>()
    for (const word of words) {
      const cached = word.strongsNumber ? senseByStrongs.get(word.strongsNumber) : undefined
      if (cached) {
        senses.push(cached)
        continue
      }
      const sense = await this.disambiguateWordSense(word, passageContext)
      const collected = { sense: sense.sense, source: sense.source } as CollectedWordSense
      if (word.strongsNumber) senseByStrongs.set(word.strongsNumber, collected)
      senses.push(collected)
    }

    const semanticEvolution: CollectedSemanticEvolution[] = []
    const uniqueStrongs = [...new Set(words.map(w => w.strongsNumber))]
    for (const strongs of uniqueStrongs.slice(0, 5)) { // Check top 5 words
      const evolution = await this.getSemanticEvolution(strongs)
      if (evolution.length > 0) {
        const word = words.find(w => w.strongsNumber === strongs)
        semanticEvolution.push({
          lemma: word?.lemma ?? '',
          strongsNumber: strongs,
          periods: evolution.map(e => ({ period: e.period, meaning: e.meaning })),
        })
      }
    }

    const grammaticalFeatures: Array<{ lemma: string; features: string }> = []
    if (words.some(w => w.grammaticalFeatures)) {
      words.forEach(w => {
        if (!w.grammaticalFeatures) return
        const features = Object.entries(w.grammaticalFeatures)
          .filter(([_, v]) => v)
          .map(([k, v]) => `${k}: ${v}`)
          .join(', ')
        if (features) grammaticalFeatures.push({ lemma: w.lemma, features })
      })
    }

    return {
      semanticDomainsPresent: Array.from(allDomains),
      senses,
      semanticEvolution,
      grammaticalFeatures,
    }
  }

  /**
   * Get or create translation context profile
   */
  async getContextProfile(context: TranslationContext): Promise<any> {
    try {
      // Try to find matching profile
      const { data: profiles } = await this.supabase
        .from('translation_context_profiles')
        .select('*')
        .limit(20)

      if (profiles && profiles.length > 0) {
        // Find best match (simple matching for now)
        const bestMatch = profiles.find((p: any) => {
          const params = p.context_parameters || {}
          return (
            (!context.author || params.author === context.author) &&
            (!context.genre || params.genre === context.genre)
          )
        })

        if (bestMatch) {
          return bestMatch
        }
      }

      // Return default context
      return {
        name: 'Default',
        translation_style: 'theological',
        priority_domains: [],
        context_parameters: context,
      }
    } catch (error) {
      logger.warn('Error getting context profile:', error)
      return null
    }
  }

  /**
   * Save translation to memory for learning
   */
  async saveTranslationToMemory(
    wordId: string,
    strongsNumber: string,
    lemma: string,
    translation: string,
    context: TranslationContext,
    confidence: number = 0.7,
    semanticDomains: string[] = []
  ): Promise<void> {
    try {
      await this.supabase
        .from('translation_memory')
        .upsert({
          greek_word_id: wordId,
          strongs_number: strongsNumber,
          lemma: lemma,
          context_parameters: context,
          preferred_translation: translation,
          confidence_score: confidence,
          semantic_domains_used: semanticDomains,
          usage_count: 1,
        }, {
          onConflict: 'greek_word_id,context_parameters',
        })
    } catch (error) {
      logger.warn('Error saving translation to memory:', error)
      // Don't throw - this is non-critical
    }
  }
}

export const contextAwareAIV = new ContextAwareAIVService()

