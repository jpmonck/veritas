/**
 * Daily Devotional Cron Job
 * 
 * This endpoint runs daily (via Vercel Cron or external scheduler)
 * to send devotionals to subscribed users at their preferred time.
 * 
 * Schedule: once during each UTC hour. Each run sends to subscribers whose
 * local hour matches the time stored on their subscription.
 * 
 * Security: Protected by CRON_SECRET environment variable
 *
 * Translation provenance: `preferred_translation` is a request, not a promise.
 * The edition the provider actually served is recorded next to the devotional
 * (`devotional_sent_log.devotional_content.scripture`), named in the model
 * prompt, and labelled in the email. NASB/CSB/KJV requests that fall back to
 * the public-domain WEB are disclosed rather than silently relabelled.
 */

import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { readBearerToken, safeCompare } from '@/lib/security/timing-safe'
import { EmailService } from '@/lib/services/email-service'
import { BibleDataService } from '@/lib/services/bible-data-service'
import {
  devotionalScripturePrompt,
  devotionalScriptureSummary,
  fetchDevotionalScripture,
  type DevotionalScriptureSummary,
} from '@/lib/services/devotional-scripture'
import { getDailyPassage } from './reading-plan'
import { isDue, localClock, preferredHour } from './schedule'

export const maxDuration = 60

export async function GET(request: NextRequest) {
  return await handleCron(request)
}

export async function POST(request: NextRequest) {
  return await handleCron(request)
}

