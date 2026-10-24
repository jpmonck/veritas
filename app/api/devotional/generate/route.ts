/**
 * `POST /api/devotional/generate` — generate a daily devotional from a passage
 * or a topic.
 *
 * Translation policy for this surface:
 * - Callers may name an edition with `version`; `ESV` is the default when they
 *   do not, and the same default applies to this app's devotional UI, which
 *   sends no version field.
 * - The edition actually served is read from `verse.version` (never assumed
 *   from the request) and returned as `devotional.scripture`. When the ESV
 *   provider has no key or no text, the WEB is served and the response says so.
 * - If no Scripture can be fetched at all, generation continues without it —
 *   an absent verse is better than an invented one — and the prompt forbids the
 *   model from quoting or reconstructing text.
 */
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { BibleDataService } from '@/lib/services/bible-data-service';
import {
  devotionalScripturePrompt,
  devotionalScriptureSummary,
  fetchDevotionalScripture,
} from '@/lib/services/devotional-scripture';

const DEEPSEEK_API_KEY = process.env.DEEPSEEK_API_KEY || '';

/**
 * Editions `BibleDataService` can answer. ESV is the default when the caller
 * does not ask for one: there is no request field for a translation on this
 * surface's UI, so the default has to be stated rather than implied. If the ESV
 * provider has no text (no `ESV_API_KEY`, or the verse is missing), the service
 * serves the WEB and the response says so — the reader is never told they are
 * reading ESV.
 */
const DEVOTIONAL_VERSIONS = ['ESV', 'KJV', 'NIV', 'NASB', 'CSB', 'NLT', 'NRSVUE'] as const;
const DEFAULT_VERSION = 'ESV';

const DevotionalRequestSchema = z.object({
  passage: z.string().optional(),
  topic: z.string().optional(),
  length: z.enum(['short', 'medium', 'long']).optional().default('medium'),
  style: z.enum(['reflective', 'practical', 'devotional', 'scholarly']).optional().default('reflective'),
  // Optional so existing callers keep working; ESV is the documented default.
  version: z.enum(DEVOTIONAL_VERSIONS).optional().default(DEFAULT_VERSION),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { passage, topic, length, style, version } = DevotionalRequestSchema.parse(body);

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

    // Record the edition the provider actually served, not the one requested.
    // A miss is not fatal: the devotional continues without Scripture and the
    // prompt forbids the model from supplying a quotation from memory.
    const scripture = await fetchDevotionalScripture(bibleService, passage, version);
    if (!scripture.ok && passage) {
      console.warn(
        `[Devotional] No Scripture text for ${passage} ` +
          `(requested ${version}): ${scripture.reason}` +
          `${scripture.detail ? ` - ${scripture.detail}` : ''}. ` +
          'Continuing without Scripture; the prompt forbids quoting verse text.'
      );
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

SCRIPTURE HANDLING:
- The only Scripture text available to you is the text supplied in the user message. Print no other verse text.
- Never attribute wording to a translation that is not named in the supplied text.
- Never invent, reconstruct, or "recall" a verse quotation to fill a gap.

Keep it:
- Accessible yet profound
- Rooted in Scripture
- Personally applicable
- Spiritually enriching`;

    const userPrompt = `${passage ? `Create a ${length} daily devotional on ${passage}.` : `Create a ${length} daily devotional on the topic: ${topic}.`}

${devotionalScripturePrompt(scripture)}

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
        // Provenance for the text the model was given. `null` means no Scripture
        // was available at all, so nothing in `content` should be a quotation.
        scripture: scripture.ok ? devotionalScriptureSummary(scripture.scripture) : null,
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
