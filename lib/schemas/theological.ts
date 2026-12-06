import { z } from 'zod';

// Search & Query Schemas
export const SearchQuerySchema = z.object({
  query: z.string().min(1).max(500),
  filters: z.object({
    sources: z.array(z.enum(['scripture', 'historical', 'systematic', 'lexical'])).optional(),
    timePeriod: z.enum(['early-church', 'medieval', 'reformation', 'modern']).optional(),
    tradition: z.enum(['catholic', 'orthodox', 'protestant', 'all']).optional(),
  }).optional(),
});

export type SearchQuery = z.infer<typeof SearchQuerySchema>;

// Biblical Text Schemas
export const VerseReferenceSchema = z.object({
  book: z.string(),
  chapter: z.number().int().positive(),
  verse: z.number().int().positive(),
  endVerse: z.number().int().positive().optional(),
});

export const BiblicalTextSchema = z.object({
  reference: z.string(),
  text: z.string(),
  version: z.enum(['ESV', 'NIV', 'KJV', 'NASB', 'Greek', 'Hebrew']).default('ESV'),
  language: z.enum(['original', 'translation']).default('translation'),
  context: z.object({
    book: z.string(),
    chapter: z.number(),
    surroundingVerses: z.string().optional(),
  }).optional(),
});

export type BiblicalText = z.infer<typeof BiblicalTextSchema>;

// Enhanced parsing schema with language-specific fields
export const ParsingSchema = z.object({
  // Common fields (all languages)
  partOfSpeech: z.string().optional(),
  tense: z.string().optional(),
  voice: z.string().optional(),
  mood: z.string().optional(),
  case: z.string().optional(),
  gender: z.string().optional(),
  number: z.string().optional(),
  person: z.string().optional(),
  
  // Language-specific fields (filled when available)
  stem: z.string().optional(), // Hebrew/Aramaic: Qal, Piel, Hiphil, Peal, Pael, etc.
  suffix: z.string().optional(), // Hebrew: pronominal suffixes
  root: z.string().optional(), // Semitic languages: triliteral root
  aspect: z.string().optional(), // Greek: aspect information
  state: z.string().optional(), // Hebrew: absolute, construct, pronominal
});

/**
 * One component of a fused Hebrew or Aramaic occurrence.
 *
 * `state` is the classifier's verdict and is never upgraded for display:
 * `linked` means the component resolved to a real `hebrew_words` row and
 * `definition` is that row's own gloss; `no_lexicon_entry` means the lexicon
 * has no numbered entry for the component; `unresolved` means the source shape
 * looks lexical but no reading was determined. Only `linked` may carry a gloss.
 */
export const HebrewMorphemeSchema = z.object({
  index: z.number().int(),
  surface: z.string(),
  morphCode: z.string(),
  role: z.string(),
  candidateStrongs: z.string().nullable(),
  state: z.enum(['linked', 'no_lexicon_entry', 'unresolved']),
  strongsNumber: z.string().nullable(),
  lemma: z.string().nullable(),
  definition: z.string().nullable(),
});

export type HebrewMorphemeReading = z.infer<typeof HebrewMorphemeSchema>;

