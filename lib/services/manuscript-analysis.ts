import { openai } from '@ai-sdk/openai';
import { Agent } from '@mastra/core/agent';
import { z } from 'zod';

const TranscriptionSchema = z.object({
  text: z.string(),
  confidence: z.number().min(0).max(1),
  language: z.enum(['greek', 'hebrew', 'latin', 'aramaic']),
});

const VariantSchema = z.object({
  location: z.string(), // Verse reference
  manuscript: z.string(),
  text: z.string(),
  standardText: z.string(),
  type: z.enum(['addition', 'omission', 'substitution', 'order']),
  significance: z.enum(['significant', 'minor', 'spelling']),
});

const ManuscriptSchema = z.object({
  id: z.string(),
  name: z.string(),
  date: z.string(),
  location: z.string(),
  type: z.enum(['papyrus', 'uncial', 'minuscule', 'lectionary']),
  contents: z.string(),
  language: z.enum(['greek', 'hebrew', 'latin']),
});

export class ManuscriptAnalysisService {
  // These calls used to be `visionModel.generate({ messages })`, which does not
  // exist: a provider helper returns a raw language model whose entry point is
  // `doGenerate` with the low-level prompt format. Mastra's `Agent` is the
  // supported high-level wrapper and is already used for the text calls below.
  private visionAgent = new Agent({
    name: 'manuscript-vision',
    instructions:
      'You analyse photographs of biblical manuscripts. Reply with the JSON shape requested.',
    model: openai('gpt-4-vision-preview'),
  });
  
  async analyzeManuscript(image: File | string): Promise<{
    transcription: z.infer<typeof TranscriptionSchema>;
    identification: z.infer<typeof ManuscriptSchema>;
    variants: z.infer<typeof VariantSchema>[];
    annotations: any[];
    dating: { estimatedDate: string; confidence: number };
  }> {
    // Step 1: OCR and transcription
    const transcription = await this.transcribeImage(image);
    
    // Step 2: Identify manuscript
    const identification = await this.identifyManuscript(transcription);
    
    // Step 3: Compare with standard text
    const variants = await this.findVariants(transcription, identification);
    
    // Step 4: Analyze scribal annotations
    const annotations = await this.analyzeAnnotations(image);
    
    // Step 5: Estimate dating
    const dating = await this.estimateDate(image, identification);
    
    return {
      transcription,
      identification,
      variants,
      annotations,
      dating,
    };
  }
  
  async compareManuscripts(images: (File | string)[]): Promise<{
    manuscripts: z.infer<typeof ManuscriptSchema>[];
    comparison: {
      agreements: string[];
      variants: Array<{
        location: string;
        manuscripts: string[];
        readings: Record<string, string>;
      }>;
      manuscriptFamily: string;
    };
  }> {
    // Analyze all manuscripts
    const analyses = await Promise.all(
      images.map(img => this.analyzeManuscript(img))
    );
    
    // Compare variants
    const comparison = await this.buildComparison(analyses);
    
    return {
      manuscripts: analyses.map(a => a.identification),
      comparison,
    };
  }
  
  private async transcribeImage(image: File | string): Promise<z.infer<typeof TranscriptionSchema>> {
    // Use vision model to transcribe
    const response = await this.visionAgent.generate([
      {
        role: 'user',
        content: [
          {
            type: 'text',
            text: `Transcribe this manuscript image. Provide:
1. The text in the original language (Greek, Hebrew, or Latin)
2. The language identified
3. Confidence level (0-1)

Format as JSON.`,
          },
          {
            type: 'image',
            image: typeof image === 'string' ? image : await this.fileToBase64(image),
          },
        ],
      },
    ]);
    
    // Parse and validate
    const parsed = JSON.parse(response.text);
    return TranscriptionSchema.parse(parsed);
  }
  
