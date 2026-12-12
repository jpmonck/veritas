import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import {
  BibleDataService,
  formatCrossReferenceContext,
  orderCrossReferences,
  UNVERIFIED_CROSS_REFERENCE_INSTRUCTION,
} from '@/lib/services/bible-data-service';
import { isUsableVerse } from '@/lib/bible/verse-text';
import { extractVerseFromQuery, formatVerseForApi } from '@/lib/utils/verse-parser';
import { buildConceptMap } from '@/lib/services/concept-mapper-service';
import {
  isProviderTimeout,
  providerTimeoutMessage,
  providerTimeoutSignal,
} from '@/lib/services/provider-timeout';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { createClient } from '@supabase/supabase-js';
import {
  SERMON_AUDIENCE_VALUES,
  SERMON_DEFAULT_AUDIENCE,
  SERMON_DEFAULT_DURATION,
  SERMON_DEFAULT_STYLE,
  SERMON_DURATION_VALUES,
  SERMON_STYLE_VALUES,
} from '@/lib/sermon/options';

const DEEPSEEK_API_KEY = process.env.DEEPSEEK_API_KEY || '';

/**
 * A stalled reasoner must not hold the invocation until the platform kills it.
 *
 * A 30–60 minute sermon is the largest generation in the product: the prompt
 * asks for up to 9,000 words (~12,000 output tokens) and `deepseek-reasoner`
 * deliberates before it writes any of them, so a chat-sized budget would cut
 * real sermons off. 240 s is the smallest budget that still gives a full-length
 * reasoner sermon room, sits 60 s under this route's 300 s `maxDuration`, and
 * therefore expires while the handler can still answer with a timeout message
 * rather than leaving the reader with a killed connection.
 *
 * The cap is reachable inside this budget, arithmetically, at the slowest
 * output rate measured (171 tokens/second: 15,840 reasoning tokens in 92.6 s,
 * measured 2026-12-12). The largest cap is the 60-minute one — 15,840
 * manuscript+envelope tokens plus the 24,000 reasoning allowance = 39,840 —
 * which a full-length answer can spend in at most 39,840 / 171 ≈ 233.0 s, 7.0 s
 * inside 240 s. The 30- and 45-minute caps are 31,920 (≈186.7 s) and 35,880
 * (≈209.8 s). The timeout was not raised: every supported cap (the request
 * schema tops out at 60 minutes) fits, `maxDuration` is 300 s if a future
 * setting ever did not, and 240 s keeps a 60 s margin for the 504 the handler
 * still has to write.
 */
export const SERMON_TIMEOUT_MS = 240_000;

/** The platform ceiling for this route; keep it above `SERMON_TIMEOUT_MS`. */
export const maxDuration = 300;

/**
 * The two numbers the output budget is derived from: the speaking rate the word
 * target is built on (150 words/minute, shared by the prompt and this sizing)
 * and the tokens-per-word ratio the route already relies on — a 9,000-word
 * 60-minute manuscript is ~12,000 output tokens, so 4/3 tokens per word.
 */
export const SERMON_WORDS_PER_MINUTE = 150;
export const SERMON_TOKENS_PER_WORD = 4 / 3;

/**
 * The manuscript is the largest member of a JSON reply, not the whole reply.
 *
 * `sermonManuscript` travels beside `outline`, `congregationalHandout`,
 * `discussionGuide` and `lexicalIntegrations`; the prompt sizes only the
 * manuscript, so a cap equal to the manuscript's own tokens would cut the
 * envelope off. 20% is the allowance for those members.
 */
export const SERMON_ENVELOPE_ALLOWANCE = 0.2;

/**
 * How much flat headroom `deepseek-reasoner` gets for its deliberation pass.
 *
 * Reasoning tokens are billed against the same output budget as the manuscript,
 * and deliberation does not scale with manuscript length. Measured 2026-12-12 on
 * Philippians 2:1-11, expository: a 60-minute sermon reasoned for 5,604 tokens
 * before writing 16,458; one 30-minute request spent its *entire* 15,840-token
 * cap on reasoning and wrote nothing (`finish_reason: 'length'`, 0 content),
 * while an identical 30-minute request reasoned for 4,936 and finished. So a
 * multiplier of the manuscript estimate ties the allowance to the wrong
 * quantity: the old 2× gave a 30-minute sermon exactly 15,840 tokens, which is
 * the cap that run consumed and kept going. Any fixed multiple of the envelope
 * (3,960 / 7,920 / 11,880 / 15,840 for 15/30/45/60 minutes) can be too small.
 *
 * A flat 24,000 covers the largest observed trace (≥15,840 tokens and still
 * unfinished) with ~52% headroom, and costs nothing when it is not used:
 * `max_tokens` is a ceiling, not a reservation, so a reasoner that finishes in
 * 5,604 tokens is billed only for those. The bound on raising it is the
 * timeout, not the bill — see `SERMON_TIMEOUT_MS` for the 171 tokens/second
 * check that keeps every cap reachable.
 */
