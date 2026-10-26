import { NextRequest, NextResponse } from 'next/server'
import { revalidatePath } from 'next/cache'
import { seedHotPassages } from '@/lib/services/hot-passage-seeder'
import { logger } from '@/lib/logger'
import { readBearerToken, safeCompare } from '@/lib/security/timing-safe'

const ADMIN_CRON_SECRET =
  process.env.ADMIN_CRON_SECRET || process.env.HOT_PASSAGE_CRON_SECRET || ''

function parseList(input: unknown): string[] | undefined {
  if (!input) return undefined
  if (Array.isArray(input)) {
    return input
      .map((entry) => (typeof entry === 'string' ? entry.trim().toLowerCase() : ''))
      .filter(Boolean)
  }

  if (typeof input === 'string') {
    return input
      .split(',')
      .map((entry) => entry.trim().toLowerCase())
      .filter(Boolean)
  }

  return undefined
}

async function runSeed(request: NextRequest) {
  if (!ADMIN_CRON_SECRET) {
    return NextResponse.json(
      { success: false, error: 'Admin cron secret not configured.' },
      { status: 500 },
    )
  }

  const token = readBearerToken(request.headers.get('authorization'))

  // Constant-time compare: the previous `!==` short-circuited on the first
  // differing byte, which leaks how much of the secret a caller guessed.
  if (!token || !safeCompare(token, ADMIN_CRON_SECRET)) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
  }

  const url = new URL(request.url)
  const baseUrl = url.origin

  let body: any = {}
  const contentType = request.headers.get('content-type') || ''
  if (contentType.includes('application/json')) {
    body = await request.json().catch(() => ({}))
  }

  const uiLanguages =
    parseList(url.searchParams.get('uiLanguages')) ||
    parseList(body?.uiLanguages)

  const translationStyles =
    parseList(url.searchParams.get('translationStyles')) ||
    parseList(body?.translationStyles)

  const apiUrl = `${baseUrl}/api/translation/ai`

  try {
    const { results } = await seedHotPassages({
      apiUrl,
      uiLanguages,
      translationStyles,
    })

    const successes = results.filter((result) => result.ok).length
    const failures = results.length - successes

    logger.info(
      `Hot passage seeding complete via cron. Success: ${successes}, Failures: ${failures}`,
      {
        successes,
        failures,
      },
    )

    revalidatePath('/admin/cached-translations')

    return NextResponse.json({
      success: true,
      apiUrl,
      total: results.length,
      successes,
      failures,
      results,
    })
  } catch (error) {
    logger.error('Hot passage seeding failed via cron.', error)
    const message =
      error instanceof Error ? error.message : 'Failed to seed hot passages.'
    return NextResponse.json({ success: false, error: message }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  return runSeed(request)
}

export async function GET(request: NextRequest) {
  return runSeed(request)
}

