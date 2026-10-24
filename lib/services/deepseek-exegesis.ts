import { z } from 'zod';
import { ExegeticalAnalysisSchema, PredictiveExegesisResult } from '@/lib/schemas/theological';
import type { ExegeticalAnalysis } from '@/lib/schemas/theological';
import {
  BibleDataService,
  UNVERIFIED_CROSS_REFERENCE_INSTRUCTION,
  formatCrossReferenceContext,
} from './bible-data-service';
import { isUsableVerse } from '@/lib/bible/verse-text';
import { PredictiveExegesisService } from './predictive-exegesis-service';

const DEEPSEEK_API_KEY = process.env.DEEPSEEK_API_KEY || '';
const bibleService = new BibleDataService();
const predictiveService = new PredictiveExegesisService();

export class DeepSeekExegesisService {
  /**
   * Detect primary language from passage reference and original language data
   */
  private detectPrimaryLanguage(passage: string, originalLanguage: any[]): 'greek' | 'hebrew' | 'aramaic' {
    // If we have original language data, use the most common language
    if (originalLanguage && originalLanguage.length > 0) {
      const languageCounts: Record<string, number> = { greek: 0, hebrew: 0, aramaic: 0 };
      originalLanguage.forEach(word => {
        if (word.originalLanguage && languageCounts.hasOwnProperty(word.originalLanguage)) {
          languageCounts[word.originalLanguage]++;
        }
      });
      
      // Return most common language
      const maxCount = Math.max(...Object.values(languageCounts));
      const dominantLang = Object.entries(languageCounts).find(([_, count]) => count === maxCount)?.[0];
      if (dominantLang && ['greek', 'hebrew', 'aramaic'].includes(dominantLang)) {
        return dominantLang as 'greek' | 'hebrew' | 'aramaic';
      }
    }

    // Fallback: detect from passage reference
    const passageLower = passage.toLowerCase();
    
    // OT books (Hebrew/Aramaic)
    const otBooks = ['genesis', 'exodus', 'leviticus', 'numbers', 'deuteronomy', 
      'joshua', 'judges', 'ruth', '1 samuel', '2 samuel', '1 kings', '2 kings',
      '1 chronicles', '2 chronicles', 'ezra', 'nehemiah', 'esther', 'job',
      'psalm', 'psalms', 'proverbs', 'ecclesiastes', 'song of solomon',
      'isaiah', 'jeremiah', 'lamentations', 'ezekiel', 'daniel', 'hosea',
      'joel', 'amos', 'obadiah', 'jonah', 'micah', 'nahum', 'habakkuk',
      'zephaniah', 'haggai', 'zechariah', 'malachi'];
    
    // Check for Aramaic sections
    if (passageLower.includes('daniel') && (passageLower.includes('2:') || 
        passageLower.includes('3:') || passageLower.includes('4:') || 
        passageLower.includes('5:') || passageLower.includes('6:') || 
        passageLower.includes('7:'))) {
      return 'aramaic';
    }
    if (passageLower.includes('ezra') && (passageLower.includes('4:') || 
        passageLower.includes('5:') || passageLower.includes('6:') || 
        passageLower.includes('7:'))) {
      return 'aramaic';
    }
    if (passageLower.includes('jeremiah') && passageLower.includes('10:11')) {
      return 'aramaic';
    }
    
    // Check if OT book
    const isOT = otBooks.some(book => passageLower.includes(book));
    if (isOT) {
      return 'hebrew';
    }
    
    // Default to Greek (NT)
    return 'greek';
  }

  private isRevelationAramaicInfluenced(passage: string): boolean {
    const lower = passage.toLowerCase();
    if (!lower.includes('revelation')) return false;
    // Treat all Revelation as Greek with Aramaic influence for prompt purposes
    return true;
  }