export const SERMON_REASONER_REASONING_ALLOWANCE = 24_000;

/**
 * The prompt's accepted range is the target ±10%, and the cap is sized from the
 * top of that range — not the target. A cap that covered only the target would
 * still cut off a reply the prompt explicitly asked for ("MUST be between X and
 * Y words"), which is the same prompt/cap disagreement in a smaller form.
 */
export const SERMON_PROMPT_TOLERANCE = 0.1;

/**
 * The provider's maximum output tokens, measured rather than read from a
 * reference: `GET https://api.deepseek.com/models` on 2026-12-12 reports
 * `max_output_tokens` 393,216 for both model names this route can request
 * (`deepseek-flash` and `deepseek-v4-pro`). The earlier pair here — 8,192 for
 * `deepseek-chat` and 65,536 for `deepseek-reasoner` — were historical
 * API-reference figures that this endpoint does not report, so the cap was
 * being sized against a ceiling a fraction of the real one. A request may
 * never ask for more than these.
 */
export const DEEPSEEK_CHAT_MAX_OUTPUT_TOKENS = 393_216;
export const DEEPSEEK_REASONER_MAX_OUTPUT_TOKENS = 393_216;

/**
 * The provider's default output ceiling when a request omits `max_tokens`,
 * measured on 2026-12-12: a prompt asking for 20,000 words with no
 * `max_tokens` returned `finish_reason: 'length'` at
 * `completion_tokens: 8192` (39,223 characters), while a 6,000-word request
 * finished at 3,922 tokens with `finish_reason: 'stop'`. That 8,192 default —
 * not a model limit — is what cut a 60-minute sermon off. It is named here as
 * the evidence for why every generation request must carry an explicit cap.
 */
export const DEEPSEEK_DEFAULT_MAX_OUTPUT_TOKENS = 8_192;

export type SermonModel = 'deepseek-chat' | 'deepseek-reasoner';

/**
 * The model rule: the reasoner for 30 minutes and up, chat below that.
 *
 * These two names are aliases, not distinct underlying models. `GET
 * https://api.deepseek.com/models` (2026-12-12) lists only `deepseek-flash`
 * and `deepseek-v4-pro`, and a request naming either alias resolves to
 * `deepseek-flash` (the response body's `model` field says so). The alias
 * still selects behaviour: `deepseek-reasoner` returns
 * `message.reasoning_content`, `deepseek-chat` does not. The reasoning
 * allowance in `sermonTokensForWords` therefore keys off the requested alias,
 * not off a second model, and the aliases must not be renamed here without
 * re-measuring that behaviour.
 */
export function sermonModelFor(durationMinutes: number): SermonModel {
  return durationMinutes >= 30 ? 'deepseek-reasoner' : 'deepseek-chat';
}

export function deepseekMaxOutputTokens(model: SermonModel): number {
  return model === 'deepseek-reasoner'
    ? DEEPSEEK_REASONER_MAX_OUTPUT_TOKENS
    : DEEPSEEK_CHAT_MAX_OUTPUT_TOKENS;
}

/** The word target the prompt asks for: 150 words per requested minute. */
export function sermonTargetWords(durationMinutes: number): number {
  return Math.max(1, Math.round(durationMinutes)) * SERMON_WORDS_PER_MINUTE;
}

/** The word range the prompt states, from the same tolerance it prints. */
export function sermonPromptRange(targetWords: number): { floor: number; ceiling: number } {
  return {
    floor: Math.round(targetWords * (1 - SERMON_PROMPT_TOLERANCE)),
    ceiling: Math.round(targetWords * (1 + SERMON_PROMPT_TOLERANCE)),
  };
}

/** The reasoning headroom a model's output budget carries; chat has no pass. */
export function sermonReasoningAllowance(model: SermonModel): number {
  return model === 'deepseek-reasoner' ? SERMON_REASONER_REASONING_ALLOWANCE : 0;
}

/** Output tokens needed to deliver `words`, including envelope and reasoning. */
export function sermonTokensForWords(words: number, model: SermonModel): number {
  const envelopeTokens = Math.ceil(
    words * SERMON_TOKENS_PER_WORD * (1 + SERMON_ENVELOPE_ALLOWANCE),
  );
  return envelopeTokens + sermonReasoningAllowance(model);
}

