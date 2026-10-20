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
 */

import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { EmailService } from '@/lib/services/email-service'
import { BibleDataService } from '@/lib/services/bible-data-service'
import { isUsableVerse } from '@/lib/bible/verse-text'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY!
const cronSecret = process.env.CRON_SECRET

export const maxDuration = 60

function localClock(now: Date, timeZone: string): { hour: number; date: string } {
  try {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone,
      hour: '2-digit',
      hourCycle: 'h23',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).formatToParts(now)
    const read = (type: string) => parts.find((part) => part.type === type)?.value || ''
    const hour = Number(read('hour'))
    return {
      hour: Number.isFinite(hour) ? hour : now.getUTCHours(),
      date: `${read('year')}-${read('month')}-${read('day')}`,
    }
  } catch {
    return {
      hour: now.getUTCHours(),
      date: now.toISOString().slice(0, 10),
    }
  }
}

function preferredHour(value: string | null | undefined): number {
  const hour = Number(String(value || '08:00').slice(0, 2))
  return Number.isInteger(hour) && hour >= 0 && hour <= 23 ? hour : 8
}

function isDue(localHour: number, chosenHour: number): boolean {
  return localHour === chosenHour || localHour === (chosenHour + 1) % 24
}

export async function GET(request: NextRequest) {
  return await handleCron(request)
}

export async function POST(request: NextRequest) {
  return await handleCron(request)
}

async function handleCron(request: NextRequest) {
  // Vercel Cron automatically adds authorization header
  // For external cron services, use CRON_SECRET
  const authHeader = request.headers.get('authorization')
  const vercelSecret = request.headers.get('x-vercel-cron-secret')
  
  // If CRON_SECRET is set, verify it (for external cron services)
  // Vercel Cron has its own auth, so we skip this check if it's a Vercel request
  if (cronSecret && !vercelSecret) {
    // External cron service - require CRON_SECRET
    if (!authHeader || authHeader !== `Bearer ${cronSecret}`) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
  }
  // If vercelSecret exists, it's from Vercel Cron (trusted)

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

      const { data: alreadySent } = await supabase
        .from('devotional_sent_log')
        .select('id')
        .eq('user_id', subscription.user_id)
        .eq('date', clock.date)
        .maybeSingle()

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

    const generated = new Map<string, { title: string; passage: string; content: string }>()
    for (const item of ready) {
      if (generated.has(item.key)) continue
      const [passage, length, style, version] = item.key.split('|')
      generated.set(
        item.key,
        await generateDevotional(
          passage,
          length as 'short' | 'medium' | 'long',
          style as 'reflective' | 'practical' | 'devotional' | 'scholarly',
          version,
        ),
      )
    }

    for (const item of ready) {
      const devotional = generated.get(item.key)
      if (!devotional) continue
      try {
        const emailResult = await emailService.sendDevotionalEmail(item.subscription.email, {
          title: devotional.title || 'Daily Devotional',
          passage: devotional.passage || item.passage,
          content: devotional.content || '',
          date: item.localDate,
        })

        if (!emailResult.success) {
          throw new Error(emailResult.error || 'Email send failed')
        }

        await supabase.from('devotional_sent_log').insert({
          user_id: item.subscription.user_id,
          date: item.localDate,
          devotional_content: devotional,
        })
        await supabase
          .from('devotional_subscriptions')
          .update({ last_sent_at: now.toISOString() })
          .eq('id', item.subscription.id)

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
): Promise<{ title: string; passage: string; content: string }> {
  const DEEPSEEK_API_KEY = process.env.DEEPSEEK_API_KEY
  if (!DEEPSEEK_API_KEY) {
    throw new Error('DeepSeek API key not configured')
  }

  const bibleService = new BibleDataService()
  let verseText = ''
  
  try {
    const { extractVerseFromQuery, formatVerseForApi } = await import('@/lib/utils/verse-parser')
    const verseRef = extractVerseFromQuery(passage)
    if (verseRef) {
      const apiFormattedRef = formatVerseForApi(verseRef)
      const verse = await bibleService.getVerse(apiFormattedRef, version)
      verseText = isUsableVerse(verse) ? verse.text : ''
    }
  } catch (error) {
    console.warn('Could not fetch verse:', error)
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

Keep it:
- Accessible yet profound
- Rooted in Scripture
- Personally applicable
- Spiritually enriching`

  const userPrompt = `Create a ${length} daily devotional on ${passage}.

${verseText ? `SCRIPTURE:\n${verseText}\n` : ''}

Please provide:
1. A clear Scripture reference or passage
2. A ${length === 'short' ? 'brief' : length === 'medium' ? 'thoughtful' : 'comprehensive'} reflection
3. A practical application for today
4. A prayer
5. A reflection question

Format as a complete, ready-to-use devotional.`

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
  })

  if (!response.ok) {
    throw new Error(`DeepSeek API error: ${response.status}`)
  }

  const data = await response.json()
  const content = data?.choices?.[0]?.message?.content ?? ''

  return {
    title: `Daily Devotional - ${passage}`,
    passage,
    content,
  }
}

/**
 * Get daily passage based on date
 * This implements a simple reading plan (you can enhance this)
 */
function getDailyPassage(date: Date): string {
  // Simple plan: cycle through Psalms, Proverbs, Gospels, Epistles
  const dayOfYear = Math.floor((date.getTime() - new Date(date.getFullYear(), 0, 0).getTime()) / 86400000)
  
  const plans = [
    // Psalms (150 days)
    () => {
      const psalm = (dayOfYear % 150) + 1
      const verse = ((dayOfYear % 7) * 5) + 1
      return `Psalm ${psalm}:${verse}-${verse + 4}`
    },
    // Proverbs (31 days)
    () => {
      const chapter = (dayOfYear % 31) + 1
      return `Proverbs ${chapter}:1-10`
    },
    // Gospels (rotating)
    () => {
      const gospels = ['Matthew', 'Mark', 'Luke', 'John']
      const gospel = gospels[Math.floor(dayOfYear / 90) % 4]
      const chapter = (dayOfYear % 28) + 1
      return `${gospel} ${chapter}:1-20`
    },
    // Epistles
    () => {
      const epistles = ['Romans', '1 Corinthians', '2 Corinthians', 'Galatians', 'Ephesians', 'Philippians', 'Colossians']
      const epistle = epistles[dayOfYear % epistles.length]
      const chapter = (Math.floor(dayOfYear / 7) % 6) + 1
      return `${epistle} ${chapter}:1-15`
    },
  ]

  const planIndex = Math.floor(dayOfYear / 31) % plans.length
  return plans[planIndex]()
}