  async performComprehensiveExegesis(
    passage: string,
    context?: { verse?: string; originalLanguage?: any[]; crossRefs?: any[] }
  ): Promise<ExegeticalAnalysis> {
    try {
      // Gather context data. Never let a placeholder/status string reach the model.
      const verseRecord = context?.verse
        ? { reference: passage, text: context.verse }
        : await bibleService.getVerse(passage);
      const verseText = isUsableVerse(verseRecord) ? verseRecord.text : undefined;
      if (!verseText) {
        console.warn(`DeepSeek exegesis: no usable translation for ${passage}; continuing with original-language data only.`);
      }
      const originalLang = context?.originalLanguage || await bibleService.getOriginalLanguageData(passage);
      const crossRefs = context?.crossRefs || await bibleService.getCrossReferences(passage);
      const predictiveInsights =
        (await predictiveService.analyze(passage, {
          originalLanguage: originalLang,
          crossReferences: crossRefs,
        })) ?? undefined;
      
      // Detect primary language for language-specific prompts
      const primaryLanguage = this.detectPrimaryLanguage(passage, originalLang);
      
      // Ensure DeepSeek API key is present
      if (!DEEPSEEK_API_KEY) {
        throw new Error('DeepSeek API key not configured. Set DEEPSEEK_API_KEY in .env.local');
      }

      // Build prompt (historical commentary can be added later if needed)
      const prompt = this.buildExegesisPrompt(passage, {
        verse: verseText,
        originalLanguage: originalLang,
        crossReferences: crossRefs,
        historicalCommentary: undefined, // TODO: Fetch historical commentary from historical agent if needed
      }, primaryLanguage) + (this.isRevelationAramaicInfluenced(passage) ? this.getRevelationPromptAddon(passage) : '');

      // Build messages for DeepSeek chat API with language-specific system prompt
      const messages = [
        {
          role: 'system',
          content: this.getSystemPrompt(primaryLanguage),
        },
        {
          role: 'user',
          content: prompt,
        },
      ];

      // Call DeepSeek HTTP API directly (avoiding AI SDK v5 requirement)
      const dsResponse = await fetch('https://api.deepseek.com/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${DEEPSEEK_API_KEY}`,
        },
        body: JSON.stringify({
          model: 'deepseek-chat',
          messages,
          temperature: 0.3,
          max_tokens: 4000,
        }),
      });

      if (!dsResponse.ok) {
        const errText = await dsResponse.text();
        throw new Error(`DeepSeek API error: ${dsResponse.status} ${errText}`);
      }

      const dsJson = (await dsResponse.json()) as any;
      const resultText = dsJson?.choices?.[0]?.message?.content ?? '';
      