/** The largest word target that fits inside `tokens` for `model`. */
export function sermonWordsForTokens(tokens: number, model: SermonModel): number {
  const envelopeTokens = tokens - sermonReasoningAllowance(model);
  const tokensPerWord = SERMON_TOKENS_PER_WORD * (1 + SERMON_ENVELOPE_ALLOWANCE);
  return Math.max(0, Math.floor(envelopeTokens / tokensPerWord));
}

export interface SermonBudget {
  model: SermonModel;
  providerMaxOutputTokens: number;
  /** What the duration asks for (duration × 150). */
  requestedWords: number;
  /** What the prompt asks for; below `requestedWords` only when the cap cannot serve it. */
  targetWords: number;
  /** The `max_tokens` value sent to the provider; never above the provider maximum. */
  maxTokens: number;
  /** True when the provider ceiling forced a smaller word target. */
  reduced: boolean;
}

/**
 * Turn a requested duration into a word target and an output cap that agree.
 *
 * The original defect was a prompt demanding 9,000 words while the request sent
 * no `max_tokens` at all, so the provider's default ceiling cut the sermon off.
 * Sizing the cap from the top of the prompt's accepted word range fixes that as
 * long as the two are checked against the provider maximum. When they are not,
 * the word target gives: a clamp alone would keep the prompt demanding text the
 * cap forbids, which is the contradiction, not the fix. With the measured
 * 393,216 ceiling every supported duration fits with an order of magnitude to
 * spare — the 60-minute cap is 39,840 tokens, ~10% of it — so the clamp is
 * inert here; it stays so a future longer setting cannot reintroduce the bug
 * silently.
 */
export function planSermonBudget(durationMinutes: number): SermonBudget {
  const model = sermonModelFor(durationMinutes);
  const providerMaxOutputTokens = deepseekMaxOutputTokens(model);
  const requestedWords = sermonTargetWords(durationMinutes);
  const idealTokens = sermonTokensForWords(sermonPromptRange(requestedWords).ceiling, model);

  if (idealTokens <= providerMaxOutputTokens) {
    return {
      model,
      providerMaxOutputTokens,
      requestedWords,
      targetWords: requestedWords,
      maxTokens: idealTokens,
      reduced: false,
    };
  }

  // The provider maximum is fixed, so the word target is what gives. Invert the
  // sizing for the largest range top that fits, then step down for rounding —
  // the loop runs at most a couple of times.
  const deliverableWords = sermonWordsForTokens(providerMaxOutputTokens, model);
  let targetWords = Math.max(1, Math.floor(deliverableWords / (1 + SERMON_PROMPT_TOLERANCE)));
  while (targetWords > 1 && sermonPromptRange(targetWords).ceiling > deliverableWords) {
    targetWords -= 1;
  }
  // `targetWords` above is the largest word target whose range top fits the
  // ceiling, so a cap derived from it would sit within one token of the
  // provider maximum. Send the maximum itself: a cap is not a reservation, and
  // the reduced plan is already the most the provider can deliver.
  const maxTokens = providerMaxOutputTokens;

  return {
    model,
    providerMaxOutputTokens,
    requestedWords,
    targetWords,
    maxTokens,
    reduced: true,
  };
}

/**
 * The accepted durations, styles and audiences, and their labels, live in
 * `lib/sermon/options.ts` — one pure module the client form imports too, so the
 * options a reader is offered and the options this route accepts cannot drift
 * apart.
 *
 * Two invariants bind the duration list, and both are checked in
 * `tests/api/sermon-output-budget.test.ts`:
 *
 *  - the schema below is built from the module's derived value tuple, so a
 *    duration added there is accepted by the route with no second edit;
 *  - every value must produce a cap reachable inside `SERMON_TIMEOUT_MS` at the
 *    slowest measured rate (171 tokens/second). The allowance is flat and the
 *    timeout is fixed, so a duration long enough pushes its cap past what 240 s
 *    can emit — roughly 64 minutes at the current 3,960 / 31,920 / 35,880 /
 *    39,840 caps. Adding a longer setting without re-deriving the allowance or
 *    raising the timeout must fail that test rather than silently ship a cap the
 *    request can never finish.
 */