async function handleCron(request: NextRequest) {
  // Fail closed when the deployment has no secret. The previous version ran the
  // job for anyone in that case, and treated an attacker-supplied
  // `x-vercel-cron-secret` header as proof of a Vercel cron call.
  //
  // Vercel Cron sends `Authorization: Bearer $CRON_SECRET` when the variable is
  // configured; external schedulers can send the same header. No other header
  // is accepted as authentication.
  const cronSecret = process.env.CRON_SECRET

  if (!cronSecret) {
    console.error('[Cron] CRON_SECRET is not configured; refusing to run.')
    return NextResponse.json(
      { error: 'Cron is not configured: CRON_SECRET is unset.' },
      { status: 503 },
    )
  }

  const token = readBearerToken(request.headers.get('authorization'))
  if (!token || !safeCompare(token, cronSecret)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  // Configuration faults are reported the same way as a missing CRON_SECRET:
  // as a 503 that names the variable, so a failed invocation is visible in
  // Vercel's cron history instead of surfacing as an unexplained 500 or, worse,
  // as a 200 that quietly sent nothing. Read at request time, not at module
  // load, so the check reflects this deployment's environment.
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!supabaseUrl || !supabaseKey) {
    console.error('[Cron] Supabase is not configured; refusing to run.')
    return NextResponse.json(
      {
        error:
          'Cron is not configured: NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY is unset.',
      },
      { status: 503 },
    )
  }

  try {
    const supabase = createClient(supabaseUrl, supabaseKey)
    const emailService = new EmailService()
    
    const now = new Date()
    console.log(`[Cron] Running daily devotional job at ${now.toISOString()}`)

    const { data: subscriptions, error: subError } = await supabase
      .from('devotional_subscriptions')
      .select('*')
      .eq('enabled', true)

    if (subError) {
      console.error('[Cron] Error fetching subscriptions:', subError)
      return NextResponse.json({ error: 'Database error' }, { status: 500 })
    }

    if (!subscriptions || subscriptions.length === 0) {
      console.log('[Cron] No active subscriptions')
      return NextResponse.json({ success: true, sent: 0, message: 'No active subscriptions' })
    }

    console.log(`[Cron] Found ${subscriptions.length} active subscriptions`)

    let sentCount = 0
    let skippedCount = 0
    let errorCount = 0
    const errors: string[] = []
    // Writes that failed *after* the email was accepted. The reader has their
    // devotional; these must not be counted as send failures, but they do
    // matter — an unrecorded send is one the next hourly run can repeat.
    const warnings: string[] = []
    const ready: Array<{
      subscription: (typeof subscriptions)[number]
      localDate: string
      passage: string
      key: string
    }> = []

    for (const subscription of subscriptions) {
      const clock = localClock(now, subscription.timezone || 'UTC')
      if (!isDue(clock.hour, preferredHour(subscription.preferred_time))) {
        skippedCount++
        continue
      }

      const { data: alreadySent, error: sentLookupError } = await supabase
        .from('devotional_sent_log')
        .select('id')
        .eq('user_id', subscription.user_id)
        .eq('date', clock.date)
        .maybeSingle()

      if (sentLookupError) {
        // Not being able to answer "was this already sent?" is not a reason to
        // send again: skip this subscriber for this hour and say why. The
        // catch-up hour will try the lookup once more.
        errorCount++
        errors.push(
          `Could not check whether ${subscription.email} was already sent for ${clock.date}: ` +
            `${sentLookupError.message}. Skipped to avoid a duplicate.`,
        )
        continue
      }

      if (alreadySent) {
        skippedCount++
        continue
      }

      const passage = getDailyPassage(new Date(`${clock.date}T12:00:00Z`))
      const length = subscription.preferred_length || 'medium'
      const style = subscription.preferred_style || 'devotional'
      const version = subscription.preferred_translation || 'ESV'
      ready.push({
        subscription,
        localDate: clock.date,
        passage,
        key: `${passage}|${length}|${style}|${version}`,
      })
    }

    // Nothing can be generated without the model. Checked here rather than
    // inside `generateDevotional` so the failure is a 503 naming the variable
    // instead of a 500 for whatever the first subscriber's request returned.
    if (ready.length > 0 && !process.env.DEEPSEEK_API_KEY) {
      console.error('[Cron] DEEPSEEK_API_KEY is not configured; refusing to generate.')
      return NextResponse.json(
        { error: 'Cron is not configured: DEEPSEEK_API_KEY is unset.' },
        { status: 503 },
      )
    }

    const generated = new Map<
      string,
      { title: string; passage: string; content: string; scripture: DevotionalScriptureSummary | null }
    >()
    for (const item of ready) {
      if (generated.has(item.key)) continue
      const [passage, length, style, version] = item.key.split('|')
      try {
        generated.set(
          item.key,
          await generateDevotional(
            passage,
            length as 'short' | 'medium' | 'long',
            style as 'reflective' | 'practical' | 'devotional' | 'scholarly',
            version,
          ),
        )
      } catch (error: any) {
        // One generated devotional is shared by every subscriber on the same
        // passage and preferences. A provider outage used to throw out of this
        // loop and fail the whole invocation, so nobody on any other passage
        // received anything. Record the failure and carry on with the rest.
        const errorMsg = `Failed to generate the devotional for ${passage}: ${error.message}`
        errors.push(errorMsg)
        console.error(`[Cron] ${errorMsg}`)
      }
    }

    for (const item of ready) {
      const devotional = generated.get(item.key)
      if (!devotional) {
        // Already reported once, against the passage the subscriber shares.
        errorCount++
        continue
      }
      try {
        const emailResult = await emailService.sendDevotionalEmail(item.subscription.email, {
          title: devotional.title || 'Daily Devotional',
          passage: devotional.passage || item.passage,
          content: devotional.content || '',
          date: item.localDate,
          // The edition the provider actually served, so the email can label
          // its Scripture honestly (and disclose a WEB stand-in).
          scripture: devotional.scripture,
        })

        if (!emailResult.success) {
          throw new Error(emailResult.error || 'Email send failed')
        }

        // The email is already out at this point. If the log row cannot be
        // written, the +1 hour catch-up run will not see it and can send the
        // same reader a second devotional; say so loudly rather than discarding
        // the error the way `.insert()` alone did.
        const { error: logError } = await supabase.from('devotional_sent_log').insert({
          user_id: item.subscription.user_id,
          date: item.localDate,
          devotional_content: devotional,
        })
        if (logError) {
          const warningMsg =
            `Sent to ${item.subscription.email} for ${item.localDate} but could not record it ` +
            `(${logError.message}); the next hourly run may send again.`
          warnings.push(warningMsg)
          console.error(`[Cron] ${warningMsg}`)
        }

        const { error: updateError } = await supabase
          .from('devotional_subscriptions')
          .update({ last_sent_at: now.toISOString() })
          .eq('id', item.subscription.id)
        if (updateError) {
          warnings.push(
            `Sent to ${item.subscription.email} but could not update last_sent_at: ${updateError.message}`,
          )
        }

        sentCount++
        console.log(`[Cron] Sent to ${item.subscription.email} for ${item.localDate}`)
      } catch (error: any) {
        errorCount++
        const errorMsg = `Failed to send to ${item.subscription.email}: ${error.message}`
        errors.push(errorMsg)
        console.error(`[Cron] ${errorMsg}`)
      }
    }

    return NextResponse.json({
      success: true,
      sent: sentCount,
      skipped: skippedCount,
      errors: errorCount,
      errorDetails: errors,
      warnings,
      timestamp: now.toISOString(),
    })
  } catch (error: any) {
    console.error('[Cron] Fatal error:', error)
    return NextResponse.json(
      { error: error.message || 'Cron job failed' },
      { status: 500 }
    )
  }
}