      return this.parseAndValidateResponse(resultText, passage, originalLang, crossRefs, predictiveInsights);
    } catch (error) {
      console.error('DeepSeek exegesis error:', error);
      return this.createFallbackAnalysis(passage);
    }
  }
  
  /**
   * Get language-specific exegetical guide
   */
  private getLanguageSpecificGuide(language: 'greek' | 'hebrew' | 'aramaic'): string {
    const guides = {
      hebrew: `
CRITICAL EXEGETICAL FOCUS FOR HEBREW:

1. **Verbal Stems** (Crucial for OT exegesis):
   - Qal: Simple/stative action (e.g., "he walked")
   - Niphal: Passive or reflexive (e.g., "he was seen" or "he saw himself")
   - Piel: Intensive action (e.g., "he completely destroyed")
   - Pual: Passive of Piel (e.g., "it was completely destroyed")
   - Hiphil: Causative (e.g., "he caused to walk" = "he led")
   - Hophal: Passive of Hiphil (e.g., "he was caused to walk")
   - Hithpael: Reflexive-intensive (e.g., "he purified himself")
   - Each stem carries theological weight - Piel often intensifies covenant language

2. **Waw-Consecutive**: Primary Hebrew narrative tense marker
   - Vayyiqtol (waw + imperfect): Past narrative, sequential action
   - Weqatal (waw + perfect): Future result, purpose clause
   - Critical for understanding narrative flow and theology

3. **Construct Chains**: Show relationships between nouns
   - "house of David" = David's house (genitive relationship)
   - "servant of servants" = lowest servant (superlative)

4. **Hebrew Particles** (often overlooked but crucial):
   - "hinneh" (הנה): "Behold" - signals important new information
   - "et" (את): Direct object marker - can mark special emphasis
   - "ki" (כי): "For/because" - introduces reason, can mean "that" or "when"
   - "im" (אם): "If" or "indeed" - conditional or emphatic
   - "gam" (גם): "Also/even" - adds emphasis
   - "rak" (רק): "Only" - restrictive
   - "akh" (אך): "However/surely" - contrastive or emphatic

5. **Parallelism** (especially in poetry):
   - Synonymous: Second line repeats first (Psalm 19:1)
   - Antithetic: Second line contrasts first (Proverbs 10:1)
   - Synthetic: Second line develops first (Psalm 23:1)

6. **Covenant Language Patterns**:
   - "berith" (ברית): Covenant - relationship-establishing commitment
   - "hesed" (חסד): Lovingkindness/mercy/faithfulness - covenant loyalty
   - "shalom" (שלום): Peace/completeness/wholeness - covenant blessing
   - "emunah" (אמונה): Faithfulness/truth - covenant reliability
`,
      greek: `
CRITICAL EXEGETICAL FOCUS FOR GREEK:

1. **Verb Aspect Over Tense** (Most critical Greek feature):
   - Aorist: Undefined aspect, simple action (e.g., "he died" - just the fact)
   - Perfect: Completed action with ongoing results (e.g., "he has died and remains dead")
   - Present: Ongoing action (e.g., "he is dying")
   - Imperfect: Past ongoing action (e.g., "he was dying")
   - Pluperfect: Past completed action with past results (e.g., "he had died and remained dead")
   - Future: Future action
   - **Aspect is more important than time** - tells HOW action happens, not just WHEN

2. **Voice** (Critical for interpretation):
   - Active: Subject performs action (e.g., "he killed")
   - Middle: Subject acts in own interest (e.g., "he killed for himself")
   - Passive: Subject receives action (e.g., "he was killed")
   - **Middle voice is often mistranslated as passive** - huge exegetical difference

3. **Mood** (Shows speaker's perspective):
   - Indicative: Real action (e.g., "he does")
   - Subjunctive: Possible action (e.g., "he might do")
   - Optative: Wished action (e.g., "may he do")
   - Imperative: Commanded action (e.g., "do!")
   - Conditional sentences use moods to show reality level

4. **Article Usage** (Definite article carries massive theological weight):
   - Granville Sharp Rule: "the God and Father" = one person (Titus 2:13)
   - Colwell's Rule: Anarthrous (no article) predicate nominative before verb often = definite
   - Article with participle = substantial participle (the believing one)
   - Lack of article can = quality/character (John 1:1 - "the Word was God" = divine quality)

5. **Preposition Nuances** (Massive semantic difference):
   - "eis" (εις): Into/unto - directional, often = purpose/result
   - "en" (εν): In - sphere/location
   - "dia" (δια): Through - means/instrumentality
   - "ek" (εκ): Out of - source/origin
   - "apo" (απο): From - separation/distance
   - "pros" (προς): Toward - direction/relationship
   - "hyper" (υπερ): On behalf of - substitution/blessing
   - "anti" (αντι): Instead of - substitution/exchange

6. **Participle Functions**:
   - Attributive: Modifies noun (the believing man)
   - Substantival: Acts as noun (the believing one)
   - Adverbial: Shows time/cause/manner/condition (while believing...)
   - Periphrastic: Combined with "to be" verb = progressive tense

7. **Conditional Sentences** (Show certainty level):
   - First class (ei + indicative): Reality assumed (if he is, and he is...)
   - Second class (ei + imperfect/aorist + an): Contrary to fact (if he were, but he's not...)
   - Third class (ean + subjunctive): Probability (if he should, and he might...)
   - Fourth class (ei + optative + an): Remote possibility (if he might, unlikely...)
`,
      aramaic: `
CRITICAL EXEGETICAL FOCUS FOR ARAMAIC:

1. **Imperial Court Context**:
   - Aramaic sections in Daniel written during Persian period (6th-5th century BC)
   - Language of international diplomacy in ancient Near East
   - Shows Daniel's position in imperial court

2. **Aramaic vs Hebrew Cognates**:
   - Same roots often used differently
   - Shows theological development between languages
   - Compare with Hebrew sections in same book

3. **Persian Loan Words**:
   - Administrative terminology (satrap, vizier, etc.)
   - Reveals historical setting and accuracy
   - Shows Daniel's knowledge of imperial administration

4. **Aramaic Stems** (Similar to Hebrew but with Aramaic forms):
   - Peal: Simple action
   - Pael: Intensive
   - Haphel: Causative
   - Hophal: Passive causative
   - Ithpeal/Ithpaal: Reflexive
   - Different verbal system than Hebrew

5. **Dream/Vision Language**:
   - Specialized vocabulary for apocalyptic literature
   - Terms for interpretation, vision, dream, writing on wall
   - Shows genre-specific language

6. **Daniel's Structure**:
   - Chapters 2-7 in Aramaic (universal/imperial focus)
   - Chapters 1, 8-12 in Hebrew (Jewish focus)
   - Language change = thematic shift
`,
    };

    return guides[language] || '';
  }

  private getRevelationPromptAddon(passage: string): string {
    return `

REVELATION-SPECIFIC GUIDANCE (Aramaic-Influenced Greek):

- Identify lexical Aramaisms (e.g., "Amen"); note liturgical significance
- Highlight Semitic literary patterns: parallelism, numeric symbolism (7, 12, 144,000)
- Connect to Daniel's Aramaic sections and apocalyptic tradition
- Note covenant and liturgical formulas with Semitic structure
- Explain how Greek expression reflects Semitic conceptual depth

Apply these specifically to ${passage}.
`;
  }

  private getSystemPrompt(language?: 'greek' | 'hebrew' | 'aramaic'): string {
    const basePrompt = `You are an expert biblical scholar specializing in exegetical analysis. Your role is to:

1. **Linguistic Precision**: Analyze original languages (Greek, Hebrew, Aramaic) with scholarly accuracy
2. **Grammatical Depth**: Provide detailed grammatical analysis including syntax, morphology, and semantics
3. **Historical Context**: Consider historical, cultural, and literary context
4. **Theological Insight**: Draw out doctrinal and theological significance while remaining objective
5. **Academic Rigor**: Use scholarly language and cite when appropriate
6. **Accessibility**: Make complex concepts understandable without oversimplifying

Always:
- Distinguish between exegetical fact and interpretive possibility
- Present multiple perspectives where legitimate differences exist
- Ground analysis in original language data
- Connect to broader biblical and theological themes

Never:
- Speculate beyond scholarly consensus without noting it
- Impose theological bias on exegetical analysis
- Overstate certainty where legitimate debate exists`;

    if (language) {
      return `${basePrompt}

${this.getLanguageSpecificGuide(language)}`;
    }

    return basePrompt;
  }
  
  buildExegesisPrompt(
    passage: string,
    context: { verse?: string; originalLanguage?: any[]; crossReferences?: any[]; historicalCommentary?: string },
    primaryLanguage: 'greek' | 'hebrew' | 'aramaic'
  ): string {
    const languageSpecificInstructions = {
      hebrew: `
Pay special attention to:
- Hebrew verbal stems and their theological significance
- Waw-consecutive narrative structure
- Construct state relationships
- Hebrew particles (hinneh, et, ki, etc.)
- Parallelism in poetic sections
- Covenant language patterns`,
      greek: `
Pay special attention to:
- Greek verb aspect (especially aorist vs. perfect)
- Middle voice significance
- Article usage and Granville Sharp rules
- Preposition nuances (eis, en, dia, etc.)
- Participle functions
- Conditional sentence structures`,
      aramaic: `
Pay special attention to:
- Aramaic imperial context
- Relationship to Hebrew cognates
- Persian loan words
- Dream/vision language in apocalyptic sections`,
    };

    return `Perform a comprehensive exegetical analysis of ${passage}.

PRIMARY LANGUAGE: ${primaryLanguage.toUpperCase()}

${context.verse ? `TRANSLATION:
${context.verse}

` : ''}${context.originalLanguage && context.originalLanguage.length > 0 ? `
ORIGINAL LANGUAGE DATA:
${JSON.stringify(context.originalLanguage, null, 2)}
` : ''}

${context.crossReferences && context.crossReferences.length > 0 ? `
${formatCrossReferenceContext(context.crossReferences)}

${UNVERIFIED_CROSS_REFERENCE_INSTRUCTION}
` : ''}

${context.historicalCommentary ? context.historicalCommentary : ''}

${languageSpecificInstructions[primaryLanguage]}

Provide analysis in the following structure:

1. **Original Language Analysis**: Key words in original languages with parsing (including ${primaryLanguage === 'hebrew' ? 'stems' : primaryLanguage === 'greek' ? 'aspect and voice' : 'stems'}), definitions, and semantic range
2. **Grammatical Analysis**: Sentence structure, syntax, clause relationships, and grammatical nuances specific to ${primaryLanguage}
3. **Contextual Meaning**: Meaning within immediate and broader literary context
4. **Historical Context**: Historical and cultural background relevant to understanding
5. **Theological Significance**: Doctrinal and theological implications of the passage
6. **Summary**: Brief synthesis of key insights

Format as clear, scholarly prose suitable for theological research.`;
  }
  
  private parseAndValidateResponse(
    response: string,
    passage: string,
    originalLanguage: any[],
    crossReferences: any[],
    predictiveInsights?: PredictiveExegesisResult
  ): ExegeticalAnalysis {
    // For now, return a structured response
    // In production, you'd parse the AI response more intelligently
    
    return ExegeticalAnalysisSchema.parse({
      passage,
      originalLanguage: originalLanguage || [],
      grammaticalAnalysis: this.extractSection(response, 'Grammatical Analysis') || response.substring(0, 500),
      semanticDomain: this.extractSection(response, 'Semantic Domain') || '',
      contextualMeaning: this.extractSection(response, 'Contextual Meaning') || '',
      historicalContext: this.extractSection(response, 'Historical Context'),
      theologicalSignificance: this.extractSection(response, 'Theological Significance') || response.substring(500, 1000),
      crossReferences: crossReferences || [],
      recommendedCommentaries: this.extractCommentaries(response),
      interpretiveNotes: this.extractSection(response, 'Interpretive Notes'),
      predictiveInsights: predictiveInsights ?? undefined,
    });
  }
  
  private extractSection(text: string, sectionName: string): string | undefined {
    const patterns = [
      new RegExp(`${sectionName}[:\\.]\\s*([^\\n]+(?:\\n(?!\\d+\\.|\\*|##|\\n\\n)[^\\n]+)*)`, 'i'),
      new RegExp(`\\*\\*${sectionName}\\*\\*\\s*([^\\n]+(?:\\n(?!\\*\\*|##|\\n\\n)[^\\n]+)*)`, 'i'),
    ];
    
    for (const pattern of patterns) {
      const match = text.match(pattern);
      if (match && match[1]) {
        return match[1].trim();
      }
    }
    
    return undefined;
  }
  
  private extractCommentaries(text: string): string[] {
    // Extract recommended commentaries from response
    const patterns = [
      /Recommended[:\s]+([^\.]+(?:,\s*[^\.]+)*)/i,
      /Commentaries[:\s]+([^\.]+(?:,\s*[^\.]+)*)/i,
    ];
    
    for (const pattern of patterns) {
      const match = text.match(pattern);
      if (match && match[1]) {
        return match[1].split(',').map(c => c.trim()).filter(Boolean);
      }
    }
    
    return [];
  }
  
  private createFallbackAnalysis(passage: string): ExegeticalAnalysis {
    return ExegeticalAnalysisSchema.parse({
      passage,
      originalLanguage: [],
      grammaticalAnalysis: 'Analysis in progress...',
      semanticDomain: '',
      contextualMeaning: '',
      theologicalSignificance: '',
      crossReferences: [],
      recommendedCommentaries: [],
      predictiveInsights: undefined,
    });
  }
}