const SermonRequestSchema = z.object({
  passage: z.string().min(1),
  duration: z.enum(SERMON_DURATION_VALUES).optional().default(SERMON_DEFAULT_DURATION),
  style: z.enum(SERMON_STYLE_VALUES).optional().default(SERMON_DEFAULT_STYLE),
  audience: z.enum(SERMON_AUDIENCE_VALUES).optional().default(SERMON_DEFAULT_AUDIENCE),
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
        // Use formatVerseForApi to properly format chapter ranges for Bible APIs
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

    // Get original language data and cross-references
    // Use formatted reference for display, but API-formatted for actual API calls
    const apiFormattedRef = verseRef ? formatVerseForApi(verseRef) : null;
    const originalLangData = apiFormattedRef ? await bibleService.getOriginalLanguageData(apiFormattedRef) : [];
    const crossRefs = apiFormattedRef ? await bibleService.getCrossReferences(apiFormattedRef) : [];

    const lexicalHighlights = deriveLexicalHighlights(originalLangData);
    const lexicalSummary = lexicalHighlights.length > 0 ? formatLexicalSummary(lexicalHighlights) : null;
    const conceptTerm = derivePrimaryConceptTerm(originalLangData);

    let conceptSummaryBlock = '';
    let conceptFocus: ConceptFocus | null = null;

    if (conceptTerm) {
      try {
        const conceptMapResult = await buildConceptMap(conceptTerm);
        conceptFocus = summarizeConceptMap(conceptTerm, conceptMapResult);
        conceptSummaryBlock = conceptFocus.summaryBlock;
      } catch (error) {
        console.warn('Concept map generation failed:', error);
      }
    }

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

    // One budget decides both what the prompt asks for and what `max_tokens`
    // permits, so the two can never disagree. See `planSermonBudget`.
    const durationMinutes = parseInt(duration);
    const budget = planSermonBudget(durationMinutes);
    const model = budget.model;
    const targetWords = budget.targetWords;
    // The cap covers the top of this range, so every number the prompt prints
    // below is deliverable by the request that carries it.
    const promptRange = sermonPromptRange(targetWords);
    
    // Calculate word counts for each section
    const introWords = Math.max(150, Math.floor(targetWords * 0.05)); // ~5% for introduction
    const bodyWords = Math.floor(targetWords * 0.75); // ~75% for body (main content)
    const conclusionWords = Math.max(300, Math.floor(targetWords * 0.15)); // ~15% for conclusion
    
    const userPrompt = `Prepare a ${duration}-minute ${style} sermon on ${passage}.

⚠️ CRITICAL WORD COUNT REQUIREMENT ⚠️
Based on 150 words per minute speaking rate, this sermon MUST be between ${promptRange.floor} and ${promptRange.ceiling} words (${targetWords} words target, ±10% acceptable range).

BREAKDOWN BY SECTION:
- Introduction: ${introWords} words (~${Math.round(introWords / 150 * 10) / 10} minutes)
- Body: ${bodyWords} words (~${Math.round(bodyWords / 150 * 10) / 10} minutes) - THIS IS THE MAIN CONTENT
- Conclusion: ${conclusionWords} words (~${Math.round(conclusionWords / 150 * 10) / 10} minutes)

⚠️ MANDATORY REQUIREMENTS:
1. The TOTAL word count MUST be between ${promptRange.floor}-${promptRange.ceiling} words
2. Write a FULL, COMPLETE manuscript - NOT an outline or summary
3. Every point needs FULL development with complete sentences and paragraphs
4. If you find yourself below the target, EXPAND your content:
   - Add more explanation and illustration to each point
   - Include additional biblical examples or cross-references
   - Develop theological implications more deeply
   - Add more practical application
   - Expand transitions between points
5. Count your words as you write to ensure you hit the target range

${verseText ? `PASSAGE TEXT (${verseRef?.formatted || passage}):\n${verseText}` : ''}

${originalLangData.length > 0 ? `ORIGINAL LANGUAGE INSIGHTS:\n${JSON.stringify(originalLangData.slice(0, 10), null, 2)}` : ''}

${crossRefs.length > 0 ? `${formatCrossReferenceContext(orderCrossReferences(crossRefs).slice(0, 5))}\n\n${UNVERIFIED_CROSS_REFERENCE_INSTRUCTION}` : ''}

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

⚠️ FINAL WORD COUNT REMINDER ⚠️
The sermon manuscript MUST be between ${promptRange.floor} and ${promptRange.ceiling} words total (target: ${targetWords} words). 

Before you finish writing:
- Count your words
- If below ${promptRange.floor} words: EXPAND your content significantly - add more detail, examples, explanation
- If above ${promptRange.ceiling} words: Trim unnecessary repetition, but keep all essential content
- This needs to fill ${duration} full minutes when delivered at a normal speaking pace (150 words/minute)

Write a complete, ready-to-preach sermon manuscript with full paragraphs and complete thoughts. Every section must be fully developed, not abbreviated.`;

    const contextAddendum = [
      lexicalSummary ? `LEXICAL INTELLIGENCE (integrate these insights explicitly):\n${lexicalSummary}` : null,
      conceptSummaryBlock ? `CROSS-TESTAMENT CONCEPT FOCUS:\n${conceptSummaryBlock}` : null,
    ]
      .filter(Boolean)
      .join('\n\n');

    const responseFormat = `Respond ONLY with valid JSON matching this TypeScript schema (no code fences or commentary):
{
  "mainPoint": string,
  "sermonManuscript": string,
  "outline": {
    "title": string,
    "introduction": string,
    "points": Array<{
      "title": string,
      "summary": string,
      "scriptureSupport": string[]
    }>,
    "applications": string[],
    "conclusion": string
  },
  "congregationalHandout": {
    "summary": string,
    "keyTakeaways": string[],
    "memoryVerse": string,
    "reflectionQuestions": string[]
  },
  "discussionGuide": {
    "focus": string,
    "icebreaker": string,
    "discussionQuestions": string[],
    "prayerFocus": string
  },
  "lexicalIntegrations": Array<{
    "strongsNumber": string,
    "lemma": string,
    "language": string,
    "usage": string
  }>
}`;

    const augmentedPrompt = contextAddendum
      ? `${userPrompt}

${contextAddendum}

${responseFormat}`
      : `${userPrompt}

${responseFormat}`;

    // Model selection is `sermonModelFor`: DeepSeek Reasoner for longer, more
    // comprehensive sermons (30 minutes and up), `deepseek-chat` below that.
    
    // Call DeepSeek. The signal is the whole point: without it a stalled socket
    // holds this handler until the platform kills it, and the reader cannot tell
    // that from any other failure. The timeout is not retried — one reasoner
    // sermon can already take minutes, and a second attempt would spend the
    // route's remaining wall budget re-doing work the reader is still waiting on.
    //
    // The body read is inside the same guard because the abort covers it too: a
    // provider that sends headers and then stalls mid-body is the same failure,
    // and `response.json()` is where that one surfaces.
    // `finish_reason` and `reasoning_content` are read below to tell a finished
    // sermon from a completion that stopped at the provider's output budget.
    //
    // `max_tokens` is the budget that makes that distinction meaningful: it is
    // sized from the same word target the prompt states (see
    // `planSermonBudget`), so the prompt never asks for more than the cap can
    // deliver. Omitting it left the ceiling to the provider's default, which is
    // below a 60-minute manuscript — the defect this constant pair fixes.
    let data: { choices?: SermonCompletionChoice[] };
    try {
      const response = await fetch('https://api.deepseek.com/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${DEEPSEEK_API_KEY}`,
        },
        body: JSON.stringify({
          model: model,
          // The user message is the built prompt, not the base one: the schema
          // and the lexical/concept addendum live in `augmentedPrompt`. Sending
          // `userPrompt` left the model with no instruction to answer in JSON,
          // so every parse missed and `outline`, `congregationalHandout` and
          // `discussionGuide` were stored null on every sermon. The added text
          // is input tokens (schema + at most the lexical summary and concept
          // block), which is intended and bounded.
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: augmentedPrompt },
          ],
          temperature: 0.7, // Slightly higher for creative sermon development
          max_tokens: budget.maxTokens,
        }),
        signal: providerTimeoutSignal(SERMON_TIMEOUT_MS),
      });

      if (!response.ok) {
        const errText = await response.text();
        return NextResponse.json(
          { success: false, error: `DeepSeek error: ${response.status} ${errText}` },
          { status: 500 }
        );
      }

      data = await response.json();
    } catch (fetchError) {
      // A timeout is the model not answering, not a bad request: say that, and
      // answer 504 so a caller can separate it from the `DeepSeek error: 401`
      // body above without parsing prose.
      if (isProviderTimeout(fetchError)) {
        return NextResponse.json(
          {
            success: false,
            code: 'timeout',
            error: providerTimeoutMessage('Sermon generation', SERMON_TIMEOUT_MS),
          },
          { status: 504 }
        );
      }
      throw fetchError;
    }

    // A 200 is not a sermon. The provider answers 200 with
    // `finish_reason: 'length'` when the output budget is spent, and
    // `deepseek-reasoner` spends that budget on reasoning tokens before it
    // writes any content, so a long sermon can come back empty or as JSON cut
    // off before it closed. Parsing that and falling back to `fallbackMainPoint`
    // would wrap an empty manuscript in `success: true`; name the failure
    // instead. The 15-minute `deepseek-chat` path shares this code, and an empty
    // completion is a failure from either model.
    //
    // Status 500, not the 504 of a genuine timeout: the provider answered, it
    // simply did not finish. The body keeps the route's existing
    // `{ success: false, error }` shape and carries no `code: 'timeout'`.
    const completionFailure = describeCompletionFailure(data);
    if (completionFailure) {
      return NextResponse.json(
        { success: false, error: completionFailure },
        { status: 500 }
      );
    }

    const aiContent: string = data?.choices?.[0]?.message?.content ?? '';

    const parsed = safeParseSermonResponse(aiContent);
    const manuscript = parsed?.sermonManuscript ?? aiContent;
    const fallbackMainPoint = extractMainPoint(manuscript);
    const mainPoint = parsed?.mainPoint ?? fallbackMainPoint ?? 'Main point to be determined from the sermon content';

    const actualWordCount = manuscript.split(/\s+/).filter((word) => word.length > 0).length;

    const lexicalIntegrations =
      parsed?.lexicalIntegrations ??
      lexicalHighlights.map((highlight) => ({
        strongsNumber: highlight.strongsNumber ?? '',
        lemma: highlight.lemma ?? highlight.word,
        language: highlight.language,
        usage: highlight.definition ?? '',
      }));

    let sermonRunId: string | null = null;
    try {
      const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
      const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

      if (supabaseUrl && supabaseServiceKey) {
        const supabaseService = createClient(supabaseUrl, supabaseServiceKey);

        let userId: string | null = null;
        try {
          const supabaseUser = await createServerSupabaseClient();
          if (supabaseUser) {
            const { data: { user }, error: userError } = await supabaseUser.auth.getUser();
            if (!userError && user) {
              userId = user.id;
            }
          }
        } catch (authError) {
          console.warn('Unable to retrieve user for sermon run:', authError);
        }

        const insertPayload = {
          user_id: userId,
          passage,
          duration,
          style,
          audience,
          include_illustrations: includeIllustrations,
          include_application: includeApplication,
          personal_anecdotes: personalAnecdotes?.trim() || null,
          main_point: mainPoint,
          manuscript: { text: manuscript },
          outline: parsed?.outline ?? null,
          congregational_handout: parsed?.congregationalHandout ?? null,
          discussion_guide: parsed?.discussionGuide ?? null,
          lexical_highlights: lexicalHighlights,
          lexical_integrations: lexicalIntegrations,
          concept_focus: conceptFocus,
          target_word_count: targetWords,
          actual_word_count: actualWordCount,
          audio_content_hash: null,
          audio_size: null,
          audio_format: null,
        };

        const { data: inserted, error: insertError } = await supabaseService
          .from('sermon_runs')
          .insert(insertPayload)
          .select('id')
          .single();

        if (insertError) {
          console.warn('Failed to persist sermon run:', insertError.message);
        } else if (inserted) {
          sermonRunId = inserted.id;
        }
      }
    } catch (storeError) {
      console.warn('Sermon persistence error:', storeError);
    }

    return NextResponse.json({
      success: true,
      sermon: {
        id: sermonRunId ?? undefined,
        passage,
        duration,
        style,
        audience,
        mainPoint,
        manuscript,
        outline: parsed?.outline ?? null,
        congregationalHandout: parsed?.congregationalHandout ?? null,
        discussionGuide: parsed?.discussionGuide ?? null,
        lexicalHighlights,
        lexicalIntegrations,
        conceptFocus,
        targetWordCount: targetWords,
        actualWordCount,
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

function extractMainPoint(content: string): string | null {
  if (!content) return null;
  const mainPointMatch = content.match(/(?:main point|big idea|central truth)[:\s]+(.*?)(?:\n|$)/i);
  if (mainPointMatch) {
    return mainPointMatch[1].trim();
  }

  const lines = content.split('\n');
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].toLowerCase().includes('main point') || lines[i].toLowerCase().includes('big idea')) {
      const cleaned = lines[i].replace(/^(main point|big idea|central truth)[:\s]*/i, '').trim();
      if (cleaned) {
        return cleaned;
      }
    }
  }

  const firstSentenceMatch = content.match(/^(.*?\.)(\s|$)/);
  if (firstSentenceMatch) {
    return firstSentenceMatch[1].trim();
  }

  return null;
}

