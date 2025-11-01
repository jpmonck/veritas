import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { BibleDataService } from '@/lib/services/bible-data-service';
import { extractVerseFromQuery } from '@/lib/utils/verse-parser';

const DEEPSEEK_API_KEY = process.env.DEEPSEEK_API_KEY || '';

const SermonRequestSchema = z.object({
  passage: z.string().min(1),
  duration: z.enum(['15', '30', '45', '60']).optional().default('30'),
  style: z.enum(['expository', 'topical', 'narrative', 'thematic']).optional().default('expository'),
  audience: z.enum(['general', 'youth', 'children', 'scholars']).optional().default('general'),
  includeIllustrations: z.boolean().optional().default(true),
  includeApplication: z.boolean().optional().default(true),
  personalAnecdotes: z.string().optional(), // Optional personal stories/anecdotes to weave in
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { passage, duration, style, audience, includeIllustrations, includeApplication, personalAnecdotes } = SermonRequestSchema.parse(body);

    if (!DEEPSEEK_API_KEY) {
      return NextResponse.json(
        { success: false, error: 'DeepSeek API key not configured' },
        { status: 500 }
      );
    }

    // Fetch verse context
    const verseRef = extractVerseFromQuery(passage);
    const bibleService = new BibleDataService();
    let verseText = '';
    
    if (verseRef) {
      try {
        const verse = await bibleService.getVerse(verseRef.formatted);
        verseText = verse.text;
      } catch (error) {
        console.warn('Could not fetch verse:', error);
      }
    }

    // Get original language data and cross-references
    const originalLangData = verseRef ? await bibleService.getOriginalLanguageData(verseRef.formatted) : [];
    const crossRefs = verseRef ? await bibleService.getCrossReferences(verseRef.formatted) : [];

    // Build comprehensive sermon prompt
    const systemPrompt = `You are an expert homiletician (preaching specialist) helping prepare a ${duration}-minute ${style} sermon on ${passage}.

SERMON PREPARATION REQUIREMENTS:
1. **Main Point (Big Idea)**: One clear, memorable sentence summarizing the sermon's core message
2. **Introduction**: Engage the congregation, connect to their lives, introduce the passage
3. **Body**: Expository development of the text (for expository) OR thematic exploration (for topical)
   - Multiple points (usually 2-4 for a ${duration}-minute sermon)
   - Clear transitions between points
   - Each point should be biblical, clear, and memorable
4. **Conclusion**: Powerful closing that applies the message and calls for response

STYLE-SPECIFIC GUIDELINES:
${style === 'expository' ? '- Follow the structure of the text itself\n- Let the passage determine your points\n- Stay close to the biblical author\'s flow and logic' : ''}
${style === 'topical' ? '- Organize around a theme or topic\n- Draw from multiple related passages\n- Show how this passage contributes to the theme' : ''}
${style === 'narrative' ? '- Tell the story engagingly\n- Highlight key moments and characters\n- Draw out the narrative arc and resolution' : ''}
${style === 'thematic' ? '- Explore a theological theme\n- Show how this passage fits the broader biblical witness\n- Connect to other passages that develop the theme' : ''}

AUDIENCE ADAPTATION:
${audience === 'youth' ? '- Use relevant illustrations\n- Address issues they face\n- Interactive and engaging language\n- Application to their world' : ''}
${audience === 'children' ? '- Simple, clear language\n- Visual illustrations and stories\n- Concrete applications\n- Interactive elements' : ''}
${audience === 'scholars' ? '- Deeper theological nuance\n- Engage with scholarly debates\n- More technical language acceptable\n- Academic rigor' : ''}
${audience === 'general' ? '- Accessible to mixed congregation\n- Clear explanations of technical terms\n- Practical applications\n- Balance of depth and clarity' : ''}

${includeIllustrations ? 'ILLUSTRATIONS:\n- Provide 2-3 biblical illustrations from other passages\n- Suggest 1-2 contemporary analogies or stories\n- Help listeners connect truth to life' : ''}

${includeApplication ? 'APPLICATION:\n- Specific, actionable steps\n- Address "So what?" questions\n- Connect to daily life, relationships, work, church\n- Call to response' : ''}

Maintain:
- Exegetical accuracy
- Pastoral warmth
- Theological faithfulness
- Practical relevance`;

    // Calculate target word count based on duration (average speaking rate: 150 words/min)
    const durationMinutes = parseInt(duration);
    const targetWords = durationMinutes * 150;
    
    // Calculate word counts for each section
    const introWords = Math.max(150, Math.floor(targetWords * 0.05)); // ~5% for introduction
    const bodyWords = Math.floor(targetWords * 0.75); // ~75% for body (main content)
    const conclusionWords = Math.max(300, Math.floor(targetWords * 0.15)); // ~15% for conclusion
    
    const userPrompt = `Prepare a ${duration}-minute ${style} sermon on ${passage}.

CRITICAL WORD COUNT REQUIREMENTS (based on 150 words per minute speaking rate):
- TOTAL TARGET: ${targetWords} words (approximately ${duration} minutes when spoken)
- Introduction: ${introWords} words (~${Math.round(introWords / 150 * 10) / 10} minutes)
- Body: ${bodyWords} words (~${Math.round(bodyWords / 150 * 10) / 10} minutes)
- Conclusion: ${conclusionWords} words (~${Math.round(conclusionWords / 150 * 10) / 10} minutes)

This sermon MUST be approximately ${targetWords} words total. Write a FULL, COMPLETE manuscript - not an outline. Every point needs full development with complete sentences and paragraphs.

${verseText ? `PASSAGE TEXT (${verseRef?.formatted || passage}):\n${verseText}` : ''}

${originalLangData.length > 0 ? `ORIGINAL LANGUAGE INSIGHTS:\n${JSON.stringify(originalLangData.slice(0, 10), null, 2)}` : ''}

${crossRefs.length > 0 ? `CROSS-REFERENCES:\n${crossRefs.slice(0, 5).map(ref => `- ${ref.reference}: ${ref.text}`).join('\n')}` : ''}

${personalAnecdotes && personalAnecdotes.trim() ? `PERSONAL ANECDOTES TO WEAVE IN:\n${personalAnecdotes}\n\nPlease naturally incorporate these personal stories, experiences, or illustrations throughout the sermon where they enhance the message. Make them feel authentic and seamlessly integrated, not forced.` : ''}

SERMON STRUCTURE:
1. Main Point (Big Idea) - one clear, memorable sentence summarizing the entire message
2. Introduction (Target: ${introWords} words) - Engaging opening that connects to congregation's lives, introduces the passage, sets up the main point
3. Body (Target: ${bodyWords} words) - ${duration === '15' ? '2-3' : duration === '30' ? '3-4' : '4-5'} main points with FULL development:
   - Each point must have complete paragraphs, not just bullet points
   - Include transitions between points
   - Provide sufficient explanation, biblical support, and theological reflection
   - Develop each point thoroughly - this is the heart of the sermon
4. ${includeIllustrations ? 'Illustrations - biblical and contemporary examples woven naturally throughout the body\n5. ' : ''}Conclusion (Target: ${conclusionWords} words) - Powerful closing that:
   - Summarizes the main point
   - ${includeApplication ? 'Provides specific, actionable application points\n   - ' : ''}Calls for response and commitment

WORD COUNT REMINDER: The entire sermon manuscript should be approximately ${targetWords} words. Write fully developed content, not abbreviated notes. This needs to fill ${duration} full minutes when delivered at a normal speaking pace (150 words/minute).

Format as a complete, ready-to-preach sermon manuscript with full paragraphs and complete thoughts.`;

    // Use DeepSeek Reasoner for longer, more comprehensive sermons (better for 30+ minutes)
    // Use deepseek-chat for shorter sermons (15 minutes)
    const useReasoner = parseInt(duration) >= 30;
    const model = useReasoner ? 'deepseek-reasoner' : 'deepseek-chat';
    
    // Call DeepSeek
    const response = await fetch('https://api.deepseek.com/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${DEEPSEEK_API_KEY}`,
      },
      body: JSON.stringify({
        model: model,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
        temperature: 0.7, // Slightly higher for creative sermon development
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      return NextResponse.json(
        { success: false, error: `DeepSeek error: ${response.status} ${errText}` },
        { status: 500 }
      );
    }

    const data = await response.json();
    const sermonContent = data?.choices?.[0]?.message?.content ?? '';

    return NextResponse.json({
      success: true,
      sermon: {
        passage,
        duration,
        style,
        audience,
        content: sermonContent,
        mainPoint: extractMainPoint(sermonContent),
        targetWordCount: targetWords,
        actualWordCount: sermonContent.split(/\s+/).filter(word => word.length > 0).length,
      },
    });
  } catch (error) {
    console.error('Sermon generation error:', error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: 'Invalid request', details: error.errors },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : 'Failed to generate sermon' },
      { status: 500 }
    );
  }
}

function extractMainPoint(content: string): string {
  // Try to extract the main point/big idea from the sermon
  const mainPointMatch = content.match(/(?:main point|big idea|central truth)[:\s]+(.*?)(?:\n|$)/i);
  if (mainPointMatch) {
    return mainPointMatch[1].trim();
  }
  
  // Fallback: first sentence or first line after "Main Point"
  const lines = content.split('\n');
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].toLowerCase().includes('main') || lines[i].toLowerCase().includes('big idea')) {
      return lines[i].replace(/^(main point|big idea)[:\s]*/i, '').trim();
    }
  }
  
  return 'Main point to be determined from the sermon content';
}