// Original Language Word Schema (for arrays in exegesis)
export const OriginalLanguageWordSchema = z.object({
  word: z.string(),
  // Dictionary form. The database rows carry `lemma` next to the inflected
  // `form`; mapping it into `word` alone lost it, so callers reading
  // `word.lemma` always got undefined.
  lemma: z.string().optional(),
  originalLanguage: z.enum(['greek', 'hebrew', 'aramaic']),
  transliteration: z.string(),
  strongsNumber: z.string().optional(),
  definition: z.string(),
  parsing: ParsingSchema.optional(),
  semanticRange: z.array(z.string()).optional(),
  semanticDomains: z.array(z.string()).optional(),
  root: z.string().optional(), // For Semitic languages (Hebrew/Aramaic)
  frequency: z.number().optional(), // How often word appears in Bible
  partOfSpeech: z.string().optional(),
  contextWindow: z.string().optional(),
  bhsaClauseDomains: z.array(z.string()).optional(),
  bhsaClauseRelations: z.array(z.string()).optional(),
  bhsaPhraseFunctions: z.array(z.string()).optional(),
  bhsaSlot: z.number().int().optional(),
  bhsaLexeme: z.string().optional(),
  bhsaLexemeConsonantal: z.string().optional(),
  bhsaSp: z.string().optional(),
  bhsaPdp: z.string().optional(),
  bhsaFrequency: z.number().int().optional(),
  morphologicalCode: z.string().optional(),
  syntaxRole: z.string().optional(),
  semanticTags: z.array(z.string()).optional(),
  significanceScore: z.number().optional(),
  verseText: z.string().optional(),
  cognates: z.array(z.string()).optional(),
  wlcId: z.string().optional(),
  /**
   * Present only for a fused occurrence whose single `hebrew_word_id` is null.
   * The reader renders the components instead of inventing one fused gloss.
   */
  morphemes: z.array(HebrewMorphemeSchema).optional(),
});

export type OriginalLanguageWord = z.infer<typeof OriginalLanguageWordSchema>;

export const PredictiveWordHighlightSchema = z.object({
  word: z.string(),
  lemma: z.string().optional(),
  transliteration: z.string().optional(),
  strongsNumber: z.string().optional(),
  language: z.enum(['greek', 'hebrew', 'aramaic']),
  score: z.number().min(0).max(1),
  baseSignificance: z.number().min(0).max(1).optional(),
  rarityScore: z.number().min(0).max(1).optional(),
  clauseSignals: z.array(z.string()).optional(),
  semanticDomains: z.array(z.string()).optional(),
  phraseFunctions: z.array(z.string()).optional(),
  notes: z.array(z.string()).optional(),
  contextWindow: z.string().optional(),
});

export type PredictiveWordHighlight = z.infer<typeof PredictiveWordHighlightSchema>;

export const PredictiveFocusAreaSchema = z.object({
  label: z.string(),
  score: z.number().min(0).max(1),
  summary: z.string(),
  semanticDomain: z.string().optional(),
  clauseSignals: z.array(z.string()).optional(),
  keyWords: z.array(z.string()),
  drivers: z.array(z.string()).optional(),
  recommendedQuestions: z.array(z.string()).optional(),
});

export type PredictiveFocusArea = z.infer<typeof PredictiveFocusAreaSchema>;

export const PredictiveExegeticalMoveSchema = z.object({
  stage: z.enum(['Observation', 'Interpretation', 'Application']),
  focus: z.string(),
  rationale: z.string(),
  confidence: z.number().min(0).max(1),
  supportingWords: z.array(z.string()).optional(),
});

export type PredictiveExegeticalMove = z.infer<typeof PredictiveExegeticalMoveSchema>;

export const PredictiveExegesisResultSchema = z.object({
  overallConfidence: z.number().min(0).max(1),
  summary: z.string(),
  focusAreas: z.array(PredictiveFocusAreaSchema),
  wordHighlights: z.array(PredictiveWordHighlightSchema),
  exegeticalMoves: z.array(PredictiveExegeticalMoveSchema),
  supportingInsights: z
    .object({
      dominantLanguages: z.array(z.string()),
      coverage: z.number().min(0).max(1),
      totalWords: z.number().int().nonnegative(),
      averageSignificance: z.number().min(0).max(1).optional(),
    })
    .optional(),
});

export type PredictiveExegesisResult = z.infer<typeof PredictiveExegesisResultSchema>;

// Lexical Analysis Schemas
export const LexicalWordSchema = z.object({
  word: z.string(),
  originalLanguage: z.enum(['greek', 'hebrew', 'aramaic']),
  transliteration: z.string(),
  strongsNumber: z.string().optional(),
  definition: z.string(),
  semanticRange: z.array(z.string()).optional(),
  usageFrequency: z.object({
    total: z.number(),
    inNewTestament: z.number().optional(),
    inOldTestament: z.number().optional(),
  }).optional(),
});