/**
 * Generate devotional content
 */
async function generateDevotional(
  passage: string,
  length: 'short' | 'medium' | 'long',
  style: 'reflective' | 'practical' | 'devotional' | 'scholarly',
  version = 'ESV',
): Promise<{
  title: string
  passage: string
  content: string
  scripture: DevotionalScriptureSummary | null
}> {
  const DEEPSEEK_API_KEY = process.env.DEEPSEEK_API_KEY
  if (!DEEPSEEK_API_KEY) {
    throw new Error('DeepSeek API key not configured')
  }

  const bibleService = new BibleDataService()

  // `version` is the subscriber's preference, not a promise. The provider chain
  // may answer with the WEB stand-in (`NASB*`, `CSB*`, `KJV*`) or with nothing
  // at all; record what was actually served and let the prompt carry that.
  const scripture = await fetchDevotionalScripture(bibleService, passage, version)
  if (!scripture.ok) {
    console.warn(
      `[Cron] No Scripture text for ${passage} (requested ${version}): ${scripture.reason}` +
        `${scripture.detail ? ` - ${scripture.detail}` : ''}. ` +
        'Continuing without Scripture; the prompt forbids quoting verse text.'
    )
  } else if (scripture.scripture.notice) {
    console.warn(
      `[Cron] ${passage}: requested ${scripture.scripture.requestedVersion} but the provider ` +
        `served ${scripture.scripture.servedVersion} (${scripture.scripture.servedEdition}).`
    )
  }

  const systemPrompt = `You are a spiritual formation expert creating ${length} ${style} daily devotional content.

DEVOTIONAL STRUCTURE:
1. **Opening Scripture** - The passage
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
- Spiritually enriching`

  const userPrompt = `Create a ${length} daily devotional on ${passage}.

${devotionalScripturePrompt(scripture)}

Please provide:
1. A clear Scripture reference or passage
2. A ${length === 'short' ? 'brief' : length === 'medium' ? 'thoughtful' : 'comprehensive'} reflection
3. A practical application for today
4. A prayer
5. A reflection question

Format as a complete, ready-to-use devotional.`

  const body = JSON.stringify({
    model: 'deepseek-chat',
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ],
    temperature: 0.7,
  })

  const response = await requestDeepSeek(DEEPSEEK_API_KEY, body)

  if (!response.ok) {
    throw new Error(`DeepSeek API error: ${response.status}`)
  }

  const data = await response.json()
  const content = data?.choices?.[0]?.message?.content ?? ''

  return {
    title: `Daily Devotional - ${passage}`,
    passage,
    content,
    scripture: scripture.ok ? devotionalScriptureSummary(scripture.scripture) : null,
  }
}

/**
 * One generation request, retried once when the failure looks transient.
 *
 * The cron has no scheduler behind it to try again: an hour later is the next
 * chance, and the subscriber's catch-up window is a single hour. A 5xx, a 429
 * or a dropped connection is worth a second attempt inside the same invocation;
 * a 4xx (bad key, bad request) is not, and is thrown as-is so the operator sees
 * the real status.
 */
async function requestDeepSeek(apiKey: string, body: string): Promise<Response> {
  const attempt = () =>
    fetch('https://api.deepseek.com/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body,
    })

  let response: Response
  try {
    response = await attempt()
  } catch (error: any) {
    console.warn(`[Cron] DeepSeek request failed (${error.message}); retrying once.`)
    return await attempt()
  }

  if (response.status >= 500 || response.status === 429) {
    console.warn(`[Cron] DeepSeek returned ${response.status}; retrying once.`)
    return await attempt()
  }

  return response
}