type SupportedLanguage = 'greek' | 'hebrew' | 'aramaic';

interface LexicalHighlight {
  key: string;
  word: string;
  lemma?: string | null;
  transliteration?: string | null;
  strongsNumber?: string | null;
  language: SupportedLanguage;
  definition?: string | null;
  semanticDomains: string[];
  clauseDomains: string[];
  frequency?: number;
  contextWindow?: string | null;
}

interface ConceptFocus {
  term: string;
  matchedDomains: string[];
  languages: Array<{
    language: SupportedLanguage;
    highlight: string;
    keyPassages: string[];
  }>;
  summaryBlock: string;
}

interface AiSermonPayload {
  mainPoint?: string;
  sermonManuscript?: string;
  outline?: {
    title?: string;
    introduction?: string;
    points?: Array<{
      title?: string;
      summary?: string;
      scriptureSupport?: string[];
    }>;
    applications?: string[];
    conclusion?: string;
  };
  congregationalHandout?: {
    summary?: string;
    keyTakeaways?: string[];
    memoryVerse?: string;
    reflectionQuestions?: string[];
  };
  discussionGuide?: {
    focus?: string;
    icebreaker?: string;
    discussionQuestions?: string[];
    prayerFocus?: string;
  };
  lexicalIntegrations?: Array<{
    strongsNumber?: string;
    lemma?: string;
    language?: string;
    usage?: string;
  }>;
}

