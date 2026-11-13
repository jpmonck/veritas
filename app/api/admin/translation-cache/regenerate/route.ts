import { NextRequest, NextResponse } from 'next/server'
import { revalidatePath } from 'next/cache'
import { createClient } from '@supabase/supabase-js'
import { logger } from '@/lib/logger'
import { requireAdmin } from '@/lib/security/admin-auth'

const supabaseUrl = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL
// Reads may legitimately use the anon key, so the existing read client keeps its
// fallback and behaviour.
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseServiceRoleKey) {
  throw new Error('Supabase credentials are not configured for translation cache admin routes.')
}

const adminClient = createClient(supabaseUrl, supabaseServiceRoleKey)

// Deletes must fail closed. Never fall back to the anon key for a write: it only
// worked while anon could write the cache, which is being locked down.
const supabaseWriteServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || ''
const adminWriteClient = supabaseUrl && supabaseWriteServiceRoleKey
  ? createClient(supabaseUrl, supabaseWriteServiceRoleKey)
  : null

function resolveBaseUrl() {
  if (process.env.NEXT_PUBLIC_SITE_URL) {
    return process.env.NEXT_PUBLIC_SITE_URL
  }
  if (process.env.SITE_URL) {
    return process.env.SITE_URL
  }
  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`
  }
  return 'http://localhost:3000'
}

export async function POST(request: NextRequest) {
  try {
    // Regeneration spends LLM money on the GLOBAL cache, so a session is not
    // enough. requireAdmin fails closed when ADMIN_USER_IDS is unset/empty.
    const admin = await requireAdmin()
    if (!admin.ok) {
      return NextResponse.json(
        { success: false, error: admin.error },
        { status: admin.status },
      )
    }

    const body = await request.json().catch(() => ({}))
    const id = typeof body?.id === 'string' ? body.id : null
    if (!id) {
      return NextResponse.json({ success: false, error: 'Cache entry id is required.' }, { status: 400 })
    }

    const { data: row, error } = await adminClient
      .from('cached_translations')
      .select('*')
      .eq('id', id)
      .maybeSingle()

    if (error) {
      logger.warn('Failed to load cached translation for regeneration', error)
      return NextResponse.json({ success: false, error: error.message }, { status: 500 })
    }

    if (!row) {
      return NextResponse.json({ success: false, error: 'Cache entry not found.' }, { status: 404 })
    }

    if (!adminWriteClient) {
      logger.error('SUPABASE_SERVICE_ROLE_KEY is required to delete a cached translation.')
      return NextResponse.json(
        { success: false, error: 'Translation cache writes are not configured.' },
        { status: 500 },
      )
    }

    await adminWriteClient.from('cached_translations').delete().eq('id', id)

    const baseUrl = resolveBaseUrl()
    const translationResponse = await fetch(`${baseUrl}/api/translation/ai`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        passage: row.reference,
        sourceLanguage: row.source_language,
        translationStyle: row.translation_style ?? 'theological',
        mode: row.generation_mode ?? 'auto',
        context: {
          uiLanguage: row.ui_language ?? 'en',
        },
      }),
    })

    const payload = await translationResponse.json().catch(() => ({}))

    if (!translationResponse.ok || !payload?.success) {
      logger.warn('Translation regeneration failed', payload)
      return NextResponse.json(
        { success: false, error: payload?.error || 'Translation regeneration failed.' },
        { status: 500 },
      )
    }

    revalidatePath('/admin/cached-translations')

    return NextResponse.json({
      success: true,
      regenerated: true,
      cached: payload?.cached ?? false,
      translation: {
        passage: payload?.passage ?? row.reference,
        translation: payload?.translation ?? null,
      },
    })
  } catch (error) {
    logger.error('Translation cache regeneration error', error)
    const message = error instanceof Error ? error.message : 'Failed to regenerate translation.'
    return NextResponse.json({ success: false, error: message }, { status: 500 })
  }
}