export type LexicalWord = z.infer<typeof LexicalWordSchema>;

// Commentary Schemas
export const CommentarySnippetSchema = z.object({
  text: z.string(),
  author: z.string(),
  work: z.string(),
  century: z.number().int().min(1).max(21),
  era: z.enum(['early-church', 'medieval', 'reformation', 'modern']),
  reference: z.string().optional(),
  relevanceScore: z.number().min(0).max(1).optional(),
});

export type CommentarySnippet = z.infer<typeof CommentarySnippetSchema>;

// Cross-Reference Schemas
export const CrossReferenceSchema = z.object({
  reference: z.string(),
  text: z.string(),
  connectionType: z.enum([
    'direct-quote',
    'allusion',
    'thematic',
    'parallel',
    'fulfillment',
  ]),
  strength: z.enum(['strong', 'moderate', 'weak']),
  // Provenance travels with the row so a reader can tell evidence from a
  // machine-generated lead. Optional because rows written before the column
  // existed, and rows generated in-request, carry no flag; only `true` is
  // evidence (see `lib/bible/cross-reference-context.ts`).
  verified: z.boolean().optional(),
  // Set only when the generator demoted a model-named connection type to one
  // it can stand behind (see `mapGeneratedConnectionType`). The save path
  // writes it to `cross_references.notes`, so the model's assertion is kept
  // rather than silently rewritten. It is not a database column and does not
  // travel on rows read back from the corpus.
  demotionNote: z.string().optional(),
  // Set on the hardcoded fallback rows, so the save path writes
  // `source = 'curated'` rather than stamping a person's text as model output.
  // `fulfillment` is reserved for these rows. Not a database column.
  curated: z.boolean().optional(),
});

export type CrossReference = z.infer<typeof CrossReferenceSchema>;

// Research Context Schema (Main State)
export const ResearchContextSchema = z.object({
  activeText: BiblicalTextSchema,
  activeWord: z.string().optional(),
  lexicalData: LexicalWordSchema.optional(),
  crossReferences: z.array(CrossReferenceSchema).optional(),
  commentaries: z.array(CommentarySnippetSchema).optional(),
  historicalContext: z.object({
    timeline: z.array(z.object({
      era: z.string(),
      events: z.array(z.string()),
      voices: z.array(CommentarySnippetSchema),
    })).optional(),
  }).optional(),
  systematicConnections: z.object({
    themes: z.array(z.string()),
    categories: z.array(z.string()),
    relatedPassages: z.array(CrossReferenceSchema),
  }).optional(),
  researchSessionId: z.string().uuid().optional(),
});

export type ResearchContext = z.infer<typeof ResearchContextSchema>;

// Exegetical Analysis Schema
export const ExegeticalAnalysisSchema = z.object({
  passage: z.string(),
  originalLanguage: z.array(OriginalLanguageWordSchema),
  grammaticalAnalysis: z.string(),
  semanticDomain: z.string(),
  contextualMeaning: z.string(),
  historicalContext: z.string().optional(),
  theologicalSignificance: z.string(),
  crossReferences: z.array(CrossReferenceSchema),
  recommendedCommentaries: z.array(z.string()),
  interpretiveNotes: z.string().optional(),
  predictiveInsights: PredictiveExegesisResultSchema.optional(),
});

export type ExegeticalAnalysis = z.infer<typeof ExegeticalAnalysisSchema>;

// Agent Response Schemas
export const AgentResponseSchema = z.object({
  success: z.boolean(),
  data: z.any(),
  confidence: z.number().min(0).max(1).optional(),
  sources: z.array(z.string()).optional(),
  timestamp: z.string().datetime(),
});

export type AgentResponse = z.infer<typeof AgentResponseSchema>;