interface SermonCompletionChoice {
  finish_reason?: string;
  message?: { content?: string; reasoning_content?: string };
}

function deriveLexicalHighlights(words: any[], limit = 8): LexicalHighlight[] {
  if (!Array.isArray(words) || words.length === 0) {
    return [];
  }

  const map = new Map<string, LexicalHighlight>();

  for (const entry of words) {
    if (!entry || typeof entry !== 'object') continue;

    const strongs = typeof entry.strongsNumber === 'string' ? entry.strongsNumber : null;
    const key =
      strongs ??
      `${entry.originalLanguage || 'unknown'}:${entry.word || entry.lemma || 'unknown'}:${entry.transliteration || ''}`;

    const existing = map.get(key);
    const semanticDomains = Array.isArray(entry.semanticDomains) ? entry.semanticDomains.filter(Boolean) : [];
    const clauseDomains = Array.isArray(entry.bhsaClauseDomains) ? entry.bhsaClauseDomains.filter(Boolean) : [];

    if (!existing) {
      map.set(key, {
        key,
        word: entry.word || entry.lemma || '—',
        lemma: entry.lemma || entry.word || null,
        transliteration: entry.transliteration || null,
        strongsNumber: strongs,
        language: entry.originalLanguage || 'hebrew',
        definition: entry.definition || null,
        semanticDomains,
        clauseDomains,
        frequency: typeof entry.frequency === 'number' ? entry.frequency : undefined,
        contextWindow: entry.contextWindow || null,
      });
    } else {
      existing.semanticDomains = mergeUnique(existing.semanticDomains, semanticDomains);
      existing.clauseDomains = mergeUnique(existing.clauseDomains, clauseDomains);
      if (!existing.definition && entry.definition) {
        existing.definition = entry.definition;
      }
      if (typeof entry.frequency === 'number') {
        existing.frequency = Math.max(existing.frequency ?? 0, entry.frequency);
      }
    }
  }

  return Array.from(map.values()).slice(0, limit);
}