  private async identifyManuscript(
    transcription: z.infer<typeof TranscriptionSchema>
  ): Promise<z.infer<typeof ManuscriptSchema>> {
    // Use AI to identify manuscript based on:
    // - Script style (uncial vs minuscule)
    // - Content (which book/chapter)
    // - Known manuscript characteristics
    
    const identifier = new Agent({
      name: 'manuscript-identifier',
      instructions: `Identify biblical manuscripts based on text, script style, and characteristics.
      Match against known manuscripts (Codex Sinaiticus, Vaticanus, etc.)`,
      model: openai('gpt-4'),
    });
    
    const identification = await identifier.generate([
      {
        role: 'user',
        content: `Identify this manuscript:

Text: ${transcription.text}
Language: ${transcription.language}

Identify:
- Manuscript name/designation
- Date (approximate)
- Type (papyrus, uncial, minuscule)
- Location (where it's held)
- Contents (which book/chapter/verses)`,
      },
    ]);
    
    // Parse structured response
    return ManuscriptSchema.parse(JSON.parse(identification.text));
  }
  
  private async findVariants(
    transcription: z.infer<typeof TranscriptionSchema>,
    identification: z.infer<typeof ManuscriptSchema>
  ): Promise<z.infer<typeof VariantSchema>[]> {
    // Compare transcription with standard text
    // Identify differences (additions, omissions, substitutions)
    
    const variantFinder = new Agent({
      name: 'variant-finder',
      instructions: `Find textual variants between manuscript and standard text.
      Classify significance and type of variant.`,
      model: openai('gpt-4'),
    });
    
    const standardText = await this.getStandardText(identification.contents);
    
    const analysis = await variantFinder.generate([
      {
        role: 'user',
        content: `Compare this manuscript text with the standard text:

Manuscript: ${transcription.text}
Standard: ${standardText}

Find all variants:
- Additions (extra text in manuscript)
- Omissions (missing text)
- Substitutions (different words)
- Order changes

For each, provide location, type, and significance.`,
      },
    ]);
    
    // Parse variants
    const parsed = JSON.parse(analysis.text);
    return z.array(VariantSchema).parse(parsed.variants || []);
  }
  
  private async analyzeAnnotations(image: File | string): Promise<any[]> {
    // Detect scribal notes, corrections, marginalia
    const visionResponse = await this.visionAgent.generate([
      {
        role: 'user',
        content: [
          {
            type: 'text',
            text: `Identify scribal annotations in this manuscript:
            - Corrections
            - Marginal notes
            - Interlinear additions
            - Decorative elements
            
            Provide location and transcription of each.`,
          },
          {
            type: 'image',
            image: typeof image === 'string' ? image : await this.fileToBase64(image),
          },
        ],
      },
    ]);
    
    return JSON.parse(visionResponse.text).annotations || [];
  }
  
  private async estimateDate(
    image: File | string,
    identification: z.infer<typeof ManuscriptSchema>
  ): Promise<{ estimatedDate: string; confidence: number }> {
    // Use paleography, content, and known dating
    const visionResponse = await this.visionAgent.generate([
      {
        role: 'user',
        content: [
          {
            type: 'text',
            text: `Estimate the date of this manuscript based on:
            - Script style (paleography)
            - Content
            - Known manuscript characteristics
            
            Provide estimated date range and confidence level.`,
          },
          {
            type: 'image',
            image: typeof image === 'string' ? image : await this.fileToBase64(image),
          },
        ],
      },
    ]);
    
    const parsed = JSON.parse(visionResponse.text);
    return {
      estimatedDate: parsed.date,
      confidence: parsed.confidence,
    };
  }
  
  private async buildComparison(
    analyses: Array<{ variants: z.infer<typeof VariantSchema>[]; identification: z.infer<typeof ManuscriptSchema> }>
  ) {
    // Build comparison matrix
    // Find agreements and disagreements
    // Identify manuscript families
    
    return {
      agreements: [],
      variants: [],
      manuscriptFamily: 'Alexandrian', // Would actually analyze
    };
  }
  
  private async fileToBase64(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }
  
  private async getStandardText(reference: string): Promise<string> {
    // Fetch standard text (textus receptus, modern critical text)
    // From Bible API or database
    return '';
  }
}
