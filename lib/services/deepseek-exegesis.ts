import { z } from 'zod';
import { ExegeticalAnalysisSchema } from '@/lib/schemas/theological';
import type { ExegeticalAnalysis } from '@/lib/schemas/theological';
import { BibleDataService } from './bible-data-service';

const DEEPSEEK_API_KEY = process.env.DEEPSEEK_API_KEY || '';
const bibleService = new BibleDataService();

export class DeepSeekExegesisService {
  async performComprehensiveExegesis(
    passage: string,
    context?: { verse?: string; originalLanguage?: any[]; crossRefs?: any[] }
  ): Promise<ExegeticalAnalysis> {
    try {
      // Gather context data
      const verse = context?.verse || (await bibleService.getVerse(passage));
      const originalLang = context?.originalLanguage || await bibleService.getOriginalLanguageData(passage);
      const crossRefs = context?.crossRefs || await bibleService.getCrossReferences(passage);
      
      // Ensure DeepSeek API key is present
      if (!DEEPSEEK_API_KEY) {
        throw new Error('DeepSeek API key not configured. Set DEEPSEEK_API_KEY in .env.local');
      }

      // Build prompt
      const prompt = this.buildExegesisPrompt(passage, {
        verse: verse.text,
        originalLanguage: originalLang,
        crossReferences: crossRefs,
      });

      // Build messages for DeepSeek chat API
      const messages = [
        {
          role: 'system',
          content: this.getSystemPrompt(),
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
      
      return this.parseAndValidateResponse(resultText, passage, originalLang, crossRefs);
    } catch (error) {
      console.error('DeepSeek exegesis error:', error);
      return this.createFallbackAnalysis(passage);
    }
  }
  
  private getSystemPrompt(): string {
    return `You are an expert biblical scholar specializing in exegetical analysis. Your role is to:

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
  }
  
  private buildExegesisPrompt(
    passage: string,
    context: { verse: string; originalLanguage?: any[]; crossReferences?: any[] }
  ): string {
    return `Perform a comprehensive exegetical analysis of ${passage}.

TRANSLATION:
${context.verse}

${context.originalLanguage && context.originalLanguage.length > 0 ? `
ORIGINAL LANGUAGE DATA:
${JSON.stringify(context.originalLanguage, null, 2)}
` : ''}

${context.crossReferences && context.crossReferences.length > 0 ? `
CROSS-REFERENCES:
${context.crossReferences.map((ref: any) => `- ${ref.reference}: ${ref.text}`).join('\n')}
` : ''}

Provide analysis in the following structure:

1. **Original Language Analysis**: Key words in original languages with parsing, definitions, and semantic range
2. **Grammatical Analysis**: Sentence structure, syntax, clause relationships, and grammatical nuances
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
    crossReferences: any[]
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
    });
  }
}