function formatLexicalSummary(highlights: LexicalHighlight[]): string {
  return highlights
    .map((highlight) => {
      const parts: string[] = [];
      const languageLabel = highlight.language ? highlight.language.toUpperCase() : 'ORIGINAL';
      const transliteration = highlight.transliteration ? ` (${highlight.transliteration})` : '';
      parts.push(`${languageLabel}: ${highlight.word}${transliteration}`);
      if (highlight.strongsNumber) {
        parts.push(`Strong's ${highlight.strongsNumber}`);
      }
      if (highlight.definition) {
        parts.push(`Definition: ${highlight.definition}`);
      }
      if (highlight.semanticDomains.length > 0) {
        parts.push(`Domains: ${highlight.semanticDomains.join(', ')}`);
      }
      if (highlight.clauseDomains.length > 0) {
        parts.push(`Clause Roles: ${highlight.clauseDomains.join(', ')}`);
      }
      if (typeof highlight.frequency === 'number') {
        parts.push(`Frequency: ${highlight.frequency}×`);
      }
      return `- ${parts.join(' • ')}`;
    })
    .join('\n');
}

function derivePrimaryConceptTerm(words: any[]): string | null {
  if (!Array.isArray(words) || words.length === 0) {
    return null;
  }

  const counts = new Map<string, { count: number; label: string }>();

  for (const entry of words) {
    const domains = Array.isArray(entry?.semanticDomains) ? entry.semanticDomains : [];
    for (const domain of domains) {
      if (!domain || typeof domain !== 'string') continue;
      const normalized = domain.toLowerCase();
      const current = counts.get(normalized);
      if (current) {
        current.count += 1;
      } else {
        counts.set(normalized, { count: 1, label: domain });
      }
    }
  }

  if (counts.size === 0) {
    return null;
  }

  const sorted = Array.from(counts.entries()).sort((a, b) => b[1].count - a[1].count);
  return sorted[0][1].label;
}

