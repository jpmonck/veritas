import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { BibleDataService } from '@/lib/services/bible-data-service';
import { isUsableVerse } from '@/lib/bible/verse-text';

const DEEPSEEK_API_KEY = process.env.DEEPSEEK_API_KEY || '';

const DevotionalRequestSchema = z.object({
  passage: z.string().optional(),
  topic: z.string().optional(),
  length: z.enum(['short', 'medium', 'long']).optional().default('medium'),
  style: z.enum(['reflective', 'practical', 'devotional', 'scholarly']).optional().default('reflective'),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { passage, topic, length, style } = DevotionalRequestSchema.parse(body);

    if (!passage && !topic) {
      return NextResponse.json(
        { success: false, error: 'Either passage or topic is required' },
        { status: 400 }
      );
    }

    if (!DEEPSEEK_API_KEY) {
      return NextResponse.json(
        { success: false, error: 'DeepSeek API key not configured' },
        { status: 500 }
      );
    }

    const bibleService = new BibleDataService();
    let verseText = '';
    let verseRef = null;

    if (passage) {
      const { extractVerseFromQuery, formatVerseForApi } = await import('@/lib/utils/verse-parser');
      verseRef = extractVerseFromQuery(passage);
      
      if (verseRef) {
        try {
          const { formatVerseForApi } = await import('@/lib/utils/verse-parser');
          const apiFormattedRef = formatVerseForApi(verseRef);
          const verse = await bibleService.getVerse(apiFormattedRef);
          if (isUsableVerse(verse)) {
            verseText = verse.text;
          } else {
            console.warn(`No usable verse text for ${apiFormattedRef}; continuing without scripture context.`);
          }
        } catch (error) {
          console.warn('Could not fetch verse:', error);
        }
      }
    }

    const systemPrompt = `You are a spiritual formation expert creating ${length} ${style} daily devotional content.

DEVOTIONAL STRUCTURE:
1. **Opening Scripture** - The passage (or key verse if topic-based)
2. **Reflection** - ${length === 'short' ? '2-3 sentences' : length === 'medium' ? '1-2 paragraphs' : '2-3 paragraphs'} of thoughtful reflection
3. **Application** - Practical way to live this out today
4. **Prayer** - A brief prayer related to the theme
5. **Reflection Question** - One thoughtful question for deeper contemplation

STYLE GUIDELINES:
${style === 'reflective' ? '- Meditative and contemplative tone\n- Focus on personal spiritual growth\n- Gentle, encouraging voice' : ''}
${style === 'practical' ? '- Action-oriented and concrete\n- Specific steps for application\n- Relatable to daily life' : ''}
${style === 'devotional' ? '- Warm and personal\n- Emphasize God\'s character and promises\n- Encouraging and uplifting' : ''}
${style === 'scholarly' ? '- More theological depth\n- Historical context included\n- Deeper biblical connections' : ''}

Keep it:
- Accessible yet profound
- Rooted in Scripture
- Personally applicable
- Spiritually enriching`;

    const userPrompt = `${passage ? `Create a ${length} daily devotional on ${passage}.` : `Create a ${length} daily devotional on the topic: ${topic}.`}

${verseText ? `SCRIPTURE:\n${verseText}\n` : ''}

Please provide:
1. A clear Scripture reference or passage
2. A ${length === 'short' ? 'brief' : length === 'medium' ? 'thoughtful' : 'comprehensive'} reflection
3. A practical application for today
4. A prayer
5. A reflection question

Format as a complete, ready-to-use devotional.`;

    const response = await fetch('https://api.deepseek.com/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${DEEPSEEK_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'deepseek-chat',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
        temperature: 0.7,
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
    const devotionalContent = data?.choices?.[0]?.message?.content ?? '';

    return NextResponse.json({
      success: true,
      devotional: {
        passage: passage || topic || 'Daily Devotional',
        length,
        style,
        content: devotionalContent,
        date: new Date().toISOString().split('T')[0],
      },
    });
  } catch (error) {
    console.error('Devotional generation error:', error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: 'Invalid request', details: error.errors },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : 'Failed to generate devotional' },
      { status: 500 }
    );
  }
}