function summarizeConceptMap(term: string, conceptMap: Awaited<ReturnType<typeof buildConceptMap>>): ConceptFocus {
  const languages: ConceptFocus['languages'] = [];
  const summaryLines: string[] = [];

  for (const languageEntry of conceptMap.languages) {
    if (!languageEntry.words || languageEntry.words.length === 0) continue;
    const topWord = languageEntry.words[0];
    const books = Object.keys(topWord.books || {});
    const keyPassages = languageEntry.words
      .flatMap((word) => word.occurrences ?? [])
      .slice(0, 3)
      .map((occurrence) => occurrence.passage)
      .filter(Boolean);

    const highlight = `${topWord.lemma} (${topWord.strongsNumber}) — ${topWord.definition}${
      books.length > 0 ? ` • Books: ${books.slice(0, 3).join(', ')}` : ''
    }`;

    languages.push({
      language: languageEntry.language,
      highlight,
      keyPassages,
    });
    summaryLines.push(`- ${capitalize(languageEntry.language)}: ${highlight}`);
  }

  const summaryBlock = [`Focus Term: ${term}`, ...summaryLines].join('\n');

  return {
    term,
    matchedDomains: conceptMap.matchedDomains,
    languages,
    summaryBlock,
  };
}

/**
 * Name why a 200 completion is unusable, or return `null` when it is a normal
 * answer.
 *
 * Mirrors the `CommentaryCompletionError` classification added in 5de0fa8 but
 * answers in this route's own `{ success: false, error }` shape. The request now
 * carries a `max_tokens` sized from the same word target the prompt states, so
 * this message should only be reachable when the provider stops early despite
 * the budget — the point is to name it, not to hide it.
 */
function describeCompletionFailure(
  data: { choices?: SermonCompletionChoice[] } | undefined
): string | null {
  const choice = data?.choices?.[0];
  const content = choice?.message?.content ?? '';
  const reasoning = choice?.message?.reasoning_content;
  const trimmed = content.trim();

  if (choice?.finish_reason === 'length') {
    const cause = !trimmed
      ? reasoning
        ? 'the reasoning pass consumed the whole output budget before any content was written ' +
          '(with deepseek-reasoner the reasoning tokens count against that budget)'
        : 'the provider wrote no content at all'
      : looksLikeUnclosedJson(content)
        ? 'the response was cut off before the JSON closed'
        : 'the response was cut off before it finished';
    const reasonerNote =
      reasoning && trimmed
        ? ' With deepseek-reasoner the reasoning tokens count against the same output budget.'
        : '';
    return (
      `Sermon generation failed: the provider stopped at its output token limit ` +
      `(finish_reason: "length"), so ${cause}.${reasonerNote} ` +
      'This is a truncated completion, not a finished sermon, and nothing was saved.'
    );
  }

  if (!trimmed) {
    return (
      'Sermon generation failed: DeepSeek returned an empty completion with no ' +
      'finish_reason explaining it, so no sermon manuscript was written.'
    );
  }

  return null;
}

/** True when the text opens a JSON object that never closes. */
function looksLikeUnclosedJson(text: string): boolean {
  const firstBrace = text.indexOf('{');
  if (firstBrace === -1) return false;
  return text.lastIndexOf('}') <= firstBrace;
}

function safeParseSermonResponse(content: string): AiSermonPayload | null {
  if (!content || typeof content !== 'string') {
    return null;
  }

  const jsonBlock = extractJsonBlock(content);
  if (!jsonBlock) {
    return null;
  }

  try {
    return JSON.parse(jsonBlock) as AiSermonPayload;
  } catch (error) {
    console.warn('Failed to parse sermon JSON response:', error);
    return null;
  }
}

function extractJsonBlock(text: string): string | null {
  const trimmed = text.trim();
  if (trimmed.startsWith('{') && trimmed.endsWith('}')) {
    return trimmed;
  }

  const firstBrace = trimmed.indexOf('{');
  const lastBrace = trimmed.lastIndexOf('}');
  if (firstBrace === -1 || lastBrace === -1 || lastBrace <= firstBrace) {
    return null;
  }

  return trimmed.slice(firstBrace, lastBrace + 1);
}

function mergeUnique(primary: string[], additional: string[]): string[] {
  const set = new Set<string>();
  for (const value of primary) {
    if (value) set.add(value);
  }
  for (const value of additional) {
    if (value) set.add(value);
  }
  return Array.from(set);
}

function capitalize(value: string): string {
  if (!value) return value;
  return value.charAt(0).toUpperCase() + value.slice(1);
}
